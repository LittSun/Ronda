/**
 * Página que mudou desde que foi aberta (já marcada para eliminação, já eliminada): o aviso
 * traz o botão Recarregar, como o Desfazer. No formulário de edição, sem o botão
 * (recarregar perderia o texto da caixa).
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const ARTIGO = { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true };
const MARCADA = '{{ER|A1|1=~~~~}}\nTexto do artigo.';

/** Responde às consultas da página com o conteúdo dado (ou como inexistente, com null) */
function ambiente( conteudo, extra ) {
	return criar( Object.assign( {
		rights: [ 'edit', 'move', 'patrol', 'delete' ],
		ctx: ARTIGO,
		responder: ( p ) => {
			if ( p.titles === 'Teste' && /revisions/.test( p.prop || '' ) ) {
				const pagina = conteudo === null
					? { title: 'Teste', ns: 0, missing: true }
					: { title: 'Teste', ns: 0, revisions: [ { slots: { main: { content: conteudo } } } ] };
				return { query: { pages: [ pagina ], embeddedin: [], backlinks: [], redirects: [] } };
			}
		}
	}, extra ) );
}

/** A última notificação do Ronda e o botão Recarregar dentro dela */
function ultimoAviso( a ) {
	const $el = a.$( a.notificacoesEl[ a.notificacoesEl.length - 1 ] );

	return { texto: $el.text(), $recarregar: $el.find( '.ronda-reload' ) };
}

for ( const id of [ 'rapida', 'semirrapida', 'consenso' ] ) {
	test( 'Recarregar: "' + id + '" numa página já marcada avisa com o botão Recarregar e não abre o diálogo', async () => {
		const a = ambiente( MARCADA );

		a.ronda.getModule( id ).open( a.ronda.ctx );
		await a.ate( () => a.notificacoesEl.length > 0 );
		const aviso = ultimoAviso( a );

		assert.match( aviso.texto, /já tem uma marcação de eliminação/ );
		assert.strictEqual( aviso.$recarregar.length, 1 );
		assert.strictEqual( aviso.$recarregar.text(), 'Recarregar' );
		assert.strictEqual( aviso.$recarregar.attr( 'role' ), 'button' );
		assert.strictEqual( a.$( '.ronda-dialog' ).length, 0, 'o diálogo não abre' );
		assert.strictEqual( a.escritas().length, 0 );
	} );
}

test( 'Recarregar: Eliminar numa página que já não existe avisa com o botão Recarregar', async () => {
	const a = ambiente( null );

	a.ronda.getModule( 'eliminar' ).open( a.ronda.ctx );
	await a.ate( () => a.notificacoesEl.length > 0 );
	const aviso = ultimoAviso( a );

	assert.match( aviso.texto, /não existe/ );
	assert.strictEqual( aviso.$recarregar.length, 1 );
	assert.strictEqual( a.$( '.ronda-dialog' ).length, 0 );
	assert.strictEqual( a.escritas().length, 0 );
} );

test( 'Recarregar: no formulário de edição, o aviso vem sem o botão (recarregar perderia o texto)', async () => {
	const a = ambiente( 'Texto antigo.', { ctx: Object.assign( {}, ARTIGO, { type: 'edit' } ), config: { wgAction: 'edit' } } );

	a.$( 'body' ).append( '<form id="editform"><textarea id="wpTextbox1"></textarea><input id="wpSummary"></form>' );
	// A marca está só na caixa (o formulário vale o texto da caixa)
	a.$( '#wpTextbox1' ).val( MARCADA );
	a.ronda.getModule( 'rapida' ).open( a.ronda.ctx );
	await a.ate( () => a.notificacoesEl.length > 0 );
	const aviso = ultimoAviso( a );

	assert.match( aviso.texto, /já tem uma marcação de eliminação/ );
	assert.strictEqual( aviso.$recarregar.length, 0 );
} );

// O clique (location.reload) não é conferido aqui: o jsdom não deixa trocar o reload.
