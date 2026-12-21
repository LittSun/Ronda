/**
 * Contrato dos módulos (auditoria de infraestrutura): um módulo com getter de rótulo ou
 * dica quebrado, ou com isAvailable que lança, não derruba a barra, a paleta nem o
 * diagnóstico. Mesma classe do erro da 0.18.4 (dica do Próxima no último item), que só
 * estava protegida no editor da barra.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const ARTIGO = { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true };

function comModuloQuebrado( onde ) {
	const a = criar( { rights: [ 'edit', 'move', 'patrol' ], ctx: ARTIGO } );
	const erros = [];

	a.window.console.error = ( ...m ) => erros.push( m.map( String ).join( ' ' ) );
	a.window.mw.util.$content = a.$( '#mw-content-text' );
	a.ronda.registerModule( {
		id: 'quebrado',
		get label() {
			if ( onde === 'label' ) {
				throw new TypeError( 'rótulo quebrado' );
			}
			return 'Quebrado';
		},
		get title() {
			if ( onde === 'title' ) {
				throw new TypeError( 'dica quebrada' );
			}
			return 'Dica';
		},
		isAvailable: () => {
			if ( onde === 'isAvailable' ) {
				throw new TypeError( 'disponibilidade quebrada' );
			}
			return true;
		},
		open: () => {}
	} );
	return { a, erros };
}

for ( const onde of [ 'label', 'title' ] ) {
	test( 'Barra: getter "' + onde + '" com erro não derruba a barra; o erro vai ao console com o id do módulo', () => {
		const { a, erros } = comModuloQuebrado( onde );

		a.ronda.renderToolbar();
		const rotulos = Array.from( a.$( '#ronda-toolbar .ronda-btn' ).map( ( i, el ) => a.$( el ).text() ).get() );

		assert.ok( rotulos.length > 1, 'os outros botões continuam na barra' );
		assert.ok( rotulos.some( ( r ) => /Informações/.test( r ) ) );
		assert.ok( erros.some( ( e ) => /módulo "quebrado"/.test( e ) && new RegExp( onde ).test( e ) ), 'o console diz qual módulo e qual campo' );
	} );

	test( 'Paleta: getter "' + onde + '" com erro não derruba a lista de comandos', () => {
		const { a, erros } = comModuloQuebrado( onde );
		const nomes = a.ronda.palette.commands().map( ( c ) => c.label );

		assert.ok( nomes.some( ( n ) => /Informações/.test( n ) ) );
		assert.ok( erros.some( ( e ) => /módulo "quebrado"/.test( e ) ) );
	} );
}

test( 'Contrato: moduleProp e moduleAvailable leem com segurança e identificam o módulo no erro', () => {
	const { a, erros } = comModuloQuebrado( 'isAvailable' );
	const m = a.ronda.getModule( 'quebrado' );

	assert.strictEqual( a.ronda.moduleAvailable( m, a.ronda.ctx ), false );
	assert.ok( erros.some( ( e ) => /módulo "quebrado"/.test( e ) && /isAvailable/.test( e ) ) );
	assert.strictEqual( a.ronda.moduleProp( m, 'label' ), 'Quebrado' );
	assert.strictEqual( a.ronda.moduleProp( { id: 'x' }, 'title' ), '' );
	assert.strictEqual( a.ronda.moduleProp( { id: 'x', get label() {
		throw new Error( 'x' );
	} }, 'label' ), 'x', 'sem rótulo legível, fica o id' );
} );

test( 'Diagnóstico: isAvailable com erro conta como indisponível, sem derrubar o painel', () => {
	const { a } = comModuloQuebrado( 'isAvailable' );

	a.ronda.renderToolbar();
	assert.ok( a.$( '#ronda-toolbar .ronda-btn' ).length > 0 );
	assert.strictEqual( a.$( '#ronda-toolbar .ronda-btn-quebrado' ).length, 0 );
} );

test( 'Categorias pela API (wgCategories null): a falha da consulta fica registrada no console', async () => {
	let $;
	const a = criar( { config: { wgCategories: null, wgPageName: 'Teste', wgArticleId: 5 },
		responder: ( p ) => ( p.prop === 'categories' ? $.Deferred().reject( 'http' ).promise() : undefined ) } );
	const avisos = [];

	$ = a.$;
	a.window.console.warn = ( ...m ) => avisos.push( m.map( String ).join( ' ' ) );
	const achou = await new Promise( ( ok ) => a.ronda.loadPageCategories().then( ok ) );
	assert.strictEqual( achou, false );
	assert.deepStrictEqual( Array.from( a.ronda.pageCategories() ), [] );
	assert.ok( avisos.some( ( w ) => /categorias da página/.test( w ) ) );
} );

test( 'Ambiente de teste: a.ate falha com a condição na mensagem quando o prazo acaba', async () => {
	const a = criar();

	await assert.rejects( a.ate( () => false, 60 ), /a\.ate: a condição não valeu em 60 ms/ );
	await a.ate( () => true, 60 );
} );

test( 'ronda.me: o nome de quem usa vem de wgUserName, e o código não lê mais wgUserName direto', () => {
	const fs = require( 'node:fs' );
	const path = require( 'node:path' );
	const a = criar( { user: 'Alguém' } );

	assert.strictEqual( a.ronda.me, 'Alguém' );
	for ( const f of fs.readdirSync( path.join( __dirname, '../src' ) ).filter( ( n ) => n.endsWith( '.js' ) ) ) {
		const leituras = fs.readFileSync( path.join( __dirname, '../src', f ), 'utf8' ).split( '\n' )
			.filter( ( l ) => /mw\.config\.get\(\s*'wgUserName'\s*\)/.test( l ) && !/^\s*(\/\/|\*)/.test( l ) && !/^\s*me:/.test( l ) );
		assert.deepStrictEqual( leituras, [], f + ': use ronda.me' );
	}
} );
