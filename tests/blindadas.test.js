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

test( 'Lista nas preferências, com prefixo*; abrir o módulo por outro caminho não abre', () => {
	const a = criar( { rights: ADMIN, rondaConfig: { locked: { pages: [ 'Portal:Arte', 'Wikipédia:Página principal/*' ] } } } );

	assert.ok( a.ronda.isLocked( 'Portal:Arte' ) );
	assert.ok( a.ronda.isLocked( 'Wikipédia:Página principal/Destaque' ) );
	assert.ok( !a.ronda.isLocked( 'Portal:Arte moderna' ) );
	assert.ok( !disponiveis( a, pagina( 'Portal:Arte' ) ).includes( 'eliminar' ) );

	a.ronda.getModule( 'mover' ).open( pagina( 'Portal:Arte' ) );
	assert.strictEqual( a.$( '.ui-dialog' ).length, 0, 'nenhuma janela' );
	assert.ok( a.notificacoes.some( ( n ) => /Portal:Arte" é uma página blindada/.test( n ) ), 'avisa' );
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

test( 'Preferências: a lista de páginas blindadas, uma por linha', async () => {
	const a = criar();

	a.ronda.openPreferences();
	const $d = a.$( '.ronda-dialog' ).last();
	const $t = $d.find( 'textarea[data-pref="locked.pages"]' );

	assert.strictEqual( $t.length, 1 );
	$t.val( 'Portal:Arte\n\n  Wikipédia:Café_dos_novatos  \n' );
	$d.parent().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'options' ).some( ( c ) => c.optionname === 'userjs-ronda' ) );
	const p = JSON.parse( a.escritas( 'options' ).find( ( c ) => c.optionname === 'userjs-ronda' ).optionvalue );
	assert.deepStrictEqual( p.locked.pages, [ 'Portal:Arte', 'Wikipédia:Café dos novatos' ] );
} );
