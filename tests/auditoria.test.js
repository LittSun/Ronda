/** Correções da auditoria 0.12.2: erros da API, ações depois de publicar */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

test( 'ronda.errorText: mapa do módulo, depois a mensagem do MediaWiki, depois o código', () => {
	const { ronda } = criar();

	assert.strictEqual( ronda.errorText( 'editconflict', null, { editconflict: 'Conflito' } ), 'Conflito' );
	assert.strictEqual( ronda.errorText( 'x', null, ( c ) => c ), 'x', 'função que devolve o próprio código cai no padrão' );
	ronda.api.getErrorMessage = () => ( { text: () => 'Esta página foi protegida' } );
	assert.strictEqual( ronda.errorText( 'protectedpage', { error: { code: 'protectedpage' } } ), 'Esta página foi protegida' );
	assert.strictEqual( ronda.errorText( 'protectedpage' ), 'protectedpage' );
} );

test( 'Runner: um erro sem texto próprio do módulo mostra a mensagem localizada', async () => {
	const a = criar();
	const $dlg = a.$( '<div><div class="p"></div><ul class="l"></ul></div>' ).appendTo( 'body' ).dialog();
	let fim;

	a.ronda.api.getErrorMessage = () => ( { text: () => 'Você foi bloqueado' } );
	a.ronda.ui.runner( $dlg, $dlg.find( '.p' ), $dlg.find( '.l' ) )( [
		{ label: 'Tarefa', fn: () => a.$.Deferred().reject( 'blocked', { error: { code: 'blocked' } } ).promise() }
	], ( ok ) => {
		fim = ok;
	} );
	await a.ate( () => fim !== undefined );
	assert.match( $dlg.find( '.l' ).text(), /Tarefa: Você foi bloqueado/ );
} );

test( 'Depois de publicar: as ações ficam guardadas ao clicar em Publicar, sem segurar o envio, e só rodam após o salvamento', async () => {
	const a = criar( { config: { wgPageName: 'Alfa' } } );
	const feitos = [];

	a.$( 'body' ).append( '<form id="editform"><button type="button" id="wpSave">Publicar</button></form>' );
	a.ronda.pending.register( 'teste', ( args ) => {
		feitos.push( args.n );
	} );
	a.ronda.ui.onSave( 'teste', { n: 1 } );
	a.ronda.ui.onSave( 'teste', { n: 2 } );
	assert.strictEqual( a.$._data( a.$( '#wpSave' )[ 0 ], 'events' ).click.length, 1, 'um manipulador só' );

	const ev = a.$.Event( 'click' );
	a.$( '#wpSave' ).trigger( ev );
	assert.ok( !ev.isDefaultPrevented(), 'o navegador envia o formulário, uma vez' );
	assert.strictEqual( feitos.length, 0, 'nada antes de o salvamento dar certo' );

	let r;
	a.ronda.pending.run( 'Beta' ).then( ( x ) => {
		r = x;
	} );
	await a.ate( () => r );
	assert.strictEqual( feitos.length, 0, 'outra página: nada' );

	r = null;
	a.ronda.pending.run( 'Alfa' ).then( ( x ) => {
		r = x;
	} );
	await a.ate( () => r );
	assert.deepStrictEqual( feitos, [ 1, 2 ] );

	r = null;
	a.ronda.pending.run( 'Alfa' ).then( ( x ) => {
		r = x;
	} );
	await a.ate( () => r );
	assert.strictEqual( feitos.length, 2, 'apagadas depois de rodar' );
} );

test( 'Resumo de reversão único: $1 a $4, sem "$1" literal quando o autor restaurado não é conhecido', () => {
	const { ronda } = criar();

	assert.strictEqual( ronda.revertSummary( 'Revertidas edições de [[Special:Contribs/$2|$2]] para a versão $3 de $1: $4', { restored: 'Ana', target: 'Fulano', revid: 7, reason: 'vandalismo' } ),
		'Revertidas edições de [[Special:Contribs/Fulano|Fulano]] para a versão 7 de Ana: vandalismo' );
	assert.strictEqual( ronda.revertSummary( 'De $2 para a versão de $1: $4', { target: 'Fulano' } ), 'De Fulano para a versão de ?', 'motivo vazio tira o ":" do fim' );
	assert.strictEqual( ronda.revertSummary( 'Desfeita de $2', { target: 'Fu$1lano', comment: 'teste' } ), 'Desfeita de Fu$1lano (teste)', 'o nome entra como está' );
} );

test( 'ronda.ui.confirm: diálogo do jQuery UI; confirmar resolve, cancelar ou fechar rejeita', async () => {
	const a = criar();
	const { ronda, $ } = a;
	let r1, r2;

	ronda.ui.confirm( 'Eliminar 3 páginas?', 'Executar' ).then( () => {
		r1 = 'ok';
	}, () => {
		r1 = 'cancelado';
	} );
	let $b = $( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' );
	assert.strictEqual( $b.first().text(), 'Executar' );
	assert.ok( $b.first().hasClass( 'ui-button-red' ) );
	$b.first().trigger( 'click' );
	await a.ate( () => r1 );
	assert.strictEqual( r1, 'ok' );

	ronda.ui.confirm( 'De novo?', 'Sim' ).then( () => {
		r2 = 'ok';
	}, () => {
		r2 = 'cancelado';
	} );
	$b = $( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' );
	$b.last().trigger( 'click' );
	await a.ate( () => r2 );
	assert.strictEqual( r2, 'cancelado' );
} );

test( 'Lote: confirmação em diálogo; só grava depois de confirmar', async () => {
	const a = criar( { rights: [ 'edit', 'delete', 'protect', 'undelete' ], ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		responder: ( p ) => { if ( p.prop && /info/.test( p.prop ) ) { return { query: { pages: [ { title: 'A', ns: 0, pageid: 1 }, { title: 'B', ns: 0, pageid: 2 } ] } }; } } } );
	a.ronda.getModule( 'lote' ).open( a.ronda.ctx, {} );
	await a.ate( () => a.$( '.ronda-dialog .ronda-form select option[value=delete]' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();
	const $src = $d.find( 'select' ).filter( ( i, el ) => a.$( el ).find( 'option[value=manual]' ).length );
	$src.val( 'manual' ).trigger( 'change' );
	$d.find( 'textarea' ).first().val( 'A\nB' );
	$d.find( 'button' ).filter( ( i, el ) => /Carregar/.test( a.$( el ).text() ) ).trigger( 'click' );
	await a.ate( () => $d.find( 'input[type=checkbox]:checked' ).length >= 4 );
	const $acao = $d.find( 'select' ).filter( ( i, el ) => a.$( el ).find( 'option[value=delete]' ).length );
	$acao.val( 'delete' ).trigger( 'change' );
	// A lista de motivos pode ser refeita depois de carregar (mensagens do MediaWiki): escolhe de novo até o Executar pedir confirmação
	for ( let tentativa = 0; tentativa < 5 && !/Eliminar 2 páginas\?/.test( a.$( '.ronda-dialog' ).last().text() ); tentativa++ ) {
		const $motivo = $d.find( 'select' ).filter( ( i, el ) => a.$( el ).find( 'option' ).length > 3 && !a.$( el ).find( 'option[value=delete]' ).length && !a.$( el ).find( 'option[value=manual]' ).length ).first();

		$motivo.find( 'option' ).eq( 2 ).prop( 'selected', true );
		$motivo.trigger( 'change' );
		$d.find( 'input[type=text]' ).last().val( 'teste' ).trigger( 'input' );
		$d.parent().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
		await a.esperar( 80 );
	}
	assert.match( a.$( '.ronda-dialog' ).last().text(), /Eliminar 2 páginas\?/ );
	assert.strictEqual( a.escritas( 'delete' ).length, 0, 'nada antes de confirmar' );
	a.$( '.ronda-dialog' ).last().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'delete' ).length === 2 && /Eliminando B/.test( a.$( '.ronda-log' ).text() ) );
	assert.strictEqual( a.escritas( 'delete' ).length, 2 );
	assert.match( a.$( '.ronda-log' ).text(), /Eliminando A: feito/ );
} );

test( 'PetScan: grupos de consultas, com subcategorias, domínios e redirecionamentos escolhidos no painel', () => {
	const a = criar( { ctx: { type: 'view', ns: 14, page: 'Categoria:Anfíbios', title: 'Anfíbios', exists: true } } );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'petscan' ).open( a.ronda.ctx );
	const $p = a.$( '#ronda-toolbar' );
	const href = ( rotulo ) => decodeURIComponent( $p.find( 'a' ).filter( ( i, el ) => a.$( el ).text() === rotulo ).attr( 'href' ) );

	assert.match( $p.text(), /Manutenção: Sem fontes/ );
	assert.match( $p.text(), /Wikidata e imagem: Sem item no Wikidata · Sem imagem/ );
	assert.match( $p.text(), /Criação e edição: Criadas nos últimos 7 dias/ );
	assert.match( href( 'Sem item no Wikidata' ), /^https:\/\/petscan\.wmcloud\.org\/\?.*categories=Anfíbios.*depth=1.*show_redirects=no.*ns\[0\]=1.*wikidata_item=without/ );
	assert.match( href( 'Sem edição há mais de 1 ano' ), /before=\d{8}/ );

	$p.find( 'select' ).first().val( '3' ).trigger( 'change' );
	$p.find( 'select' ).eq( 1 ).val( 'anexos' ).trigger( 'change' );
	$p.find( 'input[type=checkbox]' ).prop( 'checked', true ).trigger( 'change' );
	assert.match( href( 'Sem fontes' ), /depth=3.*show_redirects=both.*ns\[0\]=1.*ns\[102\]=1.*templates_yes=Sem-fontes/ );
} );
