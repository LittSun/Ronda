/** Funções puras: escape de parâmetros, leitura de predefinições, substituições e textos do painel */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const { ronda } = criar();

test( 'templateSafe: barras soltas viram {{!}}; as de ligações e predefinições ficam', () => {
	assert.strictEqual( ronda.templateSafe( 'a|b' ), 'a{{!}}b' );
	assert.strictEqual( ronda.templateSafe( '{{User|Fulano}}' ), '{{User|Fulano}}' );
	assert.strictEqual( ronda.templateSafe( '[[WP:FF|fiáveis]] e x|y' ), '[[WP:FF|fiáveis]] e x{{!}}y' );
} );

test( 'templateSafe: "}}" solto não fecha a predefinição (SEC-11)', () => {
	assert.strictEqual( ronda.templateSafe( 'e }} solto' ), 'e &#125;&#125; solto' );
	assert.strictEqual( ronda.templateSafe( '{{a}} }}' ), '{{a}} &#125;&#125;' );
} );

test( 'templateParams: lê parâmetros com ligações e predefinições aninhadas', () => {
	const t = '{{ER|A4|2=[[Usuário(a):R|R]] ([[Usuário(a) Discussão:R|discussão]])|3=Sem fontes [[WP:FF|fiáveis]] e {{x|y}}.}}';

	assert.deepStrictEqual( JSON.parse( JSON.stringify( ronda.templateParams( t, 'ER' ) ) ), {
		1: 'A4',
		2: '[[Usuário(a):R|R]] ([[Usuário(a) Discussão:R|discussão]])',
		3: 'Sem fontes [[WP:FF|fiáveis]] e {{x|y}}.'
	} );
	assert.strictEqual( ronda.templateParams( '{{ERRO|x}}', 'ER' ), null );
} );

test( 'literal: texto do usuário com $ entra como está (SEC-10)', () => {
	assert.strictEqual( 'por $1'.replace( /\$1/g, ronda.literal( 'Usuário$&Teste' ) ), 'por Usuário$&Teste' );
	assert.strictEqual( ronda.quick.summary( 'Revertidas edições de $2', 'A', 'B$1C', 1, '' ), 'Revertidas edições de B$1C' );
} );

test( 'Verificação: caso aberto pela lista da página principal e contagem das categorias de fantoches', () => {
	const u = ronda.userInfo;
	// Objetos criados na janela do jsdom têm outro protótipo: compara como objetos comuns
	const comum = ( o ) => JSON.parse( JSON.stringify( o ) );
	const principal = '= Investigações em andamento =\n{|\n'
		+ '<!--{{Wikipédia:Pedidos a verificadores/Listar|Usuário Exemplo|~~~~~}}-->\n|-\n'
		+ '{{Wikipédia:Pedidos a verificadores/Listar|Sssluz|06h23min de 7 de novembro de 2026 (UTC)}}\n'
		+ '{{Wikipédia:Pedidos a verificadores/Listar|Mayra Novaes|05h08min de 29 de novembro de 2026 (UTC)  <small>(inserido por VerificaBot)<small>}}\n'
		+ '|}\n\n= Investigações encerradas recentemente =\n{{Wikipédia:Pedidos a verificadores/Listar|Antigo|1 de janeiro de 2026}}\n';
	const t = u.sockTitles( 'mayra_Novaes' );

	assert.deepStrictEqual( comum( u.openCases( principal ) ), { Sssluz: '7 de novembro de 2026', 'Mayra Novaes': '29 de novembro de 2026' } );
	assert.strictEqual( t.confirmed, 'Categoria:!Fantoches de Mayra Novaes' );
	assert.strictEqual( t.suspected, 'Categoria:!Fantoches suspeitos de Mayra Novaes' );

	const paginas = [
		{ title: 'Wikipédia:Pedidos a verificadores/Caso/Mayra Novaes' },
		{ title: 'Categoria:!Fantoches de Mayra Novaes', categoryinfo: { pages: 46 } },
		// Categoria sem página, mas com membros: a contagem vale
		{ title: 'Categoria:!Fantoches suspeitos de Mayra Novaes', missing: true, categoryinfo: { pages: 7 } }
	];
	assert.deepStrictEqual( comum( u.sockInfo( 'Mayra Novaes', paginas, principal ) ),
		{ 'case': { title: 'Wikipédia:Pedidos a verificadores/Caso/Mayra Novaes', open: true, since: '29 de novembro de 2026' }, confirmed: 46, suspected: 7 } );
	// Caso fora de "em andamento": encerrado; sem a página principal: não se sabe
	assert.strictEqual( u.sockInfo( 'Mayra Novaes', paginas, '= Investigações em andamento =\n' ).case.open, false );
	assert.strictEqual( u.sockInfo( 'Mayra Novaes', paginas, null ).case.open, null );
	// Sem caso nem categorias
	assert.deepStrictEqual( comum( u.sockInfo( 'Outro', [ { title: 'Wikipédia:Pedidos a verificadores/Caso/Outro', missing: true } ], principal ) ),
		{ 'case': null, confirmed: 0, suspected: 0 } );
	// "Usuário Exemplo" só aparece em comentário; "Antigo" está nas encerradas
	assert.ok( !( 'Usuário Exemplo' in u.openCases( principal ) ) && !( 'Antigo' in u.openCases( principal ) ) );
} );

test( 'durationText: durações do registro em português', () => {
	const d = ronda.userInfo.durationText;

	assert.strictEqual( d( '3 weeks' ), '3 semanas' );
	assert.strictEqual( d( '1 week 2 days' ), '1 semana e 2 dias' );
	assert.strictEqual( d( 'infinite' ), 'sem prazo' );
	assert.strictEqual( d( '31 hours' ), '31 horas' );
} );

test( 'quick.plan: recusa se a última edição não é do usuário', () => {
	const p = ronda.quick.plan( [ { user: 'Outro', revid: 3 }, { user: 'X', revid: 2 } ], 'X' );

	assert.strictEqual( p.ok, false );
	assert.ok( ronda.quick.plan( [ { user: 'X', revid: 3 }, { user: 'Y', revid: 2 } ], 'X' ).ok );
} );
