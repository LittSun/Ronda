/** ER com várias regras: {{ER-múltipla}} ao propor, ao ler (fila ER, Eliminar, Impugnar/Recusar) */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const copia = ( o ) => o && Object.assign( {}, o, { rules: Array.from( o.rules ), invalid: Array.from( o.invalid ) } );

test( 'código da regra: atalhos como a {{Er/código}}', () => {
	const { ronda } = criar();
	const c = ronda.speedy.code;

	assert.strictEqual( c( 'A4' ), 'A4' );
	assert.strictEqual( c( ' a4 ' ), 'A4' );
	assert.strictEqual( c( 'spam' ), 'G6' );
	assert.strictEqual( c( 'SPAM' ), 'G6' );
	assert.strictEqual( c( 'redir' ), 'R1' );
	assert.strictEqual( c( 'dpr' ), 'G1' );
	assert.strictEqual( c( '0' ), '0' );
	assert.strictEqual( c( '~~~~' ), '' );
	assert.strictEqual( c( 'Fulano 10h de 1 de dezembro' ), '' );
} );

test( 'leitura: {{ER}} e {{ER-múltipla}} (atalhos, repetidas, assinatura no lugar errado)', () => {
	const { ronda } = criar();
	const p = ( t ) => copia( ronda.speedy.parse( t ) );

	assert.deepStrictEqual( p( '{{ER|A4|2=[[U:X|X]] 10h|3=sem fontes}}\nTexto' ),
		{ multiple: false, rules: [ 'A4' ], invalid: [], obs: 'sem fontes', proposer: '[[U:X|X]] 10h' } );
	assert.deepStrictEqual( p( '{{ER-múltipla|G6|spam|a4|proponente=[[U:X|X]]|obs=duplica [[XY]]}}' ),
		{ multiple: true, rules: [ 'G6', 'A4' ], invalid: [], obs: 'duplica [[XY]]', proposer: '[[U:X|X]]' } );
	assert.deepStrictEqual( p( '{{er-múltipla|A6|A4|[[Usuário:X|X]] 10h}}' ).invalid, [ '[[Usuário:X|X]] 10h' ] );
	assert.strictEqual( p( '{{ER-múltipla|A3|A6|assinatura=Y|observações=Z}}' ).proposer, 'Y' );
	assert.strictEqual( p( '{{ER-múltipla|A3|A6|assinatura=Y|observações=Z}}' ).obs, 'Z' );
	assert.strictEqual( ronda.speedy.parse( 'Texto sem marcação' ), null );
	assert.ok( ronda.hasEliminationTag( '{{ER-múltipla|G6|A4|proponente=X}}' ) );
	assert.ok( ronda.hasEliminationTag( '{{er-múltipla|G6|A4}}' ) );
} );

test( 'aviso ao criador: vale a regra mais exigente', () => {
	const { ronda } = criar();
	const w = ronda.speedy.warnMode;

	assert.strictEqual( w( [ 'A4', 'G7' ] ), 'required' );
	assert.strictEqual( w( [ 'C1', 'R2' ] ), 'on' );
	assert.strictEqual( w( [ 'G1', 'G7' ] ), 'off' );
	assert.strictEqual( w( [ 'G7' ] ), 'none' );
	assert.strictEqual( w( 'G1, G7' ), 'off' );
	assert.strictEqual( w( 'spam' ), 'required' );
	assert.strictEqual( w( '' ), 'required' );
	// Fila ER: "sem aviso" só quando alguma das regras exige o aviso
	const L = ronda.lists;
	const textos = ( rule ) => Array.from( L.erSignalsFor( 'X', { warned: {} }, rule ), ( s ) => s.text );

	assert.deepStrictEqual( textos( 'G1, G7' ), [] );
	assert.ok( textos( 'G7, A4' ).length === 1 );
} );

test( 'marcação e resumo: assinatura e observação sempre nomeadas', () => {
	const { ronda } = criar();
	const P = ronda.proposal;

	assert.strictEqual( P.buildMultiple( [ 'G6', 'A4' ], '' ), '{{ER-múltipla|G6|A4|proponente=~~~~}}' );
	assert.strictEqual( P.buildMultiple( [ 'A3', 'A6' ], ' duplica [[XY|x]] | e mais ' ), '{{ER-múltipla|A3|A6|proponente=~~~~|obs=duplica [[XY|x]] {{!}} e mais}}' );
	assert.strictEqual( P.speedySummary( [ 'A4' ] ), 'Eliminação rápida: proposta pela regra [[WP:A4|A4]]' );
	assert.strictEqual( P.speedySummary( [ 'G6', 'A4', 'A3' ] ),
		'Eliminação rápida: proposta pelas regras [[WP:G6|G6]], [[WP:A4|A4]] e [[WP:A3|A3]]' );
} );

test( 'fila ER: a regra de cada página lê também a {{ER-múltipla}}', async () => {
	const a = criar( { responder: ( p ) => {
		if ( p.prop === 'revisions' && p.rvprop === 'content' ) {
			return { query: { pages: [
				{ title: 'A', revisions: [ { slots: { main: { content: '{{ER-múltipla|spam|A4|proponente=X}}' } } } ] },
				{ title: 'B', revisions: [ { slots: { main: { content: '{{ER|A3|2=X}}' } } } ] }
			] } };
		}
	} } );
	const lista = await new Promise( ( ok ) => a.$.when( a.ronda.lists.speedyRules( [ { title: 'A' }, { title: 'B' } ] ) ).then( ok ) );

	assert.deepStrictEqual( Array.from( lista, ( x ) => x.rule ), [ 'G6, A4', 'A3' ] );
} );

function ambiente( content ) {
	return criar( {
		rights: [ 'edit', 'move', 'patrol' ],
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => {
			if ( /revisions\|info/.test( p.prop || '' ) ) {
				return { query: { pages: [ { title: 'Teste', ns: 0, revisions: [ { slots: { main: { content: content || 'Texto.' } } } ] } ], embeddedin: [], backlinks: [] } };
			}
		}
	} );
}

test( 'diálogo: "+ Outra regra" gera {{ER-múltipla}}, sem repetir regra, e o aviso segue a mais exigente', async () => {
	const a = ambiente();
	const pedidos = [];

	a.ronda.api.post = ( p ) => {
		pedidos.push( p );
		return a.$.Deferred().resolve( { compare: { body: '<tr><td>+</td></tr>' } } ).promise();
	};
	a.ronda.getModule( 'rapida' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog select.ronda-er-regra' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();
	const $mais = $d.find( '.ronda-er-mais' );
	const regras = () => $d.find( 'select.ronda-er-regra' );
	const aviso = () => $d.find( 'select' ).not( '.ronda-er-regra' ).first();

	regras().first().val( 'G7' ).trigger( 'change' );
	assert.notStrictEqual( $mais.css( 'display' ), 'none' );
	$mais.trigger( 'click' );
	assert.strictEqual( regras().length, 2 );
	assert.ok( regras().last().find( 'option[value=G7]' ).prop( 'disabled' ), 'G7 já escolhida' );
	regras().last().val( 'A4' ).trigger( 'change' );
	assert.ok( aviso().find( 'option[value=""]' ).prop( 'disabled' ), 'A4 exige aviso, então "Não avisar" sai' );

	$d.parent().find( '.ui-dialog-buttonpane button' ).filter( ( i, el ) => a.$( el ).text() === 'Prévia' ).trigger( 'click' );
	await a.ate( () => pedidos.length > 0 );
	assert.match( pedidos[ 0 ][ 'totext-main' ], /^\{\{ER-múltipla\|G7\|A4\|proponente=~~~~\}\}\n/ );

	// Tirando a segunda, volta a {{ER}}
	$d.find( '.ronda-er-linha button' ).trigger( 'click' );
	assert.strictEqual( regras().length, 1 );
	$d.parent().find( '.ui-dialog-buttonpane button' ).filter( ( i, el ) => a.$( el ).text() === 'Prévia' ).trigger( 'click' );
	await a.ate( () => pedidos.length > 1 );
	assert.match( pedidos[ 1 ][ 'totext-main' ], /^\{\{ER\|G7\|2=~~~~\}\}\n/ );
	assert.strictEqual( a.escritas().length, 0 );
} );

test( 'Recusar/Impugnar: {{ER-múltipla}} conta como ER e mostra todas as regras', () => {
	const { ronda } = criar();
	const imp = ronda.impugn;
	const tags = imp.templates( 'x {{ER-múltipla|G6|A4|proponente=X}}\nTexto', 'er' );

	assert.strictEqual( tags.length, 1 );
	assert.strictEqual( imp.reasonOf( tags[ 0 ] ), 'G6, A4' );
	assert.strictEqual( imp.remove( '{{ER-múltipla|G6|A4|proponente=X}}\nTexto', 'er' ), 'Texto' );
} );

test( 'Eliminar: com {{ER-múltipla}}, o motivo traz todas as regras e a observação', async () => {
	const a = criar( { rights: [ 'edit', 'delete' ], ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => {
			if ( String( p.prop || '' ).includes( 'revisions' ) && p.titles === 'Teste' ) {
				return { query: { pages: [ { title: 'Teste', ns: 0, pageid: 5,
					revisions: [ { slots: { main: { content: '{{ER-múltipla|spam|A4|proponente=X|obs=nota}}\nTexto' } } } ] } ] } };
			}
		} } );

	a.ronda.getModule( 'eliminar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog input[type=text]' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();

	assert.match( $d.text(), /pelas regras G6, A4/ );
	assert.ok( $d.find( 'input[type=text]' ).get().some( ( el ) => el.value === '[[WP:ER|G6]], [[WP:ER|A4]] — nota' ) );
	assert.strictEqual( a.escritas().length, 0 );
} );

test( 'nome com "ER" maiúsculo; marcações antigas, com "r" minúsculo, continuam sendo lidas', () => {
	const { ronda } = criar();
	const antiga = '{{E' + 'r-múltipla|G6|A4|proponente=X}}';

	assert.strictEqual( ronda.speedy.MULTI, 'ER-múltipla' );
	assert.deepStrictEqual( Array.from( ronda.speedy.parse( antiga ).rules ), [ 'G6', 'A4' ] );
	assert.ok( ronda.hasEliminationTag( antiga ) );
	assert.strictEqual( ronda.impugn.templates( antiga, 'er' ).length, 1 );
} );

test( 'aviso ao criador: {{Aviso-ER}} com uma regra e com várias (1ª no 2, obs no 3, demais do 4 em diante)', () => {
	const { ronda } = criar();
	const w = ronda.speedy.warnParams;

	assert.strictEqual( w( [ 'A4' ], '' ), '|A4' );
	assert.strictEqual( w( [ 'A4' ], 'sem fontes' ), '|A4|3=sem fontes' );
	assert.strictEqual( w( [ 'G6', 'A4' ], '' ), '|2=G6|4=A4' );
	assert.strictEqual( w( [ 'G6', 'A4', 'A3' ], 'duplica' ), '|2=G6|4=A4|5=A3|3=duplica' );
} );
