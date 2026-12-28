// @target Usuário:Little Sunshine/Scripts/Ronda-loader.js
// Ronda — carregador
// Documentação: [[Wikipédia:Scripts/Ronda]]
// [[Usuário:Little Sunshine/Scripts/Ronda-loader.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-mensagens.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-core.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-catalogo.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-patrulha.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-paginas.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-admin.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda.css]]
//<nowiki>
( function () {
'use strict';

var BASE = 'Usuário:Little Sunshine/Scripts/',
	MESSAGES = 'Ronda-mensagens.js',
	CORE = 'Ronda-core.js',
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

if ( window.ronda || window.rondaLoaderStarted ) {
	return;
}
window.rondaLoaderStarted = true;
window.rondaLoader = { base: BASE, files: [ MESSAGES, CORE ].concat( HELPERS, STYLES ), loaded: [], failed: {}, mixed: [] };

function log( level ) {
	console[ level ].apply( console, [ '[Ronda]' ].concat( [].slice.call( arguments, 1 ) ) );
}

function url( file, type ) {
	return mw.config.get( 'wgScript' ) + '?' + $.param( {
		title: BASE + file,
		action: 'raw',
		ctype: type
	} );
}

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

$.when.apply( $, [ mw.loader.using( DEPS ), request( MESSAGES ), request( CORE ) ].concat( HELPERS.map( function ( f ) {
	return request( f );
} ) ) ).then( function () {
	return consistent( [].slice.call( arguments, 1 ) );
} ).then( function ( items ) {
	var messages = items[ 0 ],
		core = items[ 1 ],
		helpers = items.slice( 2 ),
		loaded = [];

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
//</nowiki>
