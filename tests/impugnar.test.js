/** Impugnar ER/ESR (WP:ESR-IMP) */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const ESR = '{{ESR2|Biografia sem fontes que comprovem a notoriedade|{{subst:CURRENTDAY}}}}\n';
const ER = '<noinclude>{{ER|A4|sem importância}}</noinclude>\n';
const artigo = { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true };

function rev( id, user, content ) {
	return { revid: id, user: user, timestamp: '2026-12-01T10:0' + ( id % 10 ) + ':00Z', slots: { main: { content: content } } };
}

/** Histórico: mais nova primeiro. Por padrão, Fulano marcou a ESR na revisão 11 */
function montar( o ) {
	o = o || {};
	const texto = ( o.marca || ESR ) + 'Texto do artigo.';
	const revs = o.revs || [ rev( 11, 'Fulano', texto ), rev( 10, 'Criador', 'Texto do artigo.' ) ];

	return criar( { user: o.user, ctx: artigo,
		config: { wgCategories: o.cats || [ 'Biografias', '!Páginas para eliminação semirrápida/1 de dezembro' ] },
		responder: ( p ) => {
			if ( p.prop === 'revisions' && p.titles === 'Teste' ) {
				return { query: { pages: [ { title: 'Teste', revisions: p.rvlimit ? revs : [ { slots: { main: { content: revs[ 0 ].slots.main.content } } } ] } ] } };
			}
		} } );
}

function dialogo( a ) {
	return a.$( '.ui-dialog' ).last();
}

test( 'Botão: "Impugnar ESR" ou "Impugnar ER" conforme a categoria; sem marcação, não aparece', () => {
	let a = montar();
	const m = a.ronda.getModule( 'impugnar' );

	assert.ok( m.isAvailable( artigo ) );
	assert.strictEqual( m.label, 'Impugnar ESR' );

	a = montar( { marca: ER, cats: [ '!Páginas para eliminação rápida' ] } );
	assert.strictEqual( a.ronda.getModule( 'impugnar' ).label, 'Impugnar ER' );

	a = montar( { cats: [ 'Biografias' ] } );
	assert.ok( !a.ronda.getModule( 'impugnar' ).isAvailable( artigo ) );
	assert.ok( !a.ronda.getModule( 'impugnar' ).isAvailable( Object.assign( {}, artigo, { page: 'Outra' } ) ), 'só a página atual' );
} );

test( 'Remoção: só a marcação, com parâmetros aninhados e <noinclude> vazio', () => {
	const a = montar();
	const r = a.ronda.impugn.remove;

	assert.strictEqual( r( ESR + 'Texto.', 'esr' ), 'Texto.' );
	assert.strictEqual( r( '{{Info|x={{ESR-bio}}}}\n' + ESR + 'Texto.', 'esr' ), '{{Info|x=}}\nTexto.' );
	assert.strictEqual( r( ER + '{{ERRO}} Texto.', 'er' ), '{{ERRO}} Texto.' );
	assert.strictEqual( r( '{{ESR|a}}Texto.', 'er' ), '{{ESR|a}}Texto.', 'ESR não sai na impugnação de ER' );
	assert.deepStrictEqual( Array.from( a.ronda.impugn.templates( ER, 'er' )[ 0 ].params ), [ 'A4', 'sem importância' ] );
} );

test( 'Impugnar: justificativa obrigatória no resumo; avisa quem propôs (marcado); discussão só se marcada', async () => {
	const a = montar();

	a.ronda.getModule( 'impugnar' ).open( artigo );
	await a.ate( () => dialogo( a ).length );
	const $d = dialogo( a );

	assert.match( $d.text(), /Marcada por Fulano/ );
	assert.match( $d.text(), /Biografia sem fontes/ );
	assert.match( $d.text(), /considerar fortemente a eliminação por consenso/, 'sem melhorias: lembra o consenso' );
	const $cbs = $d.find( 'input[type=checkbox]' );
	assert.strictEqual( $cbs.eq( 0 ).prop( 'checked' ), false, 'avisar: desmarcado' );
	assert.strictEqual( $cbs.eq( 1 ).prop( 'checked' ), false, 'discussão: desmarcado' );

	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.esperar();
	assert.strictEqual( a.escritas( 'edit' ).length, 0, 'sem justificativa, não impugna' );

	$cbs.eq( 0 ).prop( 'checked', true );
	$d.find( 'textarea' ).val( 'Notoriedade por WP:CDN-BIO, com fontes acrescentadas' );
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length >= 2 );
	const [ ed, aviso ] = a.escritas( 'edit' );
	assert.strictEqual( ed.title, 'Teste' );
	assert.strictEqual( ed.text, 'Texto do artigo.' );
	assert.match( ed.summary, /^Impugnação de ESR: Notoriedade por WP:CDN-BIO/ );
	assert.strictEqual( aviso.title, 'Usuário(a) Discussão:Fulano' );
	assert.match( aviso.text, /A proposta de eliminação semirrápida de \[\[Teste\]\] foi impugnada: Notoriedade/ );
	assert.ok( !a.escritas( 'edit' ).some( ( e ) => e.title === 'Discussão:Teste' ) );
} );

test( 'Impugnar com discussão e sem aviso; quem editou desde a marcação não vê o lembrete', async () => {
	const texto = ESR + 'Texto melhorado.';
	const a = montar( { revs: [ rev( 12, 'Eu', texto ), rev( 11, 'Fulano', ESR + 'Texto do artigo.' ), rev( 10, 'Criador', 'Texto do artigo.' ) ] } );

	a.ronda.getModule( 'impugnar' ).open( artigo );
	await a.ate( () => dialogo( a ).length );
	const $d = dialogo( a );

	assert.doesNotMatch( $d.text(), /considerar fortemente/ );
	$d.find( 'input[type=checkbox]' ).eq( 0 ).prop( 'checked', false );
	$d.find( 'input[type=checkbox]' ).eq( 1 ).prop( 'checked', true );
	$d.find( 'textarea' ).val( 'Fontes acrescentadas' );
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length >= 2 );
	const talk = a.escritas( 'edit' ).find( ( e ) => e.title === 'Discussão:Teste' );
	assert.ok( talk, 'tópico na discussão' );
	assert.match( talk.text, /^Fontes acrescentadas ~~~~/ );
	assert.ok( !a.escritas( 'edit' ).some( ( e ) => /Usuário/.test( e.title ) ), 'sem aviso' );
} );

test( 'Quem propôs: "Retirar", motivo opcional, sem aviso nem discussão', async () => {
	const a = montar( { user: 'Fulano' } );

	a.ronda.getModule( 'impugnar' ).open( artigo );
	await a.ate( () => dialogo( a ).length );
	const $d = dialogo( a );

	assert.match( $d.find( '.ui-dialog-title' ).text(), /Retirar a sua proposta de ESR/ );
	assert.strictEqual( $d.find( 'input[type=checkbox]' ).length, 0 );
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' ).length, 1 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].summary.indexOf( 'Proposta de ESR retirada por quem a fez' ), 0 );
} );

test( 'Marcação vinda de predefinição incluída: avisa e não abre', async () => {
	const a = montar( { marca: '{{Alguma}}\n' } );

	a.ronda.getModule( 'impugnar' ).open( artigo );
	await a.esperar( 60 );
	assert.strictEqual( dialogo( a ).length, 0 );
	assert.ok( a.notificacoes.some( ( n ) => /não está no texto/.test( n ) ) );
} );

test( 'Impugnar ER: sem a orientação da ESR (WP:ESR-IMP, consenso); ligação para as regras de ER', async () => {
	const a = montar( { marca: ER, cats: [ '!Páginas para eliminação rápida' ] } );

	a.ronda.getModule( 'impugnar' ).open( artigo );
	await a.ate( () => dialogo( a ).length );
	const $d = dialogo( a );

	assert.doesNotMatch( $d.text(), /considerar fortemente|ESR-IMP|notoriedade/ );
	assert.match( $d.text(), /regras de eliminação rápida/ );
	assert.match( $d.text(), /ER — A4/ );
	assert.strictEqual( $d.find( 'input[type=checkbox]' ).eq( 0 ).prop( 'checked' ), false );
} );

test( 'Endossantes: quem mudou o texto da marcação depois dela; opção de avisá-los (desmarcada)', async () => {
	const a = montar( { revs: [
		rev( 13, 'Outro', '{{ESR2|Sem fontes. Concordo. ~~~~|1}}\nTexto do artigo. Mais texto.' ),
		rev( 12, 'Apoiador', '{{ESR2|Sem fontes. Concordo. ~~~~|1}}\nTexto do artigo.' ),
		rev( 11, 'Fulano', '{{ESR2|Sem fontes.|1}}\nTexto do artigo.' ),
		rev( 10, 'Criador', 'Texto do artigo.' ) ] } );

	a.ronda.getModule( 'impugnar' ).open( artigo );
	await a.ate( () => dialogo( a ).length );
	const $d = dialogo( a );
	const $cbs = $d.find( 'input[type=checkbox]' );

	assert.match( $d.text(), /Avisar também Apoiador/ );
	assert.doesNotMatch( $d.text(), /Avisar também Outro/, 'não mexeu na marcação' );
	assert.strictEqual( $cbs.eq( 1 ).prop( 'checked' ), false );
	$cbs.eq( 1 ).prop( 'checked', true );
	$d.find( 'textarea' ).val( 'Há fontes agora' );
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length >= 2 );
	assert.ok( a.escritas( 'edit' ).some( ( e ) => e.title === 'Usuário(a) Discussão:Apoiador' ) );
	assert.ok( !a.escritas( 'edit' ).some( ( e ) => e.title === 'Usuário(a) Discussão:Fulano' ), 'quem propôs não foi marcado' );
} );

test( 'No formulário de edição: tira do texto da caixa, junta o resumo e deixa os avisos para depois de publicar', async () => {
	const a = criar( { ctx: Object.assign( {}, artigo, { type: 'edit' } ), config: { wgAction: 'edit' },
		responder: ( p ) => p.prop === 'revisions' && p.rvlimit ? { query: { pages: [ { revisions: [
			rev( 11, 'Fulano', ESR + 'Texto do artigo.' ), rev( 10, 'Criador', 'Texto do artigo.' ) ] } ] } } : undefined } );

	a.$( 'body' ).append( '<form id="editform"><textarea id="wpTextbox1"></textarea><input id="wpSummary"><button type="button" id="wpSave">Publicar</button></form>' );
	a.$( '#wpTextbox1' ).val( ESR + 'Texto do artigo, já melhorado na caixa.' );
	assert.ok( a.ronda.getModule( 'impugnar' ).isAvailable( a.ronda.ctx ), 'detecta pelo texto da caixa' );

	a.ronda.getModule( 'impugnar' ).open( a.ronda.ctx );
	await a.ate( () => dialogo( a ).length );
	const $d = dialogo( a );
	$d.find( 'input[type=checkbox]' ).eq( 0 ).prop( 'checked', true );
	$d.find( 'textarea' ).val( 'Fontes acrescentadas' );
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.$( '#wpTextbox1' ).val().indexOf( 'ESR2' ) === -1 );

	assert.strictEqual( a.$( '#wpTextbox1' ).val(), 'Texto do artigo, já melhorado na caixa.' );
	assert.match( a.$( '#wpSummary' ).val(), /Impugnação de ESR: Fontes acrescentadas/ );
	assert.strictEqual( a.escritas( 'edit' ).length, 0, 'nada gravado antes de publicar' );

	// Publicou: o aviso a quem propôs roda na página seguinte
	a.$( '#wpSave' ).trigger( 'click' );
	let r;
	a.ronda.pending.run( 'Teste' ).then( ( x ) => {
		r = x;
	} );
	await a.ate( () => r && a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].title, 'Usuário(a) Discussão:Fulano' );
} );

test( 'Impugnar ESR: a data do prazo (1=3 de dezembro) não aparece como justificativa', async () => {
	const a = montar( { marca: '{{ESR2|1=3 de dezembro|2=Sem notoriedade demonstrada}}\n' } );

	a.ronda.getModule( 'impugnar' ).open( artigo );
	await a.ate( () => dialogo( a ).length );
	const topo = dialogo( a ).find( '.ronda-imp-marcacao' ).text();
	assert.match( topo, /ESR — Sem notoriedade demonstrada/ );
	assert.doesNotMatch( topo, /dezembro/ );

	const b = montar( { marca: '{{ESR2|1=3 de dezembro}}\n' } );
	b.ronda.getModule( 'impugnar' ).open( artigo );
	await b.ate( () => dialogo( b ).length );
	assert.strictEqual( dialogo( b ).find( '.ronda-imp-marcacao strong' ).parent().contents().first().text(), 'ESR' );
} );

test( 'Site móvel com sessão iniciada: sem wgCategories, as categorias vêm da API e o Recusar ER aparece', async () => {
	const a = criar( {
		rights: [ 'edit', 'delete' ],
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		// Minerva logado: wgCategories chega null
		config: { wgCategories: null, wgPageName: 'Teste' },
		responder: ( p ) => p.prop === 'categories'
			? { query: { pages: [ { title: 'Teste', categories: [ { ns: 14, title: 'Categoria:!Páginas para eliminação rápida' } ] } ] } } : undefined
	} );
	const recusar = a.ronda.getModule( 'recusar-er' );

	assert.deepStrictEqual( Array.from( a.ronda.pageCategories() ), [] );
	assert.ok( !recusar.isAvailable( a.ronda.ctx ), 'antes das categorias chegarem' );

	const achou = await new Promise( ( ok ) => a.ronda.loadPageCategories().then( ok ) );
	assert.strictEqual( achou, true );
	assert.deepStrictEqual( Array.from( a.ronda.pageCategories() ), [ '!Páginas para eliminação rápida' ] );
	assert.ok( recusar.isAvailable( a.ronda.ctx ), 'Recusar ER disponível' );
	assert.strictEqual( a.consultas.filter( ( p ) => p.prop === 'categories' ).length, 1 );

	// Com wgCategories (computador, ou móvel sem sessão), não consulta a API
	const b = criar( { config: { wgCategories: [ 'X' ] } } );
	assert.strictEqual( await new Promise( ( ok ) => b.ronda.loadPageCategories().then( ok ) ), false );
	assert.strictEqual( b.consultas.filter( ( p ) => p.prop === 'categories' ).length, 0 );
} );
