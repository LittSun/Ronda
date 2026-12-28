/**
 * Gera os arquivos para colar na wiki a partir do código do repositório.
 *
 * Para cada arquivo do Ronda:
 * - tira os comentários (o código continua igual; a análise é feita pelo acorn,
 *   então textos dentro de strings e expressões regulares não são tocados);
 * - acrescenta o cabeçalho da wiki: @target (sempre o carregador), a descrição,
 *   a ligação para a documentação, as ligações para todos os arquivos e o <nowiki>
 *   (no CSS, as mesmas linhas como comentários de CSS);
 * - confere se o resultado continua sendo JavaScript válido.
 * Também grava, em gadget/, o Ronda como gadget (ver gadget() abaixo):
 * - Gadget-<arquivo>, o conteúdo de cada página MediaWiki:Gadget-<arquivo>;
 * - Gadgets-definition.txt, as linhas para MediaWiki:Gadgets-definition;
 * - Gadget-Ronda.txt, a descrição exibida nas preferências (MediaWiki:Gadget-Ronda).
 * E ainda:
 * - Ronda-Versao.wiki, com a versão de ronda.version;
 * - Ronda-Changelog.wiki, o CHANGELOG.md convertido em wikitexto (cada versão
 *   com uma âncora de mesmo nome, ex.: [[/Changelog#0.7.13]]);
 * - Ronda-Documentacao.wiki, docs/documentacao.wiki com a versão da infobox
 *   atualizada e ligada ao histórico;
 * - Ronda-Doc-<arquivo>.wiki, as subpáginas da documentação (docs/paginas/*.wiki,
 *   listadas em docs/paginas/paginas.json, com %RONDA_VERSAO% trocado pela versão),
 *   e Ronda-Doc-paginas.json, a lista delas
 *   para a publicação.
 *
 * Uso (na raiz do repositório):  npm install && npm run wiki
 *   ou: node ferramentas/gerar-wiki.js [pasta de saída]   (padrão: wiki/ na raiz)
 * Opções (variáveis de ambiente):
 *   RONDA_BASE   prefixo das páginas (padrão: "Usuário:Little Sunshine/Scripts/")
 *   RONDA_DOC    página de documentação (padrão: "Wikipédia:Scripts/Ronda")
 */
'use strict';

const fs = require( 'fs' );
const path = require( 'path' );
const crypto = require( 'crypto' );
let acorn;

try {
	acorn = require( 'acorn' );
} catch ( e ) {
	console.error( 'Falta o acorn. Rode antes, na raiz do repositório: npm install' );
	process.exit( 1 );
}

const root = path.resolve( __dirname, '..' );
const dir = path.join( root, 'src' );
const out = path.resolve( root, process.argv[ 2 ] || 'wiki' );
const BASE = process.env.RONDA_BASE || 'Usuário:Little Sunshine/Scripts/';
const DOC = process.env.RONDA_DOC || 'Wikipédia:Scripts/Ronda';

// Ordem do carregador; a descrição vai na segunda linha do cabeçalho
const FILES = {
	'Ronda-loader.js': 'Ronda — carregador',
	'Ronda-mensagens.js': 'Ronda — mensagens de interface',
	'Ronda-core.js': 'Ronda — núcleo',
	'Ronda-catalogo.js': 'Ronda — catálogos',
	'Ronda-patrulha.js': 'Ronda — patrulha (Reverter, Avisar, Usuário, Listar, reversão rápida)',
	'Ronda-paginas.js': 'Ronda — páginas (Manutenção, ER, ESR, Consenso, Mover, #R, Esboço, Fusão, Busca, PetScan, Informações, Pedido, Não assinou)',
	'Ronda-admin.js': 'Ronda — administração (Eliminar, Desligar, Proteger, Bloquear, Restaurar, Lote)',
	'Ronda.css': 'Ronda — estilo'
};

const PARSE = { ecmaVersion: 2020, allowHashBang: true };

function tidy( text ) {
	return text.split( '\n' ).map( ( l ) => l.replace( /[ \t]+$/, '' ) ).join( '\n' )
		.replace( /\n{3,}/g, '\n\n' ).trim();
}

/** Tira os comentários; linhas que só tinham comentário somem por inteiro */
function stripJs( code, name ) {
	const ranges = [];
	let res = code;

	acorn.parse( code, Object.assign( {}, PARSE, {
		onComment: ( block, text, start, end ) => ranges.push( [ start, end ] )
	} ) );

	ranges.sort( ( a, b ) => b[ 0 ] - a[ 0 ] ).forEach( ( [ s, e ] ) => {
		const lineStart = res.lastIndexOf( '\n', s - 1 ) + 1;
		let lineEnd = res.indexOf( '\n', e );

		if ( lineEnd === -1 ) {
			lineEnd = res.length;
		}
		if ( !res.slice( lineStart, s ).trim() && !res.slice( e, lineEnd ).trim() ) {
			res = res.slice( 0, lineStart ) + res.slice( Math.min( lineEnd + 1, res.length ) );
		} else {
			res = res.slice( 0, s ).replace( /[ \t]+$/, '' ) + res.slice( e );
		}
	} );

	try {
		acorn.parse( res, PARSE );
	} catch ( e ) {
		throw new Error( name + ': o código ficou inválido depois de tirar os comentários (' + e.message + ')' );
	}
	return tidy( res );
}

function stripCss( code ) {
	return tidy( code.replace( /\/\*[\s\S]*?\*\//g, '' ) );
}

// Documentação e ligações entre os arquivos, no formato de comentário de cada linguagem
const linkLines = [ 'Documentação: [[' + DOC + ']]' ].concat( Object.keys( FILES ).map( ( f ) => '[[' + BASE + f + ']]' ) );
const links = linkLines.map( ( l ) => '// ' + l + '\n' ).join( '' );
const cssLinks = linkLines.map( ( l ) => '/* ' + l + ' */\n' ).join( '' );
const target = BASE + 'Ronda-loader.js';

fs.mkdirSync( out, { recursive: true } );

// Código de cada arquivo (// @ronda-codigo) e, no núcleo, os códigos que ele espera dos demais
// (// @ronda-arquivos): o carregador percebe arquivos de versões diferentes. O código vem do
// conteúdo, para um arquivo que não mudou continuar igual (e não ser publicado de novo).
const hashes = {};

Object.keys( FILES ).filter( ( f ) => f.endsWith( '.js' ) && f !== 'Ronda-loader.js' && f !== 'Ronda-core.js' ).forEach( ( f ) => {
	hashes[ f ] = crypto.createHash( 'sha1' ).update( stripJs( fs.readFileSync( path.join( dir, f ), 'utf8' ), f ) ).digest( 'hex' ).slice( 0, 10 );
} );

function stamp( f ) {
	return f === 'Ronda-core.js' ? '// @ronda-arquivos ' + Object.keys( hashes ).map( ( h ) => h + '=' + hashes[ h ] ).join( ' ' ) + '\n'
		: hashes[ f ] ? '// @ronda-codigo ' + hashes[ f ] + '\n' : '';
}

Object.keys( FILES ).forEach( ( f ) => {
	const src = path.join( dir, f );
	let code, text;

	if ( !fs.existsSync( src ) ) {
		throw new Error( 'Arquivo ausente: ' + f );
	}
	code = fs.readFileSync( src, 'utf8' );

	if ( f.endsWith( '.css' ) ) {
		text = '/* @target ' + target + ' */\n/* ' + FILES[ f ] + ' */\n' + cssLinks + '/* <nowiki> */\n'
			+ stripCss( code ) + '\n/* </nowiki> */\n';
	} else {
		text = '// @target ' + target + '\n// ' + FILES[ f ] + '\n' + stamp( f ) + links
			+ '//<nowiki>\n' + stripJs( code, f ) + '\n//</nowiki>\n';
		acorn.parse( text, PARSE );
	}

	fs.writeFileSync( path.join( out, f ), text );
	console.log( f.padEnd( 20 ) + String( code.length ).padStart( 7 ) + ' → ' + text.length );
} );

/**
 * Gadget: um gadget visível ("Ronda", só a partida) e gadgets ocultos para o resto, para
 * que um arquivo com erro não impeça os demais (pelo carregador, cada arquivo já roda à
 * parte). As dependências seguem o que cada arquivo precisa ao carregar: patrulha e
 * páginas leem o catálogo; a administração, só o núcleo (tests/gadget.test.js confere).
 * Os temas continuam nas páginas de usuário (ronda.config.themePath).
 */
const GADGETS = [
	// A partida escolhe o que carregar (o núcleo do gadget ou o canal de testes): sem depender do núcleo
	{ name: 'Ronda', files: [ 'Ronda.js' ], deps: [ 'mediawiki.user' ] },
	{ name: 'Ronda-core', hidden: true, files: [ 'Ronda-mensagens.js', 'Ronda-core.js', 'Ronda.css' ],
		deps: [ 'jquery.ui', 'mediawiki.api', 'mediawiki.util', 'mediawiki.user', 'mediawiki.storage', 'mediawiki.notification' ] },
	{ name: 'Ronda-catalogo', hidden: true, files: [ 'Ronda-catalogo.js' ], deps: [ 'ext.gadget.Ronda-core' ] },
	{ name: 'Ronda-patrulha', hidden: true, files: [ 'Ronda-patrulha.js' ], deps: [ 'ext.gadget.Ronda-catalogo' ] },
	{ name: 'Ronda-paginas', hidden: true, files: [ 'Ronda-paginas.js' ], deps: [ 'ext.gadget.Ronda-catalogo' ] },
	{ name: 'Ronda-admin', hidden: true, files: [ 'Ronda-admin.js' ], deps: [ 'ext.gadget.Ronda-core' ] }
];
const GADGET_DESC = {
	'Ronda.js': 'Ronda — partida do gadget'
};
const GADGET_DOC = process.env.RONDA_GADGET_DOC || 'Wikipédia:Scripts/Ronda';

( function gadget() {
	const gout = path.join( out, 'gadget' ),
		all = [].concat.apply( [], GADGETS.map( ( g ) => g.files ) ),
		gLinks = [ 'Documentação: [[' + GADGET_DOC + ']]', 'Definição: [[MediaWiki:Gadgets-definition]]' ]
			.concat( all.map( ( f ) => '[[MediaWiki:Gadget-' + f + ']]' ) ),
		ES5 = { ecmaVersion: 5 };

	fs.mkdirSync( gout, { recursive: true } );
	all.forEach( ( f ) => {
		const src = path.join( dir, f ),
			desc = FILES[ f ] ? FILES[ f ] + ' (gadget)' : GADGET_DESC[ f ];
		let code, text;

		if ( !fs.existsSync( src ) ) {
			throw new Error( 'Arquivo ausente: ' + f );
		}
		code = fs.readFileSync( src, 'utf8' );
		if ( f.endsWith( '.css' ) ) {
			text = '/* ' + desc + ' */\n' + gLinks.map( ( l ) => '/* ' + l + ' */\n' ).join( '' ) + '/* <nowiki> */\n'
				+ stripCss( code ) + '\n/* </nowiki> */\n';
		} else {
			text = '// ' + desc + '\n' + gLinks.map( ( l ) => '// ' + l + '\n' ).join( '' )
				+ '//<nowiki>\n' + stripJs( code, f ) + '\n//</nowiki>\n';
			// O ResourceLoader pode recusar sintaxe mais nova que ES5 num gadget
			try {
				acorn.parse( text, ES5 );
			} catch ( e ) {
				throw new Error( f + ': não é ES5, o gadget pode ser recusado (' + e.message + ')' );
			}
		}
		fs.writeFileSync( path.join( gout, 'Gadget-' + f ), text );
	} );

	fs.writeFileSync( path.join( gout, 'Gadgets-definition.txt' ), GADGETS.map( ( g ) =>
		// Sem "ResourceLoader": todo gadget já passa por ele, e a opção está obsoleta (o filtro de edições a acusa)
		'* ' + g.name + '[' + ( g.hidden ? 'hidden|' : '' ) + 'dependencies=' + g.deps.join( ',' ) + ']|' + g.files.join( '|' )
	).join( '\n' ) + '\n' );
	// Descrição nas preferências, no mesmo formato dos outros gadgets ({{Descrição do gadget}})
	fs.writeFileSync( path.join( gout, 'Gadget-Ronda.txt' ), [
		'{{Descrição do gadget',
		'|nome      = Ronda',
		'|desc      = adiciona uma barra acima do título da página para patrulha, avisos, propostas de eliminação, marcações de manutenção, pedidos e, para quem tem os direitos, administração; a barra muda conforme a página e os direitos de quem a usa.',
		'|skin      = ',
		'|padrão    = ',
		'|grupo     = ',
		'|status    = ',
		'|doc       = ' + GADGET_DOC,
		'|exemplo   = ',
		'|discussão = ' + GADGET_DOC.replace( /^([^:]+):/, '$1 Discussão:' ),
		'}}'
	].join( '\n' ) + '\n' );
	console.log( 'gadget/: ' + all.length + ' arquivos, Gadgets-definition.txt e Gadget-Ronda.txt' );
}() );

// Lista de temas: temas/temas.json → Ronda-temas.json (lida pelo Ronda para oferecer os temas;
// incluir um tema é só pôr o CSS em temas/ e uma linha aqui, sem mudar o código)
( function () {
	const src = path.join( root, 'temas', 'temas.json' );

	if ( fs.existsSync( src ) ) {
		const list = JSON.parse( fs.readFileSync( src, 'utf8' ) );

		list.forEach( ( t ) => {
			if ( !/^[a-z0-9][a-z0-9-]{0,40}$/.test( t.id ) || !t.nome ) {
				throw new Error( 'temas/temas.json: item inválido ' + JSON.stringify( t ) );
			}
			if ( !t.pagina && !fs.existsSync( path.join( root, 'temas', t.id + '.css' ) ) ) {
				throw new Error( 'temas/temas.json: falta temas/' + t.id + '.css' );
			}
		} );
		fs.writeFileSync( path.join( out, 'Ronda-temas.json' ), JSON.stringify( list, null, '\t' ) + '\n' );
		console.log( 'Ronda-temas.json'.padEnd( 28 ) + String( list.length ).padStart( 7 ) + ' temas' );
	}
}() );

// Modelo de tema: docs/modelo-tema.css → Ronda-modelo-de-tema.css (para copiar; ninguém o carrega)
( function () {
	const src = path.join( root, 'docs', 'modelo-tema.css' );

	if ( fs.existsSync( src ) ) {
		fs.writeFileSync( path.join( out, 'Ronda-modelo-de-tema.css' ), fs.readFileSync( src, 'utf8' ) );
		console.log( 'Ronda-modelo-de-tema.css' );
	}
}() );

// Temas: temas/<id>.css → Ronda-tema-<id>.css (carregado só por quem escolhe o tema)
( function () {
	const tdir = path.join( root, 'temas' );

	if ( !fs.existsSync( tdir ) ) {
		return;
	}
	// Tira temas que deixaram de existir (renomeados ou removidos)
	fs.readdirSync( out ).filter( ( f ) => /^Ronda-tema-.+\.css$/.test( f ) && !fs.existsSync( path.join( tdir, f.replace( /^Ronda-tema-/, '' ) ) ) )
		.forEach( ( f ) => fs.unlinkSync( path.join( out, f ) ) );
	fs.readdirSync( tdir ).filter( ( f ) => f.endsWith( '.css' ) ).sort().forEach( ( f ) => {
		const code = fs.readFileSync( path.join( tdir, f ), 'utf8' ),
			name = ( /tema "([^"]+)"/.exec( code ) || [ '', f ] )[ 1 ],
			dest = 'Ronda-tema-' + f,
			text = '/* @target ' + target + ' */\n/* Ronda — tema "' + name + '" */\n/* Documentação: [[' + DOC + ']] */\n/* <nowiki> */\n'
				+ stripCss( code ) + '\n/* </nowiki> */\n';

		fs.writeFileSync( path.join( out, dest ), text );
		console.log( dest.padEnd( 28 ) + String( code.length ).padStart( 7 ) + ' → ' + text.length );
	} );
}() );

// Versão (para a página de versão da documentação)
const version = ( function () {
	const m = /version:\s*'([^']+)'/.exec( fs.readFileSync( path.join( dir, 'Ronda-core.js' ), 'utf8' ) );

	if ( !m ) {
		throw new Error( 'ronda.version não encontrada em Ronda-core.js' );
	}
	fs.writeFileSync( path.join( out, 'Ronda-Versao.wiki' ), m[ 1 ] );
	console.log( 'Versão ' + m[ 1 ] + ' → ' + path.relative( root, out ) + '/' );
	return m[ 1 ];
}() );

/**
 * Markdown do CHANGELOG → wikitexto. Cobre o que o arquivo usa: títulos "## ",
 * listas "- " (e aninhadas), **negrito**, *itálico*, `código` e [texto](endereço).
 * Fora do código, {{ e [[ ficam em <nowiki> para não virarem predefinição ou ligação.
 */
function inlineWiki( line ) {
	// O código vira marcador antes do resto, para o **negrito** poder conter `código`
	const codes = [];
	const text = line.replace( /`([^`]*)`/g, ( m, c ) => {
		codes.push( '<code><nowiki>' + c + '</nowiki></code>' );
		return '\u0000' + ( codes.length - 1 ) + '\u0000';
	} );

	return text
		.replace( /\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '[$2 $1]' )
		.replace( /\[([^\]]+)\]\(([^)\s]+)\)/g, '$1' ) // ligações para arquivos do repositório: só o texto
		.replace( /\{\{|\}\}|\[\[|\]\]/g, ( m ) => '<nowiki>' + m + '</nowiki>' )
		.replace( /\*\*([^*]+)\*\*/g, "'''$1'''" )
		.replace( /\*([^*\s][^*]*?)\*/g, "''$1''" )
		.replace( /\u0000(\d+)\u0000/g, ( m, i ) => codes[ i ] );
}

function changelogWiki( md, docPage ) {
	const out = [
		'{{Wikipédia:Scripts/Ronda/Navegação}}',
		'Histórico de versões do [[' + docPage + '|Ronda]]. Cada versão tem uma âncora com o próprio número, por exemplo <code><nowiki>[[/Changelog#' + version + ']]</nowiki></code>.',
		'',
		'<small>Página gerada automaticamente a partir do [https://github.com/LittSun/Ronda/blob/main/CHANGELOG.md CHANGELOG.md] do repositório; edições feitas aqui são substituídas na próxima atualização.</small>',
		''
	];
	let skip = true;

	md.split( '\n' ).forEach( ( line ) => {
		const h = /^##\s+(.+?)\s*$/.exec( line );
		let m;

		if ( h ) {
			m = /^(\d+(?:\.\d+)+(-[0-9A-Za-z.]+)?)/.exec( h[ 1 ] );
			// Só seções de versão; as demais (ex.: "Repositório") são de interesse do desenvolvimento
			skip = !m;
			if ( !skip ) {
				// Versão de teste (1.1.0-beta.2): marcada, para não ser confundida com uma do gadget
				out.push( '== <span id="' + m[ 1 ] + '"></span>' + inlineWiki( h[ 1 ] )
					+ ( m[ 2 ] ? ' <small>(pré-lançamento, canal de testes)</small>' : '' ) + ' ==' );
			}
			return;
		}
		if ( skip ) {
			return;
		}
		m = /^(\s*)[-*]\s+(.*)$/.exec( line );
		if ( m ) {
			out.push( '*'.repeat( 1 + Math.floor( m[ 1 ].length / 2 ) ) + ' ' + inlineWiki( m[ 2 ] ) );
		} else if ( line.trim() ) {
			out.push( inlineWiki( line.trim() ) );
		} else if ( out[ out.length - 1 ] !== '' ) {
			out.push( '' );
		}
	} );
	return out.join( '\n' ).trim() + '\n';
}

// Histórico de versões e documentação, para as páginas da wiki
( function () {
	const docPage = process.env.RONDA_DOC_PAGE || 'Wikipédia:Scripts/Ronda',
		changelog = path.join( root, 'CHANGELOG.md' ),
		doc = path.join( root, 'docs', 'documentacao.wiki' );
	let text;

	if ( fs.existsSync( changelog ) ) {
		fs.writeFileSync( path.join( out, 'Ronda-Changelog.wiki' ), changelogWiki( fs.readFileSync( changelog, 'utf8' ), docPage ) );
		console.log( 'CHANGELOG.md → Ronda-Changelog.wiki' );
	}
	if ( fs.existsSync( doc ) ) {
		text = fs.readFileSync( doc, 'utf8' );
		if ( !/^\|\s*versão\s*=.*$/m.test( text ) ) {
			throw new Error( 'docs/documentacao.wiki: a infobox não tem o campo "versão"' );
		}
		text = text.replace( /^(\|\s*versão\s*=\s*).*$/m, '$1[[/Changelog#' + version + '|' + version + ']]' );
		fs.writeFileSync( path.join( out, 'Ronda-Documentacao.wiki' ), text );
		console.log( 'docs/documentacao.wiki → Ronda-Documentacao.wiki' );
	}
}() );

// Subpáginas da documentação: docs/paginas/<arquivo>.wiki → <documentação>/<subpágina>
( function () {
	const dir = path.join( root, 'docs', 'paginas' ),
		listFile = path.join( dir, 'paginas.json' ),
		published = [];
	let list;

	if ( !fs.existsSync( listFile ) ) {
		return;
	}
	list = JSON.parse( fs.readFileSync( listFile, 'utf8' ) );
	Object.keys( list ).filter( ( f ) => f.charAt( 0 ) !== '_' ).forEach( ( f ) => {
		const src = path.join( dir, f ),
			dest = 'Ronda-Doc-' + f.replace( /\.wiki$/, '' ) + '.wiki';

		if ( !fs.existsSync( src ) ) {
			throw new Error( 'docs/paginas/paginas.json: arquivo inexistente ' + f );
		}
		// %RONDA_VERSAO% → versão atual, ligada ao histórico
		fs.writeFileSync( path.join( out, dest ), fs.readFileSync( src, 'utf8' )
			.replace( /%RONDA_VERSAO%/g, '[[Wikipédia:Scripts/Ronda/Changelog#' + version + '|' + version + ']]' ) );
		published.push( { file: dest, subpage: list[ f ] } );
		console.log( 'docs/paginas/' + f + ' → ' + dest + ' (/' + list[ f ] + ')' );
	} );
	// Arquivos da pasta fora da lista: provavelmente esquecidos
	fs.readdirSync( dir ).filter( ( f ) => /\.wiki$/.test( f ) && !list[ f ] ).forEach( ( f ) => {
		throw new Error( 'docs/paginas/' + f + ' não está em paginas.json' );
	} );
	fs.writeFileSync( path.join( out, 'Ronda-Doc-paginas.json' ), JSON.stringify( published, null, '\t' ) + '\n' );
}() );
