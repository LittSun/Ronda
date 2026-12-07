/** Mover: o redirecionamento da discussão acompanha o da página */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const BASE = { from: 'A', to: 'B', fromTalk: 'Discussão:A', toTalk: 'Discussão:B', reason: 'r', moveTalk: true, hasTalk: true, canSuppress: true };

function plano( a, o ) {
	return Array.from( a.ronda.move.plan( Object.assign( {}, BASE, o ) ), ( p ) => Object.assign( {}, p ) );
}

test( 'sem redirecionamento na página, a discussão também fica sem (mesmo sem marcar)', () => {
	const a = criar();
	const p = plano( a, { redirect: false, talkRedirect: true } );

	assert.strictEqual( p.length, 1, 'uma operação só, com a discussão junto' );
	assert.strictEqual( p[ 0 ].noredirect, true );
	assert.strictEqual( p[ 0 ].movetalk, true );
} );

test( 'com redirecionamento na página, dá para suprimir só o da discussão', () => {
	const a = criar();
	const p = plano( a, { redirect: true, talkRedirect: false } );

	assert.strictEqual( p.length, 2 );
	assert.strictEqual( p[ 0 ].noredirect, undefined );
	assert.strictEqual( p[ 0 ].movetalk, undefined );
	assert.strictEqual( p[ 1 ].from, 'Discussão:A' );
	assert.strictEqual( p[ 1 ].noredirect, true );
} );

test( 'com redirecionamento nas duas, uma operação sem noredirect', () => {
	const a = criar();
	const p = plano( a, { redirect: true, talkRedirect: true } );

	assert.strictEqual( p.length, 1 );
	assert.strictEqual( p[ 0 ].noredirect, undefined );
	assert.strictEqual( p[ 0 ].movetalk, true );
} );

test( 'diálogo: "suprimir da discussão" só aparece com o redirecionamento da página marcado', async () => {
	const a = criar( {
		rights: [ 'edit', 'move', 'suppressredirect' ],
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => {
			if ( p.prop === 'info' && p.titles === 'Teste' ) {
				return { query: { pages: [ { title: 'Teste', ns: 0, pageid: 5, lastrevid: 10, talkid: 6 } ] } };
			}
		}
	} );

	a.ronda.getModule( 'mover' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog input[type=text]' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();
	const caixa = ( re ) => $d.find( 'input[type=checkbox]' ).filter( ( i, el ) => re.test( a.$( el ).parent().text() ) );
	const visivel = () => caixa( /Suprimir redirecionamento da página de discussão/ ).parent().css( 'display' ) !== 'none';

	assert.strictEqual( caixa( /Suprimir redirecionamento da página de discussão/ ).length, 1 );
	assert.ok( visivel(), 'com redirecionamento na página' );
	caixa( /Criar um redirecionamento/ ).prop( 'checked', false ).trigger( 'change' );
	assert.ok( !visivel(), 'sem redirecionamento na página, a discussão segue a página' );
	caixa( /Criar um redirecionamento/ ).prop( 'checked', true ).trigger( 'change' );
	assert.ok( visivel() );
	caixa( /Mover também a página de discussão/ ).prop( 'checked', false ).trigger( 'change' );
	assert.ok( !visivel(), 'sem mover a discussão' );
} );
