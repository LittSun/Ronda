/** Eliminação de discussões de usuário (PDU) e o sinal "sem aviso" da fila ER por regra */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const { criar } = require( './ambiente' );

const MODULOS = [ 'eliminar', 'eliminacao', 'rapida', 'consenso' ];

function pdu( title, relevante ) {
	return criar( {
		rights: [ 'edit', 'delete' ],
		config: { wgNamespaceNumber: 3, wgTitle: title, wgPageName: 'Usuário(a)_Discussão:' + title, wgRelevantUserName: relevante || null },
		ctx: { type: 'view', ns: 3, page: 'Usuário(a) Discussão:' + title, title: title, exists: true }
	} );
}

function disponiveis( a ) {
	return MODULOS.filter( ( id ) => a.ronda.getModule( id ).isAvailable( a.ronda.ctx ) );
}

test( 'PDU: regra pura', () => {
	const a = criar();

	assert.strictEqual( a.ronda.isKeptUserTalk( 3, 'Fulano', true ), true );
	assert.strictEqual( a.ronda.isKeptUserTalk( 3, 'Fulano/ArquivoErrado', true ), false, 'subpágina' );
	assert.strictEqual( a.ronda.isKeptUserTalk( 3, 'Ninguém', false ), false, 'usuário não existe' );
	assert.strictEqual( a.ronda.isKeptUserTalk( 2, 'Fulano', true ), false, 'só discussões' );
} );

test( 'PDU de usuário existente: sem eliminar nem propor; aberto por outro caminho, avisa', () => {
	const a = pdu( 'Fulano', 'Fulano' );

	assert.deepStrictEqual( disponiveis( a ), [] );
	a.ronda.getModule( 'eliminar' ).open( a.ronda.ctx );
	assert.match( a.notificacoes.join( ' ' ), /discussão de um usuário que existe/ );
} );

test( 'PDU de IP: também fica', () => {
	assert.deepStrictEqual( disponiveis( pdu( '192.0.2.1', null ) ), [] );
} );

test( 'PDU de usuário que não existe e subpágina de PDU: eliminar e propor ficam disponíveis', () => {
	assert.ok( disponiveis( pdu( 'Ninguém', null ) ).includes( 'eliminar' ) );
	const sub = disponiveis( pdu( 'Fulano/ArquivoErrado', 'Fulano' ) );

	assert.ok( sub.includes( 'eliminar' ) );
	assert.ok( sub.includes( 'consenso' ) );
} );

test( 'Fila ER: "sem aviso ao criador" só nas regras em que o aviso é obrigatório', () => {
	const a = criar();
	const L = a.ronda.lists;
	const sem = ( rule ) => Array.from( L.erSignalsFor( 'X', { warned: {} }, rule ), ( s ) => s.text );

	assert.strictEqual( L.speedyWarnMode( 'A4' ), 'required' );
	assert.strictEqual( L.speedyWarnMode( 'g7' ), 'none' );
	assert.strictEqual( L.speedyWarnMode( 'C1' ), 'on' );
	assert.deepStrictEqual( sem( 'A4' ), [ 'sem aviso ao criador' ] );
	assert.deepStrictEqual( sem( 'G7' ), [] );
	assert.deepStrictEqual( sem( 'R2' ), [] );
	assert.deepStrictEqual( sem( 'D1' ), [] );
	assert.deepStrictEqual( Array.from( L.erSignalsFor( 'X', { warned: { X: true } }, 'G7' ), ( s ) => s.text ), [ 'aviso numa discussão de usuário' ] );
} );
