/**
 * Publicação automática (ferramentas/publicar-wiki.js): só grava em subpáginas do domínio
 * Usuário e em Wikipédia:Scripts/Ronda (e subpáginas). O gadget (MediaWiki:Gadget-*) nunca é publicado pelo CI, mesmo com RONDA_BASE
 * apontando para lá: a publicação para antes de entrar na wiki.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const path = require( 'path' );
const { spawnSync } = require( 'child_process' );
const { permitido } = require( '../ferramentas/destino' );

test( 'Destino: subpáginas do domínio Usuário e Wikipédia:Scripts/Ronda com as subpáginas', () => {
	for ( const t of [ 'Usuário:Little Sunshine/Scripts/Ronda-core.js', 'Usuário:Little Sunshine/Ronda', 'User:X/a.js',
		'Wikipédia:Scripts/Ronda', 'Wikipédia:Scripts/Ronda/Changelog', 'Wikipédia:Scripts/Ronda/Patrulha' ] ) {
		assert.ok( permitido( t ), t );
	}
	for ( const t of [ 'MediaWiki:Gadget-Ronda-core.js', 'MediaWiki:Gadgets-definition', 'MediaWiki:Gadget-Ronda', 'Wikipédia:Esplanada',
		'Wikipédia:Rondas', 'Wikipédia:Ronda', 'Wikipédia:Ronda/Changelog', 'Wikipédia:Scripts/FastButtons', 'Wikipédia Discussão:Scripts/Ronda', 'Usuário:Little Sunshine', 'Predefinição:Ronda', '', null ] ) {
		assert.ok( !permitido( t ), String( t ) );
	}
} );

function publicar( env, pasta ) {
	return spawnSync( process.execPath, [ path.join( __dirname, '..', 'ferramentas', 'publicar-wiki.js' ) ].concat( pasta ? [ pasta ] : [] ), {
		env: Object.assign( {}, process.env, { WIKI_BOT_USER: '', WIKI_BOT_PASSWORD: '', WIKI_API: 'http://127.0.0.1:9/api.php' }, env ),
		encoding: 'utf8'
	} );
}

test( 'Publicação: com destino no domínio MediaWiki, para antes de entrar na wiki', () => {
	for ( const env of [ { RONDA_BASE: 'MediaWiki:Gadget-' }, { RONDA_DOC_PAGE: 'MediaWiki:Gadget-Ronda' } ] ) {
		const r = publicar( Object.assign( { WIKI_BOT_USER: 'X@Y', WIKI_BOT_PASSWORD: 'nao-usada' }, env ) );

		assert.notStrictEqual( r.status, 0 );
		assert.match( r.stderr + r.stdout, /fora das páginas permitidas/ );
		assert.doesNotMatch( r.stderr + r.stdout, /ECONNREFUSED|login/i, 'nem tentou entrar' );
	}
} );

test( 'Publicação: com os destinos padrão, segue normalmente (sem segredos, não publica nada)', () => {
	const r = publicar( {} );

	assert.strictEqual( r.status, 0, r.stderr );
	assert.match( r.stdout, /nada foi publicado/ );
} );

test( 'Documentação: só em versão fechada, a menos que pedida', () => {
	const { publicaDocumentacao } = require( '../ferramentas/publicar-wiki' );

	assert.strictEqual( publicaDocumentacao( '1.1.0', 'auto' ), true );
	assert.strictEqual( publicaDocumentacao( '1.1.0-beta.2', 'auto' ), false, 'versão de teste: só o canal de testes' );
	assert.strictEqual( publicaDocumentacao( '1.1.0-beta.2', undefined ), false, 'auto é o padrão' );
	assert.strictEqual( publicaDocumentacao( '1.1.0-beta.2', 'sim' ), true, 'pedida no workflow' );
	assert.strictEqual( publicaDocumentacao( '1.1.0', 'nao' ), false );
} );

test( 'Publicação de uma versão de teste: avisa que a documentação fica como está', () => {
	const fs = require( 'fs' );
	const os = require( 'os' );
	const pasta = fs.mkdtempSync( path.join( os.tmpdir(), 'ronda-pub-' ) );

	try {
		fs.writeFileSync( path.join( pasta, 'Ronda-Versao.wiki' ), '1.1.0-beta.1' );
		let r = publicar( {}, pasta );
		assert.strictEqual( r.status, 0, r.stderr );
		assert.match( r.stdout, /Versão de teste 1\.1\.0-beta\.1: só o canal de testes/ );

		r = publicar( { PUBLICAR_DOC: 'sim' }, pasta );
		assert.doesNotMatch( r.stdout, /só o canal de testes/ );

		fs.writeFileSync( path.join( pasta, 'Ronda-Versao.wiki' ), '1.1.0' );
		r = publicar( {}, pasta );
		assert.doesNotMatch( r.stdout, /só o canal de testes/, 'versão fechada publica tudo' );
	} finally {
		fs.rmSync( pasta, { recursive: true, force: true } );
	}
} );
