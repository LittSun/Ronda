/**
 * Diff trocado sem recarregar a página (linha do tempo do histórico e afins): o MediaWiki
 * atualiza wgDiffOldId/wgDiffNewId e dispara wikipage.diff. O Ronda atualiza o contexto e
 * os links; um link que ficou do diff anterior não age.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const REVS = { query: { pages: [ { title: 'Artigo', revisions: [
	{ revid: 7, user: 'Fulano' }, { revid: 6, user: 'Fulano' }, { revid: 5, user: 'Fulano' }, { revid: 4, user: 'Beltrano' } ] } ] } };

/** Página de diff 4 → 7, como carregou */
function montar() {
	const a = criar( {
		config: { wgDiffOldId: 4, wgDiffNewId: 7, wgCurRevisionId: 7 },
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 4, newId: 7 },
		rondaConfig: { revert: { confirm: false } },
		responder: ( p ) => ( p.prop === 'revisions' && p.rvlimit ? REVS : undefined )
	} );

	a.$( 'body' ).prepend( '<div id="contentSub"></div>' );
	a.$( '#mw-content-text' ).append( '<div id="mw-diff-otitle1"></div><div id="mw-diff-ntitle2"><a class="mw-userlink"><bdi>Fulano</bdi></a></div>' );
	a.ronda.quick.decorate( a.$( a.window.document ) );
	return a;
}

/** A linha do tempo troca para o diff 6 → 7 */
function navegar( a ) {
	a.window.mw.config.set( 'wgDiffOldId', 6 );
	a.window.mw.config.set( 'wgDiffNewId', 7 );
}

function clicar( a, texto ) {
	a.$( '#mw-diff-ntitle2 .ronda-quick a' ).filter( ( i, el ) => a.$( el ).text() === texto ).trigger( 'click' );
}

test( 'syncDiffContext: acompanha o diff do mw.config; sem mudança, não faz nada', () => {
	const a = montar();

	assert.strictEqual( a.ronda.syncDiffContext(), false );
	navegar( a );
	assert.strictEqual( a.ronda.syncDiffContext(), true );
	assert.strictEqual( a.ronda.ctx.oldId, 6 );
	assert.strictEqual( a.ronda.ctx.newId, 7 );
	assert.strictEqual( a.ronda.ctx.targetUser, 'Fulano' );
	assert.strictEqual( a.ronda.syncDiffContext(), false );
} );

test( 'link que ficou do diff anterior: não reverte e avisa', async () => {
	const a = montar();

	navegar( a );
	clicar( a, 'reverter' );
	await a.ate( () => a.notificacoes.some( ( n ) => /O diff mudou/.test( n ) ) );
	await a.esperar();
	assert.strictEqual( a.escritas( 'edit' ).length, 0 );
	assert.strictEqual( a.escritas( 'rollback' ).length, 0 );
} );

test( '"reverter todas" do diff anterior também não age', async () => {
	const a = montar();

	navegar( a );
	clicar( a, 'reverter todas' );
	await a.ate( () => a.notificacoes.some( ( n ) => /O diff mudou/.test( n ) ) );
	await a.esperar();
	assert.strictEqual( a.escritas().length, 0 );
} );

test( 'depois de o diff mudar, os links refeitos voltam à nova versão da esquerda', async () => {
	const a = montar();

	navegar( a );
	assert.strictEqual( a.ronda.onDiffChanged(), true );
	// (no navegador, o hook ronda.diffChanged faz isto)
	a.$( '#mw-diff-ntitle2 .ronda-quick, #mw-diff-otitle1 .ronda-quick' ).remove();
	a.ronda.quick.decorate( a.$( a.window.document ) );
	clicar( a, 'reverter' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undo, 7 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 6, 'a versão da esquerda da tela, não a de quando a página carregou' );
} );
