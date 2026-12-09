/** Avisar: usuário bloqueado (prazo no topo e confirmação ao enviar) e conta experiente */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const TALK = 'Usuário(a) Discussão:Fulano';

/**
 * Avisar aberto num diff de Fulano (a página do aviso já vem preenchida).
 * @param {Object} [usuario] entrada de list=users (editcount, blockid, blockexpiry…)
 * @param {Object} [extra] opções a mais para criar()
 */
function ambiente( usuario, extra ) {
	return criar( Object.assign( {
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 5, newId: 6 },
		responder: ( p ) => {
			if ( p.list === 'users' ) {
				return { query: { users: [ Object.assign( { name: 'Fulano', editcount: 20 }, usuario || {} ) ] } };
			}
			if ( p.rvprop === 'content' ) {
				return { query: { pages: [ { title: TALK, revisions: [ { slots: { main: { content: '' } } } ] } ] } };
			}
			if ( p.rvprop === 'timestamp|comment' ) {
				return { query: { pages: [ { title: TALK, revisions: [] } ] } };
			}
		}
	}, extra || {} ) );
}

async function abrir( a ) {
	a.ronda.getModule( 'avisar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog .ronda-warn' ).length > 0 );
	return a.$( '.ronda-dialog' ).first();
}

/** Marca o aviso pelo rótulo e clica em Enviar aviso */
async function enviar( a, $dlg, rotulo ) {
	$dlg.find( '.ronda-warn' ).filter( ( i, el ) => a.$( el ).children( 'label' ).text().split( ' · ' )[ 0 ] === rotulo )
		.children( 'input' ).prop( 'checked', true ).trigger( 'change' );
	$dlg.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.esperar( 40 );
}

/** Diálogo de confirmação aberto por cima do Avisar, se houver */
function confirmacao( a ) {
	return a.$( '.ronda-dialog' ).filter( ( i, el ) => /Enviar mesmo assim\?/.test( a.$( el ).text() ) );
}

const BLOQUEIO = { blockid: 7, blockexpiry: '2026-12-01T15:00:00Z', blockedby: 'Admin', blockreason: '[[WP:V|Vandalismo]] persistente' };

test( 'blockOf: conta pelo blockinfo; para IP, o total antes do parcial e o que termina por último', () => {
	const { ronda } = criar();
	const b = ronda.warnings.blockOf( { users: [ Object.assign( { name: 'Fulano' }, BLOQUEIO ) ] }, 'Fulano' );

	assert.deepStrictEqual( [ b.expiry, b.by, b.partial, b.infinite, b.range ], [ '2026-12-01T15:00:00Z', 'Admin', false, false, null ] );
	assert.strictEqual( ronda.warnings.blockOf( { users: [ { name: 'Fulano', editcount: 3 } ] }, 'Fulano' ), null );
	assert.strictEqual( ronda.warnings.blockOf( {}, 'Fulano' ), null );

	const ip = ronda.warnings.blockOf( { blocks: [
		{ user: '192.0.2.7', expiry: '2027-01-01T00:00:00Z', by: 'A', partial: true },
		{ user: '192.0.2.0/24', expiry: '2026-12-02T00:00:00Z', by: 'B', partial: false },
		{ user: '192.0.2.7', expiry: '2026-12-01T00:00:00Z', by: 'C', partial: false }
	] }, '192.0.2.7' );

	assert.deepStrictEqual( [ ip.by, ip.partial, ip.range ], [ 'B', false, '192.0.2.0/24' ] );
	assert.strictEqual( ronda.warnings.blockOf( { blocks: [ { user: '192.0.2.7', expiry: 'infinity', by: 'A' },
		{ user: '192.0.2.7', expiry: '2030-01-01T00:00:00Z', by: 'B' } ] }, '192.0.2.7' ).by, 'A', 'sem prazo vem antes' );
} );

test( 'experienced: só com mais edições que o limite; 0 desliga', () => {
	const { ronda } = criar();

	assert.strictEqual( ronda.warnings.experienced( 501, 500 ), true );
	assert.strictEqual( ronda.warnings.experienced( 500, 500 ), false );
	assert.strictEqual( ronda.warnings.experienced( 100000, 0 ), false );
	assert.strictEqual( ronda.warnings.experienced( null, 500 ), false );
} );

test( 'Avisar: usuário bloqueado aparece no topo, com o prazo, quem bloqueou e o motivo sem a marcação', async () => {
	const a = ambiente( BLOQUEIO );
	const $dlg = await abrir( a );
	const texto = $dlg.find( '.ronda-warn-blocked' ).text();

	assert.match( texto, /^Fulano tem um bloqueio total até 01\/12\/2026/ );
	assert.match( texto, /Feito por Admin\. Motivo: Vandalismo persistente$/ );
} );

test( 'Avisar: motivo e autor do bloqueio entram como texto, nunca como HTML', async () => {
	const a = ambiente( Object.assign( {}, BLOQUEIO, { blockreason: '<img src=x onerror="window.pwned=1">' } ) );
	const $dlg = await abrir( a );

	assert.strictEqual( $dlg.find( '.ronda-warn-blocked img' ).length, 0 );
	assert.match( $dlg.find( '.ronda-warn-blocked' ).text(), /Motivo: <img src=x/ );
} );

test( 'Avisar: enviar a um usuário bloqueado pede confirmação; Cancelar não grava nada', async () => {
	const a = ambiente( BLOQUEIO );
	const $dlg = await abrir( a );

	await enviar( a, $dlg, 'Vandalismo' );
	const $c = confirmacao( a );

	assert.strictEqual( $c.length, 1 );
	assert.match( $c.text(), /Fulano tem um bloqueio total até 01\/12\/2026/ );
	assert.strictEqual( a.escritas( 'edit' ).length, 0 );

	$c.find( '.ui-dialog-buttonpane button' ).filter( ( i, el ) => a.$( el ).text() === 'Cancelar' ).trigger( 'click' );
	await a.esperar( 40 );
	assert.strictEqual( a.escritas( 'edit' ).length, 0 );
} );

test( 'Avisar: "Enviar mesmo assim" grava o aviso do usuário bloqueado', async () => {
	const a = ambiente( BLOQUEIO );
	const $dlg = await abrir( a );

	await enviar( a, $dlg, 'Vandalismo' );
	confirmacao( a ).find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length > 0 );

	assert.strictEqual( a.escritas( 'edit' )[ 0 ].title, TALK );
	assert.match( a.escritas( 'edit' )[ 0 ].appendtext, /Aviso-vandalismo1\|/ );
} );

test( 'Avisar: bloqueio sem prazo e parcial; notificação de bloqueio não pede confirmação', async () => {
	const a = ambiente( { blockid: 8, blockexpiry: 'infinity', blockedby: 'Admin', blockpartial: true } );
	const $dlg = await abrir( a );

	assert.match( $dlg.find( '.ronda-warn-blocked' ).text(), /bloqueio parcial \(só em algumas páginas ou domínios\) sem prazo \(indefinido\)/ );
	await enviar( a, $dlg, 'Proxy' );
	await a.ate( () => a.escritas( 'edit' ).length > 0 );
	assert.strictEqual( confirmacao( a ).length, 0 );
	assert.strictEqual( a.escritas( 'edit' ).length, 1 );
} );

test( 'Avisar: sem bloqueio, nada no topo e nenhuma confirmação a mais', async () => {
	const a = ambiente();
	const $dlg = await abrir( a );

	assert.strictEqual( $dlg.find( '.ronda-warn-blocked, .ronda-warn-experienced' ).length, 0 );
	await enviar( a, $dlg, 'Vandalismo' );
	await a.ate( () => a.escritas( 'edit' ).length > 0 );
	assert.strictEqual( confirmacao( a ).length, 0 );
	assert.strictEqual( a.escritas( 'edit' ).length, 1 );
} );

test( 'Avisar: IP bloqueado por intervalo (list=blocks com bkip)', async () => {
	const a = criar( {
		ctx: { type: 'contribs', ns: -1, page: 'Especial:Contribuições/192.0.2.7', title: 'Contribuições', exists: true, targetUser: '192.0.2.7' },
		responder: ( p ) => {
			if ( p.list === 'blocks' ) {
				return { query: { blocks: [ { user: '192.0.2.0/24', expiry: '2026-12-01T15:00:00Z', by: 'Admin', reason: 'Proxy aberto' } ] } };
			}
			if ( p.rvprop ) {
				return { query: { pages: [ { title: 'Usuário(a) Discussão:192.0.2.7', missing: true } ] } };
			}
		}
	} );
	const $dlg = await abrir( a );
	const consulta = a.consultas.find( ( p ) => p.list === 'blocks' );

	assert.strictEqual( consulta.bkip, '192.0.2.7' );
	assert.match( $dlg.find( '.ronda-warn-blocked' ).text(), /O bloqueio é do intervalo 192\.0\.2\.0\/24\./ );
} );

test( 'Avisar: conta experiente ganha a indicação, com o limite das preferências', async () => {
	const a = ambiente( { editcount: 12345 } );
	const $dlg = await abrir( a );

	assert.match( $dlg.find( '.ronda-warn-experienced' ).text(), /^Fulano tem 12\.345 edições \(mais de 5\.000\), uma conta experiente/ );

	const b = ambiente( { editcount: 12345 }, { rondaConfig: { warnings: { experienced: 20000 } } } );

	assert.strictEqual( ( await abrir( b ) ).find( '.ronda-warn-experienced' ).length, 0 );

	const c = ambiente( { editcount: 12345 }, { rondaConfig: { warnings: { experienced: 0 } } } );

	assert.strictEqual( ( await abrir( c ) ).find( '.ronda-warn-experienced' ).length, 0, '0 desliga' );
} );

test( 'Avisar: se a consulta da situação falhar, o diálogo abre assim mesmo', async () => {
	const a = ambiente( null, { responder: ( p ) => {
		if ( p.list === 'users' ) {
			return a.$.Deferred().reject( 'http' ).promise();
		}
		if ( p.rvprop ) {
			return { query: { pages: [ { title: TALK, missing: true } ] } };
		}
	} } );
	const $dlg = await abrir( a );

	assert.strictEqual( $dlg.find( '.ronda-warn' ).length > 0, true );
	assert.strictEqual( $dlg.find( '.ronda-warn-blocked' ).length, 0 );
} );

test( 'Preferências: o limite de conta experiente fica em Avisos e é salvo', async () => {
	const a = criar();

	a.ronda.openPreferences();
	const $n = a.$( '.ronda-dialog .ronda-row' ).filter( ( i, el ) => a.$( el ).children( 'label' ).text().startsWith( 'Indicar conta experiente' ) ).find( 'input' );

	assert.strictEqual( $n.closest( 'fieldset' ).children( 'legend' ).text(), 'Avisos' );
	assert.strictEqual( $n.val(), '5000' );
	$n.val( '0' );
	a.$( '.ronda-dialog .ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'options' ).length > 0 );
	assert.strictEqual( JSON.parse( a.escritas( 'options' )[ 0 ].optionvalue ).warnings.experienced, 0 );
} );

test( 'Escalonamento: terceiro aviso na janela → faixa no topo com Bloquear (quem pode) ou a notificação', async () => {
	const ontem = new Date( Date.now() - 864e5 ).toISOString();
	const resp = ( admin ) => ( p ) => {
		if ( p.list === 'users' ) {
			return { query: { users: [ { name: 'Fulano', editcount: 20 } ] } };
		}
		if ( p.rvprop === 'content' ) {
			return { query: { pages: [ { title: TALK, revisions: [ { slots: { main: { content: '' } } } ] } ] } };
		}
		if ( p.rvprop === 'timestamp|comment' ) {
			return { query: { pages: [ { title: TALK, revisions: [ { timestamp: ontem, comment: 'Terceiro aviso sobre vandalismo' } ] } ] } };
		}
	};
	let a = ambiente( null, { responder: resp() } );
	let $d = await abrir( a );

	assert.match( $d.find( '.ronda-warn-escalation' ).text(), /Já recebeu o terceiro aviso de: .*andalismo/ );
	assert.match( $d.find( '.ronda-warn-escalation' ).text(), /Notificar/i );

	a = ambiente( null, { responder: resp(), rights: [ 'edit', 'block' ] } );
	$d = await abrir( a );
	assert.ok( $d.find( '.ronda-warn-escalation button' ).length, 'botão Bloquear' );

	// Sem terceiro aviso: sem faixa
	a = ambiente();
	$d = await abrir( a );
	assert.strictEqual( $d.find( '.ronda-warn-escalation' ).length, 0 );
} );
