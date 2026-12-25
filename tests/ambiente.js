/**
 * Ambiente de teste: jsdom + jQuery + jQuery UI + um "mw" simulado.
 * Carrega os arquivos de src/ como o carregador faria e registra toda escrita
 * (postWithToken, edit) em `calls`, sem nada sair para a rede.
 *
 *   const amb = criar( { rights: [ 'delete', … ], user: 'Eu', responder: ( params ) => dados } );
 *   amb.ronda, amb.$, amb.calls, amb.esperar()
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const { JSDOM, VirtualConsole } = require( 'jsdom' );

const SRC = process.env.RONDA_SRC || path.join( __dirname, '..', 'src' );
const ARQUIVOS = [ 'Ronda-mensagens.js', 'Ronda-core.js', 'Ronda-catalogo.js', 'Ronda-patrulha.js', 'Ronda-paginas.js', 'Ronda-admin.js' ];

/** Console do jsdom sem o aviso de location.reload() ("navigation not implemented"), que não é erro do Ronda */
function silencioso() {
	const vc = new VirtualConsole();

	vc.sendTo( console, { omitJSDOMErrors: true } );
	vc.on( 'jsdomError', ( e ) => {
		if ( !/navigation \(except hash changes\)/.test( e.message ) ) {
			console.error( e );
		}
	} );
	return vc;
}

function criar( opts ) {
	opts = opts || {};
	const dom = new JSDOM( '<!doctype html><html><body><div id="bodyContent"><div id="mw-content-text"></div></div></body></html>', {
		runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://pt.wikipedia.org/wiki/Teste',
		virtualConsole: silencioso()
	} );
	const w = dom.window;
	// Temporizadores curtos pendentes na janela (os passos do jQuery Deferred, as respostas
	// simuladas, os "depois de desenhar"): esperar() só volta quando não há nenhum, para não
	// depender da velocidade da máquina
	const curtos = new Set();
	const setTimeoutOriginal = w.setTimeout.bind( w );
	const clearTimeoutOriginal = w.clearTimeout.bind( w );

	w.setTimeout = function ( fn, ms ) {
		const args = Array.prototype.slice.call( arguments, 2 );
		const curto = !( ms > 100 );
		const id = setTimeoutOriginal( function () {
			curtos.delete( id );
			return typeof fn === 'function' ? fn.apply( this, args ) : undefined;
		}, ms );

		if ( curto ) {
			curtos.add( id );
		}
		return id;
	};
	w.clearTimeout = function ( id ) {
		curtos.delete( id );
		return clearTimeoutOriginal( id );
	};
	const calls = [];
	const consultas = [];
	const notificacoes = [];
	const notificacoesEl = [];
	const confirmacoes = [];
	const user = opts.user || 'Eu';
	const rights = opts.rights || [ 'edit', 'createpage', 'move', 'patrol' ];
	const config = Object.assign( {
		wgFormattedNamespaces: { '-1': 'Especial', 0: '', 1: 'Discussão', 2: 'Usuário(a)', 3: 'Usuário(a) Discussão',
			4: 'Wikipédia', 5: 'Wikipédia Discussão', 6: 'Ficheiro', 10: 'Predefinição', 14: 'Categoria' },
		wgUserName: user, wgContentLanguage: 'pt', wgDBname: 'ptwiki', wgServerName: 'pt.wikipedia.org', wgNamespaceNumber: 0, wgPageName: 'Teste',
		wgTitle: 'Teste', wgAction: 'view', wgCanonicalSpecialPageName: false, wgIsProbablyEditable: true,
		wgArticleId: 1, wgCurRevisionId: 10, wgRevisionId: 10, wgMainPageTitle: 'Página principal',
		wgUserGroups: [ '*', 'user' ]
	}, opts.config || {} );

	w.eval( fs.readFileSync( require.resolve( 'jquery/dist/jquery.js' ), 'utf8' ) );
	w.eval( fs.readFileSync( require.resolve( 'jquery-ui/dist/jquery-ui.js' ), 'utf8' ) );
	const $ = w.jQuery;
	const D = ( v ) => $.Deferred().resolve( v ).promise();
	const R = ( code, data ) => $.Deferred().reject( code, data || { error: { code: code } } ).promise();

	function responder( params ) {
		const r = opts.responder ? opts.responder( params ) : undefined;

		if ( r !== undefined ) {
			return r;
		}
		if ( params.meta === 'allmessages' || params.meta === 'siteinfo' ) {
			return { query: { allmessages: [], restrictions: { types: [ 'edit', 'move', 'create' ], levels: [ '', 'autoconfirmed', 'sysop' ] } } };
		}
		return { query: { pages: [ { title: params.titles, missing: true } ] } };
	}

	// Guarda os parâmetros padrão (new mw.Api( { parameters } )), para os testes conferirem
	function Api( o ) {
		this.parametros = ( o && o.parameters ) || {};
	}
	Api.prototype.get = function ( params ) {
		consultas.push( params );
		const r = responder( params );

		// Como o mw.Api de verdade: resolve com ( dados, jqXHR ), o que faz $.when entregar arrays
		return r && typeof r.then === 'function' ? r : $.Deferred().resolve( r, {} ).promise();
	};
	Api.prototype.postWithToken = function ( type, params ) {
		calls.push( Object.assign( { _token: type }, params ) );
		const r = opts.onPost ? opts.onPost( params ) : undefined;

		if ( r && r.error ) {
			return R( r.error.code, r );
		}
		return D( r || { [ params.action ]: { result: 'Success' } } );
	};
	Api.prototype.post = Api.prototype.postWithToken;
	Api.prototype.edit = function ( title, transform ) {
		const self = this;
		const data = responder( { action: 'query', titles: title, prop: 'revisions', rvprop: 'content', rvslots: 'main' } );
		const p = ( data.query.pages || [] )[ 0 ] || {};
		const content = p.revisions ? p.revisions[ 0 ].slots.main.content : '';

		return $.when( transform( { content: content, timestamp: '2026-01-01T00:00:00Z' } ) ).then( ( params ) =>
			self.postWithToken( 'csrf', Object.assign( { action: 'edit', title: title }, params ) ) );
	};
	// Como o mw.Api de verdade: seção nova pelo postWithToken (com os embrulhos do Ronda)
	Api.prototype.newSection = function ( title, header, message, extra ) {
		return this.postWithToken( 'csrf', Object.assign( { action: 'edit', section: 'new', title: title, summary: header, text: message }, extra ) );
	};
	Api.prototype.loadMessagesIfMissing = () => D();
	Api.prototype.getErrorMessage = () => $( '<span>' ).text( 'erro' );
	Api.prototype.saveOption = () => D();

	// Pedidos externos (métricas, LiftWing): nada sai para a rede
	const externos = [];
	$.ajax = function ( o ) {
		externos.push( o.url );
		const r = opts.ajax ? opts.ajax( o ) : undefined;

		return r !== undefined ? D( r ) : $.Deferred().reject( { status: 0 } ).promise();
	};

	const storage = {};
	const sessao = {};
	const opcoes = Object.assign( {}, opts.options || {} );
	w.mw = {
		config: { get: ( k ) => ( k === undefined ? config : config[ k ] ), set: ( k, v ) => { config[ k ] = v; } },
		Api: Api,
		util: {
			getUrl: ( t, p ) => '/wiki/' + encodeURIComponent( String( t || '' ).replace( / /g, '_' ) ) + ( p ? '?' + $.param( p ) : '' ),
			getParamValue: () => null,
			isIPAddress: ( s ) => /^\d+\.\d+\.\d+\.\d+(\/\d+)?$/.test( s ) || /:/.test( s ),
			isIPv4Address: ( s ) => /^\d+\.\d+\.\d+\.\d+$/.test( s ),
			isIPv6Address: ( s ) => /:/.test( s ),
			escapeRegExp: ( s ) => s.replace( /[\\^$.*+?()[\]{}|]/g, '\\$&' ),
			escapeIdForLink: ( s ) => s,
			addPortletLink: () => null,
			wikiScript: () => '/w/index.php'
		},
		user: {
			getName: () => user,
			isAnon: () => false,
			getRights: () => D( rights ),
			options: { get: ( k ) => ( k in opcoes ? opcoes[ k ] : null ), set: ( k, v ) => { opcoes[ k ] = v; } },
			tokens: { get: () => 'x' }
		},
		storage: { get: ( k ) => storage[ k ] || null, set: ( k, v ) => { storage[ k ] = v; }, remove: ( k ) => { delete storage[ k ]; }, getObject: () => null, setObject: () => {},
			session: {
				getObject: ( k ) => ( sessao[ k ] ? JSON.parse( sessao[ k ] ) : null ),
				setObject: ( k, v ) => { sessao[ k ] = JSON.stringify( v ); },
				remove: ( k ) => { delete sessao[ k ]; }
			} },
		hook: () => ( { add: () => {}, fire: () => {} } ),
		notify: ( m ) => { notificacoes.push( typeof m === 'string' ? m : $( m ).text() ); notificacoesEl.push( m ); return D(); },
		message: ( k ) => ( { exists: () => false, text: () => k, plain: () => k, parse: () => k } ),
		// opts.loader troca partes do mw.loader (ex.: getState e using, para simular o gadget)
		loader: Object.assign( { using: () => D(), load: () => {}, getState: () => 'ready', getScript: () => D() },
			typeof opts.loader === 'function' ? opts.loader( $ ) : opts.loader || {} ),
		libs: {}
	};
	w.confirm = ( m ) => { confirmacoes.push( m ); return opts.confirmar !== undefined ? opts.confirmar : true; };
	w.rondaConfig = Object.assign( { dryRun: false }, opts.rondaConfig || {} );

	// opts.arquivos: outra ordem (no gadget, os assistentes chegam em qualquer ordem)
	( opts.arquivos || ARQUIVOS ).forEach( ( f ) => w.eval( fs.readFileSync( path.join( SRC, f ), 'utf8' ) ) );

	const ronda = w.ronda;
	// Sem barra: o teste monta o contexto e abre os módulos diretamente
	ronda.started = true;
	ronda.ctx = Object.assign( ronda.buildContext( rights ), opts.ctx || {} );

	return {
		window: w,
		$: $,
		ronda: ronda,
		calls: calls,
		notificacoes: notificacoes,
		notificacoesEl: notificacoesEl,
		confirmacoes: confirmacoes,
		/** Carrega os arquivos do Ronda de novo (carga dupla) */
		carregarDeNovo: () => ARQUIVOS.forEach( ( f ) => w.eval( fs.readFileSync( path.join( SRC, f ), 'utf8' ) ) ),
		externos: externos,
		opcoes: opcoes,
		consultas: consultas,
		/** Espera as promessas pendentes (jQuery 3 resolve de forma assíncrona) */
		/**
		 * Espera ms (30 por padrão) e, depois, até não haver temporizador curto pendente na
		 * janela (no máximo 3 s): numa máquina ocupada, os passos assíncronos atrasam, e um
		 * tempo fixo voltava antes deles. Para uma condição específica, prefira ate().
		 */
		esperar: async ( ms ) => {
			await new Promise( ( ok ) => setTimeout( ok, ms || 30 ) );
			const fim = Date.now() + 3000;
			let quietos = 0;

			while ( quietos < 2 && Date.now() < fim ) {
				quietos = curtos.size ? 0 : quietos + 1;
				await new Promise( ( ok ) => setTimeout( ok, 10 ) );
			}
		},
		/**
		 * Espera até a condição valer: para testes que dependem de vários passos assíncronos.
		 * Prefira esta a esperar( ms ): um tempo fixo falha com a máquina ocupada.
		 * Se o prazo acabar sem a condição valer, falha aqui, com a condição na mensagem
		 * (antes voltava calada, e o erro aparecia depois, numa asserção sem relação clara).
		 */
		ate: async ( cond, prazo ) => {
			const fim = Date.now() + ( prazo || 3000 );
			while ( !cond() && Date.now() < fim ) {
				await new Promise( ( ok ) => setTimeout( ok, 20 ) );
			}
			if ( !cond() ) {
				throw new Error( 'a.ate: a condição não valeu em ' + ( prazo || 3000 ) + ' ms: ' + String( cond ).replace( /\s+/g, ' ' ).slice( 0, 200 ) );
			}
		},
		escritas: ( acao ) => calls.filter( ( c ) => !acao || c.action === acao )
	};
}

module.exports = { criar };
