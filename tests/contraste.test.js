/**
 * Contraste (achados do Impeccable, dez/2026): nos três fundos escuros (modo noite da wiki,
 * modo do sistema e tema escuro) os links das faixas da barra e o texto de exemplo dos
 * campos seguem as cores do tema; as notas das preferências não usam opacidade; a barra
 * tem a própria cor de texto (o tema escuro numa wiki clara herdava o texto escuro da página).
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const fs = require( 'fs' );
const path = require( 'path' );

const CSS = fs.readFileSync( path.join( __dirname, '..', 'src', 'Ronda.css' ), 'utf8' ).replace( /\/\*[\s\S]*?\*\//g, '' );
const regras = Array.from( CSS.matchAll( /([^{}]+)\{([^{}]*)\}/g ), ( m ) => ( {
	sel: m[ 1 ].split( ',' ).map( ( s ) => s.replace( /\s+/g, ' ' ).trim() ),
	corpo: m[ 2 ]
} ) );
const ESCUROS = [ 'html.skin-theme-clientpref-night', 'html.skin-theme-clientpref-os', 'html.ronda-tema-escuro' ];

function corDe( seletor ) {
	const r = regras.filter( ( x ) => x.sel.includes( seletor ) && /(^|[^-])color\s*:/.test( x.corpo ) ).pop();

	return r && r.corpo.match( /(?:^|[^-])color\s*:\s*([^;]+)/ )[ 1 ].trim();
}

test( 'Contraste: links das faixas da barra nos fundos escuros usam a cor de link do tema', () => {
	for ( const pre of ESCUROS ) {
		assert.match( corDe( pre + ' #ronda-toolbar .ui-state-highlight a' ) || '', /--color-progressive/, pre );
	}
} );

test( 'Contraste: texto de exemplo dos campos nos fundos escuros usa a cor sutil do tema', () => {
	for ( const pre of ESCUROS ) {
		assert.match( corDe( pre + ' .ronda-dialog ::placeholder' ) || '', /--color-subtle/, pre );
		assert.match( corDe( pre + ' #ronda-toolbar ::placeholder' ) || '', /--color-subtle/, pre );
	}
} );

test( 'Contraste: notas das preferências sem opacidade, com a cor sutil', () => {
	const r = regras.filter( ( x ) => x.sel.includes( '.ronda-form .ronda-pref-nota' ) );

	assert.ok( r.length );
	for ( const x of r ) {
		assert.doesNotMatch( x.corpo, /opacity/ );
	}
	assert.match( corDe( '.ronda-form .ronda-pref-nota' ), /--color-subtle/ );
} );

test( 'Contraste: a barra define a própria cor de texto (tema escuro numa wiki clara)', () => {
	assert.match( corDe( 'html:not( .ronda-tema-original ) #ronda-toolbar' ) || '', /--color-base/ );
} );
