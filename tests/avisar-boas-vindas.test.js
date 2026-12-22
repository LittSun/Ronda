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

/** Abre o Avisar, marca Vandalismo (e as boas-vindas) e envia; espera a gravação */
async function avisar( a ) {
	a.ronda.getModule( 'avisar' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog .ronda-warn' ).length > 0 );
	const $dlg = a.$( '.ronda-dialog' ).first();

	$dlg.find( '.ronda-warn' ).filter( ( i, el ) => a.$( el ).children( 'label' ).text().split( ' · ' )[ 0 ] === 'Vandalismo' )
		.children( 'input' ).prop( 'checked', true ).trigger( 'change' );
	$dlg.find( 'label' ).filter( ( i, el ) => /^Incluir boas-vindas/.test( a.$( el ).text().trim() ) ).each( ( i, el ) => {
		const $in = a.$( el ).find( 'input' ).add( a.$( '#' + a.$( el ).attr( 'for' ) ) );

		$in.prop( 'checked', true ).trigger( 'change' );
	} );
	$dlg.find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length > 0 );
	return $dlg;
}

test( 'Avisar: as boas-vindas vão para o topo da discussão; o aviso, para o fim', async () => {
	const a = ambiente();

	await avisar( a );
	const e = a.escritas( 'edit' )[ 0 ];

	assert.strictEqual( e.title, TALK );
	assert.match( e.prependtext || '', /^\{\{subst:[^}]+\}\} ~~~~\n\n$/, 'boas-vindas no início' );
	assert.match( e.appendtext, /Aviso-vandalismo1\|/ );
	assert.doesNotMatch( e.appendtext, /subst:bem-vindo|subst:bv/i, 'as boas-vindas não vão para o fim' );
	assert.match( e.summary, /^Bem vindo \+ / );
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
