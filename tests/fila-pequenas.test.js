/** Filas › Páginas novas pequenas: tamanho máximo configurável */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const nova = ( rcid, tamanho ) => ( { rcid: rcid, revid: rcid, title: 'Nova ' + rcid, user: 'Autor', oldlen: 0, newlen: tamanho } );

/** prop=info das páginas consultadas: tamanho atual por título (sem entrada = continua com o tamanho da criação) */
function info( p, atual ) {
	return { query: { pages: p.titles.split( '|' ).map( ( title ) => Object.assign( { title: title, length: 300 }, atual[ title ] || {} ) ) } };
}

async function abrirFila( a, rotulo ) {
	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'listar' ).open( a.ronda.ctx );
	a.$( '#ronda-toolbar a[role=button]' ).filter( ( i, el ) => a.$( el ).text() === rotulo ).trigger( 'click' );
	// Espera a fila sair do "Carregando…": ela faz consultas encadeadas (recentchanges, depois
	// info|pageprops em lotes), e um tempo fixo às vezes não bastava (resultado vazio no CI)
	await a.ate( () => !/Carregando…/.test( a.$( '#ronda-toolbar' ).text() ) );
	await a.esperar();
	return Array.from( a.$( '#ronda-toolbar .ronda-feed li' ).map( ( i, el ) => a.$( el ).text() ).get() );
}

/** Campo das preferências pelo começo do rótulo (a seção Filas pode ter os campos de várias filas) */
function campo( a, rotulo ) {
	return a.$( '.ronda-dialog .ronda-row' ).filter( ( i, el ) => a.$( el ).children( 'label' ).text().startsWith( rotulo ) ).find( 'input' );
}

test( 'smallNewPages: só as com menos bytes que o limite', () => {
	const { ronda } = criar();

	assert.deepStrictEqual( Array.from( ronda.lists.smallNewPages( [ nova( 1, 300 ), nova( 2, 1000 ), nova( 3, 999 ), nova( 4, 5000 ) ], 1000 ), ( x ) => x.rcid ), [ 1, 3 ] );
} );

test( 'Fila: páginas novas sem redirecionamentos; com o direito de patrulhar, só as não patrulhadas', async () => {
	const a = criar( {
		rights: [ 'edit', 'patrol' ],
		responder: ( p ) => p.list === 'recentchanges' && p.rctype === 'new' ? { query: { recentchanges: [ nova( 1, 300 ), nova( 2, 4000 ) ] } }
			: p.prop === 'info|pageprops' ? info( p, {} ) : undefined
	} );
	const linhas = await abrirFila( a, 'Páginas novas pequenas' );
	const rc = a.consultas.find( ( p ) => p.rctype === 'new' );

	assert.strictEqual( rc.rcshow, '!redirect|!patrolled' );
	assert.strictEqual( rc.rclimit, 500 );
	assert.deepStrictEqual( linhas, [ 'Nova 1 (+300) · Autor' ] );
	assert.match( decodeURIComponent( a.$( '#ronda-toolbar .ronda-feed a' ).first().attr( 'href' ) ), /rcid=1/ );
} );

test( 'smallNewPages: com o estado atual, ficam de fora as ampliadas, os redirecionamentos, as desambiguações e as eliminadas', () => {
	const { ronda } = criar();
	const lista = [ nova( 1, 300 ), nova( 2, 10 ), nova( 3, 200 ), nova( 4, 50 ), nova( 5, 400 ), nova( 6, 999 ), nova( 7, 47 ) ];
	const atual = {
		'Nova 1': { length: 450 },        // cresceu, mas continua pequena
		'Nova 2': { length: 8000 },       // criada vazia por engano e depois ampliada
		'Nova 3': { length: 1000 },       // chegou ao limite
		'Nova 4': { length: 40, redirect: true },
		'Nova 5': { missing: true },      // eliminada
		'Nova 7': { length: 494, disambig: true } // criada como redirecionamento, hoje desambiguação
		// Nova 6: estado desconhecido, vale o tamanho da criação
	};
	const fila = ronda.lists.smallNewPages( lista, 1000, atual );

	assert.deepStrictEqual( Array.from( fila, ( x ) => x.rcid ), [ 1, 6 ] );
	assert.strictEqual( fila[ 0 ].curlen, 450 );
	assert.strictEqual( fila[ 1 ].curlen, undefined );
} );

test( 'Fila: consulta o tamanho atual só das criadas pequenas e mostra o tamanho de agora quando mudou', async () => {
	const a = criar( {
		rights: [ 'edit', 'patrol' ],
		responder: ( p ) => p.rctype === 'new' ? { query: { recentchanges: [ nova( 1, 300 ), nova( 2, 4000 ), nova( 3, 5 ), nova( 4, 120 ) ] } }
			: p.prop === 'info|pageprops' ? info( p, { 'Nova 1': { length: 700 }, 'Nova 3': { length: 6000 }, 'Nova 4': { length: 120 } } ) : undefined
	} );
	const linhas = await abrirFila( a, 'Páginas novas pequenas' );
	const consulta = a.consultas.find( ( p ) => p.prop === 'info|pageprops' );

	assert.strictEqual( consulta.titles, 'Nova 1|Nova 3|Nova 4', 'a criada com 4000 bytes nem é consultada' );
	assert.deepStrictEqual( linhas, [ 'Nova 1 (+300) · Autor · agora com 700 bytes', 'Nova 4 (+120) · Autor' ] );
} );

test( 'Fila: com muitas candidatas, consulta de 50 em 50 até juntar 10 que continuam pequenas', async () => {
	const lista = Array.from( { length: 120 }, ( x, i ) => nova( i + 1, 100 ) );
	const a = criar( {
		rights: [ 'edit', 'patrol' ],
		// Das 50 primeiras, só 4 continuam pequenas; das 50 seguintes, todas
		responder: ( p ) => p.rctype === 'new' ? { query: { recentchanges: lista } }
			: p.prop === 'info|pageprops' ? { query: { pages: p.titles.split( '|' ).map( ( title ) => {
				const n = Number( title.split( ' ' )[ 1 ] );

				return { title: title, length: n <= 50 && n % 10 !== 0 ? 5000 : 100 };
			} ) } } : undefined
	} );
	const linhas = await abrirFila( a, 'Páginas novas pequenas' );
	const consultas = a.consultas.filter( ( p ) => p.prop === 'info|pageprops' );

	assert.strictEqual( consultas.length, 2 );
	assert.strictEqual( consultas[ 0 ].titles.split( '|' ).length, 50 );
	assert.strictEqual( linhas.length, 10 );
	assert.deepStrictEqual( linhas.slice( 0, 5 ).map( ( l ) => l.split( ' (' )[ 0 ] ), [ 'Nova 10', 'Nova 20', 'Nova 30', 'Nova 40', 'Nova 50' ] );
} );

test( 'Fila: o tamanho vem das preferências; sem o direito de patrulhar, todas as páginas novas', async () => {
	const a = criar( {
		rights: [ 'edit' ],
		rondaConfig: { smallPages: { bytes: 5000 } },
		responder: ( p ) => p.rctype === 'new' ? { query: { recentchanges: [ nova( 1, 300 ), nova( 2, 4000 ) ] } } : undefined
	} );
	const linhas = await abrirFila( a, 'Páginas novas pequenas' );

	assert.strictEqual( a.consultas.find( ( p ) => p.rctype === 'new' ).rcshow, '!redirect' );
	assert.strictEqual( linhas.length, 2 );
	// Links das filas sem seguir redirecionamentos
	assert.strictEqual( a.$( '#ronda-toolbar .ronda-feed li > a:first-child' ).length, 2 );
	a.$( '#ronda-toolbar .ronda-feed li > a:first-child' ).each( ( n, el ) => {
		assert.match( a.$( el ).attr( 'href' ), /[?&]redirect=no(&|$)/ );
	} );
} );

test( 'Preferências: o tamanho das Páginas novas pequenas é salvo', async () => {
	const a = criar();

	a.ronda.openPreferences();
	const $n = campo( a, 'Páginas novas pequenas' );

	assert.strictEqual( $n.closest( 'fieldset' ).children( 'legend' ).text(), 'Filas' );

	assert.strictEqual( $n.val(), '1000' );
	$n.val( '1500' );
	a.$( '.ronda-dialog .ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'options' ).length > 0 );
	assert.strictEqual( JSON.parse( a.escritas( 'options' )[ 0 ].optionvalue ).smallPages.bytes, 1500 );
} );

test( 'Fila: desambiguações (pageprops.disambiguation) ficam de fora', async () => {
	const a = criar( {
		rights: [ 'edit', 'patrol' ],
		responder: ( p ) => p.rctype === 'new' ? { query: { recentchanges: [ nova( 1, 47 ), nova( 2, 300 ) ] } }
			: p.prop === 'info|pageprops' ? { query: { pages: [
				{ title: 'Nova 1', length: 494, pageprops: { disambiguation: '' } },
				{ title: 'Nova 2', length: 300 } ] } } : undefined
	} );
	const linhas = await abrirFila( a, 'Páginas novas pequenas' );
	const consulta = a.consultas.find( ( p ) => p.prop === 'info|pageprops' );

	assert.strictEqual( consulta.ppprop, 'disambiguation' );
	assert.deepStrictEqual( linhas, [ 'Nova 2 (+300) · Autor' ] );
} );
