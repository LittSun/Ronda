/**
 * Ronda — núcleo
 *
 * Substitui o FastButtons e convive com o Reversão e Avisos.
 * Interface: somente o módulo nativo "jquery.ui" do MediaWiki — que é o
 * jQuery UI 1.9.2 — (dialog, button, buttonset, autocomplete, progressbar,
 * tooltip), controles nativos do HTML (<select>, caixas de seleção) e classes
 * nativas (ui-widget, ui-state-highlight, ui-state-error, ui-button-blue,
 * ui-button-red, wikitable). Os diálogos não têm estilo próprio, exceto as
 * cores do modo escuro nativo (Ronda.css).
 * Não usar APIs do jQuery UI 1.10+ (controlgroup, checkboxradio, selectmenu,
 * opção "classes", opções "icon"/"showLabel" do botão).
 * Listas de motivos e durações vêm das mensagens nativas do MediaWiki
 * (ipbreason-dropdown, ipboptions, deletereason-dropdown,
 * filedelete-reason-dropdown, undelete-comment-dropdown, movepage-reason-dropdown,
 * protect-dropdown, protect-expiry-options), as mesmas usadas pelos formulários
 * especiais; nos de eliminação, o catálogo ronda.catalog.deletionReasons prevalece.
 *
 * A inicialização (barra, modo de simulação) também fica aqui e roda quando o
 * documento está pronto, depois que os demais arquivos registraram os módulos.
 *
 * Definição do gadget (MediaWiki:Gadgets-definition), nesta ordem:
 * * Ronda[ResourceLoader|dependencies=jquery.ui,mediawiki.api,mediawiki.util,mediawiki.user,mediawiki.storage,mediawiki.notification]|Ronda-mensagens.js|Ronda-core.js|Ronda-catalogo.js|Ronda-patrulha.js|Ronda-paginas.js|Ronda-admin.js|Ronda.css
 */
/* jshint laxbreak: true */
/* global mw, $ */
( function () {
'use strict';

/*
 * Carga dupla (script de usuário e gadget, por exemplo): a segunda cópia não monta
 * outra barra. Os demais arquivos dela veem ronda.duplicate e não fazem nada; depois,
 * window.ronda volta a ser o Ronda que já estava rodando.
 */
if ( window.ronda && window.ronda.version ) {
	( function ( running ) {
		window.ronda = { duplicate: true };
		// eslint-disable-next-line no-console
		console.warn( '[Ronda] carregado duas vezes; a segunda cópia foi ignorada (versão em uso: ' + running.version + ')' );
		$( function () {
			window.ronda = running;
		} );
	}( window.ronda ) );
	return;
}

var uid = 0,
	// assert: 'user' — se a sessão expirar (saída em outra aba, cookie vencido), a API
	// recusa o pedido em vez de gravar a edição deslogada, como IP ou conta temporária
	api = new mw.Api( { parameters: { formatversion: 2, assert: 'user' } } ),
	ronda = window.ronda = {
		version: '1.1.0-beta.4',
		api: api,
		// Nome de quem está usando o Ronda (null deslogado). Fixo na sessão: lido uma vez,
		// aqui; o resto do código usa ronda.me em vez de mw.config.get( 'wgUserName' )
		me: mw.config.get( 'wgUserName' ),
		// De onde o Ronda veio: 'carregador' (script de usuário, Ronda-loader.js), 'gadget'
		// (MediaWiki:Gadget-Ronda-*: este arquivo roda dentro do gadget oculto Ronda-core)
		// ou 'outro' (pacote do console, testes)
		source: window.rondaLoader ? 'carregador'
			: mw.loader.getState( 'ext.gadget.Ronda-core' ) === 'executing' ? 'gadget' : 'outro',
		// Arquivos, na ordem do carregador. No gadget, cada assistente é um gadget oculto
		// (ext.gadget.<nome sem .js>), carregado à parte: um com erro não impede os demais
		FILES: [ 'Ronda-mensagens.js', 'Ronda-core.js', 'Ronda-catalogo.js', 'Ronda-patrulha.js', 'Ronda-paginas.js', 'Ronda-admin.js' ],
		modules: [],
		ctx: null,
		config: {
			// Etiqueta de alteração; precisa existir em Especial:Etiquetas. null = sem etiqueta.
			tag: 'Ronda',
			// Acrescentado ao fim de todo resumo de edição e motivo (eliminação, bloqueio,
			// proteção, moção). '' = nada.
			summarySuffix: '',

			icon: 'UserScript Ronda Icon.svg',
			// Tema visual: '' = padrão; os embutidos (ronda.THEMES) ou um da lista publicada
			// (themePath + 'Ronda-temas.json'). O CSS de um tema da lista vem de themeSheet ou,
			// sem ela, de themePath + 'Ronda-tema-<id>.css', e só é carregado quando escolhido.
			// Com theme 'personalizado', themeSheet é a página ou o endereço da folha (qualquer
			// site da Wikimedia); themeBase: false desliga o estilo do Ronda por baixo dela.
			theme: '',
			themeSheet: '',
			themeBase: true,
			themePath: 'Usuário:Little Sunshine/Scripts/',
			// Vigilância das páginas editadas; 'preferences' segue "Adicionar à lista de
			// páginas vigiadas as páginas que eu editar" das preferências do MediaWiki
			watchlist: 'preferences',
			// Prazo da vigilância por tipo de ação ('' = sem prazo; ex.: '1 week', '1 month').
			// Vale quando a página passa a ser vigiada (watchlist 'watch' ou 'preferences');
			// uma vigilância sem prazo, ou com prazo mais longo, nunca é encurtada.
			watchExpiry: {
				revert: '',    // reversões, links rápidos, reverter todas no topo, restaurar versão
				warn: '',      // avisos e notificações em discussões de usuários
				tag: '',       // Manutenção, Esboço, Fusão e Redirecionar
				deletion: '',  // propostas de eliminação (ER, ESR, consenso e a discussão criada)
				request: '',   // pedidos e registros em páginas do domínio Wikipédia
				move: ''       // Mover, Restaurar e as edições do Desligar
			},
			// Buscar em segundo plano os dados dos painéis Usuário e Informações
			// Pré-carregamento do painel Informações: 'hover' (ao passar o mouse no botão; padrão),
			// 'always' (também em segundo plano, logo depois que a página abre) ou 'off'
			prefetch: 'hover',
			// Filas de administração (desligáveis): eliminação rápida e pedidos de desbloqueio
			adminQueues: {
				er: true,
				esr: true,
				unblock: true,
				// Pedidos sem resposta em WP:Pedidos/Proteção, /Restauro e /Notificações de vandalismo
				protection: true,
				undelete: true,
				vandalism: true,
				incident: true
			},
			// Atalhos de teclado no diff (Alt+Shift, como os do MediaWiki; '' = sem atalho).
			// Letras e números que o MediaWiki não usa: A, B e os dígitos.
			shortcuts: {
				reverter: 'Alt+Shift+1',
				vandalismo: 'Alt+Shift+2',
				avisar: 'Alt+Shift+A',
				bloqueio: 'Alt+Shift+B',
				info: 'Alt+Shift+3',
				proxima: 'Alt+Shift+4'
			},
			// Atalho da paleta de comandos ('' = desligado); Ctrl vale também como Cmd no Mac
			paletteKey: 'Ctrl+K',
			// Barra personalizada (Preferências › Barra), com as chaves de ronda.moduleKey
			toolbar: {
				order: [],    // ordem escolhida; botões fora da lista vêm depois, na ordem padrão
				more: [],     // botões guardados no menu "Mais", no fim da barra
				hidden: []    // botões que não aparecem
			},
			unlink: {
				right: 'delete',      // direito exigido para ver o módulo Desligar
				namespaces: '0',      // domínios onde as ligações são removidas
				currentNamespace: true // incluir também o domínio da página desligada
			},
			maintenance: {
				namespaces: [ 0 ]     // domínios onde o módulo Manutenção aparece
			},
			consensus: {
				// Página-modelo da discussão (o FastButtons usa a mesma)
				template: 'Predefinição:Página para eliminar',
				prefix: 'Wikipédia:Páginas para eliminar/',
				tagCode: 'subst:apagar',          // gera a marca {{Apagar4}}
				warnTemplate: 'Aviso-PE',
				// Proposta conjunta: linha de ferramentas por página e sufixo do cabeçalho de seção
				toolsTemplate: 'PE-ferramentas2',
				headerSuffix: ' + $1 semelhantes',
				headerSuffixSingular: ' + 1 semelhante'
			},
			blockNotification: {
				// Módulo da comunidade que envia as notificações {{Bloqueado}}, {{Bloqueado-disc}}
				// e {{Bloqueado parcial}} (mw.libs.blockNotificationButton); carregado do gadget
				// ou, se não houver, da página
				gadget: 'ext.gadget.blockNotificationButton-api',
				page: 'MediaWiki:Gadget-blockNotificationButton-api.js'
			},
			deletion: {
				redirectReason: '[[WP:ER|ER]] R1: redirecionamento para página eliminada'
			},
			speedy: {
				// Alerta ao propor ER para um artigo antigo ou com interwikis (0 = não considerar)
				oldDays: 365,         // dias desde a criação
				oldInterwikis: 3      // número de interwikis
			},
			move: {
				// Eliminação do destino antes de mover; $1 = página que será movida para lá
				deleteReason: '[[WP:ER|ER]] R2: eliminado para permitir a moção de [[$1]]',
				relink: true          // botão "Ajustar ligações" (Religar) depois de mover
			},
			// Ações em lote (Lote, Desligar, Religar)
			batch: {
				max: 50,              // máximo de páginas por operação
				confirmFrom: 15       // pedir confirmação a partir deste número (o Lote confirma sempre)
			},
			// Filas › Grandes remoções: edições que tiraram pelo menos este número de bytes
			removals: {
				bytes: 2000
			},
			// Filas › Filtro de abusos: números dos filtros mostrados ([] = todos)
			// e dos que geram alerta quando disparam ([] = nenhum)
			abuseLog: {
				filters: [],
				alert: []
			},
			// Filas › Páginas novas pequenas: páginas novas com menos deste número de bytes
			smallPages: {
				bytes: 1000
			},
			// Filas › Páginas novas de contas novas: conta criada há até N dias e com até N edições
			newAccounts: {
				days: 30,
				edits: 100
			},
			revert: {
				// $1 = autor da versão restaurada, $2 = usuário revertido, $3 = número da versão, $4 = motivo
				summary: 'Desfeita(s) uma ou mais edições de [[Special:Contribs/$2|$2]]',
				// Mesmo caso, quando feito pela reversão rápida (rollback)
				rollbackSummary: 'Revertida(s) uma ou mais edições de [[Special:Contribs/$2|$2]]',
				agfSummary: 'Revertidas edições de boa-fé de [[Special:Contribs/$2|$2]]: $4', // +comentário com "boa-fé"
				// "reverter todas" (links rápidos): neutro, sem juízo; $5 = número de edições.
				// O juízo (vandalismo, teste…) fica no aviso, escolhido no Avisar
				allSummary: 'Revertidas {{PLURAL:$5|1 edição|$5 edições}} de [[Special:Contribs/$2|$2]], de volta à versão $3 de [[Special:Contribs/$1|$1]]',
				// Reverter várias com o tipo "Vandalismo" (escolha explícita)
				vandalSummary: 'Revertidas edições de [[Special:Contribs/$2|$2]] identificadas como vandalismo',
				// Links rápidos numa edição sua ("desfazer"); o comentário vai no $4 ou entre parênteses
				selfSummary: 'Desfeita(s) uma ou mais edições minhas',
				// "Refazer" na notificação depois de desfazer uma edição sua
				redoSummary: 'Refeita(s) a(s) edição(ões) desfeita(s) por engano',
				restoreSummary: 'Restaurada a versão $3 de [[Special:Contribs/$1|$1]]',
				confirm: false,       // pedir confirmação antes de reverter pelos links rápidos
				experienced: 1000,    // links rápidos: confirmar antes de reverter quem tem N edições ou mais, ou o direito de reverter (0 = nunca)
				vandalWarn: true,     // abrir o Avisar depois de "reverter todas"
				// Onde aparecem os links rápidos (reverter / +comentário / vandalismo / restaurar)
				links: { diff: true, history: true, contribs: true, recentchanges: true, watchlist: true }
			},
			warnings: {
				window: 30,           // dias considerados para sugerir o nível do próximo aviso
				reportPage: 'Wikipédia:Pedidos/Revisão de nomes de usuário',
				vandalismPage: 'Wikipédia:Pedidos/Notificações de vandalismo',
				confirm: true,        // confirmar aviso repetido em 24 h ou discussão editada há < 1 min
				experienced: 5000     // indicar conta experiente com mais de N edições (0 = não indicar)
			}
		}
	};

/* ------------------------------------------------------------------ *
 * Mensagens de interface (Ronda-mensagens.js, carregado antes do núcleo)
 * ------------------------------------------------------------------ */

ronda.messages = $.extend( {}, window.rondaMessages || {}, ( window.rondaConfig && window.rondaConfig.messages ) || {} );

/**
 * Aplica o window.rondaConfig do common.js por cima dos padrões e das preferências
 * salvas (e as mensagens trocadas nele). Roda ao carregar e, no gadget, de novo depois
 * do common.js: o ResourceLoader executa os gadgets antes dele, e sem isso a
 * configuração (inclusive dryRun) seria ignorada.
 */
ronda.applyUserConfig = function () {
	var c = window.rondaConfig || {};

	$.extend( true, ronda.config, c );
	if ( c.messages ) {
		$.extend( ronda.messages, c.messages );
	}
};

/**
 * Texto de interface pela chave, com $1, $2… e {{PLURAL:$n|singular|plural}}.
 * Chave inexistente: ⧼chave⧽ e um aviso no console, como no MediaWiki.
 */
ronda.msg = function ( key ) {
	var args = [].slice.call( arguments, 1 ),
		text = Object.prototype.hasOwnProperty.call( ronda.messages, key ) ? ronda.messages[ key ] : null;

	if ( text === null ) {
		// eslint-disable-next-line no-console
		console.warn( '[Ronda] mensagem inexistente: ' + key );
		return '⧼' + key + '⧽';
	}
	return String( text )
		.replace( /\{\{PLURAL:\$(\d+)\|([^|}]*)\|([^}]*)\}\}/g, function ( m, n, one, many ) {
			return Math.abs( Number( args[ n - 1 ] ) ) < 2 ? one : many;
		} )
		.replace( /\$(\d+)/g, function ( m, n ) {
			return args[ n - 1 ] === undefined ? m : String( args[ n - 1 ] );
		} );
};

/* ------------------------------------------------------------------ *
 * Contexto
 * ------------------------------------------------------------------ */

function getTargetUser( type ) {
	var from;

	if ( type === 'rollback' ) {
		from = mw.util.getParamValue( 'from' );
		return from ? from.replace( /_/g, ' ' ) : null;
	}

	if ( type === 'diff' ) {
		return $( '#mw-diff-ntitle2 .mw-userlink bdi' ).first().text()
			|| $( '#mw-diff-ntitle2 .mw-userlink' ).first().text()
			|| null;
	}

	// Versão antiga (?oldid=), como no Reversão e Avisos
	if ( type === 'revision' ) {
		return $( '#mw-revision-name .mw-userlink bdi' ).first().text()
			|| $( '#mw-revision-name .mw-userlink' ).first().text()
			|| null;
	}

	// Páginas de usuário, discussão de usuário e Especial:Contribuições
	return mw.config.get( 'wgRelevantUserName' ) || null;
}

/**
 * Diff trocado sem recarregar a página (linha do tempo do histórico, navegação entre
 * edições de outros scripts): o MediaWiki atualiza wgDiffOldId/wgDiffNewId e o cabeçalho,
 * mas o ronda.ctx continuava com o diff de quando a página carregou, e os links desfaziam
 * até a versão da esquerda antiga. Atualiza ctx.oldId, ctx.newId e o autor.
 * @return {boolean} true se o diff mudou
 */
ronda.syncDiffContext = function () {
	var ctx = ronda.ctx,
		oldId = mw.config.get( 'wgDiffOldId' ) || null,
		newId = mw.config.get( 'wgDiffNewId' ) || null;

	// ctx.hosted: diff de outra página, mostrado por outra ferramenta (ronda.contextFor); o
	// diff do mw.config é o da página aberta, não o dele
	if ( !ctx || ctx.type !== 'diff' || ctx.hosted || ctx.special === 'MobileDiff' || !newId ) {
		return false;
	}
	if ( Number( oldId ) === Number( ctx.oldId ) && Number( newId ) === Number( ctx.newId ) ) {
		return false;
	}
	ctx.oldId = oldId;
	ctx.newId = newId;
	// Autor oculto (ou cabeçalho sem autor): fica sem alvo. O do diff anterior levaria o
	// Avisar e o Bloquear a outra pessoa
	ctx.targetUser = getTargetUser( 'diff' );
	return true;
};

/** Depois de o diff mudar: avisa os assistentes (links rápidos) e refaz a barra */
ronda.onDiffChanged = function () {
	if ( !ronda.started || !ronda.syncDiffContext() ) {
		return false;
	}
	mw.hook( 'ronda.diffChanged' ).fire( ronda.ctx );
	ronda.refreshToolbar();
	return true;
};

mw.hook( 'wikipage.diff' ).add( function () {
	ronda.onDiffChanged();
} );

ronda.buildContext = function ( rights ) {
	var type,
		ns = mw.config.get( 'wgNamespaceNumber' ),
		action = mw.config.get( 'wgAction' ),
		special = mw.config.get( 'wgCanonicalSpecialPageName' ),
		isDiff = ns !== -1 && !!( mw.config.get( 'wgDiffNewId' ) || mw.util.getParamValue( 'diff' ) );

	if ( action === 'rollback' ) {
		type = 'rollback';
	} else if ( isDiff ) {
		type = 'diff';
	} else if ( special === 'Contributions' ) {
		type = 'contribs';
	} else if ( ns === -1 ) {
		type = 'special';
	} else if ( action === 'edit' || action === 'submit' ) {
		type = 'edit';
	} else if ( action === 'view' ) {
		type = 'view';
	} else if ( action === 'history' ) {
		type = 'history';
	} else {
		type = 'other';
	}

	return {
		type: type,
		isRevision: type === 'view' && ns !== -1 && !!mw.util.getParamValue( 'oldid' ),
		ns: ns,
		action: action,
		special: special,
		page: mw.config.get( 'wgPageName' ).replace( /_/g, ' ' ),
		title: mw.config.get( 'wgTitle' ),
		exists: mw.config.get( 'wgArticleId' ) > 0,
		isRedirect: !!mw.config.get( 'wgIsRedirect' ),
		isMainPage: !!mw.config.get( 'wgIsMainPage' ),
		oldId: mw.config.get( 'wgDiffOldId' ) || null,
		newId: mw.config.get( 'wgDiffNewId' ) || null,
		targetUser: getTargetUser( type === 'view' && mw.util.getParamValue( 'oldid' ) ? 'revision' : type ),
		rights: rights || []
	};
};

/*
 * Onde cada grupo de menus aparece (a mesma lógica do FastButtons):
 * - ações que marcam o texto da página (eliminação, manutenção, #R, esboço…): leitura, edição e diffs,
 *   fora da página principal;
 * - ações sobre a página como um todo (informações, mover): em qualquer ação dela, inclusive o histórico;
 * - ações sobre o usuário: em Especial:Contribuições e em qualquer ação das páginas e discussões de usuário.
 */
ronda.isTaggable = function ( ctx ) {
	return ( ctx.type === 'view' || ctx.type === 'edit' || ctx.type === 'diff' ) && ctx.ns >= 0 && !ctx.isMainPage;
};

ronda.isPageContext = function ( ctx ) {
	return ctx.ns >= 0 && ctx.type !== 'rollback';
};

ronda.isUserContext = function ( ctx ) {
	return !!ctx.targetUser && ( ctx.type === 'contribs'
		|| ( ( ctx.ns === 2 || ctx.ns === 3 ) && ctx.type !== 'diff' && ctx.type !== 'rollback' && !ctx.isRevision ) );
};

ronda.can = function ( right ) {
	return !!ronda.ctx && ronda.ctx.rights.indexOf( right ) !== -1;
};

/* ------------------------------------------------------------------ *
 * Registro de módulos
 * ------------------------------------------------------------------ */

/**
 * @param {Object} mod
 * @param {string} mod.id
 * @param {string} mod.label Texto do botão
 * @param {string} [mod.title] Dica (tooltip)
 * @param {number} [mod.order]
 * @param {boolean} [mod.admin] Ação administrativa: vai para o grupo destacado da barra
 * @param {string} [mod.key] Chave nas preferências da barra, quando o id se repete (padrão: id)
 * @param {string[]} [mod.rights] Direitos dos quais basta um para usar o botão; sem eles, o
 *  botão não aparece nas preferências da barra
 * @param {Function} mod.isAvailable function ( ctx ) → boolean
 * @param {Function} mod.open function ( ctx, [options] )
 * @param {Function} [mod.prefetch] function ( ctx ) → promessa opcional; o núcleo não espera por ela
 *
 * label e title podem ser getters (ex.: Próxima, Impugnar). Quem os lê fora do próprio
 * módulo usa ronda.moduleProp e ronda.moduleAvailable: um módulo com erro não derruba a
 * barra, a paleta, o diagnóstico nem as Preferências, e o console diz qual módulo falhou.
 */
/**
 * Rótulo ou dica de um módulo, lidos com segurança: um getter com erro devolve o id
 * (rótulo) ou '' (dica) e registra no console qual módulo e qual campo falharam.
 * @param {Object} m módulo
 * @param {string} name 'label' ou 'title'
 * @return {string}
 */
ronda.moduleProp = function ( m, name ) {
	try {
		return m[ name ] || '';
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( '[Ronda] módulo "' + m.id + '": ' + name, e );
		return name === 'label' ? String( m.id ) : '';
	}
};

/**
 * isAvailable( ctx ) de um módulo, com o erro isolado: um módulo que lança conta como
 * indisponível e o console diz qual foi.
 * @return {boolean}
 */
ronda.moduleAvailable = function ( m, ctx ) {
	try {
		return !!m.isAvailable( ctx );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( '[Ronda] módulo "' + m.id + '": isAvailable', e );
		return false;
	}
};

ronda.registerModule = function ( mod ) {
	// Arquivo de origem (ronda.currentFile, posto no início de cada assistente): no gadget
	// os assistentes carregam em paralelo, e a barra volta à ordem do carregador por ele
	mod.file = mod.file || ronda.currentFile || 'Ronda-core.js';
	// Um id por módulo: getModule devolveria só o primeiro
	if ( ronda.getModule( mod.id ) ) {
		// eslint-disable-next-line no-console
		console.warn( '[Ronda] módulo com id repetido: "' + mod.id + '"' );
	}
	// Páginas blindadas: o módulo some delas e, se aberto por outro caminho, não abre
	if ( typeof mod.isAvailable === 'function' && !mod.isAvailable.rondaLocked ) {
		mod.isAvailable = ( function ( avail ) {
			var f = function ( ctx ) {
				return !ronda.lockedFor( mod, ctx ) && avail.apply( this, arguments );
			};

			f.rondaLocked = true;
			return f;
		}( mod.isAvailable ) );
	}
	if ( typeof mod.open === 'function' && !mod.open.rondaLocked ) {
		mod.open = ( function ( open ) {
			var f = function ( ctx ) {
				var args = [].slice.call( arguments );

				if ( ctx && ctx === ronda.ctx ) {
					// Diff trocado sem o aviso do MediaWiki: abre com o que está na tela
					ronda.onDiffChanged();
				}
				if ( ronda.lockedFor( mod, ctx ) ) {
					mw.notify( ronda.msg( ronda.keptUserTalk( ctx ) && ronda.DELETION_MODULES.indexOf( mod.id ) !== -1 ? 'core-pdu-nao-elimina' : 'core-blindada',
						ctx.page || ctx.title ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
					return;
				}
				// Uma cópia: syncDiffContext muda o ronda.ctx quando o diff da tela muda, e um
				// diálogo já aberto tem de agir no alvo que mostrou à pessoa
				if ( ctx ) {
					args[ 0 ] = $.extend( {}, ctx );
				}
				return open.apply( this, args );
			};

			f.rondaLocked = true;
			return f;
		}( mod.open ) );
	}
	ronda.modules.push( mod );
	// Registrado depois que a barra foi montada (ex.: por outra ferramenta, como o
	// Atalaia, que carrega depois): a barra ganha o botão novo sem recarregar
	if ( ronda.barReady ) {
		ronda.refreshToolbar();
	}
};

/* ---------------- Categorias da página atual ---------------- */

/*
 * Categorias da página atual (sem o prefixo "Categoria:"). Vêm de wgCategories, mas no
 * site móvel com sessão iniciada (Minerva) ele chega null: aí valem as lidas pela API
 * (loadPageCategories, ao montar a barra). Até chegarem, a lista fica vazia.
 */
var apiCategories = null;

ronda.pageCategories = function () {
	var cats = mw.config.get( 'wgCategories' );

	return Array.isArray( cats ) ? cats : ( apiCategories || [] );
};

/**
 * Sem wgCategories, busca as categorias da página atual pela API (uma vez) e resolve com
 * true se chegaram e há alguma; com wgCategories, ou numa página inexistente ou especial,
 * resolve com false sem consultar.
 */
ronda.loadPageCategories = function () {
	var title = mw.config.get( 'wgPageName' );

	if ( Array.isArray( mw.config.get( 'wgCategories' ) ) || apiCategories || !( mw.config.get( 'wgArticleId' ) > 0 ) ) {
		return $.Deferred().resolve( false ).promise();
	}
	return ronda.memo( 'categorias-da-pagina', function () {
		return api.get( { action: 'query', prop: 'categories', titles: title, cllimit: 'max' } ).then( function ( d ) {
			var p = ( ( d.query || {} ).pages || [] )[ 0 ] || {};

			apiCategories = ( p.categories || [] ).map( function ( c ) {
				return c.title.replace( /^[^:]+:/, '' );
			} );
			return apiCategories.length > 0;
		}, function ( code ) {
			// Sem as categorias, os botões que dependem delas (Recusar ER, Impugnar, prazo da
			// ESR) não aparecem nesta página: o console diz por quê, em vez de parecer "sem marcação"
			// eslint-disable-next-line no-console
			console.warn( '[Ronda] categorias da página: a consulta falhou (wgCategories ausente)', code );
			return false;
		} );
	} );
};

/* ---------------- Prazo da eliminação semirrápida ---------------- */

/*
 * A ESR põe a página numa subcategoria com a data em que o prazo vence, como
 * "!Páginas para eliminação semirrápida/3 de dezembro" para uma marcação de 26/11
 * (DAYS dias depois), em datas UTC. O prazo se esgota na meia-noite UTC que abre esse
 * dia: no próprio dia a página já pode ser eliminada (daysLeft 0 conta como vencida).
 * O ano não vem no nome: uma data mais de DAYS dias "no futuro" é do ano anterior.
 */
ronda.esr = {
	DAYS: 7,
	CATEGORY: 'Categoria:!Páginas para eliminação semirrápida',
	MONTHS: [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro' ],

	/** Data (UTC, meia-noite) em que o prazo vence, pelo nome da subcategoria; null se não for uma */
	dateOf: function ( category, now ) {
		var m = /eliminação semirrápida\/(\d{1,2}) de ([a-zç]+)(?: de (\d{4}))?\s*$/i.exec( String( category || '' ) ),
			month, d, today;

		if ( !m || ( month = ronda.esr.MONTHS.indexOf( m[ 2 ].toLowerCase() ) ) === -1 ) {
			return null;
		}
		today = new Date( now || Date.now() );
		d = new Date( Date.UTC( m[ 3 ] ? Number( m[ 3 ] ) : today.getUTCFullYear(), month, Number( m[ 1 ] ) ) );
		if ( !m[ 3 ] && d.getTime() > today.getTime() + ( ronda.esr.DAYS + 1 ) * 864e5 ) {
			d.setUTCFullYear( d.getUTCFullYear() - 1 );
		}
		return d;
	},

	/** { tagged, deadline, daysLeft, expired } (expired: daysLeft <= 0; tagged = deadline − DAYS) */
	status: function ( category, now ) {
		var deadline = ronda.esr.dateOf( category, now ),
			today, days;

		if ( !deadline ) {
			return null;
		}
		now = new Date( now || Date.now() );
		today = Date.UTC( now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() );
		days = Math.round( ( deadline.getTime() - today ) / 864e5 );
		return { tagged: new Date( deadline.getTime() - ronda.esr.DAYS * 864e5 ), deadline: deadline,
			daysLeft: days, expired: days <= 0 };
	},

	/**
	 * Títulos das subcategorias diárias de hoje e dos `back` dias anteriores, em datas UTC
	 * (a mais recente primeiro). As diárias não ficam direto em CATEGORY: estão nas mensais
	 * ("…indicadas para eliminação semirrápida em dezembro"), e existem para todos os dias do ano.
	 */
	dailyTitles: function ( now, back ) {
		var today = new Date( now || Date.now() ),
			base = Date.UTC( today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() ),
			titles = [],
			i, d;

		for ( i = 0; i <= back; i++ ) {
			d = new Date( base - i * 864e5 );
			titles.push( ronda.esr.CATEGORY + '/' + d.getUTCDate() + ' de ' + ronda.esr.MONTHS[ d.getUTCMonth() ] );
		}
		return titles;
	},

	/** Situação da ESR da página atual, pelas categorias dela; null se não houver */
	current: function ( now ) {
		var cat = ronda.pageCategories().filter( function ( c ) {
			return /^!Páginas para eliminação semirrápida\//.test( c );
		} )[ 0 ];

		return cat ? ronda.esr.status( cat, now ) : null;
	},

	/** "vence em 08/12 (faltam 6 dias)", "vencida hoje (03/12)", "vencida em 01/12 (há 2 dias)" */
	label: function ( s ) {
		var d = ( '0' + s.deadline.getUTCDate() ).slice( -2 ) + '/' + ( '0' + ( s.deadline.getUTCMonth() + 1 ) ).slice( -2 );

		return s.daysLeft > 0 ? ronda.msg( s.daysLeft === 1 ? 'core-esr-falta-1' : 'core-esr-faltam', d, s.daysLeft )
			: s.daysLeft === 0 ? ronda.msg( 'core-esr-hoje', d )
				: ronda.msg( s.daysLeft === -1 ? 'core-esr-vencida-1' : 'core-esr-vencida', d, -s.daysLeft );
	}
};

/* ---------------- Páginas blindadas ---------------- */

/*
 * Configuração da própria ferramenta, fora de ronda.config: nem as preferências nem o
 * window.rondaConfig mudam estas listas. Para mudar, edite aqui (e publique uma versão).
 * "Prefixo*" vale para todas as páginas que começam assim. A página principal do wiki
 * (wgMainPageTitle) entra sempre, além das listadas.
 */
ronda.LOCKED = Object.freeze( {
	pages: Object.freeze( [ 'Wikipédia:Página principal' ] ),
	modules: Object.freeze( [ 'eliminar', 'eliminacao', 'rapida', 'semirrapida', 'consenso', 'mover', 'redirecionar', 'desligar' ] )
} );

/** Forma comparável de um título: espaços, e maiúscula no início do título e do nome após o domínio */
function titleKey( t ) {
	t = String( t || '' ).replace( /_/g, ' ' ).replace( /\s+/g, ' ' ).trim();
	return t.replace( /^([^:]*:\s*)?(.)/, function ( m, ns, c ) {
		return ( ns ? ns.charAt( 0 ).toUpperCase() + ns.slice( 1 ).toLowerCase().replace( /\s+$/, '' ) : '' ) + c.toUpperCase();
	} );
}

/** Lista de páginas blindadas: as de ronda.LOCKED e a página principal do wiki */
ronda.lockedPages = function () {
	var main = mw.config.get( 'wgMainPageTitle' );

	return ronda.LOCKED.pages.concat( main ? [ main ] : [] ).filter( function ( p ) {
		return p && String( p ).trim();
	} );
};

/** A página está blindada? */
ronda.isLocked = function ( title ) {
	var key = titleKey( title );

	if ( !title ) {
		return false;
	}
	return ronda.lockedPages().some( function ( p ) {
		p = String( p ).trim();
		return p.slice( -1 ) === '*' ? key.indexOf( titleKey( p.slice( 0, -1 ) ) ) === 0 && p.length > 1 : key === titleKey( p );
	} );
};

/*
 * Discussões de usuário (PDU): eliminar ou propor a eliminação só vale para subpáginas
 * (Usuário(a) Discussão:Fulano/Algo) e para a PDU de um usuário que não existe. A PDU
 * principal de uma conta existente, ou de um IP, fica fora dos módulos de eliminação.
 */
ronda.DELETION_MODULES = Object.freeze( [ 'eliminar', 'eliminacao', 'rapida', 'semirrapida', 'consenso' ] );

/**
 * A PDU principal de quem existe? (puro)
 * @param {number} ns
 * @param {string} title Título sem o domínio (wgTitle)
 * @param {boolean} ownerExists O MediaWiki reconhece o dono (wgRelevantUserName), ou é um IP
 */
ronda.isKeptUserTalk = function ( ns, title, ownerExists ) {
	return ns === 3 && String( title || '' ).indexOf( '/' ) === -1 && !!ownerExists;
};

/** A PDU do contexto não se elimina? (o dono vem da própria página, não do autor de um diff) */
ronda.keptUserTalk = function ( ctx ) {
	return !!ctx && ctx.ns === 3 && ronda.isKeptUserTalk( ctx.ns, ctx.title,
		!!mw.config.get( 'wgRelevantUserName' ) || mw.util.isIPAddress( String( ctx.title || '' ), true ) );
};

/** O módulo está bloqueado nesta página? (página blindada, ou eliminação numa PDU que fica) */
ronda.lockedFor = function ( mod, ctx ) {
	return !!ctx && ( ( ronda.LOCKED.modules.indexOf( mod.id ) !== -1 && ronda.isLocked( ctx.page || ctx.title ) ) ||
		( ronda.DELETION_MODULES.indexOf( mod.id ) !== -1 && ronda.keptUserTalk( ctx ) ) );
};

/** Chave do botão nas preferências da barra (toolbar.order, more e hidden) */
ronda.moduleKey = function ( mod ) {
	return mod.key || mod.id;
};

ronda.getModule = function ( id ) {
	return ronda.modules.filter( function ( m ) {
		return m.id === id;
	} )[ 0 ] || null;
};

/* ------------------------------------------------------------------ *
 * API
 * ------------------------------------------------------------------ */

/** Acrescenta o sufixo do resumo uma vez só (ronda.params pode ser chamado de novo) */
ronda.withSuffix = function ( text ) {
	var suffix = ronda.config.summarySuffix;

	if ( !suffix || !text || text.slice( -suffix.length ) === suffix ) {
		return text;
	}
	return text + suffix;
};

/** Acrescenta a etiqueta e o sufixo configurados aos parâmetros de escrita */
ronda.params = function ( params ) {
	if ( ronda.config.tag ) {
		params.tags = ronda.config.tag;
	}
	// Resumo ou motivo vazio fica só com o sufixo (ex.: moção sem motivo)
	[ 'summary', 'reason' ].forEach( function ( key ) {
		if ( typeof params[ key ] === 'string' ) {
			params[ key ] = params[ key ].trim()
				? ronda.withSuffix( params[ key ] )
				: ( ronda.config.summarySuffix || '' ).trim();
		}
	} );
	// Sem prazo de vigilância para o tipo de ação (ronda.watchExpiry): o parâmetro sai
	if ( params.watchlistexpiry === undefined || params.watchlistexpiry === '' ) {
		delete params.watchlistexpiry;
	}
	return params;
};

/**
 * Marca como patrulhadas as edições revertidas ou desfeitas (action=patrol pelo revid),
 * uma por vez. Só para quem pode patrulhar; edição já patrulhada, fora das mudanças
 * recentes ou que não se pode patrulhar não é erro. Resolve com quantas foram marcadas.
 * @param {number[]} revids
 */
ronda.patrolRevisions = function ( revids ) {
	var ids = ( revids || [] ).map( Number ).filter( function ( id, i, all ) {
			return id > 0 && all.indexOf( id ) === i;
		} ),
		done = 0;

	if ( !ids.length || !ronda.can( 'patrol' ) ) {
		return $.Deferred().resolve( 0 ).promise();
	}
	// Em paralelo: uma por revisão, mas sem esperar uma pela outra
	return $.when.apply( $, ids.map( function ( id ) {
		return ronda.api.postWithToken( 'patrol', ronda.params( { action: 'patrol', revid: id } ) ).then( function () {
			done++;
		}, function () {
			return $.Deferred().resolve().promise();
		} );
	} ) ).then( function () {
		return done;
	} );
};

/**
 * Vigilância de páginas criadas de propósito (discussão de PE, redirecionamentos
 * da proposta conjunta, #R numa página nova): vigiar por padrão, a menos que o
 * usuário tenha escolhido "Deixar de vigiar".
 */
ronda.creationWatchlist = function () {
	return ronda.config.watchlist === 'unwatch' ? 'unwatch' : 'watch';
};

/** Prazos oferecidos nas preferências: [ valor da API, mensagem ] ('' = sem prazo) */
ronda.WATCH_EXPIRIES = [
	[ '', 'core-prazo-sem-prazo' ],
	[ '1 week', 'core-prazo-1-semana' ],
	[ '2 weeks', 'core-prazo-2-semanas' ],
	[ '1 month', 'core-prazo-1-mes' ],
	[ '3 months', 'core-prazo-3-meses' ],
	[ '6 months', 'core-prazo-6-meses' ]
];

/**
 * Prazo da vigilância (watchlistexpiry) para um tipo de ação de ronda.config.watchExpiry
 * (revert, warn, tag, deletion, request, move), ou undefined quando não há prazo ou a
 * página não vai ser vigiada. ronda.params tira o parâmetro quando ele é undefined.
 * @param {string} kind
 * @param {string} [watchlist] valor do parâmetro watchlist da mesma escrita
 *  (padrão: ronda.config.watchlist)
 */
ronda.watchExpiry = function ( kind, watchlist ) {
	var expiry = ( ronda.config.watchExpiry || {} )[ kind ];

	watchlist = watchlist || ronda.config.watchlist;
	if ( !expiry || expiry === 'infinite' || ( watchlist !== 'watch' && watchlist !== 'preferences' ) ) {
		return undefined;
	}
	return expiry;
};

/**
 * Momento (ms) em que um prazo relativo como '1 week' ou '3 months' termina, a partir
 * de now; null se o formato não for reconhecido. Meses contam 31 dias e anos, 366:
 * na dúvida, o prazo pedido parece mais longo e a vigilância atual é mantida.
 */
ronda.watchExpiryTime = function ( expiry, now ) {
	var DAY = 24 * 60 * 60 * 1000,
		units = { day: DAY, week: 7 * DAY, month: 31 * DAY, year: 366 * DAY },
		m = /^\s*(\d+)\s*(day|week|month|year)s?\s*$/i.exec( String( expiry || '' ) ),
		t;

	if ( m ) {
		return now + parseInt( m[ 1 ], 10 ) * units[ m[ 2 ].toLowerCase() ];
	}
	t = Date.parse( expiry );
	return isNaN( t ) ? null : t;
};

/**
 * A vigilância atual deve ficar como está? Sim se for sem prazo (current vazio) ou
 * terminar depois do prazo pedido: a API trocaria a atual pela nova, mais curta.
 * @param {string|undefined} current watchlistexpiry da página (prop=info, inprop=watched)
 * @param {string} requested prazo pedido (ex.: '1 week')
 */
ronda.keepWatch = function ( current, requested, now ) {
	var until = ronda.watchExpiryTime( requested, now || Date.now() ),
		cur;

	if ( !current ) {
		return true;
	}
	cur = Date.parse( current );
	return until !== null && !isNaN( cur ) && cur >= until;
};

/*
 * Escritas com prazo de vigilância: antes de gravar, consulta se a página já é vigiada.
 * Se a vigilância atual for sem prazo ou mais longa, o prazo é retirado do pedido, para
 * não encurtá-la. Se a consulta falhar, grava como pedido.
 */
( function () {
	var post = api.postWithToken;

	api.postWithToken = function ( type, params, ajaxOptions ) {
		var self = this,
			title = params && ( params.title || params.from );

		function send( p ) {
			return post.call( self, type, p, ajaxOptions );
		}
		if ( !params || !params.watchlistexpiry || !title ) {
			return post.apply( self, arguments );
		}
		return api.get( { action: 'query', prop: 'info', inprop: 'watched', titles: title } ).then( function ( data ) {
			var page = data && data.query && data.query.pages && data.query.pages[ 0 ],
				p = params;

			if ( page && page.watched && ronda.keepWatch( page.watchlistexpiry, params.watchlistexpiry ) ) {
				p = $.extend( {}, params );
				delete p.watchlistexpiry;
			}
			return send( p );
		}, function () {
			return send( params );
		} );
	};
}() );

/*
 * Resultado das edições. Dois casos que a API não entrega como erro comum:
 * - result "Failure" (ex.: captcha) chega como sucesso do pedido, sem nada gravado: vira erro;
 * - resposta perdida (código "http": tempo esgotado, conexão): a edição pode ter sido gravada.
 *   Confere no histórico da página se ela está lá; se não der para conferir, o erro é
 *   "ronda-resultado-desconhecido". Repetir a mesma edição confere de novo antes de gravar,
 *   para uma nova tentativa não duplicar avisos e pedidos.
 */
( function () {
	var post = api.postWithToken,
		TTL = 10 * 60 * 1000,
		pending = {};

	function failure( code, info ) {
		return $.Deferred().reject( code, { error: { code: code, info: info } } ).promise();
	}

	function keyOf( p ) {
		return JSON.stringify( [ p.title, p.section, p.sectiontitle, p.text, p.appendtext, p.prependtext, p.undo, p.undoafter, p.summary ] );
	}

	function plain( text ) {
		return String( text || '' ).replace( /\s+/g, ' ' ).trim();
	}

	/** A edição está no histórico? Resolve com a resposta equivalente da API, ou null */
	function find( p, started ) {
		return api.get( { action: 'query', titles: p.title, prop: 'revisions', rvprop: 'ids|user|timestamp|comment',
			rvlimit: 20, curtimestamp: true } ).then( function ( d ) {
			var page = ( ( d.query || {} ).pages || [] )[ 0 ] || {},
				// O início do pedido no relógio do servidor (o do computador pode estar errado)
				since = Date.parse( d.curtimestamp ) - ( Date.now() - started ) - 2000,
				summary = plain( p.summary ).slice( 0, 60 ),
				rev = ( page.revisions || [] ).filter( function ( r ) {
					return r.user === ronda.me && Date.parse( r.timestamp ) >= since && plain( r.comment ).indexOf( summary ) !== -1;
				} )[ 0 ];

			return rev ? { edit: { result: 'Success', title: page.title, newrevid: rev.revid, oldrevid: rev.parentid || 0, 'new': !rev.parentid } } : null;
		} );
	}

	function unknown() {
		return failure( 'ronda-resultado-desconhecido', ronda.msg( 'core-resultado-desconhecido' ) );
	}

	api.postWithToken = function ( type, params ) {
		var self = this,
			args = arguments,
			key;

		function send() {
			var started = Date.now(),
				req = post.apply( self, args );

			return req.then( function ( res ) {
				var e = res && res.edit;

				delete pending[ key ];
				if ( e && e.result === 'Failure' ) {
					return failure( e.captcha ? 'captcha' : e.code || 'ronda-edicao-recusada',
						ronda.msg( e.captcha ? 'core-edicao-captcha' : 'core-edicao-recusada', e.info || e.code || '' ) );
				}
				return req;
			}, function ( code, data ) {
				if ( code !== 'http' || ( data && data.textStatus === 'abort' ) ) {
					delete pending[ key ];
					return req;
				}
				// Fica anotada mesmo que não apareça agora: o servidor pode terminar de gravar depois
				pending[ key ] = pending[ key ] || started;
				return find( params, started ).then( function ( found ) {
					if ( found ) {
						delete pending[ key ];
						return found;
					}
					return req;
				}, unknown );
			} );
		}

		if ( !params || params.action !== 'edit' || !params.title ) {
			return post.apply( self, args );
		}
		key = keyOf( params );
		if ( pending[ key ] && Date.now() - pending[ key ] < TTL ) {
			return find( params, pending[ key ] ).then( function ( found ) {
				if ( found ) {
					delete pending[ key ];
					return found;
				}
				return send();
			}, unknown );
		}
		delete pending[ key ];
		return send();
	};
}() );

/**
 * Predefinição citada num resumo de edição: {{[[Pre:Nome|Nome]]}}
 * (Pre: é um atalho válido para Predefinição: na pt.wiki).
 */
ronda.tpl = function ( name ) {
	name = String( name ).split( '|' )[ 0 ].replace( /^subst:/i, '' ).trim();
	return '{{[[Pre:' + name + '|' + name + ']]}}';
};

ronda.post = function ( params ) {
	return api.postWithToken( 'csrf', ronda.params( params ) );
};

ronda.loadMessages = function ( names ) {
	return api.loadMessagesIfMissing( names, { amlang: mw.config.get( 'wgContentLanguage' ) } );
};

/**
 * Sessão expirada: a API recusou um pedido por causa do assert: 'user'. Um aviso só
 * (a etiqueta substitui o anterior), que fica na tela até ser fechado.
 */
ronda.sessionExpired = function () {
	var $msg = $( '<span></span>' ).append( document.createTextNode( ronda.msg( 'core-sessao-expirada' ) + ' ' ),
		// Entrar numa aba nova, sem perder o que está aberto nesta (diálogos, textos)
		$( '<a target="_blank" rel="noopener"></a>' )
			.attr( 'href', mw.util.getUrl( 'Special:UserLogin', { returnto: mw.config.get( 'wgPageName' ) || '' } ) )
			.text( ronda.msg( 'core-sessao-entrar' ) ) );

	mw.notify( $msg, {
		type: 'error',
		title: ronda.msg( 'core-nome' ),
		autoHide: false,
		tag: 'ronda-sessao'
	} );
};

// Todo pedido do Ronda (leitura ou escrita) passa por aqui; a promessa devolvida é a
// original, para não perder o abort() do mw.Api
[ 'get', 'post', 'postWithToken' ].forEach( function ( method ) {
	var original = api[ method ];

	api[ method ] = function () {
		var req = original.apply( this, arguments );

		req.then( null, function ( code ) {
			if ( code === 'assertuserfailed' ) {
				ronda.sessionExpired();
			}
		} );
		return req;
	};
} );

/* ---------------- Menus de motivos (ipbreason-dropdown etc.) ---------------- */

var REASONS_TTL = 7 * 24 * 60 * 60 * 1000, // 1 semana, como no FastButtonsEliminar
	// Mensagens que dependem do domínio (#switch etc.) e por isso são expandidas
	EXPAND_REASONS = [ 'deletereason-dropdown' ];

/*
 * Utilitários comuns — uma implementação só para os módulos (antes copiados em cada um).
 */
ronda.util = {
	/** [[a|b]] → b, [[a]] → a */
	plainLinks: function ( text ) {
		return String( text || '' )
			.replace( /\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1' )
			.replace( /\[\[([^\]]+)\]\]/g, '$1' );
	},
	/** "a", "a e b", "a, b e c" */
	listText: function ( values ) {
		return values.length < 2 ? values.join( '' ) : values.slice( 0, -1 ).join( ', ' ) + ' e ' + values[ values.length - 1 ];
	},
	/** Promessa que nunca falha: erro vira null (consultas opcionais de painéis) */
	soft: function ( promise ) {
		return promise.then( function ( d ) {
			return d;
		}, function () {
			return $.Deferred().resolve( null ).promise();
		} );
	},
	/** Mensagem do MediaWiki, ou o texto dado se ela não existir */
	msgOr: function ( key, fallback ) {
		return mw.message( key ).exists() ? mw.message( key ).text() : fallback;
	},
	/** Data em pt-BR (dd/mm/aaaa) */
	formatDate: function ( time ) {
		return new Date( time ).toLocaleDateString( 'pt-BR' );
	},
	/** Separador " · " das linhas dos painéis */
	sep: function () {
		return document.createTextNode( ' · ' );
	}
};

function stripLinks( text ) {
	return ronda.util.plainLinks( text );
}

/**
 * Converte "* grupo / ** opção" em [ { label, options: [ { label, value } ] } ].
 * label = texto sem wikiligações (exibição); value = wikitexto original (sumário).
 */
ronda.parseDropdown = function ( text ) {
	var groups = [],
		current = null;

	( text || '' ).split( '\n' ).forEach( function ( line ) {
		var m = line.match( /^(\*+)\s*(.+?)\s*$/ );

		if ( !m ) {
			return;
		}

		if ( m[ 1 ].length === 1 ) {
			current = { label: stripLinks( m[ 2 ] ), options: [] };
			groups.push( current );
		} else {
			if ( !current ) {
				current = { label: '', options: [] };
				groups.push( current );
			}
			current.options.push( { label: stripLinks( m[ 2 ] ), value: m[ 2 ] } );
		}
	} );

	return groups.filter( function ( g ) {
		return g.options.length;
	} );
};

/**
 * Motivos de um menu nativo (MediaWiki:<mensagem>).
 * Por padrão vem o texto cru da mensagem: expandir tudo (amenableparser)
 * também expande as predefinições usadas nos motivos, como as de
 * MediaWiki:Ipbreason-dropdown, e o menu passa a mostrar o HTML delas.
 * Só as mensagens de EXPAND_REASONS são expandidas, no contexto da página
 * (amtitle): na pt.wiki o MediaWiki:Deletereason-dropdown muda conforme o
 * domínio. Cache (mw.storage, 1 semana) por mensagem + domínio.
 * Com uma lista de mensagens, junta os grupos de todas, na ordem dada;
 * uma mensagem que falhar só fica de fora.
 * @param {string|string[]} msgName
 * @param {Object|null} ctx Contexto da página; null para menus que não dependem dela
 * @param {boolean} [refresh] Ignora o cache
 * @return {jQuery.Promise} resolve com os grupos
 */
ronda.reasons = function ( msgName, ctx, refresh ) {
	var params, key, cached, expand;

	if ( Array.isArray( msgName ) ) {
		return $.when.apply( $, msgName.map( function ( name ) {
			return ronda.reasons( name, ctx, refresh ).then( null, function () {
				return $.Deferred().resolve( [] ).promise();
			} );
		} ) ).then( function () {
			return [].concat.apply( [], [].slice.call( arguments ) );
		} );
	}

	expand = EXPAND_REASONS.indexOf( msgName ) !== -1;
	key = 'ronda-reasons-v2-' + msgName + '-' + ( expand && ctx ? ctx.ns : 'x' );
	cached = !refresh && mw.storage.getObject( key );

	if ( cached && cached.groups && Date.now() - cached.t < REASONS_TTL ) {
		return $.Deferred().resolve( cached.groups ).promise();
	}

	params = {
		action: 'query',
		meta: 'allmessages',
		ammessages: msgName,
		amlang: mw.config.get( 'wgContentLanguage' )
	};
	if ( expand ) {
		params.amenableparser = true;
		if ( ctx ) {
			params.amtitle = ctx.page;
		}
	}

	return api.get( params ).then( function ( data ) {
		var msg = data.query.allmessages[ 0 ],
			groups = ( msg && !msg.missing ) ? ronda.parseDropdown( msg.content ) : [];

		if ( groups.length ) {
			mw.storage.setObject( key, { t: Date.now(), groups: groups } );
		}
		return groups;
	} );
};

/** Procura nos grupos a primeira opção cujo valor ou rótulo casa com a expressão */
ronda.findReason = function ( groups, re ) {
	var found = null;

	groups.forEach( function ( g ) {
		g.options.forEach( function ( o ) {
			if ( !found && ( re.test( o.value ) || re.test( o.label ) ) ) {
				found = o;
			}
		} );
	} );

	return found;
};

/** Nova seção na discussão de um usuário */
ronda.notifyUser = function ( user, header, text, summary ) {
	return api.newSection(
		mw.config.get( 'wgFormattedNamespaces' )[ 3 ] + ':' + user,
		header,
		text,
		// sectiontitle explícito: sem ele, o MediaWiki usa o resumo (com o sufixo
		// do Ronda) como título da seção
		ronda.params( { sectiontitle: header, summary: summary, watchlist: ronda.config.watchlist, watchlistexpiry: ronda.watchExpiry( 'warn' ) } )
	);
};

ronda.fail = function ( code, data ) {
	var msg;

	// Sessão expirada: o aviso próprio (ronda.sessionExpired) já foi mostrado
	if ( code === 'assertuserfailed' ) {
		return;
	}
	msg = ( data && typeof data === 'object' && api.getErrorMessage )
		? api.getErrorMessage( data )
		: ronda.msg( 'core-erro', code || 'desconhecido' );

	mw.notify( msg, { type: 'error', title: ronda.msg( 'core-nome' ), autoHide: false } );
};

/**
 * Aviso de que a página mudou desde que foi aberta (já marcada, já eliminada), com o
 * botão Recarregar. No formulário de edição, sem o botão: recarregar perderia o texto.
 * @param {string} text
 */
ronda.notifyStale = function ( text ) {
	var $msg = $( '<div></div>' ).append( $( '<span></span>' ).text( text ) );

	if ( !ronda.inEditForm() ) {
		$msg.append( ' ', $( '<a href="#" role="button" class="ronda-reload"></a>' )
			.text( ronda.msg( 'core-recarregar' ) )
			.on( 'click', function ( ev ) {
				ev.preventDefault();
				location.reload();
			} ) );
	}
	mw.notify( $msg, { type: 'warn', title: ronda.msg( 'core-nome' ), tag: 'ronda-stale', autoHideSeconds: 'long' } );
};
	
/**
 * Limites das ações em lote (Lote, Desligar, Religar): acima de batch.max páginas
 * nada é feito; a partir de batch.confirmFrom (ou sempre, com o.always), pede confirmação.
 * @param {number} count Páginas escolhidas
 * @param {string} question Texto da confirmação
 * @param {string} okLabel Botão que confirma
 * @param {Object} [o] { always: confirmar com qualquer número }
 * @return {jQuery.Promise} resolvida para seguir; rejeitada se passou do limite ou foi cancelada
 */
/** Administrador (grupo sysop): pode passar do limite das ações em lote */
ronda.isAdmin = function () {
	return ( mw.config.get( 'wgUserGroups' ) || [] ).indexOf( 'sysop' ) !== -1;
};

/** Acima do limite, para administradores: todas, as primeiras ou voltar. Resolve 'all' ou 'first' */
function overLimitAdmin( count, max ) {
	var d = $.Deferred(),
		$dlg = ronda.ui.dialog( {
			title: ronda.msg( 'patrulha-confirmar' ),
			width: 480,
			content: $( '<p></p>' ).text( ronda.msg( 'core-lote-limite-admin', count, max ) ),
			buttons: [ { text: ronda.msg( 'core-lote-processar-todas', count ), 'class': 'ui-priority-primary ui-button-red', click: function () {
				d.resolve( 'all' );
				ronda.ui.close( $dlg );
			} }, { text: ronda.msg( 'core-lote-processar-primeiras', max ), click: function () {
				d.resolve( 'first' );
				ronda.ui.close( $dlg );
			} }, { text: ronda.msg( 'core-lote-voltar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
		} );

	$dlg.on( 'dialogclose', function () {
		if ( d.state() === 'pending' ) {
			d.reject( 'ronda-batch-limit' );
		}
	} );
	// O foco fica em "Voltar": um Enter por hábito não passa do limite
	$dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' ).eq( 2 ).trigger( 'focus' );
	return d.promise();
}

ronda.batchGuard = function ( items, question, okLabel, o ) {
	var cfg = ronda.config.batch || {},
		max = Number( cfg.max ) || 50,
		from = Number( cfg.confirmFrom ) || 15,
		take = items,
		rest = [],
		ask = function ( n ) {
			return typeof question === 'function' ? question( n ) : question;
		},
		step = $.Deferred().resolve().promise();

	// Acima do limite: nada parcial sem consentimento. A pessoa escolhe processar as
	// primeiras (na ordem da lista) ou voltar e ajustar a seleção (que fica como estava).
	// Administradores também podem passar do limite (depois vem a confirmação com o número)
	if ( items.length > max && ronda.isAdmin() ) {
		step = overLimitAdmin( items.length, max ).then( function ( choice ) {
			if ( choice === 'first' ) {
				take = items.slice( 0, max );
				rest = items.slice( max );
			}
		} );
	} else if ( items.length > max ) {
		step = ronda.ui.confirm( ronda.msg( 'core-lote-limite', items.length, max ),
			ronda.msg( 'core-lote-processar-primeiras', max ),
			{ cancelLabel: ronda.msg( 'core-lote-voltar' ), danger: false } ).then( function () {
			take = items.slice( 0, max );
			rest = items.slice( max );
		}, function () {
			return $.Deferred().reject( 'ronda-batch-limit' ).promise();
		} );
	}
	return step.then( function () {
		var result = { items: take, rest: rest };

		if ( ( o && o.always ) || take.length >= from ) {
			return ronda.ui.confirm( ask( take.length ), okLabel ).then( function () {
				return result;
			} );
		}
		return result;
	} );
};

/** Depois de um lote parcial: as páginas que ficaram de fora, num bloco para copiar */
ronda.batchRest = function ( titles ) {
	var $text = $( '<textarea readonly class="ronda-lote-resto"></textarea>' )
			.attr( 'rows', Math.min( 10, titles.length ) )
			.val( titles.join( '\n' ) ),
		$dlg;

	if ( !titles.length ) {
		return;
	}
	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'core-lote-resto-titulo', titles.length ),
		width: 480,
		content: $( '<div></div>' ).append( $( '<p></p>' ).text( ronda.msg( 'core-lote-resto-texto' ) ), $text ),
		buttons: [ { text: ronda.msg( 'core-lote-copiar' ), 'class': 'ui-priority-primary ui-button-blue', click: function () {
			$text.trigger( 'select' );
			if ( navigator.clipboard ) {
				navigator.clipboard.writeText( $text.val() );
			} else if ( document.execCommand ) {
				document.execCommand( 'copy' );
			}
			mw.notify( ronda.msg( 'core-lote-copiado' ), { title: ronda.msg( 'core-nome' ), tag: 'ronda-lote-resto' } );
		} }, { text: ronda.msg( 'core-fechar' ), click: function () {
			ronda.ui.close( $dlg );
		} } ]
	} );
	return $dlg;
};

/**
 * Executa fn( item ) para cada item, um de cada vez, sem parar nos erros.
 * @return {jQuery.Promise} resolve com [ { item, ok, code } ]
 */
ronda.sequence = function ( items, fn, onStep ) {
	var i = 0,
		results = [],
		d = $.Deferred();

	( function next() {
		var item;

		if ( i >= items.length ) {
			d.resolve( results );
			return;
		}

		item = items[ i++ ];
		$.when( fn( item ) ).then( function () {
			results.push( { item: item, ok: true } );
		}, function ( code, data ) {
			results.push( { item: item, ok: false, code: code, data: data } );
		} ).always( function () {
			if ( onStep ) {
				onStep( i, items.length, results[ results.length - 1 ] );
			}
			next();
		} );
	}() );

	return d.promise();
};

/** Junta motivo do menu + texto livre, como os formulários nativos */
ronda.joinReason = function ( selected, extra ) {
	selected = ( selected || '' ).trim();
	extra = ( extra || '' ).trim();

	if ( selected && extra ) {
		return selected + ': ' + extra;
	}
	return selected || extra;
};

/**
 * Substituto para String#replace que insere o texto como está: sem função, padrões
 * como $&, $1 ou $$ no texto do usuário seriam interpretados pelo replace.
 */
/**
 * Resumo de reversão a partir do modelo das preferências — o único preenchimento para
 * Reverter, reversão rápida, restaurar versão e "reverter todas no topo".
 * $1 = autor da versão restaurada, $2 = usuário revertido, $3 = número da versão, $4 = motivo.
 * Um ":" solto no fim (motivo vazio) sai; o comentário, se houver, vai entre parênteses.
 * @param {Object} o { restored, target, revid, reason, comment }
 */
ronda.revertSummary = function ( tpl, o ) {
	var s = String( tpl || '' )
		.replace( /\{\{PLURAL:\$5\|([^|}]*)\|([^}]*)\}\}/g, function ( m, one, many ) {
			return Math.abs( Number( o.count ) ) < 2 ? one : many;
		} )
		.split( '$5' ).join( o.count === undefined || o.count === null ? '' : String( o.count ) )
		.split( '$1' ).join( o.restored === undefined || o.restored === null ? '?' : String( o.restored ) )
		.split( '$2' ).join( String( o.target || '' ) )
		.split( '$3' ).join( o.revid === undefined || o.revid === null ? '' : String( o.revid ) )
		.split( '$4' ).join( String( o.reason || '' ) )
		.replace( /:\s*$/, '' );

	return o.comment ? s + ' (' + o.comment + ')' : s;
};

ronda.literal = function ( value ) {
	var text = value === null || value === undefined ? '' : String( value );

	return function () {
		return text;
	};
};

/**
 * O texto com as partes que não são transcluídas na própria página trocadas por espaços
 * (o tamanho e as posições não mudam): comentários <!-- -->, <nowiki>, <pre>,
 * <syntaxhighlight>/<source>, <math>, <chem>, <score> e <includeonly> (só vale onde a
 * página é transcluída). Um "{{ER|…}}" escrito ali é texto, não uma marcação.
 */
ronda.liveWikitext = function ( text ) {
	var blank = function ( m ) {
		return m.replace( /[^\n]/g, ' ' );
	};

	return String( text || '' )
		.replace( /<!--[\s\S]*?(?:-->|$)/g, blank )
		// Sem "/" nos atributos: <nowiki/> e <nowiki /> não abrem nada
		.replace( /<(nowiki|pre|syntaxhighlight|source|math|chem|score|includeonly)(?:\s[^>\/]*)?>[\s\S]*?(?:<\/\1\s*>|$)/gi, blank );
};

/**
 * Parâmetros da primeira chamada de uma predefinição no texto, respeitando
 * predefinições e ligações aninhadas (a barra de [[A|b]] não separa parâmetros).
 * @param {string} text
 * @param {string} name Nome da predefinição (sem distinção de maiúscula na primeira letra)
 * @return {Object|null} { '1': …, '2': …, 'nome': … } com os valores sem espaços nas pontas
 */
ronda.templateParams = function ( text, name ) {
	var re = new RegExp( '\\{\\{\\s*(?:subst:)?[' + name.charAt( 0 ).toUpperCase() + name.charAt( 0 ).toLowerCase() + ']' +
			name.slice( 1 ).replace( /[.*+?^${}()|[\]\\]/g, '\\$&' ).replace( / /g, '[ _]' ) + '\\s*(?=[|}])' ),
		// Procura só no que é transcluído (fora de comentários, <nowiki> etc.); os valores
		// vêm do texto original, nas mesmas posições
		m = re.exec( ronda.liveWikitext( text ) ),
		out = {},
		parts = [],
		cur = '',
		depth = 0,
		i, two, pos = 1;

	if ( !m ) {
		return null;
	}
	text = String( text );
	for ( i = m.index + m[ 0 ].length; i < text.length; i++ ) {
		two = text.substr( i, 2 );
		if ( two === '{{' || two === '[[' ) {
			depth++;
			cur += two;
			i++;
		} else if ( two === '}}' && depth === 0 ) {
			parts.push( cur );
			break;
		} else if ( two === '}}' || two === ']]' ) {
			depth = Math.max( 0, depth - 1 );
			cur += two;
			i++;
		} else if ( text[ i ] === '|' && depth === 0 ) {
			parts.push( cur );
			cur = '';
		} else {
			cur += text[ i ];
		}
	}
	// parts[ 0 ] é o que vem entre o nome e a primeira barra (vazio)
	parts.slice( 1 ).forEach( function ( p ) {
		var eq = p.match( /^\s*([^=\[\]{}|]+?)\s*=([\s\S]*)$/ );

		if ( eq ) {
			out[ eq[ 1 ] ] = eq[ 2 ].trim();
		} else {
			out[ String( pos++ ) ] = p.trim();
		}
	} );
	return out;
};

/**
 * Escapa barras verticais para uso em parâmetros de predefinição.
 * As que estão dentro de [[…]] e {{…}} ficam como estão: são do próprio link ou predefinição.
 * Um "}}" sem abertura correspondente vira &#125;&#125;, para não fechar a predefinição.
 */
ronda.templateSafe = function ( text ) {
	var depth = 0;

	return String( text == null ? '' : text ).replace( /\[\[|\]\]|\{\{|\}\}|\|/g, function ( m ) {
		if ( m === '[[' || m === '{{' ) {
			depth++;
		} else if ( m === ']]' || m === '}}' ) {
			// Fechamento solto (sem abertura antes) fecharia a predefinição: vira entidade
			if ( !depth ) {
				return m === '}}' ? '&#125;&#125;' : m;
			}
			depth--;
		} else if ( !depth ) {
			return '{{!}}';
		}
		return m;
	} );
};

ronda.ui = {};

/* ------------------------------------------------------------------ *
 * Ajudantes comuns aos módulos que marcam páginas e avisam criadores
 * ------------------------------------------------------------------ */

ronda.ELIMINATION_TAG = /\{\{\s*(?:subst:)?(?:ER|ER-múltipla|ESR(?:2|-[\w\-]+)?|apagar\d*|usuário(?:\(a\))?:salebot\/impróprio)\s*[|}]/i;

/** A página já tem marcação de eliminação (ER, ER-múltipla, ESR, Apagar)? */
ronda.hasEliminationTag = function ( text ) {
	return ronda.ELIMINATION_TAG.test( ronda.liveWikitext( text ) );
};

/**
 * Marcações de eliminação rápida: {{ER|regra|2=assinatura|3=obs}} (uma regra) e
 * {{ER-múltipla|regra|regra|…|proponente=assinatura|obs=obs}} (duas a dez regras).
 */
ronda.speedy = {
	/** Nome da predefinição de várias regras */
	MULTI: 'ER-múltipla',
	MAX: 10,

	/**
	 * Código canônico de uma regra ou atalho ("spam" → "G6"), como a {{Er/código}};
	 * '' se não for reconhecida. Atalhos em ronda.catalog.speedyAliases.
	 */
	code: function ( value ) {
		var s = String( value || '' ).trim().toLowerCase(),
			aliases = ronda.catalog.speedyAliases || {},
			known = ( ronda.catalog.speedy || [] ).some( function ( r ) {
				return String( r.rule ).toLowerCase() === s;
			} );

		if ( !s ) {
			return '';
		}
		if ( known || s === '0' ) {
			return s.toUpperCase();
		}
		return aliases[ s ] || '';
	},

	/**
	 * Lê a marcação de ER do texto (a primeira, {{ER}} ou {{ER-múltipla}}).
	 * @return {Object|null} { multiple, rules: códigos sem repetição, invalid: valores
	 *   não reconhecidos (ex.: assinatura posta como regra), obs, proposer }
	 */
	parse: function ( text ) {
		// Também na grafia com "r" minúsculo, de marcações feitas antes da mudança de nome
		var p = ronda.templateParams( text, ronda.speedy.MULTI ) ||
				ronda.templateParams( text, ronda.speedy.MULTI.charAt( 0 ) + ronda.speedy.MULTI.slice( 1 ).toLowerCase() ),
			multiple = !!p,
			rules = [],
			invalid = [],
			i, v, c;

		function add( value ) {
			c = ronda.speedy.code( value );
			if ( c ) {
				if ( rules.indexOf( c ) === -1 ) {
					rules.push( c );
				}
			} else if ( value ) {
				invalid.push( value );
			}
		}

		if ( !p ) {
			p = ronda.templateParams( text, 'ER' );
			if ( !p ) {
				return null;
			}
			add( p[ '1' ] );
			return { multiple: false, rules: rules, invalid: invalid, obs: p[ '3' ] || '', proposer: p[ '2' ] || '' };
		}
		for ( i = 1; i <= ronda.speedy.MAX; i++ ) {
			v = p[ String( i ) ];
			if ( v ) {
				add( v );
			}
		}
		return { multiple: multiple, rules: rules, invalid: invalid,
			obs: p.obs || p[ 'observações' ] || '', proposer: p.proponente || p.assinatura || '' };
	},

	/**
	 * Aviso ao criador para um conjunto de regras (campo warn de ronda.catalog.speedy):
	 * 'required' se alguma exigir (regra desconhecida também exige), senão 'on' se alguma
	 * sugerir, senão 'off'; 'none' só se nenhuma regra tiver aviso.
	 * @param {string|string[]} rules códigos, em lista ou num texto ("G6, A4")
	 */
	/**
	 * Parâmetros do {{Aviso-ER}} depois da página, como no FastButtons:
	 * uma regra → |A4|3=obs; várias → |2=G6|4=A4|5=A3|3=obs
	 * (1ª regra no 2, observação no 3, as demais do 4 ao 12).
	 * @param {string[]} rules códigos das regras
	 * @param {string} [obs] observação (já protegida para parâmetro)
	 * @return {string}
	 */
	warnParams: function ( rules, obs ) {
		var out = rules.length > 1
			? rules.map( function ( rule, i ) {
				return '|' + ( i === 0 ? 2 : i + 3 ) + '=' + rule;
			} ).join( '' )
			: '|' + ( rules[ 0 ] || '' );

		return out + ( obs ? '|3=' + obs : '' );
	},

	warnMode: function ( rules ) {
		var order = [ 'none', 'off', 'on', 'required' ],
			best = 0;

		rules = typeof rules === 'string' ? rules.split( /[\s,;|]+/ ) : rules || [];
		rules = rules.filter( Boolean );
		if ( !rules.length ) {
			return 'required';
		}
		rules.forEach( function ( rule ) {
			var code = ronda.speedy.code( rule ) || String( rule ).trim().toUpperCase(),
				entry = ( ronda.catalog.speedy || [] ).filter( function ( r ) {
					return String( r.rule ).toUpperCase() === code;
				} )[ 0 ],
				mode = entry ? entry.warn || 'required' : 'required';

			best = Math.max( best, order.indexOf( mode ) );
		} );
		return order[ best ];
	}
};

/** rcid do link "Marcar como patrulhada", se houver */
ronda.patrolRcid = function () {
	var href = $( '.patrollink a' ).first().attr( 'href' );

	return href ? mw.util.getParamValue( 'rcid', href ) : null;
};

/** Marcas em predefinições, userboxes e páginas transcluídas vão em <noinclude> */
ronda.useNoinclude = function ( page ) {
	return page.ns === 10 || page.title.indexOf( 'Wikipédia:Userbox/' ) === 0 || !!page.transcluded;
};

/**
 * Criador da página, se puder ser avisado (critérios do FastButtons): não é
 * você, a página não veio de uma moção e não é um IP que criou há mais de 24 h.
 * @return {jQuery.Promise} resolve com o nome ou null
 */
/**
 * Criador da página e se ele pode ser avisado — o critério único para todos os módulos:
 * não é quem está usando o Ronda; IP só nas primeiras 24 h; página que só tem a edição
 * de moção (redirecionamento deixado por moção) não tem criador a avisar.
 * onlyCreator: só o criador (e quem usa o Ronda) editou, sem contar moções.
 * @return {jQuery.Promise} { creator: string|null, onlyCreator: boolean }
 */
ronda.creatorInfo = function ( title ) {
	var MOVE = /moveu \[\[.+?\]\] para \[\[.+?\]\]/;

	return api.get( {
		action: 'query',
		titles: title,
		prop: 'revisions',
		rvprop: 'user|timestamp|comment',
		rvlimit: 'max',
		rvdir: 'newer'
	} ).then( function ( data ) {
		var revs = data.query.pages[ 0 ].revisions || [],
			first = revs[ 0 ],
			me = ronda.me,
			creator = first && first.user;

		if ( !creator || creator === me
			|| ( revs.length === 1 && MOVE.test( first.comment || '' ) )
			|| ( mw.util.isIPAddress( creator ) && Date.parse( first.timestamp ) + 864e5 < Date.now() )
		) {
			return { creator: null, onlyCreator: false };
		}
		return {
			creator: creator,
			// Com o histórico cortado, não dá para afirmar que ninguém mais editou
			onlyCreator: !data[ 'continue' ] && revs.every( function ( r ) {
				return r.user === creator || r.user === me || MOVE.test( r.comment || '' );
			} )
		};
	} );
};

/** Criador que pode ser avisado, ou null (ronda.creatorInfo) */
ronda.eligibleCreator = function ( title ) {
	return ronda.creatorInfo( title ).then( function ( info ) {
		return info.creator;
	} );
};

/**
 * Avisa o criador com {{subst:<code>}} ~~~~.
 * @return {jQuery.Promise} resolve com um texto para o registro
 */
/**
 * Avisa o criador da página (se for elegível) numa única edição da discussão.
 * @param {string} title Página
 * @param {string|null} code Predefinição do aviso de eliminação (sem subst:), ou null
 * @param {string} [summary]
 * @param {Function} [extra] function( criador ) → { text, summary } ou promessa disso:
 *  um aviso a mais (ex.: vandalismo), enviado na mesma edição
 */
/**
 * Boas-vindas a quem recebe um aviso e ainda não tem página de discussão (marcações de
 * eliminação e de manutenção), no topo da discussão, como no Avisar.
 */
ronda.welcomeUser = {
	/** {{subst:bem-vindo…}} ~~~~ (a de IP para IPs) */
	text: function ( user ) {
		var w = ronda.catalog.welcome;

		return '{{subst:' + ( mw.util.isIPAddress( user, true ) ? w.ip : w.user ) + '}} ~~' + '~~';
	},

	/** Resolve com true se a discussão do usuário não existe (falha na consulta: false) */
	talkMissing: function ( user ) {
		return api.get( { action: 'query', titles: mw.config.get( 'wgFormattedNamespaces' )[ 3 ] + ':' + user, prop: 'info' } )
			.then( function ( d ) {
				return !!( ( d.query.pages || [] )[ 0 ] || {} ).missing;
			}, function () {
				return false;
			} );
	},

	/**
	 * Caixa "Mandar mensagem de boas-vindas" para um diálogo que avisa alguém. Começa
	 * escondida; aparece, marcada, só se quem vai receber o aviso não tiver discussão.
	 * @param {string|jQuery.Promise} recipient nome, ou promessa dele (null: ninguém a avisar)
	 * @return {Object} { $element, wanted() }
	 */
	option: function ( recipient ) {
		var cb = ronda.ui.checkbox( '', true ),
			shown = false;

		cb.$element.addClass( 'ronda-welcome-option' ).hide();
		$.when( recipient ).then( function ( user ) {
			return user ? ronda.welcomeUser.talkMissing( user ).then( function ( missing ) {
				if ( missing ) {
					shown = true;
					cb.$element.find( 'label' ).text( ronda.msg( 'core-boas-vindas-opcao', user ) );
					cb.$element.show();
				}
			} ) : null;
		} );
		return {
			$element: cb.$element,
			wanted: function () {
				return shown && cb.isChecked();
			}
		};
	},

	/**
	 * Acrescenta as boas-vindas a uma edição da discussão de user (appendtext), se ela
	 * ainda não existir na hora de gravar: prependtext e o resumo "Bem vindo + …".
	 * @return {jQuery.Promise} os parâmetros, com ou sem as boas-vindas
	 */
	prepend: function ( params, user ) {
		return ronda.welcomeUser.talkMissing( user ).then( function ( missing ) {
			if ( !missing ) {
				return params;
			}
			return $.extend( {}, params, {
				prependtext: ronda.welcomeUser.text( user ) + '\n\n',
				appendtext: String( params.appendtext || '' ).replace( /^\n+/, '' ),
				summary: 'Bem vindo + ' + ( params.summary || '' )
			} );
		} );
	}
};

/**
 * Aviso ao criador da página.
 * @param {Object} [opts] { welcome: true } = boas-vindas, se a discussão dele não existir
 */
ronda.warnCreator = function ( title, code, summary, extra, opts ) {
	return ronda.eligibleCreator( title ).then( function ( creator ) {
		if ( !creator ) {
			return ronda.msg( 'core-sem-aviso-criador-nao-elegivel' );
		}

		return $.when( extra ? extra( creator ) : null ).then( function ( add ) {
			var parts = [],
				summaries = [];

			if ( code ) {
				parts.push( '{{subst:' + code + '}} ~~' + '~~' );
				summaries.push( summary || 'Aviso: proposta de eliminação de [[' + title + ']]' );
			}
			if ( add && add.text ) {
				parts.push( add.text );
				summaries.push( add.summary );
			}
			if ( !parts.length ) {
				return ronda.msg( 'core-sem-aviso-criador-nao-elegivel' );
			}

			var params = {
				action: 'edit',
				title: mw.config.get( 'wgFormattedNamespaces' )[ 3 ] + ':' + creator,
				appendtext: '\n\n' + parts.join( '\n\n' ),
				summary: summaries.join( '; ' ),
				watchlist: ronda.config.watchlist,
				watchlistexpiry: ronda.watchExpiry( 'warn' )
			};

			return ( opts && opts.welcome ? ronda.welcomeUser.prepend( params, creator ) : $.Deferred().resolve( params ).promise() )
				.then( function ( p ) {
					return ronda.post( p );
				} ).then( function () {
					return ronda.msg( 'core-aviso-enviado-a', creator );
				} );
		} );
	} );
};

/* ---------------- Edição da página atual (leitura ou formulário de edição) ---------------- */

function editForm() {
	var $box = $( '#wpTextbox1' );

	return ronda.ctx && ronda.ctx.type === 'edit' && $box.length ? $box : null;
}

/** Junta um resumo ao que já está no campo de resumo do formulário */
function appendSummary( summary ) {
	var $sum = $( '#wpSummary' ),
		cur = ( $sum.val() || '' ).trim();

	if ( !summary ) {
		return;
	}
	$sum.val( cur ? cur + '; ' + summary.replace( /^./, function ( c ) {
		return c.toLowerCase();
	} ) : summary );
}

/**
 * Edita uma página aplicando transform( { content } ) → parâmetros (como mw.Api#edit).
 * Na página atual em modo de edição, como no FastButtons, a alteração vai para a
 * caixa de texto e o resumo para o campo de resumo, sem salvar.
 * @return {jQuery.Promise} resolve com { form: boolean }
 */
ronda.editPage = function ( title, transform ) {
	var $box = editForm();

	if ( $box && title === ronda.ctx.page ) {
		return $.when( transform( { content: $box.val() } ) ).then( function ( params ) {
			$box.val( params.text ).trigger( 'input' );
			appendSummary( params.summary );
			return { form: true };
		} );
	}

	return api.edit( title, transform ).then( function () {
		return { form: false };
	} );
};

/** O formulário de edição da página atual está aberto? */
ronda.inEditForm = function () {
	return !!editForm();
};

/**
 * Executa fn() quando o usuário clicar em "Publicar alterações" e só então
 * envia o formulário (usado para avisos depois de marcar no modo de edição).
 */
/*
 * Ações para depois de publicar (formulário de edição): avisos ao criador, registros…
 * Só rodam quando o salvamento dá certo. Ao clicar em Publicar, ficam guardadas na
 * sessão; na página que abre depois do salvamento (wgPostEdit), rodam e são apagadas.
 * Um manipulador só, sem interceptar o envio: o formulário é enviado uma vez, pelo navegador.
 *   ronda.pending.register( tipo, fn( args ) ) — no carregamento do módulo
 *   ronda.ui.onSave( tipo, args ) — args só com dados (vão para o sessionStorage)
 */
ronda.pending = ( function () {
	var KEY = 'ronda-ao-salvar',
		TTL = 3600e3,
		handlers = {},
		queue = [],
		bound = false;

	function store() {
		return mw.storage && mw.storage.session;
	}

	function list() {
		return ( store() && store().getObject( KEY ) ) || [];
	}

	function keep( items ) {
		if ( store() ) {
			if ( items.length ) {
				store().setObject( KEY, items );
			} else {
				store().remove( KEY );
			}
		}
	}

	function pageName() {
		return String( mw.config.get( 'wgPageName' ) || '' ).replace( /_/g, ' ' );
	}

	/** Passa a fila desta página para a sessão, com a hora de agora */
	function persist() {
		var now = Date.now();

		keep( list().filter( function ( x ) {
			return now - x.t < TTL;
		} ).concat( queue.map( function ( x ) {
			return $.extend( { title: pageName(), t: now }, x );
		} ) ) );
		queue = [];
	}

	return {
		register: function ( type, fn ) {
			handlers[ type ] = fn;
		},
		/** Guarda para quando a edição desta página for publicada */
		add: function ( type, args ) {
			queue.push( { type: type, args: args } );
			if ( bound ) {
				return;
			}
			bound = true;
			$( '#wpSave' ).on( 'click.rondaPendente', persist );
			// Também na prévia e nas alterações, que recarregam o formulário
			$( '#editform' ).on( 'submit.rondaPendente', persist );
		},
		/**
		 * Ao abrir a página: publicada agora (wgPostEdit), roda o que foi guardado; no
		 * formulário reenviado (prévia, conflito, captcha: action=submit), continua guardado.
		 * Em qualquer outro caso a edição não foi publicada: descarta, para o aviso não sair
		 * com uma edição posterior que não tem nada a ver com ele.
		 */
		settle: function () {
			var title = pageName(),
				now = Date.now();

			if ( mw.config.get( 'wgPostEdit' ) ) {
				return ronda.pending.run( title );
			}
			if ( mw.config.get( 'wgAction' ) === 'submit' ) {
				keep( list().map( function ( x ) {
					return x.title === title ? $.extend( {}, x, { t: now } ) : x;
				} ) );
			} else {
				keep( list().filter( function ( x ) {
					return x.title !== title;
				} ) );
			}
			return $.Deferred().resolve( [] ).promise();
		},
		/** Depois do salvamento: roda o que foi guardado para esta página */
		run: function ( title ) {
			var now = Date.now(),
				all = list(),
				mine = all.filter( function ( x ) {
					return x.title === title && now - x.t < TTL;
				} );

			keep( all.filter( function ( x ) {
				return x.title !== title && now - x.t < TTL;
			} ) );
			return ronda.sequence( mine, function ( x ) {
				return handlers[ x.type ] ? handlers[ x.type ]( x.args ) : $.Deferred().reject( 'ronda-pendente-desconhecido' ).promise();
			} ).then( function ( results ) {
				if ( results.length ) {
					mw.notify( results.every( function ( x ) {
						return x.ok;
					} ) ? ronda.msg( 'core-pendentes-feitos' ) : ronda.msg( 'core-pendentes-falha' ),
					{ title: ronda.msg( 'core-nome' ), type: results.every( function ( x ) {
						return x.ok;
					} ) ? 'success' : 'warn' } );
				}
				return results;
			} );
		},
		pageName: pageName
	};
}() );

ronda.ui.onSave = function ( type, args ) {
	ronda.pending.add( type, args );
};

/* ------------------------------------------------------------------ *
 * Interface — apenas jQuery UI e HTML com classes nativas
 * ------------------------------------------------------------------ */

ronda.ui = ronda.ui || {};

/* Menus de sugestão (autocomplete) abertos a partir do Ronda recebem uma classe
 * própria, para o estilo do modo escuro não afetar os de outros scripts */
$( document ).off( 'autocompleteopen.ronda' ).on( 'autocompleteopen.ronda', function ( e ) {
	var $input = $( e.target );

	if ( $input.closest( '.ronda-form, #ronda-toolbar' ).length ) {
		$input.autocomplete( 'widget' ).addClass( 'ronda-menu' );
	}
} );

ronda.ui.id = function ( prefix ) {
	return 'ronda-' + prefix + '-' + ( ++uid );
};

/**
 * Diálogo modal (jQuery UI dialog), com o tema nativo do skin. Os controles
 * dentro dele são HTML simples (caixas de seleção, <select>, campos de texto).
 * @param {Object} opts { title, content, buttons: [ { text, click, class } ], width }
 * @return {jQuery}
 */
/** Tela de toque (celular, tablet): o foco num campo abriria o teclado virtual */
function touchScreen() {
	return !!( window.matchMedia && window.matchMedia( '(pointer: coarse)' ).matches );
}

ronda.ui.touchScreen = touchScreen;

ronda.ui.dialog = function ( opts ) {
	var $dlg = $( '<div class="ronda-form"></div>' ).append( opts.content ),
		free = 'textarea, input[type=text], input:not([type])';

	var narrow = $( window ).width() < ( opts.width || 540 ) + 32;

	// Texto digitado num campo livre: Esc ou o × pedem confirmação antes de descartar.
	// Conta só o que a pessoa digitou (não os eventos disparados pelo próprio Ronda,
	// como o do filtro de avisos) e só se o campo ficou diferente do valor que tinha
	// antes; campos de filtro (.ronda-filtro) não contam.
	$dlg.on( 'focusin', free, function () {
		if ( $( this ).data( 'ronda-inicial' ) === undefined ) {
			$( this ).data( 'ronda-inicial', $( this ).val() );
		}
	} );
	$dlg.on( 'input', free, function ( e ) {
		if ( e.originalEvent && !$( this ).is( '.ronda-filtro' ) ) {
			$( this ).data( 'ronda-tocado', true );
		}
	} );
	// Esc num campo de filtro com texto só limpa o filtro, sem fechar a janela
	$dlg.on( 'keydown', '.ronda-filtro', function ( e ) {
		if ( e.key === 'Escape' && $( this ).val() ) {
			e.preventDefault();
			e.stopPropagation();
			$( this ).val( '' ).trigger( 'input' );
		}
	} );
	function dirty() {
		return $dlg.find( free ).filter( function () {
			var $f = $( this ), was = $f.data( 'ronda-inicial' );

			return $f.data( 'ronda-tocado' ) && String( $f.val() ).trim() !== String( was === undefined ? '' : was ).trim();
		} ).length > 0;
	}

	// Foco inicial no primeiro campo de texto (o jQuery UI começaria pelo primeiro link,
	// como o nome do usuário no topo). Um campo pode pedir o foco com [autofocus]. Em tela
	// de toque, nada recebe o foco, para o teclado virtual não abrir sozinho.
	if ( !$dlg.find( '[autofocus]' ).length && !touchScreen() ) {
		$dlg.find( free ).filter( function () {
			return !this.disabled && !this.readOnly && !$( this ).parents().addBack().filter( function () {
				return this.style.display === 'none';
			} ).length;
		} ).first().attr( 'autofocus', 'autofocus' );
	} else if ( touchScreen() ) {
		$dlg.find( '[autofocus]' ).removeAttr( 'autofocus' );
	}

	$dlg.dialog( {
		title: opts.title,
		dialogClass: 'ronda-dialog' + ( narrow ? ' ronda-dialog-narrow' : '' ),
		modal: true,
		// Em telas estreitas (celular), o diálogo ocupa a largura da tela, no topo
		width: narrow ? $( window ).width() - 16 : ( opts.width || 540 ),
		position: narrow ? { my: 'center top', at: 'center top+8', of: window } : { my: 'center', at: 'center', of: window },
		maxHeight: Math.round( $( window ).height() * ( narrow ? 0.92 : 0.85 ) ),
		buttons: opts.buttons || [ {
			text: ronda.msg( 'core-fechar' ),
			click: function () {
				$( this ).dialog( 'close' );
			}
		} ],
		beforeClose: function ( e ) {
			var how = e && e.originalEvent,
				byUser = how && ( how.type === 'keydown' || $( how.target ).closest( '.ui-dialog-titlebar-close' ).length );

			// Só Esc e o × perguntam; os botões do próprio diálogo fecham direto
			if ( byUser && dirty() && !$dlg.data( 'ronda-discard' ) && !$dlg.data( 'ronda-sent' ) ) {
				ronda.ui.confirm( ronda.msg( 'core-descartar-texto' ), ronda.msg( 'core-descartar' ) ).then( function () {
					$dlg.data( 'ronda-discard', true );
					ronda.ui.close( $dlg );
				} );
				return false;
			}
		},
		close: function () {
			$dlg.dialog( 'destroy' ).remove();
		}
	} );

	// Fundo escurecido próprio, para o modo escuro (o do tema do jQuery UI é cinza-claro)
	$( '.ui-widget-overlay' ).last().addClass( 'ronda-overlay' );

	// Ctrl+Enter (Cmd+Enter no Mac): o botão principal do diálogo, de onde estiver o foco
	$dlg.closest( '.ui-dialog' ).on( 'keydown', function ( e ) {
		var $main;

		if ( e.key === 'Enter' && ( e.ctrlKey || e.metaKey ) && !e.altKey ) {
			$main = $dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button.ui-priority-primary' ).filter( function () {
				return this.style.display !== 'none';
			} ).first();
			if ( $main.length && !$main.prop( 'disabled' ) && !$main.hasClass( 'ui-state-disabled' ) ) {
				e.preventDefault();
				$main.trigger( 'click' );
			}
		}
	} );
	ronda.ui.primaryHint( $dlg );

	return $dlg;
};

/** Dica do atalho no botão principal (refeita quando os botões mudam) */
ronda.ui.primaryHint = function ( $dlg ) {
	$dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button.ui-priority-primary' ).each( function () {
		if ( !this.title ) {
			this.title = ronda.msg( 'core-atalho-enviar' );
		}
	} );
};

/**
 * Prévia de uma edição: o diff entre a versão atual da página e o texto novo,
 * numa janela à parte (como a prévia dos avisos). Nada é gravado.
 * @param {string} title
 * @param {string} text Texto novo da página
 */
ronda.ui.previewEdit = function ( title, text ) {
	return $.when( mw.loader.using( 'mediawiki.diff.styles' ).then( null, function () {
		return null;
	} ), ronda.api.post( {
		action: 'compare',
		fromtitle: title,
		toslots: 'main',
		'totext-main': text,
		'tocontentmodel-main': 'wikitext',
		topst: true,
		prop: 'diff',
		formatversion: 2
	} ) ).then( function ( dummy, res ) {
		var data = res && res.compare ? res : res && res[ 0 ],
			body = data && data.compare && data.compare.body;

		ronda.ui.dialog( {
			title: ronda.msg( 'core-previa-titulo', title ),
			width: 860,
			content: body
				? $( '<table class="diff ronda-preview-diff"></table>' ).append(
					'<colgroup><col class="diff-marker"><col class="diff-content"><col class="diff-marker"><col class="diff-content"></colgroup>', body )
				: $( '<p></p>' ).text( ronda.msg( 'core-previa-sem-mudancas' ) )
		} );
	}, ronda.fail );
};

ronda.ui.close = function ( $dlg ) {
	$dlg.dialog( 'close' );
};

/** Desativa/ativa os botões do diálogo durante uma operação */
ronda.ui.setBusy = function ( $dlg, busy ) {
	// Depois de enviar, fechar não pergunta mais pelo texto (já foi usado)
	if ( busy ) {
		$dlg.data( 'ronda-sent', true );
	}
	$dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' )
		.button( busy ? 'disable' : 'enable' );
};

/** Linha de formulário: rótulo + controle */
ronda.ui.row = function ( label, $control ) {
	var id = $control.attr( 'id' ) || ronda.ui.id( 'field' );

	$control.attr( 'id', id );
	return $( '<div class="ronda-row"></div>' ).append(
		$( '<label>' ).attr( 'for', id ).text( label ),
		$control
	);
};

ronda.ui.text = function ( value, placeholder ) {
	return $( '<input type="text" class="ui-widget ui-widget-content ui-corner-all ronda-input">' )
		.val( value || '' )
		.attr( 'placeholder', placeholder || '' );
};

ronda.ui.textarea = function ( value, placeholder ) {
	return $( '<textarea rows="3" class="ui-widget ui-widget-content ui-corner-all ronda-input"></textarea>' )
		.val( value || '' )
		.attr( 'placeholder', placeholder || '' );
};

/**
 * Rascunho automático de um diálogo: guarda o texto dos campos neste navegador (7 dias)
 * enquanto a pessoa digita e o devolve se o diálogo for aberto de novo com os campos
 * vazios (página recarregada, janela fechada por engano). Chame clear() ao concluir.
 * @param {string} key Diálogo e página, ex.: 'consenso:Título'
 * @param {Object} fields nome → campo (jQuery)
 * @return {{ clear: Function, restored: boolean }}
 */
ronda.ui.draft = function ( key, fields ) {
	var sk = 'ronda-rascunho:' + key,
		names = Object.keys( fields ),
		saved = null,
		timer, api;

	try {
		saved = JSON.parse( mw.storage.get( sk ) || 'null' );
	} catch ( e ) {}

	function values() {
		var v = {};

		names.forEach( function ( n ) {
			v[ n ] = fields[ n ].val();
		} );
		return v;
	}

	function save() {
		var v = values(),
			any = names.some( function ( n ) {
				return String( v[ n ] || '' ).trim();
			} );

		if ( any ) {
			mw.storage.set( sk, JSON.stringify( v ), 7 * 86400 );
		} else {
			mw.storage.remove( sk );
		}
	}

	api = {
		restored: false,
		clear: function () {
			clearTimeout( timer );
			names.forEach( function ( n ) {
				fields[ n ].off( '.rondaDraft' );
			} );
			mw.storage.remove( sk );
		}
	};

	if ( saved && names.every( function ( n ) {
		return !String( fields[ n ].val() || '' ).trim();
	} ) && names.some( function ( n ) {
		return String( saved[ n ] || '' ).trim();
	} ) ) {
		names.forEach( function ( n ) {
			if ( saved[ n ] ) {
				fields[ n ].val( saved[ n ] ).trigger( 'change' );
			}
		} );
		api.restored = true;
		mw.notify( $( '<span></span>' ).append( document.createTextNode( ronda.msg( 'core-rascunho-recuperado' ) + ' ' ),
			$( '<a href="#"></a>' ).text( ronda.msg( 'core-rascunho-descartar' ) ).on( 'click', function ( e ) {
				e.preventDefault();
				names.forEach( function ( n ) {
					fields[ n ].val( '' ).trigger( 'change' );
				} );
				mw.storage.remove( sk );
			} ) ), { title: ronda.msg( 'core-nome' ), tag: 'ronda-rascunho' } );
	}

	names.forEach( function ( n ) {
		fields[ n ].on( 'input.rondaDraft change.rondaDraft', function () {
			clearTimeout( timer );
			timer = setTimeout( save, 400 );
		} );
	} );
	return api;
};

/** Caixa de seleção nativa com <label for> */
/*
 * Disposição do painel: à esquerda, uma tabela com um tema por linha (Situação,
 * Conta, Bloqueios, Contribuições, Atividade, Avisos, Filtro e, para IPs, Faixa);
 * à direita, uma coluna com tudo o que se faz ou abre (Ações, Ver, CheckUser, IP).
 * Linhas e grupos vazios não aparecem.
 */
ronda.ui.panelLayout = function () {
	var rows = [],
		groups = [];

	return {
		/** Linha da tabela; retorna a célula de conteúdo */
		row: function ( label ) {
			var $td = $( '<td></td>' );

			rows.push( $( '<tr></tr>' ).append( $( '<th scope="row"></th>' ).text( label ), $td ) );
			return $td;
		},
		/** Grupo da coluna lateral; retorna o contêiner dos itens */
		group: function ( label ) {
			var $items = $( '<div class="ronda-up-items"></div>' );

			groups.push( $( '<div class="ronda-up-group"></div>' ).append( $( '<div class="ronda-up-heading"></div>' ).text( label ), $items ) );
			return $items;
		},
		build: function () {
			var $rows = rows.filter( function ( $tr ) {
					return $tr.children( 'td' ).contents().length;
				} ),
				$groups = groups.filter( function ( $g ) {
					return $g.find( '.ronda-up-items' ).contents().length;
				} );

			return $( '<div class="ronda-up-grid"></div>' ).append(
				$( '<table class="ronda-up-table"></table>' ).append( $( '<tbody></tbody>' ).append( $rows ) ),
				$groups.length ? $( '<div class="ronda-up-side"></div>' ).append( $groups ) : null
			);
		}
	};
};

/** Acrescenta itens separados por " · " */
ronda.ui.addTo = function ( $el, nodes ) {
	if ( $el.contents().length ) {
		$el.append( document.createTextNode( ' · ' ) );
	}
	$el.append( nodes );
};

ronda.ui.checkbox = function ( label, checked ) {
	var id = ronda.ui.id( 'cb' ),
		$input = $( '<input type="checkbox">' ).attr( 'id', id ).prop( 'checked', !!checked );

	return {
		$element: $( '<div class="ronda-check"></div>' ).append( $input, $( '<label>' ).attr( 'for', id ).text( label ) ),
		$input: $input,
		isChecked: function () {
			return $input.prop( 'checked' );
		},
		setChecked: function ( value ) {
			$input.prop( 'checked', !!value );
			if ( $input.is( ':ui-button' ) ) {
				$input.button( 'refresh' );
			}
		}
	};
};

/**
 * Grupo de botões de opção (radio), um por linha.
 * @param {Array} options [ [ valor, rótulo ] ]
 * @param {string} [value] valor marcado
 * @return {Object} { $element, value(), set( v ), onChange( fn ) }
 */
ronda.ui.radios = function ( options, value ) {
	var name = ronda.ui.id( 'rd' ),
		$el = $( '<div class="ronda-radios"></div>' );

	options.forEach( function ( o ) {
		var id = name + '-' + String( o[ 0 ] ).replace( /[^\w-]/g, '_' );

		$el.append( $( '<div class="ronda-radio"></div>' ).append(
			$( '<input type="radio">' ).attr( { name: name, id: id } ).val( o[ 0 ] ).prop( 'checked', o[ 0 ] === value ),
			$( '<label>' ).attr( 'for', id ).text( o[ 1 ] ) ) );
	} );
	return {
		$element: $el,
		value: function () {
			return $el.find( 'input:checked' ).val() || '';
		},
		set: function ( v ) {
			$el.find( 'input' ).each( function () {
				$( this ).prop( 'checked', this.value === v );
			} );
		},
		onChange: function ( fn ) {
			$el.on( 'change', 'input', fn );
		}
	};
};

/**
 * Caixa de mensagem com as classes de estado do jQuery UI
 * @param {string} type 'highlight' (informação) ou 'error'
 */
ronda.ui.message = function ( type, content ) {
	return $( '<div class="ui-state-' + type + ' ui-corner-all ronda-msg"></div>' ).append(
		$( '<span class="ui-icon"></span>' ).addClass( type === 'error' ? 'ui-icon-alert' : 'ui-icon-info' ),
		content
	);
};

/**
 * Executa tarefas em sequência num diálogo, com barra de progresso e registro.
 * Uma tarefa { label, fn, critical } que falha e é crítica interrompe as seguintes.
 * @param {jQuery} $dlg
 * @param {jQuery} $progress <div class="ronda-progress">
 * @param {jQuery} $log <ul class="ronda-log">
 * @param {Function|Object} [errorText] textos próprios do módulo: ( code, data ) → texto, ou { código: texto }
 * @param {Object} [opts] { abortText: registrado quando uma tarefa crítica falha e o processo para }
 * @return {Function} run( tasks, onFinish( ok ) )
 */
/**
 * Texto de um erro da API para quem usa: o mapa próprio do módulo (extras: objeto
 * código → texto, ou função), senão a mensagem localizada do MediaWiki, senão o código.
 */
ronda.errorText = function ( code, data, extras ) {
	var own = extras && ( typeof extras === 'function' ? extras( code, data ) : extras[ code ] ),
		t;

	if ( own && own !== code ) {
		return own;
	}
	if ( data && typeof data === 'object' && typeof api.getErrorMessage === 'function' ) {
		try {
			t = api.getErrorMessage( data ).text();
		} catch ( e ) {
			t = '';
		}
		if ( t ) {
			return t;
		}
	}
	return String( code || '?' );
};

ronda.ui.runner = function ( $dlg, $progress, $log, errorText, opts ) {
	opts = opts || {};

	function log( type, text ) {
		$( '<li></li>' ).addClass( type ? 'ui-state-' + type : '' ).text( text ).appendTo( $log );
	}

	/*
	 * As tarefas que falharam (e, depois de uma crítica, as que nem rodaram) ficam no
	 * diálogo: ronda.ui.finishButtons oferece "Tentar de novo", que roda só elas, com o
	 * mesmo onFinish. As que deram certo não se repetem.
	 */
	return function run( tasks, onFinish ) {
		var done = 0,
			failed = [];

		ronda.ui.setBusy( $dlg, true );
		$dlg.find( ':input' ).prop( 'disabled', true );
		$dlg.removeData( 'ronda-retry' );
		$progress.show().progressbar( { value: 0 } );

		function finish( ok, rest ) {
			var again = failed.concat( rest || [] );

			if ( again.length ) {
				$dlg.data( 'ronda-retry', { count: again.length, run: function () {
					log( '', ronda.msg( 'core-tentando-de-novo', again.length ) );
					run( again, onFinish );
				} } );
			}
			onFinish( ok, log, { failed: again.length } );
		}

		( function next( i ) {
			var task = tasks[ i ];

			if ( !task ) {
				finish( true );
				return;
			}

			$.when( task.fn() ).then( function ( info ) {
				log( '', task.label + ( typeof info === 'string' ? ': ' + info : ronda.msg( 'core-feito' ) ) );
				return true;
			}, function ( code, data ) {
				log( 'error', task.label + ': ' + ronda.errorText( code, data, errorText ) );
				failed.push( task );
				return !task.critical;
			} ).then( function ( goOn ) {
				done++;
				$progress.progressbar( 'value', Math.round( done / tasks.length * 100 ) );
				if ( goOn ) {
					next( i + 1 );
				} else {
					// Tarefa crítica falhou: o porquê de parar, se o módulo tiver um texto próprio
					if ( opts.abortText ) {
						log( 'error', opts.abortText );
					}
					finish( false, tasks.slice( i + 1 ) );
				}
			} );
		}( 0 ) );
	};
};

/**
 * Confirmação antes de agir, num diálogo do jQuery UI (nunca window.confirm).
 * @param {string|jQuery} content texto (ou elementos) da pergunta
 * @param {string} okLabel rótulo do botão que confirma
 * @param {Object} [opts] { danger: botão vermelho (padrão) ou azul se false, title, width }
 * @return {jQuery.Promise} resolvida ao confirmar; rejeitada ao cancelar ou fechar
 */
ronda.ui.confirm = function ( content, okLabel, opts ) {
	var d = $.Deferred(),
		$dlg;

	opts = opts || {};
	$dlg = ronda.ui.dialog( {
		title: opts.title || ronda.msg( 'patrulha-confirmar' ),
		width: opts.width || 440,
		content: typeof content === 'string' ? $( '<p></p>' ).text( content ) : content,
		buttons: [ { text: okLabel, 'class': 'ui-priority-primary ' + ( opts.danger === false ? 'ui-button-blue' : 'ui-button-red' ), click: function () {
			d.resolve();
			ronda.ui.close( $dlg );
		} }, { text: opts.cancelLabel || ronda.msg( 'core-cancelar' ), click: function () {
			ronda.ui.close( $dlg );
		} } ]
	} );
	$dlg.on( 'dialogclose', function () {
		if ( d.state() === 'pending' ) {
			d.reject( 'ronda-cancelled' );
		}
	} );
	// Confirmação de perigo: o foco fica em Cancelar, para um Enter por hábito não confirmar
	if ( opts.danger !== false ) {
		$dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button' ).eq( 1 ).trigger( 'focus' );
	}
	return d.promise();
};

/** "Tentar de novo" para as etapas que falharam: [ botão ], ou [] se nenhuma falhou */
ronda.ui.retryButtons = function ( $dlg ) {
	var retry = $dlg.data( 'ronda-retry' );

	return retry ? [ { text: ronda.msg( 'core-tentar-de-novo', retry.count ), 'class': 'ui-priority-primary ui-button-blue', click: function () {
		ronda.ui.setBusy( $dlg, true );
		retry.run();
	} } ] : [];
};

/**
 * Notificação do fim de um processo do ronda.ui.runner. Uma etapa não crítica que falhou
 * não interrompe as outras (ok continua true), mas também não é "concluído": diz quantas.
 * @param {boolean} ok
 * @param {Object} [info] { failed } (terceiro argumento de onFinish)
 */
ronda.ui.notifyFinish = function ( ok, info, okText, failText ) {
	var failed = ( info && info.failed ) || 0;

	mw.notify( !ok ? failText : failed ? ronda.msg( 'core-concluido-com-falhas', failed ) : okText,
		{ type: !ok ? 'error' : failed ? 'warn' : 'success', autoHide: ok && !failed, title: ronda.msg( 'core-nome' ) } );
};

/** Botões de fechamento depois de um processo: Fechar (recarrega se ok) e extras */
ronda.ui.finishButtons = function ( $dlg, ok, extra ) {
	var retry = $dlg.data( 'ronda-retry' );

	// Tudo certo e nada mais a oferecer: fecha sozinho (o registro só importa com falha)
	if ( ok && !retry && !( extra && extra.length ) ) {
		ronda.ui.close( $dlg );
		ronda.ui.afterSuccess();
		return;
	}
	extra = ronda.ui.retryButtons( $dlg ).concat( extra || [] );
	$dlg.dialog( 'option', 'buttons', extra.concat( [ {
		text: ronda.msg( 'core-fechar' ),
		'class': extra.length ? '' : 'ui-priority-primary ui-button-blue',
		click: function () {
			ronda.ui.close( $dlg );
			if ( ok && !ronda.inEditForm() ) {
				location.reload();
			}
		}
	} ] ) );
	ronda.ui.primaryHint( $dlg );
};

/**
 * Depois de uma ação concluída sem falhas: com uma fila em curso, a notificação oferece a
 * Próxima (sem recarregar, para não perder o passo); fora dela, recarrega para mostrar o
 * resultado. No formulário de edição, nada (falta publicar).
 */
ronda.ui.afterSuccess = function () {
	var s = ronda.trail && ronda.trail.current && ronda.trail.current();

	if ( ronda.inEditForm() ) {
		return;
	}
	if ( s && s.index < s.items.length - 1 ) {
		mw.notify( $( '<span></span>' ).append(
			$( '<a href="#" role="button" class="ronda-proxima-aviso"></a>' )
				.text( ronda.msg( 'core-proxima-da-fila', s.index + 2, s.items.length ) )
				.on( 'click', function ( e ) {
					e.preventDefault();
					ronda.trail.next();
				} ) ), { title: ronda.msg( 'core-nome' ), tag: 'ronda-proxima', autoHideSeconds: 'long' } );
		return;
	}
	location.reload();
};

/**
 * Botão de copiar um texto (nome, IP, faixa), com aviso de copiado.
 * @param {string} text
 * @param {string} [what] o que é copiado, para a dica ("o nome", "a faixa")
 */
ronda.ui.copyButton = function ( text, what ) {
	return $( '<a href="#" role="button" class="ronda-copiar"></a>' )
		.text( '⧉' )
		.attr( { title: ronda.msg( 'core-copiar', what || text ), 'aria-label': ronda.msg( 'core-copiar', what || text ) } )
		.on( 'click', function ( e ) {
			e.preventDefault();
			ronda.copyText( text ).then( function () {
				mw.notify( ronda.msg( 'core-copiado', text ), { title: ronda.msg( 'core-nome' ), tag: 'ronda-copiar' } );
			}, function () {
				mw.notify( ronda.msg( 'core-copiar-falhou' ), { type: 'warn', title: ronda.msg( 'core-nome' ), tag: 'ronda-copiar' } );
			} );
		} );
};

/** Copia para a área de transferência (API moderna; sem ela, o comando do navegador) */
ronda.copyText = function ( text ) {
	var d = $.Deferred(),
		$t;

	if ( window.navigator && navigator.clipboard && navigator.clipboard.writeText ) {
		navigator.clipboard.writeText( text ).then( d.resolve, d.reject );
		return d.promise();
	}
	try {
		$t = $( '<textarea readonly></textarea>' ).val( text ).css( { position: 'absolute', left: '-9999px' } ).appendTo( document.body );
		$t[ 0 ].select();
		if ( document.execCommand && document.execCommand( 'copy' ) ) {
			d.resolve();
		} else {
			d.reject();
		}
	} catch ( e ) {
		d.reject();
	}
	if ( $t ) {
		$t.remove();
	}
	return d.promise();
};

/**
 * Faixa dentro da barra (Usuário, Busca, PetScan, Informações, Listar), como o
 * submenu do FastButtons: abre e fecha; abrir uma fecha as outras.
 * build( $panel ) é chamado só na primeira vez.
 */
var panels = {};

/**
 * Alinha a divisória da coluna de ações dos painéis (Informações, meta-painel…)
 * com a divisória do grupo administrativo da barra: a coluna passa a começar
 * exatamente onde começa o grupo. Só quando o grupo está na primeira linha da
 * barra e a coluna está ao lado da tabela; nos demais casos volta ao normal.
 */
ronda.ui.alignPanels = function () {
	var bar = document.getElementById( 'ronda-toolbar' ),
		admin = bar && bar.querySelector( '.ronda-toolbar-admin' ),
		first = bar && bar.querySelector( '.ronda-toolbar-group' );

	if ( !bar ) {
		return;
	}
	$( bar ).find( '.ronda-up-side' ).each( function () {
		var side = this,
			table = side.parentNode.querySelector( '.ronda-up-table' ),
			a, s, w;

		side.style.flexBasis = '';
		if ( !admin || !first || admin === first || !table || !side.offsetParent ) {
			return;
		}
		a = admin.getBoundingClientRect();
		s = side.getBoundingClientRect();
		// Grupo administrativo numa segunda linha, ou coluna embaixo da tabela: sem alinhar
		if ( Math.abs( a.top - first.getBoundingClientRect().top ) > 4 || s.top > table.getBoundingClientRect().top + 4 ) {
			return;
		}
		w = s.right - a.left;
		if ( w > 120 && w < bar.clientWidth * 0.6 ) {
			side.style.flexBasis = w.toFixed( 2 ) + 'px';
		}
	} );
};

( function () {
	var pending = false;

	function schedule() {
		if ( !pending ) {
			pending = true;
			( window.requestAnimationFrame || setTimeout )( function () {
				pending = false;
				ronda.ui.alignPanels();
			} );
		}
	}
	// Os painéis são preenchidos depois que os dados chegam: observa a barra
	mw.hook( 'ronda.ready' ).add( function () {
		var bar = document.getElementById( 'ronda-toolbar' );

		if ( bar && window.MutationObserver ) {
			new MutationObserver( schedule ).observe( bar, { childList: true, subtree: true } );
		}
		$( window ).on( 'resize.ronda-align', schedule );
	} );
}() );

/**
 * Abre ou fecha o painel `id`. Com `key` (o alvo: página, usuário), um painel já montado
 * para outro alvo é refeito e mostrado, em vez de só alternar (ex.: Informações de outro
 * usuário pela paleta de comandos, com o painel do primeiro ainda montado).
 */
ronda.ui.togglePanel = function ( id, build, key ) {
	var $panel = panels[ id ];

	$.each( panels, function ( k, $p ) {
		if ( k !== id ) {
			$p.hide();
		}
	} );

	key = key === undefined ? null : String( key );
	if ( $panel && $panel.data( 'rondaKey' ) === key ) {
		$panel.toggle();
	} else {
		$panel = $panel ? $panel.empty().show() : panels[ id ] = $( '<div class="ronda-userpanel"></div>' ).appendTo( '#ronda-toolbar' );
		$panel.data( 'rondaKey', key );
		build( $panel );
	}
	// O botão do painel aberto fica marcado
	$( '#ronda-toolbar .ronda-btn' ).removeClass( 'ronda-btn-on' );
	if ( $panel.is( ':visible' ) ) {
		$( '#ronda-toolbar .ronda-btn-' + id ).addClass( 'ronda-btn-on' );
	}
	return $panel;
};

/** Marca/desmarca um campo obrigatório. Retorna true se válido. */
ronda.ui.require = function ( $field, valid ) {
	$field.toggleClass( 'ui-state-error', !valid );
	return valid;
};

/** Evento de mudança do <select> nativo */
ronda.ui.onChange = function ( $el, fn ) {
	$el.on( 'change', fn );
};

/** Avisa quem observa o <select> depois de uma mudança feita por código */
ronda.ui.refreshSelect = function ( $select ) {
	$select.trigger( 'change' );
};

/**
 * <select> de motivos a partir dos grupos de ronda.reasons().
 * @param {Array} groups [ { label, options: [ { label, value } ] } ]
 * @param {Object} [suggested] { label, value } — vai num grupo "Motivo sugerido" e fica selecionado
 */
ronda.ui.reasonSelect = function ( groups, suggested ) {
	var $select = $( '<select></select>' ).append( $( '<option value=""></option>' ).text( ronda.msg( 'core-outro-motivo' ) ) );

	ronda.ui.fillReasons( $select, groups, suggested );
	return $select;
};

ronda.ui.fillReasons = function ( $select, groups, suggested ) {
	function option( o ) {
		return $( '<option></option>' ).val( o.value ).text( o.label );
	}

	$select.children().not( ':first' ).remove();

	if ( suggested ) {
		$( '<optgroup label="Motivo sugerido"></optgroup>' ).append( option( suggested ) ).appendTo( $select );
	}

	groups.forEach( function ( g ) {
		var $target = g.label ? $( '<optgroup></optgroup>' ).attr( 'label', g.label ) : $select;

		g.options.forEach( function ( o ) {
			if ( !suggested || o.value !== suggested.value ) {
				$target.append( option( o ) );
			}
		} );

		if ( g.label && $target.children().length ) {
			$select.append( $target );
		}
	} );

	$select.val( suggested ? suggested.value : '' );
	ronda.ui.refreshSelect( $select );
};

/**
 * Busca de motivos (jQuery UI autocomplete) num campo de texto: ao escolher
 * uma sugestão, seleciona a opção correspondente no <select> e limpa o campo.
 */
ronda.ui.reasonSearch = function ( $input, $select, groups ) {
	var all = [];

	groups.forEach( function ( g ) {
		g.options.forEach( function ( o ) {
			all.push( { label: o.label, value: o.value } );
		} );
	} );

	if ( $input.is( ':ui-autocomplete' ) ) {
		$input.autocomplete( 'destroy' );
	}

	$input.autocomplete( {
		minLength: 2,
		source: function ( request, response ) {
			var term = request.term.toLowerCase();

			response( all.filter( function ( o ) {
				return o.label.toLowerCase().indexOf( term ) !== -1;
			} ).slice( 0, 15 ) );
		},
		focus: function () {
			return false;
		},
		// Sem motivo principal escolhido, o motivo encontrado vira o principal; com um motivo
		// principal já escolhido, ele não é trocado: o motivo encontrado entra nos detalhes
		select: function ( e, ui ) {
			if ( $select.val() ) {
				$input.val( ui.item.value ).trigger( 'input' );
			} else {
				$select.val( ui.item.value );
				ronda.ui.refreshSelect( $select );
				$input.val( '' );
			}
			return false;
		}
	} );
};

/**
 * Conjunto pronto de campos de motivo: menu + botão "atualizar lista" +
 * detalhes (com busca nos motivos).
 * @param {string|string[]|Function} msgName Ex.: 'deletereason-dropdown'; ou função ( refresh ) → promessa de grupos
 * @param {Object|null} ctx
 * @param {Array} groups Resultado de ronda.reasons()
 * @param {Object} [suggested]
 * @return {Object} { $element, $select, $extra, value() }
 */
ronda.ui.reasonFields = function ( msgName, ctx, groups, suggested ) {
	var $select = ronda.ui.reasonSelect( groups, suggested ),
		$extra = ronda.ui.text( '', ronda.msg( 'core-detalhes-opcional-digite-para-buscar-um' ) ),
		$refresh = $( '<button type="button"></button>' )
			.text( ronda.msg( 'core-atualizar-lista-de-motivos' ) )
			.button( { icons: { primary: 'ui-icon-refresh' }, text: false } )
			.on( 'click', function () {
				$refresh.button( 'disable' );
				( typeof msgName === 'function' ? msgName( true ) : ronda.reasons( msgName, ctx, true ) ).then( function ( fresh ) {
					groups = fresh;
					ronda.ui.fillReasons( $select, fresh, suggested );
					ronda.ui.reasonSearch( $extra, $select, fresh );
					mw.notify( ronda.msg( 'core-lista-de-motivos-atualizada' ), { title: ronda.msg( 'core-nome' ) } );
				}, ronda.fail ).always( function () {
					$refresh.button( 'enable' );
				} );
			} ),
		$selectRow = ronda.ui.row( ronda.msg( 'core-motivo' ), $select ),
		// Limpa os detalhes (às vezes já vêm preenchidos, ex.: a observação da marcação de ER)
		$clear = $( '<button type="button"></button>' )
			.text( ronda.msg( 'core-limpar' ) )
			.attr( 'title', ronda.msg( 'core-limpar-detalhes' ) )
			.button( { icons: { primary: 'ui-icon-close' }, text: false } )
			.on( 'click', function () {
				$extra.val( '' ).trigger( 'input' ).trigger( 'focus' );
			} ),
		$extraRow = ronda.ui.row( ronda.msg( 'core-detalhes' ), $extra );

	$selectRow.append( $( '<div class="ronda-refresh"></div>' ).append( $refresh ) );
	$extraRow.append( $( '<div class="ronda-refresh"></div>' ).append( $clear ) );
	ronda.ui.reasonSearch( $extra, $select, groups );

	return {
		$element: $( '<div></div>' ).append( $selectRow, $extraRow ),
		$select: $select,
		$extra: $extra,
		value: function () {
			return ronda.joinReason( $select.val(), $extra.val() );
		}
	};
};

/**
 * <select> de durações a partir de mensagens "rótulo:valor,rótulo:valor"
 * (ipboptions, protect-expiry-options). Inclui a opção "other".
 * @param {string} msgName
 * @param {Array} [prepend] [ { value, label } ] opções extras no topo
 */
ronda.ui.expirySelect = function ( msgName, prepend ) {
	var $select = $( '<select></select>' );

	( prepend || [] ).forEach( function ( o ) {
		$( '<option></option>' ).val( o.value ).text( o.label ).appendTo( $select );
	} );

	if ( mw.message( msgName ).exists() ) {
		mw.message( msgName ).plain().split( ',' ).forEach( function ( pair ) {
			var idx = pair.lastIndexOf( ':' ),
				label = ( idx === -1 ? pair : pair.slice( 0, idx ) ).trim(),
				value = ( idx === -1 ? pair : pair.slice( idx + 1 ) ).trim();

			if ( label && value ) {
				$( '<option></option>' ).val( value ).text( label ).appendTo( $select );
			}
		} );
	}

	$( '<option value="other"></option>' ).text( ronda.msg( 'core-outra-duracao' ) ).appendTo( $select );
	return $select;
};

/** Valor efetivo de um par select de duração + campo livre */
ronda.ui.expiryValue = function ( $select, $other ) {
	return $select.val() === 'other' ? $other.val().trim() : $select.val();
};

ronda.ui.expiryLabel = function ( $select, $other ) {
	return $select.val() === 'other' ? $other.val().trim() : $select.find( 'option:selected' ).text();
};

/* ------------------------------------------------------------------ *
 * Barra de ferramentas
 * ------------------------------------------------------------------ */

function placeToolbar( $bar ) {
	var $target;

	if ( mw.config.get( 'skin' ) === 'vector-2022' && ( $target = $( '.vector-body-before-content' ) ).length ) {
		$target.before( $bar );
	} else if ( mw.config.get( 'skin' ) === 'minerva' && ( $target = $( '#bodyContent' ) ).length ) {
		// Modo móvel (Minerva), como no Reversão e Avisos
		$target.prepend( $bar );
	} else if ( ( $target = $( '#contentSub' ) ).length ) {
		$target.before( $bar );
	} else {
		mw.util.$content.before( $bar );
	}
}

/** Nome "Ronda" na barra, com o ícone do Commons (via Especial:Caminho de ficheiro) */
function brand() {
	var $brand = $( '<span class="ronda-brand"></span>' ).attr( 'title', ronda.msg( 'core-nome-versao', ronda.version )
		+ ( window.rondaGadgetBeta ? ' · ' + ronda.msg( 'core-canal-beta-curto' ) : '' ) );

	if ( ronda.config.icon ) {
		$( '<img alt="" height="18">' )
			.attr( 'src', mw.util.getUrl( 'Special:FilePath/' + ronda.config.icon, { width: 36 } ) )
			.on( 'error', function () {
				$( this ).remove();
			} )
			.appendTo( $brand );
	}
	$brand.append( document.createTextNode( ronda.msg( 'core-nome' ) ) );
	// Versão de teste: selo "beta" no nome (o meta-painel explica como voltar à estável)
	if ( ronda.isTestVersion() ) {
		$brand.append( $( '<span class="ronda-test-badge"></span>' ).text( ronda.msg( 'core-teste-selo' ) )
			.attr( 'title', ronda.msg( 'core-teste-selo-dica', ronda.version ) ) );
	}
	return $brand;
}

/**
 * Botões na ordem das preferências (toolbar.order): os da lista vêm na ordem dela; os
 * demais (ex.: um módulo novo), depois, na ordem padrão (mod.order).
 * @param {Object[]} mods
 * @param {string[]} [order] chaves de ronda.moduleKey
 * @return {Object[]} nova lista
 */
ronda.toolbarSort = function ( mods, order ) {
	order = order || [];

	function rank( m ) {
		var k = order.indexOf( ronda.moduleKey( m ) );

		return k === -1 ? order.length : k;
	}
	return mods.map( function ( m, i ) {
		return { m: m, i: i };
	} ).sort( function ( a, b ) {
		return ( rank( a.m ) - rank( b.m ) ) || ( ( a.m.order || 0 ) - ( b.m.order || 0 ) ) || ( a.i - b.i );
	} ).map( function ( x ) {
		return x.m;
	} );
};

/**
 * Monta a barra para ronda.ctx.
 * @param {Function} [place] function ( $bar ): onde pôr a barra (padrão: acima do título)
 * @return {jQuery|null} null se nenhum módulo estiver disponível
 */
ronda.renderToolbar = function ( place ) {
	var $group, $adminGroup, $addonGroup, $bar, $more, $firstMore, addons,
		ctx = ronda.ctx,
		tb = ronda.config.toolbar || {},
		hidden = tb.hidden || [],
		more = tb.more || [],
		available = ronda.toolbarSort( ronda.modules.filter( function ( m ) {
			// Módulos "hidden" só são abertos por outros (ex.: ER pelo Propor eliminação);
			// os escondidos nas preferências da barra também ficam de fora
			if ( m.hidden || hidden.indexOf( ronda.moduleKey( m ) ) !== -1 ) {
				return false;
			}
			// Um módulo com erro fica fora da barra, sem derrubar os demais
			return ronda.moduleAvailable( m, ctx );
		} ), tb.order );

	if ( !available.length ) {
		return null;
	}

	// Complementos (ronda.addons) ficam no menu próprio, fora dos grupos e do "Mais"
	addons = available.filter( function ( m ) {
		return !!m.addon;
	} );
	available = available.filter( function ( m ) {
		return !m.addon;
	} );

	/**
	 * Rótulo do "Mais"/"Menos". A seta fica num <span> com altura de linha zero: o ▾ vem
	 * de outra fonte, mais alta, e sozinho no texto deixava o botão mais alto que os outros.
	 */
	function moreLabel( open, text ) {
		return [ document.createTextNode( ( text || ronda.msg( open ? 'core-barra-menos' : 'core-barra-mais' ) ) + ' ' ),
			$( '<span class="ronda-caret" aria-hidden="true"></span>' ).text( open ? '▴' : '▾' )[ 0 ] ];
	}

	/** Guardado no menu "Mais" (Preferências › Barra) */
	function inMore( mod ) {
		return more.indexOf( ronda.moduleKey( mod ) ) !== -1;
	}

	// Dois grupos: edição/patrulha e ações administrativas (mod.admin)
	$group = $( '<div class="ronda-toolbar-group"></div>' );
	$adminGroup = $( '<div class="ronda-toolbar-group ronda-toolbar-admin"></div>' );

	// Os do menu "Mais" vão para o fim do grupo, escondidos até o menu ser aberto
	available.filter( function ( mod ) {
		return !inMore( mod );
	} ).concat( available.filter( inMore ) ).forEach( function ( mod ) {
		$( '<button type="button"></button>' )
			.addClass( 'ronda-btn ronda-btn-' + mod.id + ( mod.admin ? ' ronda-btn-admin' : '' ) + ( inMore( mod ) ? ' ronda-btn-mais-item' : '' ) )
			.toggle( !inMore( mod ) )
			.text( ronda.moduleProp( mod, 'label' ) )
			.attr( 'title', ronda.moduleProp( mod, 'title' ) + ( ctx && ctx.type === 'diff' && ronda.shortcuts && ronda.shortcuts.labelFor( mod.id )
				? ' [' + ronda.shortcuts.labelFor( mod.id ) + ']' : '' ) )
			.on( 'click', function () {
				mod.open( ctx );
			} )
			.one( 'mouseenter focus', function () {
				if ( prefetchMode() !== 'off' ) {
					prefetchModule( mod, ctx );
				}
			} )
			.appendTo( mod.admin ? $adminGroup : $group );
	} );

	// Botão "Mais": mostra ou esconde os botões guardados, nos dois grupos
	if ( available.some( inMore ) ) {
		$more = $( '<button type="button" class="ronda-btn ronda-btn-mais"></button>' )
			.append( moreLabel( false ) )
			.attr( { title: ronda.msg( 'core-barra-mais-dica' ), 'aria-expanded': 'false' } )
			.on( 'click', function () {
				var open = $more.attr( 'aria-expanded' ) !== 'true',
					// jQuery UI antigo põe o texto num <span class="ui-button-text">; o novo, no próprio botão
					$label = $more.children( '.ui-button-text' );

				$more.attr( 'aria-expanded', String( open ) );
				( $label.length ? $label : $more ).empty().append( moreLabel( open ) );
				// A barra em que o botão está agora (refreshToolbar move os grupos para a barra montada)
				$more.closest( '#ronda-toolbar' ).find( '.ronda-btn-mais-item' ).toggle( open );
			} );
		$firstMore = $group.children( '.ronda-btn-mais-item' ).first();
		if ( $firstMore.length ) {
			$more.insertBefore( $firstMore );
		} else {
			$more.appendTo( $group.children().length ? $group : $adminGroup );
		}
	}

	// Menu "Complementos": só existe se algum complemento valer para esta página
	$addonGroup = $( '<div class="ronda-toolbar-group ronda-toolbar-addons"></div>' );
	if ( addons.length ) {
		$addonGroup.append( $( '<button type="button" class="ronda-btn ronda-btn-complementos"></button>' )
			.append( moreLabel( false, ronda.msg( 'core-complementos' ) ) )
			.attr( { title: ronda.msg( 'core-complementos-dica' ), 'aria-expanded': 'false' } )
			.on( 'click', function () {
				var $b = $( this ),
					open = $b.attr( 'aria-expanded' ) !== 'true',
					$label = $b.children( '.ui-button-text' );

				$b.attr( 'aria-expanded', String( open ) );
				( $label.length ? $label : $b ).empty().append( moreLabel( open, ronda.msg( 'core-complementos' ) ) );
				$b.closest( '#ronda-toolbar' ).find( '.ronda-btn-addon-item' ).toggle( open );
			} ) );
		addons.forEach( function ( mod ) {
			$( '<button type="button"></button>' )
				.addClass( 'ronda-btn ronda-btn-' + mod.id + ' ronda-btn-addon-item' )
				.hide()
				.text( ronda.moduleProp( mod, 'label' ) )
				.attr( 'title', ronda.moduleProp( mod, 'title' ) )
				.on( 'click', function () {
					mod.open( ctx );
				} )
				.appendTo( $addonGroup );
		} );
	}

	$bar = $( '<div id="ronda-toolbar" class="ui-widget noprint"></div>' ).append(
		brand()
	);
	[ $group, $adminGroup, $addonGroup ].forEach( function ( $g ) {
		if ( $g.children().length ) {
			$bar.append( $g );
		}
	} );
	( place || placeToolbar )( $bar );
	$bar.children( '.ronda-toolbar-group' ).buttonset();
	// No celular as dicas ficariam presas ao toque
	if ( !ronda.isMobile() ) {
		$bar.tooltip( { tooltipClass: 'ronda-tooltip' } );
	}

	return $bar;
};

/* ------------------------------------------------------------------ *
 * Integração com outras ferramentas (ex.: Atalaia)
 *
 * Uma ferramenta que mostra edições de outras páginas (como a fila do Atalaia)
 * pode montar a barra do Ronda dentro dela, com o contexto da edição em análise:
 *   var ctx = ronda.contextFor( { page, ns, oldId, newId, user } );
 *   ronda.mountToolbar( $container, ctx );
 * Os módulos abrem para aquela página e aquele usuário, como num diff. Só existe
 * uma barra por página: montar de novo substitui a anterior (e fecha os painéis).
 * Nas páginas de ronda.HOST_PAGES a barra não é montada no topo: fica a cargo
 * da ferramenta hospedeira. Edições e reversões gravadas disparam o hook
 * ronda.saved (veja o Desfazer, mais abaixo).
 * ------------------------------------------------------------------ */

/** Subpáginas de Especial:Página em branco em que outra ferramenta monta a barra */
ronda.HOST_PAGES = [ 'Atalaia' ];

ronda.isHostPage = function () {
	var title = String( mw.config.get( 'wgTitle' ) || '' );

	return mw.config.get( 'wgCanonicalSpecialPageName' ) === 'Blankpage' && ronda.HOST_PAGES.some( function ( name ) {
		return title.slice( -( name.length + 1 ) ) === '/' + name;
	} );
};

/**
 * Contexto de diff para uma edição de qualquer página.
 * @param {Object} o { page, ns, oldId, newId, user, exists, isRedirect }
 * @return {Object} ctx
 */
ronda.contextFor = function ( o ) {
	var page = String( o.page || '' ).replace( /_/g, ' ' ),
		ns = Number( o.ns ) || 0;

	return {
		type: 'diff',
		hosted: true,
		isRevision: false,
		ns: ns,
		action: 'view',
		special: false,
		page: page,
		title: ns && page.indexOf( ':' ) > 0 ? page.slice( page.indexOf( ':' ) + 1 ) : page,
		exists: o.exists !== false,
		isRedirect: !!o.isRedirect,
		isMainPage: page === String( mw.config.get( 'wgMainPageTitle' ) || '' ).replace( /_/g, ' ' ),
		oldId: o.oldId || null,
		newId: o.newId || null,
		targetUser: o.user || null,
		rights: ronda.ctx ? ronda.ctx.rights : []
	};
};

/** Troca o contexto usado pelos módulos (mantém os direitos se o novo não os trouxer) */
ronda.useContext = function ( ctx ) {
	ronda.ctx = $.extend( { rights: ronda.ctx ? ronda.ctx.rights : [] }, ctx );
	return ronda.ctx;
};

/* ------------------------------------------------------------------ *
 * Complementos: outras ferramentas (como o Atalaia) acrescentam botões ao menu
 * "Complementos" da barra, que só aparece quando algum vale para a página.
 *
 *   mw.hook( 'ronda.ready' ).add( function ( ronda ) {
 *       if ( ronda.addons ) {                       // Ronda 0.17.8 ou mais novo
 *           ronda.addons.add( { id: 'minha-ferramenta', label: 'Minha ferramenta',
 *               title: 'Dica', source: 'Usuário:Fulano/x.js',
 *               isAvailable: function ( ctx ) { return true; },
 *               open: function ( ctx ) { … } } );
 *       }
 *   } );
 *
 * O hook ronda.ready é disparado uma vez, com a barra pronta; quem chega depois
 * recebe na hora (mw.hook guarda o disparo). Um complemento com erro é isolado:
 * some da barra (isAvailable) ou mostra uma notificação (open), sem afetar o resto.
 * A parte estável para integrações tem a versão em ronda.API_VERSION.
 * ------------------------------------------------------------------ */

ronda.API_VERSION = 1;

ronda.addons = ( function () {
	/** Complemento → módulo do Ronda (puro, salvo pelas funções que ele mesmo traz) */
	function toModule( def ) {
		var label = String( def.label ).trim();

		return {
			id: def.id,
			addon: true,
			source: def.source ? String( def.source ) : '',
			label: label,
			title: def.title ? String( def.title ) : '',
			order: typeof def.order === 'number' ? def.order : 100,
			isAvailable: function ( ctx ) {
				try {
					return typeof def.isAvailable === 'function' ? !!def.isAvailable( ctx ) : true;
				} catch ( e ) {
					// eslint-disable-next-line no-console
					console.error( '[Ronda] complemento "' + def.id + '":', e );
					return false;
				}
			},
			open: function ( ctx ) {
				try {
					return def.open( ctx );
				} catch ( e ) {
					// eslint-disable-next-line no-console
					console.error( '[Ronda] complemento "' + def.id + '":', e );
					mw.notify( ronda.msg( 'core-complemento-erro', label ), { type: 'error', title: ronda.msg( 'core-nome' ) } );
				}
			}
		};
	}

	/**
	 * Acrescenta um complemento. Exige id (letras, números e hífen, sem repetir um
	 * módulo), label e open.
	 * @return {boolean} false se a definição for inválida ou o id já existir
	 */
	function add( def ) {
		if ( !def || !/^[a-z0-9][a-z0-9-]*$/i.test( String( def.id || '' ) ) || !String( def.label || '' ).trim() ||
			typeof def.open !== 'function' ) {
			// eslint-disable-next-line no-console
			console.warn( '[Ronda] complemento inválido: precisa de id, label e open', def );
			return false;
		}
		if ( ronda.getModule( def.id ) ) {
			// eslint-disable-next-line no-console
			console.warn( '[Ronda] complemento "' + def.id + '" ignorado: já existe um módulo com esse id' );
			return false;
		}
		// Fora de ronda.FILES: na barra, depois dos módulos do Ronda, na ordem em que chegaram
		ronda.registerModule( $.extend( toModule( def ), { file: 'complemento' } ) );
		return true;
	}

	/** Os complementos registrados */
	function list() {
		return ronda.modules.filter( function ( m ) {
			return !!m.addon;
		} );
	}

	return { add: add, list: list };
}() );

/** Selo de simulação na barra (refeito quando a simulação liga ou desliga) */
function dryBadge( $bar ) {
	$bar.find( '.ronda-dry' ).remove();
	if ( ronda.config.dryRun ) {
		$bar.find( '.ronda-brand' ).after(
			$( '<span class="ui-state-highlight ui-corner-all ronda-dry"></span>' )
				.text( ronda.msg( 'core-simulacao' ) )
				.attr( 'title', ronda.msg( 'core-nada-e-gravado-na-wiki-as' ) )
		);
	}
}

/**
 * Opções rápidas que valem na hora, sem recarregar: simulação, links rápidos de reversão
 * e carregamento do painel Informações. Grava e aplica.
 */
ronda.applyQuick = function ( changes ) {
	return savePrefs( changes, { reload: false } ).then( function () {
		if ( 'dryRun' in changes ) {
			dryBadge( $( '#ronda-toolbar' ) );
			mw.notify( ronda.msg( ronda.config.dryRun ? 'core-simulacao-ligada' : 'core-simulacao-desligada' ), { title: ronda.msg( 'core-nome' ), tag: 'ronda-simulacao' } );
		}
		if ( Object.keys( changes ).some( function ( k ) {
			return k.indexOf( 'revert.links' ) === 0;
		} ) ) {
			$( '.ronda-quick' ).remove();
			if ( ronda.quick && ronda.quick.decorate ) {
				ronda.quick.decorate( $( document ) );
			}
		}
	} );
};

/** Selos da barra: simulação e modo móvel */
function addBadges( $bar ) {
	dryBadge( $bar );
	if ( ronda.isMobile() ) {
		$bar.addClass( 'ronda-mobile' );
	}
}

var $mountedIn = null;

/**
 * Monta a barra dentro de um contêiner, para um contexto.
 * @param {jQuery} $container
 * @param {Object} ctx ronda.contextFor( … )
 * @return {jQuery|null}
 */
ronda.mountToolbar = function ( $container, ctx ) {
	var $bar;

	$( '#ronda-toolbar' ).remove();
	panels = {};
	ronda.useContext( ctx );
	$mountedIn = $container;
	$bar = ronda.renderToolbar( function ( $b ) {
		$container.empty().append( $b );
	} );
	if ( !$bar ) {
		$container.empty();
		return null;
	}
	addBadges( $bar );
	$bar.addClass( 'ronda-mounted' );
	pressable( $bar.find( '.ronda-brand' ).addClass( 'ronda-brand-toggle' )
		.attr( 'title', ronda.msg( 'core-meta-dica', ronda.version ) ), function () {
		ronda.openMeta();
	} );
	return $bar;
};

/**
 * Remonta os botões da barra (ex.: depois de um módulo registrado tarde), sem
 * mexer no nome, nos selos nem nos painéis abertos.
 * @return {jQuery|null}
 */
ronda.refreshToolbar = function () {
	var $bar = $( '#ronda-toolbar' ),
		$novo, groups, $anchor;

	if ( !ronda.ctx ) {
		return null;
	}
	if ( $mountedIn && $.contains( document.documentElement, $mountedIn[ 0 ] ) ) {
		return ronda.mountToolbar( $mountedIn, ronda.ctx );
	}
	if ( !$bar.length ) {
		// A página ainda não tinha barra (nenhum módulo disponível): monta agora
		if ( ronda.isHostPage() || mw.util.getParamValue( 'printable' ) === 'yes' ) {
			return null;
		}
		$bar = ronda.renderToolbar();
		if ( $bar ) {
			addBadges( $bar );
			addControls( $bar );
		}
		return $bar;
	}
	// Barra nova fora da página; os grupos dela vão para a barra que já está lá
	$novo = ronda.renderToolbar( function () {} );
	if ( !$novo ) {
		return $bar;
	}
	groups = $novo.children( '.ronda-toolbar-group' ).detach();
	$bar.children( '.ronda-toolbar-group' ).remove();
	$anchor = $bar.children( '.ronda-userpanel' ).first();
	if ( $anchor.length ) {
		$anchor.before( groups );
	} else {
		$bar.append( groups );
	}
	return $bar;
};


/* ------------------------------------------------------------------ *
 * Preferências (como as do Twinkle): diálogo que salva a opção de
 * usuário userjs-ronda (JSON). window.rondaConfig continua valendo por cima.
 * ------------------------------------------------------------------ */

/** Temas visuais: [ id, nome ]; cada um é um CSS próprio (temas/ no repositório) */
/**
 * Temas embutidos: [ id, rótulo, embutido ]. Embutido = as regras estão no CSS principal
 * ou no código (não carrega arquivo). Os demais temas vêm da lista publicada na wiki
 * (ronda.loadThemeList), e qualquer folha pode ser usada com "personalizado".
 */
ronda.THEMES = [
	[ '', 'Padrão (cartão com título; claro ou escuro como o skin)' ],
	[ 'auto', 'Automático (pelas cores da página)', true ],
	[ 'claro', 'Padrão claro', true ],
	[ 'escuro', 'Padrão escuro', true ],
	[ 'personalizado', 'Outra folha de estilo (página ou endereço)…', true ]
];

/** Temas da lista publicada: [ id, rótulo, página ou '' ] (ronda.loadThemeList) */
ronda.themeList = [];

/** Embutidos, os da lista e, por último, a folha própria */
ronda.themes = function () {
	var builtin = ronda.THEMES.filter( function ( t ) {
		return t[ 0 ] !== 'personalizado';
	} );

	return builtin.concat( ronda.themeList.filter( function ( t ) {
		return !builtin.some( function ( b ) {
			return b[ 0 ] === t[ 0 ];
		} );
	} ), ronda.THEMES.filter( function ( t ) {
		return t[ 0 ] === 'personalizado';
	} ) );
};

var THEME_ID = /^[a-z0-9][a-z0-9-]{0,40}$/,
	THEME_LIST_KEY = 'ronda-temas',
	// Folhas de estilo só de sites da Wikimedia (privacidade: nada de terceiros)
	WMF_HOST = /(^|\.)(wikipedia|wikimedia|wiktionary|wikibooks|wikinews|wikiquote|wikisource|wikiversity|wikivoyage|wikidata|wikifunctions|mediawiki)\.org$/;

/**
 * Lista de temas publicada na wiki (themePath + 'Ronda-temas.json'): uma lista de
 * { id, nome, pagina? }. Guardada por um dia; uma falha deixa só os embutidos.
 * @return {jQuery.Promise} a lista ( [ id, rótulo, página ] )
 */
ronda.loadThemeList = function () {
	return ronda.memo( 'lista-de-temas', function () {
		var cached = mw.storage && mw.storage.getObject( THEME_LIST_KEY );

		function use( raw ) {
			ronda.themeList = ( Array.isArray( raw ) ? raw : [] ).filter( function ( t ) {
				return t && THEME_ID.test( t.id ) && t.nome;
			} ).map( function ( t ) {
				return [ t.id, String( t.nome ), t.pagina ? String( t.pagina ) : '' ];
			} );
			return ronda.themeList;
		}

		if ( cached && cached.t && Date.now() - cached.t < 864e5 && Array.isArray( cached.list ) ) {
			return $.Deferred().resolve( use( cached.list ) ).promise();
		}
		return api.get( { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main',
			titles: ronda.config.themePath + 'Ronda-temas.json' } ).then( function ( d ) {
			var p = ( ( d.query && d.query.pages ) || [] )[ 0 ] || {},
				rev = ( p.revisions || [] )[ 0 ],
				text = rev && ( rev.slots ? rev.slots.main.content : rev.content ),
				list = [];

			try {
				list = JSON.parse( text || '[]' );
			} catch ( e ) {
				// eslint-disable-next-line no-console
				console.warn( '[Ronda] lista de temas inválida', e );
			}
			if ( mw.storage ) {
				mw.storage.setObject( THEME_LIST_KEY, { t: Date.now(), list: list } );
			}
			return use( list );
		}, function ( code ) {
			// eslint-disable-next-line no-console
			console.warn( '[Ronda] lista de temas: a consulta falhou', code );
			return use( [] );
		} );
	} );
};

/**
 * Endereço para carregar uma folha de estilo: o nome de uma página desta wiki, ou um
 * endereço de um site da Wikimedia (uma página em /wiki/… vira action=raw). Outro site,
 * ou algo que não se entende: null.
 * @param {string} sheet
 * @return {string|null}
 */
ronda.themeSheetUrl = function ( sheet ) {
	var s = String( sheet || '' ).trim(),
		u, m;

	if ( !s ) {
		return null;
	}
	if ( /^(https?:)?\/\//i.test( s ) ) {
		try {
			u = new URL( s, location.href );
		} catch ( e ) {
			return null;
		}
		if ( !WMF_HOST.test( u.hostname ) ) {
			return null;
		}
		u.protocol = 'https:';
		m = /^\/wiki\/(.+)$/.exec( u.pathname );
		if ( m ) {
			try {
				m = decodeURIComponent( m[ 1 ] );
			} catch ( e ) {
				return null; // "%" fora de lugar no endereço
			}
			return 'https://' + u.host + '/w/index.php?' + $.param( { title: m, action: 'raw', ctype: 'text/css' } );
		}
		if ( /\/index\.php$/.test( u.pathname ) && u.searchParams.get( 'title' ) ) {
			u.searchParams.set( 'action', 'raw' );
			u.searchParams.set( 'ctype', 'text/css' );
		}
		return u.href;
	}
	if ( /[<>[\]{}|#]/.test( s ) ) {
		return null;
	}
	return mw.config.get( 'wgScript' ) + '?' + $.param( { title: s, action: 'raw', ctype: 'text/css' } );
};

function loadSheet( url ) {
	if ( !ronda.themesLoaded ) {
		ronda.themesLoaded = {};
	}
	if ( !ronda.themesLoaded[ url ] ) {
		ronda.themesLoaded[ url ] = true;
		mw.loader.load( url, 'text/css' );
	}
}

/**
 * Aplica o tema: a classe ronda-tema-<id> em <html> e o CSS do tema.
 * @param {string} id '' (padrão), um embutido, um da lista ou 'personalizado'
 * @param {string} [sheet] a folha (padrão: ronda.config.themeSheet)
 * @param {boolean} [base] com o estilo do Ronda por baixo (padrão: ronda.config.themeBase)
 * @return {string|null} o tema aplicado (null: padrão)
 */
ronda.applyTheme = function ( id, sheet, base ) {
	var root = document.documentElement,
		url;

	sheet = sheet === undefined ? ronda.config.themeSheet : sheet;
	base = base === undefined ? ronda.config.themeBase !== false : base;
	Array.prototype.slice.call( root.classList ).forEach( function ( c ) {
		if ( /^ronda-tema-/.test( c ) ) {
			root.classList.remove( c );
		}
	} );
	ronda.autoTheme.stop();
	if ( !id || !THEME_ID.test( id ) ) {
		return null;
	}
	if ( id === 'auto' ) {
		root.classList.add( 'ronda-tema-auto' );
		ronda.autoTheme.start();
		return id;
	}
	if ( id === 'claro' || id === 'escuro' ) {
		root.classList.add( 'ronda-tema-' + id );
		return id;
	}
	if ( id === 'personalizado' ) {
		url = ronda.themeSheetUrl( sheet );
		if ( !url ) {
			return null;
		}
		root.classList.add( 'ronda-tema-personalizado' );
		if ( !base ) {
			// A mesma classe do Ronda original: desliga o estilo do cartão
			root.classList.add( 'ronda-tema-original' );
		}
		loadSheet( url );
		return id;
	}
	url = sheet ? ronda.themeSheetUrl( sheet ) : mw.config.get( 'wgScript' ) + '?' + $.param( {
		title: ronda.config.themePath + 'Ronda-tema-' + id + '.css',
		action: 'raw',
		ctype: 'text/css'
	} );
	if ( !url ) {
		return null;
	}
	root.classList.add( 'ronda-tema-' + id );
	loadSheet( url );
	return id;
};

/**
 * Tema Automático: lê as cores que a página mostra (o primeiro fundo opaco, subindo do
 * conteúdo, e a cor do texto) e define com elas as variáveis do Codex nos elementos do
 * Ronda. Com fundo escuro, usa também as correções do Padrão escuro (classe
 * ronda-tema-escuro); com claro, as do Padrão claro. Lê de novo quando o skin troca o
 * modo (classes de <html> e <body>). Página invertida por filtro: não mexe (o Ronda já
 * é invertido junto).
 */
ronda.autoTheme = ( function () {
	var STYLE_ID = 'ronda-tema-auto-cores',
		observer = null,
		lastKey = null,
		CONTAINERS = [ '#ronda-toolbar', '.ronda-dialog', '.ronda-tooltip', '.ronda-menu', '.ronda-hover-preview', '.ronda-overlay' ];

	function parse( s ) {
		var m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?/.exec( s || '' ),
			a;

		if ( !m ) {
			return null;
		}
		a = m[ 4 ] === undefined ? 1 : /%$/.test( m[ 4 ] ) ? parseFloat( m[ 4 ] ) / 100 : +m[ 4 ];
		return { r: +m[ 1 ], g: +m[ 2 ], b: +m[ 3 ], a: a };
	}

	function lum( c ) {
		function ch( v ) {
			v /= 255;
			return v <= 0.03928 ? v / 12.92 : Math.pow( ( v + 0.055 ) / 1.055, 2.4 );
		}
		return 0.2126 * ch( c.r ) + 0.7152 * ch( c.g ) + 0.0722 * ch( c.b );
	}

	function hex( c ) {
		return '#' + [ c.r, c.g, c.b ].map( function ( v ) {
			return ( '0' + Math.round( Math.max( 0, Math.min( 255, v ) ) ).toString( 16 ) ).slice( -2 );
		} ).join( '' );
	}

	/** a + (b − a) × t */
	function mix( a, b, t ) {
		return { r: a.r + ( b.r - a.r ) * t, g: a.g + ( b.g - a.g ) * t, b: a.b + ( b.b - a.b ) * t };
	}

	function color( h ) {
		return { r: parseInt( h.slice( 1, 3 ), 16 ), g: parseInt( h.slice( 3, 5 ), 16 ), b: parseInt( h.slice( 5, 7 ), 16 ) };
	}

	/** { bg, fg, dark } da página, ou null (filtro de inversão) */
	function detect() {
		var start = document.getElementById( 'bodyContent' ) || document.getElementById( 'mw-content-text' ) ||
				document.getElementById( 'content' ) || document.body,
			el, c, fg, bg = null;

		if ( [ document.documentElement, document.body, document.getElementById( 'content' ) ].some( function ( e ) {
			return e && /invert/.test( getComputedStyle( e ).filter || '' );
		} ) ) {
			return null;
		}
		for ( el = start; el; el = el.parentElement ) {
			c = parse( getComputedStyle( el ).backgroundColor );
			if ( c && c.a > 0.5 ) {
				bg = c;
				break;
			}
		}
		bg = bg || { r: 255, g: 255, b: 255 };
		fg = parse( getComputedStyle( start ).color );
		if ( !fg || Math.abs( lum( fg ) - lum( bg ) ) < 0.2 ) {
			fg = lum( bg ) < 0.35 ? { r: 234, g: 236, b: 240 } : { r: 32, g: 33, b: 34 };
		}
		return { bg: bg, fg: fg, dark: lum( bg ) < 0.35 };
	}

	/** As variáveis do Codex a partir do fundo e do texto */
	function palette( d ) {
		var B = d.bg,
			T = d.fg,
			dark = d.dark,
			v = {};

		v[ '--color-base' ] = hex( T );
		v[ '--color-emphasized' ] = hex( mix( T, dark ? { r: 255, g: 255, b: 255 } : { r: 0, g: 0, b: 0 }, 0.3 ) );
		v[ '--color-subtle' ] = hex( mix( T, B, 0.3 ) );
		v[ '--color-inverted' ] = hex( B );
		v[ '--color-inverted-fixed' ] = '#ffffff';
		v[ '--color-progressive' ] = dark ? '#88a3e8' : '#3366cc';
		v[ '--color-destructive' ] = dark ? '#fd7865' : '#d73333';
		v[ '--color-error' ] = v[ '--color-destructive' ];
		v[ '--color-success' ] = dark ? '#2cb491' : '#14866d';
		v[ '--color-warning' ] = dark ? '#e0b555' : '#886425';
		v[ '--color-visited' ] = dark ? '#a799cd' : '#6a60b0';
		v[ '--background-color-base' ] = hex( B );
		v[ '--background-color-neutral-subtle' ] = hex( mix( B, T, 0.04 ) );
		v[ '--background-color-neutral' ] = hex( mix( B, T, 0.1 ) );
		v[ '--background-color-interactive-subtle--hover' ] = hex( mix( B, T, 0.12 ) );
		v[ '--background-color-inverted' ] = hex( T );
		v[ '--background-color-progressive' ] = '#3366cc';
		v[ '--background-color-progressive-subtle' ] = hex( mix( B, color( '#3366cc' ), 0.15 ) );
		v[ '--background-color-destructive' ] = '#d73333';
		v[ '--background-color-error' ] = '#d73333';
		v[ '--background-color-error-subtle' ] = hex( mix( B, color( '#d73333' ), 0.18 ) );
		v[ '--background-color-warning-subtle' ] = hex( mix( B, color( '#ab7f2a' ), 0.18 ) );
		v[ '--border-color-base' ] = hex( mix( B, T, 0.45 ) );
		v[ '--border-color-subtle' ] = hex( mix( B, T, 0.25 ) );
		v[ '--border-color-muted' ] = hex( mix( B, T, 0.12 ) );
		v[ '--border-color-interactive' ] = hex( mix( B, T, 0.5 ) );
		v[ '--border-color-progressive' ] = v[ '--color-progressive' ];
		v[ '--border-color-warning' ] = '#ab7f2a';
		v[ '--border-color-error' ] = v[ '--color-destructive' ];
		return v;
	}

	function setClass( name, on ) {
		var root = document.documentElement;

		// Só mexe se mudar: mexer na classe dispara o observador
		if ( root.classList.contains( name ) !== on ) {
			root.classList.toggle( name, on );
		}
	}

	function css( vars, dark ) {
		// Seletor reforçado (html.ronda-tema-auto duas vezes): vale sobre as cores fixas do
		// Padrão claro/escuro, cujas correções o Automático reaproveita
		return CONTAINERS.map( function ( c ) {
			return 'html.ronda-tema-auto.ronda-tema-auto ' + c;
		} ).join( ',\n' ) + ' {\n' + Object.keys( vars ).map( function ( k ) {
			return '\t' + k + ': ' + vars[ k ] + ';';
		} ).join( '\n' ) + '\n\tcolor-scheme: ' + ( dark ? 'dark' : 'light' ) + ';\n}\n';
	}

	function apply() {
		var d = detect(),
			style = document.getElementById( STYLE_ID ),
			text;

		if ( !document.documentElement.classList.contains( 'ronda-tema-auto' ) ) {
			return null;
		}
		if ( !d ) {
			if ( style ) {
				style.parentNode.removeChild( style );
			}
			setClass( 'ronda-tema-escuro', false );
			setClass( 'ronda-tema-claro', false );
			return null;
		}
		text = css( palette( d ), d.dark );
		if ( !style ) {
			style = document.createElement( 'style' );
			style.id = STYLE_ID;
			document.head.appendChild( style );
		}
		if ( style.textContent !== text ) {
			style.textContent = text;
		}
		setClass( 'ronda-tema-escuro', d.dark );
		setClass( 'ronda-tema-claro', !d.dark );
		return d;
	}

	/** Classes de <html> e <body> sem as do próprio Ronda */
	function key() {
		return [ document.documentElement.className, document.body ? document.body.className : '' ].join( '|' )
			.replace( /\bronda-\S+/g, '' );
	}

	return {
		detect: detect,
		palette: palette,
		apply: apply,
		start: function () {
			apply();
			if ( !observer && window.MutationObserver ) {
				lastKey = key();
				observer = new MutationObserver( function () {
					var k = key();

					if ( k !== lastKey ) {
						lastKey = k;
						apply();
					}
				} );
				observer.observe( document.documentElement, { attributes: true, attributeFilter: [ 'class', 'style' ] } );
				if ( document.body ) {
					observer.observe( document.body, { attributes: true, attributeFilter: [ 'class', 'style' ] } );
				}
				// Estilos que chegam depois (gadgets, CSS do usuário carregado à parte)
				$( window ).on( 'load.rondaAuto', apply );
			}
		},
		stop: function () {
			var style = document.getElementById( STYLE_ID );

			if ( observer ) {
				observer.disconnect();
				observer = null;
				$( window ).off( 'load.rondaAuto' );
			}
			if ( style ) {
				style.parentNode.removeChild( style );
			}
		}
	};
}() );

/** Opções dos prazos de vigilância: [ valor, rótulo ] */
function watchExpiryOptions() {
	return ronda.WATCH_EXPIRIES.map( function ( o ) {
		return [ o[ 0 ], ronda.msg( o[ 1 ] ) ];
	} );
}

/** Campos do diálogo: [ caminho, rótulo, tipo, opções ]; { section } abre um grupo e { note }, uma explicação */
ronda.PREFS = [
	{ section: 'Geral' },
	[ 'theme', ronda.msg( 'core-tema' ), 'select', ronda.themes ],
	[ 'themeSheet', ronda.msg( 'core-tema-folha' ), 'text' ],
	[ 'themeBase', ronda.msg( 'core-tema-base' ), 'check' ],
	[ 'icon', ronda.msg( 'core-mostrar-o-icone-na-barra' ), 'icon' ],
	[ 'dryRun', ronda.msg( 'core-modo-de-simulacao-nada-e-gravado' ), 'check' ],
	[ 'prefetch', ronda.msg( 'core-pre-carregar-paineis' ), 'select', [ [ 'hover', ronda.msg( 'core-pre-carregar-hover' ) ],
		[ 'always', ronda.msg( 'core-pre-carregar-sempre' ) ], [ 'off', ronda.msg( 'core-pre-carregar-nunca' ) ] ] ],
	[ 'strips', ronda.msg( 'core-faixas-mostrar' ), 'strips' ],
	[ 'channel', ronda.msg( 'core-canal-beta' ), 'channel' ],
	{ section: 'Vigilância' },
	[ 'watchlist', ronda.msg( 'core-paginas-editadas' ), 'select', [ [ 'preferences', ronda.msg( 'core-seguir-as-minhas-preferencias-do-mediawiki' ) ],
		[ 'watch', ronda.msg( 'core-sempre-vigiar' ) ], [ 'nochange', ronda.msg( 'core-nao-mudar-a-vigilancia' ) ], [ 'unwatch', ronda.msg( 'core-deixar-de-vigiar' ) ] ] ],
	{ note: ronda.msg( 'core-prazo-nota' ) },
	[ 'watchExpiry.revert', ronda.msg( 'core-prazo-revert' ), 'select', watchExpiryOptions() ],
	[ 'watchExpiry.warn', ronda.msg( 'core-prazo-warn' ), 'select', watchExpiryOptions() ],
	[ 'watchExpiry.tag', ronda.msg( 'core-prazo-tag' ), 'select', watchExpiryOptions() ],
	[ 'watchExpiry.deletion', ronda.msg( 'core-prazo-deletion' ), 'select', watchExpiryOptions() ],
	[ 'watchExpiry.request', ronda.msg( 'core-prazo-request' ), 'select', watchExpiryOptions() ],
	[ 'watchExpiry.move', ronda.msg( 'core-prazo-move' ), 'select', watchExpiryOptions() ],
	{ section: 'Reversão' },
	[ 'revert.confirm', ronda.msg( 'core-pedir-confirmacao-antes-de-reverter-pelos' ), 'check' ],
	[ 'revert.experienced', ronda.msg( 'core-reverter-experiente' ), 'number', { min: 0 } ],
	[ 'revert.vandalWarn', ronda.msg( 'core-abrir-o-avisar-depois-de-reverter' ), 'check' ],
	[ 'revert.links.diff', ronda.msg( 'core-links-rapidos-em-diffs-e-versoes' ), 'check' ],
	[ 'revert.links.history', ronda.msg( 'core-links-rapidos-no-historico' ), 'check' ],
	[ 'revert.links.contribs', ronda.msg( 'core-links-rapidos-nas-contribuicoes' ), 'check' ],
	[ 'revert.links.recentchanges', ronda.msg( 'core-links-rapidos-nas-mudancas-recentes' ), 'check' ],
	[ 'revert.links.watchlist', ronda.msg( 'core-links-rapidos-nas-paginas-vigiadas' ), 'check' ],
	{ section: 'Filas' },
	[ 'removals.bytes', ronda.msg( 'core-fila-remocoes-bytes' ), 'number' ],
	[ 'adminQueues.er', ronda.msg( 'core-fila-er' ), 'check' ],
	[ 'adminQueues.esr', ronda.msg( 'core-fila-esr' ), 'check' ],
	[ 'adminQueues.unblock', ronda.msg( 'core-fila-desbloqueio' ), 'check' ],
	[ 'adminQueues.protection', ronda.msg( 'core-fila-pedidos-protecao' ), 'check' ],
	[ 'adminQueues.undelete', ronda.msg( 'core-fila-pedidos-restauro' ), 'check' ],
	[ 'adminQueues.vandalism', ronda.msg( 'core-fila-pedidos-vandalismo' ), 'check' ],
	[ 'adminQueues.incident', ronda.msg( 'core-fila-pedidos-incidentes' ), 'check' ],
	[ 'abuseLog.filters', ronda.msg( 'core-fila-abusos-filtros' ), 'list' ],
	[ 'abuseLog.alert', ronda.msg( 'core-fila-abusos-alerta' ), 'list' ],
	[ 'abuseLog', ronda.msg( 'core-fila-abusos-escolher' ), 'afpicker' ],
	[ 'smallPages.bytes', ronda.msg( 'core-fila-pequenas-bytes' ), 'number' ],
	[ 'newAccounts.days', ronda.msg( 'core-fila-contas-dias' ), 'number' ],
	[ 'newAccounts.edits', ronda.msg( 'core-fila-contas-edicoes' ), 'number' ],
	{ section: 'Avisos' },
	[ 'warnings.window', ronda.msg( 'core-dias-considerados-para-sugerir-o-nivel' ), 'number' ],
	[ 'warnings.confirm', ronda.msg( 'core-confirmar-aviso-repetido-em-24-h' ), 'check' ],
	[ 'warnings.experienced', ronda.msg( 'core-avisos-experiente' ), 'number', { min: 0 } ],
	{ section: 'Eliminação rápida' },
	[ 'speedy.oldDays', ronda.msg( 'core-er-antiga-dias' ), 'number', { min: 0 } ],
	[ 'speedy.oldInterwikis', ronda.msg( 'core-er-antiga-iw' ), 'number', { min: 0 } ],
	{ section: 'Outros' },
	[ 'unlink.namespaces', ronda.msg( 'core-dominios-onde-o-desligar-remove-ligacoes' ), 'text' ],
	[ 'unlink.currentNamespace', ronda.msg( 'core-desligar-tambem-no-dominio-da-propria' ), 'check' ],
	[ 'move.relink', ronda.msg( 'core-religar-depois-de-mover' ), 'check' ],
	[ 'batch.max', ronda.msg( 'core-lote-maximo' ), 'number', { min: 1 } ],
	[ 'batch.confirmFrom', ronda.msg( 'core-lote-confirmar-a-partir' ), 'number', { min: 1 } ],
	[ 'maintenance.namespaces', ronda.msg( 'core-dominios-do-botao-manutencao-ex-0' ), 'list' ],
	{ section: 'Barra' },
	[ 'paletteKey', ronda.msg( 'core-paleta-atalho' ), 'text' ],
	{ note: ronda.msg( 'core-atalhos-nota' ) },
	[ 'shortcuts.reverter', ronda.msg( 'core-atalho-reverter' ), 'text' ],
	[ 'shortcuts.vandalismo', ronda.msg( 'core-atalho-vandalismo' ), 'text' ],
	[ 'shortcuts.avisar', ronda.msg( 'core-atalho-avisar' ), 'text' ],
	[ 'shortcuts.bloqueio', ronda.msg( 'core-atalho-bloqueio' ), 'text' ],
	[ 'shortcuts.info', ronda.msg( 'core-atalho-info' ), 'text' ],
	[ 'shortcuts.proxima', ronda.msg( 'core-atalho-proxima' ), 'text' ],
	[ 'toolbar', ronda.msg( 'core-barra-intro' ), 'toolbar' ]
];

/** Abas das preferências: as seções de ronda.PREFS agrupadas, com uma frase de ajuda */
ronda.PREFS_TABS = [
	{ label: 'Geral', help: ronda.msg( 'core-prefs-aba-geral' ), sections: [ 'Geral' ] },
	{ label: 'Patrulha', help: ronda.msg( 'core-prefs-aba-patrulha' ), sections: [ 'Reversão', 'Avisos' ] },
	{ label: 'Vigilância', help: ronda.msg( 'core-prefs-aba-vigilancia' ), sections: [ 'Vigilância' ] },
	{ label: 'Filas', help: ronda.msg( 'core-prefs-aba-filas' ), sections: [ 'Filas' ] },
	{ label: 'Eliminação e outros', help: ronda.msg( 'core-prefs-aba-outros' ), sections: [ 'Eliminação rápida', 'Outros' ] },
	{ label: 'Barra', help: ronda.msg( 'core-prefs-aba-barra' ), sections: [ 'Barra' ] }
];

function getPath( obj, path ) {
	return path.split( '.' ).reduce( function ( o, k ) {
		return o === undefined || o === null ? undefined : o[ k ];
	}, obj );
}

function setPath( obj, path, value ) {
	var keys = path.split( '.' ),
		last = keys.pop();

	keys.reduce( function ( o, k ) {
		return ( o[ k ] = o[ k ] && typeof o[ k ] === 'object' ? o[ k ] : {} );
	}, obj )[ last ] = value;
}

ronda.prefs = { getPath: getPath, setPath: setPath };

/** Mínimo de um campo numérico das preferências: { min } no quarto item, ou 1 */
function numberMin( f ) {
	return f[ 3 ] && typeof f[ 3 ].min === 'number' ? f[ 3 ].min : 1;
}

/**
 * Editor da barra nas preferências: um quadro para patrulha e edição e outro para as
 * ações administrativas (cada grupo tem o seu lugar na barra), com ▲ ▼ para mudar a
 * ordem e um menu por botão: na barra, no menu "Mais" ou escondido. Só aparecem os
 * botões que a conta pode usar (mod.rights).
 * @param {Object} cur { order, more, hidden }
 * @param {string} intro texto explicativo
 * @return {{ $element: jQuery, value: Function }} value() → { order, more, hidden }
 */
function toolbarEditor( cur, intro ) {
	var $el = $( '<div class="ronda-pref-barra"></div>' ),
		mods = ronda.modules.filter( function ( m ) {
			return !m.hidden && ( !m.rights || m.rights.some( function ( r ) {
				return ronda.can( r );
			} ) );
		} ),
		byDefault = ronda.toolbarSort( mods ),
		// Como no diálogo: primeiro patrulha e edição, depois administração
		defaultKeys = byDefault.filter( function ( m ) {
			return !m.admin;
		} ).concat( byDefault.filter( function ( m ) {
			return !!m.admin;
		} ) ).map( function ( m ) {
			return ronda.moduleKey( m );
		} );

	function arrow( text, msg, dir, $li ) {
		return $( '<button type="button" class="ronda-pref-barra-seta"></button>' ).text( text )
			.attr( { title: ronda.msg( msg ), 'aria-label': ronda.msg( msg ) } )
			.button()
			.on( 'click', function () {
				var $btn = $( this ),
					$other = dir < 0 ? $li.prev() : $li.next();

				if ( $other.length ) {
					$li[ dir < 0 ? 'insertBefore' : 'insertAfter' ]( $other );
				}
				$btn.trigger( 'focus' );
			} );
	}

	/** Rótulo ou dica de um botão: um getter com erro não derruba a lista toda */
	function prop( m, name ) {
		return ronda.moduleProp( m, name );
	}

	function row( m, conf ) {
		var key = ronda.moduleKey( m ),
			label = prop( m, 'label' ),
			$li = $( '<li></li>' ).attr( 'data-key', key ),
			// Complementos ficam sempre no menu "Complementos": só se mostram ou se escondem
			$sel = $( '<select></select>' ).append( m.addon ? [
				$( '<option value="bar"></option>' ).text( ronda.msg( 'core-barra-em-complementos' ) ),
				$( '<option value="hidden"></option>' ).text( ronda.msg( 'core-barra-escondido' ) )
			] : [
				$( '<option value="bar"></option>' ).text( ronda.msg( 'core-barra-na-barra' ) ),
				$( '<option value="more"></option>' ).text( ronda.msg( 'core-barra-no-mais' ) ),
				$( '<option value="hidden"></option>' ).text( ronda.msg( 'core-barra-escondido' ) )
			] ).attr( 'aria-label', label );

		$sel.val( ( conf.hidden || [] ).indexOf( key ) !== -1 ? 'hidden'
			: ( conf.more || [] ).indexOf( key ) !== -1 ? 'more' : 'bar' );
		$li.toggleClass( 'ronda-pref-barra-off', $sel.val() === 'hidden' );
		$sel.on( 'change', function () {
			$li.toggleClass( 'ronda-pref-barra-off', $sel.val() === 'hidden' );
		} );
		return $li.append(
			arrow( '▲', 'core-barra-subir', -1, $li ),
			arrow( '▼', 'core-barra-descer', 1, $li ),
			$( '<span class="ronda-pref-barra-nome"></span>' ).text( label ).attr( 'title', prop( m, 'title' ) ),
			$sel
		);
	}

	function build( conf ) {
		var sorted = ronda.toolbarSort( mods, conf.order );

		$el.empty().append( $( '<p class="ronda-pref-barra-intro"></p>' ).text( intro ) );
		[ [ false, 'core-barra-grupo-patrulha' ], [ true, 'core-barra-grupo-admin' ] ].forEach( function ( g ) {
			var group = sorted.filter( function ( m ) {
					return !!m.admin === g[ 0 ];
				} ),
				$list = $( '<ol class="ronda-pref-barra-lista"></ol>' );

			if ( !group.length ) {
				return;
			}
			group.forEach( function ( m ) {
				$list.append( row( m, conf ) );
			} );
			$el.append( $( '<div class="ronda-pref-barra-grupo"></div>' ).text( ronda.msg( g[ 1 ] ) ), $list );
		} );
		$( '<button type="button" class="ronda-pref-barra-padrao"></button>' ).text( ronda.msg( 'core-barra-padrao' ) )
			.button()
			.on( 'click', function () {
				build( {} );
			} )
			.appendTo( $el );
	}

	build( cur );

	return {
		$element: $el,
		value: function () {
			var out = { order: [], more: [], hidden: [] };

			$el.find( 'li[data-key]' ).each( function () {
				var key = $( this ).attr( 'data-key' ),
					v = $( this ).find( 'select' ).val();

				out.order.push( key );
				if ( v === 'more' ) {
					out.more.push( key );
				} else if ( v === 'hidden' ) {
					out.hidden.push( key );
				}
			} );
			// Ordem padrão: nada a guardar (assim, mudanças futuras na ordem padrão valem)
			if ( out.order.join( '|' ) === defaultKeys.join( '|' ) ) {
				out.order = [];
			}
			return out;
		}
	};
}

ronda.openPreferences = function () {
	// Valores do diálogo: padrões + preferências salvas (sem o window.rondaConfig do common.js)
	var base = $.extend( true, {}, ronda.defaults, ronda.savedPrefs ),
		fields = [],
		$content = $( '<div></div>' ),
		$fs = null,
		sections = {},
		stripsStart = !stripsOff(),
		saved = false,
		startTheme = ronda.config.theme || '',
		startSheet = ronda.config.themeSheet || '',
		startBase = ronda.config.themeBase !== false,
		stripsBox = null,
		// Versão de teste pelo gadget: só para quem usa o gadget (ou já está nela por ele)
		channelStart = mw.user.options.get( ronda.CHANNEL_OPTION ) === 'beta',
		channelBox = null,
		initial, $dlg;

	ronda.PREFS.forEach( function ( f ) {
		var path, label, type, cur, $input, cb;

		if ( f.section ) {
			$fs = sections[ f.section ] = $( '<fieldset class="ui-widget-content ui-corner-all"></fieldset>' )
				.append( $( '<legend></legend>' ).text( f.section ) );
			return;
		}
		if ( f.note ) {
			$fs.append( $( '<p class="ronda-pref-nota"></p>' ).text( f.note ) );
			return;
		}
		path = f[ 0 ];
		label = f[ 1 ];
		type = f[ 2 ];
		cur = getPath( base, path );

		if ( type === 'channel' ) {
			// Opção à parte (CHANNEL_OPTION), lida pela partida do gadget antes de carregar o Ronda
			if ( ronda.source === 'gadget' || window.rondaGadgetBeta || channelStart ) {
				channelBox = ronda.ui.checkbox( label, channelStart );
				$fs.append( channelBox.$element, $( '<p class="ronda-pref-nota"></p>' ).text( ronda.msg( 'core-canal-beta-nota' ) ) );
			}
			return;
		}
		if ( type === 'strips' ) {
			// Faixas de boas-vindas e novidades: opção à parte (STRIPS_OPTION), fora do JSON das preferências
			stripsBox = ronda.ui.checkbox( label, stripsStart );
			$fs.append( stripsBox.$element );
			return;
		}
		if ( type === 'check' || type === 'icon' ) {
			cb = ronda.ui.checkbox( label, type === 'icon' ? !!cur : !!cur );
			cb.$input.attr( 'data-pref', path );
			$fs.append( cb.$element );
			fields.push( { path: path, type: type, read: cb.isChecked } );
			return;
		}
		if ( type === 'afpicker' ) {
			// Escolher os filtros numa lista com as descrições (preenche os dois campos acima)
			if ( ronda.abuse && ronda.can( 'abusefilter-log' ) ) {
				$fs.append( $( '<div class="ronda-refresh"></div>' ).append( $( '<button type="button"></button>' ).text( label ).button()
					.on( 'click', function () {
						var $f = $fs.find( '[data-pref="abuseLog.filters"]' ),
							$a = $fs.find( '[data-pref="abuseLog.alert"]' ),
							nums = function ( $i ) {
								return String( $i.val() ).split( /[,\s|]+/ ).filter( Boolean ).map( Number );
							};

						ronda.abuse.openPicker( { filters: nums( $f ), alert: nums( $a ) }, function ( out ) {
							$f.val( out.filters.join( ', ' ) );
							$a.val( out.alert.join( ', ' ) );
						} );
					} ) ) );
			}
			return;
		}
		if ( type === 'toolbar' ) {
			cb = toolbarEditor( cur || {}, label );
			$fs.append( cb.$element );
			fields.push( { path: path, type: type, read: cb.value } );
			return;
		}
		if ( type === 'select' ) {
			$input = $( '<select></select>' );
			( typeof f[ 3 ] === 'function' ? f[ 3 ]() : f[ 3 ] ).forEach( function ( o ) {
				$( '<option></option>' ).val( o[ 0 ] ).text( o[ 1 ] ).appendTo( $input );
			} );
			$input.val( cur );
			// Tema: prévia ao vivo; volta ao anterior se o diálogo for fechado sem salvar
			if ( path === 'theme' ) {
				$input.val( cur || '' ).on( 'change', function () {
					themePreview( true );
				} );
			}
		} else {
			$input = type === 'number'
				? $( '<input type="number" class="ui-widget ui-widget-content ui-corner-all ronda-input">' ).attr( 'min', numberMin( f ) ).val( cur )
				: ronda.ui.text( type === 'list' ? ( cur || [] ).join( ', ' ) : ( cur === undefined ? '' : String( cur ) ), '' );
		}
		$input.attr( 'data-pref', path );
		$fs.append( ronda.ui.row( label, $input ) );
		fields.push( { path: path, type: type, min: numberMin( f ), read: function () {
			return $input.val();
		} } );
	} );

	/*
	 * Tema: a folha própria (página ou endereço) e "com o estilo do Ronda por baixo" só
	 * aparecem com "Outra folha de estilo"; um tema da lista com página própria guarda a
	 * página na folha. Os temas da lista entram quando a lista chega.
	 */
	function themeFields() {
		// Antes das abas, os grupos ainda não estão em $content
		var $all = Object.keys( sections ).reduce( function ( $a, k ) {
				return $a.add( sections[ k ] );
			}, $() ),
			$sel = $all.find( 'select[data-pref="theme"]' ),
			$sheet = $all.find( '[data-pref="themeSheet"]' ),
			$base = $all.find( 'input[data-pref="themeBase"]' );

		return { $sel: $sel, $sheet: $sheet, $base: $base };
	}

	function themePreview( fromSelect ) {
		var t = themeFields(),
			id = t.$sel.val(),
			own = id === 'personalizado',
			listed = ronda.themeList.filter( function ( x ) {
				return x[ 0 ] === id;
			} )[ 0 ],
			ok;

		if ( fromSelect && !own ) {
			t.$sheet.val( listed ? listed[ 2 ] : '' );
		}
		t.$sheet.closest( '.ronda-row' ).toggle( own );
		t.$base.closest( '.ronda-check' ).toggle( own );
		ok = !own || !!ronda.themeSheetUrl( t.$sheet.val() );
		t.$sheet.toggleClass( 'ui-state-error', own && !!t.$sheet.val() && !ok );
		t.$sheet.closest( '.ronda-row' ).find( '.ronda-tema-folha-erro' ).toggle( own && !!t.$sheet.val() && !ok );
		ronda.applyTheme( id, t.$sheet.val(), t.$base.length ? t.$base.prop( 'checked' ) : true );
	}

	( function () {
		var t = themeFields();

		t.$sheet.attr( 'placeholder', ronda.msg( 'core-tema-folha-dica' ) ).on( 'change', function () {
			themePreview( false );
		} ).closest( '.ronda-row' ).append( $( '<div class="ronda-tema-folha-erro ui-state-error-text"></div>' )
			.text( ronda.msg( 'core-tema-folha-invalida' ) ).hide() );
		t.$base.on( 'change', function () {
			themePreview( false );
		} );
		t.$sheet.closest( '.ronda-row' ).toggle( t.$sel.val() === 'personalizado' );
		t.$base.closest( '.ronda-check' ).toggle( t.$sel.val() === 'personalizado' );
		ronda.loadThemeList().then( function () {
			var cur = t.$sel.val();

			t.$sel.empty();
			ronda.themes().forEach( function ( o ) {
				$( '<option></option>' ).val( o[ 0 ] ).text( o[ 1 ] ).appendTo( t.$sel );
			} );
			t.$sel.val( cur );
		} );
	}() );

	/*
	 * Abas (jQuery UI tabs), cada uma com uma frase de ajuda, e uma busca que mostra,
	 * de todas as abas, só as opções com o texto digitado.
	 */
	( function () {
		var id = ronda.ui.id( 'prefs' ),
			$search = ronda.ui.text( '', ronda.msg( 'core-prefs-buscar' ) ).addClass( 'ronda-prefs-busca' ),
			$tabs = $( '<div class="ronda-prefs-abas"></div>' ),
			$nav = $( '<ul></ul>' ).appendTo( $tabs ),
			$found = $( '<div class="ronda-prefs-achados"></div>' ).hide(),
			used = {};

		ronda.PREFS_TABS.forEach( function ( t, i ) {
			var $panel = $( '<div></div>' ).attr( 'id', id + '-' + i ).append( $( '<p class="ronda-pref-nota ronda-prefs-ajuda"></p>' ).text( t.help ) );

			t.sections.forEach( function ( name ) {
				if ( sections[ name ] ) {
					$panel.append( sections[ name ] );
					used[ name ] = true;
				}
			} );
			$nav.append( $( '<li></li>' ).append( $( '<a></a>' ).attr( 'href', '#' + id + '-' + i ).text( t.label ) ) );
			$tabs.append( $panel );
		} );
		// Seções fora das abas (acrescentadas depois) vão para a última
		Object.keys( sections ).forEach( function ( name ) {
			if ( !used[ name ] ) {
				$tabs.children( 'div' ).last().append( sections[ name ] );
			}
		} );

		$search.on( 'input', function () {
			var q = $search.val().toLowerCase().trim();

			$tabs.find( 'fieldset' ).children().not( 'legend' ).each( function () {
				$( this ).toggleClass( 'ronda-prefs-oculto', !!q && $( this ).text().toLowerCase().indexOf( q ) === -1 );
			} );
			$tabs.find( 'fieldset' ).each( function () {
				$( this ).toggleClass( 'ronda-prefs-oculto', !!q && !$( this ).children().not( 'legend' ).not( '.ronda-prefs-oculto' ).length );
			} );
			// Buscando: todas as abas abertas de uma vez, sem a navegação
			$tabs.toggleClass( 'ronda-prefs-buscando', !!q );
			$found.toggle( !!q && !$tabs.find( 'fieldset' ).not( '.ronda-prefs-oculto' ).length ).text( ronda.msg( 'core-prefs-nada' ) );
		} );

		$content.append( $search, $found, $tabs );
		$content.data( 'tabs', $tabs );
	}() );

	function collect() {
		var prefs = { _v: ronda.PREFS_VERSION };

		fields.forEach( function ( f ) {
			var v = f.read();

			if ( f.type === 'number' ) {
				v = parseInt( v, 10 );
				v = Math.max( f.min, isNaN( v ) ? f.min : v );
			} else if ( f.type === 'list' ) {
				v = String( v ).split( /[,\s|]+/ ).filter( Boolean ).map( Number ).filter( function ( n ) {
					return !isNaN( n );
				} );
			} else if ( f.type === 'icon' ) {
				v = v ? 'UserScript Ronda Icon.svg' : null;
			}
			setPath( prefs, f.path, v );
		} );
		return prefs;
	}

	function save() {
		var prefs = collect(),
			strips = stripsBox ? stripsBox.isChecked() : stripsStart,
			channel = channelBox ? channelBox.isChecked() : channelStart,
			noTheme = { theme: '', themeSheet: '', themeBase: true },
			onlyTheme = channel === channelStart && JSON.stringify( $.extend( {}, prefs, noTheme ) ) === JSON.stringify( $.extend( {}, initial, noTheme ) );

		ronda.ui.setBusy( $dlg, true );
		// Sem o modo de simulação: preferências são sempre salvas de verdade
		saveOption( ronda.PREFS_OPTION, JSON.stringify( prefs ) ).then( function () {
			// Faixas de boas-vindas e novidades: reativar (ou desligar) também pelas preferências
			return strips === stripsStart ? null : saveOption( ronda.STRIPS_OPTION, strips ? '' : 'off' );
		} ).then( function () {
			// Versão de teste: vale na próxima carga da página (recarregada logo abaixo)
			return channel === channelStart ? null : saveOption( ronda.CHANNEL_OPTION, channel ? 'beta' : null );
		} ).then( function () {
			saved = true;
			// Só o tema mudou: aplica na hora, sem recarregar
			if ( onlyTheme ) {
				ronda.savedPrefs = prefs;
				ronda.config.theme = prefs.theme || '';
				ronda.config.themeSheet = prefs.themeSheet || '';
				ronda.config.themeBase = prefs.themeBase !== false;
				ronda.applyTheme( ronda.config.theme );
				mw.notify( ronda.msg( 'core-tema-aplicado' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
				ronda.ui.close( $dlg );
				return;
			}
			mw.notify( ronda.msg( 'core-preferencias-salvas-a-pagina-sera-recarregada' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
			ronda.ui.close( $dlg );
			location.reload();
		}, function ( code, data ) {
			ronda.ui.setBusy( $dlg, false );
			ronda.fail( code, data );
		} );
	}

	function reset() {
		ronda.ui.setBusy( $dlg, true );
		saveOption( ronda.PREFS_OPTION, null ).then( function () {
			mw.notify( ronda.msg( 'core-preferencias-restauradas-para-o-padrao' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
			location.reload();
		}, function ( code, data ) {
			ronda.ui.setBusy( $dlg, false );
			ronda.fail( code, data );
		} );
	}

	if ( window.rondaConfig && Object.keys( window.rondaConfig ).length ) {
		$content.prepend( ronda.ui.message( 'highlight', $( '<span></span>' ).text(
			ronda.msg( 'core-o-seu-common-js-ou-o' )
		) ) );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'core-preferencias-do-ronda' ),
		width: 620,
		content: $content,
		buttons: [ { text: ronda.msg( 'core-salvar' ), 'class': 'ui-priority-primary ui-button-blue', click: save },
			{ text: ronda.msg( 'core-restaurar-padroes' ), click: reset },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
	$content.data( 'tabs' ).tabs();
	initial = collect();
	// Fechou sem salvar: volta o tema que estava antes da prévia
	$dlg.on( 'dialogclose', function () {
		if ( !saved ) {
			ronda.applyTheme( startTheme, startSheet, startBase );
		}
	} );
};

/* ------------------------------------------------------------------ *
 * Inicialização
 *
 * Configuração pessoal opcional, no common.js, antes do carregamento:
 *   window.rondaConfig = { unlink: { namespaces: '0|14' } };
 * Para testar sem gravar nada na wiki:
 *   window.rondaConfig = { dryRun: true };
 * ------------------------------------------------------------------ */

/* Preferências salvas pelo diálogo (opção userjs-ronda) e, por cima, window.rondaConfig */
ronda.PREFS_OPTION = 'userjs-ronda';

ronda.savePrefs = function ( changes, opts ) {
	return savePrefs( changes, opts );
};
/* Opções fixas da ferramenta: não vêm das preferências salvas, nem das gravadas
 * por versões antigas do diálogo (ex.: o sumário, usado para rastrear as edições) */
ronda.LOCKED_PREFS = [ 'summarySuffix', 'tag' ];
ronda.PREFS_VERSION = 2;
ronda.savedPrefs = ( function () {
	var prefs;

	try {
		prefs = JSON.parse( mw.user.options.get( ronda.PREFS_OPTION ) || '{}' ) || {};
	} catch ( e ) {
		prefs = {};
	}
	// Até a versão 1 das preferências, o diálogo gravava watchlist: 'nochange' (o padrão
	// de então) mesmo sem escolha; esse valor é descartado para valer o padrão novo
	if ( !prefs._v && prefs.watchlist === 'nochange' ) {
		delete prefs.watchlist;
	}
	delete prefs._v;
	ronda.LOCKED_PREFS.forEach( function ( key ) {
		delete prefs[ key ];
	} );
	return prefs;
}() );
/*
 * Avisos favoritos (Avisar e Reverter): lista de ids de ronda.catalog.warnings,
 * numa opção de usuário própria, para não se misturar com o diálogo de preferências.
 * Como as preferências, é gravada de verdade mesmo no modo de simulação.
 */
ronda.FAVORITES_OPTION = 'userjs-ronda-favoritos';
ronda.favorites = ( function () {
	var list;

	try {
		list = JSON.parse( mw.user.options.get( ronda.FAVORITES_OPTION ) || '[]' );
	} catch ( e ) {
		list = [];
	}
	if ( !Array.isArray( list ) ) {
		list = [];
	}

	return {
		has: function ( id ) {
			return list.indexOf( id ) !== -1;
		},
		list: function () {
			return list.slice();
		},
		/** Liga ou desliga um favorito e grava; retorna a promessa da gravação */
		toggle: function ( id ) {
			var i = list.indexOf( id ),
				value;

			if ( i === -1 ) {
				list.push( id );
			} else {
				list.splice( i, 1 );
			}
			value = JSON.stringify( list );
			return saveOption( ronda.FAVORITES_OPTION, value );
		}
	};
}() );

/*
 * Marcações usadas recentemente (Manutenção): ids de ronda.catalog.maintenance,
 * da mais recente para a mais antiga, numa opção de usuário própria.
 */
ronda.RECENT_TAGS_OPTION = 'userjs-ronda-recentes';
ronda.recentTags = ( function () {
	var MAX = 8,
		list;

	try {
		list = JSON.parse( mw.user.options.get( ronda.RECENT_TAGS_OPTION ) || '[]' );
	} catch ( e ) {
		list = [];
	}
	if ( !Array.isArray( list ) ) {
		list = [];
	}

	return {
		list: function () {
			return list.slice();
		},
		/** Põe os ids no topo e grava (uma requisição) */
		push: function ( ids ) {
			var value;

			if ( !ids || !ids.length ) {
				return $.Deferred().resolve().promise();
			}
			list = ids.concat( list.filter( function ( id ) {
				return ids.indexOf( id ) === -1;
			} ) ).slice( 0, MAX );
			value = JSON.stringify( list );
			return saveOption( ronda.RECENT_TAGS_OPTION, value );
		}
	};
}() );

ronda.defaults = $.extend( true, {}, ronda.config );
$.extend( true, ronda.config, ronda.savedPrefs );
ronda.applyUserConfig();

/*
 * Modo de simulação (window.rondaConfig = { dryRun: true }):
 * leituras vão normalmente para a API; nenhuma escrita (edição, eliminação,
 * bloqueio, proteção, moção) é enviada. Os parâmetros aparecem no console.
 */
( function () {
	var real = ronda.api.postWithToken;

	// Lido a cada pedido: a simulação liga e desliga sem recarregar a página
	ronda.api.postWithToken = function ( tokenType, params ) {
		var p = $.extend( {}, params );

		if ( !ronda.config.dryRun ) {
			return real.apply( this, arguments );
		}

		// eslint-disable-next-line no-console
		console.log( '[Ronda] SIMULAÇÃO — ' + p.action + ( p.title ? ' em "' + p.title + '"' : '' ), p );
		mw.notify(
			ronda.msg( 'core-simulacao-nada-foi-salvo', p.action, p.title || p.user ? ' — ' + ( p.title || p.user ) : '' ),
			{ title: ronda.msg( 'core-nome' ), type: 'warn' }
		);

		return $.Deferred().resolve( {
			edit: { result: 'Success', newrevid: 0 },
			'delete': {},
			block: {},
			protect: {},
			move: {},
			rollback: {},
			patrol: {}
		} ).promise();
	};
}() );

/*
 * Última barreira das páginas blindadas: eliminar e mover (de ou para) uma delas não
 * chega à API, venha de onde vier o pedido (inclusive da simulação e do Lote).
 */
( function () {
	var post = ronda.api.postWithToken;

	ronda.api.postWithToken = function ( type, params ) {
		var p = params || {},
			hit = ( p.action === 'delete' && ronda.isLocked( p.title ) && p.title ) ||
				( p.action === 'move' && ( ronda.isLocked( p.from ) && p.from || ronda.isLocked( p.to ) && p.to ) );

		if ( hit ) {
			mw.notify( ronda.msg( 'core-blindada', hit ), { type: 'error', title: ronda.msg( 'core-nome' ) } );
			return $.Deferred().reject( 'ronda-blindada', { error: { code: 'ronda-blindada', info: ronda.msg( 'core-blindada', hit ) } } ).promise();
		}
		return post.apply( this, arguments );
	};
}() );

/* ------------------------------------------------------------------ *
 * Desfazer: toda edição gravada pelo Ronda entra num grupo (edições com
 * menos de 30 s entre si). Uma notificação oferece "Desfazer" para o grupo,
 * também depois de a página recarregar (o grupo fica na sessão do navegador).
 * Edições viram "desfazer" (undo/undoafter); páginas criadas são eliminadas
 * por quem pode eliminar e, para os demais, ficam listadas para pedir a
 * eliminação.
 * ------------------------------------------------------------------ */
var UNDO_KEY = 'ronda-desfazer',
	UNDO_GAP = 30 * 1000,
	UNDO_TTL = 10 * 60 * 1000,
	undoPaused = false,
	undoTimer = null;

function undoStore() {
	return mw.storage && mw.storage.session ? mw.storage.session : null;
}

function undoGroup() {
	var st = undoStore(),
		g = st && st.getObject( UNDO_KEY );

	return g && g.edits && !g.done && Date.now() - g.last < UNDO_TTL ? g : null;
}

function undoSave( g ) {
	var st = undoStore();

	if ( st ) {
		if ( g ) {
			st.setObject( UNDO_KEY, g );
		} else {
			st.remove( UNDO_KEY );
		}
	}
}

/** Resumo do grupo para a notificação: "3 edições: Fulano, Usuário(a) Discussão:X" */
function undoLabel( g ) {
	var titles = [];

	g.edits.forEach( function ( e ) {
		if ( titles.indexOf( e.title ) === -1 ) {
			titles.push( e.title );
		}
	} );
	return ronda.msg( g.edits.length === 1 ? 'core-desfazer-uma' : 'core-desfazer-varias', g.edits.length,
		titles.slice( 0, 3 ).join( ', ' ) + ( titles.length > 3 ? '…' : '' ) );
}

function undoRecord( e ) {
	var g = undoGroup(),
		now = Date.now();

	if ( !g || now - g.last > UNDO_GAP ) {
		g = { first: now, last: now, edits: [] };
	}
	g.last = now;
	g.edits.push( e );
	undoSave( g );
	ronda.undo.current = g;

	clearTimeout( undoTimer );
	undoTimer = setTimeout( function () {
		ronda.undo.offer();
	}, 1500 );
}

ronda.undo = {
	current: null,

	/** Há algo para desfazer? */
	available: function () {
		return !!undoGroup();
	},

	/** Desfaz o grupo atual */
	runCurrent: function () {
		var g = undoGroup();

		if ( g ) {
			ronda.undo.run( g );
		}
	},

	/** Notificação com o botão Desfazer para o grupo atual */
	offer: function ( afterLoad ) {
		var g = undoGroup(),
			$msg;

		// Depois de carregar a página, só uma vez (a página que recarregou após a ação)
		if ( !g || ( afterLoad && g.offeredAfterLoad ) ) {
			return;
		}
		if ( afterLoad ) {
			g.offeredAfterLoad = true;
			undoSave( g );
		}
		$msg = $( '<div></div>' ).append(
			$( '<span></span>' ).text( undoLabel( g ) + ' ' ),
			$( '<a href="#" role="button" class="ronda-undo"></a>' ).text( ronda.msg( 'core-desfazer' ) ).on( 'click', function ( ev ) {
				ev.preventDefault();
				$( this ).replaceWith( document.createTextNode( ronda.msg( 'core-desfazendo' ) ) );
				ronda.undo.run( g );
			} )
		);
		mw.notify( $msg, { title: ronda.msg( 'core-nome' ), tag: 'ronda-undo', autoHideSeconds: 'long' } );
	},

	/** Desfaz o grupo, da última edição para a primeira */
	run: function ( g ) {
		var done = 0,
			manual = [],
			others = [],
			failed = [];

		undoPaused = true;
		g.done = true;
		undoSave( null );

		return ronda.sequence( g.edits.slice().reverse(), function ( e ) {
			var req;

			if ( e.created ) {
				if ( !ronda.can( 'delete' ) ) {
					manual.push( e.title );
					return $.Deferred().resolve().promise();
				}
				// Só se ninguém mais editou: eliminar levaria junto o que outra pessoa escreveu
				req = ronda.api.get( { action: 'query', titles: e.title, prop: 'revisions', rvprop: 'user', rvlimit: 'max' } ).then( function ( d ) {
					var revs = ( ( ( d.query || {} ).pages || [] )[ 0 ] || {} ).revisions || [];

					if ( d[ 'continue' ] || !revs.length || revs.some( function ( r ) {
						return r.user !== ronda.me;
					} ) ) {
						return $.Deferred().reject( 'ronda-outros-editaram' ).promise();
					}
					return ronda.post( { action: 'delete', title: e.title, reason: ronda.msg( 'core-desfazer-motivo-criacao' ) } );
				} );
			} else {
				req = ronda.post( { action: 'edit', title: e.title, undo: e.newrevid, undoafter: e.oldrevid,
					nocreate: true, summary: ronda.msg( 'core-desfazer-resumo' ) } );
			}
			return req.then( function () {
				done++;
			}, function ( code ) {
				( code === 'ronda-outros-editaram' ? others : failed ).push( e.title );
				return $.Deferred().resolve().promise();
			} );
		} ).always( function () {
			var cur = ronda.ctx && ronda.ctx.page,
				$m = $( '<div></div>' ).append( $( '<p></p>' ).text( ronda.msg( 'core-desfeitas', done ) ) );

			undoPaused = false;
			if ( failed.length ) {
				$m.append( $( '<p></p>' ).text( ronda.msg( 'core-desfazer-falhou', failed.join( ', ' ) ) ) );
			}
			if ( manual.length ) {
				$m.append( $( '<p></p>' ).text( ronda.msg( 'core-desfazer-criadas', manual.join( ', ' ) ) ) );
			}
			if ( others.length ) {
				$m.append( $( '<p></p>' ).text( ronda.msg( 'core-desfazer-outros-editaram', others.join( ', ' ) ) ) );
			}
			mw.notify( $m, { title: ronda.msg( 'core-nome' ), type: failed.length || manual.length || others.length ? 'warn' : 'success',
				autoHide: !( failed.length || manual.length || others.length ), tag: 'ronda-undo' } );
			if ( done && cur && g.edits.some( function ( e ) {
				return e.title === cur;
			} ) ) {
				setTimeout( function () {
					location.reload();
				}, 1200 );
			}
		} );
	}
};

/**
 * Toda edição bem-sucedida pela API entra no grupo de Desfazer. Edições e reversões
 * gravadas também disparam o hook ronda.saved, para outras ferramentas (o Atalaia
 * conta na sessão dele o que foi feito pelos botões do Ronda):
 *   { action: 'edit' | 'rollback', title, newrevid, oldrevid, summary, undo, user, created, undoing }
 */
( function () {
	var post = api.postWithToken;

	function saved( params, res, undoing ) {
		var e = res && res.edit,
			r = res && res.rollback,
			d = null;

		if ( params.action === 'edit' && e && e.result === 'Success' && e.nochange === undefined ) {
			d = {
				action: 'edit',
				title: e.title || params.title,
				newrevid: e.newrevid || null,
				oldrevid: e.oldrevid || null,
				undo: params.undo || null,
				created: e[ 'new' ] === true || e[ 'new' ] === ''
			};
		} else if ( params.action === 'rollback' && r ) {
			d = {
				action: 'rollback',
				title: r.title || params.title,
				newrevid: r.revid || null,
				oldrevid: r.last_revid || null,
				undo: null,
				created: false
			};
		}
		if ( d ) {
			mw.hook( 'ronda.saved' ).fire( $.extend( d, {
				summary: params.summary || '',
				user: params.user || null,
				undoing: undoing
			} ) );
		}
	}

	api.postWithToken = function ( type, params ) {
		var req = post.apply( this, arguments ),
			undoing = undoPaused;

		if ( params && ( params.action === 'edit' || params.action === 'rollback' ) ) {
			req.then( function ( res ) {
				saved( params, res, undoing ); // undoing: o estado de quando o pedido saiu
			} );
		}
		if ( !undoPaused && params && params.action === 'edit' ) {
			req.then( function ( res ) {
				var e = res && res.edit;

				if ( e && e.result === 'Success' && e.newrevid && !e.nochange ) {
					undoRecord( {
						title: e.title || params.title,
						oldrevid: e.oldrevid || 0,
						newrevid: e.newrevid,
						created: e[ 'new' ] === true || e[ 'new' ] === ''
					} );
				}
			} );
		}
		return req;
	};
}() );

/* ------------------------------------------------------------------ *
 * Histórico de ações: as últimas 50 ações gravadas pelo Ronda neste navegador
 * (edições, reversões, eliminações, bloqueios, proteções, moções, patrulhas),
 * com ligações. Fica no meta-painel e na paleta de comandos. Nada no modo de simulação.
 * ------------------------------------------------------------------ */

ronda.history = ( function () {
	// Por conta, para um navegador compartilhado; não expira (só com "Limpar o histórico")
	var OLD_KEY = 'ronda-historico',
		KEY = OLD_KEY + ':' + ( ronda.me || '' ),
		MAX_ITEMS = 50,
		ACTIONS = [ 'edit', 'rollback', 'delete', 'undelete', 'protect', 'block', 'unblock', 'move', 'patrol' ];

	// Até a 0.21.1, uma lista só para o navegador: passa para a conta que a encontrar primeiro
	( function () {
		var old = mw.storage.get( OLD_KEY );

		if ( old ) {
			if ( !mw.storage.get( KEY ) ) {
				mw.storage.set( KEY, old );
			}
			mw.storage.remove( OLD_KEY );
		}
	}() );

	function list() {
		try {
			return JSON.parse( mw.storage.get( KEY ) || '[]' ) || [];
		} catch ( e ) {
			return [];
		}
	}

	function add( entry ) {
		mw.storage.set( KEY, JSON.stringify( [ entry ].concat( list() ).slice( 0, MAX_ITEMS ) ) );
	}

	/** Entrada do histórico a partir do pedido e da resposta da API, ou null */
	function fromResponse( params, res ) {
		var a = params.action,
			r = res && res[ a ],
			title = ( r && ( r.title || r.from ) ) || params.title || params.from || '';

		if ( !r || r.result === 'Failure' || ( a === 'edit' && ( r.result !== 'Success' || r.nochange !== undefined ) ) ) {
			return null;
		}
		return {
			t: new Date().toISOString(),
			a: a,
			title: a === 'block' || a === 'unblock' ? '' : title,
			user: a === 'block' || a === 'unblock' ? ( r.user || params.user || '' ) : ( a === 'rollback' ? params.user || '' : '' ),
			to: a === 'move' ? ( r.to || params.to || '' ) : '',
			rev: r.newrevid || r.revid || 0,
			summary: String( params.summary || params.reason || '' ).slice( 0, 160 )
		};
	}

	function label( a ) {
		return {
			edit: ronda.msg( 'core-hist-edicao' ), rollback: ronda.msg( 'core-hist-reversao' ), 'delete': ronda.msg( 'core-hist-eliminacao' ),
			undelete: ronda.msg( 'core-hist-restauro' ), protect: ronda.msg( 'core-hist-protecao' ), block: ronda.msg( 'core-hist-bloqueio' ),
			unblock: ronda.msg( 'core-hist-desbloqueio' ), move: ronda.msg( 'core-hist-mocao' ), patrol: ronda.msg( 'core-hist-patrulha' )
		}[ a ] || a;
	}

	function open() {
		var items = list(),
			$ul = $( '<ul class="ronda-hist"></ul>' ),
			$dlg;

		if ( !items.length ) {
			$ul.append( $( '<li class="ronda-feed-muted"></li>' ).text( ronda.msg( 'core-hist-vazio' ) ) );
		}
		items.forEach( function ( e ) {
			var target = e.user ? $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Contributions/' + e.user ) ).text( e.user )
				: $( '<a></a>' ).attr( 'href', mw.util.getUrl( e.title ) ).text( e.title );

			$ul.append( $( '<li></li>' ).append(
				$( '<span class="ronda-feed-muted"></span>' ).text( new Date( e.t ).toLocaleString( 'pt-BR', { dateStyle: 'short', timeStyle: 'short' } ) + ' · ' ),
				$( '<b></b>' ).text( label( e.a ) ), ' ', target,
				e.to ? [ ' → ', $( '<a></a>' ).attr( 'href', mw.util.getUrl( e.to ) ).text( e.to ) ] : null,
				e.rev ? [ ' · ', $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Diff/' + e.rev ) ).text( 'diff' ) ] : null,
				e.summary ? $( '<span class="ronda-feed-comment"></span>' ).text( ' — ' + e.summary.replace( /\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, '$1' ) ) : null
			) );
		} );

		$dlg = ronda.ui.dialog( {
			title: ronda.msg( 'core-hist-titulo' ),
			width: 640,
			content: [ $( '<p class="ronda-feed-muted"></p>' ).text( ronda.msg( 'core-hist-ajuda' ) ), $ul ],
			buttons: [ { text: ronda.msg( 'core-hist-limpar' ), click: function () {
				mw.storage.remove( KEY );
				ronda.ui.close( $dlg );
			} }, { text: ronda.msg( 'core-fechar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
		} );
	}

	// Registra as ações bem-sucedidas (fora da simulação)
	( function () {
		var post = api.postWithToken;

		api.postWithToken = function ( type, params ) {
			var req = post.apply( this, arguments );

			if ( params && ACTIONS.indexOf( params.action ) !== -1 && !ronda.config.dryRun ) {
				req.then( function ( res ) {
					var e = fromResponse( params, res );

					if ( e ) {
						add( e );
					}
				} );
			}
			return req;
		};
	}() );

	return { list: list, open: open, fromResponse: fromResponse };
}() );

/** Modo móvel (Minerva / MobileFrontend) */
ronda.isMobile = function () {
	return mw.config.get( 'skin' ) === 'minerva' || document.body.classList.contains( 'mw-mf' );
};

/**
 * Especial:MobileDiff/<revid> (diff do modo móvel): completa o contexto com a
 * página, a versão anterior e o autor, para que Reverter e Avisar funcionem.
 */
function resolveMobileDiff( ctx ) {
	var m = /^MobileDiff\/(?:(\d+)\.\.\.)?(\d+)/.exec( mw.config.get( 'wgTitle' ) || '' );

	if ( ctx.special !== 'MobileDiff' || !m ) {
		return $.Deferred().resolve( ctx ).promise();
	}

	return api.get( {
		action: 'query',
		revids: m[ 2 ],
		prop: 'revisions|info',
		rvprop: 'ids|user'
	} ).then( function ( data ) {
		var p = ( data.query.pages || [] )[ 0 ] || {},
			rev = ( p.revisions || [] )[ 0 ] || {};

		return $.extend( ctx, {
			type: 'diff',
			ns: p.ns,
			page: p.title,
			title: ( p.title || '' ).replace( /^[^:]+:/, p.ns ? '' : '$&' ),
			exists: !p.missing,
			newId: rev.revid,
			oldId: m[ 1 ] ? Number( m[ 1 ] ) : rev.parentid,
			targetUser: rev.user || null
		} );
	}, function () {
		return ctx;
	} );
}

/** Torna um elemento clicável por teclado também (Enter e Espaço) */
function pressable( $el, fn ) {
	return $el.attr( { role: 'button', tabindex: 0 } ).on( 'click', fn ).on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' || e.key === ' ' ) {
			e.preventDefault();
			fn( e );
		}
	} );
}

/**
 * Controles da barra. O nome "Ronda" abre o meta-painel (versão, novidades, opções
 * rápidas, preferências, documentação, informar erro). No menu de ações fica só o
 * link para mostrar/ocultar a barra; sem barra nesta página, as preferências ficam lá.
 * No celular (sem menu de ações), a barra recolhida se expande pelo próprio nome.
 */
function addControls( $bar ) {
	var collapsed = mw.storage.get( 'ronda-hidden' ) === '1',
		toggleLink = $bar && mw.util.addPortletLink( 'p-cactions', '#', ronda.msg( 'core-nome' ), 'ca-ronda-toggle', ronda.msg( 'core-exibir-ocultar-a-barra-do-ronda' ) ),
		prefsLink = !$bar && mw.util.addPortletLink( 'p-cactions', '#', ronda.msg( 'core-preferencias-do-ronda' ), 'ca-ronda-prefs', ronda.msg( 'core-configurar-o-ronda' ) ),
		inBar = !toggleLink;

	function setCollapsed( value ) {
		collapsed = value;
		mw.storage.set( 'ronda-hidden', value ? '1' : '0' );
		if ( inBar ) {
			$bar.toggleClass( 'ronda-collapsed', value );
		} else {
			$bar.toggle( !value );
		}
	}

	if ( prefsLink ) {
		$( prefsLink ).on( 'click', function ( e ) {
			e.preventDefault();
			ronda.openPreferences();
		} );
	}
	if ( !$bar ) {
		return;
	}

	ronda.toggleBar = function () {
		setCollapsed( !collapsed );
	};
	ronda.barInMenu = !inBar;

	if ( toggleLink ) {
		$bar.toggle( !collapsed );
		$( toggleLink ).on( 'click', function ( e ) {
			e.preventDefault();
			setCollapsed( !collapsed );
		} );
	} else {
		$bar.toggleClass( 'ronda-collapsed', collapsed );
	}

	pressable( $bar.find( '.ronda-brand' ).addClass( 'ronda-brand-toggle' )
		.attr( 'title', ronda.msg( 'core-meta-dica', ronda.version ) )
		.append( $( '<span class="ronda-brand-caret" aria-hidden="true"></span>' ).text( ' ▾' ) ), function () {
		// Recolhida (celular): o nome expande a barra
		if ( inBar && collapsed ) {
			setCollapsed( false );
			return;
		}
		ronda.openMeta();
	} );
}

/* ------------------------------------------------------------------ *
 * Meta-painel: versão, novidades, opções rápidas e links do Ronda
 * ------------------------------------------------------------------ */

ronda.NEWS_OPTION = 'userjs-ronda-novidades';  // última versão cujas novidades foram vistas
ronda.STRIPS_OPTION = 'userjs-ronda-faixas';   // 'off' = nunca mais abrir faixas sozinho
ronda.CHANNEL_OPTION = 'userjs-ronda-canal';   // 'beta' = o gadget carrega o canal de testes (Ronda.js)

/** Versão de teste (com sufixo de pré-lançamento, ex.: 1.1.0-beta.3)? */
ronda.isTestVersion = function () {
	return String( ronda.version ).indexOf( '-' ) !== -1;
};

/**
 * Aviso de versão de teste (meta-painel), com o caminho de volta para a estável:
 * pelo gadget, desmarcar a opção nas preferências do Ronda; pelo script de usuário,
 * ativar o gadget e tirar o Ronda da common.js. null numa versão fechada.
 */
ronda.testVersionNotice = function () {
	var $text = $( '<span></span>' );

	if ( !ronda.isTestVersion() ) {
		return null;
	}
	if ( window.rondaGadgetBeta ) {
		$text.append( document.createTextNode( ronda.msg( 'core-teste-aviso-gadget' ) + ' ' ),
			$( '<a href="#" role="button"></a>' ).text( ronda.msg( 'core-teste-abrir-preferencias' ) ).on( 'click', function ( e ) {
				e.preventDefault();
				ronda.openPreferences();
			} ) );
	} else {
		$text.append( document.createTextNode( ronda.msg( 'core-teste-aviso-script' ) + ' ' ),
			$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Especial:Preferências' ) + '#mw-input-wpgadget-Ronda' ).text( ronda.msg( 'core-teste-ativar-gadget' ) ),
			document.createTextNode( ' · ' ),
			$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Especial:Minha página/common.js', { action: 'edit' } ) ).text( ronda.msg( 'core-teste-editar-common' ) ) );
	}
	return ronda.ui.message( 'highlight', $text ).addClass( 'ronda-teste-aviso' );
};
ronda.REPORT_PAGE = 'Wikipédia Discussão:Scripts/Ronda';
ronda.CHANGELOG_PAGE = 'Wikipédia:Scripts/Ronda/Changelog';
ronda.REPO_URL = 'https://github.com/LittSun/Ronda';

/*
 * Novidades, em frases curtas, cada uma com a versão em que entrou: [ versão, texto ].
 * O meta-painel as mostra por versão; a faixa que se abre sozinha mostra só as das
 * versões que a pessoa ainda não viu. Acrescente as da versão nova no início.
 */
	ronda.news = [
		[ '1.1.0-beta.4', 'Versão de teste: selo "beta" no nome Ronda e, no meta-painel, como voltar à versão estável' ],
		[ '1.1.0-beta.3', 'Preferências › Geral: Usar a versão de teste (beta), para receber as novidades pelo próprio gadget antes de todos' ],
		[ '1.1.0-beta.2', 'Redirecionar: novo modo Criar redirecionamentos para esta página, com vários títulos de uma vez (um por linha); os que já existem ficam como estão' ],
		[ '1.1.0-beta.1', 'Manutenção: nova marcação Expandir por tradução (idioma e página de origem, até duas origens; data automática)' ],
		[ '1.0.5', 'Filas: os links das páginas não seguem mais redirecionamentos (redirect=no)' ],
		[ '1.0.4', 'Avisar: no lugar da opção "Incluir boas-vindas", o aviso Boas-vindas aparece sugerido e já marcado quando a discussão do usuário ainda não existe' ],
		[ '1.0.3', 'Remoção de user agent como parte dos dados de diagnóstico opcionais' ],
		[ '1.0.2', 'A documentação mudou para Wikipédia:Scripts/Ronda' ],
		[ '1.0.1', 'Gadget: a partida fica em MediaWiki:Gadget-Ronda.js' ],
		[ '1.0.0', 'Ronda 1.0: primeira versão estável, também como gadget (Preferências › Gadgets › Ronda)' ],
		[ '0.22.1', 'Mover: o domínio MediaWiki aparece para quem edita a interface' ],
		[ '0.22.0', 'Configuração inicial: tema, links de reversão, vigilância, filas e simulação numa janela só (meta-painel › Configuração inicial)' ],
		[ '0.21.3', 'Painel do usuário: contador de edições e páginas criadas (XTools) e direito ao voto' ],
		[ '0.21.2', 'Avisar, Lote e outros: se uma etapa falhar, o Ronda diz quantas e oferece "Tentar de novo", em vez de "Concluído"' ],
		[ '0.21.2', 'Lote: até 500 páginas criadas por um usuário ou digitadas, com aviso quando há mais' ],
		[ '0.21.2', 'Lote › Proteger mantém as outras proteções da página, como a de carregamento de ficheiros' ],
		[ '0.21.1', 'Reverter, desfazer e restaurar perguntam antes se houve edições depois do que está na tela' ],
		[ '0.21.1', 'Resposta perdida do servidor: o Ronda confere o histórico antes de repetir, para não duplicar avisos e pedidos' ],
		[ '0.21.1', 'Lote: a discussão principal de uma conta existente não é eliminada por nenhum caminho' ],
		[ '0.21.0', 'Tema Automático: o Ronda pega as cores da página, inclusive com CSS próprio ou gadget de modo escuro' ],
		[ '0.21.0', 'Temas Padrão claro e Padrão escuro: o tema padrão com o modo fixo, qualquer que seja o da wiki' ],
		[ '0.21.0', 'Outra folha de estilo: use qualquer página de CSS desta wiki ou de um site da Wikimedia como tema' ],
		[ '0.20.1', 'Mudanças recentes e páginas vigiadas agrupadas por página: os links rápidos ficam na linha da edição' ],
		[ '0.20.0', 'Avisar: as boas-vindas vão para o topo da discussão do usuário' ],
		[ '0.20.0', 'Eliminação e Manutenção: "Mandar mensagem de boas-vindas" a quem recebe o aviso e ainda não tem página de discussão' ],
		[ '0.20.0', 'Avisar na própria discussão do usuário: o botão final é "Recarregar a página"' ],
		[ '0.19.4', 'Diff trocado pela linha do tempo do histórico: os links rápidos acompanham o diff da tela' ],
		[ '0.19.3', 'Reverter e desfazer num diff longo (mais de 50 edições) voltam à versão da esquerda, em vez de desistir' ],
		[ '0.19.2', 'Religar: uma ligação cujo texto já é o título novo vira [[Novo]], sem repetir o texto ([[Novo|Novo]])' ],
		[ '0.19.1', 'Painel de informações: usuários com permissões avançadas agora poderão alterar os próprios estatutos' ],
		[ '0.19.0', 'Página já marcada para eliminação ou já eliminada: o aviso traz o botão Recarregar' ],
];

/**
 * Compara versões "a.b.c" ou "a.b.c-pre" (pré-lançamento, ex.: "1.1.0-beta.2"): negativo se a < b.
 * O pré-lançamento vem antes da versão fechada (1.1.0-beta.2 < 1.1.0); entre dois, compara parte
 * a parte, os números como números (beta.2 < beta.10).
 */
function compareVersions( a, b ) {
	function parts( v ) {
		var s = String( v || '0' ),
			i = s.indexOf( '-' );

		return {
			n: ( i < 0 ? s : s.slice( 0, i ) ).split( '.' ).map( function ( x ) {
				return parseInt( x, 10 ) || 0;
			} ),
			pre: i < 0 ? [] : s.slice( i + 1 ).split( '.' )
		};
	}
	var x = parts( a ), y = parts( b ), i, p, q;

	for ( i = 0; i < 3; i++ ) {
		if ( ( x.n[ i ] || 0 ) !== ( y.n[ i ] || 0 ) ) {
			return ( x.n[ i ] || 0 ) - ( y.n[ i ] || 0 );
		}
	}
	if ( !x.pre.length || !y.pre.length ) {
		return y.pre.length - x.pre.length;
	}
	for ( i = 0; i < Math.max( x.pre.length, y.pre.length ); i++ ) {
		p = x.pre[ i ];
		q = y.pre[ i ];
		if ( p === undefined || q === undefined ) {
			return p === undefined ? -1 : 1;
		}
		if ( p !== q ) {
			if ( /^\d+$/.test( p ) && /^\d+$/.test( q ) ) {
				return Number( p ) - Number( q );
			}
			return p < q ? -1 : 1;
		}
	}
	return 0;
}

/**
 * Novidades agrupadas por versão, da mais nova para a mais antiga: [ { version, items } ].
 * Com `since`, só as das versões posteriores a ela (as que a pessoa ainda não viu).
 */
function newsGroups( since ) {
	var groups = [];

	ronda.news.forEach( function ( n ) {
		var v = Array.isArray( n ) ? n[ 0 ] : ronda.version,
			text = Array.isArray( n ) ? n[ 1 ] : n,
			g = groups.filter( function ( x ) {
				return x.version === v;
			} )[ 0 ];

		if ( since && compareVersions( v, since ) <= 0 ) {
			return;
		}
		if ( !g ) {
			g = { version: v, items: [] };
			groups.push( g );
		}
		g.items.push( text );
	} );
	return groups.sort( function ( a, b ) {
		return compareVersions( b.version, a.version );
	} );
}

/** Lista das novidades por versão; as de `fresh` (ainda não vistas) ficam destacadas */
function newsList( groups, unread ) {
	var $list = $( '<div class="ronda-news-list"></div>' );

	groups.forEach( function ( g ) {
		var isNew = unread && compareVersions( g.version, unread ) > 0;

		$list.append(
			$( '<div class="ronda-news-version"></div>' ).toggleClass( 'ronda-news-new', !!isNew ).append(
				$( '<a></a>' ).attr( 'href', mw.util.getUrl( ronda.CHANGELOG_PAGE ) + '#' + g.version ).text( g.version ),
				isNew ? $( '<span class="ronda-news-tag"></span>' ).text( ronda.msg( 'core-novidades-selo' ) ) : '' ),
			$( '<ul class="ronda-meta-news"></ul>' ).append( g.items.map( function ( t ) {
				return $( '<li></li>' ).text( t );
			} ) ) );
	} );
	return $list;
}

ronda.newsGroups = newsGroups;
ronda.compareVersions = compareVersions;

/**
 * Grava uma opção de usuário — o único caminho para todas as opções userjs-ronda-*.
 * Sempre de verdade, também na simulação (como as preferências); null volta ao padrão.
 */
function saveOption( name, value ) {
	if ( mw.user.options && mw.user.options.set ) {
		mw.user.options.set( name, value );
	}
	return new mw.Api().postWithToken( 'csrf', value === null
		? { action: 'options', optionname: name }
		: { action: 'options', optionname: name, optionvalue: value } );
}

/*
 * O que já foi visto (filas com "!", ocorrências dos filtros com alerta), na conta e não
 * no navegador: o que foi visto num dispositivo não volta com "!" em outro.
 * Opção userjs-ronda-vistos (JSON); ronda.seen.sync() relê o valor atual da conta.
 */
ronda.SEEN_OPTION = 'userjs-ronda-vistos';

ronda.seen = {
	all: function () {
		try {
			return JSON.parse( mw.user.options.get( ronda.SEEN_OPTION ) || '{}' ) || {};
		} catch ( e ) {
			return {};
		}
	},
	get: function ( key ) {
		return ronda.seen.all()[ key ];
	},
	/** Grava só o que mudou */
	set: function ( changes ) {
		var cur = ronda.seen.all(),
			next = $.extend( {}, cur, changes );

		if ( JSON.stringify( next ) === JSON.stringify( cur ) ) {
			return $.Deferred().resolve().promise();
		}
		return saveOption( ronda.SEEN_OPTION, JSON.stringify( next ) );
	},
	/** Atualiza a partir de uma resposta com meta=userinfo&uiprop=options */
	refresh: function ( d ) {
		var opts = d && d.query && d.query.userinfo && d.query.userinfo.options;

		if ( opts && opts[ ronda.SEEN_OPTION ] !== undefined ) {
			mw.user.options.set( ronda.SEEN_OPTION, opts[ ronda.SEEN_OPTION ] );
		}
	},
	/** Relê da conta (o que outro dispositivo marcou como visto) */
	sync: function () {
		return api.get( { action: 'query', meta: 'userinfo', uiprop: 'options' } ).then( function ( d ) {
			ronda.seen.refresh( d );
		}, function () {} );
	}
};

ronda.saveOption = saveOption;

/*
 * Registro pessoal das propostas de eliminação (ER, ESR, consenso) feitas pelo Ronda,
 * na conta (opção userjs-ronda-propostas, JSON): Filas › Minhas propostas mostra o desfecho.
 * Cada entrada: { t: título, k: 'er' | 'esr' | 'pe', r: regra ou motivo curto, d: data ISO }.
 */
ronda.PROPOSALS_OPTION = 'userjs-ronda-propostas';

ronda.proposals = {
	MAX: 100,
	DAYS: 180,
	all: function () {
		var v;

		try {
			v = JSON.parse( mw.user.options.get( ronda.PROPOSALS_OPTION ) || '[]' );
		} catch ( e ) {
			v = [];
		}
		return Array.isArray( v ) ? v : [];
	},
	/** Lista nova com a entrada no topo: sem repetir título e tipo, sem as antigas, no máximo MAX */
	add: function ( list, entry, now ) {
		var limit = now - ronda.proposals.DAYS * 864e5;

		return [ entry ].concat( ( list || [] ).filter( function ( e ) {
			return e && !( e.t === entry.t && e.k === entry.k ) && !( Date.parse( e.d ) < limit );
		} ) ).slice( 0, ronda.proposals.MAX );
	},
	record: function ( title, kind, rule ) {
		var next = ronda.proposals.add( ronda.proposals.all(), {
			t: title, k: kind, r: String( rule || '' ).slice( 0, 80 ), d: new Date().toISOString()
		}, Date.now() );

		if ( ronda.config.dryRun ) {
			return $.Deferred().resolve().promise();
		}
		return saveOption( ronda.PROPOSALS_OPTION, JSON.stringify( next ) ).then( null, function () {
			return $.Deferred().resolve().promise();
		} );
	}
};

function stripsOff() {
	return mw.user.options.get( ronda.STRIPS_OPTION ) === 'off';
}

/** Link "Não mostrar mais": desliga todas as faixas que se abrem sozinhas */
function notAgain( after ) {
	return pressable( $( '<a href="#" class="ronda-not-again"></a>' ).text( ronda.msg( 'core-nao-mostrar-mais' ) )
		.attr( 'title', ronda.msg( 'core-nao-mostrar-mais-dica' ) ), function ( e ) {
		e.preventDefault();
		saveOption( ronda.STRIPS_OPTION, 'off' );
		saveOption( ronda.NEWS_OPTION, ronda.version );
		after();
	} );
}

/* Erros recentes (para o relato): exceções que passam pelo Ronda e falhas da API */
ronda.errors = [];

function noteError( text ) {
	ronda.errors.push( new Date().toISOString().slice( 11, 19 ) + ' ' + String( text ).slice( 0, 300 ) );
	if ( ronda.errors.length > 10 ) {
		ronda.errors.shift();
	}
}

window.addEventListener( 'error', function ( e ) {
	if ( /Ronda/i.test( ( e.filename || '' ) + ( ( e.error && e.error.stack ) || '' ) ) ) {
		noteError( e.message );
	}
} );

( function () {
	var fail = ronda.fail;

	ronda.fail = function ( code, data ) {
		noteError( 'API: ' + ( code || '?' ) + ( data && data.error && data.error.info ? ' — ' + data.error.info : '' ) );
		return fail.apply( this, arguments );
	};
}() );

/**
 * Grava uma ou mais preferências (caminho → valor) e recarrega a página.
 * Com opts.reload === false, só atualiza a configuração em uso, sem recarregar nem avisar.
 */
function savePrefs( changes, opts ) {
	var prefs = $.extend( true, { _v: ronda.PREFS_VERSION }, ronda.savedPrefs );

	Object.keys( changes ).forEach( function ( path ) {
		setPath( prefs, path, changes[ path ] );
	} );
	return saveOption( ronda.PREFS_OPTION, JSON.stringify( prefs ) ).then( function () {
		if ( opts && opts.reload === false ) {
			ronda.savedPrefs = prefs;
			Object.keys( changes ).forEach( function ( path ) {
				setPath( ronda.config, path, changes[ path ] );
			} );
			return;
		}
		// O tema muda na hora; as demais opções precisam recarregar a página
		if ( Object.keys( changes ).every( function ( k ) {
			return /^theme(Sheet|Base)?$/.test( k );
		} ) ) {
			ronda.savedPrefs = prefs;
			Object.keys( changes ).forEach( function ( k ) {
				ronda.config[ k ] = changes[ k ];
			} );
			ronda.applyTheme( ronda.config.theme );
			mw.notify( ronda.msg( 'core-tema-aplicado' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
			return;
		}
		mw.notify( ronda.msg( 'core-preferencias-salvas-a-pagina-sera-recarregada' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
		location.reload();
	}, ronda.fail );
}

/** Informações técnicas para o relato de erro */
function environment() {
	var ctx = ronda.ctx || {};

	return [
		[ 'Versão', ronda.version ],
		[ 'Página', mw.config.get( 'wgPageName' ) + ( mw.config.get( 'wgAction' ) !== 'view' ? ' (' + mw.config.get( 'wgAction' ) + ')' : '' ) ],
		[ 'Contexto', ctx.type || '?' ],
		[ 'Tema', mw.config.get( 'skin' ) || '?' ],
		[ 'Simulação', ronda.config.dryRun ? 'sim' : 'não' ],
		[ 'Erros recentes', ronda.errors.length ? ronda.errors.join( ' / ' ) : 'nenhum' ]
	].concat( loadState().map( function ( row ) {
		return [ row[ 0 ], row[ 1 ] ];
	} ) );
}

/* ---------------- Diagnóstico ---------------- */

/**
 * Estado do carregamento, sem consultas: [ rótulo, valor, ok? ].
 * Usa o que o carregador registrou (window.rondaLoader); por outro caminho (gadget,
 * pacote do console), só os módulos registrados.
 */
function loadState() {
	var L = window.rondaLoader,
		failed = L && L.failed ? Object.keys( L.failed ) : [],
		rows = [];

	rows.push( [ ronda.msg( 'core-diag-carregamento' ), L && window.rondaGadgetBeta ? ronda.msg( 'core-diag-pelo-gadget-beta' )
		: L ? ronda.msg( 'core-diag-pelo-carregador' )
		: ronda.source === 'gadget' ? ronda.msg( 'core-diag-pelo-gadget' ) : ronda.msg( 'core-diag-outro-caminho' ), true ] );
	if ( ronda.gadgetFailed && Object.keys( ronda.gadgetFailed ).length ) {
		rows.push( [ ronda.msg( 'core-diag-falhas' ), Object.keys( ronda.gadgetFailed ).map( function ( g ) {
			return g + ': ' + ronda.gadgetFailed[ g ];
		} ).join( ' / ' ), false ] );
	}
	if ( L && L.loaded ) {
		rows.push( [ ronda.msg( 'core-diag-arquivos' ), L.loaded.length + '/' + L.files.filter( function ( f ) {
			return /\.js$/.test( f );
		} ).length + ( L.loaded.length ? ' (' + L.loaded.join( ', ' ) + ')' : '' ), !failed.length ] );
	}
	if ( failed.length ) {
		rows.push( [ ronda.msg( 'core-diag-falhas' ), failed.map( function ( f ) {
			return f + ': ' + L.failed[ f ];
		} ).join( ' / ' ), false ] );
	}
	if ( L && L.mixed && L.mixed.length ) {
		rows.push( [ ronda.msg( 'core-diag-versoes-misturadas' ), L.mixed.join( ', ' ), false ] );
	}
	rows.push( [ ronda.msg( 'core-diag-modulos' ), ronda.msg( 'core-diag-modulos-valor', ronda.modules.length, ronda.modules.filter( function ( m ) {
		return !!ronda.ctx && ronda.moduleAvailable( m, ronda.ctx );
	} ).length ), ronda.modules.length > 0 ] );
	if ( ronda.addons && ronda.addons.list().length ) {
		rows.push( [ ronda.msg( 'core-diag-complementos' ), ronda.addons.list().map( function ( m ) {
			return m.label + ( m.source ? ' (' + m.source + ')' : '' );
		} ).join( ', ' ), true ] );
	}
	return rows;
}

/**
 * Versão publicada na wiki: pelo resumo da última edição de Ronda-core.js
 * ("Atualização do Ronda X.Y.Z", o padrão da publicação automática).
 * Resolve com { version, timestamp } (version null se o resumo não a trouxer).
 */
ronda.publishedVersion = function () {
	var base = ronda.source === 'gadget' ? ronda.GADGET_BASE : ( window.rondaLoader && window.rondaLoader.base ) || DEFAULT_FILES.base;

	// A versão vem do próprio código publicado (version: 'x.y.z'), não do resumo: no gadget,
	// publicado à mão, o resumo pode não trazê-la. O resumo fica como alternativa.
	return ronda.api.get( { action: 'query', titles: base + 'Ronda-core.js', prop: 'revisions',
		rvprop: 'timestamp|comment|content', rvslots: 'main', rvlimit: 1 } )
		.then( function ( data ) {
			var rev = ( ( data.query.pages[ 0 ] || {} ).revisions || [] )[ 0 ] || {},
				code = ( ( rev.slots || {} ).main || {} ).content || rev.content || '',
				m = /\bversion\s*:\s*'(\d+\.\d+\.\d+[^']*)'/.exec( code ) || /(\d+\.\d+\.\d+)/.exec( rev.comment || '' );

			return { version: m ? m[ 1 ] : null, timestamp: rev.timestamp || null };
		} );
};

/** Diagnóstico completo: carregamento, erros e se a versão em uso é a publicada */
ronda.openDiagnostics = function () {
	var $list = $( '<ul class="ronda-diag"></ul>' ),
		$pub = $( '<li></li>' ).text( ronda.msg( 'core-diag-verificando' ) ),
		$dlg, rows;

	function line( label, value, ok ) {
		return $( '<li></li>' ).addClass( ok === false ? 'ronda-diag-erro' : ok === true ? 'ronda-diag-ok' : '' ).append(
			$( '<b></b>' ).text( label + ': ' ), document.createTextNode( value ) );
	}

	rows = [ [ ronda.msg( 'core-meta-versao' ), ronda.version, null ] ].concat( loadState(),
		[ [ ronda.msg( 'core-diag-erros' ), ronda.errors.length ? ronda.errors.join( ' / ' ) : ronda.msg( 'core-diag-nenhum' ), !ronda.errors.length ],
			[ ronda.msg( 'core-diag-simulacao' ), ronda.config.dryRun ? ronda.msg( 'core-diag-sim' ) : ronda.msg( 'core-diag-nao' ), null ] ] );
	rows.forEach( function ( r ) {
		$list.append( line( r[ 0 ], r[ 1 ], r[ 2 ] ) );
	} );
	$list.append( $pub );

	ronda.publishedVersion().then( function ( p ) {
		var behind = p.version && compareVersions( p.version, ronda.version ) > 0;

		$pub.replaceWith( line( ronda.msg( 'core-diag-publicada' ),
			( p.version || '?' ) + ( p.timestamp ? ' (' + ronda.util.formatDate( p.timestamp ) + ')' : '' ) +
			( behind ? ' — ' + ronda.msg( 'core-diag-desatualizado' ) : p.version ? ' — ' + ronda.msg( 'core-diag-em-dia' ) : '' ),
			p.version ? !behind : null ) );
		if ( behind && $dlg && ronda.canRefresh() ) {
			$dlg.parent().find( '.ronda-diag-atualizar' ).show();
		}
	}, function () {
		$pub.replaceWith( line( ronda.msg( 'core-diag-publicada' ), ronda.msg( 'core-diag-nao-consultada' ), null ) );
	} );

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'core-diag-titulo' ),
		width: 560,
		content: $list,
		buttons: [
			{ text: ronda.msg( 'core-atualizar' ), 'class': 'ronda-diag-atualizar', click: ronda.refresh },
			{ text: ronda.msg( 'core-meta-informar-erro' ), click: function () {
				ronda.ui.close( $dlg );
				ronda.openReport();
			} },
			{ text: ronda.msg( 'core-fechar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
	$dlg.parent().find( '.ronda-diag-atualizar' ).hide();
	return $dlg;
};

/* ---------------- Atualizar o Ronda ---------------- */

/*
 * Baixa de novo, sem o cache do navegador, cada arquivo que o carregador pede (os
 * mesmos endereços) e recarrega a página. Depois de recarregar, avisa se a versão mudou.
 * O que estiver nos servidores de cache da Wikimedia não muda por aqui.
 */
/** Prefixo das páginas do gadget: MediaWiki:Gadget-Ronda-core.js etc. */
ronda.GADGET_BASE = 'MediaWiki:Gadget-';

/** "Atualizar o Ronda" só faz sentido pelo carregador: no gadget, o ResourceLoader cuida da versão */
ronda.canRefresh = function () {
	return ronda.source !== 'gadget';
};

var REFRESH_KEY = 'ronda-atualizar-de',
	DEFAULT_FILES = { base: 'Usuário:Little Sunshine/Scripts/',
		files: [ 'Ronda-mensagens.js', 'Ronda-core.js', 'Ronda-catalogo.js', 'Ronda-patrulha.js', 'Ronda-paginas.js', 'Ronda-admin.js', 'Ronda.css' ] };

ronda.refreshUrls = function () {
	var src = window.rondaLoader && window.rondaLoader.files ? window.rondaLoader : DEFAULT_FILES;

	return src.files.map( function ( f ) {
		return mw.config.get( 'wgScript' ) + '?' + $.param( {
			title: src.base + f,
			action: 'raw',
			ctype: /\.css$/.test( f ) ? 'text/css' : 'text/javascript'
		} );
	} );
};

ronda.refresh = function () {
	var reqs;

	mw.notify( ronda.msg( 'core-atualizar-baixando' ), { title: ronda.msg( 'core-nome' ), tag: 'ronda-atualizar' } );
	reqs = ronda.refreshUrls().map( function ( u ) {
		return window.fetch
			? $.when( window.fetch( u, { cache: 'reload', credentials: 'same-origin' } ) )
			: $.ajax( { url: u, dataType: 'text', cache: true, headers: { 'Cache-Control': 'no-cache' } } );
	} );
	return $.when.apply( $, reqs ).then( function () {
		try {
			window.sessionStorage.setItem( REFRESH_KEY, ronda.version );
		} catch ( e ) {}
		location.reload();
	}, function () {
		mw.notify( ronda.msg( 'core-atualizar-falhou' ), { type: 'error', title: ronda.msg( 'core-nome' ), tag: 'ronda-atualizar' } );
	} );
};

/** Depois de "Atualizar o Ronda": diz se a versão mudou */
function refreshResult() {
	var from = null;

	try {
		from = window.sessionStorage.getItem( REFRESH_KEY );
		window.sessionStorage.removeItem( REFRESH_KEY );
	} catch ( e ) {}
	if ( from ) {
		mw.notify( from === ronda.version
			? ronda.msg( 'core-atualizar-igual', ronda.version )
			: ronda.msg( 'core-atualizar-feito', from, ronda.version ),
		{ type: from === ronda.version ? 'info' : 'success', title: ronda.msg( 'core-nome' ), autoHideSeconds: 'long' } );
	}
}

/** Diálogo "Informar erro": abre uma seção nova na página de relatos */
ronda.openReport = function () {
	var $title = ronda.ui.text( '', ronda.msg( 'core-relato-titulo-exemplo' ) ),
		$text = ronda.ui.textarea( '', ronda.msg( 'core-relato-texto-exemplo' ) ).attr( 'rows', 6 ),
		cbEnv = ronda.ui.checkbox( ronda.msg( 'core-relato-incluir-ambiente' ), true ),
		env = environment(),
		$env = $( '<ul class="ronda-report-env"></ul>' ).append( env.map( envLine ) ),
		draft = ronda.ui.draft( 'relato', { assunto: $title, texto: $text } ),
		$dlg;

	function envLine( e ) {
		return $( '<li></li>' ).append( $( '<b></b>' ).text( e[ 0 ] + ': ' ), document.createTextNode( e[ 1 ] ) );
	}

	// A versão publicada chega depois; entra no relato se chegar antes do envio
	ronda.publishedVersion().then( function ( p ) {
		var row = [ ronda.msg( 'core-diag-publicada' ), ( p.version || '?' ) + ( p.timestamp ? ' (' + p.timestamp + ')' : '' ) ];

		env.push( row );
		$env.append( envLine( row ) );
	} );

	cbEnv.$input.on( 'change', function () {
		$env.toggle( cbEnv.isChecked() );
	} );

	function send() {
		var title = $title.val().trim(),
			text = $text.val().trim(),
			ok = ronda.ui.require( $title, !!title );

		ok = ronda.ui.require( $text, !!text ) && ok;
		if ( !ok ) {
			return;
		}
		ronda.ui.setBusy( $dlg, true );
		ronda.post( {
			action: 'edit',
			title: ronda.REPORT_PAGE,
			section: 'new',
			sectiontitle: title,
			// Os dados técnicos fazem parte da mensagem: a assinatura vem depois deles
			text: text + ( cbEnv.isChecked() ? '\n\n' + env.map( function ( e ) {
				return '* ' + e[ 0 ] + ': <nowiki>' + String( e[ 1 ] ).replace( /<\/?nowiki>/gi, '' ) + '</nowiki>';
			} ).join( '\n' ) + '\n\n~~' + '~~' : ' ~~' + '~~' ),
			summary: ronda.msg( 'core-relato-resumo', title )
		} ).then( function () {
			draft.clear();
			ronda.ui.close( $dlg );
			mw.notify( $( '<span></span>' ).append( document.createTextNode( ronda.msg( 'core-relato-enviado' ) ),
				$( '<a></a>' ).attr( 'href', mw.util.getUrl( ronda.REPORT_PAGE ) ).text( ronda.REPORT_PAGE ) ),
			{ type: 'success', title: ronda.msg( 'core-nome' ) } );
		}, function ( code, data ) {
			ronda.ui.setBusy( $dlg, false );
			ronda.fail( code, data );
		} );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'core-relato-titulo' ),
		width: 600,
		content: $( '<div></div>' ).append(
			ronda.ui.message( 'highlight', $( '<span></span>' ).append(
				document.createTextNode( ronda.msg( 'core-relato-explicacao' ) ),
				$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( ronda.REPORT_PAGE ) ).text( ronda.REPORT_PAGE )
			) ),
			ronda.ui.row( ronda.msg( 'core-relato-assunto' ), $title ),
			ronda.ui.row( ronda.msg( 'core-relato-o-que-aconteceu' ), $text ),
			cbEnv.$element,
			$env
		),
		buttons: [ { text: ronda.msg( 'core-relato-enviar' ), 'class': 'ui-priority-primary ui-button-blue', click: send },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
	$title.trigger( 'focus' );
};

/** Faixa do meta-painel: versão, novidades, opções rápidas e links */
ronda.openMeta = function () {
	// O que ainda não tinha sido lido fica destacado nesta abertura
	var unread = mw.user.options.get( ronda.NEWS_READ_OPTION ) || null;

	markNewsRead();

	return ronda.ui.togglePanel( 'meta', function ( $panel ) {
		var L = ronda.ui.panelLayout(),
			$version = L.row( ronda.msg( 'core-meta-versao' ) ),
			$news = L.row( ronda.msg( 'core-meta-novidades' ) ),
			$quick = L.row( ronda.msg( 'core-meta-rapido' ) ),
			$links = L.group( ronda.msg( 'core-nome' ) ),
			LINK_KEYS = [ 'diff', 'history', 'contribs', 'recentchanges', 'watchlist' ],
			links = ronda.config.revert.links || {},
			quick = [
				[ 'dryRun', ronda.msg( 'core-modo-de-simulacao' ), !!ronda.config.dryRun ],
				[ 'prefetch', ronda.msg( 'core-meta-segundo-plano' ), prefetchMode() === 'always' ],
				[ 'revert.links', ronda.msg( 'core-meta-links-rapidos' ), LINK_KEYS.every( function ( k ) {
					return links[ k ] !== false;
				} ) ]
			];

		function item( text, fn, main ) {
			$links.append( $( '<div></div>' ).append( pressable( $( '<a href="#"></a>' ).text( text ).toggleClass( 'ronda-up-main', !!main ), function ( e ) {
				e.preventDefault();
				fn();
			} ) ) );
		}

		function page( href, text, ext ) {
			$links.append( $( '<div></div>' ).append( $( ext ? '<a target="_blank" rel="noopener"></a>' : '<a></a>' ).attr( 'href', href ).text( text ) ) );
		}

		$version.append( $( '<b></b>' ).text( ronda.version ), document.createTextNode( ' · ' ),
			$( '<a></a>' ).attr( 'href', mw.util.getUrl( ronda.CHANGELOG_PAGE ) + '#' + ronda.version ).text( ronda.msg( 'core-meta-novidades-desta-versao' ) ),
			ronda.testVersionNotice() );
		// Só a série atual (ex.: 0.15.x); as anteriores ficam no changelog
		( function () {
			var all = newsGroups(),
				series = String( ronda.version ).split( '.' ).slice( 0, 2 ).join( '.' ),
				cur = all.filter( function ( g ) {
					return String( g.version ).split( '.' ).slice( 0, 2 ).join( '.' ) === series;
				} );

			$news.append( newsList( cur, unread && unread !== ronda.version ? unread : null ) );
			if ( cur.length < all.length ) {
				$news.append( $( '<div class="ronda-news-older"></div>' ).append(
					$( '<a></a>' ).attr( 'href', mw.util.getUrl( ronda.CHANGELOG_PAGE ) ).text( ronda.msg( 'core-novidades-anteriores' ) ) ) );
			}
		}() );

		quick.forEach( function ( q ) {
			var cb = ronda.ui.checkbox( q[ 1 ], q[ 2 ] );

			cb.$element.addClass( 'ronda-meta-quick' );
			cb.$input.on( 'change', function () {
				var changes = {},
					on = cb.isChecked();

				if ( q[ 0 ] === 'revert.links' ) {
					LINK_KEYS.forEach( function ( k ) {
						changes[ 'revert.links.' + k ] = on;
					} );
				} else if ( q[ 0 ] === 'prefetch' ) {
					changes.prefetch = on ? 'always' : 'hover';
				} else {
					changes[ q[ 0 ] ] = on;
				}
				// Valem na hora, sem recarregar a página
				$quick.find( 'input' ).prop( 'disabled', true );
				ronda.applyQuick( changes ).always( function () {
					$quick.find( 'input' ).prop( 'disabled', false );
				} );
			} );
			$quick.append( cb.$element );
		} );
		// Tema: troca na hora, sem recarregar
		( function () {
			var $sel = $( '<select class="ronda-meta-theme"></select>' );

			function fill() {
				$sel.empty();
				ronda.themes().forEach( function ( t ) {
					// A folha própria se escolhe nas Preferências (precisa do campo)
					if ( t[ 0 ] !== 'personalizado' || ronda.config.theme === 'personalizado' ) {
						$( '<option></option>' ).val( t[ 0 ] ).text( t[ 1 ] ).appendTo( $sel );
					}
				} );
				$sel.val( ronda.config.theme || '' );
			}
			fill();
			ronda.loadThemeList().then( fill );
			$sel.on( 'change', function () {
				var id = $sel.val(),
					listed = ronda.themeList.filter( function ( x ) {
						return x[ 0 ] === id;
					} )[ 0 ],
					sheet = id === 'personalizado' ? ronda.config.themeSheet : listed ? listed[ 2 ] : '';

				ronda.applyTheme( id, sheet );
				savePrefs( { theme: id, themeSheet: sheet } );
			} );
			$quick.append( $( '<label class="ronda-meta-quick"></label>' ).append(
				document.createTextNode( ronda.msg( 'core-meta-tema' ) + ' ' ), $sel ) );
		}() );

		// Quem desligou as faixas de novidades pode religar aqui, sem recarregar
		( function () {
			var cb = ronda.ui.checkbox( ronda.msg( 'core-faixas-mostrar' ), !stripsOff() );

			cb.$element.addClass( 'ronda-meta-quick' );
			cb.$input.on( 'change', function () {
				saveOption( ronda.STRIPS_OPTION, cb.isChecked() ? '' : 'off' ).then( function () {
					mw.notify( ronda.msg( cb.isChecked() ? 'core-faixas-ligadas' : 'core-faixas-desligadas' ), { title: ronda.msg( 'core-nome' ), type: 'success' } );
				}, ronda.fail );
			} );
			$quick.append( cb.$element );
		}() );

		item( ronda.msg( 'core-meta-preferencias' ), ronda.openPreferences, true );
		// Pendente (quem já usava o Ronda e ainda não fez): em destaque, com "novo"
		item( ronda.msg( 'core-config-titulo' ) + ( setupPending() ? ' · ' + ronda.msg( 'core-novidades-selo' ) : '' ), function () {
			ronda.setup.open();
		}, setupPending() );
		item( ronda.msg( 'core-paleta-meta', ronda.palette.keyLabel() ), ronda.palette.open );
		item( ronda.msg( 'core-hist-titulo' ), ronda.history.open );
		page( mw.util.getUrl( ronda.DOC_PAGE ), ronda.msg( 'core-meta-documentacao' ) );
		page( mw.util.getUrl( ronda.CHANGELOG_PAGE ), ronda.msg( 'core-meta-historico' ) );
		item( ronda.msg( 'core-meta-informar-erro' ), ronda.openReport, true );
		if ( ronda.canRefresh() ) {
			item( ronda.msg( 'core-atualizar' ), ronda.refresh );
		}
		item( ronda.msg( 'core-diag-titulo' ), ronda.openDiagnostics );
		page( ronda.REPO_URL, ronda.msg( 'core-meta-github' ), true );
		if ( ronda.toggleBar && !ronda.barInMenu ) {
			item( ronda.msg( 'core-recolher-a-barra' ), ronda.toggleBar );
		}

		$panel.addClass( 'ronda-meta' ).append( L.build() );
	} );
};

/*
 * Novidades depois de uma atualização:
 * - uma faixa só com as novidades se abre sozinha uma vez por versão (NEWS_OPTION);
 * - o selo "novo" fica no nome "Ronda" até a pessoa abrir o meta-painel ou o histórico
 *   (NEWS_READ_OPTION), mesmo que a faixa tenha sido fechada sem ler.
 * "Não mostrar mais" desliga as faixas; o selo continua avisando das versões novas.
 */
ronda.NEWS_READ_OPTION = 'userjs-ronda-novidades-lidas';

/** Quem ainda não conhece o Ronda vê primeiro as boas-vindas, não as novidades */
function knowsRonda() {
	return !!( mw.user.options.get( ronda.NEWS_OPTION ) || mw.user.options.get( ronda.NEWS_READ_OPTION ) ||
		mw.user.options.get( ronda.WELCOME_OPTION ) || mw.user.options.get( ronda.PREFS_OPTION ) );
}

function markNewsRead() {
	var $badge = $( '#ronda-toolbar .ronda-news-badge' );

	if ( $badge.length ) {
		$badge.remove();
		saveOption( ronda.NEWS_READ_OPTION, ronda.version );
	}
}

function showNews( $bar ) {
	var $strip, seen, groups;

	if ( !$bar || mw.user.isAnon() || !knowsRonda() ) {
		return;
	}
	if ( mw.user.options.get( ronda.NEWS_READ_OPTION ) !== ronda.version ) {
		$bar.find( '.ronda-brand-caret' ).before( $( '<span class="ronda-news-badge"></span>' )
			.text( ronda.msg( 'core-novidades-selo' ) ).attr( 'title', ronda.msg( 'core-novidades-selo-dica', ronda.version ) ) );
	}
	seen = mw.user.options.get( ronda.NEWS_OPTION );
	if ( stripsOff() || seen === ronda.version ||
		$bar.hasClass( 'ronda-collapsed' ) || $bar.css( 'display' ) === 'none' ) {
		return;
	}
	markSetupPending( seen );
	saveOption( ronda.NEWS_OPTION, ronda.version );
	// Só as versões que a pessoa ainda não viu (todas, se nunca viu nenhuma)
	groups = newsGroups( seen && compareVersions( seen, ronda.version ) < 0 ? seen : null );
	if ( !groups.length ) {
		return;
	}

	$strip = ronda.ui.togglePanel( 'news', function ( $panel ) {
		$panel.addClass( 'ronda-news ui-state-highlight ui-corner-all' ).append(
			$( '<b></b>' ).text( groups.length > 1
				? ronda.msg( 'core-novidades-desde', groups[ groups.length - 1 ].version, ronda.version )
				: ronda.msg( 'core-novidades-da-versao', ronda.version ) ),
			newsList( groups ),
			setupOffer(),
			$( '<div class="ronda-news-actions"></div>' ).append(
				$( '<a></a>' ).attr( 'href', mw.util.getUrl( ronda.CHANGELOG_PAGE ) + '#' + ronda.version )
					.text( ronda.msg( 'core-novidades-historico' ) )
					.on( 'click', markNewsRead ),
				document.createTextNode( ' · ' ),
				pressable( $( '<a href="#"></a>' ).text( ronda.msg( 'core-fechar' ) ), function ( e ) {
					e.preventDefault();
					$strip.remove();
				} ),
				document.createTextNode( ' · ' ),
				notAgain( function () {
					$strip.remove();
				} )
			)
		);
	} );
}

/*
 * Quem já usava o Ronda antes da configuração inicial (viu novidades de uma versão
 * anterior a SETUP_SINCE) ganha a opção SETUP_OPTION = 'pendente' quando as novidades
 * chegam. Enquanto ela existe, a faixa de novidades e o meta-painel oferecem a
 * configuração; salvar ou "Usar os padrões" apagam a opção (fechar a janela, não).
 * Quem é novo passa pelas boas-vindas, que já têm o botão, e nunca a recebe.
 */
ronda.SETUP_OPTION = 'userjs-ronda-configuracao';
ronda.SETUP_SINCE = '0.22.0';

function setupPending() {
	return mw.user.options.get( ronda.SETUP_OPTION ) === 'pendente';
}

/** Chamada quando a faixa de novidades vai aparecer, com a última versão vista antes */
function markSetupPending( seen ) {
	if ( seen && compareVersions( seen, ronda.SETUP_SINCE ) < 0 && !mw.user.options.get( ronda.SETUP_OPTION ) ) {
		saveOption( ronda.SETUP_OPTION, 'pendente' );
	}
}

/** Feita ou descartada: a opção sai da conta */
function setupDone() {
	return mw.user.options.get( ronda.SETUP_OPTION ) ? saveOption( ronda.SETUP_OPTION, null ) : $.Deferred().resolve().promise();
}

function setupOffer() {
	var $offer;

	if ( !setupPending() ) {
		return null;
	}
	$offer = $( '<div class="ronda-news-config"></div>' ).append(
		$( '<span></span>' ).text( ronda.msg( 'core-config-oferta' ) + ' ' ),
		$( '<button type="button" class="ui-priority-primary ui-button-blue"></button>' )
			.text( ronda.msg( 'core-config-oferta-botao' ) )
			.button()
			.on( 'click', function () {
				ronda.setup.open().then( function () {
					$offer.remove();
				} );
			} )
	);
	return $offer;
}

ronda.meta = { environment: environment, showNews: showNews };

/*
 * Boas-vindas: uma faixa na barra, uma vez por conta, que mostra onde ficam as
 * preferências. Some ao clicar em qualquer ação e não volta (opção de usuário
 * própria, gravada mesmo no modo de simulação). Quem já salvou preferências não a vê.
 */
ronda.WELCOME_OPTION = 'userjs-ronda-boasvindas';
ronda.DOC_PAGE = 'Wikipédia:Scripts/Ronda';

/** A faixa não volta; quem acabou de conhecer o Ronda não precisa das novidades desta versão */
function welcomeDone() {
	return $.when(
		saveOption( ronda.WELCOME_OPTION, '1' ),
		saveOption( ronda.NEWS_OPTION, ronda.version ),
		saveOption( ronda.NEWS_READ_OPTION, ronda.version )
	);
}

function addWelcome( $bar ) {
	var $strip;

	if ( !$bar || mw.user.isAnon() || mw.user.options.get( ronda.WELCOME_OPTION ) ||
		mw.user.options.get( ronda.PREFS_OPTION ) || stripsOff() ) {
		return;
	}
	// Barra recolhida: fica para a próxima vez em que ela estiver aberta
	if ( $bar.hasClass( 'ronda-collapsed' ) || $bar.css( 'display' ) === 'none' ) {
		return;
	}
	function dismiss() {
		$strip.remove();
		welcomeDone();
	}

	$strip = $( '<div class="ronda-welcome ui-state-highlight ui-corner-all"></div>' ).append(
		$( '<p></p>' ).text( ronda.msg( 'core-boasvindas-texto' ) + ' ' + ronda.msg( 'core-boasvindas-onde-meta' ) ),
		$( '<div class="ronda-welcome-actions"></div>' ).append(
			$( '<button type="button" class="ui-priority-primary ui-button-blue"></button>' )
				.text( ronda.msg( 'core-boasvindas-configurar' ) )
				.button()
				.on( 'click', function () {
					// A faixa só sai quando a configuração é salva ou dispensada
					ronda.setup.open().then( function () {
						$strip.remove();
					} );
				} ),
			$( '<a target="_blank"></a>' )
				.attr( 'href', mw.util.getUrl( ronda.DOC_PAGE ) )
				.text( ronda.msg( 'core-boasvindas-documentacao' ) ),
			$( '<button type="button"></button>' )
				.text( ronda.msg( 'core-boasvindas-entendi' ) )
				.button()
				.on( 'click', dismiss ),
			notAgain( function () {
				$strip.remove();
			} )
		)
	).appendTo( $bar );

}

ronda.welcome = { show: addWelcome };

/*
 * Configuração inicial: as poucas escolhas que mudam o que se vê logo de saída, montadas
 * pelas permissões da conta (quem não edita não vê a reversão; as filas administrativas,
 * só as que a conta pode usar). Os textos e os padrões vêm de ronda.PREFS e de
 * ronda.defaults; o resultado é gravado como preferências normais.
 * open() resolve quando a configuração é salva ou dispensada ("Usar os padrões");
 * fechar a janela (× ou Esc) não resolve, e a faixa de boas-vindas continua.
 */
ronda.SETUP_LINKS = [ 'diff', 'history', 'contribs', 'recentchanges', 'watchlist' ];
ronda.SETUP_QUEUES = [ [ 'er', 'delete' ], [ 'esr', 'delete' ], [ 'unblock', 'block' ], [ 'protection', 'protect' ],
	[ 'undelete', 'undelete' ], [ 'vandalism', 'block' ], [ 'incident', 'block' ] ];

function prefLabel( path ) {
	var f = ronda.PREFS.filter( function ( x ) {
		return Array.isArray( x ) && x[ 0 ] === path;
	} )[ 0 ];

	return f ? f[ 1 ] : path;
}

function prefChoices( path ) {
	var f = ronda.PREFS.filter( function ( x ) {
		return Array.isArray( x ) && x[ 0 ] === path;
	} )[ 0 ];

	return f && f[ 3 ] ? ( typeof f[ 3 ] === 'function' ? f[ 3 ]() : f[ 3 ] ) : [];
}

function openSetup() {
	var done = $.Deferred(),
		base = $.extend( true, {}, ronda.defaults, ronda.savedPrefs ),
		start = { theme: ronda.config.theme || '', sheet: ronda.config.themeSheet || '', base: ronda.config.themeBase !== false },
		checks = {},
		finished = false,
		$content = $( '<div class="ronda-setup"></div>' ),
		$theme, $watch, $dlg, queues;

	function group( title, note ) {
		var $fs = $( '<fieldset class="ui-widget-content ui-corner-all"></fieldset>' )
			.append( $( '<legend></legend>' ).text( title ) );

		if ( note ) {
			$fs.append( $( '<p class="ronda-pref-nota"></p>' ).text( note ) );
		}
		return $fs.appendTo( $content );
	}
	function check( $fs, path, label ) {
		var cb = ronda.ui.checkbox( label || prefLabel( path ), !!getPath( base, path ) );

		cb.$input.attr( 'data-pref', path );
		checks[ path ] = cb;
		$fs.append( cb.$element );
	}
	function select( $fs, path, choices, value ) {
		var $s = $( '<select></select>' ).attr( 'data-pref', path );

		choices.forEach( function ( o ) {
			$( '<option></option>' ).val( o[ 0 ] ).text( o[ 1 ] ).appendTo( $s );
		} );
		$s.val( value );
		$fs.append( ronda.ui.row( prefLabel( path ), $s ) );
		return $s;
	}
	function listedSheet( id ) {
		var t = ronda.themeList.filter( function ( x ) {
			return x[ 0 ] === id;
		} )[ 0 ];

		return t && t[ 2 ] || '';
	}
	function themeChoices() {
		return ronda.themes().filter( function ( t ) {
			return t[ 0 ] !== 'personalizado' || start.theme === 'personalizado';
		} );
	}
	function preview() {
		var id = $theme.val();

		ronda.applyTheme( id, id === 'personalizado' ? start.sheet : listedSheet( id ), id === 'personalizado' ? start.base : true );
	}
	function restoreTheme() {
		ronda.applyTheme( start.theme, start.sheet, start.base );
	}
	function changes() {
		var out = {},
			id = $theme.val();

		Object.keys( checks ).forEach( function ( path ) {
			out[ path ] = checks[ path ].isChecked();
		} );
		out.watchlist = $watch.val();
		if ( id !== start.theme ) {
			out.theme = id;
			out.themeSheet = listedSheet( id );
		}
		return out;
	}

	$content.append( $( '<p></p>' ).text( ronda.msg( 'core-config-intro' ) ) );

	// Aparência: o tema, com prévia ao vivo
	$theme = select( group( ronda.msg( 'core-config-aparencia' ) ), 'theme', themeChoices(), start.theme ).on( 'change', preview );
	ronda.loadThemeList().then( function () {
		var cur = $theme.val();

		$theme.empty();
		themeChoices().forEach( function ( o ) {
			$( '<option></option>' ).val( o[ 0 ] ).text( o[ 1 ] ).appendTo( $theme );
		} );
		$theme.val( cur );
	} );

	// Reversão: onde ficam os links rápidos e o que acontece ao usá-los
	if ( ronda.can( 'edit' ) ) {
		( function ( $fs ) {
			var labels = {
				diff: ronda.msg( 'core-config-links-diff' ),
				history: ronda.msg( 'core-config-links-history' ),
				contribs: ronda.msg( 'core-config-links-contribs' ),
				recentchanges: ronda.msg( 'core-config-links-recentchanges' ),
				watchlist: ronda.msg( 'core-config-links-watchlist' )
			};

			ronda.SETUP_LINKS.forEach( function ( k ) {
				check( $fs, 'revert.links.' + k, labels[ k ] );
			} );
			$fs.append( $( '<p class="ronda-pref-nota"></p>' ).text( ronda.msg( 'core-config-reversao-depois' ) ) );
			check( $fs, 'revert.confirm' );
			check( $fs, 'revert.vandalWarn' );
		}( group( ronda.msg( 'core-config-reversao' ), ronda.msg( 'core-config-reversao-nota' ) ) ) );
	}

	// Vigilância das páginas que o Ronda edita
	$watch = select( group( ronda.msg( 'core-config-vigilancia' ), ronda.msg( 'core-config-vigilancia-nota' ) ),
		'watchlist', prefChoices( 'watchlist' ), base.watchlist );

	// Filas administrativas: só as que a conta pode usar
	queues = ronda.SETUP_QUEUES.filter( function ( q ) {
		return ronda.can( q[ 1 ] );
	} );
	if ( queues.length ) {
		( function ( $fs ) {
			queues.forEach( function ( q ) {
				check( $fs, 'adminQueues.' + q[ 0 ] );
			} );
		}( group( ronda.msg( 'core-config-filas' ), ronda.msg( 'core-config-filas-nota' ) ) ) );
	}

	// Experimentar sem gravar
	check( group( ronda.msg( 'core-config-experimentar' ), ronda.msg( 'core-config-experimentar-nota' ) ), 'dryRun' );

	$content.append( $( '<p class="ronda-setup-todas"></p>' ).append(
		$( '<a href="#"></a>' ).text( ronda.msg( 'core-config-todas' ) ).on( 'click', function ( e ) {
			e.preventDefault();
			ronda.ui.close( $dlg );
			ronda.openPreferences();
		} ) ) );

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'core-config-titulo' ),
		content: $content,
		width: 560,
		buttons: [ {
			text: ronda.msg( 'core-config-salvar' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: function () {
				var c = changes();

				finished = true;
				ronda.ui.close( $dlg );
				done.resolve( c );
				// A faixa sai antes; as preferências gravadas recarregam a página
				$.when( welcomeDone(), setupDone() ).always( function () {
					savePrefs( c );
				} );
			}
		}, {
			text: ronda.msg( 'core-config-padroes' ),
			click: function () {
				finished = true;
				restoreTheme();
				ronda.ui.close( $dlg );
				done.resolve( null );
				setupDone();
				welcomeDone();
			}
		} ]
	} );
	$dlg.on( 'dialogclose', function () {
		if ( !finished ) {
			restoreTheme();
			done.reject();
		}
	} );
	return done.promise();
}

ronda.setup = { open: openSetup };

/*
 * Cache de promessas por chave: a primeira chamada busca, as seguintes reaproveitam.
 * Uma busca que falha sai do cache, para ser tentada de novo.
 */
var memoCache = {};

ronda.memo = function ( key, fn ) {
	if ( !memoCache[ key ] ) {
		memoCache[ key ] = fn();
		memoCache[ key ].then( null, function () {
			delete memoCache[ key ];
		} );
	}
	return memoCache[ key ];
};

ronda.forget = function ( key ) {
	delete memoCache[ key ];
};

/*
 * Pré-carregamento: módulos com prefetch( ctx ) (os painéis Usuário e Informações)
 * buscam os dados em segundo plano, quando o navegador fica ocioso, para o painel
 * abrir pronto. Também ao passar o mouse (ou o foco) sobre o botão.
 * Por padrão só ao passar o mouse (prefetch: 'hover'); 'always' também em segundo plano; 'off' desliga.
 */
function prefetchModule( mod, ctx ) {
	try {
		if ( mod.prefetch && ronda.moduleAvailable( mod, ctx ) ) {
			mod.prefetch( ctx );
		}
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.warn( '[Ronda] pré-carregamento de ' + mod.id, e );
	}
}

/**
 * Modo do pré-carregamento: 'hover', 'always' ou 'off'. Preferências antigas guardavam
 * true/false (true era o padrão de então, gravado junto com o resto): true conta como o
 * padrão novo, 'hover'; false, como 'off'.
 */
function prefetchMode() {
	var p = ronda.config.prefetch;

	return p === false || p === 'off' ? 'off' : p === 'always' ? 'always' : 'hover';
}

ronda.prefetchMode = prefetchMode;

function schedulePrefetch( ctx ) {
	if ( prefetchMode() === 'off' ) {
		return;
	}
	// O básico do usuário (edições, grupos, bloqueio): uma consulta leve, já ao abrir, para
	// as Informações mostrarem esses dados de imediato também no modo padrão ("ao passar o mouse")
	if ( ronda.userPanel && ronda.userPanel.preload ) {
		try {
			if ( ronda.userPanel.isAvailable( ctx ) ) {
				ronda.userPanel.preload( ctx );
			}
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.warn( '[Ronda] pré-carregamento do usuário', e );
		}
	}
	if ( prefetchMode() !== 'always' ) {
		return;
	}
	setTimeout( function () {
		var idle = window.requestIdleCallback || function ( fn ) {
			return setTimeout( fn, 0 );
		};

		idle( function () {
			ronda.modules.forEach( function ( mod ) {
				prefetchModule( mod, ctx );
			} );
		}, { timeout: 4000 } );
	}, 1500 );
}

ronda.prefetchModule = prefetchModule;

/** Monta a barra; chamado quando o documento está pronto (depois de todos os módulos) */
ronda.start = function () {
	if ( ronda.started ) {
		return;
	}
	ronda.started = true;
	ronda.sortModulesByFile();

	mw.user.getRights().then( function ( rights ) {
		return resolveMobileDiff( ronda.buildContext( rights ) );
	} ).then( function ( ctx ) {
		var $bar;

		ronda.ctx = ctx;

		if ( mw.util.getParamValue( 'printable' ) === 'yes' ) {
			return;
		}

		// Um tema com erro não impede a barra de aparecer
		try {
			ronda.applyTheme( ronda.config.theme );
		} catch ( e ) {
			// eslint-disable-next-line no-console
			console.error( '[Ronda] tema', e );
		}

		// Numa página hospedeira (ex.: Especial:Página em branco/Atalaia), a barra é
		// montada pela ferramenta, com ronda.mountToolbar
		$bar = ronda.isHostPage() ? null : ronda.renderToolbar();

		if ( $bar ) {
			addBadges( $bar );
		}

		addControls( $bar );
		addWelcome( $bar );
		showNews( $bar );
		// Depois de uma ação que recarregou a página, o Desfazer continua disponível
		ronda.undo.offer( true );
		refreshResult();
		// Ações guardadas para depois do salvamento: rodam se a edição foi publicada agora
		ronda.pending.settle();
		if ( $bar ) {
			schedulePrefetch( ctx );
		}
		// Sem wgCategories (site móvel com sessão iniciada), os botões que dependem das
		// categorias (Recusar ER, Impugnar, prazo da ESR) aparecem quando a API as traz
		ronda.loadPageCategories().then( function ( found ) {
			if ( found ) {
				ronda.refreshToolbar();
			}
		} );

		ronda.barReady = true;
		mw.hook( 'ronda.ready' ).fire( ronda );
	} );
};

/* ------------------------------------------------------------------ *
 * Paleta de comandos (Ctrl+K, editável em Preferências › Barra):
 * tudo o que o Ronda faz nesta página, por busca, sem mouse.
 * Ignora o atalho dentro de campos de texto e editores (lá, Ctrl+K insere link).
 * ------------------------------------------------------------------ */

ronda.palette = ( function () {
	var USE_KEY = 'ronda-comandos-uso',
		$open = null;

	/** "Ctrl+Shift+K" → { ctrl, alt, shift, key } ou null */
	function parseKey( text ) {
		var parts = String( text || '' ).toLowerCase().split( '+' ).map( function ( x ) {
				return x.trim();
			} ).filter( Boolean ),
			k = { ctrl: false, alt: false, shift: false, key: parts.pop() || '' };

		parts.forEach( function ( m ) {
			if ( m === 'ctrl' || m === 'control' || m === 'cmd' || m === 'meta' ) {
				k.ctrl = true;
			} else if ( m === 'alt' || m === 'option' ) {
				k.alt = true;
			} else if ( m === 'shift' ) {
				k.shift = true;
			}
		} );
		return k.key ? k : null;
	}

	function matches( e, k ) {
		return !!k && ( e.ctrlKey || e.metaKey ) === k.ctrl && e.altKey === k.alt && e.shiftKey === k.shift &&
			String( e.key || '' ).toLowerCase() === k.key;
	}

	/** Campo de texto, área de edição ou editor visual: o atalho é deles */
	function typing( el ) {
		return !!el && ( /^(input|textarea|select)$/i.test( el.nodeName ) || el.isContentEditable ||
			$( el ).closest( '[contenteditable="true"], .ve-ce-surface, .CodeMirror, .cm-editor' ).length > 0 );
	}

	function keyLabel() {
		return String( ronda.config.paletteKey || '' ).trim() || ronda.msg( 'core-paleta-sem-atalho' );
	}

	function usage() {
		try {
			return JSON.parse( mw.storage.get( USE_KEY ) || '{}' ) || {};
		} catch ( e ) {
			return {};
		}
	}

	function used( id ) {
		var u = usage();

		u[ id ] = ( u[ id ] || 0 ) + 1;
		mw.storage.set( USE_KEY, JSON.stringify( u ) );
	}

	function norm( t ) {
		return String( t ).toLowerCase().normalize( 'NFD' ).replace( /[\u0300-\u036f]/g, '' );
	}

	/** Comandos desta página: { id, label, group, hint, run } */
	function commands() {
		var ctx = ronda.ctx || {},
			list = [];

		ronda.modules.forEach( function ( m ) {
			if ( ronda.moduleAvailable( m, ctx ) ) {
				list.push( { id: 'mod:' + m.id, label: ronda.moduleProp( m, 'label' ), group: m.addon ? ronda.msg( 'core-complementos' )
					: m.admin ? ronda.msg( 'core-paleta-grupo-admin' ) : ronda.msg( 'core-paleta-grupo-acoes' ),
					hint: ronda.moduleProp( m, 'title' ), run: function () {
						m.open( ctx );
					} } );
			}
		} );
		( ronda.lists && ronda.lists.available ? ronda.lists.available() : [] ).forEach( function ( q ) {
			list.push( { id: 'fila:' + q.id, label: ronda.msg( 'core-paleta-fila', q.label ), group: ronda.msg( 'core-paleta-grupo-filas' ),
				hint: q.title || '', run: function () {
					ronda.lists.open( q.id );
				} } );
		} );
		if ( ronda.undo.available() ) {
			list.push( { id: 'desfazer', label: ronda.msg( 'core-desfazer' ), group: ronda.msg( 'core-paleta-grupo-ronda' ), run: ronda.undo.runCurrent } );
		}
		list.push(
			{ id: 'prefs', label: ronda.msg( 'core-meta-preferencias' ), group: ronda.msg( 'core-paleta-grupo-ronda' ), run: ronda.openPreferences },
			{ id: 'configuracao', label: ronda.msg( 'core-config-titulo' ), group: ronda.msg( 'core-paleta-grupo-ronda' ), run: function () {
				ronda.setup.open();
			} },
			{ id: 'meta', label: ronda.msg( 'core-paleta-meta-painel' ), group: ronda.msg( 'core-paleta-grupo-ronda' ), run: ronda.openMeta },
			{ id: 'historico-acoes', label: ronda.msg( 'core-hist-titulo' ), group: ronda.msg( 'core-paleta-grupo-ronda' ), run: ronda.history.open },
			{ id: 'simulacao', label: ronda.msg( ronda.config.dryRun ? 'core-paleta-simulacao-desligar' : 'core-paleta-simulacao-ligar' ),
				group: ronda.msg( 'core-paleta-grupo-ronda' ), run: function () {
					ronda.applyQuick( { dryRun: !ronda.config.dryRun } );
				} },
			{ id: 'doc', label: ronda.msg( 'core-meta-documentacao' ), group: ronda.msg( 'core-paleta-grupo-ronda' ), run: function () {
				location.href = mw.util.getUrl( ronda.DOC_PAGE );
			} },
			{ id: 'historico', label: ronda.msg( 'core-meta-historico' ), group: ronda.msg( 'core-paleta-grupo-ronda' ), run: function () {
				location.href = mw.util.getUrl( ronda.CHANGELOG_PAGE );
			} },
			{ id: 'erro', label: ronda.msg( 'core-meta-informar-erro' ), group: ronda.msg( 'core-paleta-grupo-ronda' ), run: ronda.openReport },
			{ id: 'diagnostico', label: ronda.msg( 'core-diag-titulo' ), group: ronda.msg( 'core-paleta-grupo-ronda' ), run: ronda.openDiagnostics }
		);
		if ( ronda.canRefresh() ) {
			list.push( { id: 'atualizar', label: ronda.msg( 'core-atualizar' ), group: ronda.msg( 'core-paleta-grupo-ronda' ), run: ronda.refresh } );
		}
		ronda.themes().forEach( function ( t ) {
			if ( t[ 0 ] !== ( ronda.config.theme || '' ) && t[ 0 ] !== 'personalizado' ) {
				list.push( { id: 'tema:' + t[ 0 ], label: ronda.msg( 'core-paleta-tema', t[ 1 ] ), group: ronda.msg( 'core-paleta-grupo-temas' ), run: function () {
					ronda.applyTheme( t[ 0 ], t[ 2 ] || '' );
					savePrefs( { theme: t[ 0 ], themeSheet: t[ 2 ] || '' } );
				} } );
			}
		} );
		return list;
	}

	/* ---------------- Páginas, usuários e números digitados ---------------- */

	var USER_PREFIX = /^\s*(?:usu[aá]ri[oa](?:\(a\))?|user)\s*:\s*(.+?)\s*$/i,
		searchCache = {};

	function go( title, params ) {
		return function () {
			location.href = mw.util.getUrl( title, params );
		};
	}

	/** O nome como o MediaWiki o grava: espaços no lugar de sublinhados e a primeira letra maiúscula */
	function userName( typed ) {
		var s = String( typed || '' ).replace( /_/g, ' ' ).replace( /\s+/g, ' ' ).trim();

		return s.charAt( 0 ).toUpperCase() + s.slice( 1 );
	}

	/** Comandos para um usuário digitado ("Usuário:Fulano" ou um IP) */
	function userCommands( typed ) {
		var name = userName( typed ),
			ns2 = mw.config.get( 'wgFormattedNamespaces' )[ 2 ],
			uctx = { type: 'view', ns: 2, page: ns2 + ':' + name, title: name, exists: true, targetUser: name },
			g = ronda.msg( 'core-paleta-grupo-usuario' ),
			list = [
				{ id: 'u-ir', label: ronda.msg( 'core-paleta-ir', ns2 + ':' + name ), group: g, run: go( ns2 + ':' + name ) },
				{ id: 'u-contrib', label: ronda.msg( 'core-paleta-contribuicoes', name ), group: g, run: go( 'Special:Contributions/' + name ) }
			],
			info = ronda.getModule( 'info' ),
			warn = ronda.getModule( 'avisar' ),
			block = ronda.getModule( 'bloqueio' );

		if ( info ) {
			list.push( { id: 'u-info', label: ronda.msg( 'core-paleta-informacoes', name ), group: g, run: function () {
				info.open( uctx );
			} } );
		}
		if ( warn && ronda.can( 'edit' ) && name !== ronda.me ) {
			list.push( { id: 'u-avisar', label: ronda.msg( 'core-paleta-avisar', name ), group: g, run: function () {
				warn.open( $.extend( {}, uctx, { page: '' } ) );
			} } );
		}
		if ( block && ronda.can( 'block' ) ) {
			list.push( { id: 'u-bloquear', label: ronda.msg( 'core-paleta-bloquear', name ), group: g, run: function () {
				block.open( uctx );
			} } );
		}
		return list;
	}

	/** Comandos para uma página (título completo, com o domínio) */
	function pageCommands( title, ns ) {
		var names = mw.config.get( 'wgFormattedNamespaces' ),
			bare = ns && names[ ns ] ? title.slice( names[ ns ].length + 1 ) : title,
			pctx = { type: 'view', ns: ns || 0, page: title, title: bare, exists: true },
			g = ronda.msg( 'core-paleta-grupo-pagina' ),
			info = ronda.getModule( 'info' ),
			del = ronda.getModule( 'eliminar' ),
			prot = ronda.getModule( 'protecao' ),
			list = [ { id: 'p-ir', label: ronda.msg( 'core-paleta-ir', title ), group: g, run: go( title ) } ];

		if ( info ) {
			list.push( { id: 'p-info', label: ronda.msg( 'core-paleta-informacoes', title ), group: g, run: function () {
				info.open( pctx );
			} } );
		}
		if ( del && ronda.can( 'delete' ) ) {
			list.push( { id: 'p-eliminar', label: ronda.msg( 'core-paleta-eliminar', title ), group: g, run: function () {
				del.open( pctx );
			} } );
		}
		if ( prot && ronda.can( 'protect' ) ) {
			list.push( { id: 'p-proteger', label: ronda.msg( 'core-paleta-proteger', title ), group: g, run: function () {
				prot.open( pctx );
			} } );
		}
		return list;
	}

	/**
	 * O que o texto digitado pode ser além de um comando: usuário, número (revisão ou
	 * filtro) ou página (pelas sugestões da busca, quando já chegaram).
	 */
	function targetCommands( q ) {
		var text = String( q || '' ).trim(),
			m = USER_PREFIX.exec( text ),
			list = [];

		if ( text.length < 2 ) {
			return list;
		}
		if ( m || mw.util.isIPAddress( text, true ) ) {
			return userCommands( m ? m[ 1 ] : text );
		}
		if ( /^\d+$/.test( text ) ) {
			return [
				{ id: 'n-rev', label: ronda.msg( 'core-paleta-revisao', text ), group: ronda.msg( 'core-paleta-grupo-numero' ), run: go( 'Special:Diff/' + text ) },
				{ id: 'n-filtro', label: ronda.msg( 'core-paleta-filtro', text ), group: ronda.msg( 'core-paleta-grupo-numero' ), run: go( 'Special:AbuseFilter/' + text ) }
			];
		}
		( searchCache[ text ] || [] ).forEach( function ( p, i ) {
			// A primeira sugestão com as ações; as demais só com "Ir para" e "Informações"
			list = list.concat( pageCommands( p.title, p.ns ).slice( 0, i ? 2 : 4 ) );
		} );
		return list;
	}

	/** Sugestões de páginas para o texto (busca pelo começo do título), uma consulta por texto */
	function searchPages( q ) {
		var text = String( q || '' ).trim();

		if ( text.length < 2 || searchCache[ text ] || USER_PREFIX.test( text ) || /^\d+$/.test( text ) || mw.util.isIPAddress( text, true ) ) {
			return $.Deferred().resolve( searchCache[ text ] || [] ).promise();
		}
		return api.get( { action: 'query', list: 'prefixsearch', pssearch: text, pslimit: 4 } ).then( function ( d ) {
			searchCache[ text ] = ( ( d.query || {} ).prefixsearch || [] ).map( function ( p ) {
				return { title: p.title, ns: p.ns };
			} );
			return searchCache[ text ];
		}, function () {
			return [];
		} );
	}

	/** Filtra por todas as palavras digitadas; os mais usados primeiro */
	function filter( list, q ) {
		var words = norm( q ).split( /\s+/ ).filter( Boolean ),
			u = usage();

		return list.filter( function ( c ) {
			var text = norm( c.label + ' ' + c.group + ' ' + ( c.hint || '' ) );

			return words.every( function ( w ) {
				return text.indexOf( w ) !== -1;
			} );
		} ).map( function ( c, i ) {
			return { c: c, i: i, starts: words.length && norm( c.label ).indexOf( words[ 0 ] ) === 0 ? 1 : 0 };
		} ).sort( function ( a, b ) {
			return ( b.starts - a.starts ) || ( ( u[ b.c.id ] || 0 ) - ( u[ a.c.id ] || 0 ) ) || ( a.i - b.i );
		} ).map( function ( x ) {
			return x.c;
		} );
	}

	function open() {
		var all, shown = [], sel = 0, timer,
			$input = $( '<input type="text" class="ui-widget ui-widget-content ui-corner-all ronda-input ronda-paleta-busca">' )
				.attr( { placeholder: ronda.msg( 'core-paleta-buscar' ), 'aria-label': ronda.msg( 'core-paleta-buscar' ), autocomplete: 'off' } ),
			$list = $( '<ul class="ronda-paleta-lista" role="listbox"></ul>' ),
			$dlg;

		if ( $open ) {
			ronda.ui.close( $open );
			return;
		}
		all = commands();

		function paint() {
			$list.children().removeClass( 'ronda-paleta-sel' ).attr( 'aria-selected', 'false' )
				.eq( sel ).addClass( 'ronda-paleta-sel' ).attr( 'aria-selected', 'true' );
			if ( $list.children().eq( sel )[ 0 ] && $list.children().eq( sel )[ 0 ].scrollIntoView ) {
				$list.children().eq( sel )[ 0 ].scrollIntoView( { block: 'nearest' } );
			}
		}

		function render() {
			shown = filter( all, $input.val() ).concat( targetCommands( $input.val() ) );
			sel = 0;
			$list.empty();
			if ( !shown.length ) {
				$list.append( $( '<li class="ronda-paleta-vazio"></li>' ).text( ronda.msg(
					searchCache[ $input.val().trim() ] || $input.val().trim().length < 2 ? 'core-paleta-nada' : 'core-paleta-procurando' ) ) );
				return;
			}
			shown.forEach( function ( c, i ) {
				$( '<li role="option"></li>' ).append(
					$( '<span class="ronda-paleta-rotulo"></span>' ).text( c.label ),
					$( '<span class="ronda-paleta-grupo"></span>' ).text( c.group )
				).attr( 'title', c.hint || '' ).on( 'mousemove', function () {
					if ( sel !== i ) {
						sel = i;
						paint();
					}
				} ).on( 'click', function () {
					run( i );
				} ).appendTo( $list );
			} );
			paint();
		}

		function run( i ) {
			var c = shown[ i ];

			if ( !c ) {
				return;
			}
			used( c.id );
			ronda.ui.close( $dlg );
			c.run();
		}

		$input.on( 'input', function () {
			var q = $input.val();

			render();
			// Sugestões de páginas: depois de uma pausa na digitação
			clearTimeout( timer );
			timer = setTimeout( function () {
				searchPages( q ).then( function () {
					if ( $input.val() === q ) {
						render();
					}
				} );
			}, 250 );
		} ).on( 'keydown', function ( e ) {
			if ( e.key === 'ArrowDown' || e.key === 'ArrowUp' ) {
				e.preventDefault();
				sel = ( sel + ( e.key === 'ArrowDown' ? 1 : -1 ) + shown.length ) % Math.max( shown.length, 1 );
				paint();
			} else if ( e.key === 'Enter' ) {
				e.preventDefault();
				run( sel );
			}
		} );

		$dlg = $open = ronda.ui.dialog( {
			title: ronda.msg( 'core-paleta-titulo' ),
			width: 480,
			content: [ $input, $list ],
			buttons: []
		} );
		$dlg.dialog( 'widget' ).addClass( 'ronda-paleta' );
		$dlg.on( 'dialogclose', function () {
			$open = null;
			clearTimeout( timer );
		} );
		render();
		$input.trigger( 'focus' );
	}

	$( document ).on( 'keydown.rondaPaleta', function ( e ) {
		if ( matches( e, parseKey( ronda.config.paletteKey ) ) && ( $open || !typing( e.target ) ) && ronda.ctx ) {
			e.preventDefault();
			open();
		}
	} );

	return { open: open, commands: commands, filter: filter, parseKey: parseKey, matches: matches, typing: typing, keyLabel: keyLabel,
		targetCommands: targetCommands, searchPages: searchPages };
}() );

/* ------------------------------------------------------------------ *
 * Atalhos de teclado no diff (config.shortcuts): Alt+Shift+tecla abre o módulo,
 * como os atalhos do MediaWiki. "vandalismo" usa o link rápido "reverter todas" da versão nova.
 * Comparação pela tecla física (e.code): no Mac, Alt muda o caractere digitado.
 * ------------------------------------------------------------------ */

ronda.shortcuts = ( function () {
	/** "Alt+Shift+1" → código físico da tecla ('Digit1', 'KeyA') e modificadores, ou null */
	function parse( text ) {
		var k = ronda.palette.parseKey( text ),
			key = k && k.key;

		if ( !key || key.length !== 1 || !/[a-z0-9]/.test( key ) ) {
			return null;
		}
		return { ctrl: k.ctrl, alt: k.alt, shift: k.shift, code: /\d/.test( key ) ? 'Digit' + key : 'Key' + key.toUpperCase() };
	}

	function matches( e, k ) {
		return !!k && ( e.ctrlKey || e.metaKey ) === k.ctrl && e.altKey === k.alt && e.shiftKey === k.shift && e.code === k.code;
	}

	/** Atalho (texto) de um módulo, ou '' */
	function labelFor( id ) {
		var t = ( ronda.config.shortcuts || {} )[ id ];

		return t && parse( t ) ? String( t ) : '';
	}

	/** Id da ação do evento, entre as configuradas, ou null */
	function actionFor( e ) {
		var map = ronda.config.shortcuts || {},
			found = null;

		Object.keys( map ).some( function ( id ) {
			if ( matches( e, parse( map[ id ] ) ) ) {
				found = id;
				return true;
			}
			return false;
		} );
		return found;
	}

	function run( id ) {
		var ctx = ronda.ctx,
			mod, $link;

		if ( id === 'vandalismo' ) {
			$link = $( '.ronda-quick .ronda-quick-vandal' ).first();
			if ( $link.length ) {
				$link.trigger( 'click' );
				return true;
			}
			return false;
		}
		mod = ronda.getModule( id );
		if ( mod && ctx ) {
			if ( !ronda.moduleAvailable( mod, ctx ) ) {
				return false;
			}
			mod.open( ctx );
			return true;
		}
		return false;
	}

	$( document ).on( 'keydown.rondaAtalhos', function ( e ) {
		var id;

		if ( !ronda.ctx || ronda.ctx.type !== 'diff' || ronda.palette.typing( e.target ) || $( '.ui-dialog:visible' ).length ) {
			return;
		}
		id = actionFor( e );
		// Tecla mantida apertada: uma ação só
		if ( id && ( e.originalEvent || e ).repeat ) {
			e.preventDefault();
			return;
		}
		if ( id && run( id ) ) {
			e.preventDefault();
			e.stopImmediatePropagation();
		}
	} );

	return { parse: parse, matches: matches, labelFor: labelFor, actionFor: actionFor, run: run };
}() );

/**
 * Módulos na ordem dos arquivos (ronda.FILES) e, dentro de cada arquivo, na ordem de
 * registro. Pelo carregador já estão assim; no gadget, os assistentes chegam em qualquer ordem.
 */
ronda.sortModulesByFile = function () {
	var pos = ronda.modules.map( function ( m, i ) {
		var k = ronda.FILES.indexOf( m.file );

		return { m: m, k: k === -1 ? ronda.FILES.length : k, i: i };
	} ).sort( function ( a, b ) {
		return ( a.k - b.k ) || ( a.i - b.i );
	} );

	pos.forEach( function ( x, i ) {
		ronda.modules[ i ] = x.m;
	} );
};

/**
 * Espera o common.js (módulo "user") quando ele está a caminho; depois aplica o
 * window.rondaConfig. Só espera se a página já o pediu: forçar a carga o executaria em
 * páginas em que o MediaWiki não roda scripts de usuário (ex.: Especial:Preferências).
 */
ronda.userConfigReady = function () {
	var state = mw.loader.getState( 'user' ),
		done = $.Deferred();

	if ( state === 'loading' || state === 'loaded' || state === 'executing' ) {
		mw.loader.using( 'user' ).always( done.resolve );
	} else {
		done.resolve();
	}
	return done.then( function () {
		ronda.applyUserConfig();
	} );
};

/**
 * Partida pelo gadget (MediaWiki:Gadget-Ronda.js, no gadget visível "Ronda"):
 * carrega os assistentes, cada um num gadget oculto, todos de uma vez; um que falhe fica
 * registrado (diagnóstico) e não impede os demais. Depois espera o common.js e monta a barra.
 * @param {string[]} helpers nomes dos módulos (ex.: 'ext.gadget.Ronda-patrulha')
 * @return {jQuery.Promise}
 */
ronda.bootGadget = function ( helpers ) {
	if ( ronda.source !== 'gadget' || ronda.booted ) {
		return $.Deferred().resolve().promise();
	}
	ronda.booted = true;
	ronda.gadgetFailed = {};
	return $.when.apply( $, helpers.map( function ( name ) {
		return mw.loader.using( name ).then( null, function ( e ) {
			// eslint-disable-next-line no-console
			console.error( '[Ronda] não foi possível carregar ' + name, e );
			ronda.gadgetFailed[ name ] = String( ( e && e.message ) || e || '?' );
			return $.Deferred().resolve().promise();
		} );
	} ) ).then( ronda.userConfigReady ).then( function () {
		$( ronda.start );
	} );
};

// jQuery 3 executa isto depois do código síncrono: todos os arquivos já se registraram.
// No gadget, quem dá a partida é ronda.bootGadget, depois de os assistentes carregarem.
$( function () {
	if ( ronda.source !== 'gadget' ) {
		ronda.start();
	}
} );

}() );
