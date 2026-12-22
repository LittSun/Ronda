/** Ações na fila Alertas, guerra de edições, filas de administração e histórico de ações */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const artigo = { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true };

function abrirFila( a, id ) {
	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'listar' ).open( a.ronda.ctx );
	a.$( '[data-fila="' + id + '"]' ).trigger( 'click' );
}

test( 'Fila Alertas: diff, reverter, avisar e bloquear em cada ocorrência; reverter parte da versão anterior', async () => {
	let aberto;
	const a = criar( { rights: [ 'edit', 'abusefilter-log', 'block' ], rondaConfig: { abuseLog: { alert: [ 3 ] } },
		responder: ( p ) => {
			if ( p.list === 'abuselog' ) {
				return { query: { abuselog: [ { id: 9, filter_id: '3', filter: 'Spam', user: 'Fulano', title: 'Alfa', ns: 0, result: 'tag', revid: 500, timestamp: '2026-11-29T10:00:00Z' },
					{ id: 8, filter_id: '3', filter: 'Spam', user: 'Beltrano', title: 'Beta', ns: 0, result: 'disallow', revid: 0, timestamp: '2026-11-29T09:00:00Z' } ] } };
			}
			if ( p.revids === 500 ) {
				return { query: { pages: [ { title: 'Alfa', revisions: [ { revid: 500, parentid: 499 } ] } ] } };
			}
		} } );

	a.ronda.getModule( 'reverter' ).open = ( c ) => {
		aberto = c;
	};
	abrirFila( a, 'FAL' );
	await a.ate( () => a.$( '.ronda-feed li' ).length === 2 );
	const $l1 = a.$( '.ronda-feed li' ).eq( 0 );
	const $l2 = a.$( '.ronda-feed li' ).eq( 1 );

	assert.match( $l1.text(), /diff · reverter · avisar · bloquear/ );
	assert.doesNotMatch( $l2.text(), /diff|reverter/, 'impedida: não há edição para ver ou reverter' );
	assert.match( $l2.text(), /avisar · bloquear/ );
	$l1.find( 'a' ).filter( ( i, el ) => a.$( el ).text() === 'reverter' ).trigger( 'click' );
	await a.ate( () => aberto );
	assert.strictEqual( aberto.oldId, 499 );
	assert.strictEqual( aberto.targetUser, 'Fulano' );
	assert.strictEqual( aberto.page, 'Alfa' );
} );

test( 'Guerra de edições: contagem por etiqueta; Informações destaca a partir de 3; Avisar sugere o aviso', async () => {
	const rev = ( user, tags ) => ( { user, timestamp: '2026-11-29T10:00:00Z', tags } );
	const recentes = [ rev( 'Fulano', [ 'mw-undo' ] ), rev( 'Fulano', [ 'mw-rollback' ] ), rev( 'Fulano', [ 'mw-manual-revert' ] ),
		rev( 'Beltrano', [ 'mw-undo' ] ), rev( 'Sicrano', [] ) ];
	const a = criar( { ctx: Object.assign( {}, artigo, { type: 'diff', targetUser: 'Fulano', oldId: 1 } ),
		responder: ( p ) => ( p.rvprop === 'user|timestamp|tags' ? { query: { pages: [ { title: 'Teste', revisions: recentes } ] } } : undefined ) } );

	assert.deepStrictEqual( a.ronda.editWar.counts( recentes ).map( ( x ) => x.user + '=' + x.n ).join(), 'Fulano=3,Beltrano=1' );
	a.ronda.getModule( 'avisar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog .ronda-warn' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();

	assert.match( $d.find( '.ronda-warn-war' ).text(), /Fulano reverteu 3 vezes em "Teste"/ );
	assert.match( $d.find( '.ronda-warn-sugerido' ).text(), /Guerra de edições · sugerido \(3 reversões em 24 h\)/ );
} );

test( 'Fila Eliminação rápida: mais antigas primeiro, com a regra e a idade; desligável', async () => {
	const a = criar( { responder: ( p ) => {
		if ( p.list === 'categorymembers' && p.cmdir === 'asc' ) {
			return { query: { categorymembers: [ { title: 'Alfa', timestamp: new Date( Date.now() - 3 * 36e5 ).toISOString() } ] } };
		}
		if ( p.titles === 'Alfa' && p.rvprop === 'content' ) {
			return { query: { pages: [ { title: 'Alfa', revisions: [ { slots: { main: { content: '{{ER|A4|2=~~~~}}\nTexto' } } } ] } ] } };
		}
	} } );

	abrirFila( a, 'ER' );
	await a.ate( () => a.$( '.ronda-feed li' ).length === 1 );
	assert.match( a.$( '.ronda-feed li' ).text(), /^Alfa · A4 · há 3 h · sem aviso ao criador$/ );
	const q = a.consultas.find( ( p ) => p.cmdir === 'asc' );
	assert.strictEqual( q.cmsort, 'timestamp' );

	const b = criar( { rondaConfig: { adminQueues: { er: false } } } );
	b.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	b.ronda.getModule( 'listar' ).open( b.ronda.ctx );
	assert.strictEqual( b.$( '[data-fila="ER"]' ).length, 0 );
} );

test( 'Fila Pedidos de desbloqueio: só para quem bloqueia; "!" com pedido novo, que some ao abrir (e na conta); desligável', async () => {
	const novo = new Date().toISOString();
	const a = criar( { rights: [ 'edit', 'block' ], responder: ( p ) => {
		if ( p.list === 'categorymembers' ) {
			return { query: { categorymembers: [ { title: 'Usuário(a) Discussão:Fulano', timestamp: novo } ] } };
		}
	} } );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'listar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '[data-fila="DESB"] .ronda-alert-badge' ).length === 1 );
	a.$( '[data-fila="DESB"]' ).trigger( 'click' );
	assert.strictEqual( a.$( '[data-fila="DESB"] .ronda-alert-badge' ).length, 0 );
	await a.ate( () => a.opcoes[ 'userjs-ronda-vistos' ] );
	assert.strictEqual( JSON.parse( a.opcoes[ 'userjs-ronda-vistos' ] )[ 'fila:DESB' ], novo, 'visto na conta, não no navegador' );

	const b = criar( { rights: [ 'edit' ] } );
	b.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	b.ronda.getModule( 'listar' ).open( b.ronda.ctx );
	assert.strictEqual( b.$( '[data-fila="DESB"]' ).length, 0 );

	const c = criar( { rights: [ 'edit', 'block' ], rondaConfig: { adminQueues: { unblock: false } } } );
	c.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	c.ronda.getModule( 'listar' ).open( c.ronda.ctx );
	assert.strictEqual( c.$( '[data-fila="DESB"]' ).length, 0 );
} );

test( 'Histórico de ações: guarda as ações bem-sucedidas, com ligações; nada na simulação', async () => {
	const a = criar( { onPost: ( p ) => ( p.action === 'edit' ? { edit: { result: 'Success', title: 'Alfa', newrevid: 77 } } : undefined ) } );

	// Uma depois da outra: a ordem do histórico é a das respostas
	await a.ronda.api.postWithToken( 'csrf', { action: 'edit', title: 'Alfa', summary: 'Marcação: [[Pre:X|X]]', text: 'x' } );
	a.ronda.api.postWithToken( 'csrf', { action: 'block', user: 'Fulano', reason: 'vandalismo' } );
	a.ronda.api.postWithToken( 'csrf', { action: 'options', change: 'x' } );
	await a.esperar( 10 );
	const h = a.ronda.history.list();

	assert.deepStrictEqual( h.map( ( e ) => e.a ).join(), 'block,edit' );
	assert.strictEqual( h[ 1 ].rev, 77 );
	assert.strictEqual( h[ 0 ].user, 'Fulano' );
	a.ronda.history.open();
	const $d = a.$( '.ronda-dialog' ).last();

	assert.match( $d.text(), /Bloqueio Fulano/ );
	assert.match( $d.text(), /Edição Alfa · diff — Marcação: X/ );

	const b = criar( { rondaConfig: { dryRun: true } } );
	b.ronda.api.postWithToken( 'csrf', { action: 'edit', title: 'Alfa', text: 'x' } );
	await b.esperar( 10 );
	assert.strictEqual( b.ronda.history.list().length, 0 );
} );

test( 'Pedidos de desbloqueio: inclui as subcategorias, com a origem de cada item e filtro por origem', async () => {
	const a = criar( { rights: [ 'edit', 'block' ], responder: ( p ) => {
		if ( p.list !== 'categorymembers' ) {
			return;
		}
		if ( p.cmtitle === 'Categoria:!Pedidos de desbloqueio' ) {
			return { query: { categorymembers: [
				{ title: 'Categoria:!Usuários renomeados aguardando nova análise', type: 'subcat', timestamp: '2026-11-16T10:00:00Z' },
				{ title: 'Usuário(a) Discussão:Joycers', type: 'page', timestamp: '2026-11-25T10:00:00Z' } ] } };
		}
		return { query: { categorymembers: [ { title: 'Usuário(a) Discussão:Renomeado', timestamp: '2026-11-20T10:00:00Z' } ] } };
	} } );

	abrirFila( a, 'DESB' );
	await a.ate( () => a.$( '.ronda-feed li' ).length === 2 );
	const linhas = () => Array.from( a.$( '.ronda-feed li' ).map( ( i, el ) => a.$( el ).text() ).get() );

	assert.match( linhas()[ 0 ], /^Usuário\(a\) Discussão:Renomeado · Usuários renomeados aguardando nova análise · há / );
	assert.match( linhas()[ 1 ], /^Usuário\(a\) Discussão:Joycers · Pedidos de desbloqueio · há / );
	assert.ok( !linhas().some( ( l ) => /^Categoria:/.test( l ) ), 'a subcategoria não aparece como item' );
	assert.match( a.$( '.ronda-feed-facets' ).text(), /Todas \(2\) · Usuários renomeados aguardando nova análise \(1\) · Pedidos de desbloqueio \(1\)/ );

	a.$( '.ronda-feed-facets a' ).filter( ( i, el ) => /^Pedidos/.test( a.$( el ).text() ) ).trigger( 'click' );
	assert.strictEqual( linhas().length, 1 );
	assert.match( linhas()[ 0 ], /Joycers/ );
} );

test( 'Preferências: abas com ajuda, busca em todas as abas e as novidades religáveis', async () => {
	const a = criar( { options: { 'userjs-ronda-faixas': 'off' } } );

	a.ronda.openPreferences();
	const $d = a.$( '.ronda-dialog' ).last();

	assert.deepStrictEqual( Array.from( $d.find( '.ui-tabs-nav a' ).map( ( i, el ) => a.$( el ).text() ).get() ).join( ' | ' ),
		'Geral | Patrulha | Vigilância | Filas | Eliminação e outros | Barra' );
	$d.find( '.ronda-prefs-busca' ).val( 'atalho' ).trigger( 'input' );
	assert.ok( $d.find( '.ronda-prefs-abas' ).hasClass( 'ronda-prefs-buscando' ) );
	assert.ok( !$d.find( '[data-pref="paletteKey"]' ).closest( '.ronda-prefs-oculto' ).length, 'o atalho aparece' );
	assert.ok( $d.find( '[data-pref="removals.bytes"]' ).closest( '.ronda-prefs-oculto' ).length > 0, 'o resto some' );
	$d.find( '.ronda-prefs-busca' ).val( '' ).trigger( 'input' );

	const $faixas = $d.find( 'label' ).filter( ( i, el ) => /Mostrar as novidades/.test( a.$( el ).text() ) ).closest( '.ronda-checkbox, div' ).find( 'input' ).first();
	assert.strictEqual( $faixas.prop( 'checked' ), false );
	$faixas.prop( 'checked', true );
	$d.parent().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'options' ).length > 1 );
	const f = a.escritas( 'options' ).find( ( c ) => c.optionname === 'userjs-ronda-faixas' );
	assert.strictEqual( f.optionvalue, '' );
} );

test( 'Filas de categoria: o que foi visto em outro dispositivo (na conta) não volta com "!"', async () => {
	const ts = '2026-11-29T10:00:00Z';
	const a = criar( { rights: [ 'edit', 'block' ], responder: ( p ) => {
		if ( p.meta === 'userinfo' ) {
			return { query: { userinfo: { options: { 'userjs-ronda-vistos': JSON.stringify( { 'fila:DESB': ts, 'fila:ER': ts } ) } } } };
		}
		if ( p.list === 'categorymembers' ) {
			return { query: { categorymembers: [ { title: 'Usuário(a) Discussão:Fulano', timestamp: ts } ] } };
		}
	} } );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'listar' ).open( a.ronda.ctx );
	await a.esperar( 60 );
	assert.strictEqual( a.$( '[data-fila="DESB"] .ronda-alert-badge, [data-fila="ER"] .ronda-alert-badge' ).length, 0 );
} );
