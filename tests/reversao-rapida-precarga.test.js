/** Reversão rápida: pré-carregamento, rollback sem patrulha redundante e revisões velhas */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const REVS = [
	{ revid: 7, user: 'Fulano', timestamp: '2026-11-30T11:00:00Z' },
	{ revid: 6, user: 'Fulano', timestamp: '2026-11-30T10:00:00Z' },
	{ revid: 5, user: 'Beltrano', timestamp: '2026-11-29T10:00:00Z' } ];

function montar( rights, extra ) {
	const estado = { revs: REVS };
	const a = criar( Object.assign( { rights: rights,
		rondaConfig: { revert: { vandalWarn: false, confirm: false } },
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 5, newId: 7 },
		responder: ( p ) => ( p.prop === 'revisions' && p.rvlimit ? { query: { pages: [ { title: 'Artigo', revisions: estado.revs } ] } } : undefined )
	}, extra || {} ) );

	a.estado = estado;
	a.$( '#mw-content-text' ).append( '<div id="mw-diff-ntitle2"></div>' );
	a.$( '#mw-diff-ntitle2' ).append( a.ronda.quick.links( 'Artigo', 'Fulano' ) );
	return a;
}

const consultasRevisoes = ( a ) => a.consultas.filter( ( p ) => p.prop === 'revisions' && p.rvlimit ).length;
const clicar = ( a, texto ) => a.$( '#mw-diff-ntitle2 .ronda-quick a' ).filter( ( i, el ) => a.$( el ).text() === texto ).trigger( 'click' );

test( 'Pré-carregado: o clique em "vandalismo" não consulta as revisões de novo', async () => {
	const a = montar( [ 'edit', 'rollback', 'patrol', 'autopatrol' ] );

	a.ronda.quick.prefetch( 'Artigo', 'Fulano' );
	await a.esperar();
	assert.strictEqual( consultasRevisoes( a ), 1 );
	clicar( a, 'reverter todas' );
	await a.ate( () => a.escritas( 'rollback' ).length );
	assert.strictEqual( consultasRevisoes( a ), 1, 'reaproveitou' );
} );

test( 'Rollback com autopatrol: sem os pedidos de patrulha (o servidor já marca)', async () => {
	const a = montar( [ 'edit', 'rollback', 'patrol', 'autopatrol' ] );

	clicar( a, 'reverter todas' );
	await a.ate( () => a.escritas( 'rollback' ).length );
	await a.esperar( 30 );
	assert.strictEqual( a.escritas( 'patrol' ).length, 0 );
	assert.match( a.$( '#mw-diff-ntitle2' ).text(), /2 edições|revertid/i );
} );

test( 'Rollback sem autopatrol: continua patrulhando as edições desfeitas', async () => {
	const a = montar( [ 'edit', 'rollback', 'patrol' ] );

	clicar( a, 'reverter todas' );
	await a.ate( () => a.escritas( 'patrol' ).length === 2 );
	assert.deepStrictEqual( a.escritas( 'patrol' ).map( ( p ) => p.revid ).sort(), [ 6, 7 ] );
} );

test( 'Desfazer com revisões pré-carregadas há mais de alguns segundos: consulta de novo', async () => {
	const a = montar( [ 'edit' ] );
	const pre = a.ronda.quick.prefetch( 'Artigo', 'Fulano' );

	await a.esperar();
	pre.at -= 10000;
	a.estado.revs = [ { revid: 8, user: 'Fulano' } ].concat( REVS );
	clicar( a, 'reverter' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( consultasRevisoes( a ), 2 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undo, 8, 'usa a revisão atual' );
} );

test( 'Rollback recusado porque a página mudou: refaz com as revisões atuais e explica', async () => {
	const a = montar( [ 'edit', 'rollback' ], { onPost: ( p ) => ( p.action === 'rollback' ? { error: { code: 'alreadyrolled' } } : undefined ) } );

	a.ronda.quick.prefetch( 'Artigo', 'Fulano' );
	await a.esperar();
	a.estado.revs = [ { revid: 8, user: 'Sicrano', timestamp: new Date().toISOString(), tags: [ 'mw-rollback' ] } ].concat( REVS );
	clicar( a, 'reverter todas' );
	await a.ate( () => a.notificacoes.length );
	assert.strictEqual( consultasRevisoes( a ), 2, 'consultou de novo' );
	assert.strictEqual( a.escritas( 'rollback' ).length, 1, 'não tentou de novo às cegas' );
	assert.match( a.notificacoes.join( '\n' ), /Sicrano/ );
} );

test( 'Listas: passar o mouse sobre os links pré-carrega uma vez só', async () => {
	const a = montar( [ 'edit' ] );
	const $box = a.$( '#mw-diff-ntitle2 .ronda-quick' );

	$box.trigger( 'mouseenter' );
	$box.trigger( 'mouseenter' );
	await a.esperar();
	assert.strictEqual( consultasRevisoes( a ), 1 );
} );
