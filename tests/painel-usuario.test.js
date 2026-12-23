/** Painel do usuário em etapas: ações na hora, o básico ao chegar, o resto depois */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const CTX = { type: 'view', ns: 2, page: 'Usuário(a):Fulano', title: 'Fulano', exists: true, targetUser: 'Fulano' };

/** A consulta do básico (list=users) responde; com atrasar(), as demais ficam pendentes até soltar() */
function montar() {
	let soltar, atrasando = false;
	const resto = new Promise( ( ok ) => {
		soltar = ok;
	} );
	const ref = {};
	const a = ref.a = criar( { rights: [ 'edit', 'block' ], ctx: CTX, responder: ( p ) => {
		if ( /\busers\b/.test( p.list || '' ) ) {
			return { query: {
				users: [ { name: 'Fulano', editcount: 1234, registration: '2020-01-02T00:00:00Z', groups: [ '*', 'user', 'autoconfirmed' ],
					blockid: 7, blockedby: 'Admin', blockexpiry: 'infinity', blockreason: 'Vandalismo' } ],
				usercontribs: [ { timestamp: '2020-01-02T00:00:00Z' } ],
				globaluserinfo: { groups: [] }
			} };
		}
		if ( !atrasando ) {
			return undefined;
		}
		const d = ref.a.$.Deferred();
		// Ao soltar, a resposta padrão do ambiente (página inexistente, listas vazias)
		resto.then( () => d.resolve( { query: { pages: [ { title: p.titles, missing: true } ] } }, {} ) );
		return d.promise();
	} } );

	return { a, soltar, atrasar: () => {
		atrasando = true;
	} };
}

test( 'Ações e nome na hora; o básico (edições, bloqueio) antes das consultas lentas', async () => {
	const { a, soltar, atrasar } = montar();
	const $el = a.$( '<div></div>' ).appendTo( 'body' );

	atrasar();
	a.ronda.userPanel.fill( $el, CTX );
	// Na hora, sem nenhuma resposta: o nome, as ações e "Carregando…"
	assert.strictEqual( $el.find( '.ronda-up-nome' ).text(), 'Fulano' );
	assert.ok( $el.find( '.ronda-up-main' ).length >= 1, 'ações já aparecem' );
	assert.match( $el.find( '.ronda-up-pendente' ).text(), /Carregando/ );

	// O básico chega; extras e discussão ainda pendentes
	await a.ate( () => /1\.234/.test( $el.text() ) );
	assert.match( $el.text(), /1\.234/, 'edições' );
	assert.ok( $el.find( '.ronda-badge' ).length, 'bloqueio atual' );
	assert.ok( $el.find( '.ronda-up-pendente' ).length, 'ainda carregando o resto' );

	// O resto chega: some o "Carregando…"
	soltar();
	await a.ate( () => !$el.find( '.ronda-up-pendente' ).length );
	assert.strictEqual( $el.find( '.ronda-up-pendente' ).length, 0 );
	assert.match( $el.text(), /1\.234/ );
} );

test( 'O básico é pré-carregado e reaproveitado pelo painel', async () => {
	const { a } = montar();

	a.ronda.userPanel.preload( CTX );
	await a.esperar();
	const antes = a.consultas.filter( ( p ) => /\busers\b/.test( p.list || '' ) ).length;
	const $el = a.$( '<div></div>' ).appendTo( 'body' );

	a.ronda.userPanel.fill( $el, CTX );
	await a.ate( () => /1\.234/.test( $el.text() ) );
	assert.strictEqual( antes, 1 );
	assert.strictEqual( a.consultas.filter( ( p ) => /\busers\b/.test( p.list || '' ) ).length, 1, 'sem consultar de novo' );
} );

test( 'Ligações do FastButtons: contador de edições e páginas criadas (XTools); direito ao voto só para contas', async () => {
	const { a } = montar();
	const $el = a.$( '<div></div>' ).appendTo( 'body' );

	a.ronda.userPanel.fill( $el, CTX );
	await a.ate( () => /1\.234/.test( $el.text() ) );
	const href = ( t ) => $el.find( 'a' ).filter( ( _i, e ) => a.$( e ).text() === t ).attr( 'href' );

	assert.strictEqual( href( 'contador de edições' ), 'https://xtools.wmcloud.org/ec/pt.wikipedia.org/Fulano' );
	assert.strictEqual( href( 'páginas criadas (XTools)' ), 'https://xtools.wmcloud.org/pages/pt.wikipedia.org/Fulano' );
	assert.strictEqual( href( 'direito ao voto' ), 'https://alberobot.toolforge.org/voto.php?user=Fulano' );
} );
