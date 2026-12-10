/** Auditoria de QoL (0.17.22): foco inicial nos diálogos e o filtro do Avisar pelo teclado */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function avisar() {
	const a = criar( {
		ctx: { type: 'view', ns: 2, page: 'Usuário(a):Fulano', title: 'Fulano', exists: true, targetUser: 'Fulano' },
		responder: ( p ) => {
			if ( p.rvprop === 'content' ) {
				return { query: { pages: [ { title: 'Usuário(a) Discussão:Fulano', revisions: [ { slots: { main: { content: '' } } } ], categories: [] } ] } };
			}
			if ( p.rvprop === 'timestamp|comment' ) {
				return { query: { pages: [ { title: 'Usuário(a) Discussão:Fulano', revisions: [] } ] } };
			}
		}
	} );
	return a;
}

async function abrir( a ) {
	a.ronda.getModule( 'avisar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog .ronda-warn' ).length > 0 );
	await a.esperar();
	return a.$( '.ronda-dialog' ).last();
}

function tecla( a, $el, key ) {
	const ev = new a.window.KeyboardEvent( 'keydown', { key: key, bubbles: true, cancelable: true } );
	$el[ 0 ].dispatchEvent( ev );
	return ev;
}

const marcados = ( $d ) => $d.find( '.ronda-warn > input:checked' ).map( ( i, el ) => el.parentNode.textContent ).get();

test( 'Diálogo: o foco começa no primeiro campo de texto, não no primeiro link', () => {
	const a = criar();
	const $campo = a.$( '<input type="text">' );
	const $oculto = a.$( '<div style="display:none"><input type="text" class="oculto"></div>' );

	a.ronda.ui.dialog( { title: 'T', content: [ a.$( '<a href="#">Fulano</a>' ), $oculto, $campo ] } );
	assert.strictEqual( $campo.attr( 'autofocus' ), 'autofocus' );
	assert.strictEqual( $oculto.find( 'input' ).attr( 'autofocus' ), undefined, 'campo escondido fica de fora' );
	assert.strictEqual( a.window.document.activeElement, $campo[ 0 ] );
} );

test( 'Diálogo em tela de toque: nenhum campo recebe o foco (o teclado não abre sozinho)', () => {
	const a = criar();
	a.window.matchMedia = ( q ) => ( { matches: /coarse/.test( q ) } );
	const $campo = a.$( '<input type="text" autofocus>' );

	a.ronda.ui.dialog( { title: 'T', content: [ $campo ] } );
	assert.strictEqual( $campo.attr( 'autofocus' ), undefined );
} );

test( 'Avisar: o foco começa no filtro', async () => {
	const a = avisar();
	const $d = await abrir( a );

	assert.ok( a.$( a.window.document.activeElement ).is( '.ronda-filtro' ) );
	assert.strictEqual( $d.find( '[autofocus]' ).length, 1 );
} );

test( 'Avisar: Enter no filtro marca o primeiro aviso visível; Esc com texto só limpa o filtro', async () => {
	const a = avisar();
	const $d = await abrir( a );
	const $f = $d.find( '.ronda-filtro' );

	$f.val( 'linguagem inadequada' ).trigger( 'input' );
	tecla( a, $f, 'Enter' );
	assert.deepStrictEqual( marcados( $d ).length, 1 );
	assert.match( marcados( $d )[ 0 ], /Linguagem inadequada/ );
	assert.strictEqual( $f.val(), 'linguagem inadequada', 'o filtro continua (selecionado)' );

	tecla( a, $f, 'Escape' );
	await a.esperar();
	assert.strictEqual( $f.val(), '' );
	assert.ok( $d.closest( 'body' ).length, 'a janela continua aberta' );

	tecla( a, $f, 'Enter' );
	assert.strictEqual( marcados( $d ).length, 1, 'Enter com o filtro vazio não faz nada' );
} );

test( 'Reversão comum pelos links: ao lado de "revertido" aparece "avisar", que abre o Avisar com a página', async () => {
	const a = criar( { rights: [ 'edit' ],
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 5, newId: 7 },
		rondaConfig: { revert: { confirm: false } },
		responder: ( p ) => ( p.prop === 'revisions' && p.rvlimit ? { query: { pages: [ { title: 'Artigo', revisions: [
			{ revid: 7, user: 'Fulano' }, { revid: 5, user: 'Beltrano' } ] } ] } } : undefined ) } );
	let aberto = null;

	a.ronda.getModule( 'avisar' ).open = ( ctx ) => { aberto = ctx; };
	a.$( '#mw-content-text' ).append( '<div id="mw-diff-ntitle2"></div>' );
	a.$( '#mw-diff-ntitle2' ).append( a.ronda.quick.links( 'Artigo', 'Fulano' ) );
	a.$( '#mw-diff-ntitle2 .ronda-quick a' ).filter( ( i, el ) => a.$( el ).text() === 'reverter' ).trigger( 'click' );
	await a.ate( () => a.$( '#mw-diff-ntitle2 .ronda-quick-avisar' ).length );
	assert.strictEqual( aberto, null, 'não abre sozinho' );
	a.$( '#mw-diff-ntitle2 .ronda-quick-avisar' ).trigger( 'click' );
	assert.strictEqual( aberto.page, 'Artigo' );
	assert.strictEqual( aberto.targetUser, 'Fulano' );
	assert.strictEqual( aberto.preselect, undefined );
} );
