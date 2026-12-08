/** Painéis da barra não passam da largura dela (item flex com min-width: 0) */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );

test( 'painel da barra: min-width 0 e rolagem horizontal, para linhas longas não cortarem o resto', () => {
	const css = fs.readFileSync( path.join( __dirname, '..', 'src', 'Ronda.css' ), 'utf8' );
	const bloco = /html:not\( \.ronda-tema-original \) #ronda-toolbar \.ronda-userpanel \{([^}]*)\}/.exec( css );

	assert.ok( bloco, 'regra do painel' );
	assert.match( bloco[ 1 ], /flex-basis: 100%/ );
	assert.match( bloco[ 1 ], /min-width: 0/ );
	assert.match( bloco[ 1 ], /overflow-x: auto/ );
} );
