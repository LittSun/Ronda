/** Paleta de comandos: atalho editável, busca, execução e respeito aos editores */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function tecla( a, alvo, opcoes ) {
	const e = new a.window.KeyboardEvent( 'keydown', Object.assign( { bubbles: true, cancelable: true }, opcoes ) );

	( alvo || a.window.document.body ).dispatchEvent( e );
	return e;
}

test( 'Atalho: Ctrl+K (ou Cmd+K) abre e fecha a paleta; dentro de campo de texto, não', () => {
	const a = criar( { ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true } } );

	const e = tecla( a, null, { key: 'k', ctrlKey: true } );
	assert.ok( e.defaultPrevented );
	assert.strictEqual( a.$( '.ronda-paleta-busca' ).length, 1 );
	tecla( a, a.$( '.ronda-paleta-busca' )[ 0 ], { key: 'k', ctrlKey: true } );
	assert.strictEqual( a.$( '.ronda-paleta-busca' ).length, 0, 'de novo fecha, mesmo com o foco na busca' );

	tecla( a, null, { key: 'k', metaKey: true } );
	assert.strictEqual( a.$( '.ronda-paleta-busca' ).length, 1, 'Cmd+K no Mac' );
	a.$( '.ronda-paleta .ui-dialog-content' ).dialog( 'close' );

	const $t = a.$( '<textarea></textarea>' ).appendTo( 'body' );
	const e2 = tecla( a, $t[ 0 ], { key: 'k', ctrlKey: true } );
	assert.ok( !e2.defaultPrevented, 'no editor, Ctrl+K continua sendo do editor' );
	assert.strictEqual( a.$( '.ronda-paleta-busca' ).length, 0 );
} );

test( 'Atalho editável nas preferências; vazio desliga', () => {
	const a = criar( { rondaConfig: { paletteKey: 'Ctrl+/' }, ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true } } );

	tecla( a, null, { key: 'k', ctrlKey: true } );
	assert.strictEqual( a.$( '.ronda-paleta-busca' ).length, 0 );
	tecla( a, null, { key: '/', ctrlKey: true } );
	assert.strictEqual( a.$( '.ronda-paleta-busca' ).length, 1 );

	const p = a.ronda.palette.parseKey( 'Ctrl+Shift+P' );
	assert.deepStrictEqual( [ p.ctrl, p.alt, p.shift, p.key ].join(), 'true,false,true,p' );
	assert.strictEqual( a.ronda.palette.parseKey( '' ), null );

	const b = criar( { rondaConfig: { paletteKey: '' }, ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true } } );
	tecla( b, null, { key: 'k', ctrlKey: true } );
	assert.strictEqual( b.$( '.ronda-paleta-busca' ).length, 0 );
} );

test( 'Busca: só o que vale nesta página; palavras sem acento; Enter executa', () => {
	const a = criar( { rights: [ 'edit', 'patrol' ], ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true } } );
	const nomes = a.ronda.palette.commands().map( ( c ) => c.label );

	assert.ok( nomes.includes( 'Informações' ) );
	assert.ok( nomes.includes( 'Preferências…' ) || nomes.some( ( n ) => /Preferências/.test( n ) ) );
	assert.ok( nomes.some( ( n ) => /^Filas › /.test( n ) ) );
	assert.ok( !nomes.includes( 'Reverter' ), 'Reverter só vale em diffs' );

	a.ronda.palette.open();
	const $busca = a.$( '.ronda-paleta-busca' );

	$busca.val( 'informacoes' ).trigger( 'input' );
	assert.strictEqual( a.$( '.ronda-paleta-lista li' ).first().find( '.ronda-paleta-rotulo' ).text(), 'Informações' );
	$busca.val( 'xyzzy' ).trigger( 'input' );
	assert.match( a.$( '.ronda-paleta-lista' ).text(), /Procurando páginas|Nada encontrado/ );

	let aberto = false;
	a.ronda.getModule( 'info' ).open = () => {
		aberto = true;
	};
	$busca.val( 'informa' ).trigger( 'input' );
	$busca.trigger( a.$.Event( 'keydown', { key: 'Enter' } ) );
	assert.ok( aberto );
	assert.strictEqual( a.$( '.ronda-paleta-busca' ).length, 0 );
} );

test( 'Paleta com páginas: Usuário:Nome, IP e número viram ações; títulos pela busca, com Informações sem sair da página', async () => {
	const a = criar( { rights: [ 'edit', 'block', 'delete', 'protect' ], ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => ( p.list === 'prefixsearch' ? { query: { prefixsearch: [ { title: 'Brasil', ns: 0 }, { title: 'Brasília', ns: 0 } ] } } : undefined ) } );
	const rotulos = ( l ) => l.map( ( c ) => c.label ).join( ' | ' );
	const p = a.ronda.palette;

	assert.strictEqual( rotulos( p.targetCommands( 'Usuário:Fulano' ) ),
		'Ir para Usuário(a):Fulano | Contribuições de Fulano | Informações de Fulano | Avisar Fulano | Bloquear Fulano' );
	assert.match( rotulos( p.targetCommands( '10.0.0.1' ) ), /Contribuições de 10\.0\.0\.1/ );
	assert.match( rotulos( p.targetCommands( 'usuário:little_Sunshine' ) ), /^Ir para Usuário\(a\):Little Sunshine \| Contribuições de Little Sunshine/,
		'nome como o MediaWiki grava: primeira maiúscula, espaços' );
	assert.strictEqual( rotulos( p.targetCommands( '12345' ) ), 'Ir para a revisão 12345 | Ir para o filtro de abusos 12345' );
	assert.strictEqual( p.targetCommands( 'Bra' ).length, 0, 'sem a busca, nada ainda' );

	let ok;
	p.searchPages( 'Bra' ).then( () => {
		ok = true;
	} );
	await a.ate( () => ok );
	assert.strictEqual( rotulos( p.targetCommands( 'Bra' ) ),
		'Ir para Brasil | Informações de Brasil | Eliminar Brasil | Proteger Brasil | Ir para Brasília | Informações de Brasília' );
	p.searchPages( 'Bra' );
	assert.strictEqual( a.consultas.filter( ( q ) => q.list === 'prefixsearch' ).length, 1, 'uma consulta por texto' );

	let ctxInfo;
	a.ronda.getModule( 'info' ).open = ( c ) => {
		ctxInfo = c;
	};
	p.targetCommands( 'Usuário:Fulano' ).find( ( c ) => /^Informações/.test( c.label ) ).run();
	assert.strictEqual( ctxInfo.targetUser, 'Fulano' );
	p.targetCommands( 'Bra' ).find( ( c ) => c.label === 'Informações de Brasil' ).run();
	assert.strictEqual( ctxInfo.page, 'Brasil' );
} );

test( 'Atualizar o Ronda: os mesmos endereços do carregador, sem cache, e guarda a versão de antes', async () => {
	const { criar } = require( './ambiente' );
	const a = criar();
	const pedidos = [];

	a.window.fetch = ( u, o ) => {
		pedidos.push( [ u, o.cache ] );
		return Promise.resolve( {} );
	};
	a.window.rondaLoader = { base: 'Usuário:Little Sunshine/Scripts/', files: [ 'Ronda-core.js', 'Ronda.css' ] };
	a.ronda.refresh();
	await a.ate( () => pedidos.length === 2 );
	assert.deepStrictEqual( pedidos.map( ( p ) => p[ 1 ] ), [ 'reload', 'reload' ] );
	assert.match( decodeURIComponent( pedidos[ 0 ][ 0 ] ), /title=Usuário:Little Sunshine\/Scripts\/Ronda-core\.js&action=raw&ctype=text\/javascript$/ );
	assert.match( decodeURIComponent( pedidos[ 1 ][ 0 ] ), /ctype=text\/css$/ );
	await a.ate( () => a.window.sessionStorage.getItem( 'ronda-atualizar-de' ) === a.ronda.version );
} );
