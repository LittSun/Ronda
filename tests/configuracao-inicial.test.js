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
