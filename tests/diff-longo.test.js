/**
 * Diff longo (a versão da esquerda antes das últimas 50 edições): os links do diff e o
 * Reverter buscam as revisões até ela, seguindo a continuação da API, em vez de desistir.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

// 120 edições do Fulano (revids 1120 … 1001) sobre a versão 1000, do Beltrano
const REVS = Array.from( { length: 120 }, ( _, i ) => ( { revid: 1120 - i, user: 'Fulano', timestamp: '2026-12-22T10:00:00Z' } ) )
	.concat( [ { revid: 1000, user: 'Beltrano', timestamp: '2026-11-27T12:28:00Z' } ] );

/** Responde como a API: até rvendid, em páginas de 50, com continue */
function responder( consultas ) {
	return ( p ) => {
		if ( p.prop !== 'revisions' || !p.rvlimit ) {
			return undefined;
		}
		consultas.push( p );
		let lista = REVS;
		if ( p.rvendid ) {
			lista = lista.slice( 0, lista.findIndex( ( r ) => r.revid === Number( p.rvendid ) ) + 1 );
		}
		const ini = p.rvcontinue ? Number( p.rvcontinue ) : 0;
		const pagina = lista.slice( ini, ini + 50 );
		const res = { query: { pages: [ { title: 'Artigo', revisions: pagina } ] } };
		if ( ini + 50 < lista.length ) {
			res.continue = { rvcontinue: String( ini + 50 ), continue: '||' };
		}
		return res;
	};
}

function montar( consultas ) {
	const a = criar( { ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 1000, newId: 1120 },
		rondaConfig: { revert: { confirm: false } },
		responder: responder( consultas ) } );

	a.$( '#mw-content-text' ).append( '<div id="mw-diff-ntitle2"></div>' );
	a.$( '#mw-diff-ntitle2' ).append( a.ronda.quick.links( 'Artigo', 'Fulano', null, 1000 ) );
	return a;
}

test( 'Diff longo: "reverter" volta à versão da esquerda mesmo com 120 edições no meio', async () => {
	const consultas = [];
	const a = montar( consultas );

	a.$( '#mw-diff-ntitle2 .ronda-quick a' ).filter( ( i, el ) => a.$( el ).text() === 'reverter' ).trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	const e = a.escritas( 'edit' )[ 0 ];

	assert.strictEqual( e.undo, 1120 );
	assert.strictEqual( e.undoafter, 1000, 'a versão da esquerda, não uma intermediária' );
	assert.ok( consultas.some( ( p ) => p.rvendid === 1000 && p.rvcontinue ), 'seguiu a continuação até a versão da esquerda' );
} );

test( 'ronda.revisionsDownTo: junta as páginas da API até a base', async () => {
	const consultas = [];
	const a = montar( consultas );
	const d = await new Promise( ( ok ) => a.ronda.revisionsDownTo( 'Artigo', 1000, 'ids|user' ).then( ok ) );
	const revs = d.query.pages[ 0 ].revisions;

	assert.strictEqual( revs.length, 121 );
	assert.strictEqual( revs[ 0 ].revid, 1120 );
	assert.strictEqual( revs[ revs.length - 1 ].revid, 1000 );
	assert.strictEqual( consultas.length, 3 );
	assert.ok( consultas.every( ( p ) => p.rvlimit === 'max' ) );
} );
