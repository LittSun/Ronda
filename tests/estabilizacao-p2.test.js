/**
 * Regressões dos achados P2 da auditoria estrutural (B-01 a B-11 em AUDITORIA.md),
 * corrigidos na 0.21.2.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const fs = require( 'fs' );
const os = require( 'os' );
const path = require( 'path' );
const { execFileSync } = require( 'child_process' );
const { JSDOM } = require( 'jsdom' );
const { criar } = require( './ambiente' );

const SRC = process.env.RONDA_SRC || path.join( __dirname, '..', 'src' );
const rodape = ( a ) => a.$( '.ui-dialog-buttonpane button' );
const pagina = ( title, revisions, extra ) => Object.assign( { query: { pages: [ { title: title, ns: 0, revisions: revisions } ] } }, extra || {} );

/* ---------------- B-01 ---------------- */

test( 'B-01: Avisar com o envio recusado não diz "Concluído" e oferece tentar de novo', async () => {
	let recusar = true;
	const a = criar( { ctx: { type: 'contribs', ns: -1, targetUser: 'Fulano', page: '' },
		onPost: ( p ) => ( p.action === 'edit' && recusar ? { error: { code: 'protectedpage' } } : undefined ) } );

	a.ronda.getModule( 'avisar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	a.$( '.ronda-dialog input[type=text]' ).first().val( 'Artigo' );
	a.$( '.ronda-warn' ).filter( ( i, el ) => !a.$( el ).find( 'input[type=text]' ).length ).first()
		.children( 'input' ).prop( 'checked', true ).trigger( 'change' );
	rodape( a ).first().trigger( 'click' );
	await a.ate( () => a.notificacoes.length );
	assert.doesNotMatch( a.notificacoes.join( ' ' ), /Concluído/ );
	assert.match( a.notificacoes.join( ' ' ), /1 etapa falhou/ );
	assert.match( rodape( a ).first().text(), /Tentar de novo/ );

	recusar = false;
	rodape( a ).first().trigger( 'click' );
	await a.ate( () => /Concluído/.test( a.notificacoes.join( ' ' ) ) );
	assert.strictEqual( a.escritas( 'edit' ).length, 2 );
	assert.doesNotMatch( rodape( a ).text(), /Tentar de novo/ );
} );

/* ---------------- B-02 ---------------- */

async function lote( fonte, digitado, n, cont ) {
	const a = criar( { rights: [ 'edit', 'delete' ], ctx: { type: 'contribs', ns: -1, targetUser: 'Fulano', page: 'x' },
		responder: ( p ) => {
			if ( p.meta === 'siteinfo' ) {
				return { query: { restrictions: { types: [], levels: [ '' ] } } };
			}
			if ( p.list === 'usercontribs' ) {
				return Object.assign( { query: { usercontribs: Array.from( { length: n }, ( x, i ) => ( { title: 'P' + i } ) ) } }, cont ? { continue: { uccontinue: 'x' } } : {} );
			}
			if ( p.prop === 'info' && p.titles ) {
				assert.ok( p.titles.split( '|' ).length <= 50, 'no máximo 50 títulos por consulta' );
				return { query: { pages: p.titles.split( '|' ).map( ( t ) => ( { title: t, ns: 0 } ) ) } };
			}
		} } );

	a.ronda.getModule( 'lote' ).open( a.ronda.ctx, { source: fonte, action: 'delete' } );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	if ( digitado ) {
		a.$( '.ronda-dialog textarea' ).first().val( digitado );
		a.$( '.ronda-dialog button' ).filter( ( i, el ) => /Carregar/.test( a.$( el ).text() ) ).trigger( 'click' );
	}
	await a.ate( () => a.$( '.ronda-dialog .ronda-list input' ).length >= 50 );
	await a.esperar( 80 );
	return a;
}

test( 'B-02: páginas criadas: todas as 120, em consultas de 50; com mais na API, diz que é parcial', async () => {
	const a = await lote( 'created', null, 120 );

	assert.strictEqual( a.$( '.ronda-list input' ).length, 120 );
	assert.strictEqual( a.$( '.ronda-lote-parcial' ).text(), '' );
	const b = await lote( 'created', null, 60, true );
	assert.match( b.$( '.ronda-lote-parcial' ).text(), /mais páginas do que as 60/ );
} );

test( 'B-02: lista digitada com mais de 50 títulos', async () => {
	const a = await lote( 'manual', Array.from( { length: 70 }, ( x, i ) => 'T' + i ).join( '\n' ) );

	assert.strictEqual( a.$( '.ronda-list input' ).length, 70 );
} );

/* ---------------- B-03 e B-04 ---------------- */

test( 'B-03: com "Reverter agora" em curso, o botão principal não reverte também', async () => {
	const a = criar( { ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 4, newId: 7 },
		responder: ( p ) => ( p.rvendid ? pagina( 'Artigo', [ { revid: 7, user: 'Fulano', timestamp: '2026-01-02T00:00:00Z' },
			{ revid: 4, user: 'Beltrano', timestamp: '2026-01-01T00:00:00Z' } ] ) : undefined ) } );

	a.ronda.getModule( 'reverter' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	// Cliques nativos: um botão desativado não os recebe (o .trigger do jQuery dispara assim mesmo)
	a.$( '.ronda-refresh button' )[ 0 ].click();
	rodape( a )[ 0 ].click();
	await a.ate( () => /Enviar aviso/.test( rodape( a ).first().text() ) );
	assert.strictEqual( a.escritas( 'edit' ).length, 1 );
	assert.strictEqual( rodape( a ).first().prop( 'disabled' ), false, 'depois, volta a valer para o aviso' );
} );

function atalho() {
	const a = criar( { rights: [ 'edit', 'rollback' ], rondaConfig: { revert: { vandalWarn: false } },
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 4, newId: 7 },
		responder: ( p ) => ( p.prop === 'revisions' ? pagina( 'Artigo', [ { revid: 7, user: 'Fulano' }, { revid: 4, user: 'Beltrano' } ] )
			: p.list === 'users' ? { query: { users: [ { editcount: 1, rights: [] } ] } } : undefined ) } );

	a.$( 'body' ).append( a.$( '<div>' ).append( a.ronda.quick.links( 'Artigo', 'Fulano', null, 4 ) ) );
	a.tecla = ( repeat ) => a.window.document.body.dispatchEvent( new a.window.KeyboardEvent( 'keydown',
		{ code: 'Digit2', key: '2', altKey: true, shiftKey: true, repeat: repeat, bubbles: true, cancelable: true } ) );
	return a;
}

test( 'B-04: "reverter todas" repetido antes de a primeira gravar envia um pedido só', async () => {
	const a = atalho();

	// Na mesma volta do navegador: nenhum dos três ainda gravou
	a.tecla( false );
	a.tecla( false );
	a.tecla( false );
	await a.ate( () => a.escritas( 'rollback' ).length );
	await a.esperar( 150 );
	assert.strictEqual( a.escritas( 'rollback' ).length, 1 );
} );

test( 'B-04: a repetição de uma tecla mantida apertada não aciona nada', async () => {
	const a = atalho();

	a.tecla( true );
	await a.esperar( 300 );
	assert.strictEqual( a.escritas( 'rollback' ).length, 0 );
} );

/* ---------------- B-05 ---------------- */

test( 'B-05: histórico cortado: não afirma que só o criador editou', async () => {
	const revs = Array.from( { length: 3 }, () => ( { user: 'Criador', timestamp: '2026-01-01T00:00:00Z' } ) );
	const com = ( extra ) => criar( { responder: ( p ) => ( p.rvdir === 'newer' ? pagina( 'A', revs, extra ) : undefined ) } ).ronda.creatorInfo( 'A' );

	assert.strictEqual( ( await com( { continue: { rvcontinue: 'x' } } ) ).onlyCreator, false );
	assert.strictEqual( ( await com() ).onlyCreator, true );
} );

/* ---------------- B-06 ---------------- */

function impugnacao( falha ) {
	const texto = '{{ER|A4|2=[[Usuário:Proponente]]}}\ntexto';
	return criar( { config: { wgCategories: [ '!Páginas para eliminação rápida' ] },
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => ( p.prop === 'revisions' ? pagina( 'Teste', [ { revid: 2, user: 'Proponente', timestamp: '2026-01-02T00:00:00Z', slots: { main: { content: texto } } },
			{ revid: 1, user: 'Criador', timestamp: '2026-01-01T00:00:00Z', slots: { main: { content: 'texto' } } } ] ) : undefined ),
		onPost: ( p ) => ( falha && p.section === 'new' ? { error: { code: 'protectedpage' } } : undefined ) } );
}

test( 'B-06: Impugnar diz quais mensagens não foram enviadas', async () => {
	const a = impugnacao( true );

	a.ronda.getModule( 'impugnar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	a.$( '.ronda-dialog textarea' ).val( 'motivo' );
	a.$( '.ronda-dialog input[type=checkbox]' ).first().prop( 'checked', true );
	rodape( a ).first().trigger( 'click' );
	await a.ate( () => a.notificacoes.some( ( n ) => /não foram enviadas/.test( n ) ) );
	assert.match( a.notificacoes.join( ' ' ), /não foram enviadas: Proponente/ );
} );

/* ---------------- B-07 ---------------- */

test( 'B-07: ESR vencidas com uma subcategoria que falhou: a lista vem marcada como incompleta', async () => {
	const a = criar( { responder: ( p ) => ( p.list === 'categorymembers'
		? ( /\/2 de/.test( p.cmtitle ) ? a.$.Deferred().reject( 'http', {} ).promise() : { query: { categorymembers: [ { title: 'X', timestamp: '2026-01-01T00:00:00Z' } ] } } ) : undefined ) } );
	const cats = ( dias ) => dias.map( ( d ) => ( { title: 'Categoria:!Páginas para eliminação semirrápida/' + d + ' de janeiro de 2026' } ) );
	const parcial = await a.ronda.lists.expiredEsr( cats( [ 1, 2 ] ) );

	assert.strictEqual( parcial.length, 1 );
	assert.strictEqual( parcial.incomplete, true );
	assert.strictEqual( ( await a.ronda.lists.expiredEsr( cats( [ 1 ] ) ) ).incomplete, undefined );
} );

/* ---------------- B-08 ---------------- */

test( 'B-08: ao eliminar, um redirecionamento que deixou de ser é poupado', async () => {
	let leituras = 0;
	const a = criar( { rights: [ 'edit', 'delete' ], ctx: { type: 'view', ns: 0, page: 'Alvo', title: 'Alvo', exists: true },
		responder: ( p ) => {
			if ( p.titles === 'Alvo' ) {
				leituras++;
				return { query: { pages: [ { title: 'Alvo', ns: 0, pageid: 1, lastrevid: 5, revisions: [ { slots: { main: { content: 'x' } } } ],
					redirects: leituras === 1 ? [ { title: 'R1' }, { title: 'Virou artigo' } ] : [ { title: 'R1' } ] } ], backlinks: [], embeddedin: [] } };
			}
		} } );

	a.ronda.getModule( 'eliminar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog' ).length );
	a.$( '.ronda-dialog input[type=text]' ).last().val( 'motivo' );
	rodape( a ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'delete' ).length >= 2 );
	await a.esperar( 60 );
	assert.deepStrictEqual( a.escritas( 'delete' ).map( ( c ) => c.title ), [ 'Alvo', 'R1' ] );
} );

/* ---------------- B-09 ---------------- */

test( 'B-09: proteger em lote mantém as proteções que a janela não altera e a cascata', async () => {
	const a = criar( { rights: [ 'edit', 'protect' ], ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => ( p.meta === 'siteinfo' ? { query: { restrictions: { types: [ 'edit', 'move', 'upload' ], levels: [ '', 'autoconfirmed', 'sysop' ] } } }
			: p.generator === 'links' ? { query: { pages: [ { title: 'Ficheiro:X.png', ns: 6 } ] } }
				: p.inprop === 'protection' ? { query: { pages: [ { title: 'Ficheiro:X.png', ns: 6, protection: [
					{ type: 'edit', level: 'autoconfirmed', expiry: 'infinity', cascade: true },
					{ type: 'upload', level: 'sysop', expiry: '2027-01-01T00:00:00Z' },
					{ type: 'move', level: 'sysop', expiry: 'infinity', source: 'Outra' } ] } ] } } : undefined ) } );

	a.ronda.getModule( 'lote' ).open( a.ronda.ctx, { source: 'links', action: 'protect' } );
	await a.ate( () => a.$( '.ronda-dialog .ronda-list input' ).length === 1 );
	await a.esperar( 60 );
	a.$( '.ronda-dialog select.ronda-level' ).filter( ( i, el ) => a.$( el ).find( 'option[value=all]' ).length ).val( 'sysop' );
	a.$( '.ronda-dialog input[type=text]' ).last().val( 'motivo' );
	rodape( a ).first().trigger( 'click' );
	await a.ate( () => a.$( '.ronda-dialog' ).length === 2 );
	rodape( a ).filter( ( i, el ) => a.$( el ).text().trim() === 'Executar' ).last().trigger( 'click' );
	await a.ate( () => a.escritas( 'protect' ).length );
	const p = a.escritas( 'protect' )[ 0 ];

	assert.strictEqual( p.protections, 'edit=sysop|move=sysop|upload=sysop' );
	assert.strictEqual( p.expiry.split( '|' ).length, 3 );
	assert.strictEqual( p.expiry.split( '|' )[ 2 ], '2027-01-01T00:00:00Z' );
	assert.strictEqual( p.cascade, true );
} );

/* ---------------- B-10 ---------------- */

test( 'B-10: investigação e histórico por conta; a investigação tem prazo, e a antiga, sem dono, sai', async () => {
	const a = criar( { user: 'Maria' } );
	const loja = { 'ronda-historico': '[{"a":"edit","title":"Antiga","t":"2026-01-01T00:00:00Z"}]', 'ronda-investigacao': '["Fulano"]' };
	const prazos = {};

	Object.assign( a.window.mw.storage, {
		get: ( k ) => loja[ k ] || null,
		set: ( k, v, prazo ) => { loja[ k ] = v; prazos[ k ] = prazo; },
		remove: ( k ) => { delete loja[ k ]; }
	} );
	delete a.window.ronda;
	a.carregarDeNovo();
	const ronda = a.window.ronda;

	ronda.started = true; // sem barra, como em criar()
	assert.deepStrictEqual( Object.keys( loja ), [ 'ronda-historico:Maria' ], 'o histórico passa para a conta; a investigação antiga sai' );
	assert.strictEqual( ronda.history.list()[ 0 ].title, 'Antiga' );
	await ronda.api.postWithToken( 'csrf', { action: 'block', user: 'Fulano', reason: 'x' } );
	await a.esperar();
	assert.strictEqual( ronda.history.list().length, 2 );
	assert.strictEqual( prazos[ 'ronda-historico:Maria' ], undefined, 'o histórico não expira' );
	assert.strictEqual( ronda.investigation.KEY, 'ronda-investigacao:Maria' );
	assert.match( fs.readFileSync( path.join( SRC, 'Ronda-patrulha.js' ), 'utf8' ), /storage\.set\( BASKET_KEY, .*, BASKET_TTL_S \)/ );
} );

/* ---------------- B-11 ---------------- */

/** Roda o carregador com os arquivos dados; servidor( arquivo, semCache ) → texto */
async function carregar( servidor ) {
	const dom = new JSDOM( '<!doctype html><body></body>', { runScripts: 'outside-only', url: 'https://pt.wikipedia.org/wiki/X' } );
	const w = dom.window;
	const pedidos = [], avisos = [];
	// Temporizadores curtos pendentes (passos do jQuery Deferred): a espera no fim acaba
	// quando não há nenhum, e não depois de um tempo fixo, que falhava em máquina carregada
	const curtos = new Set();
	const st = w.setTimeout.bind( w ), ct = w.clearTimeout.bind( w );

	w.setTimeout = ( fn, ms, ...args ) => {
		const id = st( () => {
			curtos.delete( id );
			fn( ...args );
		}, ms );

		if ( !( ms > 100 ) ) {
			curtos.add( id );
		}
		return id;
	};
	w.clearTimeout = ( id ) => {
		curtos.delete( id );
		ct( id );
	};

	w.eval( fs.readFileSync( require.resolve( 'jquery/dist/jquery.js' ), 'utf8' ) );
	w.jQuery.globalEval = ( code ) => w.eval( code ); // o jsdom não executa <script> inserido
	w.console = { log() {}, warn() {}, error() {} };
	w.jQuery.ajax = ( o ) => {
		const f = decodeURIComponent( o.url ).replace( /\+/g, ' ' ).match( /Scripts\/(Ronda-\w+\.js)/ )[ 1 ];
		const semCache = !!( o.headers && o.headers[ 'Cache-Control' ] );

		pedidos.push( f + ( semCache ? '!' : '' ) );
		return w.jQuery.Deferred().resolve( servidor( f, semCache ) ).promise();
	};
	w.mw = { config: { get: () => '/w/index.php' }, loader: { load() {}, using: () => w.jQuery.Deferred().resolve().promise() }, notify: ( m ) => avisos.push( m ) };
	w.eval( fs.readFileSync( path.join( SRC, 'Ronda-loader.js' ), 'utf8' ) );
	await new Promise( ( ok ) => setTimeout( ok, 30 ) );
	for ( let quietos = 0, fim = Date.now() + 3000; quietos < 2 && Date.now() < fim; ) {
		quietos = curtos.size ? 0 : quietos + 1;
		await new Promise( ( ok ) => setTimeout( ok, 10 ) );
	}
	return { w: w, pedidos: pedidos, avisos: avisos };
}

const arquivo = ( f, admin ) => ( f === 'Ronda-core.js' ? '// @ronda-arquivos Ronda-admin.js=novo Ronda-patrulha.js=p1\nwindow.ronda = { version: "x" };'
	: f === 'Ronda-admin.js' ? '// @ronda-codigo ' + admin + '\nwindow.admin = "' + admin + '";'
		: f === 'Ronda-patrulha.js' ? '// @ronda-codigo p1\nwindow.p = 1;' : 'window.x = 1;' );

test( 'B-11: carregador: arquivo antigo no cache é baixado de novo, só ele e o núcleo', async () => {
	const r = await carregar( ( f, semCache ) => arquivo( f, semCache ? 'novo' : 'velho' ) );

	assert.deepStrictEqual( r.pedidos.filter( ( p ) => /!$/.test( p ) ).sort(), [ 'Ronda-admin.js!', 'Ronda-core.js!' ] );
	assert.strictEqual( r.w.admin, 'novo' );
	assert.strictEqual( r.avisos.length, 0 );
} );

test( 'B-11: carregador: publicação pela metade: carrega, avisa e registra para o diagnóstico', async () => {
	const r = await carregar( ( f ) => arquivo( f, 'velho' ) );

	assert.strictEqual( r.w.admin, 'velho' );
	assert.strictEqual( r.avisos.length, 1 );
	assert.deepStrictEqual( Array.from( r.w.rondaLoader.mixed ), [ 'Ronda-admin.js' ] );
} );

test( 'B-11: carregador: tudo igual, ou sem a lista de códigos, carrega sem pedir de novo', async () => {
	const r = await carregar( ( f ) => arquivo( f, 'novo' ) );
	const s = await carregar( ( f ) => arquivo( f, 'velho' ).replace( /^\/\/.*\n/, '' ) );

	[ r, s ].forEach( ( x ) => {
		assert.strictEqual( x.pedidos.length, 6 );
		assert.strictEqual( x.avisos.length, 0 );
		assert.ok( x.w.ronda );
	} );
} );

test( 'B-11: gerar-wiki: os códigos do núcleo são os dos arquivos gerados', () => {
	const out = fs.mkdtempSync( path.join( os.tmpdir(), 'ronda-wiki-' ) );

	execFileSync( process.execPath, [ path.join( __dirname, '..', 'ferramentas', 'gerar-wiki.js' ), out ], { stdio: 'pipe' } );
	const lista = /^\/\/ @ronda-arquivos (.+)$/m.exec( fs.readFileSync( path.join( out, 'Ronda-core.js' ), 'utf8' ) )[ 1 ].split( ' ' );

	assert.strictEqual( lista.length, 5 );
	lista.forEach( ( x ) => {
		const [ f, h ] = x.split( '=' );
		assert.ok( fs.readFileSync( path.join( out, f ), 'utf8' ).includes( '// @ronda-codigo ' + h + '\n' ), f );
	} );
	fs.rmSync( out, { recursive: true } );
} );
