/** Reversões e desfazimentos marcam como patrulhadas as edições desfeitas (quem pode patrulhar) */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const revisoes = { query: { pages: [ { title: 'Artigo', revisions: [
	{ revid: 7, user: 'Fulano', timestamp: '2026-11-30T11:00:00Z' },
	{ revid: 6, user: 'Fulano', timestamp: '2026-11-30T10:00:00Z' },
	{ revid: 5, user: 'Beltrano', timestamp: '2026-11-29T10:00:00Z' } ] } ] } };

function montar( rights ) {
	const a = criar( { rights: rights,
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 5, newId: 7 },
		responder: ( p ) => p.prop === 'revisions' && p.rvlimit ? revisoes : undefined } );

	a.$( '#mw-content-text' ).append( '<div id="mw-diff-ntitle2"></div>' );
	a.$( '#mw-diff-ntitle2' ).append( a.ronda.quick.links( 'Artigo', 'Fulano', null, 5 ) );
	return a;
}

function reverter( a ) {
	a.$( '#mw-diff-ntitle2 .ronda-quick a' ).filter( ( i, el ) => a.$( el ).text() === 'reverter' ).trigger( 'click' );
}

test( 'ronda.patrolRevisions: uma por revid, sem repetir; erro (já patrulhada) não interrompe', async () => {
	const a = criar( { rights: [ 'edit', 'patrol' ], onPost: ( p ) => ( p.action === 'patrol' && p.revid === 6 ? { error: { code: 'notpatrollable' } } : undefined ) } );
	const n = await a.ronda.patrolRevisions( [ 7, 6, 7, 5 ] );

	assert.deepStrictEqual( a.escritas( 'patrol' ).map( ( p ) => p.revid ), [ 7, 6, 5 ] );
	assert.strictEqual( n, 2 );
	assert.strictEqual( a.escritas( 'patrol' )[ 0 ].tags, 'Ronda', 'com a etiqueta' );
} );

test( 'Link rápido: desfaz e marca como patrulhadas as edições desfeitas', async () => {
	const a = montar( [ 'edit', 'patrol' ] );

	reverter( a );
	await a.ate( () => a.escritas( 'patrol' ).length === 2 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undo, 7 );
	assert.deepStrictEqual( a.escritas( 'patrol' ).map( ( p ) => p.revid ), [ 7, 6 ] );
} );

test( 'Link rápido: sem o direito de patrulhar, só desfaz', async () => {
	const a = montar( [ 'edit' ] );

	reverter( a );
	await a.ate( () => a.escritas( 'edit' ).length === 1 );
	await a.esperar( 50 );
	assert.strictEqual( a.escritas( 'patrol' ).length, 0 );
} );

test( 'Reverter (diálogo): sem a caixa opcional; as edições desfeitas são sempre patrulhadas', async () => {
	const a = montar( [ 'edit', 'patrol' ] );

	a.ronda.getModule( 'reverter' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ui-dialog button' ).filter( ( i, b ) => /Reverter agora/.test( a.$( b ).text() ) ).length === 1 );
	assert.strictEqual( a.$( '.ui-dialog label' ).filter( ( i, l ) => /patrulhada/i.test( a.$( l ).text() ) ).length, 0 );
	a.$( '.ui-dialog button' ).filter( ( i, b ) => /Reverter agora/.test( a.$( b ).text() ) ).trigger( 'click' );
	await a.ate( () => a.escritas( 'patrol' ).length === 2 );
	assert.deepStrictEqual( a.escritas( 'patrol' ).map( ( p ) => p.revid ), [ 7, 6 ] );
} );
