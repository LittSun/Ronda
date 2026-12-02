/** Links de reversão rápida: [reverter | +comentário | vandalismo] */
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

	assert.strictEqual( a.$( '#mw-diff-ntitle2 .ronda-quick' ).text(), '[reverter | +comentário | vandalismo]' );
} );

test( '+comentário: o comentário vai no resumo; "boa-fé" (padrão) usa o resumo de boa-fé', async () => {
	const a = montar();

	clicar( a, '+comentário' );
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
