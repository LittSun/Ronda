/** Rascunho automático nos diálogos longos */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

test( 'Rascunho: guarda ao digitar, volta ao reabrir com os campos vazios, some ao concluir', async () => {
	const a = criar();
	const $ = a.$;
	let $t = $( '<textarea></textarea>' );
	let d = a.ronda.ui.draft( 'teste:X', { texto: $t } );

	assert.strictEqual( d.restored, false );
	$t.val( 'meu argumento' ).trigger( 'input' );
	await a.esperar( 500 );
	assert.match( a.window.mw.storage.get( 'ronda-rascunho:teste:X' ), /meu argumento/ );

	// "Recarregou a página": o campo novo vem vazio e o texto volta
	$t = $( '<textarea></textarea>' );
	d = a.ronda.ui.draft( 'teste:X', { texto: $t } );
	assert.strictEqual( d.restored, true );
	assert.strictEqual( $t.val(), 'meu argumento' );
	assert.ok( a.notificacoes.some( ( n ) => /Rascunho recuperado/.test( n ) ) );

	// Outra página: outro rascunho
	assert.strictEqual( a.ronda.ui.draft( 'teste:Y', { texto: $( '<textarea></textarea>' ) } ).restored, false );

	d.clear();
	assert.strictEqual( a.window.mw.storage.get( 'ronda-rascunho:teste:X' ), null );
} );

test( 'Informar erro: o texto digitado sobrevive a fechar a janela', async () => {
	const a = criar();

	a.ronda.openReport();
	a.$( '.ui-dialog textarea' ).last().val( 'A barra sumiu' ).trigger( 'input' );
	await a.esperar( 500 );
	a.$( '.ui-dialog' ).remove();

	a.ronda.openReport();
	assert.strictEqual( a.$( '.ui-dialog textarea' ).last().val(), 'A barra sumiu' );
} );
