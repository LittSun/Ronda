/** Links rápidos numa edição própria: [desfazer | +comentário] */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const revisoes = { query: { pages: [ { title: 'Artigo', revisions: [
	{ revid: 7, user: 'Eu', timestamp: '2026-12-07T10:01:00Z' },
	{ revid: 6, user: 'Eu', timestamp: '2026-12-07T10:00:00Z' },
	{ revid: 5, user: 'Beltrano', timestamp: '2026-11-29T10:00:00Z' } ] } ] } };

function montar( base, revs ) {
	const consultasUsuario = [];
	const dados = revs ? { query: { pages: [ { title: 'Artigo', revisions: revs } ] } } : revisoes;
	const a = criar( { user: 'Eu', ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Eu', oldId: 5, newId: 7 },
		responder: ( p ) => {
			if ( p.list === 'users' ) {
				consultasUsuario.push( p );
				return { query: { users: [ { name: 'Eu', editcount: 50000, rights: [ 'rollback' ] } ] } };
			}
			return p.prop === 'revisions' && p.rvlimit ? dados : undefined;
		} } );

	a.$( '#mw-content-text' ).append( '<div id="mw-diff-ntitle2"></div>' );
	a.$( '#mw-diff-ntitle2' ).append( a.ronda.quick.links( 'Artigo', 'Eu', null, base ) );
	a.consultasUsuario = consultasUsuario;
	return a;
}

function clicar( a, texto ) {
	a.$( '#mw-diff-ntitle2 .ronda-quick a' ).filter( ( i, el ) => a.$( el ).text() === texto ).trigger( 'click' );
}

test( 'edição própria: [desfazer | +comentário], sem "vandalismo"', () => {
	const a = montar();

	assert.strictEqual( a.$( '#mw-diff-ntitle2 .ronda-quick' ).text(), '[desfazer | +comentário]' );
} );

test( 'desfazer no diff: na hora, sem confirmar conta experiente, volta à versão da esquerda', async () => {
	const a = montar( 5 );

	clicar( a, 'desfazer' );
	await a.ate( () => a.escritas( 'edit' ).length );
	const e = a.escritas( 'edit' )[ 0 ];

	assert.strictEqual( e.undo, 7 );
	assert.strictEqual( e.undoafter, 5 );
	assert.strictEqual( e.summary, 'Desfeita(s) uma ou mais edições minhas' );
	assert.strictEqual( a.consultasUsuario.length, 0, 'sem consulta de conta experiente' );
	assert.strictEqual( a.$( '.ui-dialog:visible' ).length, 0, 'sem confirmação' );
	await a.ate( () => /desfeito \(2 edição/.test( a.$( '#mw-diff-ntitle2 .ronda-quick' ).text() ) );
	assert.strictEqual( a.escritas( 'rollback' ).length, 0 );
} );

test( 'desfazer no diff de uma edição só (diff=prev): desfaz só ela, não as suas anteriores', async () => {
	const a = montar( 6 );

	clicar( a, 'desfazer' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undo, 7 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 6 );
} );

test( 'desfazer nas listas (histórico, contribuições, mudanças recentes): só a edição da linha', async () => {
	const a = montar();

	clicar( a, 'desfazer' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undo, 7 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 6, 'não volta até a versão de outra pessoa' );
	await a.ate( () => /desfeito \(1 edição/.test( a.$( '#mw-diff-ntitle2 .ronda-quick' ).text() ) );
} );

test( 'desfazer no diff com edições de outras pessoas no meio: pergunta antes', async () => {
	const a = montar( 4, [
		{ revid: 7, user: 'Eu' }, { revid: 6, user: 'Beltrano' }, { revid: 5, user: 'Eu' }, { revid: 4, user: 'Sicrano' } ] );

	clicar( a, 'desfazer' );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	assert.match( a.$( '.ronda-dialog' ).last().text(), /3 edições.*Beltrano/ );
	assert.strictEqual( a.escritas( 'edit' ).length, 0 );
	a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 4 );
} );

test( 'desfazer na primeira edição da página: explica, não edita', async () => {
	const a = montar( null, [ { revid: 7, user: 'Eu' } ] );

	clicar( a, 'desfazer' );
	await a.ate( () => /primeira edição/.test( a.$( '#mw-diff-ntitle2 .ronda-quick' ).text() ) );
	assert.strictEqual( a.escritas( 'edit' ).length, 0 );
} );

test( '+comentário numa edição própria: comentário obrigatório, entre parênteses no resumo, sem "boa-fé"', async () => {
	const a = montar();

	clicar( a, '+comentário' );
	await a.ate( () => a.$( '.ui-dialog' ).length );
	const $d = a.$( '.ui-dialog' ).last();

	assert.strictEqual( $d.find( 'input[type=checkbox]' ).length, 0 );
	$d.find( 'input[type=text]' ).first().val( 'errei a fonte' );
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].summary, 'Desfeita(s) uma ou mais edições minhas (errei a fonte)' );
} );
