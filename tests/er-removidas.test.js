/** Fila "ER removidas": páginas que saíram da categoria de ER sem ser eliminadas */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const CAT = 'Categoria:!Páginas para eliminação rápida';
const agora = Date.now();
const iso = ( h ) => new Date( agora - h * 36e5 ).toISOString();

// Mudanças da categoria, mais recentes primeiro
const RC = [
	{ comment: '[[:Alfa]] removida da categoria', user: 'Novato', timestamp: iso( 2 ), revid: 101 },
	{ comment: '[[:Beta]] removida da categoria', user: 'Admin', timestamp: iso( 3 ), revid: 102 },
	{ comment: '[[:Gama]] removida da categoria', user: 'Sysop', timestamp: iso( 4 ), revid: 103 }, // eliminada
	{ comment: '[[:Delta]] adicionada à categoria', user: 'Patrulha', timestamp: iso( 5 ), revid: 104 }, // marcada de novo
	{ comment: '[[:Delta]] removida da categoria', user: 'Novato', timestamp: iso( 6 ), revid: 105 },
	{ comment: '[[:Alfa]] adicionada à categoria', user: 'Patrulha', timestamp: iso( 9 ), revid: 99 },
	{ comment: '[[:Épsilon]] removida da categoria', user: '203.0.113.5', anon: true, timestamp: iso( 7 ), revid: 106 }
];

function amb() {
	return criar( {
		rondaConfig: { newAccounts: { days: 30, edits: 100 } },
		responder: ( p ) => {
			if ( p.list === 'categorymembers' ) {
				return { query: { categorymembers: [] } };
			}
			if ( p.rctype === 'categorize' ) {
				return { query: { recentchanges: RC } };
			}
			if ( p.prop === 'info|categories' ) {
				return { query: { pages: [
					{ title: 'Alfa', categories: [] }, { title: 'Beta' }, { title: 'Gama', missing: true },
					{ title: 'Delta', categories: [ { title: CAT } ] }, { title: 'Épsilon' } ] } };
			}
			if ( p.revids ) {
				return { query: { pages: [
					{ title: 'Alfa', revisions: [ { revid: 101, comment: 'não é promoção' } ] },
					{ title: 'Predefinição:Caixa', revisions: [ { revid: 102, comment: 'arrumando a caixa' } ] },
					{ title: 'Épsilon', revisions: [ { revid: 106, comment: '' } ] } ] } };
			}
			if ( p.list === 'users' ) {
				return { query: { users: [
					{ name: 'Novato', registration: iso( 48 ), editcount: 3 },
					{ name: 'Admin', registration: '2010-01-01T00:00:00Z', editcount: 40000 } ] } };
			}
			if ( p.rvdir === 'newer' ) {
				return { query: { pages: [ { title: p.titles, revisions: [ { user: p.titles === 'Alfa' ? 'Novato' : 'Outro' } ] } ] } };
			}
		}
	} );
}

test( 'categorizedPage e latestByPage: a última mudança de cada página', () => {
	const { ronda } = amb();

	assert.strictEqual( ronda.lists.categorizedPage( '[[:Foo_bar]] removida da categoria' ), 'Foo bar' );
	assert.strictEqual( ronda.lists.categorizedPage( 'sem ligação' ), null );
	assert.deepStrictEqual( [ ...ronda.lists.latestByPage( RC ).map( ( x ) => x.title + ':' + x.revid ) ],
		[ 'Alfa:101', 'Beta:102', 'Gama:103', 'Delta:104', 'Épsilon:106' ] );
} );

test( 'removedSpeedy: só as que estão fora da categoria e existem; quem tirou, quando, resumo e sinais', async () => {
	const a = amb();
	const r = await a.ronda.lists.removedSpeedy( RC );

	assert.deepStrictEqual( [ ...r.map( ( x ) => x.title ) ], [ 'Alfa', 'Beta', 'Épsilon' ], 'sem a eliminada e sem a marcada de novo' );
	const [ alfa, beta, eps ] = r;

	assert.strictEqual( alfa.user, 'Novato' );
	assert.strictEqual( alfa.summary, 'não é promoção' );
	assert.deepStrictEqual( [ ...alfa.flags.map( ( f ) => f.id ) ], [ 'criador', 'nova' ] );
	assert.strictEqual( beta.via, 'Predefinição:Caixa', 'removida por edição em outra página' );
	assert.strictEqual( beta.flags.length, 0, 'conta antiga, não é a autora' );
	assert.deepStrictEqual( [ ...eps.flags.map( ( f ) => f.id ) ], [ 'ip' ] );
	assert.strictEqual( eps.summary, '' );
} );

test( 'Fila de ER: duas colunas, marcadas e marcações removidas, com a borda pela gravidade', async () => {
	const a = amb();

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'listar' ).open( a.ronda.ctx );
	assert.strictEqual( a.$( '[data-fila="ERR"]' ).length, 0, 'não é uma fila separada' );
	a.$( '[data-fila="ER"]' ).trigger( 'click' );
	await a.ate( () => a.$( '.ronda-er-removida' ).length === 3 );
	assert.deepStrictEqual( [ ...a.$( '.ronda-fila-col-titulo' ).map( ( i, el ) => a.$( el ).text() ).get() ],
		[ 'Páginas marcadas para eliminação rápida', 'Marcações removidas' ] );
	const $alfa = a.$( '.ronda-er-removida' ).first();

	assert.ok( $alfa.hasClass( 'ronda-er-removida-perigo' ), 'autor e conta nova: dois sinais' );
	assert.strictEqual( $alfa.find( '.ronda-er-removida-titulo' ).text(), 'Alfa' );
	assert.match( $alfa.children().eq( 0 ).text(), /^Alfa · Resumo: não é promoção$/ );
	assert.match( $alfa.children().eq( 1 ).text(), /^Novato \(autor, conta nova, 3 edições\) · há 2 h · diff$/ );
	assert.match( $alfa.find( 'a' ).filter( ( i, el ) => a.$( el ).text() === 'diff' ).attr( 'href' ), /Diff.*101/ );
	const $beta = a.$( '.ronda-er-removida' ).eq( 1 );
	assert.ok( $beta.hasClass( 'ronda-er-removida-normal' ) );
	assert.match( $beta.text(), /pela edição em Predefinição:Caixa/ );
	const $eps = a.$( '.ronda-er-removida' ).eq( 2 );
	assert.ok( $eps.hasClass( 'ronda-er-removida-aviso' ) );
	assert.match( $eps.text(), /Resumo: sem resumo.*\(IP\)/ );
} );
