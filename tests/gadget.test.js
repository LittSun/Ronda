/**
 * Ronda como gadget: os assistentes em gadgets ocultos, carregados à parte (ordem
 * qualquer, um com erro não impede os demais), a configuração do common.js aplicada
 * depois dele, e o "Atualizar o Ronda" só pelo carregador.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const acorn = require( 'acorn' );
const { criar } = require( './ambiente' );

const NUCLEO = [ 'Ronda-mensagens.js', 'Ronda-core.js' ];
const AJUDANTES = [ 'ext.gadget.Ronda-catalogo', 'ext.gadget.Ronda-patrulha', 'ext.gadget.Ronda-paginas', 'ext.gadget.Ronda-admin' ];

/** mw.loader de um gadget: o núcleo roda dentro de ext.gadget.Ronda-core; using controlável */
function loaderGadget( estadoUser, usar ) {
	return ( $ ) => ( {
		getState: ( n ) => ( n === 'ext.gadget.Ronda-core' ? 'executing' : n === 'user' ? estadoUser : 'ready' ),
		using: ( n ) => usar( n, $ )
	} );
}

test( 'Gadget: a barra fica na ordem do carregador, chegue cada assistente na ordem que chegar', () => {
	const normal = criar().ronda;
	const fora = criar( { arquivos: NUCLEO.concat( [ 'Ronda-catalogo.js', 'Ronda-admin.js', 'Ronda-paginas.js', 'Ronda-patrulha.js' ] ) } ).ronda;
	const ids = ( r ) => Array.from( r.modules, ( m ) => m.id );

	assert.notDeepStrictEqual( ids( fora ), ids( normal ), 'sem ordenar, a ordem muda' );
	fora.sortModulesByFile();
	assert.deepStrictEqual( ids( fora ), ids( normal ) );
	assert.ok( Array.from( normal.modules ).every( ( m ) => normal.FILES.includes( m.file ) ), 'todo módulo sabe de que arquivo veio' );
} );

test( 'Gadget: cada assistente carrega só com o núcleo e o catálogo (pode ser um gadget à parte)', () => {
	for ( const f of [ 'Ronda-patrulha.js', 'Ronda-paginas.js', 'Ronda-admin.js' ] ) {
		const r = criar( { arquivos: NUCLEO.concat( [ 'Ronda-catalogo.js', f ] ) } ).ronda;

		assert.ok( r.modules.length > 0, f );
		assert.ok( Array.from( r.modules ).every( ( m ) => m.file === f || m.file === 'Ronda-core.js' ), f );
	}
	assert.ok( criar( { arquivos: NUCLEO.concat( [ 'Ronda-admin.js' ] ) } ).ronda.modules.length > 0, 'a administração nem precisa do catálogo' );
} );

test( 'Gadget: o núcleo sabe que veio do gadget e não dá a partida sozinho', () => {
	assert.strictEqual( criar().ronda.source, 'outro' );
	assert.strictEqual( criar( { loader: loaderGadget( 'ready', ( n, $ ) => $.Deferred().resolve() ) } ).ronda.source, 'gadget' );
} );

test( 'Gadget: um assistente com erro não impede os outros; a configuração do common.js vale (dryRun), e só depois a barra', async () => {
	let user, pedidos = [];
	const a = criar( { loader: loaderGadget( 'loading', ( n, $ ) => {
		pedidos.push( n );
		if ( n === 'user' ) {
			user = $.Deferred();
			return user.promise();
		}
		return n === 'ext.gadget.Ronda-admin' ? $.Deferred().reject( new Error( 'erro de sintaxe' ) ).promise() : $.Deferred().resolve().promise();
	} ) } );
	let partidas = 0;

	a.window.console.error = () => {};
	a.ronda.start = () => partidas++;
	a.ronda.bootGadget( AJUDANTES );
	await a.ate( () => pedidos.includes( 'user' ) );
	assert.deepStrictEqual( pedidos.slice( 0, 4 ), AJUDANTES, 'pede os assistentes todos de uma vez' );
	assert.strictEqual( partidas, 0, 'espera o common.js' );

	// O common.js roda depois do gadget e liga a simulação
	a.window.rondaConfig = { dryRun: true };
	assert.strictEqual( a.ronda.config.dryRun, false );
	user.resolve();
	await a.ate( () => partidas === 1 );
	assert.strictEqual( a.ronda.config.dryRun, true, 'a simulação do common.js vale' );
	assert.deepStrictEqual( Object.keys( a.ronda.gadgetFailed ), [ 'ext.gadget.Ronda-admin' ] );

	// Segunda chamada não faz nada
	a.ronda.bootGadget( AJUDANTES );
	await a.esperar();
	assert.strictEqual( partidas, 1 );
} );

test( 'Gadget: sem common.js a caminho, não força a carga dele (páginas sem scripts de usuário)', async () => {
	const pedidos = [];
	const a = criar( { loader: loaderGadget( 'registered', ( n, $ ) => {
		pedidos.push( n );
		return $.Deferred().resolve().promise();
	} ) } );
	let partidas = 0;

	a.ronda.start = () => partidas++;
	a.ronda.bootGadget( AJUDANTES );
	await a.ate( () => partidas === 1 );
	assert.ok( !pedidos.includes( 'user' ) );
} );

test( 'Gadget: bootGadget não faz nada fora do gadget (carga dupla com o script de usuário)', async () => {
	const pedidos = [];
	const a = criar( { loader: { using: ( n ) => {
		pedidos.push( n );
	} } } );

	a.ronda.bootGadget( AJUDANTES );
	await a.esperar();
	assert.deepStrictEqual( pedidos, [] );
} );

test( 'Gadget: sem "Atualizar o Ronda"; a versão publicada vem de MediaWiki:Gadget-Ronda-core.js', async () => {
	const a = criar( { loader: loaderGadget( 'ready', ( n, $ ) => $.Deferred().resolve().promise() ) } );
	const s = criar();

	assert.strictEqual( a.ronda.canRefresh(), false );
	assert.strictEqual( s.ronda.canRefresh(), true );
	assert.ok( !a.ronda.palette.commands().some( ( c ) => c.id === 'atualizar' ) );
	assert.ok( s.ronda.palette.commands().some( ( c ) => c.id === 'atualizar' ) );
	a.ronda.publishedVersion();
	await a.ate( () => a.consultas.some( ( q ) => q.titles === 'MediaWiki:Gadget-Ronda-core.js' ) );
} );

test( 'Gadget: o código é ES5 (o ResourceLoader pode recusar sintaxe mais nova num gadget)', () => {
	const dir = path.join( __dirname, '..', 'src' );

	for ( const f of fs.readdirSync( dir ).filter( ( n ) => n.endsWith( '.js' ) ) ) {
		assert.doesNotThrow( () => acorn.parse( fs.readFileSync( path.join( dir, f ), 'utf8' ), { ecmaVersion: 5 } ), f );
	}
} );

test( 'Gadget: complemento de outro script fica depois dos módulos do Ronda, qualquer que seja o último assistente carregado', () => {
	const a = criar( { arquivos: NUCLEO.concat( [ 'Ronda-catalogo.js', 'Ronda-admin.js', 'Ronda-paginas.js', 'Ronda-patrulha.js' ] ) } );

	a.ronda.addons.add( { id: 'meu-botao', label: 'Meu botão', open: () => {} } );
	a.ronda.sortModulesByFile();
	const ids = Array.from( a.ronda.modules, ( m ) => m.id );

	assert.strictEqual( ids[ ids.length - 1 ], 'meu-botao' );
	assert.strictEqual( a.ronda.getModule( 'meu-botao' ).file, 'complemento' );
} );

test( 'Gadget: a partida é MediaWiki:Gadget-Ronda.js (gadget visível "Ronda")', () => {
	const fs = require( 'fs' ), os = require( 'os' ), path = require( 'path' );
	const out = fs.mkdtempSync( path.join( os.tmpdir(), 'ronda-gadget-' ) );

	require( 'child_process' ).execFileSync( process.execPath, [ path.join( __dirname, '..', 'ferramentas', 'gerar-wiki.js' ), out ], { stdio: 'pipe' } );
	const def = fs.readFileSync( path.join( out, 'gadget', 'Gadgets-definition.txt' ), 'utf8' );

	// A partida escolhe entre o núcleo do gadget e o canal de testes: não depende do núcleo
	assert.match( def, /^\* Ronda\[dependencies=mediawiki\.user\]\|Ronda\.js$/m );
	// Sem opções obsoletas (o filtro de edições acusa ResourceLoader, requiresES6, targets e top)
	assert.doesNotMatch( def, /[[|](ResourceLoader|requiresES6|targets|top)\b/ );
	assert.ok( fs.existsSync( path.join( out, 'gadget', 'Gadget-Ronda.js' ) ) );
	assert.ok( !fs.existsSync( path.join( out, 'gadget', 'Gadget-Ronda-gadget.js' ) ) );
	assert.ok( !fs.existsSync( path.join( out, 'Ronda.js' ) ), 'a partida do gadget não vira página de usuário' );
	fs.rmSync( out, { recursive: true } );
} );

test( 'Gadget: a descrição usa {{Descrição do gadget}}, com a documentação e a discussão', () => {
	const fs = require( 'fs' ), os = require( 'os' ), path = require( 'path' );
	const out = fs.mkdtempSync( path.join( os.tmpdir(), 'ronda-gadget-' ) );

	require( 'child_process' ).execFileSync( process.execPath, [ path.join( __dirname, '..', 'ferramentas', 'gerar-wiki.js' ), out ], { stdio: 'pipe' } );
	const desc = fs.readFileSync( path.join( out, 'gadget', 'Gadget-Ronda.txt' ), 'utf8' );

	assert.match( desc, /^\{\{Descrição do gadget\n\|nome {6}= Ronda\n/ );
	assert.match( desc, /^\|doc {7}= Wikipédia:Scripts\/Ronda$/m );
	assert.match( desc, /^\|discussão = Wikipédia Discussão:Scripts\/Ronda$/m );
	assert.match( desc, /\n\}\}\n$/ );
	fs.rmSync( out, { recursive: true } );
} );

/** Roda a partida do gadget (src/Ronda.js) num ambiente mínimo; devolve o que ela pediu */
function partida( o ) {
	const vm = require( 'node:vm' );
	const pedidos = [], scripts = [], erros = [];
	const D = ( ok ) => ( { then: ( a, b ) => ( ok ? a && a() : b && b( new Error( 'falhou' ) ) ) } );
	const janela = {
		ronda: o.ronda,
		rondaLoaderStarted: o.carregadorIniciado,
		console: { error: ( ...x ) => erros.push( x.join( ' ' ) ) },
		mw: {
			user: { options: { get: ( k ) => ( k === 'userjs-ronda-canal' ? o.canal || null : null ) } },
			loader: {
				using: ( n ) => {
					pedidos.push( n );
					janela.ronda = janela.ronda || { bootGadget: ( h ) => pedidos.push( 'boot:' + h.length ) };
					return D( true );
				},
				getScript: ( u ) => {
					scripts.push( u );
					return D( !o.betaFalha );
				}
			}
		}
	};
	janela.window = janela;
	vm.runInNewContext( fs.readFileSync( path.join( __dirname, '..', 'src', 'Ronda.js' ), 'utf8' ), janela );
	return { pedidos, scripts, erros, janela };
}

test( 'Partida do gadget: sem a opção, carrega o núcleo do gadget e os assistentes', () => {
	const p = partida( {} );

	assert.deepStrictEqual( p.pedidos, [ 'ext.gadget.Ronda-core', 'boot:4' ] );
	assert.deepStrictEqual( p.scripts, [] );
	assert.ok( !p.janela.rondaGadgetBeta );
} );

test( 'Partida do gadget: com "Usar a versão de teste", carrega o canal de testes e não o núcleo do gadget', () => {
	const p = partida( { canal: 'beta' } );

	assert.deepStrictEqual( p.pedidos, [], 'nada do gadget' );
	assert.strictEqual( p.scripts.length, 1 );
	assert.match( p.scripts[ 0 ], /^\/\/pt\.wikipedia\.org\/w\/index\.php\?title=Usu%C3%A1rio:Little_Sunshine\/Scripts\/Ronda-loader\.js&action=raw&ctype=text\/javascript$/ );
	assert.strictEqual( p.janela.rondaGadgetBeta, true );
} );

test( 'Partida do gadget: se o canal de testes não baixar, volta para a versão do gadget', () => {
	const p = partida( { canal: 'beta', betaFalha: true } );

	assert.deepStrictEqual( p.pedidos, [ 'ext.gadget.Ronda-core', 'boot:4' ] );
	assert.strictEqual( p.janela.rondaGadgetBeta, false );
	assert.match( p.erros[ 0 ], /versão de teste não carregou/ );
} );

test( 'Partida do gadget: com o script de usuário já rodando, não carrega nada', () => {
	for ( const o of [ { ronda: { version: 'x' } }, { carregadorIniciado: true }, { carregadorIniciado: true, canal: 'beta' } ] ) {
		const p = partida( o );

		assert.deepStrictEqual( p.pedidos.concat( p.scripts ), [], JSON.stringify( o ) );
	}
} );

test( 'Preferências: "Usar a versão de teste" só para quem usa o gadget; salva a opção à parte e recarrega', async () => {
	const s = criar();
	s.ronda.openPreferences();
	await s.ate( () => s.$( '.ronda-dialog fieldset' ).length > 0 );
	assert.ok( !/Usar a versão de teste/.test( s.$( '.ronda-dialog' ).text() ), 'pelo script de usuário, não aparece' );

	const a = criar( { loader: loaderGadget( 'ready', ( n, $ ) => $.Deferred().resolve().promise() ) } );
	a.ronda.openPreferences();
	await a.ate( () => a.$( '.ronda-dialog fieldset' ).length > 0 );
	const $cb = a.$( '.ronda-dialog input[type=checkbox]' ).filter( ( i, el ) => /Usar a versão de teste/.test( a.$( el ).parent().text() ) );
	assert.strictEqual( $cb.length, 1 );
	assert.strictEqual( $cb.prop( 'checked' ), false );

	$cb.prop( 'checked', true ).trigger( 'change' );
	a.$( '.ui-dialog-buttonpane button' ).filter( ( i, b ) => /^Salvar/.test( a.$( b ).text() ) ).first().trigger( 'click' );
	await a.ate( () => a.calls.some( ( c ) => c.optionname === 'userjs-ronda-canal' ) );
	const c = a.calls.find( ( x ) => x.optionname === 'userjs-ronda-canal' );
	assert.strictEqual( c.optionvalue, 'beta' );
	assert.ok( a.calls.some( ( x ) => x.optionname === 'userjs-ronda' ), 'as demais preferências também' );
} );
