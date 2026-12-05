'use strict';

/*
 * Complementos (ronda.addons): outras ferramentas acrescentam botões ao menu
 * "Complementos", que só aparece quando algum vale para a página.
 */
const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente.js' );

function montar( a ) {
	const $c = a.$( '<div></div>' ).appendTo( 'body' );

	a.ronda.mountToolbar( $c, a.ronda.contextFor( { page: 'Brasil', ns: 0, oldId: 10, newId: 11, user: '1.2.3.4' } ) );
	a.ronda.barReady = true;
	return $c;
}

test( 'sem complementos, não há menu Complementos', () => {
	const a = criar( { rights: [ 'edit' ] } );
	const $c = montar( a );

	assert.strictEqual( $c.find( '.ronda-btn-complementos' ).length, 0 );
	assert.strictEqual( a.ronda.addons.list().length, 0 );
	assert.strictEqual( a.ronda.API_VERSION, 1 );
} );

test( 'complemento entra no menu, escondido até abrir; clique abre com o contexto', () => {
	const a = criar( { rights: [ 'edit' ] } );
	const $c = montar( a );
	let aberto = null;

	assert.strictEqual( a.ronda.addons.add( { id: 'minha', label: 'Minha', source: 'Usuário:Fulano/x.js', open: ( ctx ) => {
		aberto = ctx.page;
	} } ), true );
	const $menu = $c.find( '.ronda-btn-complementos' );
	const $item = $c.find( '.ronda-btn-minha' );

	assert.strictEqual( $menu.length, 1 );
	assert.ok( $item.hasClass( 'ronda-btn-addon-item' ) );
	assert.strictEqual( $item.css( 'display' ), 'none' );
	$menu.trigger( 'click' );
	assert.notStrictEqual( $c.find( '.ronda-btn-minha' ).css( 'display' ), 'none' );
	assert.strictEqual( $menu.attr( 'aria-expanded' ), 'true' );
	$c.find( '.ronda-btn-minha' ).trigger( 'click' );
	assert.strictEqual( aberto, 'Brasil' );
	assert.strictEqual( a.ronda.addons.list()[ 0 ].source, 'Usuário:Fulano/x.js' );
} );

test( 'complemento que não vale para a página: sem menu', () => {
	const a = criar( { rights: [ 'edit' ] } );
	const $c = montar( a );

	a.ronda.addons.add( { id: 'nunca', label: 'Nunca', isAvailable: () => false, open: () => {} } );
	assert.strictEqual( $c.find( '.ronda-btn-complementos' ).length, 0 );
} );

test( 'definição inválida ou id repetido: recusado', () => {
	const a = criar( { rights: [ 'edit' ] } );

	assert.strictEqual( a.ronda.addons.add( { label: 'Sem id', open: () => {} } ), false );
	assert.strictEqual( a.ronda.addons.add( { id: 'x y', label: 'Espaço', open: () => {} } ), false );
	assert.strictEqual( a.ronda.addons.add( { id: 'sem-open', label: 'Sem open' } ), false );
	assert.strictEqual( a.ronda.addons.add( { id: 'avisar', label: 'Outro Avisar', open: () => {} } ), false, 'id de módulo existente' );
	assert.strictEqual( a.ronda.addons.list().length, 0 );
} );

test( 'erro num complemento fica isolado: some da barra ou avisa ao abrir', () => {
	const a = criar( { rights: [ 'edit' ] } );
	const $c = montar( a );

	a.ronda.addons.add( { id: 'quebrado', label: 'Quebrado', isAvailable: () => {
		throw new Error( 'x' );
	}, open: () => {} } );
	a.ronda.addons.add( { id: 'falha', label: 'Falha', open: () => {
		throw new Error( 'y' );
	} } );
	assert.strictEqual( $c.find( '.ronda-btn-quebrado' ).length, 0 );
	assert.ok( $c.find( '.ronda-btn-avisar' ).length, 'o resto da barra continua' );
	$c.find( '.ronda-btn-falha' ).trigger( 'click' );
	assert.match( a.notificacoes.join( ' ' ), /O complemento "Falha" teve um erro/ );
} );

test( 'o diagnóstico lista os complementos, com a origem', () => {
	const a = criar( { rights: [ 'edit' ] } );

	montar( a );
	a.ronda.addons.add( { id: 'minha', label: 'Minha', source: 'Usuário:Fulano/x.js', open: () => {} } );
	a.ronda.openDiagnostics();
	assert.match( a.$( '.ronda-diag' ).text(), /Complementos.*Minha \(Usuário:Fulano\/x\.js\)/ );
} );
