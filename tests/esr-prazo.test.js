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

	// A data da subcategoria é o fim do prazo (marcada em 26/11 → "3 de dezembro")
	const hoje2 = Date.parse( '2026-12-02T14:00:00Z' );
	const s = e.status( '!Páginas para eliminação semirrápida/3 de dezembro', hoje2 );
	assert.strictEqual( s.daysLeft, 1 );
	assert.strictEqual( s.tagged.toISOString().slice( 0, 10 ), '2026-11-26' );
	assert.strictEqual( e.label( s ), 'vence em 03/12 (falta 1 dia)' );
	assert.strictEqual( e.label( e.status( '!Páginas para eliminação semirrápida/8 de dezembro', AGORA ) ), 'vence em 08/12 (faltam 3 dias)' );
	assert.strictEqual( s.expired, false );
	assert.strictEqual( e.label( e.status( '!Páginas para eliminação semirrápida/5 de dezembro', AGORA ) ), 'vencida hoje (05/12)' );
	// O prazo vence à 00:00 UTC do dia: 03/12 00:30 UTC (ainda 02/12 no Brasil) já é vencida
	const virada = e.status( '!Páginas para eliminação semirrápida/3 de dezembro', Date.parse( '2026-12-03T00:30:00Z' ) );
	assert.strictEqual( virada.daysLeft, 0 );
	assert.strictEqual( virada.expired, true );
	assert.strictEqual( e.status( '!Páginas para eliminação semirrápida/3 de dezembro', Date.parse( '2026-12-02T23:59:00Z' ) ).expired, false );
	assert.strictEqual( e.label( e.status( '!Páginas para eliminação semirrápida/3 de dezembro', AGORA ) ), 'vencida em 03/12 (há 2 dias)' );
	// Até DAYS dias à frente é deste ano; mais que isso, do anterior
	assert.strictEqual( e.dateOf( '!Páginas para eliminação semirrápida/12 de dezembro', AGORA ).getUTCFullYear(), 2026 );
	assert.strictEqual( e.dateOf( '!Páginas para eliminação semirrápida/20 de dezembro', AGORA ).getUTCFullYear(), 2025 );
} );

test( 'Fila ESR vencidas: só subcategorias vencidas, as mais antigas primeiro, com a data como origem', async () => {
	const hoje = new Date();
	const dia = ( n ) => {
		const d = new Date( hoje.getTime() - n * 864e5 );
		return d.getUTCDate() + ' de ' + [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro' ][ d.getUTCMonth() ];
	};
	const sub = ( n ) => 'Categoria:!Páginas para eliminação semirrápida/' + dia( n );
	let vazias = 0;
	const a = criar( { rights: [ 'edit', 'delete' ], responder: ( p ) => {
		if ( p.list === 'categorymembers' && ( p.cmtitle === sub( 5 ) || p.cmtitle === sub( 7 ) ) ) {
			vazias++;
		}
		if ( p.list === 'categorymembers' && p.cmtitle === sub( 0 ) ) {
			return { query: { categorymembers: [ { title: 'Hoje', timestamp: '2026-01-01T00:00:00Z' } ] } };
		}
		if ( p.list === 'categorymembers' && p.cmtitle === sub( 9 ) ) {
			return { query: { categorymembers: [ { title: 'Nove', timestamp: '2026-01-01T00:00:00Z' } ] } };
		}
		if ( p.list === 'categorymembers' && p.cmtitle === sub( 12 ) ) {
			return { query: { categorymembers: [ { title: 'Doze', timestamp: '2026-01-01T00:00:00Z' } ] } };
		}
	} } );

	assert.ok( a.ronda.lists.available().some( ( q ) => q.id === 'ESRV' ), 'fila disponível para quem pode eliminar' );
	// sub( n ): prazo vencido há n dias (a subcategoria traz a data do prazo); a de hoje já entra, a de amanhã não
	const itens = await new Promise( ( res ) => a.ronda.lists.expiredEsr( [ { title: sub( -1 ) }, { title: sub( 0 ) }, { title: sub( 9 ) }, { title: sub( 12 ) } ] ).then( res ) );
	assert.deepStrictEqual( Array.from( itens, ( i ) => i.title ), [ 'Doze', 'Nove', 'Hoje' ] );
	assert.strictEqual( itens[ 0 ].origin, dia( 12 ) );
	assert.match( a.ronda.esr.label( itens[ 0 ].esr ), /^vencida em/ );

	// A consulta da fila: títulos das diárias (ficam nas mensais, não na raiz), de hoje para trás, em UTC
	const t = a.ronda.esr.dailyTitles( Date.parse( '2026-12-03T00:30:00Z' ), 30 );
	assert.strictEqual( t.length, 31 );
	assert.strictEqual( t[ 0 ], 'Categoria:!Páginas para eliminação semirrápida/3 de dezembro' );
	assert.strictEqual( t[ 30 ], 'Categoria:!Páginas para eliminação semirrápida/3 de novembro' );
	// Com o categoryinfo, vazias e inexistentes ficam de fora (sem consulta)
	const comInfo = await new Promise( ( res ) => a.ronda.lists.expiredEsr( [
		{ title: sub( 0 ), categoryinfo: { pages: 1 } }, { title: sub( 5 ), categoryinfo: { pages: 0 } }, { title: sub( 7 ), missing: true } ] ).then( res ) );
	assert.deepStrictEqual( Array.from( comInfo, ( i ) => i.title ), [ 'Hoje' ] );
	assert.strictEqual( vazias, 0, 'vazias e inexistentes não são consultadas' );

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

test( 'Fila ESR vencidas: falha nas consultas não vira "nenhuma vencida"', async () => {
	const dia = ( n ) => {
		const d = new Date( Date.now() - n * 864e5 );
		return d.getUTCDate() + ' de ' + [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro' ][ d.getUTCMonth() ];
	};
	const sub = ( n ) => 'Categoria:!Páginas para eliminação semirrápida/' + dia( n );
	let falhar = () => true;
	let $;
	const a = criar( { rights: [ 'edit', 'delete' ], responder: ( p ) => {
		if ( p.list === 'categorymembers' ) {
			return falhar( p.cmtitle ) ? $.Deferred().reject( 'http' ).promise()
				: { query: { categorymembers: [ { title: 'Ok', timestamp: '2026-01-01T00:00:00Z' } ] } };
		}
	} } );
	const avisos = [];

	$ = a.$;
	a.window.console.warn = ( ...m ) => avisos.push( m.map( String ).join( ' ' ) );
	const decidir = ( p ) => new Promise( ( res ) => p.then( ( v ) => res( { ok: v } ), ( e ) => res( { erro: e } ) ) );

	// Todas as subcategorias vencidas falharam: a fila não pode dizer que está vazia
	const todas = await decidir( a.ronda.lists.expiredEsr( [ { title: sub( 2 ), categoryinfo: { pages: 3 } }, { title: sub( 4 ), categoryinfo: { pages: 1 } } ] ) );
	assert.ok( todas.erro, 'rejeita: a fila mostra "não foi possível obter a lista"' );

	// Só uma falhou: as outras aparecem, e o console diz qual subcategoria faltou
	falhar = ( t ) => t === sub( 4 );
	const parte = await decidir( a.ronda.lists.expiredEsr( [ { title: sub( 2 ), categoryinfo: { pages: 3 } }, { title: sub( 4 ), categoryinfo: { pages: 1 } } ] ) );
	assert.deepStrictEqual( Array.from( parte.ok, ( i ) => i.title ), [ 'Ok' ] );
	assert.ok( avisos.some( ( w ) => w.includes( dia( 4 ) ) ), 'o aviso nomeia a subcategoria que falhou' );

	// Nada vencido: lista vazia de verdade, sem consulta e sem erro
	const nada = await decidir( a.ronda.lists.expiredEsr( [] ) );
	assert.deepStrictEqual( Array.from( nada.ok ), [] );
} );

test( 'Fila ESR vencidas, de ponta a ponta: com as consultas falhando, a fila mostra a falha, não "nenhuma"', async () => {
	let $;
	const a = criar( { rights: [ 'edit', 'delete' ], responder: ( p ) => {
		if ( p.prop === 'categoryinfo' ) {
			return { query: { pages: String( p.titles ).split( '|' ).map( ( t ) => ( { title: t, categoryinfo: { pages: 2 } } ) ) } };
		}
		if ( p.list === 'categorymembers' ) {
			return $.Deferred().reject( 'http' ).promise();
		}
	} } );

	$ = a.$;
	a.window.console.warn = () => {};
	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'listar' ).open( a.ronda.ctx, 'ESRV' );
	await a.ate( () => a.$( '#ronda-toolbar' ).text().length > 0 && !/Carregando…/.test( a.$( '#ronda-toolbar' ).text() ) );
	assert.match( a.$( '#ronda-toolbar' ).text(), /Não foi possível obter a lista/ );
	assert.doesNotMatch( a.$( '#ronda-toolbar' ).text(), /Nenhuma eliminação semirrápida vencida/ );
} );
