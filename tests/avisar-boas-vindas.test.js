/** Avisar: boas-vindas no topo da discussão; "Recarregar a página" quando já se está nela */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const TALK = 'Usuário(a) Discussão:Fulano';

function ambiente( extra ) {
	return criar( Object.assign( {
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 5, newId: 6 },
		responder: ( p ) => {
			if ( p.list === 'users' ) {
				return { query: { users: [ { name: 'Fulano', editcount: 20 } ] } };
			}
			if ( p.rvprop === 'content' ) {
				return { query: { pages: [ { title: TALK, revisions: [ { slots: { main: { content: '== Antigo ==\nTexto.' } } } ] } ] } };
			}
			if ( p.rvprop === 'timestamp|comment' ) {
				return { query: { pages: [ { title: TALK, revisions: [] } ] } };
			}
		}
	}, extra || {} ) );
}

/** Abre o Avisar, marca Vandalismo e o aviso Boas-vindas e envia; espera a gravação */
async function avisar( a ) {
	a.ronda.getModule( 'avisar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog .ronda-warn' ).length > 0 );
	const $dlg = a.$( '.ronda-dialog' ).first();

	for ( const rotulo of [ 'Vandalismo', 'Boas-vindas' ] ) {
		$dlg.find( '.ronda-warn' ).filter( ( i, el ) => a.$( el ).children( 'label' ).text().split( ' · ' )[ 0 ] === rotulo )
			.children( 'input' ).prop( 'checked', true ).trigger( 'change' );
	}
	$dlg.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length > 0 );
	return $dlg;
}

test( 'Avisar: as boas-vindas vão para o topo da discussão; o aviso, para o fim', async () => {
	const a = ambiente();

	await avisar( a );
	const e = a.escritas( 'edit' )[ 0 ];

	assert.strictEqual( e.title, TALK );
	assert.match( e.prependtext || '', /^\{\{subst:bem-vindo\(a\)\}\} ~~~~\n\n$/, 'boas-vindas no início' );
	assert.match( e.appendtext, /Aviso-vandalismo1\|/ );
	assert.doesNotMatch( e.appendtext, /subst:bem-vindo|subst:bv/i, 'as boas-vindas não vão para o fim' );
	assert.match( e.summary, /^Mensagem de boas-vindas a novo usuário; / );
} );

test( 'Avisar na discussão do próprio usuário: "Recarregar a página" no lugar de abrir a discussão', async () => {
	const a = ambiente( { config: { wgNamespaceNumber: 3, wgTitle: 'Fulano', wgPageName: 'Usuário(a)_Discussão:Fulano' } } );
	const $dlg = await avisar( a );

	await a.ate( () => /Recarregar a página/.test( $dlg.parent().find( '.ui-dialog-buttonpane' ).text() ) );
	assert.doesNotMatch( $dlg.parent().find( '.ui-dialog-buttonpane' ).text(), /Abrir a discussão do usuário/ );
} );

test( 'Avisar em outra página (ou numa subpágina da discussão): continua "Abrir a discussão do usuário"', async () => {
	for ( const config of [ {}, { wgNamespaceNumber: 3, wgTitle: 'Fulano/Arquivo 1' } ] ) {
		const a = ambiente( { config } );
		const $dlg = await avisar( a );

		await a.ate( () => /Abrir a discussão do usuário/.test( $dlg.parent().find( '.ui-dialog-buttonpane' ).text() ) );
	}
} );

/** Abre o Avisar com a discussão existindo ou não; devolve o rótulo e a classe do aviso Boas-vindas */
async function boasVindas( existe, extra ) {
	const a = criar( Object.assign( {
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: 'Fulano', oldId: 5, newId: 6 },
		responder: ( p ) => p.list === 'users' ? { query: { users: [ { name: 'Fulano', editcount: 20 } ] } }
			: p.prop === 'revisions' ? { query: { pages: [ existe
				? { title: TALK, revisions: [ { timestamp: '2026-01-01T00:00:00Z', comment: '', slots: { main: { content: 'Texto.' } } } ] }
				: { title: TALK, missing: true } ] } } : undefined
	}, extra || {} ) );

	a.ronda.getModule( 'avisar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog .ronda-warn' ).length > 0 );
	const $dlg = a.$( '.ronda-dialog' ).first();
	const $bv = $dlg.find( '.ronda-warn' ).filter( ( i, el ) => /^Boas-vindas( \(IP\))?$/.test( a.$( el ).children( 'label' ).text().split( ' · ' )[ 0 ] ) );

	return { a, $dlg, $bv };
}

test( 'Avisar: sem discussão, o aviso Boas-vindas vem sugerido e marcado; com discussão, não; sem a opção "Incluir boas-vindas"', async () => {
	const sem = await boasVindas( false );

	assert.strictEqual( sem.$bv.length, 1 );
	assert.ok( sem.$bv.hasClass( 'ronda-warn-sugerido' ), 'sugerido' );
	assert.match( sem.$bv.children( 'label' ).text(), /sugerido \(discussão ainda não criada\)/ );
	assert.ok( sem.$bv.children( 'input' ).prop( 'checked' ), 'sugerido e já marcado' );
	assert.strictEqual( sem.$dlg.find( 'label' ).filter( ( i, el ) => /Incluir boas-vindas/.test( sem.a.$( el ).text() ) ).length, 0, 'sem a opção antiga' );

	const com = await boasVindas( true );

	assert.ok( !com.$bv.hasClass( 'ronda-warn-sugerido' ) );
	assert.doesNotMatch( com.$bv.children( 'label' ).text(), /sugerido/ );
	assert.ok( !com.$bv.children( 'input' ).prop( 'checked' ), 'com discussão, não vem marcado' );
} );

test( 'Avisar para IP: a sugestão é o Boas-vindas (IP)', async () => {
	const { $bv } = await boasVindas( false, {
		ctx: { type: 'diff', ns: 0, page: 'Artigo', title: 'Artigo', exists: true, targetUser: '192.0.2.7', oldId: 5, newId: 6 }
	} );

	assert.strictEqual( $bv.length, 1 );
	assert.strictEqual( $bv.children( 'label' ).text().split( ' · ' )[ 0 ], 'Boas-vindas (IP)' );
	assert.ok( $bv.hasClass( 'ronda-warn-sugerido' ) );
} );

test( 'Avisar: só o aviso Boas-vindas vai para o topo, sem repetir', async () => {
	const { a, $dlg, $bv } = await boasVindas( false );

	$bv.children( 'input' ).prop( 'checked', true ).trigger( 'change' );
	$dlg.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length > 0 );
	const e = a.escritas( 'edit' )[ 0 ];
	const texto = ( e.prependtext || '' ) + ( e.appendtext || '' ) + ( e.text || '' );

	assert.strictEqual( ( texto.match( /subst:bem-vindo/gi ) || [] ).length, 1, 'boas-vindas uma vez só' );
} );
