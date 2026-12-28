/**
 * Ronda — partida do gadget
 *
 * Único arquivo do gadget visível "Ronda" (MediaWiki:Gadget-Ronda.js). Os demais ficam em
 * gadgets ocultos: Ronda-core (mensagens, núcleo e estilo) e os assistentes (catálogo,
 * patrulha, páginas, administração), pedidos daqui, cada um à parte: um com erro não impede
 * os demais. Ver a definição gerada por ferramentas/gerar-wiki.js (Gadgets-definition.txt).
 *
 * Versão de teste: com a opção "Usar a versão de teste (beta)" das preferências do Ronda
 * (opção de usuário userjs-ronda-canal = 'beta'), carrega o canal de testes (o mesmo
 * Ronda-loader.js do script de usuário) no lugar do núcleo do gadget. Se ele não baixar,
 * volta para o gadget.
 *
 * Não faz parte do script de usuário: o carregador não pede este arquivo.
 */
( function () {
'use strict';

var HELPERS = [
		'ext.gadget.Ronda-catalogo',
		'ext.gadget.Ronda-patrulha',
		'ext.gadget.Ronda-paginas',
		'ext.gadget.Ronda-admin'
	],
	BETA = '//pt.wikipedia.org/w/index.php?title=Usu%C3%A1rio:Little_Sunshine/Scripts/Ronda-loader.js&action=raw&ctype=text/javascript';

/** Versão estável: o núcleo do gadget e, por ele, os assistentes */
function stable() {
	return mw.loader.using( 'ext.gadget.Ronda-core' ).then( function () {
		// Carga dupla (o script de usuário chegou antes): bootGadget confere a origem e não faz nada
		if ( window.ronda && window.ronda.bootGadget ) {
			window.ronda.bootGadget( HELPERS );
		}
	}, function ( e ) {
		// eslint-disable-next-line no-console
		console.error( '[Ronda] não foi possível carregar o gadget', e );
	} );
}

// O script de usuário (common.js) já está rodando: ele vale
if ( window.ronda || window.rondaLoaderStarted ) {
	return;
}
if ( mw.user.options.get( 'userjs-ronda-canal' ) === 'beta' ) {
	window.rondaGadgetBeta = true;
	mw.loader.getScript( BETA ).then( null, function ( e ) {
		// eslint-disable-next-line no-console
		console.error( '[Ronda] a versão de teste não carregou; usando a do gadget', e );
		window.rondaGadgetBeta = false;
		stable();
	} );
} else {
	stable();
}

}() );
