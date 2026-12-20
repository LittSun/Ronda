/** Painéis Informações e Usuário: conteúdo e pré-carregamento */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

function ambienteInfo( o ) {
	o = o || {};
	return criar( {
		rights: [ 'edit', 'patrol', 'deletedhistory' ],
		ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true },
		ajax: ( x ) => ( /pageviews/.test( x.url ) ? { items: [ { views: 100 }, { views: 23 } ] }
			: /wikidata/.test( x.url ) ? { entities: o.wd ? { [ o.wd ]: { id: o.wd } } : { '-1': { missing: '' } } } : undefined ),
		responder: ( p ) => {
			if ( p.prop === 'revisions|templates' ) {
				return { query: { pages: [ { title: 'Teste', revisions: [ { size: 1234, slots: { main: { content: 'Texto curto sobre [[Algo]].' } } } ],
					templates: [ { title: 'Predefinição:Sem-fontes' } ] } ] } };
			}
			if ( p.list === 'categorymembers' ) {
				return { query: { categorymembers: p.cmtype === 'page' ? [ { title: 'Predefinição:Sem-fontes' } ] : [] } };
			}
			if ( p.list === 'recentchanges' ) {
				return { query: { recentchanges: [ { type: 'new', rcid: 99 }, { type: 'edit', rcid: 100 } ] } };
			}
			if ( p.prop === 'revisions|contributors' ) {
				return { query: { pages: [ { title: 'Teste', revisions: [ { user: 'Criador', timestamp: '2026-11-01T10:00:00Z' } ],
					contributors: [ { name: 'A' }, { name: 'B' } ], anoncontributors: 1 } ] } };
			}
			if ( p.prop === 'revisions' && p.rvprop === 'ids' ) {
				return { query: { pages: [ { title: 'Teste', revisions: [ {}, {}, {} ] } ] } };
			}
			if ( p.prop === 'deletedrevisions' ) {
				return { query: { pages: [ { title: 'Teste', deletedrevisions: [ {} ] } ] } };
			}
			if ( /info\|revisions\|categories/.test( p.prop || '' ) ) {
				return normalizar( o, { query: {
					pages: [ { title: 'Teste', ns: 0, pageid: 1, lastrevid: 10, length: 1234, watchers: 5,
						protection: [ { type: 'edit', level: 'autoconfirmed', expiry: 'infinity' } ],
						revisions: [ { timestamp: '2026-11-20T10:00:00Z', user: 'Ultimo' } ],
						templates: [ { title: 'Predefinição:Sem-fontes' } ], langlinks: [ {}, {} ],
						pageprops: o.semItem ? {} : { wikibase_item: 'Q1' }, categories: [ { title: 'Categoria:X' } ] },
					{ title: 'Wikipédia:Páginas para eliminar/Teste', missing: true } ],
					logevents: o.del ? [ { action: 'delete', type: 'delete', timestamp: '2022-08-16T03:01:00Z', user: 'Admin',
						comment: 'ESR - [[WP:ESR|Eliminação semirrápida]]', parsedcomment: 'ESR - <a href="/wiki/WP:ESR" title="WP:ESR">Eliminação semirrápida</a>' } ] : [],
					backlinks: [] } } );
			}
		}
	} );
}

/** Como a API responde a um título pedido sem a maiúscula: com "normalized", e a PE primeiro */
function normalizar( o, r ) {
	if ( o.norm ) {
		r.query.pages.reverse();
		r.query.normalized = [ { from: 'teste', to: 'Teste' },
			{ from: 'Wikipédia:Páginas para eliminar/teste', to: 'Wikipédia:Páginas para eliminar/Teste' } ];
	}
	return r;
}

test( 'Informações: título digitado sem a maiúscula (paleta) acha a página pelo título normalizado', async () => {
	const a = ambienteInfo( { norm: true } );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'info' ).open( { type: 'view', ns: 0, page: 'teste', title: 'teste', exists: true } );
	await a.ate( () => /\S/.test( a.$( '#ronda-toolbar' ).text() ) && !/Carregando…/.test( a.$( '#ronda-toolbar' ).text() ) );
	await a.esperar();
	const t = a.$( '#ronda-toolbar' ).text();

	assert.doesNotMatch( t, /A página não existe/ );
	assert.match( t, /edição: autoconfirmados/ );
} );

test( 'Informações: proteção, criação, editores, manutenção, ligações, patrulha e público', async () => {
	const a = ambienteInfo();

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'info' ).open( a.ronda.ctx );
	// Espera o painel sair do "Carregando…" (tempo fixo falhava no CI, mais lento)
	await a.ate( () => /\S/.test( a.$( '#ronda-toolbar' ).text() ) && !/Carregando…/.test( a.$( '#ronda-toolbar' ).text() ) );
	await a.esperar();
	const t = a.$( '#ronda-toolbar' ).text();

	assert.match( t, /edição: autoconfirmados \(sem prazo\)/ );
	assert.match( t, /por Criador em/ );
	assert.match( t, /Total: 3/ );
	assert.match( t, /Editores: 3 \(1 IPs\)/ );
	assert.match( t, /Sem fontes/ );
	assert.match( t, /órfã/ );
	assert.match( t, /em 2 outras línguas/ );
	assert.match( t, /Q1/ );
	assert.match( t, /página nova não patrulhada/ );
	assert.match( t, /1 edição não patrulhada/ );
	assert.match( t, /123 visualizações/ );
	assert.match( t, /estimada automaticamente: 1/ );
	assert.match( t, /para a 2 falta: .*ligações internas \(1; ≥ 10\)/ );
	assert.match( t, /marcar como patrulhada/ );
} );

test( 'Informações: o pré-carregamento faz as consultas uma vez só', async () => {
	const a = ambienteInfo();
	const mod = a.ronda.getModule( 'info' );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	// Espera o pré-carregamento terminar de fato (antes: 60 ms fixos, que sob carga liam
	// a contagem antes das consultas encadeadas, como a da qualidade automática)
	await new Promise( ( ok ) => mod.prefetch( a.ronda.ctx ).then( ok ) );
	const antes = a.consultas.length;

	mod.open( a.ronda.ctx );
	await a.ate( () => /por Criador/.test( a.$( '#ronda-toolbar' ).text() ) );
	assert.ok( antes > 0 );
	assert.strictEqual( a.consultas.length, antes, 'abrir não repete as consultas' );
	assert.match( a.$( '#ronda-toolbar' ).text(), /por Criador/ );
} );

test( 'Informações: marcar como patrulhada envia o rcid da página nova', async () => {
	const a = ambienteInfo();

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'info' ).open( a.ronda.ctx );
	// Espera o painel sair do "Carregando…" (tempo fixo falhava no CI, mais lento)
	await a.ate( () => /\S/.test( a.$( '#ronda-toolbar' ).text() ) && !/Carregando…/.test( a.$( '#ronda-toolbar' ).text() ) );
	await a.esperar();
	a.$( '#ronda-toolbar a:contains("marcar como patrulhada")' ).trigger( 'click' );
	await a.esperar();
	assert.deepStrictEqual( a.escritas( 'patrol' ).map( ( c ) => c.rcid ), [ 99 ] );
} );

test( 'Informações nas contribuições: só o usuário, com pré-carregamento', async () => {
	const a = criar( {
		rights: [ 'edit' ],
		ctx: { type: 'contribs', ns: -1, page: 'Especial:Contribuições/Fulano', targetUser: 'Fulano' },
		responder: ( p ) => ( p.list === 'users|usercontribs' ? { query: { users: [ { name: 'Fulano', editcount: 5, groups: [ 'user' ] } ], usercontribs: [] } } : undefined )
	} );
	const mod = a.ronda.getModule( 'info' );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	await new Promise( ( ok ) => mod.prefetch( a.ronda.ctx ).then( ok ) );
	const antes = a.consultas.length;

	mod.open( a.ronda.ctx );
	await a.ate( () => /Edições: 5/.test( a.$( '#ronda-toolbar' ).text() ) );
	assert.ok( antes > 0 );
	assert.strictEqual( a.consultas.length, antes );
	assert.match( a.$( '#ronda-toolbar' ).text(), /Edições: 5/ );
} );

test( 'Informações numa página de usuário: página e usuário juntos, usuário primeiro', async () => {
	const a = criar( {
		rights: [ 'edit' ],
		ctx: { type: 'view', ns: 2, page: 'Usuário(a):Fulano', title: 'Fulano', exists: true, targetUser: 'Fulano' },
		responder: ( p ) => {
			if ( /info\|revisions\|categories/.test( p.prop || '' ) ) {
				return { query: { pages: [ { title: 'Usuário(a):Fulano', ns: 2, pageid: 7, length: 321, revisions: [ { timestamp: '2026-11-20T10:00:00Z', user: 'Fulano' } ] } ] } };
			}
			if ( p.list === 'users|usercontribs' ) {
				return { query: { users: [ { name: 'Fulano', editcount: 5, groups: [ 'user' ] } ], usercontribs: [] } };
			}
		}
	} );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	assert.ok( a.ronda.getModule( 'info' ).isAvailable( a.ronda.ctx ) );
	assert.strictEqual( a.ronda.getModule( 'usuario' ), null, 'sem botão Usuário separado' );
	a.ronda.getModule( 'info' ).open( a.ronda.ctx );
	// Espera o painel sair do "Carregando…" (tempo fixo falhava no CI, mais lento)
	await a.ate( () => /\S/.test( a.$( '#ronda-toolbar' ).text() ) && !/Carregando…/.test( a.$( '#ronda-toolbar' ).text() ) );
	await a.esperar();
	const t = a.$( '#ronda-toolbar' ).text();

	assert.match( t, /Usuário: Fulano/ );
	assert.match( t, /Edições: 5/ );
	assert.match( t, /Página: Usuário\(a\):Fulano/ );
	assert.match( t, /321 bytes/ );
	assert.ok( t.indexOf( 'Usuário: Fulano' ) < t.indexOf( 'Página:' ), 'usuário antes da página' );
} );

test( 'Informações num artigo: só a página', async () => {
	const a = criar( { ctx: { type: 'view', ns: 0, page: 'Teste', title: 'Teste', exists: true } } );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'info' ).open( a.ronda.ctx );
	await a.esperar( 60 );
	assert.doesNotMatch( a.$( '#ronda-toolbar' ).text(), /Usuário:/ );
} );

test( 'Informações numa página eliminada: quem, por quê, quantas vezes, o que havia e o que ainda aponta', async () => {
	const a = criar( {
		rights: [ 'edit', 'deletedhistory' ],
		ctx: { type: 'view', ns: 0, page: 'Apagada', title: 'Apagada', exists: false },
		responder: ( p ) => {
			if ( p.list === 'logevents' && p.letype === 'create' ) {
				return { query: { logevents: [ { action: 'create', user: 'Beltrano', timestamp: '2026-11-26T17:31:00Z' } ] } };
			}
			if ( p.prop === 'deletedrevisions' ) {
				return { query: { pages: [ { title: 'Apagada', deletedrevisions: [
					{ user: 'Fulano', timestamp: '2026-11-26T12:00:00Z', parentid: 2 },
					{ user: 'Beltrano', timestamp: '2026-11-25T12:00:00Z', parentid: 0 },
					{ user: 'Fulano', timestamp: '2026-11-24T12:00:00Z', parentid: 0 } ] } ] } };
			}
			if ( /info\|revisions\|categories/.test( p.prop || '' ) ) {
				return { query: {
					pages: [ { title: 'Apagada', ns: 0, missing: true }, { title: 'Wikipédia:Páginas para eliminar/Apagada', pageid: 5 } ],
					logevents: [
						{ action: 'delete', user: 'Admin', timestamp: '2026-11-26T17:44:00Z', comment: 'ER: [[WP:ER#A1|A1]]', parsedcomment: 'ER: <a href="/wiki/WP:ER#A1">A1</a>' },
						{ action: 'restore', user: 'Admin', timestamp: '2026-11-20T10:00:00Z' },
						{ action: 'delete', user: 'Outro', timestamp: '2026-11-10T10:00:00Z' } ],
					backlinks: [ { title: 'X' } ] } };
			}
		}
	} );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'info' ).open( a.ronda.ctx );
	await a.ate( () => /Eliminada em/.test( a.$( '#ronda-toolbar' ).text() ) );
	const t = a.$( '#ronda-toolbar' ).text();

	assert.match( t, /Eliminada em .* por Admin/ );
	assert.match( t, /ER: A1/ );
	assert.strictEqual( a.$( '#ronda-toolbar a[href="/wiki/WP:ER#A1"]' ).length, 1 );
	assert.match( t, /2 eliminações, 1 restauro/ );
	assert.match( t, /discussão de eliminação/ );
	assert.match( t, /por Beltrano em/, 'quem criou a última versão, não a primeira' );
	assert.match( t, /Última edição: Fulano em/ );
	assert.match( t, /Edições eliminadas: 3/ );
	assert.match( t, /Editores: 2/ );
	assert.match( t, /ainda há ligações para cá/ );
} );

test( 'Informações: sem o item nas propriedades da página, confere no Wikidata (item não registrado → purgar; sem item → procurar)', async () => {
	let a = ambienteInfo( { semItem: true, wd: 'Q42' } );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'info' ).open( a.ronda.ctx );
	await a.ate( () => /Q42/.test( a.$( '#ronda-toolbar' ).text() ) );
	let t = a.$( '#ronda-toolbar' ).text();
	assert.match( t, /Q42 \(a página ainda não registrou o item; purgar\)/ );
	assert.doesNotMatch( t, /sem item ligado/ );

	a = ambienteInfo( { semItem: true } );
	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'info' ).open( a.ronda.ctx );
	await a.ate( () => /sem item ligado/.test( a.$( '#ronda-toolbar' ).text() ) );
	await a.esperar();
	t = a.$( '#ronda-toolbar' ).text();
	assert.match( t, /sem item ligado no Wikidata \(procurar\)/ );
} );

test( 'Informações: o motivo da eliminação anterior, na recriação, vem com as ligações', async () => {
	const a = ambienteInfo( { del: true } );

	a.$( 'body' ).append( '<div id="ronda-toolbar"></div>' );
	a.ronda.getModule( 'info' ).open( a.ronda.ctx );
	const links = () => a.$( '#ronda-toolbar a' ).filter( ( i, el ) => a.$( el ).text() === 'Eliminação semirrápida' ).length;
	await a.ate( () => links() >= 1 );
	const $a = a.$( '#ronda-toolbar a' ).filter( ( i, el ) => a.$( el ).text() === 'Eliminação semirrápida' );
	assert.strictEqual( $a.attr( 'href' ), '/wiki/WP:ESR' );
	assert.doesNotMatch( a.$( '#ronda-toolbar' ).text(), /\[\[WP:ESR/ );
} );
