/**
 * Temas sem lista fixa no código: a lista vem da wiki (Ronda-temas.json), qualquer folha
 * de um site da Wikimedia pode ser usada ("Outra folha de estilo"), e o Automático lê as
 * cores da página.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function comCarregador( opts ) {
	const a = criar( opts || {} );
	const pedidos = [];

	a.window.mw.loader.load = ( url ) => pedidos.push( decodeURIComponent( url ) );
	return { a, pedidos, root: a.window.document.documentElement };
}

test( 'themeSheetUrl: página desta wiki ou endereço de um site da Wikimedia; outro site, não', () => {
	const { a } = comCarregador();
	const u = ( s ) => {
		const r = a.ronda.themeSheetUrl( s );
		return r && decodeURIComponent( r );
	};

	assert.match( u( 'Usuário:Fulano/Tema.css' ), /title=Usuário:Fulano\/Tema\.css&action=raw&ctype=text\/css$/ );
	assert.strictEqual( u( 'https://meta.wikimedia.org/wiki/Usuário:Fulano/Tema.css' ),
		'https://meta.wikimedia.org/w/index.php?title=Usuário:Fulano/Tema.css&action=raw&ctype=text/css' );
	assert.strictEqual( u( 'https://en.wikipedia.org/w/index.php?title=User:X/a.css' ),
		'https://en.wikipedia.org/w/index.php?title=User:X/a.css&action=raw&ctype=text/css' );
	assert.match( u( 'http://commons.wikimedia.org/wiki/User:X/a.css' ), /^https:\/\/commons\.wikimedia\.org\// );
	assert.match( u( '//www.mediawiki.org/wiki/User:X/a.css' ), /^https:\/\/www\.mediawiki\.org\// );
	for ( const ruim of [ 'https://exemplo.com/a.css', 'https://wikipedia.org.exemplo.com/a.css', 'https://naowikipedia.org/a.css', '', '  ', 'a|b' ] ) {
		assert.strictEqual( a.ronda.themeSheetUrl( ruim ), null, ruim );
	}
} );

test( 'Outra folha de estilo: classe ronda-tema-personalizado e a folha carregada; sem a base, desliga o estilo do Ronda', () => {
	const { a, pedidos, root } = comCarregador();

	assert.strictEqual( a.ronda.applyTheme( 'personalizado', 'Usuário:Fulano/Tema.css', true ), 'personalizado' );
	assert.ok( root.classList.contains( 'ronda-tema-personalizado' ) );
	assert.ok( !root.classList.contains( 'ronda-tema-original' ) );
	assert.match( pedidos[ 0 ], /Usuário:Fulano\/Tema\.css/ );

	a.ronda.applyTheme( 'personalizado', 'Usuário:Fulano/Tema.css', false );
	assert.ok( root.classList.contains( 'ronda-tema-original' ), 'sem o estilo do Ronda por baixo' );
	assert.strictEqual( pedidos.length, 1, 'a mesma folha não carrega de novo' );

	assert.strictEqual( a.ronda.applyTheme( 'personalizado', 'https://exemplo.com/x.css' ), null );
	assert.doesNotMatch( root.className, /ronda-tema-/ );
	assert.strictEqual( pedidos.length, 1 );
} );

test( 'Tema da lista com página própria: carrega a página da lista, com a classe do id', () => {
	const { a, pedidos, root } = comCarregador();

	a.ronda.applyTheme( 'comunidade', 'Usuário:Beltrano/Ronda-comunidade.css' );
	assert.ok( root.classList.contains( 'ronda-tema-comunidade' ) );
	assert.match( pedidos[ 0 ], /Usuário:Beltrano\/Ronda-comunidade\.css/ );
} );

test( 'Lista de temas: lida da wiki, ignorando itens inválidos; os embutidos vêm antes e a folha própria por último', async () => {
	const lista = JSON.stringify( [ { id: 'terminal', nome: 'Terminal' }, { id: 'Ruim!', nome: 'x' }, { id: 'sem-nome' },
		{ id: 'comunidade', nome: 'Da comunidade', pagina: 'Usuário:Beltrano/c.css' } ] );
	const { a } = comCarregador( { responder: ( p ) => ( /Ronda-temas\.json$/.test( p.titles || '' )
		? { query: { pages: [ { revisions: [ { slots: { main: { content: lista } } } ] } ] } } : undefined ) } );
	const r = await new Promise( ( ok ) => a.ronda.loadThemeList().then( ok ) );

	assert.deepStrictEqual( JSON.parse( JSON.stringify( r ) ), [ [ 'terminal', 'Terminal', '' ], [ 'comunidade', 'Da comunidade', 'Usuário:Beltrano/c.css' ] ] );
	assert.deepStrictEqual( [ ...a.ronda.themes().map( ( t ) => t[ 0 ] ) ], [ '', 'auto', 'claro', 'escuro', 'terminal', 'comunidade', 'personalizado' ] );
} );

test( 'Preferências: "Outra folha de estilo" mostra o campo; a página digitada entra na prévia e é salva', async () => {
	const { a, pedidos, root } = comCarregador();

	a.ronda.openPreferences();
	const $sel = a.$( '.ronda-dialog select[data-pref="theme"]' );
	const $folha = a.$( '.ronda-dialog [data-pref="themeSheet"]' );

	assert.strictEqual( $folha.closest( '.ronda-row' ).css( 'display' ), 'none', 'escondido fora de "Outra folha"' );
	$sel.val( 'personalizado' ).trigger( 'change' );
	assert.notStrictEqual( $folha.closest( '.ronda-row' ).css( 'display' ), 'none' );

	$folha.val( 'https://exemplo.com/x.css' ).trigger( 'change' );
	assert.ok( $folha.hasClass( 'ui-state-error' ), 'avisa que o site não é aceito' );
	assert.strictEqual( pedidos.length, 0 );

	$folha.val( 'Usuário:Fulano/Tema.css' ).trigger( 'change' );
	assert.ok( root.classList.contains( 'ronda-tema-personalizado' ) );
	assert.match( pedidos[ 0 ], /Usuário:Fulano\/Tema\.css/ );

	a.$( '.ronda-dialog .ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.notificacoes.includes( 'Tema aplicado.' ) );
	const salvo = JSON.parse( a.escritas( 'options' )[ 0 ].optionvalue );

	assert.strictEqual( salvo.theme, 'personalizado' );
	assert.strictEqual( salvo.themeSheet, 'Usuário:Fulano/Tema.css' );
	assert.strictEqual( a.ronda.config.themeSheet, 'Usuário:Fulano/Tema.css', 'aplicado sem recarregar' );
} );

/** Página com as cores de uma folha escura de usuário (fundo em #content, texto branco) */
function paginaEscura( a ) {
	const d = a.window.document;
	const content = d.createElement( 'div' );

	content.id = 'content';
	content.style.backgroundColor = 'rgb(46, 49, 54)';
	d.body.insertBefore( content, d.getElementById( 'bodyContent' ) );
	content.appendChild( d.getElementById( 'bodyContent' ) );
	d.getElementById( 'bodyContent' ).style.color = 'rgb(255, 255, 255)';
	return content;
}

function cores( a ) {
	const el = a.window.document.getElementById( 'ronda-tema-auto-cores' );
	return el ? el.textContent : '';
}

test( 'Automático: página escura de um CSS próprio (sem o Codex) vira Ronda escuro, com as cores da página', () => {
	const { a, pedidos, root } = comCarregador();

	paginaEscura( a );
	assert.strictEqual( a.ronda.applyTheme( 'auto' ), 'auto' );
	assert.ok( root.classList.contains( 'ronda-tema-auto' ) );
	assert.ok( root.classList.contains( 'ronda-tema-escuro' ), 'as correções do modo escuro do jQuery UI' );
	assert.match( cores( a ), /--background-color-base: #2e3136;/ );
	assert.match( cores( a ), /--color-base: #ffffff;/ );
	assert.match( cores( a ), /html\.ronda-tema-auto\.ronda-tema-auto \.ronda-dialog/ );
	assert.match( cores( a ), /color-scheme: dark/ );
	assert.strictEqual( pedidos.length, 0, 'não carrega arquivo' );
} );

test( 'Automático: página sem fundo definido = clara; trocar de tema tira as cores', () => {
	const { a, root } = comCarregador();

	a.ronda.applyTheme( 'auto' );
	assert.ok( root.classList.contains( 'ronda-tema-claro' ) );
	assert.match( cores( a ), /--background-color-base: #ffffff;/ );
	a.ronda.applyTheme( 'escuro' );
	assert.strictEqual( cores( a ), '' );
	assert.ok( !root.classList.contains( 'ronda-tema-auto' ) );
	assert.ok( root.classList.contains( 'ronda-tema-escuro' ) );
} );

test( 'Automático: página invertida por filtro fica como está (o Ronda já é invertido junto)', () => {
	const { a, root } = comCarregador();

	paginaEscura( a );
	a.window.document.documentElement.style.filter = 'invert(1) hue-rotate(180deg)';
	a.ronda.applyTheme( 'auto' );
	assert.strictEqual( cores( a ), '' );
	assert.ok( !root.classList.contains( 'ronda-tema-escuro' ) );
} );

test( 'Automático: o skin trocou o modo (classe em <html>) e o Ronda lê as cores de novo', async () => {
	const { a, root } = comCarregador();
	const content = paginaEscura( a );

	a.ronda.applyTheme( 'auto' );
	assert.ok( root.classList.contains( 'ronda-tema-escuro' ) );
	content.style.backgroundColor = 'rgb(255, 255, 255)';
	a.window.document.getElementById( 'bodyContent' ).style.color = 'rgb(32, 33, 34)';
	root.classList.add( 'skin-theme-clientpref-day' );
	await a.ate( () => root.classList.contains( 'ronda-tema-claro' ) );
	assert.ok( !root.classList.contains( 'ronda-tema-escuro' ) );
	assert.match( cores( a ), /--background-color-base: #ffffff;/ );
	a.ronda.applyTheme( '' );
} );
