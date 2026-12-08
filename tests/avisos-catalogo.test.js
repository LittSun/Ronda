/** Catálogo de avisos: ids únicos e as predefinições da WP:AU que não estão obsoletas */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

test( 'cada aviso tem um id próprio (favoritos e marca oculta dependem dele)', () => {
	const { ronda } = criar();
	const ids = Array.from( ronda.catalog.warnings, ( w ) => w.id );
	const repetidos = ids.filter( ( id, i ) => ids.indexOf( id ) !== i );

	assert.deepStrictEqual( repetidos, [] );
} );

test( 'as predefinições não obsoletas da WP:AU estão no catálogo', () => {
	const { ronda } = criar();
	const codigos = Array.from( ronda.catalog.warnings, ( w ) => ( w.code || Object.values( w.levels || {} ).join( ' ' ) ).toLowerCase() ).join( '\n' );
	const wpau = [ 'Aviso-ligações internas', 'Av-cr', 'Pab', 'Av-página pessoal', 'Aviso-R3R', 'Aviso-LD-movido',
		'Aviso-LD-removido', 'Vote', 'Aviso-rede social', 'Aviso-comentários', 'Aviso-voto', 'Aviso-justificar', 'Aviso-med',
		'Bloqueio por supressão', 'Bloqueio por verificação', 'Bloqueio por verificação-conta', 'Bloqueio por verificação-faixa',
		'IP partilhado', 'Aviso-ER-novato', 'Aviso-matrad', 'Aviso-EC-criador', 'Aviso-assinatura-ER', 'Novapredef' ];

	assert.deepStrictEqual( wpau.filter( ( t ) => !codigos.includes( t.toLowerCase() ) ), [] );
} );

test( 'avisos novos sem seção própria levam um título de seção', () => {
	const { ronda } = criar();
	const semSecao = [ 'lig-internas', 'av-assinatura-er', 'novapredef', 'vote', 'bloqueio-cu', 'bloqueio-cu-faixa', 'bloqueio-cu-conta', 'bloqueio-supressao' ];

	semSecao.forEach( ( id ) => {
		const w = Array.from( ronda.catalog.warnings ).find( ( x ) => x.id === id );

		assert.ok( w && w.header, id );
	} );
} );
