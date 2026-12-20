/** Links rápidos nas mudanças recentes: dentro do conteúdo da linha, não abaixo dela */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

test( 'mudanças recentes: os links vão em .mw-changeslist-line-inner (mesma linha)', () => {
	const a = criar( { user: 'Eu', ctx: { type: 'special', special: 'Recentchanges', ns: -1 } } );

	a.$( '#mw-content-text' ).append(
		'<ul class="special"><li class="mw-changeslist-line mw-changeslist-last mw-changeslist-edit">' +
		'<span class="mw-changeslist-line-prefix"></span>' +
		'<span class="mw-changeslist-line-inner"><a class="mw-changeslist-title">Artigo</a> ' +
		'<a class="mw-userlink"><bdi>Fulano</bdi></a></span></li></ul>' );
	a.ronda.quick.decorate( a.$( '#mw-content-text' ) );

	const $li = a.$( 'li.mw-changeslist-line' );

	assert.strictEqual( $li.children( '.ronda-quick' ).length, 0, 'nada solto no li' );
	assert.strictEqual( $li.find( '.mw-changeslist-line-inner > .ronda-quick' ).length, 1 );
} );

test( 'mudanças recentes sem o conteúdo separado (marcação antiga): links no próprio li', () => {
	const a = criar( { user: 'Eu', ctx: { type: 'special', special: 'Recentchanges', ns: -1 } } );

	a.$( '#mw-content-text' ).append(
		'<ul class="special"><li class="mw-changeslist-last mw-changeslist-edit">' +
		'<a class="mw-changeslist-title">Artigo</a> <a class="mw-userlink"><bdi>Fulano</bdi></a></li></ul>' );
	a.ronda.quick.decorate( a.$( '#mw-content-text' ) );

	assert.strictEqual( a.$( 'li.mw-changeslist-edit' ).children( '.ronda-quick' ).length, 1 );
} );
