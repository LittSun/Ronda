/** "{{ER" em comentário, <nowiki>, <pre> etc. não é marcação: só conta o que é transcluído */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

test( 'hasEliminationTag: ignora o que não é transcluído', () => {
	const { ronda } = criar();
	const tem = ( t ) => ronda.hasEliminationTag( t );

	assert.ok( tem( '{{ER|G6}}\nTexto' ) );
	assert.ok( !tem( '<!-- {{ER|G6}} -->Texto' ), 'comentário' );
	assert.ok( !tem( '<!-- comentário sem fim {{ER|G6}}' ), 'comentário sem fim' );
	assert.ok( !tem( 'Use <nowiki>{{ER|G6}}</nowiki> para marcar' ), 'nowiki' );
	assert.ok( !tem( '<pre>{{ESR|motivo}}</pre>' ), 'pre' );
	assert.ok( !tem( '<syntaxhighlight lang="wikitext">{{apagar}}</syntaxhighlight>' ), 'syntaxhighlight' );
	assert.ok( !tem( '<includeonly>{{ER|G6}}</includeonly>' ), 'includeonly' );
	assert.ok( tem( 'a<nowiki/>b {{ER|G6}}' ), '<nowiki/> não abre nada' );
	assert.ok( tem( 'a<nowiki />b {{ER|G6}}' ), '<nowiki /> não abre nada' );
	assert.ok( tem( '<nowiki>x</nowiki> {{ER|G6}}' ), 'depois do nowiki fechado conta' );
	assert.ok( tem( '<noinclude>{{ER|G6}}</noinclude>' ), 'noinclude aparece na própria página' );
} );

test( 'templateParams e speedy.parse: pulam a chamada comentada e leem a de verdade', () => {
	const { ronda } = criar();
	const texto = '<!-- exemplo: {{ER|A1}} -->\n<nowiki>{{ER|A2}}</nowiki>\n{{ER|G6|2=~~~~|3=obs <!-- nota -->}}';

	assert.strictEqual( ronda.templateParams( texto, 'ER' )[ '1' ], 'G6' );
	assert.deepStrictEqual( [ ...ronda.speedy.parse( texto ).rules ], [ 'G6' ] );
	assert.strictEqual( ronda.speedy.parse( '<!-- {{ER|G6}} -->' ), null );
	assert.strictEqual( ronda.liveWikitext( 'a<!--b-->c' ).length, 'a<!--b-->c'.length, 'mesmo tamanho' );
} );
