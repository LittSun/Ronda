/** "reverter todas": resumo neutro, alcance antes do clique; "Refazer" depois de desfazer uma edição sua */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const REVS = [
	{ revid: 7, user: 'Fulano', size: 100 },
	{ revid: 6, user: 'Fulano', size: 400 },
	{ revid: 5, user: 'Beltrano', size: 853 } ];

function montar( o ) {
	o = o || {};
	const a = criar( { rights: o.rights || [ 'edit' ], user: o.user,
		rondaConfig: { revert: { vandalWarn: false } },
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: o.alvo || 'Fulano', oldId: 6, newId: 7 },
		onPost: o.onPost,
		responder: ( p ) => ( p.prop === 'revisions' && p.rvlimit ? { query: { pages: [ { title: 'Artigo', revisions: o.revs || REVS } ] } } : undefined ) } );

	if ( o.toque ) {
		a.window.matchMedia = ( q ) => ( { matches: /coarse/.test( q ) } );
	}
	a.$( '#mw-content-text' ).append( '<div id="mw-diff-ntitle2"></div>' );
	a.$( '#mw-diff-ntitle2' ).append( a.ronda.quick.links( 'Artigo', o.alvo || 'Fulano', null, 6 ) );
	return a;
}

const link = ( a, re ) => a.$( '#mw-diff-ntitle2 .ronda-quick a' ).filter( ( i, el ) => re.test( a.$( el ).text() ) );

test( 'reverter todas: resumo neutro, sem "vandalismo", com a contagem e a versão restaurada', async () => {
	const a = montar();

	link( a, /^reverter todas/ ).trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	const e = a.escritas( 'edit' )[ 0 ];

	assert.strictEqual( e.undoafter, 5 );
	assert.doesNotMatch( e.summary, /vandalismo/ );
	assert.match( e.summary, /^Revertidas 2 edições de \[\[Special:Contribs\/Fulano\|Fulano\]\], de volta à versão 5 de \[\[Special:Contribs\/Beltrano\|Beltrano\]\]/ );
} );

test( 'reverter todas: singular com uma edição só', async () => {
	const a = montar( { revs: [ { revid: 7, user: 'Fulano', size: 1 }, { revid: 5, user: 'Beltrano', size: 2 } ] } );

	link( a, /^reverter todas/ ).trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.match( a.escritas( 'edit' )[ 0 ].summary, /^Revertidas 1 edição de / );
} );

test( 'Reverter várias com o tipo Vandalismo continua com o resumo de vandalismo', async () => {
	const a = montar();

	await a.ronda.quick.revert( 'Artigo', 'Fulano', 'vandal' );
	assert.match( a.escritas( 'edit' )[ 0 ].summary, /identificadas como vandalismo/ );
} );

test( 'Ao passar o mouse, "reverter todas" mostra a contagem e, na dica, os bytes', async () => {
	const a = montar();

	a.$( '#mw-diff-ntitle2 .ronda-quick' ).trigger( 'mouseenter' );
	await a.ate( () => /\(2\)/.test( link( a, /^reverter todas/ ).text() ) );
	assert.strictEqual( link( a, /^reverter todas/ ).attr( 'title' ), 'Reverte as 2 edições seguidas de Fulano (efeito: +753 bytes)' );
} );

test( 'Tela de toque: "reverter todas" mostra o alcance numa confirmação antes de gravar', async () => {
	const a = montar( { toque: true } );

	link( a, /^reverter todas/ ).trigger( 'click' );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	assert.match( a.$( '.ronda-dialog' ).last().text(), /Reverte as 2 edições seguidas de Fulano \(efeito: \+753 bytes\)/ );
	assert.strictEqual( a.escritas( 'edit' ).length, 0 );
	a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
} );

test( 'desfazer uma edição sua: notificação com "Refazer", que desfaz o desfazimento', async () => {
	const a = montar( { user: 'Eu', alvo: 'Eu', revs: [ { revid: 7, user: 'Eu' }, { revid: 6, user: 'Eu' }, { revid: 5, user: 'Beltrano' } ],
		onPost: ( p ) => ( p.action === 'edit' ? { edit: { result: 'Success', newrevid: p.undo === 7 ? 8 : 9 } } : undefined ) } );

	link( a, /^desfazer$/ ).trigger( 'click' );
	await a.ate( () => a.notificacoesEl.some( ( m ) => typeof m !== 'string' && /Refazer/.test( a.$( m ).text() ) ) );
	const el = a.notificacoesEl.find( ( m ) => typeof m !== 'string' && /Refazer/.test( a.$( m ).text() ) );

	a.$( el ).find( 'a' ).trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length === 2 );
	const redo = a.escritas( 'edit' )[ 1 ];

	assert.strictEqual( redo.undo, 8, 'desfaz a edição do desfazer' );
	assert.match( redo.summary, /Refeita/ );
} );
