/** Religar: trocar as ligações para o título antigo depois de mover */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const IDS = { '': 0, 'discussão': 1, 'wikipédia': 4, wikipedia: 4, wp: 4, 'predefinição': 10, ficheiro: 6, categoria: 14 };

function amb( opts ) {
	return criar( Object.assign( { config: { wgNamespaceIds: IDS } }, opts || {} ) );
}

test( 'relinkText: variantes de ligação no domínio principal', () => {
	const { ronda } = amb();
	const r = ( t, o ) => ronda.relinkText( t, 0, 'Antigo título', 'Novo título', o );

	assert.strictEqual( r( 'Ver [[Antigo título]].' ), 'Ver [[Novo título|Antigo título]].' );
	assert.strictEqual( r( 'Ver [[Antigo título]].', { keepText: false } ), 'Ver [[Novo título]].' );
	assert.strictEqual( r( '[[antigo título]]' ), '[[Novo título|antigo título]]', 'primeira letra minúscula' );
	assert.strictEqual( r( '[[Antigo_título]]' ), '[[Novo título|Antigo título]]', 'sublinhado' );
	assert.strictEqual( r( '[[Antigo título|o texto]]' ), '[[Novo título|o texto]]' );
	assert.strictEqual( r( '[[Antigo título#Seção|o texto]]' ), '[[Novo título#Seção|o texto]]' );
	assert.strictEqual( r( '[[Antigo título|Novo título]]' ), '[[Novo título]]', 'texto igual ao destino' );
	assert.strictEqual( r( '[[Antigo título#Seção|Novo título#Seção]]' ), '[[Novo título#Seção]]' );
	assert.strictEqual( r( '[[:Antigo título|Novo título]]' ), '[[:Novo título]]', 'com ":" inicial' );
	assert.strictEqual( r( '[[Antigo título|novo título]]' ), '[[Novo título|novo título]]', 'texto diferente fica' );
	assert.strictEqual( r( '[[Antigo título#Seção]]', { keepText: false } ), '[[Novo título#Seção]]' );
	assert.strictEqual( r( '[[:Antigo título]]', { keepText: false } ), '[[:Novo título]]' );
	assert.strictEqual( r( '[[Antigo título]]s' ), '[[Novo título|Antigo título]]s', 'sufixo colado continua fora' );
	assert.strictEqual( r( '[[Antigo título 2]] e [[Outro]]' ), '[[Antigo título 2]] e [[Outro]]', 'outros títulos ficam' );
} );

test( 'relinkText: redirecionamento vira [[Novo]], com a âncora', () => {
	const { ronda } = amb();

	assert.strictEqual(
		ronda.relinkText( '#REDIRECIONAMENTO [[Antigo#Seção]]\n{{R de outro nome}}', 0, 'Antigo', 'Novo', { redirect: true } ),
		'#REDIRECIONAMENTO [[Novo#Seção]]\n{{R de outro nome}}' );
} );

test( 'relinkText: domínio com aliases', () => {
	const { ronda } = amb();
	const r = ( t ) => ronda.relinkText( t, 4, 'Antiga', 'Wikipédia:Nova', { keepText: false } );

	assert.strictEqual( r( '[[Wikipédia:Antiga]] [[WP:Antiga|x]] [[wikipedia:Antiga]]' ),
		'[[Wikipédia:Nova]] [[Wikipédia:Nova|x]] [[Wikipédia:Nova]]' );
} );

test( 'relinkDefault: redirecionamentos e predefinições; o resto só sem redirecionamento', () => {
	const { ronda } = amb();

	assert.strictEqual( ronda.relinkDefault( { ns: 0, redirect: true }, true ), true );
	assert.strictEqual( ronda.relinkDefault( { ns: 10 }, true ), true );
	assert.strictEqual( ronda.relinkDefault( { ns: 0 }, true ), false );
	assert.strictEqual( ronda.relinkDefault( { ns: 0 }, false ), true );
} );

const TEXTOS = {
	R: '#REDIRECIONAMENTO [[Antigo]]',
	Artigo: 'Texto com [[Antigo]].',
	'Predefinição:Nav': '* [[Antigo]]',
	'Discussão:X': 'Comentário: [[Antigo]] ~~~~'
};

function janela( redirectKept, rondaConfig ) {
	const a = amb( {
		rondaConfig: rondaConfig,
		responder: ( p ) => {
			if ( p.list === 'backlinks' ) {
				return { query: { backlinks: [
					{ title: 'Antigo', ns: 0, redirect: true },
					{ title: 'R', ns: 0, redirect: true },
					{ title: 'Artigo', ns: 0 },
					{ title: 'Predefinição:Nav', ns: 10 },
					{ title: 'Discussão:X', ns: 1 }
				] } };
			}
			if ( p.prop === 'revisions' && TEXTOS[ p.titles ] !== undefined ) {
				return { query: { pages: [ { title: p.titles, revisions: [ { slots: { main: { content: TEXTOS[ p.titles ] } } } ] } ] } };
			}
		}
	} );

	a.ronda.relink.open( { from: 'Antigo', to: 'Novo', ns: 0, title: 'Antigo', redirectKept: redirectKept } );
	return a;
}

function lista( a ) {
	const $d = a.$( '.ronda-dialog' ).last();

	return [ ...$d.find( '.ronda-list input[type=checkbox]' ).map( ( i, el ) => a.$( el ).parent().text() + ( el.checked ? ' ✓' : '' ) ).get() ];
}

test( 'janela: com redirecionamento, vêm marcados só o redirecionamento e a predefinição; discussões ficam de fora', async () => {
	const a = janela( true );

	await a.ate( () => a.$( '.ronda-dialog .ronda-list input' ).length > 0 );
	assert.deepStrictEqual( lista( a ), [ 'R (redirecionamento) ✓', 'Artigo', 'Predefinição:Nav ✓' ],
		'o próprio título antigo não entra; Discussão:X começa filtrada' );

	a.$( '.ronda-dialog' ).last().parent().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length === 2 );
	const edits = a.escritas( 'edit' );

	assert.deepStrictEqual( [ ...edits.map( ( e ) => e.title ) ], [ 'R', 'Predefinição:Nav' ] );
	assert.strictEqual( edits[ 0 ].text, '#REDIRECIONAMENTO [[Novo]]' );
	assert.strictEqual( edits[ 1 ].text, '* [[Novo|Antigo]]' );
	assert.match( edits[ 0 ].summary, /^Religar: \[\[Antigo\]\] → \[\[Novo\]\]/ );
} );

test( 'janela: sem redirecionamento, todas as páginas (menos discussões) vêm marcadas', async () => {
	const a = janela( false );

	await a.ate( () => a.$( '.ronda-dialog .ronda-list input' ).length > 0 );
	assert.deepStrictEqual( lista( a ), [ 'R (redirecionamento) ✓', 'Artigo ✓', 'Predefinição:Nav ✓' ] );
} );

test( 'janela: acima do limite, nada é gravado sem escolha; "voltar" preserva a seleção', async () => {
	const a = janela( false, { batch: { max: 2 } } );

	await a.ate( () => a.$( '.ronda-dialog .ronda-list input' ).length > 0 );
	a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => /O limite por operação é 2/.test( a.$( '.ronda-dialog' ).last().text() ) );
	assert.strictEqual( a.escritas( 'edit' ).length, 0 );
	// Voltar e ajustar: fecha só a pergunta; a lista continua com as 3 marcadas
	a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' ).last().trigger( 'click' );
	await a.esperar( 50 );
	assert.strictEqual( a.escritas( 'edit' ).length, 0 );
	assert.deepStrictEqual( lista( a ), [ 'R (redirecionamento) ✓', 'Artigo ✓', 'Predefinição:Nav ✓' ] );
} );

test( 'janela: acima do limite, "Processar as 2 primeiras" grava exatamente 2, na ordem da lista, e lista a restante', async () => {
	const a = janela( false, { batch: { max: 2 } } );

	await a.ate( () => a.$( '.ronda-dialog .ronda-list input' ).length > 0 );
	a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => /O limite por operação é 2/.test( a.$( '.ronda-dialog' ).last().text() ) );
	const $parcial = a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first();
	assert.strictEqual( $parcial.text(), 'Processar as 2 primeiras' );
	$parcial.trigger( 'click' );
	await a.ate( () => a.$( '.ronda-lote-resto' ).length );
	assert.deepStrictEqual( [ ...a.escritas( 'edit' ).map( ( e ) => e.title ) ], [ 'R', 'Artigo' ] );
	assert.strictEqual( a.$( '.ronda-lote-resto' ).val(), 'Predefinição:Nav' );
} );

test( 'Mover: depois da moção aparece "Ajustar ligações…", que abre o Religar com o título antigo', async () => {
	const a = amb( {
		rights: [ 'edit', 'move' ],
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => {
			if ( p.prop === 'info' && p.titles === 'Teste' ) {
				return { query: { pages: [ { title: 'Teste', ns: 0, pageid: 5, lastrevid: 10 } ] } };
			}
			if ( p.list === 'backlinks' ) {
				return { query: { backlinks: [ { title: 'Artigo', ns: 0 } ] } };
			}
		}
	} );

	a.ronda.getModule( 'mover' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog input[type=text]' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();

	$d.find( 'input[type=text]' ).first().val( 'Teste novo' ).trigger( 'input' ).trigger( 'change' );
	$d.parent().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => /Ajustar ligações/.test( $d.parent().find( '.ui-dialog-buttonpane' ).text() ) );
	assert.strictEqual( a.escritas( 'move' ).length, 1 );

	$d.parent().find( '.ui-dialog-buttonpane button' ).filter( ( i, b ) => /Ajustar ligações/.test( a.$( b ).text() ) ).trigger( 'click' );
	await a.ate( () => a.consultas.some( ( c ) => c.list === 'backlinks' ) );
	assert.strictEqual( a.consultas.find( ( c ) => c.list === 'backlinks' ).bltitle, 'Teste' );
} );

test( 'batchGuard: acima do máximo pergunta (parcial ou voltar); a partir de confirmFrom confirma; abaixo segue direto', async () => {
	const a = amb( { rondaConfig: { batch: { max: 50, confirmFrom: 15 } } } );
	const estado = ( p ) => { let r = 'pendente'; p.then( ( g ) => { r = g; }, () => { r = 'parou'; } ); return () => r; };
	const itens = ( n ) => Array.from( { length: n }, ( _, i ) => 'P' + i );
	// Cada passo espera uma condição (o diálogo certo aberto, a promessa decidida), não um
	// tempo fixo: as respostas passam por várias promessas encadeadas e, com a máquina
	// ocupada, 30 ms não bastavam (falha intermitente antes da auditoria de infraestrutura)
	const dialogo = ( re ) => a.ate( () => re.test( a.$( '.ronda-dialog' ).last().text() ) );
	const botoes = () => a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' );

	const acima = estado( a.ronda.batchGuard( itens( 51 ), ( n ) => n + '?', 'Sim' ) );
	await dialogo( /Você selecionou 51 páginas\. O limite por operação é 50/ );
	assert.strictEqual( acima(), 'pendente' );
	botoes().last().trigger( 'click' );
	await a.ate( () => acima() !== 'pendente' );
	assert.strictEqual( acima(), 'parou', '"voltar" não executa nada' );

	const parcial = estado( a.ronda.batchGuard( itens( 51 ), ( n ) => n + ' páginas?', 'Sim' ) );
	await dialogo( /Você selecionou 51 páginas/ );
	botoes().first().trigger( 'click' );
	await dialogo( /50 páginas\?/ );
	assert.strictEqual( parcial(), 'pendente', 'a confirmação já vem com o número final, antes de executar' );
	botoes().first().trigger( 'click' );
	await a.ate( () => parcial() !== 'pendente' );
	assert.strictEqual( parcial().items.length, 50 );
	assert.deepStrictEqual( [ ...parcial().rest ], [ 'P50' ] );

	const abaixo = estado( a.ronda.batchGuard( itens( 14 ), 'Catorze?', 'Sim' ) );
	await a.ate( () => abaixo() !== 'pendente' );
	assert.strictEqual( abaixo().items.length, 14, 'sem confirmação abaixo de 15' );

	const quinze = estado( a.ronda.batchGuard( itens( 15 ), 'Quinze?', 'Sim' ) );
	await dialogo( /Quinze\?/ );
	assert.strictEqual( quinze(), 'pendente', 'espera a confirmação' );
	botoes().first().trigger( 'click' );
	await a.ate( () => quinze() !== 'pendente' );
	assert.strictEqual( quinze().items.length, 15 );

	const sempre = estado( a.ronda.batchGuard( itens( 2 ), 'Duas?', 'Sim', { always: true } ) );
	await dialogo( /Duas\?/ );
	assert.strictEqual( sempre(), 'pendente', 'com always, confirma qualquer número' );
} );

test( 'Desligar: a partir de 15 páginas, pede confirmação antes de editar', async () => {
	const titulos = Array.from( { length: 16 }, ( _, i ) => 'P' + i );
	const a = amb( {
		rights: [ 'edit', 'delete' ],
		ctx: { type: 'view', ns: 0, page: 'Alvo', title: 'Alvo', exists: true },
		responder: ( p ) => {
			if ( p.list === 'backlinks' ) {
				return { query: { backlinks: titulos.map( ( t ) => ( { title: t, ns: 0 } ) ) } };
			}
			if ( p.prop === 'revisions' && titulos.includes( p.titles ) ) {
				return { query: { pages: [ { title: p.titles, revisions: [ { slots: { main: { content: 'Ver [[Alvo]].' } } } ] } ] } };
			}
		}
	} );

	a.ronda.getModule( 'desligar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog .ronda-item' ).length === 16 );
	a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => /Remover as ligações em 16 páginas\?/.test( a.$( '.ronda-dialog' ).last().text() ) );
	assert.strictEqual( a.escritas( 'edit' ).length, 0, 'nada antes de confirmar' );
	a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length === 16 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].text, 'Ver Alvo.' );
} );

test( 'batchGuard: administrador pode passar do limite, com a confirmação do número final', async () => {
	const a = amb( { rondaConfig: { batch: { max: 50, confirmFrom: 15 } }, config: { wgUserGroups: [ '*', 'user', 'sysop' ] } } );
	let r = 'pendente';
	const itens = Array.from( { length: 80 }, ( _, i ) => 'P' + i );
	const botoes = () => a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' );

	a.ronda.batchGuard( itens, ( n ) => 'Executar em ' + n + '?', 'Sim' ).then( ( g ) => { r = g; }, () => { r = 'parou'; } );
	await a.ate( () => botoes().length === 3 );
	const $b = botoes();
	assert.deepStrictEqual( [ ...$b.map( ( i, el ) => a.$( el ).text() ).get() ], [ 'Processar todas as 80', 'Processar as 50 primeiras', 'Voltar e ajustar a seleção' ] );
	$b.first().trigger( 'click' );
	await a.ate( () => /Executar em 80\?/.test( a.$( '.ronda-dialog' ).last().text() ) );
	assert.strictEqual( r, 'pendente' );
	botoes().first().trigger( 'click' );
	await a.ate( () => r !== 'pendente' );
	assert.strictEqual( r.items.length, 80 );
	assert.strictEqual( r.rest.length, 0 );
} );

test( 'batchGuard: quem não é administrador não vê "Processar todas"', async () => {
	const a = amb( { rondaConfig: { batch: { max: 50 } } } );

	a.ronda.batchGuard( Array.from( { length: 60 }, ( _, i ) => 'P' + i ), 'x', 'Sim' ).then( () => {}, () => {} );
	await a.ate( () => /Você selecionou 60 páginas/.test( a.$( '.ronda-dialog' ).last().text() ) );
	assert.doesNotMatch( a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane' ).text(), /Processar todas/ );
} );
