/**
 * Regressões da auditoria estrutural da 0.21.0 (AUDITORIA.md). Cada teste traz o número do
 * achado. Falhavam na 0.21.0, menos os dois controles (o A-03 "sem edição posterior" e o
 * A-09 "se não foi gravada"), que garantem o que não devia mudar.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

/** Botão do rodapé de um diálogo, pelo texto */
function botao( a, texto ) {
	return a.$( '.ui-dialog-buttonpane button' ).filter( ( i, el ) => a.$( el ).text().trim() === texto ).last();
}

function revisoes( lista, extra ) {
	return { query: { pages: [ Object.assign( { title: 'Artigo', ns: 0, revisions: lista }, extra || {} ) ] } };
}

function link( a, $box, texto ) {
	$box.find( 'a' ).filter( ( i, el ) => a.$( el ).text().indexOf( texto ) === 0 ).first().trigger( 'click' );
}

/* ---------------- A-01: contexto alterado com um diálogo aberto ---------------- */

function diff( opts ) {
	return criar( Object.assign( {
		config: { wgDiffOldId: 4, wgDiffNewId: 7, wgCurRevisionId: 7 },
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 4, newId: 7 }
	}, opts || {} ) );
}

test( 'A-01: ocultar revisão age na revisão mostrada no diálogo, mesmo se o diff mudar depois', async () => {
	const a = diff( { rights: [ 'edit', 'deleterevision' ] } );

	a.ronda.getModule( 'ocultar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	const titulo = a.$( '.ui-dialog-title' ).last().text();
	assert.match( titulo, /7/ );

	// A resposta de uma navegação entre diffs chega com o diálogo aberto
	a.window.mw.config.set( 'wgDiffOldId', 7 );
	a.window.mw.config.set( 'wgDiffNewId', 9 );
	assert.strictEqual( a.ronda.syncDiffContext(), true );

	a.$( '.ronda-dialog .ronda-input' ).last().val( 'motivo' );
	a.$( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'revisiondelete' ).length );
	assert.strictEqual( a.escritas( 'revisiondelete' )[ 0 ].ids, '7' );
	assert.strictEqual( a.ronda.ctx.newId, 9, 'o contexto novo vale para as próximas ações' );
} );

test( 'A-01: o Reverter volta à versão da esquerda mostrada quando o diálogo abriu', async () => {
	const a = diff( { responder: ( p ) => ( p.titles === 'Artigo' && p.prop === 'revisions' && p.rvendid
		? revisoes( [ { revid: 7, user: 'Fulano', timestamp: '2026-01-02T00:00:00Z' }, { revid: 6, user: 'Fulano', timestamp: '2026-01-02T00:00:00Z' },
			{ revid: 4, user: 'Beltrano', timestamp: '2026-01-01T00:00:00Z' } ] ) : undefined ) } );

	a.ronda.getModule( 'reverter' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	a.window.mw.config.set( 'wgDiffOldId', 6 );
	a.ronda.syncDiffContext();
	a.$( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undo, 7 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 4 );
} );

test( 'A-01: contexto montado por outra ferramenta (contextFor) não é trocado pelo diff da página aberta', () => {
	const a = diff();

	a.ronda.useContext( a.ronda.contextFor( { page: 'Outra', ns: 0, oldId: 20, newId: 21, user: 'Sicrano' } ) );
	assert.strictEqual( a.ronda.syncDiffContext(), false );
	assert.strictEqual( a.ronda.ctx.newId, 21 );
	assert.strictEqual( a.ronda.ctx.targetUser, 'Sicrano' );
} );

/* ---------------- A-02: autor do diff anterior ---------------- */

test( 'A-02: diff novo com o autor oculto não herda o autor do diff anterior', () => {
	const a = diff();

	a.$( '#mw-content-text' ).append( '<div id="mw-diff-ntitle2"><span class="history-deleted">(nome ocultado)</span></div>' );
	a.window.mw.config.set( 'wgDiffOldId', 7 );
	a.window.mw.config.set( 'wgDiffNewId', 9 );
	a.ronda.syncDiffContext();
	assert.strictEqual( a.ronda.ctx.targetUser, null );
	assert.strictEqual( a.ronda.getModule( 'bloqueio' ).isAvailable( a.ronda.ctx ), false );
} );

/* ---------------- A-03: links rápidos e edição mais nova que a da tela ---------------- */

const TRES = [ { revid: 102, user: 'Fulano' }, { revid: 101, user: 'Fulano' }, { revid: 100, user: 'Beltrano' } ];

function lista( revs ) {
	return criar( { rondaConfig: { revert: { confirm: false, experienced: 0 } },
		responder: ( p ) => ( p.revids ? { query: { pages: [ { title: 'Artigo' } ] } } : p.prop === 'revisions' ? revisoes( revs ) : undefined ) } );
}

test( 'A-03: "reverter" numa linha não desfaz sozinho uma edição posterior que não estava na tela', async () => {
	const a = lista( TRES );
	const $box = a.ronda.quick.links( 'Artigo', 'Fulano', '101' ).appendTo( a.window.document.body );

	link( a, $box, 'reverter' );
	await a.ate( () => a.escritas( 'edit' ).length || a.$( '.ronda-dialog' ).length );
	assert.strictEqual( a.escritas( 'edit' ).length, 0, 'pergunta antes de gravar' );
	a.$( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undo, 102 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 100, 'inclui a edição da linha' );
} );

test( 'A-03: cancelar a confirmação não grava nada', async () => {
	const a = lista( TRES );
	const $box = a.ronda.quick.links( 'Artigo', 'Fulano', '101' ).appendTo( a.window.document.body );

	link( a, $box, 'reverter' );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	a.$( '.ui-dialog-buttonpane button' ).last().trigger( 'click' );
	await a.esperar( 80 );
	assert.strictEqual( a.escritas().length, 0 );
} );

test( 'A-03: num diff, edição posterior do mesmo autor também pede confirmação', async () => {
	const a = lista( TRES );
	const $box = a.ronda.quick.links( 'Artigo', 'Fulano', null, 100, 101 ).appendTo( a.window.document.body );

	link( a, $box, 'reverter' );
	await a.ate( () => a.escritas( 'edit' ).length || a.$( '.ronda-dialog' ).length );
	assert.strictEqual( a.escritas( 'edit' ).length, 0 );
} );

test( 'A-03: sem edição posterior, continua direto', async () => {
	const a = lista( TRES.slice( 1 ) );
	const $box = a.ronda.quick.links( 'Artigo', 'Fulano', '101' ).appendTo( a.window.document.body );

	link( a, $box, 'reverter' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undo, 101 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 100 );
	assert.strictEqual( a.$( '.ronda-dialog' ).length, 0 );
} );

/* ---------------- A-04: restaurar por cima de edições não vistas ---------------- */

function restaurar( atual, tituloAgora ) {
	const a = criar( {
		config: { wgCurRevisionId: atual, wgRevisionId: 5 },
		ctx: { type: 'view', isRevision: true, ns: 0, page: 'Artigo', title: 'Artigo', exists: true },
		responder: ( p ) => ( p.revids ? { query: { pages: [ { title: tituloAgora || 'Artigo', revisions: [ { revid: 5, user: 'Beltrano', slots: { main: { content: 'antigo' } } } ] } ] } }
			: p.prop === 'revisions' && p.rvendid ? revisoes( [ { revid: 9, user: 'Terceiro' }, { revid: 7, user: 'Fulano' }, { revid: 5, user: 'Beltrano' } ] )
				: p.prop === 'revisions' ? revisoes( [ { slots: { main: { content: 'atual' } } } ] ) : undefined )
	} );

	a.$( '#mw-content-text' ).append( '<div id="mw-revision-info"></div>' );
	a.ronda.quick.decorate( a.$( a.window.document ) );
	link( a, a.$( '#mw-revision-info' ), 'restaurar' );
	return a;
}

test( 'A-04: restaurar com edições feitas depois de abrir a página pede confirmação, com os nomes', async () => {
	const a = restaurar( 7 );

	await a.ate( () => a.$( '.ronda-dialog' ).length );
	a.$( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length || /Terceiro/.test( a.$( '.ronda-dialog' ).text() ) );
	assert.strictEqual( a.escritas( 'edit' ).length, 0 );
	a.$( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].text, 'antigo' );
} );

test( 'A-04: sem edições novas, restaura direto; página movida: grava no título atual', async () => {
	const a = restaurar( 9, 'Artigo novo' );

	await a.ate( () => a.$( '.ronda-dialog' ).length );
	a.$( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].title, 'Artigo novo' );
} );

/* ---------------- A-05: Desfazer a criação de uma página ---------------- */

function desfazerCriacao( revs ) {
	return criar( { rights: [ 'edit', 'delete' ], responder: ( p ) => ( p.prop === 'revisions' ? revisoes( revs ) : undefined ) } );
}

const GRUPO = () => ( { edits: [ { title: 'Usuário(a) Discussão:Fulano', created: true, newrevid: 50, oldrevid: 0 } ] } );

test( 'A-05: Desfazer não elimina a página criada se outra pessoa já editou', async () => {
	const a = desfazerCriacao( [ { revid: 51, user: 'Fulano' }, { revid: 50, user: 'Eu' } ] );

	await a.ronda.undo.run( GRUPO() );
	assert.strictEqual( a.escritas( 'delete' ).length, 0 );
	assert.match( a.notificacoes.join( ' ' ), /Usuário\(a\) Discussão:Fulano/ );
} );

test( 'A-05: só com edições suas, elimina; se a consulta falhar, não', async () => {
	const a = desfazerCriacao( [ { revid: 50, user: 'Eu' } ] );

	await a.ronda.undo.run( GRUPO() );
	assert.strictEqual( a.escritas( 'delete' ).length, 1 );

	const b = criar( { rights: [ 'edit', 'delete' ], responder: ( p ) => ( p.prop === 'revisions' ? b.$.Deferred().reject( 'http', {} ).promise() : undefined ) } );
	await b.ronda.undo.run( GRUPO() );
	assert.strictEqual( b.escritas( 'delete' ).length, 0 );
} );

/* ---------------- A-06: discussões de usuário no Lote ---------------- */

async function lote( paginas, opts ) {
	opts = opts || {};
	const a = criar( {
		rights: [ 'edit', 'delete' ],
		config: { wgUserGroups: [ '*', 'user', 'sysop' ] },
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => {
			if ( p.meta === 'siteinfo' ) {
				return { query: { restrictions: { types: [ 'edit' ], levels: [ '', 'sysop' ] } } };
			}
			if ( p.generator === 'links' ) {
				return { query: { pages: paginas } };
			}
			if ( p.list === 'users' ) {
				return { query: { users: p.ususers.split( '|' ).map( ( n ) => ( { name: n, userid: 1 } ) ) } };
			}
		}
	} );

	a.ronda.getModule( 'lote' ).open( a.ronda.ctx, { source: 'links', action: 'delete' } );
	await a.ate( () => a.$( '.ronda-list input[type=checkbox]' ).length === paginas.length );
	await a.esperar( 60 );
	if ( opts.pdu ) {
		a.$( '.ronda-dialog label' ).filter( ( i, el ) => /discussões de usuário/i.test( a.$( el ).text() ) ).closest( 'div' ).find( 'input' ).prop( 'checked', true );
	}
	a.$( '.ronda-dialog .ronda-input[type=text]' ).last().val( 'motivo' );
	a.$( '.ronda-dialog input[type=text]' ).val( ( i, v ) => v );
	a.$( '.ronda-dialog select' ).last();
	return a;
}

async function executar( a, n ) {
	const clicar = ( re ) => {
		const $b = a.$( '.ui-dialog-buttonpane button' ).filter( ( i, el ) => re.test( a.$( el ).text() ) ).last();
		$b.trigger( 'click' );
	};

	clicar( /^Executar$/ );
	await a.esperar( 80 );
	if ( n > 50 ) {
		clicar( /todas/i );
		await a.esperar( 80 );
	}
	clicar( /^Executar$/ );
	await a.esperar( 400 );
}

test( 'A-06: discussão de conta existente com o domínio no gênero ("Usuária Discussão:") não é eliminada no Lote', async () => {
	const a = await lote( [ { title: 'Usuária Discussão:Fulana', ns: 3 }, { title: 'Usuário Discussão:Fulano/Rascunho', ns: 3 } ] );

	await executar( a, 2 );
	assert.deepStrictEqual( a.escritas( 'delete' ).map( ( c ) => c.title ), [ 'Usuário Discussão:Fulano/Rascunho' ] );
} );

test( 'A-06: acima de 50 discussões, todas são conferidas', async () => {
	const muitas = Array.from( { length: 60 }, ( x, i ) => ( { title: 'Usuário(a) Discussão:Conta' + i, ns: 3 } ) );
	const a = await lote( muitas.concat( [ { title: 'Artigo', ns: 0 } ] ) );

	await executar( a, 61 );
	assert.deepStrictEqual( a.escritas( 'delete' ).map( ( c ) => c.title ), [ 'Artigo' ] );
} );

test( 'A-06: a página de usuário não leva junto a discussão de uma conta existente', async () => {
	const a = await lote( [ { title: 'Usuário:Fulano', ns: 2 }, { title: 'Usuário:Fulano/Testes', ns: 2 } ], { pdu: true } );

	await executar( a, 2 );
	const por = {};
	a.escritas( 'delete' ).forEach( ( c ) => { por[ c.title ] = !!c.deletetalk; } );
	assert.deepStrictEqual( por, { 'Usuário:Fulano': false, 'Usuário:Fulano/Testes': true } );
} );

test( 'A-06: nsOf reconhece os nomes no gênero e os atalhos do domínio', () => {
	const a = criar( { config: { wgNamespaceIds: { 'usuário': 2, 'usuária': 2, 'usuário_discussão': 3, 'usuária_discussão': 3, wp: 4 } } } );

	assert.strictEqual( a.ronda.quick.nsOf( 'Usuária:Fulana' ), 2 );
	assert.strictEqual( a.ronda.quick.nsOf( 'Usuário Discussão:Fulano' ), 3 );
	assert.strictEqual( a.ronda.quick.nsOf( 'WP:Bloqueio' ), 4 );
	assert.strictEqual( a.ronda.quick.nsOf( 'Predefinição:X' ), 10 );
	assert.strictEqual( a.ronda.quick.nsOf( 'Star Wars: Episódio' ), 0 );
} );

/* ---------------- A-07: ocultação que falhou ---------------- */

test( 'A-07: revisiondelete com status "Fail" é falha, não "revisão ocultada"', async () => {
	const a = diff( { rights: [ 'edit', 'deleterevision' ], onPost: ( p ) => ( p.action === 'revisiondelete'
		? { revisiondelete: { status: 'Fail', items: [ { id: 7, status: 'Fail', errors: [ { code: 'revdelete-hide-current' } ] } ] } } : undefined ) } );

	a.ronda.getModule( 'ocultar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	a.$( '.ronda-dialog .ronda-input' ).last().val( 'motivo' );
	a.$( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.notificacoes.length );
	await a.esperar();
	assert.match( a.notificacoes.join( ' ' ), /não foi ocultada/i );
	assert.strictEqual( a.$( '.ronda-dialog' ).length, 1, 'o diálogo continua aberto' );
} );

/* ---------------- A-08: edição recusada sem erro da API ---------------- */

test( 'A-08: edit com result "Failure" (ex.: captcha) rejeita, em vez de contar como gravada', async () => {
	const a = criar( { onPost: () => ( { edit: { result: 'Failure', captcha: { type: 'image' } } } ) } );
	let codigo = null;

	await a.ronda.post( { action: 'edit', title: 'X', text: 'y' } ).then( () => {}, ( c ) => { codigo = c; } );
	assert.strictEqual( codigo, 'captcha' );
} );

/* ---------------- A-09: resposta perdida ---------------- */

/** Servidor que grava, mas cuja primeira resposta se perde */
function respostaPerdida( opts ) {
	opts = opts || {};
	let n = 0, consultaCai = opts.consultaCai || 0;
	const gravadas = [];
	const a = criar( {
		responder: ( p ) => {
			if ( p.curtimestamp ) {
				if ( consultaCai-- > 0 ) {
					return a.$.Deferred().reject( 'http', { textStatus: 'error' } ).promise();
				}
				return Object.assign( { curtimestamp: new Date().toISOString() }, revisoes( gravadas.map( ( g, i ) => ( {
					revid: 900 + i, parentid: 899 + i, user: 'Eu', timestamp: new Date().toISOString(), comment: g.summary } ) ).reverse() ) );
			}
		},
		onPost: ( p ) => {
			n++;
			if ( n > 1 || opts.gravou !== false ) {
				gravadas.push( p );
			}
			return n === 1 ? { error: { code: 'http' } } : undefined;
		}
	} );

	a.gravadas = gravadas;
	return a;
}

const AVISO = () => ( { action: 'edit', title: 'Usuário(a) Discussão:Fulano', appendtext: '\n\naviso', summary: 'Aviso sobre teste' } );

test( 'A-09: a resposta se perdeu, mas a edição foi gravada: conta como gravada, sem repetir', async () => {
	const a = respostaPerdida();
	const r = await a.ronda.post( AVISO() );

	assert.strictEqual( r.edit.newrevid, 900 );
	assert.strictEqual( a.gravadas.length, 1 );
} );

test( 'A-09: sem conseguir conferir, o resultado é desconhecido; repetir confere antes de gravar', async () => {
	const a = respostaPerdida( { consultaCai: 1 } );
	let codigo = null;

	await a.ronda.post( AVISO() ).then( () => {}, ( c ) => { codigo = c; } );
	assert.strictEqual( codigo, 'ronda-resultado-desconhecido' );
	const r = await a.ronda.post( AVISO() );
	assert.strictEqual( r.edit.newrevid, 900 );
	assert.strictEqual( a.gravadas.length, 1, 'o aviso não é duplicado' );
} );

test( 'A-09: se não foi gravada, a falha aparece e repetir grava', async () => {
	const a = respostaPerdida( { gravou: false } );
	let codigo = null;

	await a.ronda.post( AVISO() ).then( () => {}, ( c ) => { codigo = c; } );
	assert.strictEqual( codigo, 'http' );
	await a.ronda.post( AVISO() );
	assert.strictEqual( a.gravadas.length, 1 );
} );

/* ---------------- A-10: bloqueio feito, notificação que falhou ---------------- */

test( 'A-10: falha só na notificação não deixa o diálogo pronto para bloquear de novo', async () => {
	const a = criar( {
		rights: [ 'edit', 'block' ],
		config: { wgUserGroups: [ '*', 'user', 'sysop' ] },
		ctx: { type: 'contribs', ns: -1, targetUser: 'Fulano' },
		responder: ( p ) => ( /blocks/.test( p.list || '' ) ? { query: { blocks: [], logevents: [] } } : undefined ),
		onPost: ( p ) => ( p.action === 'edit' ? { error: { code: 'protectedpage' } } : undefined )
	} );

	a.window.mw.loader.getState = () => null;
	a.window.mw.loader.getScript = () => a.$.Deferred().reject().promise();
	a.ronda.getModule( 'bloqueio' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	const $d = a.$( '.ronda-dialog' );
	$d.find( 'select' ).each( ( i, el ) => {
		if ( a.$( el ).find( 'option[value="bloqueado"]' ).length ) {
			a.$( el ).val( 'bloqueado' );
		}
	} );
	$d.find( 'input[type=radio][value=infinite], input[type=radio]' ).last().prop( 'checked', true ).trigger( 'change' );
	$d.find( 'input[type=text]' ).each( ( i, el ) => { a.$( el ).val( '1 day' ); } );
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'block' ).length && a.escritas( 'edit' ).length );
	// Espera o fechamento em vez de um tempo fixo: numa máquina carregada, 60 ms não bastavam
	await a.ate( () => a.$( '.ronda-dialog' ).length === 0 ).catch( () => {} );
	assert.strictEqual( a.$( '.ronda-dialog' ).length, 0, 'o bloqueio foi feito: o diálogo fecha' );
	assert.match( a.notificacoes.join( ' ' ), /notificação/i );
} );

/* ---------------- A-11: ações guardadas para depois de publicar ---------------- */

function formulario( sessao, config ) {
	const a = criar( { config: Object.assign( { wgAction: 'edit' }, config || {} ) } );

	Object.keys( sessao || {} ).forEach( ( k ) => a.window.mw.storage.session.setObject( k, sessao[ k ] ) );
	return a;
}

const GUARDADA = () => ( { 'ronda-ao-salvar': [ { type: 'teste', title: 'Teste', t: Date.now(), args: {} } ] } );

test( 'A-11: aviso guardado de uma edição que não foi publicada é descartado ao abrir a página de novo', () => {
	const a = formulario( GUARDADA() );

	a.ronda.pending.settle();
	assert.strictEqual( a.window.mw.storage.session.getObject( 'ronda-ao-salvar' ), null );
} );

test( 'A-11: na prévia ou no conflito (action=submit), continua guardado; publicado, roda', async () => {
	const a = formulario( GUARDADA(), { wgAction: 'submit' } );
	let rodou = 0;

	a.ronda.pending.settle();
	assert.strictEqual( a.window.mw.storage.session.getObject( 'ronda-ao-salvar' ).length, 1 );

	const b = formulario( GUARDADA(), { wgAction: 'view', wgPostEdit: 'saved' } );
	b.ronda.pending.register( 'teste', () => { rodou++; } );
	await b.ronda.pending.settle();
	assert.strictEqual( rodou, 1 );
} );

test( 'A-11: passar pela prévia não perde o aviso', () => {
	const a = formulario( {} );

	a.$( 'body' ).append( '<form id="editform"><input type="submit" id="wpPreview"><input type="submit" id="wpSave"></form>' );
	a.ronda.pending.add( 'teste', { x: 1 } );
	a.$( '#editform' ).on( 'submit', ( e ) => e.preventDefault() );
	a.$( '#wpPreview' )[ 0 ].click();
	assert.strictEqual( a.window.mw.storage.session.getObject( 'ronda-ao-salvar' ).length, 1 );
} );

/* ---------------- A-12: consenso, aviso sem marcação ---------------- */

test( 'A-12: consenso conjunto: sem a marcação na página, o criador dela não é avisado', async () => {
	const modelo = '=== [[:{{subst:SUBPAGENAME}}]] ===\n{{PE-ferramentas2|X}}\n<!-- justificativa canceladas -->';
	const a = criar( {
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => {
			const t = String( p.titles || '' );

			if ( p.prop === 'revisions' && p.rvdir === 'newer' ) {
				return revisoes( [ { user: 'Criador de ' + t, timestamp: '2026-01-01T00:00:00Z', comment: '' } ], { title: t } );
			}
			if ( /Página para eliminar$/.test( t ) ) {
				return revisoes( [ { slots: { main: { content: modelo } } } ], { title: t } );
			}
			if ( t === 'Outra' || t === 'Teste' ) {
				return revisoes( [ { slots: { main: { content: 'texto' } } } ], { title: t } );
			}
			if ( p.list === 'embeddedin' ) {
				return { query: { embeddedin: [] } };
			}
			return { query: { pages: t.split( '|' ).map( ( x ) => ( { title: x, missing: true } ) ) } };
		},
		onPost: ( p ) => ( p.title === 'Outra' ? { error: { code: 'protectedpage' } } : undefined )
	} );

	a.ronda.getModule( 'consenso' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	const $d = a.$( '.ronda-dialog' );
	$d.find( 'textarea' ).val( 'motivo' );
	$d.find( 'input[type=text]' ).last().val( 'Outra' );
	$d.find( 'button' ).filter( ( i, el ) => a.$( el ).text().trim() === 'Incluir' ).trigger( 'click' );
	await a.ate( () => $d.find( '.ronda-bundle li' ).length === 1 );
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).some( ( e ) => /Criador de Teste/.test( e.title ) ) );
	await a.esperar( 150 );
	assert.ok( a.escritas( 'edit' ).some( ( e ) => e.title === 'Outra' ), 'tentou marcar' );
	assert.deepStrictEqual( a.escritas( 'edit' ).filter( ( e ) => /Criador de Outra/.test( e.title ) ), [] );
} );

/* ---------------- A-13: endereço de tema inválido ---------------- */

test( 'A-13: folha de estilo com "%" malformado não derruba a barra', () => {
	const a = criar();

	assert.strictEqual( a.ronda.themeSheetUrl( 'https://pt.wikipedia.org/wiki/100%' ), null );
	assert.doesNotThrow( () => a.ronda.applyTheme( 'personalizado', 'https://pt.wikipedia.org/wiki/100%' ) );
} );
