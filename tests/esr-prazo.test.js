/** Prazo da ESR e fila de ESR vencidas */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const AGORA = Date.parse( '2026-12-05T15:00:00Z' );

test( 'Prazo: data pela subcategoria, ano inferido, contagem em dias', () => {
	const a = criar();
	const e = a.ronda.esr;

	assert.strictEqual( e.dateOf( 'Categoria:!Páginas para eliminação semirrápida/1 de dezembro', AGORA ).toISOString().slice( 0, 10 ), '2026-12-01' );
	assert.strictEqual( e.dateOf( '!Páginas para eliminação semirrápida/28 de dezembro', Date.parse( '2027-01-02T00:00:00Z' ) ).toISOString().slice( 0, 10 ), '2026-12-28', 'virada de ano' );
	assert.strictEqual( e.dateOf( 'Categoria:Outra/1 de dezembro', AGORA ), null );

	assert.strictEqual( e.status( '!Páginas para eliminação semirrápida/1 de dezembro', AGORA ).daysLeft, 3 );
	assert.strictEqual( e.label( e.status( '!Páginas para eliminação semirrápida/1 de dezembro', AGORA ) ), 'vence em 08/12 (faltam 3 dias)' );
	assert.strictEqual( e.label( e.status( '!Páginas para eliminação semirrápida/28 de novembro', AGORA ) ), 'vence hoje (05/12)' );
	assert.strictEqual( e.label( e.status( '!Páginas para eliminação semirrápida/26 de novembro', AGORA ) ), 'vencida em 03/12 (há 2 dias)' );
} );

test( 'Fila ESR vencidas: só subcategorias vencidas, as mais antigas primeiro, com a data como origem', async () => {
	const hoje = new Date();
	const dia = ( n ) => {
		const d = new Date( hoje.getTime() - n * 864e5 );
		return d.getUTCDate() + ' de ' + [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro' ][ d.getUTCMonth() ];
	};
	const sub = ( n ) => 'Categoria:!Páginas para eliminação semirrápida/' + dia( n );
	const a = criar( { rights: [ 'edit', 'delete' ], responder: ( p ) => {
		if ( p.list === 'categorymembers' && p.cmtype === 'subcat' ) {
			return { query: { categorymembers: [ { title: sub( 2 ) }, { title: sub( 9 ) }, { title: sub( 12 ) } ] } };
		}
		if ( p.list === 'categorymembers' && p.cmtitle === sub( 9 ) ) {
			return { query: { categorymembers: [ { title: 'Nove', timestamp: '2026-01-01T00:00:00Z' } ] } };
		}
		if ( p.list === 'categorymembers' && p.cmtitle === sub( 12 ) ) {
			return { query: { categorymembers: [ { title: 'Doze', timestamp: '2026-01-01T00:00:00Z' } ] } };
		}
	} } );

	assert.ok( a.ronda.lists.available().some( ( q ) => q.id === 'ESRV' ), 'fila disponível para quem pode eliminar' );
	const itens = await new Promise( ( res ) => a.ronda.lists.expiredEsr( [ { title: sub( 2 ) }, { title: sub( 9 ) }, { title: sub( 12 ) } ] ).then( res ) );
	assert.deepStrictEqual( Array.from( itens, ( i ) => i.title ), [ 'Doze', 'Nove' ] );
	assert.strictEqual( itens[ 0 ].origin, dia( 12 ) );
	assert.match( a.ronda.esr.label( itens[ 0 ].esr ), /^vencida em/ );

	const b = criar( { rights: [ 'edit' ] } );
	assert.ok( !b.ronda.lists.available().some( ( q ) => q.id === 'ESRV' ), 'sem o direito, sem a fila' );
} );

test( 'Impugnar ESR mostra o prazo', async () => {
	const a = criar( { ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		config: { wgCategories: [ '!Páginas para eliminação semirrápida/1 de dezembro' ] },
		responder: ( p ) => p.prop === 'revisions' ? { query: { pages: [ { revisions: [
			{ revid: 2, user: 'F', timestamp: '2026-12-01T00:00:00Z', slots: { main: { content: '{{ESR2|x}}\nT' } } },
			{ revid: 1, user: 'C', slots: { main: { content: 'T' } } } ] } ] } } : undefined } );

	a.ronda.getModule( 'impugnar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-imp-prazo' ).length );
	assert.match( a.$( '.ronda-imp-prazo' ).text(), /Em eliminação semirrápida: (vence|vencida)/ );
} );
