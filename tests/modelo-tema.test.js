/**
 * Modelo de tema (docs/modelo-tema.css): cobre todas as variáveis que o estilo do Ronda
 * usa, a parte de fundos escuros acompanha as correções do Padrão escuro, e tudo fica
 * restrito a html.ronda-tema-personalizado. Falha quando o Ronda.css muda e o modelo não.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const fs = require( 'fs' );
const path = require( 'path' );

const semComentarios = ( s ) => s.replace( /\/\*[\s\S]*?\*\//g, '' );
const RONDA = semComentarios( fs.readFileSync( path.join( __dirname, '..', 'src', 'Ronda.css' ), 'utf8' ) );
const MODELO_BRUTO = fs.readFileSync( path.join( __dirname, '..', 'docs', 'modelo-tema.css' ), 'utf8' );
const MODELO = semComentarios( MODELO_BRUTO );

/** Regras como [ seletor (normalizado), corpo ] */
function regras( css ) {
	return Array.from( css.matchAll( /([^{}]+)\{([^{}]*)\}/g ), ( m ) => [ m[ 1 ].replace( /\s+/g, ' ' ).trim(), m[ 2 ].replace( /\s+/g, ' ' ).trim() ] );
}

test( 'Modelo de tema: a parte A define todas as variáveis que o Ronda.css usa', () => {
	const usadas = new Set( Array.from( RONDA.matchAll( /var\(\s*(--[\w-]+)/g ), ( m ) => m[ 1 ] ) );
	const parteA = regras( MODELO )[ 0 ];
	const definidas = new Set( Array.from( parteA[ 1 ].matchAll( /(--[\w-]+)\s*:/g ), ( m ) => m[ 1 ] ) );

	assert.match( parteA[ 0 ], /^html\.ronda-tema-personalizado #ronda-toolbar,/ );
	assert.deepStrictEqual( [ ...usadas ].filter( ( v ) => !definidas.has( v ) ), [], 'acrescente ao modelo' );
} );

test( 'Modelo de tema: a parte C é a cópia das correções do Padrão escuro', () => {
	const c = MODELO_BRUTO.slice( MODELO_BRUTO.indexOf( ' * C. SÓ PARA FUNDOS ESCUROS' ) );
	const doModelo = regras( semComentarios( c.slice( c.indexOf( '*/' ) + 2 ) ) );
	const doRonda = regras( RONDA ).filter( ( r ) => /^html\.ronda-tema-escuro /.test( r[ 0 ] ) && !/--color-base:/.test( r[ 1 ] ) )
		.map( ( r ) => [ r[ 0 ].replace( /html\.ronda-tema-escuro/g, 'html.ronda-tema-personalizado' ), r[ 1 ] ] );

	assert.ok( doRonda.length > 10 );
	assert.deepStrictEqual( doModelo, doRonda );
} );

test( 'Modelo de tema: toda regra começa com html.ronda-tema-personalizado (não vaza para a página)', () => {
	for ( const [ sel ] of regras( MODELO ) ) {
		for ( const s of sel.split( ',' ) ) {
			assert.match( s.trim(), /^html\.ronda-tema-personalizado /, s );
		}
	}
} );
