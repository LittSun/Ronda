/** Páginas blindadas: eliminar, mover e afins somem delas, e a API não recebe esses pedidos */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const ADMIN = [ 'edit', 'createpage', 'move', 'patrol', 'delete', 'protect', 'undelete' ];

function pagina( titulo ) {
	return { type: 'view', ns: titulo.indexOf( ':' ) === -1 ? 0 : 4, page: titulo, title: titulo, exists: true };
}

function disponiveis( a, ctx ) {
	return a.ronda.modules.filter( ( m ) => {
		try {
			return m.isAvailable( ctx );
		} catch ( e ) {
			return false;
		}
	} ).map( ( m ) => m.id );
}

test( 'Página principal: sem eliminar, propor eliminação, ER, mover, redirecionar e desligar; o resto continua', () => {
	const a = criar( { rights: ADMIN } );
	const comum = disponiveis( a, pagina( 'Teste' ) );
	const principal = disponiveis( a, pagina( 'Wikipédia:Página principal' ) );

	[ 'eliminar', 'mover' ].forEach( ( id ) => assert.ok( comum.includes( id ), id + ' numa página comum' ) );
	[ 'eliminar', 'eliminacao', 'rapida', 'semirrapida', 'consenso', 'mover', 'redirecionar', 'desligar' ].forEach( ( id ) => {
		assert.ok( !principal.includes( id ), id + ' não aparece na página principal' );
	} );
	assert.ok( principal.includes( 'protecao' ), 'proteger continua' );
	// wgMainPageTitle também conta, e a forma do título não importa
	assert.ok( a.ronda.isLocked( 'Página_principal' ) );
	assert.ok( a.ronda.isLocked( 'wikipédia:página principal' ) );
	assert.ok( !a.ronda.isLocked( 'Página principal (desambiguação)' ) );
} );

test( 'A lista é da ferramenta: preferências e common.js não a mudam; abrir o módulo por outro caminho não abre', () => {
	const a = criar( { rights: ADMIN,
		options: { 'userjs-ronda': JSON.stringify( { locked: { pages: [ 'Portal:Arte' ], modules: [] } } ) },
		rondaConfig: { locked: { pages: [ 'Portal:Arte' ], modules: [] } } } );

	assert.ok( !a.ronda.isLocked( 'Portal:Arte' ), 'não acrescenta' );
	assert.ok( !disponiveis( a, pagina( 'Wikipédia:Página principal' ) ).includes( 'eliminar' ), 'não retira' );
	assert.ok( Object.isFrozen( a.ronda.LOCKED ) && Object.isFrozen( a.ronda.LOCKED.pages ) && Object.isFrozen( a.ronda.LOCKED.modules ) );
	a.ronda.openPreferences();
	assert.strictEqual( a.$( '[data-pref^="locked"]' ).length, 0, 'nada nas preferências' );
	a.$( '.ui-dialog' ).remove();

	a.ronda.getModule( 'mover' ).open( pagina( 'Wikipédia:Página principal' ) );
	assert.strictEqual( a.$( '.ui-dialog' ).length, 0, 'nenhuma janela' );
	assert.ok( a.notificacoes.some( ( n ) => /Página principal" é uma página blindada/.test( n ) ), 'avisa' );
} );

test( 'API: eliminar ou mover (de ou para) uma página blindada não é enviado', async () => {
	const a = criar( { rights: ADMIN } );
	let erro;

	await a.ronda.post( { action: 'delete', title: 'Wikipédia:Página principal', reason: 'x' } ).then( null, ( c ) => {
		erro = c;
	} );
	assert.strictEqual( erro, 'ronda-blindada' );
	erro = null;
	await a.ronda.post( { action: 'move', from: 'Teste', to: 'Página principal' } ).then( null, ( c ) => {
		erro = c;
	} );
	assert.strictEqual( erro, 'ronda-blindada' );
	assert.strictEqual( a.escritas( 'delete' ).length + a.escritas( 'move' ).length, 0 );

	await a.ronda.post( { action: 'delete', title: 'Teste', reason: 'x' } );
	assert.strictEqual( a.escritas( 'delete' ).length, 1, 'página comum: segue normalmente' );
} );
