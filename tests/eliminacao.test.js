/** Propor eliminação (botão único), prévia das edições, Detectar VDA, recriação e títulos parecidos */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function ambiente( pagina ) {
	return criar( {
		rights: [ 'edit', 'move', 'patrol' ],
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => {
			if ( p.prop === 'info|revisions' && p.rvdir === 'newer' ) {
				return { query: { pages: [ { title: 'Teste', length: pagina.length, revisions: [ { timestamp: pagina.criada } ] } ] } };
			}
			if ( /revisions\|info/.test( p.prop || '' ) ) {
				return { query: { pages: [ { title: 'Teste', ns: 0, revisions: [ { slots: { main: { content: 'Texto.' } } } ] } ], embeddedin: [], backlinks: [] } };
			}
		}
	} );
}

test( 'Propor eliminação: um botão só na barra; o diálogo abre o formulário escolhido', async () => {
	const a = ambiente( { length: 300, criada: '2026-11-26T10:00:00Z' } );

	a.window.mw.util.$content = a.$( '#mw-content-text' );
	a.ronda.renderToolbar();
	const rotulos = a.$( '#ronda-toolbar .ronda-btn' ).map( ( i, el ) => a.$( el ).text() ).get();
	assert.ok( rotulos.includes( 'Propor eliminação' ) );
	assert.ok( !rotulos.includes( 'ER' ) && !rotulos.includes( 'ESR' ) && !rotulos.includes( 'Consenso' ) );

	a.ronda.getModule( 'eliminacao' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-elim-type' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();
	assert.strictEqual( $d.find( 'input:checked' ).length, 0, 'nada vem escolhido' );
	assert.doesNotMatch( $d.text(), /sugerida/i );
	assert.match( $d.find( '.ronda-elim-vda a[target]' ).attr( 'href' ), /copyvios\.toolforge\.org\/\?.*title=Teste/ );

	$d.find( 'input[value=semirrapida]' ).prop( 'checked', true );
	$d.parent().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => /semirrápida/i.test( a.$( '.ronda-dialog .ui-dialog-title' ).last().text() ) );
	assert.match( a.$( '.ronda-dialog .ui-dialog-title' ).last().text(), /semirrápida/i );
	assert.strictEqual( a.escritas().length, 0 );
} );

test( 'Prévia: a marcação de ER vira um diff, sem gravar nada', async () => {
	const a = ambiente( {} );
	const pedidos = [];

	a.ronda.api.post = ( p ) => {
		pedidos.push( p );
		return a.$.Deferred().resolve( { compare: { body: '<tr><td>+</td><td>{{ER|A1}}</td></tr>' } } ).promise();
	};
	a.ronda.getModule( 'rapida' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog select' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();
	const $regra = $d.find( 'select' ).first();

	$regra.val( $regra.find( 'option' ).eq( 1 ).val() ).trigger( 'change' );
	$d.parent().find( '.ui-dialog-buttonpane button' ).filter( ( i, el ) => a.$( el ).text() === 'Prévia' ).trigger( 'click' );
	await a.ate( () => a.$( '.ronda-preview-diff' ).length > 0 );

	assert.strictEqual( pedidos[ 0 ].action, 'compare' );
	assert.match( pedidos[ 0 ][ 'totext-main' ], /\{\{ER\|/ );
	assert.strictEqual( a.escritas().length, 0 );
} );

test( 'Títulos parecidos e recriação', () => {
	const a = ambiente( {} );
	const t = a.ronda.infoTools;

	assert.strictEqual( t.similarTitles( 'João da Silva', [ { title: 'João da Silva' }, { title: 'Joao da Silva (futebolista)' }, { title: 'Futebol' } ] ).join(), 'Joao da Silva (futebolista)' );
	const dados = ( eliminada, criada ) => ( {
		main: { query: { pages: [ { title: 'Teste', ns: 0 } ], logevents: eliminada ? [ { action: 'delete', timestamp: eliminada } ] : [] } },
		first: { query: { pages: [ { revisions: [ { timestamp: criada } ] } ] } }
	} );
	assert.ok( t.recreation( dados( '2025-01-01T00:00:00Z', '2026-11-20T00:00:00Z' ), 'Teste' ) );
	assert.strictEqual( t.recreation( dados( '2026-11-25T00:00:00Z', '2020-01-01T00:00:00Z' ), 'Teste' ), null, 'eliminação parcial depois da criação não conta' );
	assert.strictEqual( t.recreation( dados( null, '2026-11-20T00:00:00Z' ), 'Teste' ), null );

	// Alerta (!): só recriação ainda não patrulhada; sem acesso à patrulha, só a criada nos últimos 30 dias
	const recente = new Date( Date.now() - 2 * 86400000 ).toISOString();
	const comPatrulha = ( rcs ) => Object.assign( dados( '2020-01-01T00:00:00Z', '2021-06-23T00:00:00Z' ), { patrol: { query: { recentchanges: rcs } } } );
	assert.ok( t.recreationAlert( comPatrulha( [ { type: 'new' } ] ), 'Teste' ) );
	assert.strictEqual( t.recreationAlert( comPatrulha( [ { type: 'edit' } ] ), 'Teste' ), null, 'criação já patrulhada' );
	assert.ok( t.recreationAlert( dados( '2025-01-01T00:00:00Z', recente ), 'Teste' ) );
	assert.strictEqual( t.recreationAlert( dados( '2020-01-01T00:00:00Z', '2021-06-23T00:00:00Z' ), 'Teste' ), null, 'recriação antiga' );
} );

test( 'Verificar cópia: só com clique; primeiro só os links (sem a cota), a busca na web à parte; resultado e cache', async () => {
	const pedidos = [];
	const a = criar( {
		rights: [ 'edit' ],
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		ajax: ( o ) => {
			if ( /copyvios/.test( o.url ) ) {
				pedidos.push( o.data );
				return { status: 'ok', meta: { cached: !!o.data.use_engine, time: 3 },
					best: o.data.use_engine ? { url: 'https://exemplo.com/texto', confidence: 0.82, violation: 'suspected' } : { url: 'https://outro.org/a', confidence: 0.1, violation: 'none' },
					sources: [ { url: 'https://exemplo.com/texto', confidence: 0.82 }, { url: 'x', skipped: true } ] };
			}
		}
	} );
	const $w = a.ronda.copyvio.widget( a.ronda.ctx, () => {} );

	a.$( 'body' ).append( $w );
	assert.strictEqual( pedidos.length, 0, 'nada sem clique' );
	$w.find( 'a[role=button]' ).first().trigger( 'click' );
	await a.ate( () => /sem indício/.test( $w.text() ) );
	assert.strictEqual( pedidos[ 0 ].use_engine, 0 );
	assert.strictEqual( pedidos[ 0 ].action, 'search' );
	assert.match( $w.text(), /10% — sem indício de cópia/ );
	assert.match( $w.find( '.ronda-vda-out a' ).first().attr( 'href' ), /copyvios\.toolforge\.org\/\?.*use_engine=0/, 'o resultado abre a mesma consulta' );

	$w.find( 'a[role=button]' ).eq( 1 ).trigger( 'click' );
	await a.ate( () => /suspeita/.test( $w.text() ) );
	assert.strictEqual( pedidos[ 1 ].use_engine, 1 );
	assert.match( $w.text(), /82% — cópia suspeita — exemplo\.com\/texto/ );
	assert.match( $w.text(), /com busca na web: 1 fonte\(s\), resultado guardado pela ferramenta/ );
	assert.match( $w.text(), /via Earwig's Copyvio Detector, de The Earwig/ );
	assert.strictEqual( $w.find( '.ronda-vda-via a' ).attr( 'href' ), 'https://copyvios.toolforge.org/' );
	assert.match( $w.find( '.ronda-vda-out a' ).first().attr( 'href' ), /use_engine=1/ );

	// De novo na mesma sessão: vem da sessão, sem outro pedido
	a.ronda.copyvio.check( 'Teste', true );
	await a.esperar( 20 );
	assert.strictEqual( pedidos.length, 2 );
} );

test( 'Verificar cópia: erro da ferramenta aparece no lugar do resultado', async () => {
	const a = criar( { ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		ajax: ( o ) => ( /copyvios/.test( o.url ) ? { status: 'error', error: { code: 'x', info: 'página não encontrada' } } : undefined ) } );
	const $w = a.ronda.copyvio.widget( a.ronda.ctx );

	$w.find( 'a[role=button]' ).first().trigger( 'click' );
	await a.ate( () => /não foi possível/.test( $w.text() ) );
	assert.match( $w.text(), /não foi possível verificar: página não encontrada/ );
} );

test( 'Verificar cópia: sem nenhuma fonte comparada, não diz "0% — sem indício"; oferece a busca na web', async () => {
	const a = criar( { ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		ajax: ( o ) => ( /copyvios/.test( o.url ) ? { status: 'ok', meta: {}, best: { url: null, confidence: 0, violation: 'none' }, sources: [] } : undefined ) } );
	const $w = a.ronda.copyvio.widget( a.ronda.ctx );

	$w.find( 'a[role=button]' ).first().trigger( 'click' );
	await a.ate( () => /nenhuma fonte/.test( $w.text() ) );
	assert.doesNotMatch( $w.text(), /0% — sem indício/ );
	assert.match( $w.text(), /nenhuma fonte comparada: a ferramenta não conseguiu ler nenhum link externo da página — buscar na web/ );
} );

test( 'ER: aviso ao criador obrigatório nas regras comuns; opcional nas técnicas (marcado ou não); nenhum na G7', async () => {
	const a = ambiente( {} );

	a.ronda.getModule( 'rapida' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog select' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();
	const $regra = $d.find( 'select' ).first();
	const $aviso = $d.find( 'select' ).eq( 1 );
	const escolher = ( r ) => $regra.val( r ).trigger( 'change' );
	const nenhum = () => $aviso.find( 'option[value=""]' );

	escolher( 'A4' );
	assert.notStrictEqual( $aviso.closest( 'div' ).css( 'display' ), 'none', 'linha do aviso visível' );
	assert.strictEqual( $aviso.val(), 'er' );
	assert.strictEqual( nenhum().prop( 'disabled' ), true, 'obrigatório: sem "Não avisar"' );

	escolher( 'G4' );
	assert.strictEqual( $aviso.val(), '', 'G4: opcional, desmarcado' );
	assert.strictEqual( nenhum().prop( 'disabled' ), false );

	escolher( 'G1' );
	assert.strictEqual( $aviso.val(), '', 'G1: opcional, desmarcado' );

	escolher( 'G7' );
	assert.strictEqual( $aviso.closest( 'div' ).css( 'display' ), 'none', 'G7: sem aviso' );

	// As demais técnicas, pelo catálogo (dependem do domínio da página)
	const modo = ( r ) => ( a.ronda.catalog.speedy.find( ( x ) => x.rule === r ).warn || 'required' );
	assert.deepStrictEqual( [ 'C1', 'D1', 'D2', 'P1', 'R1' ].map( modo ), [ 'on', 'on', 'on', 'on', 'on' ] );
	assert.deepStrictEqual( [ 'R2', 'G1', 'G4', 'G7', 'U2' ].map( modo ), [ 'off', 'off', 'off', 'none', 'required' ] );
} );
