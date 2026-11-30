/** Correções da auditoria 0.12.2: erros da API, ações depois de publicar */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

test( 'ronda.errorText: mapa do módulo, depois a mensagem do MediaWiki, depois o código', () => {
	const { ronda } = criar();

	assert.strictEqual( ronda.errorText( 'editconflict', null, { editconflict: 'Conflito' } ), 'Conflito' );
	assert.strictEqual( ronda.errorText( 'x', null, ( c ) => c ), 'x', 'função que devolve o próprio código cai no padrão' );
	ronda.api.getErrorMessage = () => ( { text: () => 'Esta página foi protegida' } );
	assert.strictEqual( ronda.errorText( 'protectedpage', { error: { code: 'protectedpage' } } ), 'Esta página foi protegida' );
	assert.strictEqual( ronda.errorText( 'protectedpage' ), 'protectedpage' );
} );

test( 'Runner: um erro sem texto próprio do módulo mostra a mensagem localizada', async () => {
	const a = criar();
	const $dlg = a.$( '<div><div class="p"></div><ul class="l"></ul></div>' ).appendTo( 'body' ).dialog();
	let fim;

	a.ronda.api.getErrorMessage = () => ( { text: () => 'Você foi bloqueado' } );
	a.ronda.ui.runner( $dlg, $dlg.find( '.p' ), $dlg.find( '.l' ) )( [
		{ label: 'Tarefa', fn: () => a.$.Deferred().reject( 'blocked', { error: { code: 'blocked' } } ).promise() }
	], ( ok ) => {
		fim = ok;
	} );
	await a.ate( () => fim !== undefined );
	assert.match( $dlg.find( '.l' ).text(), /Tarefa: Você foi bloqueado/ );
} );

test( 'Depois de publicar: as ações ficam guardadas ao clicar em Publicar, sem segurar o envio, e só rodam após o salvamento', async () => {
	const a = criar( { config: { wgPageName: 'Alfa' } } );
	const feitos = [];

	a.$( 'body' ).append( '<form id="editform"><button type="button" id="wpSave">Publicar</button></form>' );
	a.ronda.pending.register( 'teste', ( args ) => {
		feitos.push( args.n );
	} );
	a.ronda.ui.onSave( 'teste', { n: 1 } );
	a.ronda.ui.onSave( 'teste', { n: 2 } );
	assert.strictEqual( a.$._data( a.$( '#wpSave' )[ 0 ], 'events' ).click.length, 1, 'um manipulador só' );

	const ev = a.$.Event( 'click' );
	a.$( '#wpSave' ).trigger( ev );
	assert.ok( !ev.isDefaultPrevented(), 'o navegador envia o formulário, uma vez' );
	assert.strictEqual( feitos.length, 0, 'nada antes de o salvamento dar certo' );

	let r;
	a.ronda.pending.run( 'Beta' ).then( ( x ) => {
		r = x;
	} );
	await a.ate( () => r );
	assert.strictEqual( feitos.length, 0, 'outra página: nada' );

	r = null;
	a.ronda.pending.run( 'Alfa' ).then( ( x ) => {
		r = x;
	} );
	await a.ate( () => r );
	assert.deepStrictEqual( feitos, [ 1, 2 ] );

	r = null;
	a.ronda.pending.run( 'Alfa' ).then( ( x ) => {
		r = x;
	} );
	await a.ate( () => r );
	assert.strictEqual( feitos.length, 2, 'apagadas depois de rodar' );
} );
