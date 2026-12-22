/**
 * Boas-vindas junto dos avisos dos painéis (ER, ESR, Consenso, Manutenção): a opção
 * aparece só se a discussão de quem recebe o aviso não existe, e as boas-vindas vão
 * para o topo, como no Avisar.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const TALK = 'Usuário(a) Discussão:Novato';

/** Página criada por Novato; a discussão dele existe ou não */
function ambiente( talkExiste ) {
	return criar( {
		rights: [ 'edit', 'move', 'patrol' ],
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => {
			if ( p.prop === 'info' && /Discussão:/.test( p.titles ) ) {
				return { query: { pages: [ talkExiste ? { title: p.titles, pageid: 9 } : { title: p.titles, missing: true } ] } };
			}
			if ( p.prop === 'revisions' && p.rvdir === 'newer' ) {
				return { query: { pages: [ { title: 'Teste', revisions: [ { user: 'Novato', timestamp: new Date().toISOString(), comment: 'criou' } ] } ] } };
			}
			if ( /revisions\|info/.test( p.prop || '' ) ) {
				return { query: { pages: [ { title: 'Teste', ns: 0, revisions: [ { slots: { main: { content: 'Texto.' } } } ] } ], embeddedin: [], backlinks: [] } };
			}
			if ( p.prop === 'info|revisions' && p.rvdir === 'newer' ) {
				return { query: { pages: [ { title: 'Teste', length: 300, revisions: [ { timestamp: '2026-11-26T10:00:00Z' } ] } ] } };
			}
		}
	} );
}

test( 'welcomeUser.prepend: discussão inexistente ganha as boas-vindas no topo; existente fica como está', async () => {
	const sem = ambiente( false );
	const com = ambiente( true );
	const params = { action: 'edit', title: TALK, appendtext: '\n\n{{subst:Aviso-ER|Teste}} ~~~~', summary: 'Aviso: ER' };
	const p1 = await new Promise( ( ok ) => sem.ronda.welcomeUser.prepend( params, 'Novato' ).then( ok ) );
	const p2 = await new Promise( ( ok ) => com.ronda.welcomeUser.prepend( params, 'Novato' ).then( ok ) );

	assert.strictEqual( p1.prependtext, '{{subst:bem-vindo(a)}} ~~~~\n\n' );
	assert.strictEqual( p1.appendtext, '{{subst:Aviso-ER|Teste}} ~~~~', 'sem linhas em branco no começo da página nova' );
	assert.strictEqual( p1.summary, 'Bem vindo + Aviso: ER' );
	assert.deepStrictEqual( p2, params );
	assert.strictEqual( sem.ronda.welcomeUser.text( '192.0.2.7' ), '{{subst:bem-vindo IP}} ~~~~' );
} );

test( 'warnCreator com welcome: boas-vindas no topo da discussão nova; sem welcome, só o aviso', async () => {
	for ( const welcome of [ true, false ] ) {
		const a = ambiente( false );

		await new Promise( ( ok ) => a.ronda.warnCreator( 'Teste', 'Aviso-ER|Teste', null, null, { welcome } ).then( ok ) );
		const e = a.escritas( 'edit' )[ 0 ];

		assert.strictEqual( e.title, TALK );
		assert.match( e.appendtext, /Aviso-ER\|Teste/ );
		if ( welcome ) {
			assert.match( e.prependtext, /^\{\{subst:bem-vindo\(a\)\}\} ~~~~/ );
		} else {
			assert.strictEqual( e.prependtext, undefined );
		}
	}
} );

async function abrirER( a ) {
	a.ronda.getModule( 'rapida' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog select' ).length > 0 );
	return a.$( '.ronda-dialog' ).last();
}

test( 'ER: a opção de boas-vindas aparece, marcada e com o nome, quando a discussão do criador não existe', async () => {
	const a = ambiente( false );
	const $d = await abrirER( a );

	await a.ate( () => $d.find( '.ronda-welcome-option' ).css( 'display' ) !== 'none' );
	assert.match( $d.find( '.ronda-welcome-option' ).text(), /Mandar mensagem de boas-vindas a Novato/ );
	assert.strictEqual( $d.find( '.ronda-welcome-option input' ).prop( 'checked' ), true );
} );

test( 'ER: com a discussão do criador já existente, a opção não aparece', async () => {
	const a = ambiente( true );
	const $d = await abrirER( a );

	await a.ate( () => a.consultas.some( ( q ) => q.prop === 'info' && /Discussão:Novato/.test( q.titles ) ) );
	await a.esperar();
	assert.strictEqual( $d.find( '.ronda-welcome-option' ).css( 'display' ), 'none' );
} );

test( 'ESR: enviar com a opção marcada põe as boas-vindas no topo da discussão do criador', async () => {
	const a = ambiente( false );

	a.ronda.getModule( 'semirrapida' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog textarea' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();

	await a.ate( () => $d.find( '.ronda-welcome-option' ).css( 'display' ) !== 'none' );
	$d.find( 'textarea' ).first().val( 'Sem fontes.' );
	$d.parent().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).some( ( e ) => e.title === TALK ) );
	const e = a.escritas( 'edit' ).find( ( x ) => x.title === TALK );

	assert.match( e.prependtext, /^\{\{subst:bem-vindo\(a\)\}\} ~~~~/ );
	assert.match( e.appendtext, /Aviso-ESR\|Teste/ );
} );
