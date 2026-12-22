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

/** Mudanças agrupadas (preferência "agrupar por página"): cada linha é uma <table> */
function agrupadas( corpo ) {
	const a = criar( { user: 'Eu', ctx: { type: 'special', special: 'Watchlist', ns: -1 } } );

	a.$( '#mw-content-text' ).append( '<div class="mw-changeslist">' + corpo + '</div>' );
	a.ronda.quick.decorate( a.$( '#mw-content-text' ) );
	return a;
}

test( 'mudanças agrupadas, linha única: os links vão na célula do conteúdo, não soltos na tabela', () => {
	const a = agrupadas(
		'<table class="mw-changeslist-line mw-enhanced-rc mw-changeslist-edit mw-changeslist-last"><tbody><tr>' +
		'<td class="mw-changeslist-line-prefix"></td><td class="mw-enhanced-rc">20h24min</td>' +
		'<td class="mw-changeslist-line-inner"><a class="mw-changeslist-title">Estado Novo (Brasil)</a> ' +
		'<a class="mw-userlink"><bdi>Fulano</bdi></a></td></tr></tbody></table>' );
	const $t = a.$( 'table.mw-enhanced-rc' );

	assert.strictEqual( $t.children( '.ronda-quick' ).length, 0, 'nada solto na tabela (viraria outra linha)' );
	assert.strictEqual( $t.find( 'td.mw-changeslist-line-inner > .ronda-quick' ).length, 1 );
} );

test( 'mudanças agrupadas, grupo de edições: os links vão no resumo do grupo (primeira linha)', () => {
	const a = agrupadas(
		'<table class="mw-collapsible mw-enhanced-rc mw-changeslist-line mw-changeslist-edit mw-changeslist-last"><tbody>' +
		'<tr><td class="mw-changeslist-line-prefix"></td><td class="mw-enhanced-rc">20h17min</td>' +
		'<td class="mw-changeslist-line-inner resumo"><a class="mw-changeslist-title">Ajuda:Tire suas dúvidas</a> ' +
		'<a class="mw-userlink"><bdi>Fulano</bdi></a></td></tr>' +
		'<tr class="mw-rcfilters-ui-highlights-enhanced-nested"><td></td><td class="mw-enhanced-rc-nested">' +
		'<span class="mw-changeslist-line-inner aninhada"><a class="mw-userlink"><bdi>Beltrano</bdi></a></span></td></tr>' +
		'</tbody></table>' );
	const $t = a.$( 'table.mw-enhanced-rc' );

	assert.strictEqual( $t.children( '.ronda-quick' ).length, 0 );
	assert.strictEqual( $t.find( 'td.resumo > .ronda-quick' ).length, 1 );
	assert.strictEqual( $t.find( '.aninhada .ronda-quick' ).length, 0 );
} );
