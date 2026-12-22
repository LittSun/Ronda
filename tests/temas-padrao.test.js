/**
 * Padrão claro e Padrão escuro: o tema padrão com o modo fixo. Embutidos no CSS
 * principal (não carregam arquivo); as cores vêm das variáveis do Codex definidas nos
 * elementos do Ronda, e o escuro repete as correções do modo escuro da wiki.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const fs = require( 'fs' );
const path = require( 'path' );
const { criar } = require( './ambiente' );

const CSS = fs.readFileSync( path.join( __dirname, '..', 'src', 'Ronda.css' ), 'utf8' ).replace( /\/\*[\s\S]*?\*\//g, '' );

test( 'Padrão claro/escuro: põem a classe e não carregam arquivo', () => {
	const a = criar();
	const pedidos = [];
	const root = a.window.document.documentElement;

	a.window.mw.loader.load = ( url ) => pedidos.push( url );
	assert.strictEqual( a.ronda.applyTheme( 'escuro' ), 'escuro' );
	assert.ok( root.classList.contains( 'ronda-tema-escuro' ) );
	assert.strictEqual( a.ronda.applyTheme( 'claro' ), 'claro' );
	assert.ok( root.classList.contains( 'ronda-tema-claro' ) );
	assert.ok( !root.classList.contains( 'ronda-tema-escuro' ) );
	assert.strictEqual( pedidos.length, 0 );
	assert.deepStrictEqual( [ ...a.ronda.THEMES.map( ( t ) => t[ 0 ] ) ], [ '', 'auto', 'claro', 'escuro', 'personalizado' ] );
} );

/** Declarações de variáveis do bloco cujo seletor começa por html.<classe> #ronda-toolbar */
function variaveis( classe ) {
	const m = new RegExp( 'html\\.' + classe + ' #ronda-toolbar,[^{]*\\{([^}]*)\\}' ).exec( CSS );

	assert.ok( m, 'bloco de ' + classe );
	return new Set( Array.from( m[ 1 ].matchAll( /(--[\w-]+)\s*:/g ), ( x ) => x[ 1 ] ) );
}

test( 'Padrão claro/escuro: toda variável usada no CSS principal está definida nos dois', () => {
	const usadas = new Set( Array.from( CSS.matchAll( /var\(\s*(--[\w-]+)/g ), ( x ) => x[ 1 ] ) );

	for ( const classe of [ 'ronda-tema-claro', 'ronda-tema-escuro' ] ) {
		const def = variaveis( classe );
		const faltam = [ ...usadas ].filter( ( v ) => !def.has( v ) );

		assert.deepStrictEqual( faltam, [], classe + ': defina estas variáveis' );
	}
} );

test( 'Padrão escuro: cada correção do modo escuro da wiki tem a sua versão no tema', () => {
	const seletores = ( re ) => new Set( Array.from( CSS.matchAll( /([^{}]+)\{/g ), ( x ) => x[ 1 ] )
		.flatMap( ( s ) => s.split( ',' ) ).map( ( s ) => s.trim() ).filter( ( s ) => re.test( s ) ) );
	const noite = [ ...seletores( /^html\.skin-theme-clientpref-night/ ) ]
		.map( ( s ) => s.replace( /^html\.skin-theme-clientpref-night(:not\( \.ronda-tema-original \))?/, 'html.ronda-tema-escuro' ) );
	const escuro = seletores( /^html\.ronda-tema-escuro / );

	assert.ok( noite.length > 10 );
	assert.deepStrictEqual( noite.filter( ( s ) => !escuro.has( s ) ), [] );
} );
