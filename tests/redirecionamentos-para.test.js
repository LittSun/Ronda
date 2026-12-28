/** #R › Criar redirecionamentos para esta página (o caminho inverso do Redirecionar) */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const CTX = { type: 'view', ns: 0, page: 'São Tomé de Meliapor', title: 'São Tomé de Meliapor', exists: true, isRedirect: false };

function abrir( opts ) {
	opts = opts || {};
	const a = criar( {
		rights: [ 'edit' ],
		ctx: Object.assign( {}, CTX, opts.ctx ),
		responder: opts.responder || ( () => undefined )
	} );

	if ( opts.modo ) {
		a.window.mw.storage.set( 'ronda-redirecionar-modo', opts.modo );
	}
	a.ronda.getModule( 'redirecionar' ).open( a.ronda.ctx );
	return a;
}

function botao( a, re ) {
	return a.$( '.ui-dialog-buttonpane button' ).filter( ( i, b ) => re.test( a.$( b ).text() ) );
}

test( 'Títulos: um por linha, sem vazios, repetidos nem a própria página', () => {
	const a = criar();
	const t = a.ronda.redirects.titles;

	assert.deepStrictEqual( Array.from( t( 'Sao Tome\n\n[[são Tomé]]\nSão_Tomé\n  São Tomé de Meliapor \nSao Tome', 'São Tomé de Meliapor' ) ),
		[ 'Sao Tome', 'São Tomé' ] );
	assert.strictEqual( t( Array.from( { length: 80 }, ( x, i ) => 'T' + i ).join( '\n' ), 'P' ).length, 50, 'até 50 por vez' );
	assert.strictEqual( a.ronda.redirects.withoutAccents( 'São Tomé' ), 'Sao Tome' );
	assert.strictEqual( a.ronda.redirects.withoutAccents( 'Lisboa' ), null );
} );

test( 'Diálogo: abre como antes (transformar esta página); o modo escolhido fica lembrado', async () => {
	let a = abrir();
	await a.ate( () => a.$( '.ronda-redir-aqui' ).length > 0 );

	assert.ok( a.$( '.ronda-redir-para' ).is( ':visible' ) || a.$( '.ronda-redir-para' ).css( 'display' ) !== 'none' );
	assert.strictEqual( a.$( '.ronda-redir-aqui' ).css( 'display' ), 'none' );
	assert.strictEqual( botao( a, /^Redirecionar$/ ).length, 1 );

	a.$( '.ronda-radios input[value=aqui]' ).prop( 'checked', true ).trigger( 'change' );
	assert.strictEqual( a.$( '.ronda-redir-para' ).css( 'display' ), 'none' );
	assert.strictEqual( botao( a, /Criar redirecionamentos/ ).length, 1 );
	assert.strictEqual( a.window.mw.storage.get( 'ronda-redirecionar-modo' ), 'aqui' );

	a = abrir( { modo: 'aqui' } );
	await a.ate( () => a.$( '.ronda-redir-aqui' ).length > 0 );
	assert.notStrictEqual( a.$( '.ronda-redir-aqui' ).css( 'display' ), 'none', 'abre no modo usado da última vez' );
	assert.match( a.$( '.ronda-redir-sugestao' ).text(), /Sao Tome de Meliapor/, 'sugere o título sem acentos' );
} );

test( 'Diálogo: num redirecionamento ou numa página que não existe, só o modo de sempre', async () => {
	for ( const ctx of [ { isRedirect: true }, { exists: false }, { ns: 14, page: 'Categoria:X', title: 'X' } ] ) {
		const a = abrir( { ctx, modo: 'aqui' } );
		await a.ate( () => a.$( '.ronda-redir-para' ).length > 0 );

		assert.strictEqual( a.$( '.ronda-redir-aqui' ).length, 0, JSON.stringify( ctx ) );
		assert.strictEqual( a.$( '.ronda-radios' ).length, 0 );
	}
} );

test( 'Criar: só os títulos livres; os que já existem ficam como estão', async () => {
	const a = abrir( {
		modo: 'aqui',
		responder: ( p ) => {
			if ( p.action === 'query' && p.prop === 'revisions' && /Sao Tome/.test( p.titles ) ) {
				return { query: {
					normalized: [ { from: 'são Tomé', to: 'São Tomé' } ],
					pages: [
						{ title: 'Sao Tome de Meliapor', missing: true },
						{ title: 'São Tomé', ns: 0, pageid: 1, revisions: [ { slots: { main: { content: '#REDIRECIONAMENTO [[São Tomé (desambiguação)]]' } } } ] },
						{ title: 'Meliapor', ns: 0, pageid: 2, revisions: [ { slots: { main: { content: '#REDIRECIONAMENTO [[São_Tomé de Meliapor]]' } } } ] },
						{ title: 'Mailapur', missing: true },
						{ title: 'A|B', invalid: true }
					]
				} };
			}
		}
	} );
	await a.ate( () => a.$( '.ronda-redir-aqui textarea' ).length > 0 );

	a.$( '.ronda-redir-aqui textarea' ).val( 'Sao Tome de Meliapor\nsão Tomé\nMeliapor\nMailapur' );
	a.$( '.ronda-redir-aqui .ronda-input' ).not( 'textarea' ).val( 'grafias alternativas' );
	botao( a, /Criar redirecionamentos/ ).trigger( 'click' );
	await a.ate( () => a.$( '.ronda-redir-aqui .ronda-log li' ).length >= 4 );
	await a.esperar();

	const edicoes = a.calls.filter( ( c ) => c.action === 'edit' );
	assert.deepStrictEqual( edicoes.map( ( c ) => c.title ), [ 'Sao Tome de Meliapor', 'Mailapur' ] );
	for ( const e of edicoes ) {
		assert.strictEqual( e.text, '#REDIRECIONAMENTO [[São Tomé de Meliapor]]' );
		assert.strictEqual( e.summary, 'Redirecionamento: para [[São Tomé de Meliapor]] — grafias alternativas' );
		assert.ok( e.createonly, 'nunca sobrescreve' );
	}
	const log = a.$( '.ronda-redir-aqui .ronda-log' ).text();
	assert.match( log, /São Tomé: já existe, como redirecionamento para "São Tomé \(desambiguação\)"/ );
	assert.match( log, /Meliapor: já redireciona para cá/ );
	assert.strictEqual( a.calls.filter( ( c ) => c.action === 'edit' && c.title === 'São Tomé de Meliapor' ).length, 0, 'a página atual não muda' );
} );

test( 'Criar: sem nada a criar, avisa e não edita', async () => {
	const a = abrir( {
		modo: 'aqui',
		responder: ( p ) => ( p.action === 'query' && p.prop === 'revisions'
			? { query: { pages: [ { title: 'Meliapor', ns: 0, pageid: 2, revisions: [ { slots: { main: { content: '#REDIRECIONAMENTO [[São Tomé de Meliapor]]' } } } ] } ] } }
			: undefined )
	} );
	await a.ate( () => a.$( '.ronda-redir-aqui textarea' ).length > 0 );

	a.$( '.ronda-redir-aqui textarea' ).val( 'Meliapor' );
	botao( a, /Criar redirecionamentos/ ).trigger( 'click' );
	await a.ate( () => a.$( '.ronda-redir-aqui .ronda-log li' ).length > 0 );
	await a.esperar();

	assert.strictEqual( a.calls.filter( ( c ) => c.action === 'edit' ).length, 0 );
	assert.ok( a.notificacoes.some( ( n ) => /Nenhum redirecionamento a criar/.test( n ) ) );
} );
