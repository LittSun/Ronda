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

if ( window.ronda && window.ronda.bootGadget ) {
	window.ronda.bootGadget( [
		'ext.gadget.Ronda-catalogo',
		'ext.gadget.Ronda-patrulha',
		'ext.gadget.Ronda-paginas',
		'ext.gadget.Ronda-admin'
	] );
}

}() );
//</nowiki>
