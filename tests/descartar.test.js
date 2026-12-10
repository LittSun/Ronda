/** Fechar pelo ×: só pergunta "descartar o texto digitado?" quando a pessoa digitou algo */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function ambiente() {
	return criar( {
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
}

async function abrir( a ) {
	a.ronda.getModule( 'avisar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog .ronda-warn' ).length > 0 );
	await a.esperar();
	return a.$( '.ronda-dialog' ).last();
}

function fecharPeloX( a, $d ) {
	$d.find( '.ui-dialog-titlebar-close' )[ 0 ].click();
}

function digitar( a, $campo, texto ) {
	const el = $campo[ 0 ];
	el.dispatchEvent( new a.window.FocusEvent( 'focusin', { bubbles: true } ) );
	el.value = texto;
	el.dispatchEvent( new a.window.Event( 'input', { bubbles: true } ) );
}

const confirmacao = ( a ) => a.$( '.ronda-dialog' ).filter( ( i, el ) => /descartar o texto/.test( a.$( el ).text() ) );

test( 'Avisar sem nada digitado: o × fecha direto (o filtro disparado pelo Ronda não conta)', async () => {
	const a = ambiente();
	const $d = await abrir( a );

	fecharPeloX( a, $d );
	await a.esperar();
	assert.strictEqual( confirmacao( a ).length, 0 );
	assert.strictEqual( a.$( '.ronda-dialog .ronda-warn' ).length, 0, 'o diálogo fechou' );
} );

test( 'Avisar: digitar no filtro não pede confirmação', async () => {
	const a = ambiente();
	const $d = await abrir( a );

	digitar( a, $d.find( '.ronda-filtro' ), 'vand' );
	fecharPeloX( a, $d );
	await a.esperar();
	assert.strictEqual( confirmacao( a ).length, 0 );
} );

test( 'Avisar: texto digitado pede confirmação; apagado de volta, não pede', async () => {
	const a = ambiente();
	const $d = await abrir( a );
	const $campo = $d.find( 'input[type=text]' ).not( '.ronda-filtro' ).first();

	digitar( a, $campo, 'Erosão' );
	fecharPeloX( a, $d );
	await a.esperar();
	assert.strictEqual( confirmacao( a ).length, 1, 'pergunta' );
	confirmacao( a ).find( '.ui-dialog-buttonpane button' ).last()[ 0 ].click();
	await a.esperar();

	digitar( a, $campo, '' );
	fecharPeloX( a, $d );
	await a.esperar();
	assert.strictEqual( confirmacao( a ).length, 0, 'voltou ao valor inicial' );
} );
