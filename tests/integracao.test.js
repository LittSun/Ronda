'use strict';

/*
 * Integração com outras ferramentas (Atalaia): barra montada num contêiner para o
 * contexto de outra página, módulos registrados depois da barra pronta e páginas
 * hospedeiras (Especial:Página em branco/Atalaia), onde a barra não vai para o topo.
 */
const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente.js' );

function botoes( $, $raiz ) {
	return $raiz.find( '.ronda-btn' ).map( function () {
		return this.className.match( /ronda-btn-([a-z]+)/ )[ 1 ];
	} ).get().join( ' ' );
}

test( 'contextFor monta um contexto de diff para qualquer página', () => {
	const { ronda } = criar( { rights: [ 'edit', 'rollback' ] } );
	const ctx = ronda.contextFor( { page: 'Usuário(a):Fulano/Teste', ns: 2, oldId: 10, newId: 11, user: '1.2.3.4' } );

	assert.strictEqual( ctx.type, 'diff' );
	assert.strictEqual( ctx.title, 'Fulano/Teste' );
	assert.strictEqual( ctx.oldId, 10 );
	assert.strictEqual( ctx.targetUser, '1.2.3.4' );
	assert.ok( ctx.rights.indexOf( 'rollback' ) !== -1 );
} );

test( 'mountToolbar: barra dentro do contêiner, com os módulos do diff; montar de novo substitui', () => {
	const { ronda, $ } = criar( { rights: [ 'edit', 'rollback' ] } );
	const $c = $( '<div id="hospede"></div>' ).appendTo( 'body' );

	ronda.mountToolbar( $c, ronda.contextFor( { page: 'Brasil', ns: 0, oldId: 10, newId: 11, user: '1.2.3.4' } ) );
	assert.strictEqual( $( '#ronda-toolbar' ).length, 1 );
	assert.strictEqual( $c.children( '#ronda-toolbar' ).length, 1 );
	assert.ok( $c.find( '#ronda-toolbar' ).hasClass( 'ronda-mounted' ) );
	assert.match( botoes( $, $c ), /reverter/ );
	assert.match( botoes( $, $c ), /avisar/ );
	assert.strictEqual( ronda.ctx.page, 'Brasil' );

	// Outra edição, de uma página nova (sem versão anterior): sem Reverter
	ronda.mountToolbar( $c, ronda.contextFor( { page: 'Portugal', ns: 0, newId: 20, user: '1.2.3.4' } ) );
	assert.strictEqual( $( '#ronda-toolbar' ).length, 1 );
	assert.doesNotMatch( botoes( $, $c ), /reverter/ );
	assert.strictEqual( ronda.ctx.page, 'Portugal' );
} );

test( 'módulo registrado depois da barra pronta aparece sem recarregar', () => {
	const { ronda, $ } = criar( { rights: [ 'edit' ] } );
	const $c = $( '<div></div>' ).appendTo( 'body' );
	let abriu = null;

	ronda.mountToolbar( $c, ronda.contextFor( { page: 'Brasil', ns: 0, oldId: 10, newId: 11, user: '1.2.3.4' } ) );
	ronda.barReady = true;
	ronda.registerModule( {
		id: 'atalaia',
		label: 'Atalaia',
		order: 95,
		isAvailable: () => true,
		open: ( ctx ) => {
			abriu = ctx;
		}
	} );
	const $b = $c.find( '.ronda-btn-atalaia' );

	assert.strictEqual( $b.length, 1 );
	$b.trigger( 'click' );
	assert.strictEqual( abriu.page, 'Brasil' );
} );

test( 'refreshToolbar mantém o nome, os selos e os painéis abertos', () => {
	const { ronda, $ } = criar( { rights: [ 'edit' ], rondaConfig: { dryRun: true } } );
	const $c = $( '<div></div>' ).appendTo( 'body' );

	ronda.mountToolbar( $c, ronda.contextFor( { page: 'Brasil', ns: 0, oldId: 10, newId: 11, user: '1.2.3.4' } ) );
	assert.strictEqual( $c.find( '.ronda-dry' ).length, 1 );
	ronda.ui.togglePanel( 'teste', ( $p ) => $p.text( 'painel' ) );
	// Fora de um contêiner, a atualização só troca os grupos de botões
	$c.find( '#ronda-toolbar' ).appendTo( 'body' );
	$c.remove();
	ronda.refreshToolbar();
	const $bar = $( '#ronda-toolbar' );

	assert.strictEqual( $bar.find( '.ronda-brand' ).length, 1 );
	assert.strictEqual( $bar.find( '.ronda-userpanel' ).text(), 'painel' );
	assert.strictEqual( $bar.children( '.ronda-toolbar-group' ).length >= 1, true );
	// Os grupos ficam antes dos painéis
	assert.ok( $bar.children().index( $bar.children( '.ronda-toolbar-group' ).last() ) < $bar.children().index( $bar.children( '.ronda-userpanel' ) ) );
} );

test( 'togglePanel com chave: outro alvo refaz o painel em vez de fechá-lo', () => {
	const { ronda, $ } = criar( { rights: [ 'edit' ] } );
	const $c = $( '<div></div>' ).appendTo( 'body' );
	const montar = ( nome ) => ( $p ) => $p.text( 'painel de ' + nome );

	ronda.mountToolbar( $c, ronda.contextFor( { page: 'Brasil', ns: 0 } ) );
	const $p = ronda.ui.togglePanel( 'info', montar( 'A' ), '|A' );
	assert.notStrictEqual( $p.css( 'display' ), 'none' );
	assert.strictEqual( $p.text(), 'painel de A' );

	// Outro usuário (ex.: pela paleta): o mesmo painel, refeito e visível
	ronda.ui.togglePanel( 'info', montar( 'B' ), '|B' );
	assert.notStrictEqual( $p.css( 'display' ), 'none' );
	assert.strictEqual( $p.text(), 'painel de B' );
	assert.strictEqual( $( '#ronda-toolbar .ronda-userpanel' ).length, 1 );

	// O mesmo alvo alterna, como antes
	ronda.ui.togglePanel( 'info', montar( 'B' ), '|B' );
	assert.strictEqual( $p.css( 'display' ), 'none' );
	ronda.ui.togglePanel( 'info', montar( 'B' ), '|B' );
	assert.notStrictEqual( $p.css( 'display' ), 'none' );
	// Outro alvo com o painel fechado: abre já refeito
	ronda.ui.togglePanel( 'info', montar( 'B' ), '|B' );
	ronda.ui.togglePanel( 'info', montar( 'C' ), '|C' );
	assert.notStrictEqual( $p.css( 'display' ), 'none' );
	assert.strictEqual( $p.text(), 'painel de C' );
} );

test( 'página hospedeira: Especial:Página em branco/Atalaia', () => {
	const fora = criar();

	assert.strictEqual( fora.ronda.isHostPage(), false );

	const { ronda } = criar( { config: { wgNamespaceNumber: -1, wgCanonicalSpecialPageName: 'Blankpage', wgTitle: 'Página em branco/Atalaia' } } );

	assert.strictEqual( ronda.isHostPage(), true );
	// Sem contêiner montado, a atualização não põe a barra no topo
	assert.strictEqual( ronda.refreshToolbar(), null );
} );

test( 'ronda.saved: edições e reversões gravadas avisam outras ferramentas', async () => {
	const { ronda, window: w, esperar } = criar( {
		rights: [ 'edit', 'rollback' ],
		onPost: ( p ) => p.action === 'rollback' ?
			{ rollback: { title: p.title, revid: 21, last_revid: 20 } } :
			p.action === 'edit' ? { edit: { result: 'Success', title: p.title, newrevid: 31, oldrevid: 30 } } : undefined
	} );
	const vistos = [];

	// O mw.hook do ambiente é mudo: um de verdade só para este teste
	const hooks = {};

	w.mw.hook = ( n ) => ( {
		add: ( fn ) => ( hooks[ n ] = hooks[ n ] || [] ).push( fn ),
		fire: ( ...args ) => ( hooks[ n ] || [] ).forEach( ( fn ) => fn( ...args ) )
	} );
	w.mw.hook( 'ronda.saved' ).add( ( d ) => vistos.push( JSON.parse( JSON.stringify( d ) ) ) );
	await ronda.api.postWithToken( 'rollback', { action: 'rollback', title: 'Brasil', user: 'Vândalo', summary: 'Revertidas' } );
	await ronda.api.postWithToken( 'csrf', { action: 'edit', title: 'Brasil', undo: 30, summary: 'Desfeita' } );
	await ronda.api.postWithToken( 'csrf', { action: 'protect', title: 'Brasil' } );
	await esperar();

	assert.strictEqual( vistos.length, 2 );
	assert.deepStrictEqual( vistos[ 0 ], { action: 'rollback', title: 'Brasil', newrevid: 21, oldrevid: 20, undo: null, created: false, summary: 'Revertidas', user: 'Vândalo', undoing: false } );
	assert.strictEqual( vistos[ 1 ].action, 'edit' );
	assert.strictEqual( vistos[ 1 ].undo, 30 );
	assert.strictEqual( vistos[ 1 ].newrevid, 31 );
} );

test( 'refreshToolbar mantém o menu "Mais" funcionando na barra que já estava na página', () => {
	const { ronda, $ } = criar( { rights: [ 'edit', 'rollback' ], rondaConfig: { toolbar: { more: [ 'avisar' ] } } } );

	ronda.useContext( ronda.contextFor( { page: 'Brasil', ns: 0, oldId: 10, newId: 11, user: 'Fulano' } ) );
	const $bar = ronda.renderToolbar( ( $b ) => $b.appendTo( 'body' ) );

	ronda.barReady = true;
	ronda.registerModule( { id: 'tardio', label: 'Tardio', isAvailable: () => true, open: () => {} } );
	assert.strictEqual( $( '#ronda-toolbar' )[ 0 ], $bar[ 0 ] ); // a mesma barra, com os botões novos
	assert.strictEqual( $bar.find( '.ronda-btn-tardio' ).length, 1 );
	const $item = $bar.find( '.ronda-btn-avisar' );

	assert.ok( $item.hasClass( 'ronda-btn-mais-item' ) );
	assert.strictEqual( $item.css( 'display' ), 'none' );
	$bar.find( '.ronda-btn-mais' ).trigger( 'click' );
	assert.notStrictEqual( $bar.find( '.ronda-btn-avisar' ).css( 'display' ), 'none' );
} );
