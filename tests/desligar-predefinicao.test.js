/** Desligar e Religar: páginas que só recebem a ligação por predefinição ficam de fora */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const IDS = { '': 0, 'predefinição': 10 };
const NOMES = { 0: '', 10: 'Predefinição' };

function amb( textos, ctxPage ) {
	return criar( {
		rights: [ 'edit', 'delete' ],
		config: { wgNamespaceIds: IDS, wgFormattedNamespaces: NOMES },
		ctx: { type: 'view', ns: 0, page: ctxPage || 'Alvo', title: ctxPage || 'Alvo', exists: true },
		responder: ( p ) => {
			if ( p.list === 'backlinks' && p.blnamespace === '10' ) {
				return { query: { backlinks: [ { title: 'Predefinição:Nav', ns: 10 } ] } };
			}
			if ( p.list === 'backlinks' ) {
				return { query: { backlinks: Object.keys( textos ).map( ( t ) => ( { title: t, ns: 0 } ) ) } };
			}
			if ( p.prop === 'templates' ) {
				return { query: { pages: p.titles.split( '|' ).map( ( t ) => ( {
					title: t, templates: /\{\{Nav\}\}/.test( textos[ t ] ) ? [ { title: 'Predefinição:Nav' } ] : undefined
				} ) ) } };
			}
			if ( p.prop === 'revisions' ) {
				return { query: { pages: p.titles.split( '|' ).filter( ( t ) => textos[ t ] !== undefined ).map( ( t ) => ( {
					title: t, revisions: [ { slots: { main: { content: textos[ t ] } } } ]
				} ) ) } };
			}
		}
	} );
}

const botao = ( a ) => a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first();

test( 'classifyLinks: separa ligação no texto e ligação por predefinição', async () => {
	const a = amb( { A: 'Ver [[Alvo]].', B: '{{Nav}}' } );
	let r;

	a.ronda.classifyLinks( [ 'A', 'B' ], ( t ) => a.ronda.unlinkText( t, 0, 'Alvo' ) !== t, 'Alvo' ).then( ( x ) => {
		r = x;
	} );
	await a.ate( () => r );
	assert.deepStrictEqual( Object.keys( r.direct ), [ 'A' ] );
	assert.deepStrictEqual( [ ...r.via.B ], [ 'Predefinição:Nav' ] );
} );

test( 'Desligar: páginas só com a predefinição vêm desmarcadas e bloqueadas, com a predefinição a corrigir', async () => {
	const a = amb( { A: 'Ver [[Alvo]].', B: '{{Nav}}', C: 'Texto.\n{{Nav}}' } );

	a.ronda.getModule( 'desligar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog .ronda-item' ).length === 3 );
	const $d = a.$( '.ronda-dialog' ).last();
	const estado = [ ...$d.find( '.ronda-item' ).map( ( i, el ) => el.value + ( el.checked ? ' ✓' : '' ) + ( el.disabled ? ' (bloqueada)' : '' ) ).get() ];

	assert.deepStrictEqual( estado, [ 'A ✓', 'B (bloqueada)', 'C (bloqueada)' ] );
	assert.match( $d.text(), /2 página\(s\) recebem a ligação só por predefinição/ );
	assert.match( $d.text(), /edite a predefinição: Predefinição:Nav/ );
	assert.match( $d.text(), /vem de Predefinição:Nav/ );
	assert.match( $d.text(), /domínios: \(Principal\)/, 'nome do domínio, não o número' );

	// "Selecionar todas" não marca as bloqueadas
	$d.find( 'input[type=checkbox]' ).not( '.ronda-item' ).prop( 'checked', true ).trigger( 'change' );
	assert.strictEqual( $d.find( '.ronda-item:checked' ).length, 1 );

	botao( a ).trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length === 1 );
	await a.esperar( 50 );
	assert.deepStrictEqual( [ ...a.escritas( 'edit' ).map( ( e ) => e.title ) ], [ 'A' ] );
} );

test( 'Desligar: se todas só têm a predefinição, o botão de remover fica desativado', async () => {
	const a = amb( { B: '{{Nav}}', C: '{{Nav}}' } );

	a.ronda.getModule( 'desligar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog .ronda-item' ).length === 2 );
	assert.match( a.$( '.ronda-dialog' ).last().text(), /Nenhuma destas páginas tem a ligação no próprio texto/ );
	assert.ok( botao( a ).hasClass( 'ui-state-disabled' ) || botao( a ).prop( 'disabled' ) );
} );

test( 'Religar: página só com a predefinição fica de fora, mesmo sem redirecionamento', async () => {
	const a = amb( { A: 'Ver [[Antigo]].', B: '{{Nav}}' }, 'Antigo' );

	a.ronda.relink.open( { from: 'Antigo', to: 'Novo', ns: 0, title: 'Antigo', redirectKept: false } );
	await a.ate( () => a.$( '.ronda-dialog .ronda-list input' ).length === 2 );
	const $d = a.$( '.ronda-dialog' ).last();
	const estado = [ ...$d.find( '.ronda-list input' ).map( ( i, el ) => ( el.checked ? '✓' : '' ) + ( el.disabled ? 'bloqueada' : '' ) ).get() ];

	assert.deepStrictEqual( estado, [ '✓', 'bloqueada' ] );
	assert.match( $d.text(), /vem de Predefinição:Nav/ );
} );
