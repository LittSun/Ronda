/** Meta-painel, novidades e relato de erro */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function comBarra( opts ) {
	const a = criar( Object.assign( { ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true } }, opts ) );

	a.$( 'body' ).append( '<div id="ronda-toolbar"><span class="ronda-brand">Ronda</span></div>' );
	return a;
}

test( 'Meta-painel: versão, novidades, opções rápidas e links', async () => {
	const a = comBarra();

	a.ronda.openMeta();
	const t = a.$( '#ronda-toolbar' ).text();

	assert.match( t, new RegExp( a.ronda.version.replace( /\./g, '\\.' ) ) );
	assert.match( t, /Modo de simulação/ );
	assert.match( t, /Preferências…/ );
	assert.match( t, /Informar erro/ );
	assert.match( t, /Histórico de versões/ );
} );

test( 'Meta-painel: opção rápida grava a preferência', async () => {
	const a = comBarra();

	a.ronda.openMeta();
	a.$( '.ronda-meta-quick input' ).first().prop( 'checked', true ).trigger( 'change' );
	await a.esperar();
	const c = a.escritas( 'options' ).filter( ( x ) => x.optionname === 'userjs-ronda' )[ 0 ];

	assert.ok( c );
	assert.strictEqual( JSON.parse( c.optionvalue ).dryRun, true );
} );

test( 'Novidades: faixa só com as novidades, uma vez por versão, e selo "novo" no nome', async () => {
	const a = comBarra( { options: { 'userjs-ronda-novidades': '0.0.1' } } );
	const $bar = a.$( '#ronda-toolbar' );

	$bar.find( '.ronda-brand' ).append( '<span class="ronda-brand-caret"> ▾</span>' );
	a.ronda.meta.showNews( $bar );
	// "Novidades da versão X" (uma versão) ou "Novidades do Ronda, da versão X à Y" (várias)
	assert.match( $bar.text(), /Novidades d[ao] /, 'depende das novidades atuais' );
	assert.doesNotMatch( $bar.text(), /Modo de simulação/, 'sem as configurações' );
	assert.strictEqual( $bar.find( '.ronda-news-badge' ).length, 1 );
	assert.strictEqual( a.opcoes[ 'userjs-ronda-novidades' ], a.ronda.version );

	// Fechar sem ler: a faixa some, o selo fica
	$bar.find( '.ronda-news-actions a' ).eq( 1 ).trigger( 'click' );
	assert.strictEqual( $bar.find( '.ronda-news' ).length, 0 );
	assert.strictEqual( $bar.find( '.ronda-news-badge' ).length, 1 );

	// Abrir o meta-painel pelo nome: o selo some e a versão fica lida
	a.ronda.openMeta();
	assert.strictEqual( $bar.find( '.ronda-news-badge' ).length, 0 );
	assert.strictEqual( a.opcoes[ 'userjs-ronda-novidades-lidas' ], a.ronda.version );
} );

test( 'Novidades: na próxima página, sem faixa; com "Não mostrar mais", só o selo', async () => {
	const v = criar().ronda.version;
	const a = comBarra( { options: { 'userjs-ronda-novidades': v } } );

	a.$( '#ronda-toolbar .ronda-brand' ).append( '<span class="ronda-brand-caret"> ▾</span>' );
	a.ronda.meta.showNews( a.$( '#ronda-toolbar' ) );
	assert.strictEqual( a.$( '.ronda-news' ).length, 0 );
	assert.strictEqual( a.$( '.ronda-news-badge' ).length, 1, 'ainda não lida' );

	const b = comBarra( { options: { 'userjs-ronda-novidades': '0.0.1', 'userjs-ronda-faixas': 'off' } } );

	b.$( '#ronda-toolbar .ronda-brand' ).append( '<span class="ronda-brand-caret"> ▾</span>' );
	b.ronda.meta.showNews( b.$( '#ronda-toolbar' ) );
	assert.strictEqual( b.$( '.ronda-news' ).length, 0 );
	assert.strictEqual( b.$( '.ronda-news-badge' ).length, 1 );
} );

test( 'Novidades: quem nunca usou vê as boas-vindas, não as novidades', async () => {
	const a = comBarra();

	a.ronda.meta.showNews( a.$( '#ronda-toolbar' ) );
	assert.strictEqual( a.$( '.ronda-news, .ronda-news-badge' ).length, 0 );
} );

test( 'Informar erro: seção nova com o relato e as informações técnicas', async () => {
	const a = comBarra();

	a.ronda.openReport();
	const $d = a.$( '.ronda-dialog' ).last();

	$d.find( 'input[type=text]' ).val( 'Mover falha' );
	$d.find( 'textarea' ).val( 'Cliquei e nada.' );
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.esperar();
	const e = a.escritas( 'edit' )[ 0 ];

	assert.strictEqual( e.title, 'Wikipédia Discussão:Scripts/Ronda' );
	assert.strictEqual( e.section, 'new' );
	assert.strictEqual( e.sectiontitle, 'Mover falha' );
	assert.match( e.text, /^Cliquei e nada\.\n\n\* Versão: <nowiki>/ );
	assert.match( e.text, /\n\n~~~~$/, 'assinatura no fim, depois dos dados' );
} );

test( 'Novidades por versão: a faixa mostra só as versões ainda não vistas; o meta-painel, só a série atual', () => {
	// Versões fictícias: o teste não depende da versão nem das novidades reais
	const a = comBarra( { options: { 'userjs-ronda-novidades': '9.7.0', 'userjs-ronda-novidades-lidas': '9.7.0' } } );
	const $bar = a.$( '#ronda-toolbar' );

	a.ronda.version = '9.8.7';
	a.ronda.news = [ [ '9.8.7', 'Coisa nova' ], [ '9.8.1', 'Coisa do meio' ], [ '9.7.0', 'Coisa já vista' ] ];
	$bar.find( '.ronda-brand' ).append( '<span class="ronda-brand-caret"> ▾</span>' );
	a.ronda.meta.showNews( $bar );
	const t = $bar.find( '.ronda-news' ).text();
	assert.match( t, /Coisa nova/ );
	assert.match( t, /Coisa do meio/ );
	assert.doesNotMatch( t, /Coisa já vista/ );
	assert.match( t, /da versão 9\.8\.1 à 9\.8\.7/ );
	$bar.find( '.ronda-news' ).remove();

	a.ronda.openMeta();
	const $v = a.$( '.ronda-meta .ronda-news-version' );
	assert.strictEqual( $v.length, 2, 'só a série 9.8 no meta-painel' );
	assert.doesNotMatch( a.$( '.ronda-meta' ).text(), /Coisa já vista/ );
	assert.match( a.$( '.ronda-meta .ronda-news-older' ).text(), /Versões anteriores/ );
	assert.strictEqual( $v.filter( '.ronda-news-new' ).length, 2, 'as não lidas destacadas' );
	assert.ok( a.ronda.compareVersions( '0.14.10', '0.14.2' ) > 0 );
	// Pré-lançamentos: antes da versão fechada; números como números
	const c = a.ronda.compareVersions;
	assert.ok( c( '1.1.0-beta.1', '1.1.0' ) < 0 );
	assert.ok( c( '1.1.0', '1.1.0-beta.1' ) > 0 );
	assert.ok( c( '1.1.0-beta.10', '1.1.0-beta.2' ) > 0 );
	assert.ok( c( '1.1.0-alpha.3', '1.1.0-beta.1' ) < 0 );
	assert.ok( c( '1.1.0-beta', '1.1.0-beta.1' ) < 0 );
	assert.ok( c( '1.1.0-beta.1', '1.0.9' ) > 0 );
	assert.strictEqual( c( '1.1.0-beta.2', '1.1.0-beta.2' ), 0 );
} );

test( 'Diagnóstico: arquivos e falhas do carregador, módulos e versão publicada, lida do código (desatualizado → botão Atualizar)', async () => {
	const a = comBarra( { responder: ( p ) => p.prop === 'revisions' && /Ronda-core\.js$/.test( p.titles )
		? { query: { pages: [ { revisions: [ { timestamp: '2026-12-02T03:00:00Z', comment: 'Atualização do Ronda 1.0.0',
			slots: { main: { content: "var ronda = {\n\t\tversion: '99.0.0',\n" } } } ] } ] } } : undefined } );

	a.window.rondaLoader = { base: 'Usuário:Little Sunshine/Scripts/', files: [ 'Ronda-core.js', 'Ronda-admin.js', 'Ronda.css' ],
		loaded: [ 'Ronda-core.js' ], failed: { 'Ronda-admin.js': 'x is not defined' } };
	a.ronda.openDiagnostics();
	await a.ate( () => /99\.0\.0/.test( a.$( '.ronda-diag' ).text() ) );
	const t = a.$( '.ronda-diag' ).text();

	assert.match( t, /pelo carregador/ );
	assert.match( t, /Arquivos executados: 1\/2/ );
	assert.match( t, /Ronda-admin\.js: x is not defined/ );
	assert.match( t, /registrados/ );
	assert.match( t, /há uma versão mais nova/ );
	assert.ok( a.$( '.ronda-diag-atualizar' ).is( function () {
		return this.style.display !== 'none';
	} ), 'botão de atualizar visível' );

	// O relato leva o estado do carregamento e a versão publicada
	a.ronda.openReport();
	await a.ate( () => /Versão publicada/.test( a.$( '.ronda-report-env' ).text() ) );
	assert.match( a.$( '.ronda-report-env' ).text(), /Arquivos com falha: Ronda-admin\.js/ );
} );

test( 'Versão publicada: do código; sem ele (ou sem a versão no código), do resumo', async () => {
	const com = ( rev ) => comBarra( { responder: ( p ) => p.prop === 'revisions' && /Ronda-core\.js$/.test( p.titles )
		? { query: { pages: [ { revisions: [ rev ] } ] } } : undefined } );
	const ler = async ( a ) => {
		let r;

		a.ronda.publishedVersion().then( ( p ) => {
			r = p;
		} );
		await a.ate( () => r );
		return r;
	};

	assert.strictEqual( ( await ler( com( { comment: 'publicação manual', slots: { main: { content: "\t\tversion: '1.2.3'," } } } ) ) ).version, '1.2.3' );
	assert.strictEqual( ( await ler( com( { comment: 'Atualização do Ronda 1.0.0', slots: { main: { content: '// sem versão' } } } ) ) ).version, '1.0.0' );
	assert.strictEqual( ( await ler( com( { comment: 'publicação manual', slots: { main: { content: '' } } } ) ) ).version, null );
} );

test( 'Versão de teste: aviso no meta-painel com o caminho de volta para a estável', async () => {
	// Pelo script de usuário: ativar o gadget e tirar o Ronda da common.js
	let a = comBarra();
	a.ronda.version = '1.1.0-beta.3';
	a.ronda.openMeta();
	let $aviso = a.$( '#ronda-toolbar .ronda-teste-aviso' );

	assert.strictEqual( $aviso.length, 1 );
	assert.match( $aviso.text(), /versão de teste, do canal de testes/ );
	assert.ok( $aviso.find( 'a' ).filter( ( i, el ) => /mw-input-wpgadget-Ronda/.test( el.href ) ).length, 'ligação para os gadgets' );
	assert.ok( $aviso.find( 'a' ).filter( ( i, el ) => /common\.js/.test( decodeURIComponent( el.href ) ) ).length, 'ligação para a common.js' );

	// Pelo gadget, com "Usar a versão de teste": desmarcar a opção
	a = comBarra();
	a.ronda.version = '1.1.0-beta.3';
	a.window.rondaGadgetBeta = true;
	let abriu = 0;
	a.ronda.openPreferences = () => abriu++;
	a.ronda.openMeta();
	$aviso = a.$( '#ronda-toolbar .ronda-teste-aviso' );
	assert.match( $aviso.text(), /desmarque "Usar a versão de teste \(beta\)"/ );
	$aviso.find( 'a' ).trigger( 'click' );
	assert.strictEqual( abriu, 1, 'abre as preferências' );

	// Versão fechada: sem aviso
	a = comBarra();
	a.ronda.version = '1.1.0';
	a.ronda.openMeta();
	assert.strictEqual( a.$( '#ronda-toolbar .ronda-teste-aviso' ).length, 0 );
} );
