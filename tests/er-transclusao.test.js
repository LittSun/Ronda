/**
 * Marcação de ER e transclusão: em predefinições, userboxes e páginas transcluídas a
 * marcação vai em <noinclude> (sem quebra de linha, para não mudar o que é transcluído);
 * nas demais, no topo, com quebra de linha.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function marcar( title, ns, transcluida, conteudo ) {
	const texto = conteudo || 'Conteúdo.';
	const a = criar( {
		rights: [ 'edit', 'move', 'patrol' ],
		ctx: { type: 'view', ns: ns, page: title, title: title.replace( /^[^:]+:/, '' ), exists: true },
		config: { wgNamespaceNumber: ns, wgPageName: title.replace( / /g, '_' ) },
		responder: ( p ) => {
			if ( /embeddedin/.test( p.list || '' ) || /revisions/.test( p.prop || '' ) ) {
				return { query: {
					pages: [ { title: title, ns: ns, revisions: [ { revid: 10, timestamp: '2026-12-01T00:00:00Z', user: 'Criador', slots: { main: { content: texto } } } ] } ],
					embeddedin: transcluida ? [ { title: 'Outra' } ] : [], backlinks: []
				} };
			}
		}
	} );

	return a;
}

async function proporER( a ) {
	a.ronda.getModule( 'rapida' ).open( a.ronda.ctx );
	await a.ate( () => a.$( '.ronda-dialog select' ).length > 0 );
	const $d = a.$( '.ronda-dialog' ).last();
	const $regra = $d.find( 'select' ).first();

	$regra.val( $regra.find( 'option' ).filter( ( i, o ) => o.value ).first().val() ).trigger( 'change' );
	$d.find( 'select' ).not( $regra ).each( ( i, el ) => a.$( el ).val( 'none' ) );
	$d.parent().find( '.ui-dialog-buttonpane button' ).first().trigger( 'click' );
	await a.ate( () => a.escritas( 'edit' ).length );
	return a.escritas( 'edit' )[ 0 ].text;
}

for ( const [ nome, title, ns, transcluida, noinclude ] of [
	[ 'predefinição', 'Predefinição:Exemplo', 10, false, true ],
	[ 'userbox no domínio Wikipédia', 'Wikipédia:Userbox/Exemplo', 4, false, true ],
	[ 'artigo transcluído em outra página', 'Teste', 0, true, true ],
	[ 'subpágina de usuário transcluída', 'Usuário(a):Fulano/Caixa', 2, true, true ],
	[ 'artigo comum', 'Teste', 0, false, false ]
] ) {
	test( 'ER e transclusão: ' + nome + ( noinclude ? ' → <noinclude>' : ' → topo, sem <noinclude>' ), async () => {
		const texto = await proporER( marcar( title, ns, transcluida ) );

		if ( noinclude ) {
			assert.match( texto, /^<noinclude>\{\{ER\|[^}]*\}\}<\/noinclude>Conteúdo\.$/ );
		} else {
			assert.match( texto, /^\{\{ER\|[^}]*\}\}\nConteúdo\.$/ );
		}
	} );
}

test( 'ER e transclusão: a consulta de transclusão é da própria página, e uma só', async () => {
	const a = marcar( 'Predefinição:Exemplo', 10, false );

	await proporER( a );
	const q = a.consultas.filter( ( p ) => /embeddedin/.test( p.list || '' ) );

	assert.strictEqual( q.length, 1 );
	assert.strictEqual( q[ 0 ].eititle, 'Predefinição:Exemplo' );
	assert.strictEqual( String( q[ 0 ].eilimit ), '1' );
} );

test( 'useNoinclude: mesma regra para ER, ESR e consenso', () => {
	const { ronda } = criar( {} );

	assert.strictEqual( ronda.useNoinclude( { ns: 10, title: 'Predefinição:X' } ), true );
	assert.strictEqual( ronda.useNoinclude( { ns: 4, title: 'Wikipédia:Userbox/X' } ), true );
	assert.strictEqual( ronda.useNoinclude( { ns: 0, title: 'X', transcluded: true } ), true );
	assert.strictEqual( ronda.useNoinclude( { ns: 0, title: 'X', transcluded: false } ), false );
	assert.strictEqual( ronda.useNoinclude( { ns: 4, title: 'Wikipédia:Esplanada' } ), false );
} );
