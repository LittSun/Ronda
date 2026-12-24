/**
 * Configuração inicial (ronda.setup.open): as escolhas montadas pelas permissões, gravadas
 * como preferências normais; "Usar os padrões" só marca as boas-vindas como vistas;
 * fechar não grava nada e desfaz a prévia do tema.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function abrir( rights ) {
	const a = criar( { rights, ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true } } );
	let fim = 'aberta';

	a.ronda.setup.open().then( ( c ) => {
		fim = c;
	}, () => {
		fim = 'fechada';
	} );
	const $d = a.$( '.ronda-setup' );
	const botao = ( t ) => $d.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' ).filter( ( _i, b ) => a.$( b ).text() === t );

	return { a, $d, botao, fim: () => fim };
}

const opcoes = ( a, nome ) => a.escritas( 'options' ).filter( ( c ) => c.optionname === nome );

test( 'Configuração inicial: editor vê reversão, vigilância, tema e simulação, sem filas administrativas', () => {
	const { $d } = abrir( [ 'edit', 'patrol' ] );
	const prefs = [ ...$d.find( '[data-pref]' ) ].map( ( e ) => e.getAttribute( 'data-pref' ) );

	assert.deepStrictEqual( prefs, [ 'theme', 'revert.links.diff', 'revert.links.history', 'revert.links.contribs',
		'revert.links.recentchanges', 'revert.links.watchlist', 'revert.confirm', 'revert.vandalWarn', 'watchlist', 'dryRun' ] );
} );

test( 'Configuração inicial: sem edição, sem reversão; filas só as que a conta pode usar', () => {
	const leitor = abrir( [] );

	assert.strictEqual( leitor.$d.find( '[data-pref^="revert."]' ).length, 0 );
	assert.strictEqual( leitor.$d.find( '[data-pref^="adminQueues."]' ).length, 0 );

	const eliminador = abrir( [ 'edit', 'delete', 'undelete' ] );

	assert.deepStrictEqual( [ ...eliminador.$d.find( '[data-pref^="adminQueues."]' ) ].map( ( e ) => e.getAttribute( 'data-pref' ) ),
		[ 'adminQueues.er', 'adminQueues.esr', 'adminQueues.undelete' ] );
} );

test( 'Configuração inicial: Salvar grava as escolhas como preferências e marca as boas-vindas como vistas', async () => {
	const { a, $d, botao, fim } = abrir( [ 'edit', 'block' ] );

	$d.find( '[data-pref="revert.links.history"]' ).prop( 'checked', false );
	$d.find( '[data-pref="dryRun"]' ).prop( 'checked', true );
	$d.find( '[data-pref="watchlist"]' ).val( 'nochange' );
	botao( 'Salvar' ).trigger( 'click' );
	await a.ate( () => opcoes( a, a.ronda.PREFS_OPTION ).length === 1 );

	const salvas = JSON.parse( opcoes( a, a.ronda.PREFS_OPTION )[ 0 ].optionvalue );

	assert.strictEqual( salvas.revert.links.history, false );
	assert.strictEqual( salvas.revert.links.diff, true );
	assert.strictEqual( salvas.dryRun, true );
	assert.strictEqual( salvas.watchlist, 'nochange' );
	assert.strictEqual( salvas.adminQueues.unblock, true );
	assert.strictEqual( salvas.theme, undefined, 'o tema não mudou: não é gravado' );
	assert.strictEqual( opcoes( a, a.ronda.WELCOME_OPTION ).length, 1 );
	await a.ate( () => fim() && typeof fim() === 'object' );
	assert.strictEqual( a.$( '.ronda-setup' ).length, 0 );
} );

test( 'Configuração inicial: "Usar os padrões" não grava preferências; fechar não grava nada e desfaz a prévia do tema', async () => {
	const p = abrir( [ 'edit' ] );

	p.botao( 'Usar os padrões' ).trigger( 'click' );
	await p.a.ate( () => opcoes( p.a, p.a.ronda.WELCOME_OPTION ).length === 1 );
	assert.strictEqual( opcoes( p.a, p.a.ronda.PREFS_OPTION ).length, 0 );
	await p.a.ate( () => p.fim() === null );

	const f = abrir( [ 'edit' ] );
	const html = f.a.window.document.documentElement;

	f.$d.find( '[data-pref="theme"]' ).val( 'escuro' ).trigger( 'change' );
	assert.ok( html.classList.contains( 'ronda-tema-escuro' ) );
	f.$d.closest( '.ui-dialog' ).find( '.ui-dialog-titlebar-close' ).trigger( 'click' );
	await f.a.ate( () => f.fim() === 'fechada' );
	assert.ok( !html.classList.contains( 'ronda-tema-escuro' ) );
	assert.strictEqual( f.a.escritas( 'options' ).length, 0 );
} );

test( 'Configuração inicial: quem já configurou o Ronda vê a configuração atual', () => {
	const salvas = { revert: { links: { history: false, watchlist: false }, confirm: true }, watchlist: 'watch', dryRun: true, adminQueues: { esr: false } };
	const a = criar( { rights: [ 'edit', 'delete' ], options: { 'userjs-ronda': JSON.stringify( salvas ) },
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true } } );

	a.ronda.setup.open();
	const $d = a.$( '.ronda-setup' );
	const marcada = ( p ) => $d.find( `[data-pref="${ p }"]` ).prop( 'checked' );

	assert.strictEqual( marcada( 'revert.links.history' ), false );
	assert.strictEqual( marcada( 'revert.links.watchlist' ), false );
	assert.strictEqual( marcada( 'revert.links.diff' ), true, 'o que não foi salvo fica no padrão' );
	assert.strictEqual( marcada( 'revert.confirm' ), true );
	assert.strictEqual( marcada( 'dryRun' ), true );
	assert.strictEqual( marcada( 'adminQueues.esr' ), false );
	assert.strictEqual( marcada( 'adminQueues.er' ), true );
	assert.strictEqual( $d.find( '[data-pref="watchlist"]' ).val(), 'watch' );
} );

test( 'Configuração inicial: quem já usava fica com a oferta pendente até salvar ou descartar; fechar não conta', async () => {
	const comBarra = ( options ) => {
		const a = criar( { rights: [ 'edit' ], options, ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true } } );

		a.$( 'body' ).append( '<div id="ronda-toolbar"><span class="ronda-brand"><span class="ronda-brand-caret"> ▾</span></span></div>' );
		return a;
	};
	const fechar = ( a ) => a.$( '.ronda-setup' ).closest( '.ui-dialog' ).find( '.ui-dialog-titlebar-close' ).trigger( 'click' );
	const botao = ( a, t ) => a.$( '.ronda-setup' ).closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' ).filter( ( _i, b ) => a.$( b ).text() === t );

	// Viu as novidades de uma versão anterior: a opção fica "pendente" e a faixa traz o botão
	const antigo = comBarra( { 'userjs-ronda-novidades': '0.20.0' } );

	antigo.ronda.meta.showNews( antigo.$( '#ronda-toolbar' ) );
	assert.strictEqual( antigo.opcoes[ antigo.ronda.SETUP_OPTION ], 'pendente' );
	assert.strictEqual( antigo.$( '.ronda-news-config button' ).text(), 'Revisar a configuração' );

	// Fechar a janela é ignorar: continua pendente
	antigo.$( '.ronda-news-config button' ).trigger( 'click' );
	fechar( antigo );
	assert.strictEqual( antigo.opcoes[ antigo.ronda.SETUP_OPTION ], 'pendente' );
	assert.strictEqual( antigo.$( '.ronda-news-config' ).length, 1 );

	// "Usar os padrões" é descartar: a opção sai da conta (reset), e a oferta some
	antigo.$( '.ronda-news-config button' ).trigger( 'click' );
	botao( antigo, 'Usar os padrões' ).trigger( 'click' );
	await antigo.ate( () => antigo.escritas( 'options' ).some( ( c ) => c.optionname === antigo.ronda.SETUP_OPTION && c.optionvalue === undefined ) );
	await antigo.ate( () => antigo.$( '.ronda-news-config' ).length === 0 );

	// Novo (as boas-vindas marcam a versão atual) ou sem novidades vistas: nunca recebe a opção
	const novo = comBarra( { 'userjs-ronda-novidades': antigo.ronda.version, 'userjs-ronda-boasvindas': '1' } );

	novo.ronda.meta.showNews( novo.$( '#ronda-toolbar' ) );
	assert.strictEqual( novo.opcoes[ novo.ronda.SETUP_OPTION ], undefined );

	// Já está na versão da configuração: as novidades de uma correção não criam a opção de novo
	const depois = comBarra( { 'userjs-ronda-novidades': antigo.ronda.SETUP_SINCE } );

	depois.ronda.meta.showNews( depois.$( '#ronda-toolbar' ) );
	assert.strictEqual( depois.opcoes[ depois.ronda.SETUP_OPTION ], undefined );
	assert.strictEqual( depois.$( '.ronda-news-config' ).length, 0 );
} );
