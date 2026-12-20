/** Revisar a próxima: o botão "Próxima" percorre a fila aberta pelas Filas */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const itens = [ { href: '/wiki/A?diff=1', title: 'A' }, { href: '/wiki/B?diff=2', title: 'B' }, { href: '/wiki/C?diff=3', title: 'C' } ];

test( 'Próxima: a página aberta depois do clique é o item atual; o botão mostra a posição e some no fim ou em outra página', () => {
	let a = criar( { config: { wgPageName: 'A' } } );

	a.ronda.trail.start( 'Mudanças recentes', itens, 0 );
	// Nova página (A): vira o item atual
	const m = a.ronda.getModule( 'proxima' );
	assert.ok( m.isAvailable( a.ronda.ctx ) );
	assert.strictEqual( m.label, 'Próxima (2/3) ›' );
	assert.match( m.title, /Mudanças recentes.*\(B\)/ );

	// Recarregar a mesma página mantém; outra página esconde
	assert.ok( m.isAvailable( a.ronda.ctx ) );
	const guardado = a.window.sessionStorage.getItem( 'ronda-fila-atual' );
	a = criar( { config: { wgPageName: 'Outra' } } );
	a.window.sessionStorage.setItem( 'ronda-fila-atual', guardado );
	assert.ok( !a.ronda.getModule( 'proxima' ).isAvailable( a.ronda.ctx ), 'outra página' );

	// Último item: sem botão
	a = criar( { config: { wgPageName: 'C' } } );
	a.ronda.trail.start( 'Fila', itens, 2 );
	assert.ok( !a.ronda.getModule( 'proxima' ).isAvailable( a.ronda.ctx ) );
	// A dica é lida também sem o botão na barra (Preferências › Barra lista todos): sem próxima, vazia
	assert.strictEqual( a.ronda.getModule( 'proxima' ).title, '' );
	assert.doesNotMatch( a.ronda.getModule( 'proxima' ).label, /\(/, 'sem posição além do fim (antes, "Próxima (4/3)")' );
	// As Preferências abrem no último item da fila (antes: TypeError ao ler a dica da Próxima)
	a.ronda.openPreferences();
	assert.ok( a.$( '.ronda-dialog [data-key="proxima"]' ).length, 'Próxima listada no editor da barra' );
} );

test( 'Filas: clicar num item guarda a fila na ordem mostrada', async () => {
	const a = criar( { rights: [ 'edit', 'patrol' ], responder: ( p ) => p.list === 'recentchanges'
		? { query: { recentchanges: [ { title: 'X1', revid: 1, old_revid: 0, user: 'U', oldlen: 1, newlen: 2 },
			{ title: 'X2', revid: 2, old_revid: 1, user: 'U', oldlen: 1, newlen: 2 } ] } } : undefined } );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'listar' ).open( a.ronda.ctx );
	a.$( '#ronda-toolbar [data-fila="MR"]' ).trigger( 'click' );
	await a.ate( () => a.$( '#ronda-toolbar .ronda-feed li' ).length === 2 );
	const $link = a.$( '#ronda-toolbar .ronda-feed li' ).eq( 1 ).children( 'a' ).first();
	$link.on( 'click', ( e ) => e.preventDefault() );
	$link[ 0 ].dispatchEvent( new a.window.MouseEvent( 'click', { bubbles: true, cancelable: true, button: 0 } ) );
	const s = JSON.parse( a.window.sessionStorage.getItem( 'ronda-fila-atual' ) );
	assert.strictEqual( s.index, 1 );
	assert.deepStrictEqual( s.items.map( ( i ) => i.title ), [ 'X1', 'X2' ] );
	assert.strictEqual( s.pending, true );
} );

test( 'Próxima: fila guardada com formato inválido (sessão antiga ou corrompida) é ignorada, sem erro', () => {
	const ruins = [
		{ label: 'X', items: 'não é lista', index: 0 },
		{ label: 'X', items: [ { href: '/wiki/A', title: 'A' } ], index: 5 },
		{ label: 'X', items: [ { href: '/wiki/A', title: 'A' }, null ], index: 0 },
		{ label: 'X', items: [ { href: '/wiki/A', title: 'A' } ], index: '0' }
	];

	ruins.forEach( ( r, i ) => {
		const a = criar( { config: { wgPageName: 'A' } } );

		a.window.sessionStorage.setItem( 'ronda-fila-atual', JSON.stringify( Object.assign( { t: Date.now(), pending: true }, r ) ) );
		const m = a.ronda.getModule( 'proxima' );
		assert.strictEqual( a.ronda.trail.current(), null, 'caso ' + i );
		assert.strictEqual( m.isAvailable( a.ronda.ctx ), false, 'caso ' + i );
		assert.strictEqual( m.title, '', 'caso ' + i );
		assert.doesNotThrow( () => m.label, 'caso ' + i );
	} );
} );
