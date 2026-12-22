/**
 * Ronda — carregador para uso como script de usuário
 *
 * No common.js:
 *   mw.loader.load( '//pt.wikipedia.org/w/index.php?title=Usuário:Little_Sunshine/Scripts/Ronda-loader.js&action=raw&ctype=text/javascript' );
 *
 * Pede explicitamente cada arquivo da lista abaixo, todos de uma vez. Quando
 * todos chegam, executa o núcleo e, em seguida, os assistentes, na ordem da
 * lista (os assistentes se registram no núcleo). Um assistente com erro não
 * impede os demais.
 *
 * Para testar sem gravar nada, antes da linha acima:
 *   window.rondaConfig = { dryRun: true };
 */
/* global mw, $ */
( function () {
'use strict';

var BASE = 'Usuário:Little Sunshine/Scripts/',
	MESSAGES = 'Ronda-mensagens.js',
	CORE = 'Ronda-core.js',
	// Assistentes, na ordem de execução; a barra é montada depois, quando o documento está pronto
	HELPERS = [
		'Ronda-catalogo.js',
		'Ronda-patrulha.js',
		'Ronda-paginas.js',
		'Ronda-admin.js'
	],
	STYLES = [ 'Ronda.css' ],
	DEPS = [
		'jquery.ui',
		'mediawiki.api',
		'mediawiki.util',
		'mediawiki.user',
		'mediawiki.storage',
		'mediawiki.notification'
	];

// Evita carregar duas vezes (ex.: script de usuário + gadget)
if ( window.ronda || window.rondaLoaderStarted ) {
	return;
}
window.rondaLoaderStarted = true;
// Lista de arquivos para o "Atualizar o Ronda" do meta-painel (que pede os mesmos endereços)
// e para o diagnóstico (o que carregou, o que falhou e por quê)
window.rondaLoader = { base: BASE, files: [ MESSAGES, CORE ].concat( HELPERS, STYLES ), loaded: [], failed: {}, mixed: [] };

function log( level ) {
	// eslint-disable-next-line no-console
	console[ level ].apply( console, [ '[Ronda]' ].concat( [].slice.call( arguments, 1 ) ) );
}

function url( file, type ) {
	return mw.config.get( 'wgScript' ) + '?' + $.param( {
		title: BASE + file,
		action: 'raw',
		ctype: type
	} );
}

/** Pede o texto de um arquivo; resolve com { file, code } ou { file, error }. fresh: sem o cache do navegador */
function request( file, fresh ) {
	return $.ajax( { url: url( file, 'text/javascript' ), dataType: 'text', cache: true, headers: fresh ? { 'Cache-Control': 'no-cache' } : {} } ).then(
		function ( code ) {
			return { file: file, code: code };
		},
		function ( xhr ) {
			return $.Deferred().resolve( { file: file, error: xhr.status || 'erro de rede' } ).promise();
		}
	);
}

/**
 * Arquivos que não são os que o núcleo espera (publicação pela metade ou cache antigo). O
 * núcleo publicado traz a lista de códigos, e cada arquivo, o seu (ferramentas/gerar-wiki.js).
 * Sem a lista (ex.: código direto do repositório), não confere.
 * @param {Object[]} items { file, code }, com o núcleo entre eles
 * @return {string[]}
 */
function mismatched( items ) {
	var core = items.filter( function ( i ) {
			return i.file === CORE;
		} )[ 0 ],
		m = /^\/\/ @ronda-arquivos (.+)$/m.exec( ( core && core.code ) || '' ),
		expected = {};

	( m ? m[ 1 ].split( /\s+/ ) : [] ).forEach( function ( x ) {
		var p = x.split( '=' );

		expected[ p[ 0 ] ] = p[ 1 ];
	} );
	return items.filter( function ( i ) {
		var h = /^\/\/ @ronda-codigo (\w+)$/m.exec( i.code || '' );

		return !i.error && expected[ i.file ] && ( !h || h[ 1 ] !== expected[ i.file ] );
	} ).map( function ( i ) {
		return i.file;
	} );
}

/** Com arquivos de versões diferentes, baixa de novo o núcleo e os que não batem, sem o cache */
function consistent( items ) {
	var bad = mismatched( items );

	if ( !bad.length ) {
		return items;
	}
	return $.when.apply( $, items.map( function ( i ) {
		return i.file === CORE || bad.indexOf( i.file ) !== -1 ? request( i.file, true ).then( function ( again ) {
			return again.error ? i : again;
		} ) : i;
	} ) ).then( function () {
		var now = [].slice.call( arguments );

		window.rondaLoader.mixed = mismatched( now );
		if ( window.rondaLoader.mixed.length ) {
			log( 'warn', 'arquivos de versões diferentes: ' + window.rondaLoader.mixed.join( ', ' ) );
			mw.notify( 'Os arquivos do Ronda estão em versões diferentes (publicação em andamento ou cache). Recarregue a página em alguns minutos; até lá, evite ações em lote.',
				{ title: 'Ronda', type: 'warn', autoHide: false, tag: 'ronda-versoes' } );
		}
		return now;
	} );
}

/** Executa um arquivo já baixado; sourceURL dá o nome certo no console e no depurador */
function run( item ) {
	if ( item.error ) {
		log( 'error', 'não foi possível baixar ' + item.file + ' (' + item.error + ')' );
		window.rondaLoader.failed[ item.file ] = 'download: ' + item.error;
		return false;
	}
	try {
		$.globalEval( item.code + '\n//# sourceURL=' + item.file );
		window.rondaLoader.loaded.push( item.file );
		return true;
	} catch ( e ) {
		log( 'error', 'erro ao executar ' + item.file, e );
		window.rondaLoader.failed[ item.file ] = String( e && e.message || e );
		return false;
	}
}

STYLES.forEach( function ( file ) {
	mw.loader.load( url( file, 'text/css' ), 'text/css' );
} );

// Todos os pedidos saem juntos: dependências do MediaWiki, núcleo e assistentes
$.when.apply( $, [ mw.loader.using( DEPS ), request( MESSAGES ), request( CORE ) ].concat( HELPERS.map( function ( f ) {
	return request( f );
} ) ) ).then( function () {
	return consistent( [].slice.call( arguments, 1 ) );
} ).then( function ( items ) {
	var messages = items[ 0 ],
		core = items[ 1 ],
		helpers = items.slice( 2 ),
		loaded = [];

	// Sem as mensagens, a barra ainda funciona, com as chaves no lugar dos textos
	if ( run( messages ) ) {
		loaded.push( MESSAGES );
	}

	if ( !run( core ) || !window.ronda ) {
		log( 'error', 'o núcleo não carregou; nada mais foi executado.' );
		return;
	}

	loaded.push( CORE );
	helpers.forEach( function ( item ) {
		if ( run( item ) ) {
			loaded.push( item.file );
		}
	} );

	log( 'log', 'versão ' + window.ronda.version + ' carregada: ' + loaded.join( ', ' ) );
}, function ( e ) {
	log( 'error', 'não foi possível carregar as dependências', e );
} );

}() );
