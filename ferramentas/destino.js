/**
 * Onde a publicação automática pode gravar: subpáginas do domínio Usuário (os scripts)
 * e a documentação, Wikipédia:Scripts/Ronda e as subpáginas dela. O gadget (MediaWiki:Gadget-*,
 * MediaWiki:Gadgets-definition) e qualquer outra página ficam de fora, mesmo que
 * RONDA_BASE ou RONDA_DOC_PAGE apontem para lá: o gadget é publicado à mão, por um
 * administrador de interface.
 */
'use strict';

const USUARIO = /^(?:Usuário|Usuária|Usuário\(a\)|User)\s*:\s*[^/:]+\/.+/i;
const DOCUMENTACAO = /^(?:Wikipédia|Wikipedia|WP|Project)\s*:\s*Scripts\/Ronda(?:\/.+)?$/;

function permitido( title ) {
	const t = String( title || '' ).trim();

	return USUARIO.test( t ) || DOCUMENTACAO.test( t );
}

module.exports = { permitido };
