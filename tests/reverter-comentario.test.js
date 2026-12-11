/** Links de reversão rápida: [reverter | +comentário | reverter todas] */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const revisoes = { query: { pages: [ { title: 'Artigo', revisions: [
	{ revid: 6, user: 'Fulano', timestamp: '2026-11-30T10:00:00Z' },
	{ revid: 5, user: 'Beltrano', timestamp: '2026-11-29T10:00:00Z' } ] } ] } };

function montar() {
	const a = criar( { ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 5, newId: 6 },
		responder: ( p ) => p.prop === 'revisions' && p.rvlimit ? revisoes : undefined } );

	a.$( '#mw-content-text' ).append( '<div id="mw-diff-ntitle2"></div>' );
	a.$( '#mw-diff-ntitle2' ).append( a.ronda.quick.links( 'Artigo', 'Fulano' ) );
	return a;
}

function clicar( a, texto ) {
	a.$( '#mw-diff-ntitle2 .ronda-quick a' ).filter( ( i, el ) => a.$( el ).text() === texto ).trigger( 'click' );
}

function comentar( a, texto, bf ) {
	const $d = a.$( '.ui-dialog' ).last();
	const $cb = $d.find( 'input[type=checkbox]' );

	$d.find( 'input[type=text], textarea' ).first().val( texto );
	if ( $cb.prop( 'checked' ) !== bf ) {
		$cb.trigger( 'click' );
	}
	$d.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
}

test( 'Reversão rápida: três links, sem o antigo "reverter (BF)"', () => {
	const a = montar();

	assert.strictEqual( a.$( '#mw-diff-ntitle2 .ronda-quick' ).text(), '[reverter | +comentário | reverter todas]' );
} );

test( '+comentário: o comentário vai no resumo; "boa-fé" (padrão) usa o resumo de boa-fé', async () => {
	const a = montar();

	clicar( a, '+comentário' );
	await a.ate( () => a.$( '.ui-dialog' ).length );
	const $cb = a.$( '.ui-dialog' ).last().find( 'input[type=checkbox]' );
	assert.ok( $cb.prop( 'checked' ), 'boa-fé marcado por padrão' );
	comentar( a, 'fonte não confiável', true );
	await a.ate( () => a.escritas( 'edit' ).length );
	const e = a.escritas( 'edit' )[ 0 ];
	assert.strictEqual( e.undo, 6 );
	assert.match( e.summary, /boa-fé de \[\[Special:Contribs\/Fulano\|Fulano\]\]: fonte não confiável/ );
} );

test( '+comentário sem boa-fé: resumo padrão, com o comentário; a escolha fica lembrada', async () => {
	const a = montar();

	clicar( a, '+comentário' );
	await a.ate( () => a.$( '.ui-dialog' ).length );
	comentar( a, 'sem fonte', false );
	await a.ate( () => a.escritas( 'edit' ).length );
	const e = a.escritas( 'edit' )[ 0 ];
	assert.match( e.summary, /^Desfeita\(s\) uma ou mais edições de \[\[Special:Contribs\/Fulano\|Fulano\]\]/ );
	assert.match( e.summary, /sem fonte/ );
	assert.doesNotMatch( e.summary, /boa-fé/ );
	assert.strictEqual( a.window.mw.storage.get( 'ronda-comentario-bf' ), '0' );
} );

test( '+comentário: o comentário é obrigatório; "reverter" continua direto', async () => {
	const a = montar();

	clicar( a, '+comentário' );
	await a.ate( () => a.$( '.ui-dialog' ).length );
	comentar( a, '', true );
	await a.esperar();
	assert.strictEqual( a.escritas( 'edit' ).length, 0, 'sem comentário, não reverte' );
	a.$( '.ui-dialog .ui-dialog-buttonpane button' ).last().trigger( 'click' );

	clicar( a, 'reverter' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' ).length, 1 );
	assert.doesNotMatch( a.escritas( 'edit' )[ 0 ].summary, /boa-fé/ );
} );

test( 'Contribuições (ex.: conta temporária): a revisão da linha decide a página, não o texto do link', async () => {
	const temp = '~2025-12345-67';
	const a = criar( { ctx: { type: 'contribs', ns: -1, page: 'Especial:Contribuições/' + temp, targetUser: temp },
		responder: ( p ) => {
			if ( p.revids === '106' && p.prop === 'info' ) {
				return { query: { pages: [ { pageid: 9, ns: 0, title: 'Artigo certo' } ] } };
			}
			if ( p.prop === 'revisions' && p.rvlimit ) {
				return p.titles === 'Artigo certo'
					? { query: { pages: [ { title: 'Artigo certo', revisions: [ { revid: 106, user: temp }, { revid: 105, user: 'Beltrano' } ] } ] } }
					: { query: { pages: [ { title: p.titles, missing: true } ] } };
			}
		} } );

	a.$( 'body' ).append( a.$( '<div id="li"></div>' ).append( a.ronda.quick.links( 'Texto do link', temp, '106' ) ) );
	a.$( '#li .ronda-quick a' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	const e = a.escritas( 'edit' )[ 0 ];
	assert.strictEqual( e.title, 'Artigo certo' );
	assert.strictEqual( e.undo, 106 );
	assert.strictEqual( e.undoafter, 105 );
} );

test( 'Página não encontrada: a mensagem diz qual', async () => {
	const a = criar( { ctx: { type: 'contribs', ns: -1, page: 'Especial:Contribuições/Fulano', targetUser: 'Fulano' },
		responder: ( p ) => p.prop === 'revisions' && p.rvlimit ? { query: { pages: [ { title: p.titles, missing: true } ] } } : undefined } );

	a.$( 'body' ).append( a.$( '<div id="li"></div>' ).append( a.ronda.quick.links( 'Sumida', 'Fulano' ) ) );
	a.$( '#li .ronda-quick a' ).first().trigger( 'click' );
	await a.ate( () => a.notificacoes.length );
	assert.ok( a.notificacoes.some( ( n ) => /"Sumida" não foi encontrada/.test( n ) ) );
} );

test( 'Conta experiente: confirma antes de reverter; cancelar não reverte; conta comum segue direto', async () => {
	const mk = ( u ) => criar( { ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Veterano', oldId: 5, newId: 6 },
		responder: ( p ) => {
			if ( p.list === 'users' ) {
				return { query: { users: [ Object.assign( { name: 'Veterano', editcount: 50, rights: [ 'edit' ] }, u ) ] } };
			}
			if ( p.prop === 'revisions' && p.rvlimit ) {
				return { query: { pages: [ { title: 'Artigo', revisions: [ { revid: 6, user: 'Veterano' }, { revid: 5, user: 'Beltrano' } ] } ] } };
			}
		} } );
	const clicar = ( a ) => {
		a.$( 'body' ).append( a.$( '<div id="li"></div>' ).append( a.ronda.quick.links( 'Artigo', 'Veterano' ) ) );
		a.$( '#li .ronda-quick a' ).first().trigger( 'click' );
	};

	let a = mk( { editcount: 12000 } );
	clicar( a );
	await a.ate( () => a.$( '.ui-dialog' ).length );
	assert.match( a.$( '.ui-dialog' ).text(), /Veterano tem 12\.000 edições/ );
	a.$( '.ui-dialog .ui-dialog-buttonpane button' ).last().trigger( 'click' );
	await a.esperar();
	assert.strictEqual( a.escritas( 'edit' ).length, 0, 'cancelado' );

	a = mk( { rights: [ 'edit', 'rollback' ] } );
	clicar( a );
	await a.ate( () => a.$( '.ui-dialog' ).length );
	assert.match( a.$( '.ui-dialog' ).text(), /direito de reverter/ );
	a.$( '.ui-dialog .ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );

	a = mk();
	clicar( a );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.$( '.ui-dialog' ).length, 0, 'sem confirmação' );
} );

test( 'Contribuições de IP e globais: links com o autor de cada linha; nas globais, só as deste wiki', () => {
	const linhas = '<ul>' +
		'<li class="mw-contributions-current" data-mw-revid="7"><a class="mw-contributions-title" href="/wiki/Local" title="Local">Local</a> <a class="mw-userlink"><bdi>~2025-1</bdi></a></li>' +
		'<li class="mw-contributions-current" data-mw-revid="8"><a class="mw-contributions-title" href="https://en.wikipedia.org/wiki/Remote" title="Remote">Remote</a> <a class="mw-userlink"><bdi>~2025-2</bdi></a></li>' +
		'</ul>';
	const ips = criar( { ctx: { type: 'special', special: 'IPContributions', ns: -1, page: 'Especial:Contribuições de IP/1.2.3.4', targetUser: '1.2.3.4' } } );

	ips.$( '#mw-content-text' ).append( linhas );
	ips.ronda.quick.decorate( ips.$( '#mw-content-text' ) );
	assert.strictEqual( ips.$( '.ronda-quick' ).length, 1 );
	assert.match( ips.$( '.ronda-quick a' ).first().attr( 'title' ), /~2025-1/ );

	const glob = criar( { ctx: { type: 'special', special: 'GlobalContributions', ns: -1, page: 'Especial:Contribuições globais/X', targetUser: 'X' } } );
	glob.$( '#mw-content-text' ).append( linhas );
	glob.ronda.quick.decorate( glob.$( '#mw-content-text' ) );
	assert.strictEqual( glob.$( '.ronda-quick' ).length, 1, 'só a linha deste wiki' );
} );

/* Escopo: "+comentário" desfaz o que está na tela; só "reverter" pega todas as edições seguidas */
function montarSeguidas( base ) {
	const revs = { query: { pages: [ { title: 'Artigo', revisions: [
		{ revid: 8, user: 'Fulano' }, { revid: 7, user: 'Fulano' }, { revid: 6, user: 'Fulano' },
		{ revid: 5, user: 'Beltrano' } ] } ] } };
	const a = criar( { ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: base || 7, newId: 8 },
		rondaConfig: { revert: { confirm: false } },
		responder: ( p ) => p.prop === 'revisions' && p.rvlimit ? revs : undefined } );

	a.$( '#mw-content-text' ).append( '<div id="mw-diff-ntitle2"></div>' );
	a.$( '#mw-diff-ntitle2' ).append( a.ronda.quick.links( 'Artigo', 'Fulano', null, base ) );
	return a;
}

test( '+comentário num diff: volta à versão da esquerda (diff=prev: só aquela edição)', async () => {
	const a = montarSeguidas( 7 );

	clicar( a, '+comentário' );
	await a.ate( () => a.$( '.ui-dialog' ).length );
	comentar( a, 'sem fonte', true );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undo, 8 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 7 );
} );

test( '+comentário nas listas: só a edição da linha', async () => {
	const a = montarSeguidas( null );

	clicar( a, '+comentário' );
	await a.ate( () => a.$( '.ui-dialog' ).length );
	comentar( a, 'sem fonte', true );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 7 );
} );

test( '"reverter" num diff: só o que o diff mostra (diff=prev: só aquela edição)', async () => {
	const a = montarSeguidas( 7 );

	clicar( a, 'reverter' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undo, 8 );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 7 );
} );

test( '"reverter" nas listas: só a edição da linha', async () => {
	const a = montarSeguidas( null );

	clicar( a, 'reverter' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 7 );
} );

test( '"reverter todas" num diff=prev: todas as edições seguidas do autor', async () => {
	const a = montarSeguidas( 7 );

	a.ronda.config.revert.vandalWarn = false;
	clicar( a, 'reverter todas' );
	await a.ate( () => a.escritas( 'edit' ).length );
	assert.strictEqual( a.escritas( 'edit' )[ 0 ].undoafter, 5 );
} );
