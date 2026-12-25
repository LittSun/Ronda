/**
 * Onde a publicação automática pode gravar: só subpáginas do domínio Usuário.
 * O gadget (MediaWiki:Gadget-*, MediaWiki:Gadgets-definition) e qualquer outro domínio
 * ficam de fora, mesmo que RONDA_BASE ou RONDA_DOC_PAGE apontem para lá: o gadget é
 * publicado à mão, por um administrador de interface.
 */
'use strict';

const USUARIO = /^(?:Usuário|Usuária|Usuário\(a\)|User)\s*:\s*[^/:]+\/.+/i;

function permitido( title ) {
	return USUARIO.test( String( title || '' ).trim() );
}

module.exports = { permitido };
