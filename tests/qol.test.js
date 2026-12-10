/** Auditoria de QoL (0.17.14): fim de ação, tentar de novo, Esc com texto, Ctrl+Enter, confirmação, sessão, diff, copiar, opções na hora */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function dialogo( a, extra ) {
	const $progress = a.$( '<div></div>' );
	const $log = a.$( '<ul></ul>' );
	const cliques = [];
	const $dlg = a.ronda.ui.dialog( Object.assign( {
		title: 'Teste',
		content: [ a.$( '<textarea></textarea>' ), $progress, $log ],
		buttons: [ { text: 'Enviar', 'class': 'ui-priority-primary', click: () => cliques.push( 'enviar' ) },
			{ text: 'Cancelar', click: () => a.ronda.ui.close( $dlg ) } ]
	}, extra || {} ) );

	return { $dlg, $progress, $log, cliques };
}

const botoes = ( a, $dlg ) => Array.from( $dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' ).map( ( i, el ) => a.$( el ).text() ).get() );

test( 'falha numa etapa: "Tentar de novo" roda só a que falhou', async () => {
	const a = criar();
	const d = dialogo( a );
	const rodadas = { a: 0, b: 0 };
	let falha = true;
	const tarefas = [
		{ label: 'A', fn: () => { rodadas.a++; return a.$.Deferred().resolve().promise(); } },
		{ label: 'B', fn: () => { rodadas.b++; return falha ? a.$.Deferred().reject( 'x' ).promise() : a.$.Deferred().resolve().promise(); } }
	];
	const fins = [];

	a.ronda.ui.runner( d.$dlg, d.$progress, d.$log )( tarefas, ( ok, log, info ) => {
		fins.push( info.failed );
		a.ronda.ui.finishButtons( d.$dlg, ok );
	} );
	await a.ate( () => fins.length === 1 );
	assert.deepStrictEqual( botoes( a, d.$dlg ), [ 'Tentar de novo (1)', 'Fechar' ] );
	falha = false;
	d.$dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => fins.length === 2 );
	assert.deepStrictEqual( rodadas, { a: 1, b: 2 }, 'A não se repete' );
	assert.strictEqual( fins[ 1 ], 0 );
} );

test( 'etapa crítica: "Tentar de novo" inclui as que nem rodaram', async () => {
	const a = criar();
	const d = dialogo( a );
	const fins = [];

	a.ronda.ui.runner( d.$dlg, d.$progress, d.$log )( [
		{ label: 'A', critical: true, fn: () => a.$.Deferred().reject( 'x' ).promise() },
		{ label: 'B', fn: () => a.$.Deferred().resolve().promise() },
		{ label: 'C', fn: () => a.$.Deferred().resolve().promise() }
	], ( ok, log, info ) => {
		fins.push( [ ok, info.failed ] );
		a.ronda.ui.finishButtons( d.$dlg, ok );
	} );
	await a.ate( () => fins.length );
	assert.deepStrictEqual( fins[ 0 ], [ false, 3 ] );
	assert.strictEqual( botoes( a, d.$dlg )[ 0 ], 'Tentar de novo (3)' );
} );

test( 'tudo certo com fila em curso: fecha sozinho e oferece a próxima, sem recarregar', async () => {
	const a = criar();
	const d = dialogo( a );
	const fila = { index: 1, items: [ {}, {}, {}, {} ] };
	let foi = 0;

	a.ronda.trail = { current: () => fila, next: () => { foi++; } };
	a.ronda.ui.runner( d.$dlg, d.$progress, d.$log )( [ { label: 'A', fn: () => a.$.Deferred().resolve().promise() } ],
		( ok ) => a.ronda.ui.finishButtons( d.$dlg, ok ) );
	await a.ate( () => !d.$dlg.closest( 'body' ).length );
	assert.ok( a.notificacoes.some( ( n ) => /Próxima da fila \(3\/4\)/.test( n ) ) );
} );

test( 'Ctrl+Enter aciona o botão principal; Enter sozinho não', () => {
	const a = criar();
	const d = dialogo( a );
	const $w = d.$dlg.closest( '.ui-dialog' );
	const tecla = ( o ) => $w.trigger( a.$.Event( 'keydown', Object.assign( { key: 'Enter' }, o ) ) );

	tecla( {} );
	assert.deepStrictEqual( d.cliques, [] );
	tecla( { ctrlKey: true } );
	tecla( { metaKey: true } );
	assert.deepStrictEqual( d.cliques, [ 'enviar', 'enviar' ] );
	assert.match( $w.find( '.ui-priority-primary' ).attr( 'title' ), /Ctrl\+Enter/ );
} );

test( 'Esc com texto digitado pede confirmação; sem texto, fecha direto', async () => {
	const a = criar();
	const vazio = dialogo( a );

	vazio.$dlg.dialog( 'close', a.$.Event( 'keydown', { originalEvent: { type: 'keydown', target: vazio.$dlg[ 0 ] } } ) );
	assert.ok( !vazio.$dlg.closest( 'body' ).length, 'sem texto: fechou' );

	const d = dialogo( a );

	// Digitação de verdade (evento nativo); o .trigger( 'input' ) do próprio Ronda não conta
	const ta = d.$dlg.find( 'textarea' )[ 0 ];
	ta.dispatchEvent( new a.window.FocusEvent( 'focusin', { bubbles: true } ) );
	ta.value = 'motivo longo';
	ta.dispatchEvent( new a.window.Event( 'input', { bubbles: true } ) );
	d.$dlg.dialog( 'close', a.$.Event( 'keydown', { originalEvent: { type: 'keydown', target: d.$dlg[ 0 ] } } ) );
	assert.ok( d.$dlg.closest( 'body' ).length, 'com texto: continua aberto' );
	assert.match( a.$( '.ui-dialog' ).last().text(), /descartar o texto digitado/ );
	a.$( '.ui-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => !d.$dlg.closest( 'body' ).length );

	// Pelos botões do próprio diálogo (Cancelar), fecha sem perguntar
	const c = dialogo( a );

	c.$dlg.find( 'textarea' ).val( 'x' ).trigger( 'input' );
	c.$dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' ).eq( 1 ).trigger( 'click' );
	assert.ok( !c.$dlg.closest( 'body' ).length );
} );

test( 'confirmação de perigo: o foco começa em Cancelar', () => {
	const a = criar();

	a.ronda.ui.confirm( 'Eliminar?', 'Eliminar' );
	const $w = a.$( '.ui-dialog' ).last();

	assert.strictEqual( a.window.document.activeElement, $w.find( '.ui-dialog-buttonpane button' ).get( 1 ) );
	a.ronda.ui.confirm( 'Seguir?', 'Seguir', { danger: false } );
	assert.notStrictEqual( a.window.document.activeElement, a.$( '.ui-dialog' ).last().find( '.ui-dialog-buttonpane button' ).get( 1 ) );
} );

test( 'sessão expirada: o aviso traz o link para entrar', () => {
	const a = criar();

	a.ronda.sessionExpired();
	assert.match( a.notificacoes[ a.notificacoes.length - 1 ], /Entrar \(abre numa aba nova\)/ );
} );

test( 'reversão rápida: "revertido" vira link para o diff da reversão', async () => {
	const revisoes = { query: { pages: [ { title: 'Artigo', revisions: [
		{ revid: 6, user: 'Fulano', timestamp: '2026-11-30T10:00:00Z' },
		{ revid: 5, user: 'Beltrano', timestamp: '2026-11-29T10:00:00Z' } ] } ] } };
	const a = criar( { ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 5, newId: 6 },
		responder: ( p ) => p.prop === 'revisions' && p.rvlimit ? revisoes : undefined,
		onPost: ( p ) => p.action === 'edit' ? { edit: { result: 'Success', newrevid: 77 } } : undefined } );

	a.$( '#mw-content-text' ).append( '<div id="mw-diff-ntitle2"></div>' );
	a.$( '#mw-diff-ntitle2' ).append( a.ronda.quick.links( 'Artigo', 'Fulano' ) );
	a.$( '#mw-diff-ntitle2 .ronda-quick a' ).first().trigger( 'click' );
	await a.ate( () => a.$( '#mw-diff-ntitle2 .ronda-quick a.ronda-quick-ok' ).length );
	assert.match( a.$( '#mw-diff-ntitle2 .ronda-quick a.ronda-quick-ok' ).attr( 'href' ), /Diff(\/|%2F)77/ );
} );

test( 'copiar: botão com o texto e aviso de copiado', async () => {
	const a = criar();
	const copiados = [];

	a.ronda.copyText = ( t ) => {
		copiados.push( t );
		return a.$.Deferred().resolve().promise();
	};
	const $b = a.ronda.ui.copyButton( '192.0.2.0/24', 'a faixa' );

	assert.strictEqual( $b.attr( 'title' ), 'Copiar a faixa' );
	$b.trigger( 'click' );
	assert.deepStrictEqual( copiados, [ '192.0.2.0/24' ] );
	await a.ate( () => a.notificacoes.length );
	assert.ok( a.notificacoes.some( ( n ) => /Copiado: 192\.0\.2\.0\/24/.test( n ) ) );
} );

test( 'simulação liga e desliga na hora, sem recarregar', async () => {
	const a = criar();

	a.$( 'body' ).append( '<div id="ronda-toolbar"><span class="ronda-brand"></span></div>' );
	await new Promise( ( ok ) => a.ronda.applyQuick( { dryRun: true } ).then( ok ) );
	assert.strictEqual( a.ronda.config.dryRun, true );
	assert.strictEqual( a.$( '#ronda-toolbar .ronda-dry' ).length, 1 );
	const antes = a.calls.length;

	a.ronda.post( { action: 'edit', title: 'X', text: 'y' } );
	assert.strictEqual( a.calls.filter( ( c ) => c.action === 'edit' ).length, a.calls.slice( 0, antes ).filter( ( c ) => c.action === 'edit' ).length, 'nada gravado' );
	await new Promise( ( ok ) => a.ronda.applyQuick( { dryRun: false } ).then( ok ) );
	assert.strictEqual( a.$( '#ronda-toolbar .ronda-dry' ).length, 0 );
	a.ronda.post( { action: 'edit', title: 'X', text: 'y' } );
	assert.ok( a.calls.some( ( c ) => c.action === 'edit' && c.title === 'X' ) );
} );

test( 'ER: quem pode eliminar vê só Recusar ER; quem não pode, Impugnar', () => {
	const ctx = { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true };
	const cats = { wgCategories: [ '!Páginas para eliminação rápida' ] };
	const elim = criar( { rights: [ 'edit', 'delete' ], ctx: ctx, config: cats } );
	const comum = criar( { rights: [ 'edit' ], ctx: ctx, config: cats } );

	assert.ok( !elim.ronda.getModule( 'impugnar' ).isAvailable( elim.ronda.ctx ) );
	assert.ok( elim.ronda.getModule( 'recusar-er' ).isAvailable( elim.ronda.ctx ) );
	assert.ok( comum.ronda.getModule( 'impugnar' ).isAvailable( comum.ronda.ctx ) );
} );
