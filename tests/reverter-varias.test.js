/** Contribuições › Reverter várias */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function montar( usuario ) {
	const a = criar( { ctx: { type: 'contribs', ns: -1, page: 'Especial:Contribuições/Fulano', targetUser: 'Fulano' },
		config: { wgCanonicalSpecialPageName: 'Contributions' },
		responder: ( p ) => {
			if ( p.list === 'users' ) {
				return { query: { users: [ Object.assign( { name: 'Fulano', editcount: 3, rights: [] }, usuario ) ] } };
			}
			if ( p.revids && p.prop === 'info' ) {
				return { query: { pages: [ { title: { 11: 'Um', 22: 'Dois', 33: 'Três' }[ p.revids ] } ] } };
			}
			if ( p.prop === 'revisions' && p.rvlimit ) {
				const id = { Um: 11, Dois: 22, 'Três': 33 }[ p.titles ];
				return { query: { pages: [ { title: p.titles, revisions: [ { revid: id, user: 'Fulano' }, { revid: id - 1, user: 'Outro' } ] } ] } };
			}
		} } );

	a.$( '#mw-content-text' ).append( '<ul>' +
		'<li class="mw-contributions-current" data-mw-revid="11"><a class="mw-contributions-title" title="Um">Um</a></li>' +
		'<li data-mw-revid="9"><a class="mw-contributions-title" title="Velha">Velha</a></li>' +
		'<li class="mw-contributions-current" data-mw-revid="22"><a class="mw-contributions-title" title="Dois">Dois</a></li>' +
		'<li class="mw-contributions-current" data-mw-revid="33"><a class="mw-contributions-title" title="Três">Três</a></li></ul>' );
	return a;
}

test( 'Reverter várias: só as edições atuais, escolhidas, uma a uma, com o comentário', async () => {
	const a = montar();
	const m = a.ronda.getModule( 'reverter-varias' );

	assert.ok( m.isAvailable( a.ronda.ctx ) );
	m.open( a.ronda.ctx );
	const $d = a.$( '.ui-dialog' ).last();
	const $cbs = $d.find( '.ronda-many-list input[type=checkbox]' );

	assert.strictEqual( $cbs.length, 3, 'só as atuais' );
	$cbs.eq( 1 ).prop( 'checked', false );
	$d.find( 'input[type=text]' ).last().val( 'spam' );
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.$( '.ui-dialog' ).length > 1 );
	a.$( '.ui-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length === 2 );
	const eds = a.escritas( 'edit' );
	assert.deepStrictEqual( eds.map( ( e ) => e.title ), [ 'Um', 'Três' ] );
	assert.deepStrictEqual( eds.map( ( e ) => e.undo ), [ 11, 33 ] );
	assert.match( eds[ 0 ].summary, /spam/ );
} );

test( 'Reverter várias: conta experiente avisa no topo; não aparece fora das contribuições nem para si', async () => {
	const a = montar( { editcount: 20000 } );

	a.ronda.getModule( 'reverter-varias' ).open( a.ronda.ctx );
	await a.ate( () => /20\.000 edições/.test( a.$( '.ui-dialog' ).text() ) );

	const m = a.ronda.getModule( 'reverter-varias' );
	assert.ok( !m.isAvailable( Object.assign( {}, a.ronda.ctx, { targetUser: 'Eu' } ) ) );
	assert.ok( !m.isAvailable( { type: 'view', ns: 0, page: 'X' } ) );
} );
