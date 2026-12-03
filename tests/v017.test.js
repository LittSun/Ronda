/**
 * 0.17.0: já revertido, atalhos, diffs na notificação de vandalismo, sinais na fila ER,
 * Recusar ER, filas de pedidos, minhas propostas, sugestões de bloqueio e proteção,
 * ocultar revisão, estatutos, investigação e pedido de verificação.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function pagina( title, extra ) {
	return { query: { pages: [ Object.assign( { title: title }, extra ) ] } };
}

function abrirFila( a, id ) {
	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'listar' ).open( a.ronda.ctx );
	a.$( '[data-fila="' + id + '"]' ).trigger( 'click' );
}

/** mw.message com algumas mensagens do MediaWiki existentes */
function mensagens( a, map ) {
	a.window.mw.message = ( k ) => ( {
		exists: () => k in map,
		text: () => map[ k ] || k,
		plain: () => map[ k ] || k,
		parse: () => map[ k ] || k
	} );
}

/* ---------------- Já revertido ---------------- */

test( 'Já revertido: reversão de outra pessoa no topo, depois de uma edição do usuário', () => {
	const a = criar();
	const r = a.ronda.revert.alreadyReverted;

	assert.deepStrictEqual( Object.assign( {}, r( [
		{ revid: 3, user: 'Outro', tags: [ 'mw-undo' ], timestamp: '2026-01-01T00:00:00Z' },
		{ revid: 2, user: 'Vândalo', tags: [] }
	], 'Vândalo' ) ), { by: 'Outro', timestamp: '2026-01-01T00:00:00Z', revid: 3 } );
	assert.strictEqual( r( [ { user: 'Outro', tags: [] }, { user: 'Vândalo' } ], 'Vândalo' ), null, 'edição comum de outra pessoa' );
	assert.strictEqual( r( [ { user: 'Vândalo', tags: [ 'mw-undo' ] } ], 'Vândalo' ), null, 'o topo é do próprio usuário' );
	assert.strictEqual( r( [ { user: 'Outro', tags: [ 'mw-rollback' ] }, { user: 'Terceiro' } ], 'Vândalo' ), null, 'o usuário nem editou' );
} );

test( 'Já revertido: o link rápido não reverte e diz quem reverteu', () => {
	const a = criar();
	const plan = a.ronda.quick.plan( [
		{ revid: 3, user: 'Outro', tags: [ 'mw-rollback' ], timestamp: new Date().toISOString() },
		{ revid: 2, user: 'Vândalo' },
		{ revid: 1, user: 'Bom' }
	], 'Vândalo' );

	assert.strictEqual( plan.ok, false );
	assert.ok( plan.reverted );
	assert.match( plan.reason, /Já revertido por Outro/ );
} );

/* ---------------- Atalhos ---------------- */

test( 'Atalhos: Alt+Shift+tecla pela tecla física; no diff, abre o módulo', async () => {
	const a = criar( { ctx: { type: 'diff', ns: 0, page: 'Alfa', title: 'Alfa', exists: true, targetUser: 'Fulano', oldId: 1, newId: 2 } } );
	const s = a.ronda.shortcuts;
	let aberto = null;

	assert.deepStrictEqual( Object.assign( {}, s.parse( 'Alt+Shift+1' ) ), { ctrl: false, alt: true, shift: true, code: 'Digit1' } );
	assert.strictEqual( s.parse( 'Alt+Shift+A' ).code, 'KeyA' );
	assert.strictEqual( s.parse( '' ), null );
	assert.strictEqual( s.labelFor( 'avisar' ), 'Alt+Shift+A' );

	a.ronda.getModule( 'avisar' ).open = () => {
		aberto = 'avisar';
	};
	const e = new a.window.KeyboardEvent( 'keydown', { code: 'KeyA', key: 'Å', altKey: true, shiftKey: true, bubbles: true, cancelable: true } );
	a.window.document.body.dispatchEvent( e );
	assert.strictEqual( aberto, 'avisar' );
	assert.strictEqual( e.defaultPrevented, true );

	aberto = null;
	a.ronda.ctx.type = 'view';
	a.window.document.body.dispatchEvent( new a.window.KeyboardEvent( 'keydown', { code: 'KeyA', altKey: true, shiftKey: true, bubbles: true } ) );
	assert.strictEqual( aberto, null, 'só no diff' );
} );

/* ---------------- Diffs revertidos ---------------- */

test( 'Notificação de vandalismo: as edições revertidas viram diffs', () => {
	const a = criar();
	const list = a.ronda.reverted.diffs( [
		{ revid: 5, title: 'A', tags: [ 'mw-reverted' ] },
		{ revid: 4, title: 'B', tags: [] },
		{ revid: 3, title: 'C', tags: [ 'mw-reverted', 'mobile edit' ] }
	] );

	assert.deepStrictEqual( list.map( ( d ) => d.revid ), [ 5, 3 ] );
	assert.strictEqual( a.ronda.reverted.text( list ), 'Edições revertidas: [[Special:Diff/5|1]], [[Special:Diff/3|2]].' );
	assert.strictEqual( a.ronda.reverted.text( [] ), '' );
} );

test( 'Pedido › Vandalismo: inclui os diffs revertidos no texto do pedido', async () => {
	const a = criar( {
		ctx: { type: 'contribs', ns: -1, page: 'Especial:Contribuições/Vândalo', targetUser: 'Vândalo' },
		responder: ( p ) => {
			if ( p.list === 'usercontribs' ) {
				return { query: { usercontribs: [ { revid: 9, title: 'X', tags: [ 'mw-reverted' ] } ] } };
			}
			if ( p.titles === 'Wikipédia:Pedidos/Notificações de vandalismo/Padrão' ) {
				return pagina( p.titles, { revisions: [ { slots: { main: { content: '{{Vandalismo|Nome ou IP|Razão}}' } } } ] } );
			}
		}
	} );

	a.ronda.getModule( 'pedido' ).open( a.ronda.ctx, { type: 'vandalismo', target: 'Vândalo' } );
	a.$( '.ronda-dialog textarea' ).val( 'Vandalismo persistente.' );
	a.$( '.ui-dialog .ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length === 1 );
	assert.match( a.escritas( 'edit' )[ 0 ].appendtext, /Vandalismo persistente\. Edições revertidas: \[\[Special:Diff\/9\|1\]\]\./ );
} );

/* ---------------- Fila ER: sinais ---------------- */

test( 'Fila ER: sinais de recriação, aviso ao criador e impugnação na discussão', async () => {
	const a = criar( { responder: ( p ) => {
		if ( p.list === 'categorymembers' && p.cmdir === 'asc' ) {
			return { query: { categorymembers: [ { title: 'Alfa', timestamp: new Date().toISOString() } ] } };
		}
		if ( p.titles === 'Alfa' && p.rvprop === 'content' ) {
			return pagina( 'Alfa', { revisions: [ { slots: { main: { content: '{{ER|A4}}' } } } ] } );
		}
		if ( p.prop === 'linkshere' ) {
			return pagina( 'Alfa', { linkshere: [ { title: 'Usuário(a) Discussão:Criador' } ] } );
		}
		if ( p.titles === 'Discussão:Alfa' ) {
			return pagina( 'Discussão:Alfa', { revisions: [ { slots: { main: { content: '== Impugnação ==\nNão se aplica.' } } } ] } );
		}
		if ( p.list === 'logevents' && p.letitle === 'Alfa' ) {
			return { query: { logevents: [ { type: 'delete' }, { type: 'delete' } ] } };
		}
	} } );

	abrirFila( a, 'ER' );
	await a.ate( () => a.$( '.ronda-feed li .ronda-er-sinal' ).length === 3 );
	const t = a.$( '.ronda-feed li' ).text();

	assert.match( t, /eliminada 2 vezes antes/ );
	assert.match( t, /aviso numa discussão de usuário/ );
	assert.match( t, /impugnação na discussão/ );
} );

/* ---------------- Recusar ER ---------------- */

test( 'Recusar ER: só para quem elimina; retira a marcação, avisa quem marcou e abre a ESR', async () => {
	const texto = '{{ER|A4}}\nTexto';
	const a = criar( {
		rights: [ 'edit', 'delete' ],
		config: { wgCategories: [ '!Páginas para eliminação rápida' ], wgPageName: 'Alfa' },
		ctx: { type: 'view', ns: 0, page: 'Alfa', title: 'Alfa', exists: true },
		responder: ( p ) => {
			if ( p.titles === 'Alfa' && /revisions/.test( p.prop || '' ) ) {
				return pagina( 'Alfa', { revisions: [
					{ revid: 3, user: 'Marcador', timestamp: '2026-01-02T00:00:00Z', slots: { main: { content: texto } } },
					{ revid: 2, user: 'Criador', timestamp: '2026-01-01T00:00:00Z', slots: { main: { content: 'Texto' } } }
				] } );
			}
		}
	} );
	const mod = a.ronda.getModule( 'recusar-er' );
	let aberto = null;

	assert.ok( mod.isAvailable( a.ronda.ctx ) );
	const b = criar( { rights: [ 'edit' ], config: { wgCategories: [ '!Páginas para eliminação rápida' ], wgPageName: 'Alfa' },
		ctx: { type: 'view', ns: 0, page: 'Alfa', title: 'Alfa', exists: true } } );
	assert.ok( !b.ronda.getModule( 'recusar-er' ).isAvailable( b.ronda.ctx ), 'sem eliminar, não aparece' );

	a.ronda.getModule( 'semirrapida' ).open = () => {
		aberto = 'semirrapida';
	};
	mod.open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog textarea' ).length === 1 );
	a.$( '.ronda-dialog textarea' ).val( 'Tem fontes; não é A4.' );
	a.$( '.ronda-dialog input[type=radio][value=semirrapida]' ).prop( 'checked', true );
	a.$( '.ui-dialog .ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => aberto === 'semirrapida' );

	const ed = a.escritas( 'edit' );
	assert.strictEqual( ed[ 0 ].text, 'Texto' );
	assert.match( ed[ 0 ].summary, /^Eliminação rápida recusada \(A4\): Tem fontes; não é A4\./ );
	assert.strictEqual( ed[ 1 ].title, 'Usuário(a) Discussão:Marcador' );
	assert.match( ed[ 1 ].text, /\[\[Alfa\]\] \(regra A4\) foi recusada: Tem fontes; não é A4\./ );
} );

/* ---------------- Filas de pedidos ---------------- */

test( 'Pedidos sem resposta: seções com assinatura e sem predefinição de resposta, as mais antigas primeiro', () => {
	const a = criar();
	const L = a.ronda.lists;
	const texto = 'Intro\n== [[Alfa]] ==\nProteger. Fulano 10h00min de 2 de março de 2026 (UTC)\n' +
		'== Beta ==\nProteger. Sicrano 09h30min de 1 de março de 2026 (UTC)\n{{Feito}} Admin\n' +
		'== Gama ==\nProteger. Beltrano 08h00min de 1 de março de 2026 (UTC)\n' +
		'== Delta ==\n{{não feito|motivo}} 08h00min de 1 de março de 2026 (UTC)\n' +
		'== Março ==\n';

	assert.strictEqual( L.firstSignature( 'x 03h36min de 9 de abril de 2018 (UTC)' ), '2018-04-09T03:36:00.000Z' );
	assert.ok( L.isAnswered( '{{Não feito}}', [ 'Não feito' ] ) );
	assert.ok( L.isAnswered( '{{feito|x}}', [ 'Feito' ] ) );
	assert.ok( !L.isAnswered( '{{Feitorama}}', [ 'Feito' ] ) );
	assert.deepStrictEqual( Array.from( L.openRequests( texto, a.ronda.catalog.requestClosed ) ).map( ( r ) => r.title ), [ 'Gama', 'Alfa' ] );
} );

test( 'Fila Pedidos de proteção: só para quem protege; liga para a seção; desligável', async () => {
	const a = criar( { rights: [ 'edit', 'protect' ], responder: ( p ) => {
		if ( p.titles === 'Wikipédia:Pedidos/Proteção' ) {
			return pagina( p.titles, { revisions: [ { slots: { main: { content: '== Alfa ==\nPor favor. 10h00min de 2 de março de 2026 (UTC)' } } } ] } );
		}
	} } );

	abrirFila( a, 'PPROT' );
	await a.ate( () => a.$( '.ronda-feed li' ).length === 1 );
	assert.match( a.$( '.ronda-feed li a' ).first().attr( 'href' ), /Pedidos%2FProte%C3%A7%C3%A3o#Alfa$/ );

	const b = criar( { rights: [ 'edit' ] } );
	b.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	b.ronda.getModule( 'listar' ).open( b.ronda.ctx );
	assert.strictEqual( b.$( '[data-fila="PPROT"]' ).length, 0 );

	const c = criar( { rights: [ 'edit', 'protect' ], rondaConfig: { adminQueues: { protection: false } } } );
	c.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	c.ronda.getModule( 'listar' ).open( c.ronda.ctx );
	assert.strictEqual( c.$( '[data-fila="PPROT"]' ).length, 0 );
} );

/* ---------------- Minhas propostas ---------------- */

test( 'Minhas propostas: registro na conta (sem repetir, no máximo 100) e desfecho de cada uma', async () => {
	const a = criar();
	const P = a.ronda.proposals;
	const agora = Date.parse( '2026-06-01T00:00:00Z' );
	let lista = P.add( [], { t: 'A', k: 'er', r: 'A4', d: '2026-05-31T00:00:00Z' }, agora );

	lista = P.add( lista, { t: 'A', k: 'er', r: 'A1', d: '2026-05-31T01:00:00Z' }, agora );
	assert.strictEqual( lista.length, 1 );
	assert.strictEqual( lista[ 0 ].r, 'A1' );
	assert.strictEqual( P.add( lista, { t: 'B', k: 'esr', d: '2026-06-01T00:00:00Z' }, Date.parse( '2027-06-01T00:00:00Z' ) ).length, 1, 'as antigas saem' );

	const L = a.ronda.lists;
	assert.strictEqual( L.proposalStatus( { k: 'er' }, { missing: true } ).id, 'eliminada' );
	assert.strictEqual( L.proposalStatus( { k: 'er' }, { categories: [ { title: 'Categoria:!Páginas para eliminação rápida' } ] } ).id, 'analise' );
	assert.strictEqual( L.proposalStatus( { k: 'esr' }, { categories: [] } ).id, 'mantida' );
} );

test( 'Minhas propostas: a ER feita pelo Ronda entra no registro da conta', async () => {
	const a = criar( {
		ctx: { type: 'view', ns: 0, page: 'Alfa', title: 'Alfa', exists: true },
		responder: ( p ) => {
			if ( p.titles === 'Alfa' && /revisions/.test( p.prop || '' ) ) {
				return pagina( 'Alfa', { revisions: [ { slots: { main: { content: 'Texto' } } } ] } );
			}
		}
	} );

	a.ronda.getModule( 'rapida' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog select' ).length > 0 );
	const $regra = a.$( '.ronda-dialog select' ).first();

	$regra.val( $regra.find( 'option' ).eq( 1 ).val() ).trigger( 'change' );
	a.$( '.ui-dialog .ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.opcoes[ 'userjs-ronda-propostas' ] );
	const reg = JSON.parse( a.opcoes[ 'userjs-ronda-propostas' ] );

	assert.strictEqual( reg[ 0 ].t, 'Alfa' );
	assert.strictEqual( reg[ 0 ].k, 'er' );
	assert.strictEqual( reg[ 0 ].r, $regra.val() );
} );

/* ---------------- Bloqueio e proteção sugeridos ---------------- */

test( 'Bloqueio: duração sugerida pelos bloqueios anteriores; opção mais próxima do menu', () => {
	const a = criar();
	const S = a.ronda.blockSuggest;
	const escada = { ip: [ '31 hours', '1 week', '1 month' ], user: [ '1 day', '1 week', 'infinite' ] };

	assert.deepStrictEqual( Object.assign( {}, S.suggest( [], 'ip', escada ) ), { value: '31 hours', previous: 0 } );
	assert.strictEqual( S.suggest( [ { action: 'block' }, { action: 'unblock' }, { action: 'reblock' } ], 'user', escada ).value, 'infinite' );
	assert.strictEqual( S.suggest( Array( 9 ).fill( { action: 'block' } ), 'ip', escada ).value, '1 month' );
	assert.strictEqual( S.closest( [ '1 day', '3 days', '1 week', 'infinite' ], '31 hours' ), '1 day' );
	assert.strictEqual( S.closest( [ '1 day', 'infinite' ], 'infinite' ), 'infinite' );
	assert.strictEqual( S.closest( [ '1 day', 'infinite' ], '1 year' ), '1 day' );
} );

test( 'Bloqueio: prazo indeterminado por botão, sem passar pelo menu; sugestão já marcada', async () => {
	const a = criar( {
		rights: [ 'edit', 'block' ],
		config: { wgUserGroups: [ '*', 'user', 'sysop' ] },
		ctx: { type: 'contribs', ns: -1, page: 'Especial:Contribuições/Fulano', targetUser: 'Fulano' },
		responder: ( p ) => {
			if ( p.list && /blocks/.test( p.list ) ) {
				return { query: { blocks: [], logevents: [ { action: 'block' } ] } };
			}
		}
	} );

	mensagens( a, { ipboptions: '1 dia:1 day,1 semana:1 week,1 mês:1 month,indefinido:infinite' } );
	a.ronda.getModule( 'bloqueio' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-block-sugestao' ).length === 1 );
	assert.match( a.$( '.ronda-block-sugestao' ).text(), /Sugerido: 1 semana \(bloqueios anteriores: 1\)/ );

	a.$( '.ronda-dialog input[type=radio][value=infinite]' ).prop( 'checked', true ).trigger( 'change' );
	assert.ok( a.$( '.ronda-dialog select' ).filter( ( i, s ) => a.$( s ).find( 'option[value="1 week"]' ).length ).prop( 'disabled' ) );
	a.$( '.ronda-dialog input.ronda-reason-extra, .ronda-dialog input' ).filter( ( i, el ) => /Detalhes|detalhes/.test( el.placeholder || '' ) ).val( 'Vandalismo' );
	a.$( '.ui-dialog .ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'block' ).length === 1 );
	assert.strictEqual( a.escritas( 'block' )[ 0 ].expiry, 'infinite' );
} );

test( 'Proteção: nível e duração sugeridos pelas proteções anteriores', () => {
	const a = criar();
	const sug = a.ronda.protectSuggest( [
		{ action: 'protect', params: { details: [ { type: 'edit', level: 'sysop' } ] } },
		{ action: 'unprotect' },
		{ action: 'protect', params: { details: [ { type: 'edit', level: 'autoconfirmed' } ] } }
	], [ 'autoconfirmed', 'sysop' ], [ '1 week', '1 month', '3 months' ] );

	assert.deepStrictEqual( Object.assign( {}, sug ), { level: 'sysop', expiry: '3 months', previous: 2 } );
	assert.strictEqual( a.ronda.protectSuggest( [], [ 'autoconfirmed', 'sysop' ], [ '1 week' ] ).level, 'autoconfirmed' );
} );

/* ---------------- Ocultar revisão ---------------- */

test( 'Ocultar: no diff, para quem pode; parâmetros do revisiondelete', async () => {
	const a = criar( { rights: [ 'edit', 'deleterevision' ],
		ctx: { type: 'diff', ns: 0, page: 'Alfa', title: 'Alfa', exists: true, targetUser: 'Fulano', oldId: 1, newId: 2 } } );
	const mod = a.ronda.getModule( 'ocultar' );

	assert.ok( mod.isAvailable( a.ronda.ctx ) );
	assert.ok( !criar( { ctx: { type: 'diff', newId: 2 } } ).ronda.getModule( 'ocultar' ).isAvailable( { type: 'diff', newId: 2 } ) );
	assert.deepStrictEqual( Object.assign( {}, a.ronda.rights.revdelParams( { title: 'Alfa', revid: 2, content: true, user: true, suppress: true, reason: 'x' } ) ),
		{ action: 'revisiondelete', type: 'revision', target: 'Alfa', ids: '2', hide: 'content|user', suppress: 'yes', reason: 'x' } );
	assert.strictEqual( a.ronda.rights.revdelParams( { title: 'Alfa', revid: 2 } ), null );
} );

/* ---------------- Estatutos ---------------- */

test( 'Estatutos: só o que a conta pode mudar; mensagem de boas-vindas ao estatuto recebido', async () => {
	const a = criar( {
		rights: [ 'edit', 'block' ],
		config: { wgUserGroups: [ '*', 'user', 'sysop' ] },
		ctx: { type: 'contribs', ns: -1, page: 'Especial:Contribuições/Fulano', targetUser: 'Fulano' },
		responder: ( p ) => {
			if ( p.meta === 'userinfo' && p.uiprop === 'changeablegroups' ) {
				return { query: { userinfo: { changeablegroups: { add: [ 'rollbacker', 'autoreviewer' ], remove: [ 'rollbacker' ] } } } };
			}
			if ( p.list === 'users' && p.usprop === 'groups' ) {
				return { query: { users: [ { name: 'Fulano', groups: [ 'user', 'autoreviewer' ] } ] } };
			}
		},
		onPost: ( p ) => ( p.action === 'userrights' ? { userrights: { added: [ { group: 'rollbacker' } ], removed: [] } } : undefined )
	} );
	const R = a.ronda.rights;
	const cg = { add: [ 'rollbacker', 'autoreviewer' ], remove: [ 'rollbacker' ], all: [ 'autoreviewer', 'rollbacker' ] };

	assert.deepStrictEqual( Object.assign( {}, R.change( [ 'autoreviewer' ], [ 'rollbacker' ], cg ) ), { add: [ 'rollbacker' ], remove: [] }, 'autorrevisor não sai: não pode remover' );
	assert.strictEqual( R.welcome( [ 'rollbacker', 'confirmed' ] ), '{{subst:Novo reversor}}' );

	R.open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-estatutos input' ).length === 2 );
	assert.ok( a.$( '.ronda-estatutos input' ).first().prop( 'disabled' ), 'autorrevisor atual: a conta não pode remover' );
	a.$( '.ronda-estatutos input' ).eq( 1 ).prop( 'checked', true );
	a.$( '.ronda-dialog input[type=text], .ronda-dialog input:not([type])' ).last().val( 'Aprovado no pedido' );
	a.$( '.ui-dialog .ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length === 1 );

	const ur = a.escritas( 'userrights' )[ 0 ];
	assert.strictEqual( ur.add, 'rollbacker' );
	assert.strictEqual( ur.remove, undefined );
	assert.strictEqual( ur._token, 'userrights' );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].title, 'Usuário(a) Discussão:Fulano' );
	assert.match( a.escritas( 'edit' )[ 0 ].appendtext, /\{\{subst:Novo reversor\}\}/ );
} );

/* ---------------- Investigação e pedido de verificação ---------------- */

test( 'Investigação: contas marcadas uma a uma; link da Especial:Investigate sem justificativa', () => {
	const a = criar();
	const I = a.ronda.investigation;
	let l = I.toggle( [], 'A' );

	l = I.toggle( l, 'B' );
	assert.deepStrictEqual( Array.from( l ), [ 'A', 'B' ] );
	assert.deepStrictEqual( Array.from( I.toggle( l, 'A' ) ), [ 'B' ] );
	assert.strictEqual( I.toggle( Array.from( { length: 10 }, ( x, i ) => 'U' + i ), 'Z' ).length, 10 );
	assert.strictEqual( I.url( [ 'Theo1525', 'Thales1525' ] ), '/wiki/Special%3AInvestigate?targets=Theo1525%0AThales1525' );
} );

test( 'Pedido de verificação: texto pela página-modelo ou, sem ela, um texto simples', () => {
	const a = criar();
	const b = a.ronda.checkRequest.build;

	assert.strictEqual( b( '', { main: 'A', accounts: [ 'A', 'B' ], text: 'Mesmo padrão.' } ),
		';Contas\n* {{Usuário|A}}\n* {{Usuário|B}}\n;Justificativa\nMesmo padrão. ~~~~' );
	assert.strictEqual( b( '<noinclude>doc</noinclude>{{Caso|1=Usuário|2=Contas|3=Razão}}', { main: 'A', accounts: [ 'A' ], text: 'X', line: '$1' } ),
		'{{Caso|1=A|2=A|3=X}}' );
} );

test( 'Pedido de verificação: cria o caso; se já existir, acrescenta uma seção', async () => {
	const a = criar( { onPost: ( p ) => ( p.createonly ? { error: { code: 'articleexists' } } : undefined ) } );

	a.ronda.checkRequest.open( [ 'Theo1525', 'Thales1525' ] );
	a.$( '.ronda-dialog textarea' ).last().val( 'Mesmos artigos.' );
	a.$( '.ui-dialog .ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length === 2 );
	const ed = a.escritas( 'edit' );

	assert.strictEqual( ed[ 0 ].title, 'Wikipédia:Pedidos a verificadores/Caso/Theo1525' );
	assert.strictEqual( ed[ 1 ].section, 'new' );
	assert.match( ed[ 1 ].text, /\{\{Usuário\|Thales1525\}\}/ );
} );
