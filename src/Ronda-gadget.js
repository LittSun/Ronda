/**
 * Ronda — partida do gadget
 *
 * Único arquivo do gadget visível "Ronda" (MediaWiki:Gadget-Ronda-gadget.js). Os demais
 * ficam em gadgets ocultos: Ronda-core (mensagens, núcleo e estilo) é dependência deste;
 * os assistentes (catálogo, patrulha, páginas, administração) são pedidos aqui, todos de
 * uma vez, cada um à parte: um com erro não impede os demais. Ver a definição gerada por
 * ferramentas/gerar-wiki.js (Gadgets-definition.txt).
 *
 * Não faz parte do script de usuário: o carregador não pede este arquivo.
 */
( function () {
'use strict';

// Carga dupla (script de usuário já rodando): ronda.duplicate, ou um Ronda que não veio
// do gadget; bootGadget confere a origem e não faz nada
if ( window.ronda && window.ronda.bootGadget ) {
	window.ronda.bootGadget( [
		'ext.gadget.Ronda-catalogo',
		'ext.gadget.Ronda-patrulha',
		'ext.gadget.Ronda-paginas',
		'ext.gadget.Ronda-admin'
	] );
}

}() );
