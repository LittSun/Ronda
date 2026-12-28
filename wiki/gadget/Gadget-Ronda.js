// Ronda — partida do gadget
// Documentação: [[Wikipédia:Scripts/Ronda]]
// Definição: [[MediaWiki:Gadgets-definition]]
// [[MediaWiki:Gadget-Ronda.js]]
// [[MediaWiki:Gadget-Ronda-mensagens.js]]
// [[MediaWiki:Gadget-Ronda-core.js]]
// [[MediaWiki:Gadget-Ronda.css]]
// [[MediaWiki:Gadget-Ronda-catalogo.js]]
// [[MediaWiki:Gadget-Ronda-patrulha.js]]
// [[MediaWiki:Gadget-Ronda-paginas.js]]
// [[MediaWiki:Gadget-Ronda-admin.js]]
//<nowiki>
( function () {
'use strict';

var HELPERS = [
		'ext.gadget.Ronda-catalogo',
		'ext.gadget.Ronda-patrulha',
		'ext.gadget.Ronda-paginas',
		'ext.gadget.Ronda-admin'
	],
	BETA = '//pt.wikipedia.org/w/index.php?title=Usu%C3%A1rio:Little_Sunshine/Scripts/Ronda-loader.js&action=raw&ctype=text/javascript';

function stable() {
	return mw.loader.using( 'ext.gadget.Ronda-core' ).then( function () {
		if ( window.ronda && window.ronda.bootGadget ) {
			window.ronda.bootGadget( HELPERS );
		}
	}, function ( e ) {
		console.error( '[Ronda] não foi possível carregar o gadget', e );
	} );
}

if ( window.ronda || window.rondaLoaderStarted ) {
	return;
}
if ( mw.user.options.get( 'userjs-ronda-canal' ) === 'beta' ) {
	window.rondaGadgetBeta = true;
	mw.loader.getScript( BETA ).then( null, function ( e ) {
		console.error( '[Ronda] a versão de teste não carregou; usando a do gadget', e );
		window.rondaGadgetBeta = false;
		stable();
	} );
} else {
	stable();
}

}() );
//</nowiki>
