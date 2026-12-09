/** Avisos em série no padrão Aviso-<tema><nível>: código, diff, descrição e marca da predefinição */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const SERIES = {
	generico: 'Aviso-genérico', vandalismo: 'Aviso-vandalismo', spam: 'Aviso-spam', publicidade: 'Aviso-publicidade',
	bpv: 'Aviso-bpv', teste: 'Aviso-teste', fontes: 'Aviso-cite fonte', ia: 'Aviso-IA', mocao: 'Aviso-moção',
	remocao: 'Aviso-remoção', tag: 'Aviso-tag', ataques: 'Aviso-ataque', forum: 'Aviso-fórum'
};

function item( ronda, id ) {
	return Array.from( ronda.catalog.warnings ).find( ( w ) => w.id === id );
}

test( 'as 13 séries usam Aviso-<tema><nível>, com página no 1 e dif=', () => {
	const { ronda } = criar();

	Object.keys( SERIES ).forEach( ( id ) => {
		const w = item( ronda, id );

		assert.ok( w, id );
		assert.strictEqual( ronda.warnings.seriesName( w ), SERIES[ id ], id );
		[ 1, 2, 3 ].forEach( ( n ) => {
			assert.ok( w.levels[ n ].startsWith( SERIES[ id ] + n + '|$pagina|' ), id + n );
			assert.ok( w.levels[ n ].endsWith( '|dif=$dif' ), id + n );
		} );
	} );
} );

test( 'build: parâmetros vazios no fim saem; diff e descrição entram quando há', () => {
	const { ronda } = criar();
	const spam = item( ronda, 'spam' );
	const gen = item( ronda, 'generico' );

	assert.strictEqual( ronda.warnings.build( spam, 2, { pagina: 'Artigo' } ), '{{subst:Aviso-spam2|Artigo}} ~~~~' );
	assert.strictEqual( ronda.warnings.build( spam, 3, { pagina: 'Artigo', dif: '//pt.wikipedia.org/w/index.php?diff=5' } ),
		'{{subst:Aviso-spam3|Artigo||dif=//pt.wikipedia.org/w/index.php?diff=5}} ~~~~' );
	assert.strictEqual( ronda.warnings.build( gen, 1, { pagina: 'Artigo' } ), '{{subst:Aviso-genérico1|Artigo}} ~~~~' );
	assert.strictEqual( ronda.warnings.build( gen, 1, { pagina: 'Artigo', descricao: 'datas trocadas' } ),
		'{{subst:Aviso-genérico1|Artigo|datas trocadas}} ~~~~' );
} );

test( 'signatureTime lê a data da assinatura da pt.wiki', () => {
	const { ronda } = criar();

	assert.strictEqual( ronda.warnings.signatureTime( ' [[Usuário:X|X]] 15h30min de 8 de dezembro de 2026 (UTC)' ),
		Date.UTC( 2026, 11, 8, 15, 30 ) );
	assert.ok( isNaN( ronda.warnings.signatureTime( 'sem data' ) ) );
} );

test( 'previous: lê a marca padronizada e fica com o nível mais alto dentro da janela', () => {
	const { ronda } = criar();
	const spam = item( ronda, 'spam' );
	const now = Date.UTC( 2026, 11, 8, 18, 0 );
	const sig = ( d ) => ' [[Usuário:P|P]] ' + d + ' (UTC)';
	const texto = [
		'== Spam em [[:A]] ==',
		'Texto.<!-- Substituído da Predefinição:Aviso-spam1 -->' + sig( '10h00min de 1 de dezembro de 2026' ),
		'== Spam ==',
		'Texto.<!-- Substituído da Predefinição:aviso-spam2 -->' + sig( '12h15min de 7 de dezembro de 2026' ),
		'== Outro ==',
		'Texto.<!-- Substituído da Predefinição:Aviso-spam3 -->' + sig( '09h00min de 1 de janeiro de 2025' ) // fora da janela
	].join( '\n' );
	const prev = ronda.warnings.previous( spam, [], texto, now, 30 );

	assert.deepStrictEqual( { ...prev }, { level: 2, time: Date.UTC( 2026, 11, 7, 12, 15 ), source: 'predefinicao' } );
} );

test( 'previous: marca de outra série não conta; espaço e sublinhado são equivalentes', () => {
	const { ronda } = criar();
	const fontes = item( ronda, 'fontes' );
	const now = Date.UTC( 2026, 11, 8, 18, 0 );
	const sig = ' 10h00min de 8 de dezembro de 2026 (UTC)';

	assert.strictEqual( ronda.warnings.previous( fontes, [], 'x<!-- Substituído da Predefinição:Aviso-spam3 -->' + sig, now, 30 ), null );
	assert.strictEqual( ronda.warnings.previous( fontes, [], 'x<!-- Substituído da Predefinição:Aviso-cite_fonte3 -->' + sig, now, 30 ).level, 3 );
} );

test( 'difUrl: só no diff ou na reversão, com o endereço completo', () => {
	const { ronda } = criar( { config: { wgServer: '//pt.wikipedia.org', wgScript: '/w/index.php' } } );

	assert.strictEqual( ronda.warnings.difUrl( { type: 'diff', newId: 42 } ), '//pt.wikipedia.org/w/index.php?diff=42' );
	assert.strictEqual( ronda.warnings.difUrl( { type: 'view', newId: 42 } ), '' );
	assert.strictEqual( ronda.warnings.difUrl( { type: 'diff', newId: null } ), '' );
} );

test( 'build: sem a marca oculta do Ronda; marca antiga ainda conta para o nível', () => {
	const { ronda } = criar();
	const vand = ronda.catalog.warnings.find( ( w ) => w.id === 'vandalismo' );
	const now = Date.UTC( 2026, 11, 8, 18, 0 );

	assert.doesNotMatch( ronda.warnings.build( vand, 2, { pagina: 'Artigo' }, { marker: true } ), /ronda-aviso/ );
	assert.strictEqual( ronda.warnings.previous( vand, [], 'x <!-- ronda-aviso:vandalismo:2:2026-12-05 -->', now, 30 ).level, 2 );
} );
