/**
 * Ronda — pacote para o console (gerado por gerar-pacote-console.js).
 * Cole este arquivo inteiro no console de qualquer página da wiki.
 * Simulação ligada: nada é gravado. Para gravar de verdade, troque para dryRun: false.
 */
window.rondaConfig = { dryRun: true };

mw.loader.using( ["jquery.ui","mediawiki.api","mediawiki.util","mediawiki.user","mediawiki.storage","mediawiki.notification"] ).then( function () {
// Permite colar de novo sem duplicar a barra
$( '#ronda-toolbar, #ca-ronda-toggle, #ronda-console-css' ).remove();
$( '<style id="ronda-console-css"></style>' ).text( "/**\n * Ronda — estilo\n *\n * Os diálogos usam o tema nativo do jQuery UI do skin (cores, botões, barra\n * de título). Aqui ficam só:\n * - a barra de botões da página, com um estilo próprio e discreto;\n * - o mínimo de layout dos formulários (espaçamentos e larguras);\n * - o modo móvel e o modo escuro nativo (o tema do jQuery UI só tem cores claras).\n * Cores vêm das variáveis do MediaWiki (Codex), com valores de reserva.\n */\n\n/* ------------------------------------------------------------------ *\n * Barra de botões da página\n * ------------------------------------------------------------------ */\n\n/*\n * Estilo \"cartão com título\": o nome Ronda numa aba escura à esquerda e os\n * botões planos dentro do cartão. O botão do painel aberto fica marcado com\n * um traço azul embaixo. O tema do jQuery UI usa !important no fundo e na\n * borda dos botões; por isso também aqui. As cores vêm das variáveis do Codex,\n * que já mudam no modo escuro.\n */\nhtml:not( .ronda-tema-original ) #ronda-toolbar {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: stretch;\n\tgap: 0;\n\tmargin: 0.5em 0 0.8em;\n\tpadding: 0;\n\tfont-size: 0.875em;\n\tbackground: var( --background-color-neutral-subtle, #f8f9fa );\n\tborder: 1px solid var( --border-color-subtle, #c8ccd1 );\n\tborder-radius: 3px;\n\toverflow: hidden;\n}\n\n#ronda-toolbar .ronda-brand img {\n\tvertical-align: middle;\n\twidth: auto;\n\tmargin: -0.15em 0.3em 0 0;\n}\n\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-brand {\n\tdisplay: flex;\n\talign-items: center;\n\tpadding: 0.45em 0.9em;\n\tfont-weight: bold;\n\tletter-spacing: 0.03em;\n\tcolor: var( --color-inverted, #fff );\n\tbackground: var( --background-color-inverted, #202122 );\n\tcursor: default;\n}\n\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-toolbar-group {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: stretch;\n}\n\n/* Separador entre o grupo de patrulha e o administrativo */\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-toolbar-admin {\n\tmargin-left: auto;\n\tborder-left: 1px solid var( --border-color-subtle, #c8ccd1 );\n}\n\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-btn.ui-button {\n\tmargin: 0;\n\tfont-size: 1em;\n\tfont-weight: normal;\n\tcolor: var( --color-base, #202122 ) !important;\n\tbackground: transparent !important;\n\tborder: 0 !important;\n\tborder-radius: 0 !important;\n\tbox-shadow: none !important;\n}\n\n/* No jQuery UI 1.9 o espaçamento do botão fica em .ui-button-text */\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-btn .ui-button-text {\n\tpadding: 0.45em 0.8em;\n}\n\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-btn.ui-button.ui-state-hover,\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-btn.ui-button.ui-state-focus,\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-btn.ui-button.ui-state-active {\n\tbackground: var( --background-color-interactive-subtle--hover, #eaecf0 ) !important;\n}\n\n/* Botão do painel aberto */\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-btn.ronda-btn-on.ui-button {\n\tcolor: var( --color-progressive, #36c ) !important;\n\tbackground: var( --background-color-base, #fff ) !important;\n\tbox-shadow: inset 0 -2px 0 var( --color-progressive, #36c ) !important;\n}\n\n/* Ações administrativas em vermelho */\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-btn-admin.ui-button {\n\tcolor: var( --color-destructive, #d73333 ) !important;\n}\n\n/* Marca do modo de simulação */\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-dry {\n\talign-self: center;\n\tmargin: 0 0.5em;\n\tpadding: 0.1em 0.5em;\n\tfont-size: 0.85em;\n}\n\n/* Faixas dentro da barra: Informações (página e usuário), Busca, PetScan, Filas */\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-userpanel {\n\tflex-basis: 100%;\n\t/* Sem isto, uma linha longa sem quebra (resultados das filas) alarga o painel além da\n\t   barra, que corta o excesso: links e itens à direita ficavam inalcançáveis */\n\tmin-width: 0;\n\tbox-sizing: border-box;\n\toverflow-x: auto;\n\tpadding: 0.4em 0.8em;\n\tborder-top: 1px solid var( --border-color-subtle, #c8ccd1 );\n\tbackground: var( --background-color-base, #fff );\n\tline-height: 1.6;\n}\n\n/* Boas-vindas (uma vez por conta) */\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-welcome {\n\tflex-basis: 100%;\n\tpadding: 0.4em 0.8em;\n\tborder-top: 1px solid var( --border-color-subtle, #c8ccd1 );\n\tbackground: var( --background-color-base, #fff );\n\tline-height: 1.5;\n}\n\n#ronda-toolbar .ronda-welcome p {\n\tmargin: 0 0 0.4em;\n}\n\n#ronda-toolbar .ronda-welcome-actions {\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\talign-items: center;\n\tgap: 0.4em 0.8em;\n}\n\n#ronda-toolbar .ronda-welcome-actions .ui-button {\n\tmargin: 0;\n\tfont-size: 1em;\n}\n\n#ronda-toolbar .ronda-welcome-actions .ui-button-text {\n\tpadding: 0.2em 0.7em;\n}\n\n#ronda-toolbar .ronda-up-line {\n\tmargin: 0.1em 0;\n}\n\n/* Painel Usuário: tabela de informações à esquerda, ações e links à direita */\n#ronda-toolbar .ronda-up-grid {\n\tdisplay: flex;\n\talign-items: flex-start;\n\tgap: 1em;\n}\n\n#ronda-toolbar .ronda-up-table {\n\tflex: 1 1 auto;\n\tborder-collapse: collapse;\n}\n\n#ronda-toolbar .ronda-up-table th,\n#ronda-toolbar .ronda-up-table td {\n\tpadding: 0.15em 0.6em 0.15em 0;\n\tborder-bottom: 1px solid var( --border-color-muted, #eaecf0 );\n\ttext-align: left;\n\tvertical-align: top;\n}\n\n#ronda-toolbar .ronda-up-table th {\n\twidth: 1%;\n\tpadding-right: 1em;\n\tfont-weight: normal;\n\tcolor: var( --color-subtle, #54595d );\n\twhite-space: nowrap;\n}\n\n#ronda-toolbar .ronda-up-table tr:last-child th,\n#ronda-toolbar .ronda-up-table tr:last-child td {\n\tborder-bottom: 0;\n}\n\n#ronda-toolbar .ronda-up-side {\n\tflex: 0 0 19em;\n\tbox-sizing: border-box;\n\tpadding-left: 0.8em;\n\tborder-left: 1px solid var( --border-color-subtle, #c8ccd1 );\n}\n\n/* Links dentro dos avisos vermelhos (ex.: wikis em que está bloqueado) */\n#ronda-toolbar .ronda-badge a {\n\tcolor: inherit;\n\ttext-decoration: underline;\n}\n\n#ronda-toolbar .ronda-up-group + .ronda-up-group {\n\tmargin-top: 0.4em;\n}\n\n#ronda-toolbar .ronda-up-heading {\n\tfont-size: 0.85em;\n\tfont-weight: bold;\n\tletter-spacing: 0.04em;\n\ttext-transform: uppercase;\n\tcolor: var( --color-subtle, #54595d );\n}\n\n#ronda-toolbar .ronda-up-main {\n\tfont-weight: bold;\n}\n\n/* Tela estreita: a coluna de ações desce para baixo da tabela */\n@media screen and ( max-width: 720px ) {\n\t#ronda-toolbar .ronda-up-grid {\n\t\tflex-direction: column;\n\t}\n\n\t#ronda-toolbar .ronda-up-side {\n\t\tflex-basis: auto;\n\t\tpadding: 0.4em 0 0;\n\t\tborder-left: 0;\n\t\tborder-top: 1px solid var( --border-color-subtle, #c8ccd1 );\n\t}\n}\n\n/* Informações com os dois painéis (páginas de usuário): título de cada parte */\n#ronda-toolbar .ronda-info-heading {\n\tmargin: 0.4em 0 0.2em;\n\tfont-size: 0.85em;\n\tfont-weight: bold;\n\tletter-spacing: 0.04em;\n\ttext-transform: uppercase;\n\tcolor: var( --color-subtle, #54595d );\n}\n\n#ronda-toolbar .ronda-info-heading + .ronda-info-part {\n\tpadding-top: 0;\n}\n\n/* Manutenção: motivo de cada sugestão */\n.ronda-form .ronda-sug-reason {\n\tmargin-left: 0.4em;\n\tfont-size: 0.85em;\n\tcolor: var( --color-subtle, #54595d );\n}\n\n.ronda-form .ronda-sug-reason::before {\n\tcontent: '— ';\n}\n\n/* Filas: prévia ao passar o mouse */\n.ronda-hover-preview {\n\tposition: absolute;\n\tz-index: 1000;\n\twidth: 660px;\n\tmax-width: calc( 100vw - 16px );\n\tmax-height: 340px;\n\toverflow: hidden;\n\tpadding: 0.5em 0.7em;\n\tfont-size: 0.82em;\n\tcolor: var( --color-base, #202122 );\n\tbackground: var( --background-color-base, #fff );\n\tborder: 1px solid var( --border-color-base, #a2a9b1 );\n\tborder-radius: 2px;\n\tbox-shadow: 0 4px 16px rgba( 0, 0, 0, 0.2 );\n\tpointer-events: none;\n}\n\n.ronda-hover-preview table.diff {\n\twidth: 100%;\n\ttable-layout: fixed;\n}\n\n.ronda-hover-preview p {\n\tmargin: 0;\n}\n\n/* Informações: alerta de recriação no botão */\n#ronda-toolbar .ronda-alert-badge,\n#ronda-toolbar .ronda-btn-alert.ui-button .ui-button-text::after {\n\tcontent: '!';\n\tdisplay: inline-block;\n\tmargin-left: 0.35em;\n\tpadding: 0 0.4em;\n\tfont-size: 0.8em;\n\tfont-weight: bold;\n\tline-height: 1.3;\n\tcolor: var( --color-inverted-fixed, #fff );\n\tbackground: var( --background-color-error, #d73333 );\n\tborder-radius: 999px;\n}\n\n#ronda-toolbar .ronda-alert-badge {\n\tmargin: 0 0.35em 0 0;\n}\n\n/* Propor eliminação: escolha do tipo */\n.ronda-elim-type {\n\tdisplay: block;\n\tmargin: 0 0 0.5em;\n\tpadding: 0.5em 0.7em;\n\tborder: 1px solid var( --border-color-subtle, #c8ccd1 );\n\tborder-radius: 2px;\n\tcursor: pointer;\n}\n\n.ronda-elim-type:has( input:checked ) {\n\tborder-color: var( --border-color-progressive, #36c );\n\tbackground: var( --background-color-progressive-subtle, #eaf3ff );\n}\n\n.ronda-elim-desc {\n\tdisplay: block;\n\tmargin: 0.2em 0 0 1.6em;\n\tfont-size: 0.9em;\n\tcolor: var( --color-subtle, #54595d );\n}\n\n.ronda-elim-vda {\n\tmargin: 0.4em 0 0;\n\tfont-size: 0.9em;\n}\n\n/* Qualidade automática: janela com os critérios */\n.ronda-qf details {\n\tmargin: 8px 0;\n\tpadding: 2px 10px;\n\tborder: 1px solid var( --border-color-base, #a2a9b1 );\n\tborder-radius: 2px;\n}\n\n.ronda-qf summary {\n\tpadding: 4px 0;\n\tfont-weight: bold;\n\tcursor: pointer;\n}\n\n.ronda-qf table {\n\twidth: 100%;\n\tmargin: 4px 0;\n\tborder-collapse: collapse;\n}\n\n.ronda-qf td:last-child {\n\twhite-space: nowrap;\n}\n\n.ronda-qf td {\n\tpadding: 3px 6px;\n\tvertical-align: top;\n\tborder-top: 1px solid var( --border-color-subtle, #eaecf0 );\n}\n\n.ronda-qf-nivel {\n\tpadding: 0 8px;\n\tborder-radius: 2px;\n\tcolor: #fff;\n\tbackground: var( --background-color-progressive, #36c );\n}\n\n.ronda-qf-nota {\n\tfont-size: 0.85em;\n\tcolor: var( --color-subtle, #54595d );\n}\n\n/* Ocorrências do filtro de abusos, abertas ao clicar */\n#ronda-toolbar .ronda-up-list {\n\tmargin: 0.2em 0 0.2em 1.6em;\n\tpadding: 0;\n}\n\n#ronda-toolbar .ronda-badge {\n\tpadding: 0.1em 0.5em;\n}\n\n#ronda-toolbar .ronda-up-hot {\n\tfont-weight: bold;\n\tcolor: var( --color-destructive, #d73333 );\n}\n\n#ronda-toolbar .ronda-up-action {\n\tfont-weight: bold;\n}\n\n/* Informações e Listar: o que está bem (verde) e o que falta (vermelho) */\n#ronda-toolbar .ronda-ok,\n.ronda-qf .ronda-ok {\n\tcolor: var( --color-success, #14866d );\n}\n\n#ronda-toolbar .ronda-bad,\n.ronda-qf .ronda-bad {\n\tcolor: var( --color-destructive, #d73333 );\n}\n\n/* Listar: a lista aberta */\n#ronda-toolbar .ronda-up-current {\n\tfont-weight: bold;\n\tcolor: var( --color-base, #202122 );\n\ttext-decoration: none;\n\tcursor: default;\n}\n\n/* Listar: um resultado por linha */\n#ronda-toolbar .ronda-feed {\n\tmargin: 0.2em 0 0;\n\tpadding: 0;\n\tlist-style: none;\n}\n\n#ronda-toolbar .ronda-feed li {\n\tmargin: 0;\n\toverflow: hidden;\n\twhite-space: nowrap;\n\ttext-overflow: ellipsis;\n}\n\n#ronda-toolbar .ronda-feed-muted,\n#ronda-toolbar .ronda-feed-comment {\n\tcolor: var( --color-subtle, #72777d );\n}\n\n#ronda-toolbar .ronda-feed-comment {\n\tfont-style: italic;\n}\n\n#ronda-toolbar .ronda-feed-big {\n\tfont-weight: bold;\n}\n\n#ronda-toolbar .ronda-up-admin {\n\tcolor: var( --color-destructive, #d73333 );\n}\n\n/* ------------------------------------------------------------------ *\n * Formulários dos diálogos (só layout)\n * ------------------------------------------------------------------ */\n\n.ronda-form .ronda-row {\n\tmargin: 0.6em 0;\n}\n\n.ronda-form .ronda-row > label {\n\tdisplay: block;\n\tmargin-bottom: 0.2em;\n\tfont-weight: bold;\n}\n\n.ronda-form .ronda-input,\n.ronda-form select {\n\tbox-sizing: border-box;\n\twidth: 100%;\n}\n\n.ronda-form table select,\n.ronda-form select.ronda-level {\n\twidth: auto;\n}\n\n/* Proteger: corrente que liga edição e moção, entre as duas linhas */\n.ronda-form .ronda-chain-cell {\n\tvertical-align: middle;\n\ttext-align: center;\n\tpadding: 0 0.3em;\n}\n\n.ronda-form .ronda-chain.ui-button {\n\tmargin: 0;\n}\n\n.ronda-form .ronda-chain .ui-button-text {\n\tpadding: 0.3em 0.4em;\n\tline-height: 0;\n}\n\n/* Mover: domínio e título na mesma linha */\n.ronda-form .ronda-move-title {\n\tdisplay: flex;\n\tgap: 0.4em;\n}\n\n.ronda-form .ronda-move-title .ronda-input {\n\tflex: 1;\n}\n\n.ronda-form .ronda-check {\n\tmargin: 0.3em 0;\n}\n\n/* Espaço entre a caixa e o texto (sem ele, o texto encostava na caixa) */\n.ronda-form .ronda-check > input[ type=\"checkbox\" ],\n.ronda-form .ronda-check > input[ type=\"radio\" ] {\n\tmargin: 0 0.4em 0 0;\n\tvertical-align: middle;\n}\n\n.ronda-form fieldset {\n\tmargin: 0.6em 0;\n}\n\n/* Explicações nas preferências (a cor segue a do tema) */\n.ronda-form .ronda-pref-nota,\n.ronda-form .ronda-pref-barra-intro {\n\tmargin: 0.3em 0 0.5em;\n\tfont-size: 0.9em;\n\topacity: 0.8;\n}\n\n/* Preferências › Barra: lista de botões com ▲ ▼ e o lugar de cada um */\n.ronda-form .ronda-pref-barra-grupo {\n\tmargin-top: 0.5em;\n\tfont-weight: bold;\n}\n\n.ronda-form .ronda-pref-barra-lista {\n\tmargin: 0.2em 0 0.6em;\n\tpadding: 0;\n\tlist-style: none;\n}\n\n.ronda-form .ronda-pref-barra-lista li {\n\tdisplay: flex;\n\talign-items: center;\n\tgap: 0.3em;\n\tmargin: 0;\n\tpadding: 0.1em 0;\n}\n\n.ronda-form .ronda-pref-barra-nome {\n\tflex: 1;\n\tmin-width: 0;\n}\n\n.ronda-form .ronda-pref-barra-lista select {\n\tflex: none;\n\twidth: auto;\n\tmin-width: 11em;\n}\n\n.ronda-form .ronda-pref-barra-off .ronda-pref-barra-nome {\n\topacity: 0.55;\n\ttext-decoration: line-through;\n}\n\n.ronda-form .ronda-pref-barra-seta.ui-button {\n\tmargin: 0;\n\tfont-size: 0.8em;\n}\n\n.ronda-form .ronda-pref-barra-seta .ui-button-text {\n\tpadding: 0.1em 0.45em;\n}\n\n.ronda-form .ronda-refresh {\n\tmargin-top: 0.3em;\n\ttext-align: right;\n}\n\n.ronda-form .ronda-msg {\n\tmargin: 0 0 0.6em;\n\tpadding: 0.4em 0.6em;\n}\n\n.ronda-form .ronda-msg .ui-icon {\n\tfloat: left;\n\tmargin: 0.1em 0.4em 0 0;\n}\n\n/* Links nas caixas de aviso e de erro: o tema do jQuery UI os pinta da cor do texto */\nhtml:not( .ronda-tema-original ) .ronda-msg a:not( .ui-button ) {\n\tcolor: var( --color-progressive, #36c );\n}\n\nhtml:not( .ronda-tema-original ) .ronda-msg a:not( .ui-button ):visited {\n\tcolor: var( --color-visited, #6a60b0 );\n}\n\n/* Opções de Manutenção e Avisar: caixas de seleção lado a lado */\n.ronda-form .ronda-tag {\n\tdisplay: inline-block;\n\tvertical-align: top;\n\tmargin: 0.1em 1em 0.1em 0;\n}\n\n.ronda-form .ronda-tag.ronda-tag-open {\n\tdisplay: block;\n}\n\n/* Presente na página e desmarcada = será removida */\n.ronda-form .ronda-tag-present > input:not( :checked ) + label {\n\ttext-decoration: line-through;\n}\n\n.ronda-form .ronda-tag-params {\n\tmargin: 0.3em 0 0.4em 1em;\n}\n\n.ronda-form .ronda-tag-params .ronda-input {\n\tmargin-top: 0.3em;\n}\n\n.ronda-form .ronda-checks .ronda-check {\n\tmargin: 0.1em 0;\n}\n\n.ronda-form .ronda-checks.ui-state-error {\n\tpadding: 0.2em;\n}\n\n.ronda-form fieldset.ronda-batch-filters {\n\tmargin: 0.5em 0;\n}\n\n.ronda-form .ronda-batch-count {\n\tmargin-top: 0.3em;\n\tfont-size: 0.9em;\n}\n\n.ronda-form fieldset.ronda-warn-group {\n\tmargin: 0.5em 0;\n}\n\n/* Avisos favoritos: estrela ao lado do nome */\n.ronda-form .ronda-fav {\n\tmargin-left: 0.3em;\n\ttext-decoration: none;\n\tcolor: var( --color-subtle, #72777d );\n}\n\n.ronda-form .ronda-fav[ aria-pressed='true' ] {\n\tcolor: var( --color-warning, #a66200 );\n}\n\n.ronda-form .ronda-warn-note {\n\tmargin-top: 0.3em;\n\tfont-size: 0.9em;\n}\n\n.ronda-form .ronda-list {\n\tmax-height: 16em;\n\toverflow: auto;\n\tpadding: 0.4em 0.6em;\n}\n\n.ronda-form .ronda-list .ronda-disabled,\n.ronda-form .ronda-list .ronda-disabled label {\n\tcolor: var( --color-subtle, #54595d );\n}\n\n.ronda-form .ronda-via {\n\tfont-size: 0.92em;\n}\n\n.ronda-form .ronda-list label {\n\tdisplay: block;\n}\n\n.ronda-form .ronda-list .ronda-check label {\n\tdisplay: inline;\n}\n\n.ronda-form .ronda-bundle {\n\tmargin: 0.4em 0 0.6em 1.4em;\n}\n\n/* ER com várias regras ({{ER-múltipla}}): uma linha por regra, × para tirar */\n.ronda-form .ronda-er-linha {\n\tdisplay: flex;\n\talign-items: center;\n\tgap: 0.3em;\n\tmargin-top: 0.3em;\n}\n\n.ronda-form .ronda-er-linha select {\n\tflex: 1 1 auto;\n\tmin-width: 0;\n}\n\n.ronda-form .ronda-er-mais {\n\tmargin-top: 0.3em;\n}\n\n.ronda-form .ronda-progress {\n\theight: 1em;\n\tmargin-top: 0.6em;\n}\n\n.ronda-form .ronda-log {\n\tmax-height: 10em;\n\toverflow: auto;\n\tmargin: 0.6em 0 0 1.4em;\n}\n\n.ronda-form .ronda-log:empty {\n\tdisplay: none;\n}\n\n/* ------------------------------------------------------------------ *\n * Links rápidos (reverter / restaurar) em diffs, histórico e listas\n * ------------------------------------------------------------------ */\n\n.ronda-quick {\n\twhite-space: nowrap;\n\tfont-size: 0.92em;\n}\n\n.ronda-quick .ronda-quick-vandal {\n\tcolor: var( --color-destructive, #d73333 );\n}\n\n.ronda-quick .ronda-quick-ok {\n\tcolor: var( --color-success, #14866d );\n}\n\n.ronda-quick .ronda-quick-error {\n\tcolor: var( --color-error, #d73333 );\n}\n\n/* Prévia dos avisos */\n.ronda-preview {\n\tmax-height: 60vh;\n\toverflow: auto;\n}\n\n/* ------------------------------------------------------------------ *\n * Modo móvel (Minerva) e telas estreitas\n * ------------------------------------------------------------------ */\n\n/* Barra recolhida: só o nome (que expande ao toque) */\n#ronda-toolbar.ronda-collapsed > :not( .ronda-brand ) {\n\tdisplay: none !important;\n}\n\n/* Nome \"Ronda\": abre o meta-painel */\n#ronda-toolbar .ronda-brand-toggle {\n\tcursor: pointer;\n}\n\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-brand-toggle:hover,\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-brand-toggle:focus {\n\tcolor: var( --color-inverted, #fff );\n\tbackground: var( --background-color-progressive, #36c );\n}\n\n#ronda-toolbar .ronda-brand-caret {\n\tfont-weight: normal;\n\tfont-size: 0.85em;\n}\n\n#ronda-toolbar .ronda-meta-news {\n\tmargin: 0 0 0 1.2em;\n\tpadding: 0;\n}\n\n#ronda-toolbar .ronda-meta-quick {\n\tdisplay: inline-block;\n\tmargin-right: 1em;\n}\n\n/* Selo \"novo\" no nome, até as novidades serem vistas */\n#ronda-toolbar .ronda-news-badge {\n\tmargin-left: 0.3em;\n\tpadding: 0 0.45em;\n\tborder-radius: 0.8em;\n\tbackground: var( --background-color-progressive, #36c );\n\tcolor: var( --color-inverted-fixed, #fff );\n\tfont-size: 0.75em;\n\tfont-weight: bold;\n\tvertical-align: middle;\n}\n\n/* Selo \"beta\" no nome, numa versão de teste */\n#ronda-toolbar .ronda-test-badge {\n\tmargin-left: 0.3em;\n\tpadding: 0 0.45em;\n\tborder: 1px solid var( --border-color-warning, #ab7f2a );\n\tborder-radius: 0.8em;\n\tbackground: var( --background-color-warning-subtle, #fdf2d5 );\n\tcolor: var( --color-base, #202122 );\n\tfont-size: 0.75em;\n\tfont-weight: bold;\n\tvertical-align: middle;\n}\n\n#ronda-toolbar .ronda-teste-aviso {\n\tmargin: 0.3em 0 0;\n}\n\n/* Faixa de novidades depois de uma atualização */\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-userpanel.ronda-news {\n\tpadding: 0.4em 0.8em;\n\tborder-top-width: 1px;\n}\n\n#ronda-toolbar .ronda-news .ronda-meta-news {\n\tmargin: 0.2em 0 0.3em 1.2em;\n}\n\n/* Links da faixa (histórico de versões, fechar, não mostrar mais) azuis como os da wiki: o\n   \".ui-state-highlight a\" do jQuery UI os deixava quase pretos (#777620). A variável segue o modo escuro. */\n#ronda-toolbar .ronda-news-config {\n\tmargin: 0.4em 0;\n}\n\n#ronda-toolbar .ronda-news-config .ui-button {\n\tmargin: 0;\n\tfont-size: 1em;\n}\n\n#ronda-toolbar .ronda-news-config .ui-button-text {\n\tpadding: 0.2em 0.7em;\n}\n\n#ronda-toolbar .ronda-news a {\n\tcolor: var( --color-progressive, #36c );\n}\n\n#ronda-toolbar .ronda-not-again {\n\tfont-size: 0.9em;\n}\n\n.ronda-report-env {\n\tmargin: 0.3em 0 0 1.2em;\n\tfont-size: 0.85em;\n\tcolor: var( --color-subtle, #54595d );\n\tword-break: break-word;\n}\n\nhtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-prefs-link {\n\talign-self: center;\n\tmargin-left: auto;\n\tpadding: 0 0.8em;\n\tfont-size: 0.9em;\n}\n\n#ronda-toolbar.ronda-mobile {\n\tmargin: 0.5em 0;\n\tfont-size: 1em;\n}\n\n/* Alvos de toque maiores */\nhtml:not( .ronda-tema-original ) #ronda-toolbar.ronda-mobile .ronda-btn .ui-button-text {\n\tpadding: 0.65em 0.9em;\n}\n\nhtml:not( .ronda-tema-original ) #ronda-toolbar.ronda-mobile .ronda-toolbar-admin {\n\tmargin-left: 0;\n\tborder-left: 0;\n}\n\n.ronda-dialog-narrow .ronda-form .ronda-input,\n.ronda-dialog-narrow .ronda-form select,\n.ronda-dialog-narrow .ronda-form textarea {\n\tfont-size: 16px; /* evita o zoom automático do iOS */\n}\n\n.ronda-dialog-narrow .ui-dialog-buttonpane .ui-dialog-buttonset {\n\tfloat: none;\n\tdisplay: flex;\n\tflex-wrap: wrap;\n\tjustify-content: flex-end;\n\tgap: 0.3em;\n}\n\n.ronda-dialog-narrow .ronda-form .ronda-tag {\n\tdisplay: block;\n\tmargin: 0.3em 0;\n}\n\n@media ( max-width: 720px ) {\n\thtml:not( .ronda-tema-original ) #ronda-toolbar .ronda-toolbar-admin {\n\t\tborder-left: 0;\n\t}\n\n\t.ronda-quick {\n\t\twhite-space: normal;\n\t}\n}\n\n/* ------------------------------------------------------------------ *\n * Janelas do Ronda no estilo da barra (\"cartão com título\"): o nome Ronda\n * numa aba escura antes do título, grupos como cartões, rodapé cinza com\n * botões planos e o principal em azul. Continuam sendo diálogos do jQuery UI;\n * o tema dele usa !important no fundo, na borda e na barra de título, por isso\n * também aqui, sempre restrito a .ronda-dialog. As cores vêm das variáveis do\n * Codex, que já mudam no modo escuro.\n * ------------------------------------------------------------------ */\n\nhtml:not( .ronda-tema-original ) .ronda-dialog.ui-dialog {\n\tpadding: 0 !important;\n\toverflow: hidden;\n\tcolor: var( --color-base, #202122 ) !important;\n\tbackground: var( --background-color-base, #fff ) !important;\n\tborder: 1px solid var( --border-color-subtle, #c8ccd1 ) !important;\n\tborder-radius: 3px !important;\n\tbox-shadow: 0 4px 18px rgba( 0, 0, 0, 0.18 ) !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-titlebar {\n\tdisplay: flex;\n\talign-items: stretch;\n\tmargin: 0 !important;\n\tpadding: 0 !important;\n\tcolor: var( --color-base, #202122 ) !important;\n\tbackground: var( --background-color-neutral-subtle, #f8f9fa ) !important;\n\tborder: 0 !important;\n\tborder-bottom: 1px solid var( --border-color-subtle, #c8ccd1 ) !important;\n\tborder-radius: 0 !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-titlebar::before {\n\tcontent: 'Ronda';\n\tdisplay: flex;\n\talign-items: center;\n\tpadding: 0.55em 0.9em;\n\tfont-weight: bold;\n\tletter-spacing: 0.03em;\n\tcolor: var( --color-inverted, #fff );\n\tbackground: var( --background-color-inverted, #202122 );\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-title {\n\tflex: 1;\n\tfloat: none !important;\n\twidth: auto !important;\n\tmargin: 0 !important;\n\tpadding: 0.55em 0.9em;\n\toverflow: hidden;\n\tfont-weight: bold;\n\twhite-space: nowrap;\n\ttext-overflow: ellipsis;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-titlebar-close {\n\tposition: static !important;\n\tdisplay: flex !important;\n\t/* Em px: o font-size 0 (que esconde o texto \"Close\" do jQuery UI) zera qualquer medida em em */\n\tflex: 0 0 38px;\n\talign-items: center;\n\tjustify-content: center;\n\twidth: auto !important;\n\theight: auto !important;\n\tmargin: 0 !important;\n\tpadding: 0 !important;\n\tfont-size: 0 !important;\n\tcolor: var( --color-subtle, #54595d ) !important;\n\tbackground: transparent !important;\n\tborder: 0 !important;\n\tborder-radius: 0 !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-titlebar-close::after {\n\tcontent: '✕';\n\tfont-size: 14px;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-titlebar-close:hover,\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-titlebar-close:focus {\n\tbackground: var( --background-color-interactive-subtle--hover, #eaecf0 ) !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-titlebar-close .ui-icon,\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-titlebar-close .ui-button-text {\n\tdisplay: none !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-content {\n\tpadding: 0.8em 1em !important;\n\tcolor: inherit !important;\n\tbackground: transparent !important;\n}\n\n/* Grupos como cartões, com o título pequeno em cima */\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form fieldset {\n\tmargin: 0.7em 0 !important;\n\tpadding: 0.35em 0.8em 0.55em !important;\n\tcolor: inherit !important;\n\tbackground: var( --background-color-base, #fff ) !important;\n\tborder: 1px solid var( --border-color-subtle, #c8ccd1 ) !important;\n\tborder-radius: 2px !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form fieldset fieldset {\n\tborder-color: var( --border-color-muted, #eaecf0 ) !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form legend {\n\tpadding: 0 0.35em !important;\n\tfont-size: 0.85em !important;\n\tfont-weight: bold !important;\n\tcolor: var( --color-subtle, #54595d ) !important;\n}\n\n/* Favoritos (Avisar) e Sugeridas (Manutenção): traço azul à esquerda */\n.ronda-dialog .ronda-form fieldset.ronda-warn-fav,\n.ronda-dialog .ronda-form fieldset.ronda-tag-sug {\n\tborder-left: 3px solid var( --color-progressive, #36c ) !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form input[ type=\"text\" ],\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form input[ type=\"number\" ],\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form textarea,\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form select {\n\tborder-radius: 2px;\n}\n\n/* Rodapé: faixa cinza, botões planos, o principal em azul e os perigosos em vermelho */\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane {\n\tmargin: 0 !important;\n\tpadding: 0.5em 0.8em !important;\n\tbackground: var( --background-color-neutral-subtle, #f8f9fa ) !important;\n\tborder: 0 !important;\n\tborder-top: 1px solid var( --border-color-subtle, #c8ccd1 ) !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button {\n\tmargin: 0.15em 0 0.15em 0.4em !important;\n\tfont-weight: normal;\n\tcolor: var( --color-base, #202122 ) !important;\n\tbackground: transparent !important;\n\tborder: 1px solid var( --border-color-base, #a2a9b1 ) !important;\n\tborder-radius: 2px !important;\n\tbox-shadow: none !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button .ui-button-text {\n\tpadding: 0.4em 1em;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button.ui-state-hover,\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button.ui-state-focus {\n\tbackground: var( --background-color-interactive-subtle--hover, #eaecf0 ) !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button.ui-button-blue,\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button.ui-priority-primary {\n\tfont-weight: bold;\n\tcolor: var( --color-inverted-fixed, #fff ) !important;\n\tbackground: var( --background-color-progressive, #36c ) !important;\n\tborder-color: var( --background-color-progressive, #36c ) !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button.ui-button-red {\n\tcolor: var( --color-inverted-fixed, #fff ) !important;\n\tbackground: var( --background-color-destructive, #d73333 ) !important;\n\tborder-color: var( --background-color-destructive, #d73333 ) !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button.ui-button-blue.ui-state-hover,\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button.ui-priority-primary.ui-state-hover,\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button.ui-button-red.ui-state-hover {\n\tfilter: brightness( 1.1 );\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-buttonpane .ui-button.ui-state-disabled {\n\topacity: 0.5;\n}\n\n/* Botões dentro do formulário: o mesmo estilo plano do rodapé */\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form .ui-button {\n\tfont-weight: normal;\n\tcolor: var( --color-base, #202122 ) !important;\n\tbackground: transparent !important;\n\tborder: 1px solid var( --border-color-base, #a2a9b1 ) !important;\n\tborder-radius: 2px !important;\n\tbox-shadow: none !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form .ui-button.ui-state-hover,\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form .ui-button.ui-state-focus {\n\tbackground: var( --background-color-interactive-subtle--hover, #eaecf0 ) !important;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ronda-form .ui-button.ui-state-disabled {\n\topacity: 0.5;\n}\n\n/* Espaçamento mais justo que o do rodapé; :where não briga com .ronda-chain e as setas das Preferências */\n:where( html:not( .ronda-tema-original ) .ronda-dialog .ronda-form ) .ui-button-text-only .ui-button-text {\n\tpadding: 0.3em 0.8em;\n}\n\n:where( html:not( .ronda-tema-original ) .ronda-dialog .ronda-form ) .ui-button-text-icon-primary .ui-button-text {\n\tpadding: 0.3em 0.8em 0.3em 2em;\n}\n\n/* ------------------------------------------------------------------ *\n * Modo escuro nativo (Vector 2022 / Minerva): skin-theme-clientpref-night,\n * ou \"automático\" com o sistema em modo escuro. O tema do jQuery UI do\n * MediaWiki só tem cores claras (e usa !important nos botões e na barra de\n * título); aqui a barra, os diálogos, campos, menus e dicas do Ronda passam a\n * usar as variáveis do Codex. Os botões azul e vermelho ficam como estão.\n * ------------------------------------------------------------------ */\n\nhtml.skin-theme-clientpref-night .ronda-overlay.ui-widget-overlay {\n\tbackground: #000;\n\topacity: 0.6;\n}\n\nhtml.skin-theme-clientpref-night .ronda-tooltip.ui-tooltip,\nhtml.skin-theme-clientpref-night .ronda-menu.ui-menu {\n\tbackground: var( --background-color-base, #101418 );\n\tborder-color: var( --border-color-base, #72777d );\n\tcolor: var( --color-base, #eaecf0 );\n}\n\nhtml.skin-theme-clientpref-night:not( .ronda-tema-original ) .ronda-dialog .ronda-list.ui-widget-content {\n\tbackground: transparent;\n\tborder-color: var( --border-color-subtle, #54595d );\n\tcolor: inherit;\n}\n\nhtml.skin-theme-clientpref-night .ronda-form input[ type=\"text\" ],\nhtml.skin-theme-clientpref-night .ronda-form input[ type=\"number\" ],\nhtml.skin-theme-clientpref-night .ronda-form textarea,\nhtml.skin-theme-clientpref-night .ronda-form select {\n\tbackground: var( --background-color-base, #101418 );\n\tborder: 1px solid var( --border-color-interactive, #72777d );\n\tcolor: var( --color-base, #eaecf0 );\n}\n\nhtml.skin-theme-clientpref-night .ronda-form .ui-state-error,\nhtml.skin-theme-clientpref-night .ronda-form input.ui-state-error,\nhtml.skin-theme-clientpref-night .ronda-form select.ui-state-error,\nhtml.skin-theme-clientpref-night .ronda-form textarea.ui-state-error {\n\tbackground: var( --background-color-error-subtle, #3c1a19 );\n\tborder-color: var( --color-error, #fd7865 );\n\tcolor: var( --color-base, #eaecf0 );\n}\n\nhtml.skin-theme-clientpref-night .ronda-form .ui-state-highlight,\nhtml.skin-theme-clientpref-night #ronda-toolbar .ui-state-highlight {\n\tbackground: var( --background-color-warning-subtle, #2f2610 );\n\tborder-color: var( --border-color-subtle, #54595d );\n\tcolor: var( --color-base, #eaecf0 );\n}\n\nhtml.skin-theme-clientpref-night .ronda-form .ui-state-highlight a,\nhtml.skin-theme-clientpref-night .ronda-form .ui-state-error a {\n\tcolor: var( --color-progressive, #88a3e8 );\n}\n\nhtml.skin-theme-clientpref-night .ronda-form .ronda-log .ui-state-error,\nhtml.skin-theme-clientpref-night .ronda-form .ronda-log .ui-state-highlight {\n\tbackground: transparent;\n}\n\nhtml.skin-theme-clientpref-night .ronda-form .ronda-log .ui-state-error {\n\tcolor: var( --color-error, #fd7865 );\n}\n\nhtml.skin-theme-clientpref-night .ronda-form .ui-progressbar {\n\tbackground: var( --background-color-neutral, #27292d );\n\tborder-color: var( --border-color-subtle, #54595d );\n}\n\nhtml.skin-theme-clientpref-night .ronda-form .ui-progressbar-value {\n\tbackground: var( --background-color-progressive, #36c );\n\tborder-color: var( --background-color-progressive, #36c );\n}\n\nhtml.skin-theme-clientpref-night .ronda-dialog .ui-icon,\nhtml.skin-theme-clientpref-night #ronda-toolbar .ui-icon {\n\tfilter: invert( 1 );\n}\n\nhtml.skin-theme-clientpref-night .ronda-dialog .ui-button-blue .ui-icon,\nhtml.skin-theme-clientpref-night .ronda-dialog .ui-button-red .ui-icon {\n\tfilter: none;\n}\n\nhtml.skin-theme-clientpref-night .ronda-menu.ui-menu .ui-menu-item a {\n\tcolor: var( --color-base, #eaecf0 );\n}\n\nhtml.skin-theme-clientpref-night .ronda-menu.ui-menu .ui-menu-item a.ui-state-focus,\nhtml.skin-theme-clientpref-night .ronda-menu.ui-menu .ui-menu-item a.ui-state-hover {\n\tbackground: var( --background-color-interactive-subtle--hover, #3a3d42 );\n\tborder-color: var( --border-color-base, #72777d );\n\tcolor: var( --color-emphasized, #f8f9fa );\n}\n\n@media screen and ( prefers-color-scheme: dark ) {\n\n\thtml.skin-theme-clientpref-os .ronda-overlay.ui-widget-overlay {\n\t\tbackground: #000;\n\t\topacity: 0.6;\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-tooltip.ui-tooltip,\n\thtml.skin-theme-clientpref-os .ronda-menu.ui-menu {\n\t\tbackground: var( --background-color-base, #101418 );\n\t\tborder-color: var( --border-color-base, #72777d );\n\t\tcolor: var( --color-base, #eaecf0 );\n\t}\n\n\thtml.skin-theme-clientpref-os:not( .ronda-tema-original ) .ronda-dialog .ronda-list.ui-widget-content {\n\t\tbackground: transparent;\n\t\tborder-color: var( --border-color-subtle, #54595d );\n\t\tcolor: inherit;\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-form input[ type=\"text\" ],\n\thtml.skin-theme-clientpref-os .ronda-form input[ type=\"number\" ],\n\thtml.skin-theme-clientpref-os .ronda-form textarea,\n\thtml.skin-theme-clientpref-os .ronda-form select {\n\t\tbackground: var( --background-color-base, #101418 );\n\t\tborder: 1px solid var( --border-color-interactive, #72777d );\n\t\tcolor: var( --color-base, #eaecf0 );\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-form .ui-state-error,\n\thtml.skin-theme-clientpref-os .ronda-form input.ui-state-error,\n\thtml.skin-theme-clientpref-os .ronda-form select.ui-state-error,\n\thtml.skin-theme-clientpref-os .ronda-form textarea.ui-state-error {\n\t\tbackground: var( --background-color-error-subtle, #3c1a19 );\n\t\tborder-color: var( --color-error, #fd7865 );\n\t\tcolor: var( --color-base, #eaecf0 );\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-form .ui-state-highlight,\n\thtml.skin-theme-clientpref-os #ronda-toolbar .ui-state-highlight {\n\t\tbackground: var( --background-color-warning-subtle, #2f2610 );\n\t\tborder-color: var( --border-color-subtle, #54595d );\n\t\tcolor: var( --color-base, #eaecf0 );\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-form .ui-state-highlight a,\n\thtml.skin-theme-clientpref-os .ronda-form .ui-state-error a {\n\t\tcolor: var( --color-progressive, #88a3e8 );\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-form .ronda-log .ui-state-error,\n\thtml.skin-theme-clientpref-os .ronda-form .ronda-log .ui-state-highlight {\n\t\tbackground: transparent;\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-form .ronda-log .ui-state-error {\n\t\tcolor: var( --color-error, #fd7865 );\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-form .ui-progressbar {\n\t\tbackground: var( --background-color-neutral, #27292d );\n\t\tborder-color: var( --border-color-subtle, #54595d );\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-form .ui-progressbar-value {\n\t\tbackground: var( --background-color-progressive, #36c );\n\t\tborder-color: var( --background-color-progressive, #36c );\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-dialog .ui-icon,\n\thtml.skin-theme-clientpref-os #ronda-toolbar .ui-icon {\n\t\tfilter: invert( 1 );\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-dialog .ui-button-blue .ui-icon,\n\thtml.skin-theme-clientpref-os .ronda-dialog .ui-button-red .ui-icon {\n\t\tfilter: none;\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-menu.ui-menu .ui-menu-item a {\n\t\tcolor: var( --color-base, #eaecf0 );\n\t}\n\n\thtml.skin-theme-clientpref-os .ronda-menu.ui-menu .ui-menu-item a.ui-state-focus,\n\thtml.skin-theme-clientpref-os .ronda-menu.ui-menu .ui-menu-item a.ui-state-hover {\n\t\tbackground: var( --background-color-interactive-subtle--hover, #3a3d42 );\n\t\tborder-color: var( --border-color-base, #72777d );\n\t\tcolor: var( --color-emphasized, #f8f9fa );\n\t}\n}\n\n/* ------------------------------------------------------------------ *\n * Padrão claro e Padrão escuro: o tema padrão com o modo fixo, qualquer que\n * seja o da wiki. As cores do Ronda vêm das variáveis do Codex; aqui elas são\n * definidas nos elementos do Ronda (barra, janelas, dicas, menus, prévias), e\n * tudo dentro deles as herda. O resto da página segue a wiki, inclusive os\n * links rápidos nas listas e nos diffs.\n * Tema próprio do CSS principal: não carrega arquivo (ronda.THEMES, 3º campo).\n * tests/temas-padrao.test.js confere que toda variável usada aqui está nos dois.\n * ------------------------------------------------------------------ */\n\nhtml.ronda-tema-claro #ronda-toolbar,\nhtml.ronda-tema-claro .ronda-dialog,\nhtml.ronda-tema-claro .ronda-tooltip,\nhtml.ronda-tema-claro .ronda-menu,\nhtml.ronda-tema-claro .ronda-hover-preview,\nhtml.ronda-tema-claro .ronda-overlay {\n\t--color-base: #202122;\n\t--color-subtle: #54595d;\n\t--color-emphasized: #101418;\n\t--color-inverted: #fff;\n\t--color-inverted-fixed: #fff;\n\t--color-progressive: #36c;\n\t--color-destructive: #d73333;\n\t--color-error: #d73333;\n\t--color-success: #14866d;\n\t--color-warning: #886425;\n\t--color-visited: #6a60b0;\n\t--background-color-base: #fff;\n\t--background-color-neutral: #eaecf0;\n\t--background-color-neutral-subtle: #f8f9fa;\n\t--background-color-interactive-subtle--hover: #eaecf0;\n\t--background-color-inverted: #202122;\n\t--background-color-progressive: #36c;\n\t--background-color-progressive-subtle: #eaf3ff;\n\t--background-color-destructive: #d73333;\n\t--background-color-error: #d73333;\n\t--background-color-error-subtle: #fee7e6;\n\t--background-color-warning-subtle: #fef6e7;\n\t--border-color-base: #a2a9b1;\n\t--border-color-subtle: #c8ccd1;\n\t--border-color-muted: #eaecf0;\n\t--border-color-interactive: #72777d;\n\t--border-color-progressive: #36c;\n\t--border-color-warning: #ab7f2a;\n\t--border-color-error: #d73333;\n\tcolor-scheme: light;\n}\n\nhtml.ronda-tema-escuro #ronda-toolbar,\nhtml.ronda-tema-escuro .ronda-dialog,\nhtml.ronda-tema-escuro .ronda-tooltip,\nhtml.ronda-tema-escuro .ronda-menu,\nhtml.ronda-tema-escuro .ronda-hover-preview,\nhtml.ronda-tema-escuro .ronda-overlay {\n\t--color-base: #eaecf0;\n\t--color-subtle: #a2a9b1;\n\t--color-emphasized: #f8f9fa;\n\t--color-inverted: #101418;\n\t--color-inverted-fixed: #fff;\n\t--color-progressive: #88a3e8;\n\t--color-destructive: #fd7865;\n\t--color-error: #fd7865;\n\t--color-success: #2cb491;\n\t--color-warning: #e0b555;\n\t--color-visited: #a799cd;\n\t--background-color-base: #101418;\n\t--background-color-neutral: #27292d;\n\t--background-color-neutral-subtle: #1b1d20;\n\t--background-color-interactive-subtle--hover: #3a3d42;\n\t--background-color-inverted: #f8f9fa;\n\t--background-color-progressive: #36c;\n\t--background-color-progressive-subtle: #1c2440;\n\t--background-color-destructive: #d73333;\n\t--background-color-error: #d73333;\n\t--background-color-error-subtle: #3c1a19;\n\t--background-color-warning-subtle: #2f2610;\n\t--border-color-base: #72777d;\n\t--border-color-subtle: #54595d;\n\t--border-color-muted: #3a3d42;\n\t--border-color-interactive: #72777d;\n\t--border-color-progressive: #88a3e8;\n\t--border-color-warning: #a07c2a;\n\t--border-color-error: #fd7865;\n\tcolor-scheme: dark;\n}\n\n/* Escuro: as mesmas correções do modo escuro da wiki para o jQuery UI (campos, avisos, ícones, menus) */\nhtml.ronda-tema-escuro .ronda-overlay.ui-widget-overlay {\n\tbackground: #000;\n\topacity: 0.6;\n}\n\nhtml.ronda-tema-escuro .ronda-tooltip.ui-tooltip,\nhtml.ronda-tema-escuro .ronda-menu.ui-menu {\n\tbackground: var( --background-color-base, #101418 );\n\tborder-color: var( --border-color-base, #72777d );\n\tcolor: var( --color-base, #eaecf0 );\n}\n\nhtml.ronda-tema-escuro .ronda-dialog .ronda-list.ui-widget-content {\n\tbackground: transparent;\n\tborder-color: var( --border-color-subtle, #54595d );\n\tcolor: inherit;\n}\n\nhtml.ronda-tema-escuro .ronda-form input[ type=\"text\" ],\nhtml.ronda-tema-escuro .ronda-form input[ type=\"number\" ],\nhtml.ronda-tema-escuro .ronda-form textarea,\nhtml.ronda-tema-escuro .ronda-form select {\n\tbackground: var( --background-color-base, #101418 );\n\tborder: 1px solid var( --border-color-interactive, #72777d );\n\tcolor: var( --color-base, #eaecf0 );\n}\n\nhtml.ronda-tema-escuro .ronda-form .ui-state-error,\nhtml.ronda-tema-escuro .ronda-form input.ui-state-error,\nhtml.ronda-tema-escuro .ronda-form select.ui-state-error,\nhtml.ronda-tema-escuro .ronda-form textarea.ui-state-error {\n\tbackground: var( --background-color-error-subtle, #3c1a19 );\n\tborder-color: var( --color-error, #fd7865 );\n\tcolor: var( --color-base, #eaecf0 );\n}\n\nhtml.ronda-tema-escuro .ronda-form .ui-state-highlight,\nhtml.ronda-tema-escuro #ronda-toolbar .ui-state-highlight {\n\tbackground: var( --background-color-warning-subtle, #2f2610 );\n\tborder-color: var( --border-color-subtle, #54595d );\n\tcolor: var( --color-base, #eaecf0 );\n}\n\nhtml.ronda-tema-escuro .ronda-form .ui-state-highlight a,\nhtml.ronda-tema-escuro .ronda-form .ui-state-error a {\n\tcolor: var( --color-progressive, #88a3e8 );\n}\n\nhtml.ronda-tema-escuro .ronda-form .ronda-log .ui-state-error,\nhtml.ronda-tema-escuro .ronda-form .ronda-log .ui-state-highlight {\n\tbackground: transparent;\n}\n\nhtml.ronda-tema-escuro .ronda-form .ronda-log .ui-state-error {\n\tcolor: var( --color-error, #fd7865 );\n}\n\nhtml.ronda-tema-escuro .ronda-form .ui-progressbar {\n\tbackground: var( --background-color-neutral, #27292d );\n\tborder-color: var( --border-color-subtle, #54595d );\n}\n\nhtml.ronda-tema-escuro .ronda-form .ui-progressbar-value {\n\tbackground: var( --background-color-progressive, #36c );\n\tborder-color: var( --background-color-progressive, #36c );\n}\n\nhtml.ronda-tema-escuro .ronda-dialog .ui-icon,\nhtml.ronda-tema-escuro #ronda-toolbar .ui-icon {\n\tfilter: invert( 1 );\n}\n\nhtml.ronda-tema-escuro .ronda-dialog .ui-button-blue .ui-icon,\nhtml.ronda-tema-escuro .ronda-dialog .ui-button-red .ui-icon {\n\tfilter: none;\n}\n\nhtml.ronda-tema-escuro .ronda-menu.ui-menu .ui-menu-item a {\n\tcolor: var( --color-base, #eaecf0 );\n}\n\nhtml.ronda-tema-escuro .ronda-menu.ui-menu .ui-menu-item a.ui-state-focus,\nhtml.ronda-tema-escuro .ronda-menu.ui-menu .ui-menu-item a.ui-state-hover {\n\tbackground: var( --background-color-interactive-subtle--hover, #3a3d42 );\n\tborder-color: var( --border-color-base, #72777d );\n\tcolor: var( --color-emphasized, #f8f9fa );\n}\n\n/* Claro com a wiki no modo escuro: as correções do modo escuro já seguem as variáveis (claras\n   aqui); só os ícones, invertidos por lá, voltam ao normal */\nhtml.ronda-tema-claro .ronda-dialog .ui-icon,\nhtml.ronda-tema-claro #ronda-toolbar .ui-icon {\n\tfilter: none;\n}\n\n/* Avisos de que o usuário já foi notificado (categoria na discussão): esmaecidos, ainda selecionáveis */\n.ronda-dialog .ronda-warn-done > label {\n\topacity: 0.55;\n}\n\n.ronda-dialog .ronda-warn-done.ronda-tag-open > label {\n\topacity: 1;\n}\n\n/* Filtros de abusos: escolha de filtros */\n.ronda-af-access {\n\tmargin: 0 0 0.4em;\n}\n\n.ronda-af-picker {\n\tmax-height: 50vh;\n\toverflow: auto;\n\tmargin-top: 0.5em;\n}\n\n.ronda-af-table {\n\twidth: 100%;\n\tborder-collapse: collapse;\n}\n\n.ronda-af-table th,\n.ronda-af-table td {\n\tpadding: 2px 6px;\n\ttext-align: left;\n\tvertical-align: top;\n\tborder-bottom: 1px solid var( --border-color-subtle, #eaecf0 );\n}\n\n.ronda-af-table td:nth-child( -n+3 ) {\n\twhite-space: nowrap;\n}\n\n.ronda-af-table tr.ronda-af-off {\n\topacity: 0.5;\n}\n\n.ronda-alert-badge-after {\n\tmargin: 0 0 0 0.35em;\n}\n\n/* Detectar VDA: o resultado é o link para a consulta no detector */\n.ronda-vda-pct {\n\tfont-weight: bold;\n}\n\n/* Paleta de comandos */\n.ronda-paleta-busca {\n\tbox-sizing: border-box;\n\twidth: 100%;\n\tpadding: 6px 8px;\n\tfont-size: 1.05em;\n}\n\n.ronda-paleta-lista {\n\tlist-style: none;\n\tmargin: 8px 0 0;\n\tpadding: 0;\n\tmax-height: 50vh;\n\toverflow: auto;\n}\n\n.ronda-paleta-lista li {\n\tdisplay: flex;\n\tjustify-content: space-between;\n\tgap: 1em;\n\tmargin: 0;\n\tpadding: 5px 8px;\n\tborder-radius: 2px;\n\tcursor: pointer;\n}\n\n.ronda-paleta-lista li.ronda-paleta-sel {\n\tcolor: var( --color-inverted, #fff );\n\tbackground: var( --background-color-progressive, #36c );\n}\n\n.ronda-paleta-grupo {\n\topacity: 0.7;\n\tfont-size: 0.85em;\n\twhite-space: nowrap;\n}\n\n.ronda-paleta-lista li.ronda-paleta-vazio {\n\tcursor: default;\n\tfont-style: italic;\n}\n\n/* Avisar: aviso sugerido pela situação (ex.: guerra de edições) */\n.ronda-dialog .ronda-warn-sugerido > label {\n\tfont-weight: bold;\n}\n\n/* Histórico de ações */\n.ronda-hist {\n\tmax-height: 55vh;\n\toverflow: auto;\n\tmargin: 0.5em 0 0 1.2em;\n}\n\n.ronda-hist li {\n\tmargin: 0 0 0.3em;\n}\n\n/* Filas com origens: filtro por origem */\n.ronda-feed-facets {\n\tmargin: 0 0 0.3em;\n\tfont-size: 0.9em;\n}\n\n/* Preferências: abas e busca */\n.ronda-prefs-busca {\n\tbox-sizing: border-box;\n\twidth: 100%;\n\tmargin: 0 0 0.6em;\n}\n\n.ronda-prefs-abas.ui-tabs {\n\tpadding: 0;\n\tborder: 0;\n\tbackground: none;\n}\n\n.ronda-prefs-abas .ui-tabs-panel {\n\tpadding: 0.6em 0.2em 0;\n}\n\n/* Abas, painéis e grupos dentro dos diálogos: o tema do jQuery UI dá a todo\n   .ui-widget-content texto escuro fixo (#222/#333), que some no modo escuro;\n   aqui seguem as cores do diálogo (variáveis do Codex) */\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-dialog-content .ui-widget-content {\n\tcolor: inherit;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-tabs,\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-tabs .ui-tabs-panel {\n\tcolor: inherit;\n\tbackground: transparent;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-tabs .ui-tabs-nav {\n\tbackground: transparent;\n\tborder: 0;\n\tborder-bottom: 1px solid var( --border-color-subtle, #c8ccd1 );\n\tborder-radius: 0;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-tabs .ui-tabs-nav li {\n\tbackground: transparent;\n\tborder: 0;\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-tabs .ui-tabs-nav li a {\n\tcolor: var( --color-base, #202122 );\n}\n\nhtml:not( .ronda-tema-original ) .ronda-dialog .ui-tabs .ui-tabs-nav li.ui-tabs-active a {\n\tcolor: var( --color-progressive, #36c );\n\tbox-shadow: inset 0 -2px 0 var( --color-progressive, #36c );\n}\n\n.ronda-prefs-ajuda {\n\tmargin: 0 0 0.6em;\n\tcolor: var( --color-subtle, #54595d );\n}\n\n.ronda-prefs-oculto {\n\tdisplay: none !important;\n}\n\n/* Buscando: todas as abas de uma vez, sem a navegação nem as frases de ajuda */\n.ronda-prefs-buscando > .ui-tabs-nav,\n.ronda-prefs-buscando .ronda-prefs-ajuda {\n\tdisplay: none;\n}\n\n.ronda-prefs-buscando > .ui-tabs-panel {\n\tdisplay: block !important;\n}\n\n/* Impugnar ER/ESR */\n.ronda-imp-marcacao {\n\tmargin-bottom: 0.6em;\n}\n.ronda-imp-ajuda {\n\tmargin: 0.4em 0;\n\tfont-size: 0.9em;\n}\n.ronda-imp-nota {\n\tmargin: 0.4em 0 0;\n\tfont-style: italic;\n}\n\n/* Novidades por versão (meta-painel e faixa) */\n#ronda-toolbar .ronda-news-version {\n\tmargin-top: 0.3em;\n\tfont-weight: bold;\n}\n#ronda-toolbar .ronda-news-version:first-child {\n\tmargin-top: 0;\n}\n#ronda-toolbar .ronda-news-tag {\n\tmargin-left: 0.4em;\n\tpadding: 0 0.45em;\n\tborder-radius: 0.8em;\n\tbackground: var( --background-color-progressive, #36c );\n\tcolor: var( --color-inverted-fixed, #fff );\n\tfont-size: 0.75em;\n\tvertical-align: middle;\n}\n\n/* Diagnóstico */\n.ronda-diag {\n\tmargin: 0 0 0 1.2em;\n}\n.ronda-diag li {\n\tmargin: 0.15em 0;\n\tword-break: break-word;\n}\n.ronda-diag .ronda-diag-ok::marker {\n\tcolor: var( --color-success, #14866d );\n}\n.ronda-diag .ronda-diag-erro {\n\tcolor: var( --color-error, #d73333 );\n}\n\n/* Impugnar: prazo da ESR */\n.ronda-imp-prazo {\n\tfont-weight: bold;\n}\n\n/* Reverter várias */\n.ronda-many-list {\n\tmax-height: 16em;\n\toverflow-y: auto;\n\tmargin: 0.4em 0;\n\tpadding: 0.3em 0.5em;\n\tborder: 1px solid var( --border-color-base, #a2a9b1 );\n\tborder-radius: 2px;\n}\n.ronda-many-toggle {\n\tfont-size: 0.9em;\n}\n\n#ronda-toolbar .ronda-news-older {\n\tmargin-top: 0.3em;\n\tfont-size: 0.9em;\n}\n\n/* Seta do \"Mais\": não aumenta a altura do botão (o ▾ vem de uma fonte mais alta) */\n#ronda-toolbar .ronda-caret {\n\tdisplay: inline-block;\n\tline-height: 0;\n\tfont-size: 0.85em;\n\tvertical-align: middle;\n}\n\n/* 0.17.0 */\n/* Botões de opção (Recusar ER, prazo do bloqueio) */\n.ronda-radios .ronda-radio {\n\tmargin: 0.15em 0;\n}\n.ronda-radios .ronda-radio input {\n\tmargin-right: 0.4em;\n}\n\n/* Bloqueio e proteção: duração sugerida */\n.ronda-block-sugestao,\n.ronda-protect-sugestao {\n\tmargin-top: 0.3em;\n\tfont-size: 0.9em;\n\tcolor: var( --color-subtle, #54595d );\n}\n\n/* Fila ER: sinais; Minhas propostas: desfecho */\n#ronda-toolbar .ronda-er-sinal {\n\twhite-space: nowrap;\n}\n#ronda-toolbar .ronda-proposta-eliminada {\n\tcolor: var( --color-success, #14866d );\n}\n#ronda-toolbar .ronda-proposta-mantida {\n\tcolor: var( --color-destructive, #d33 );\n}\n\n/* Estatutos: grupos que a conta não pode mudar */\n.ronda-estatutos .ronda-estatuto-travado {\n\topacity: 0.6;\n}\n.ronda-estatutos-log {\n\tmargin: 0.5em 0 0;\n\tfont-size: 0.9em;\n}\n\n/* Investigação (painel do usuário) */\n#ronda-toolbar .ronda-investigacao {\n\twhite-space: normal;\n}\n\n/* Lote parcial: páginas que ficaram de fora, para copiar */\n.ronda-lote-resto {\n\twidth: 100%;\n\tbox-sizing: border-box;\n\tfont-family: monospace;\n}\n\n/* Fila com coluna ao lado (ER: marcadas | marcações removidas) */\n#ronda-toolbar .ronda-fila-colunas {\n\tdisplay: grid;\n\tgrid-template-columns: minmax( 0, 1fr ) minmax( 0, 1fr );\n\tgap: 0 2em;\n}\n\n/* Cada coluna rola sozinha: listas longas não empurram a página */\n#ronda-toolbar .ronda-fila-col-corpo {\n\tmax-height: 60vh;\n\toverflow: auto;\n\toverscroll-behavior: contain;\n\tpadding-right: 0.4em;\n}\n\n#ronda-toolbar .ronda-fila-col-titulo {\n\tfont-weight: bold;\n\tpadding-bottom: 0.3em;\n\tmargin-bottom: 0.4em;\n\tborder-bottom: 1px solid var( --border-color-subtle, #c8ccd1 );\n}\n\n@media ( max-width: 720px ) {\n\t#ronda-toolbar .ronda-fila-colunas {\n\t\tgrid-template-columns: minmax( 0, 1fr );\n\t}\n\n\t#ronda-toolbar .ronda-fila-col + .ronda-fila-col {\n\t\tmargin-top: 1em;\n\t}\n\n\t#ronda-toolbar .ronda-fila-col-corpo {\n\t\tmax-height: 45vh;\n\t}\n}\n\n/* Marcação removida: borda pela gravidade (sem sinal, um sinal, dois ou mais) */\n#ronda-toolbar .ronda-er-removida {\n\tborder-left: 3px solid var( --border-color-progressive, #36c );\n\tpadding: 0.15em 0 0.15em 0.6em;\n\tmargin: 0 0 0.7em;\n\tline-height: 1.5;\n}\n\n#ronda-toolbar .ronda-er-removida-titulo {\n\tfont-weight: bold;\n}\n\n#ronda-toolbar .ronda-er-removida-aviso {\n\tborder-left-color: var( --border-color-warning, #ab7f2a );\n}\n\n#ronda-toolbar .ronda-er-removida-aviso .ronda-er-removida-sinais {\n\tcolor: var( --color-warning, #886425 );\n}\n\n#ronda-toolbar .ronda-er-removida-perigo {\n\tborder-left-color: var( --border-color-error, #d73333 );\n}\n\n#ronda-toolbar .ronda-er-removida-perigo .ronda-er-removida-sinais {\n\tcolor: var( --color-error, #d73333 );\n}\n\n/* #R › Criar redirecionamentos para esta página */\n.ronda-redir-aqui textarea {\n\tmin-height: 7em;\n}\n\n.ronda-redir-sugestao {\n\tmargin: -0.25em 0 0.5em;\n\tfont-size: 0.9em;\n}\n" ).appendTo( 'head' );
( function () {
	var v = $.ui.version.split( '.' ).map( Number ), ok = v[ 0 ] > 1 || ( v[ 0 ] === 1 && v[ 1 ] >= 9 );
	console.log( '[Ronda] jQuery UI ' + $.ui.version + ( ok ? ' (ok)' : ' — precisa da 1.9 ou mais nova' ) );
}() );

/* ===== Ronda-mensagens.js ===== */
/**
 * Ronda — mensagens de interface
 *
 * Todos os textos que o Ronda mostra na interface (botões, dicas, rótulos,
 * diálogos, avisos, registros de progresso), num só lugar. O código usa
 * ronda.msg( 'chave', parâmetros… ); mensagens novas entram aqui, no grupo do
 * arquivo que as usa, com o prefixo dele (core-, patrulha-, paginas-, admin-).
 *
 * Formato:
 *   $1, $2…                        parâmetros, na ordem passada a ronda.msg
 *   {{PLURAL:$1|singular|plural}}  singular para 0 e 1, plural para os demais
 *
 * Não ficam aqui: o conteúdo gravado na wiki (resumos, predefinições, textos de
 * avisos e pedidos) e os catálogos (Ronda-catalogo.js).
 *
 * Para mudar um texto só para você, sem editar este arquivo, no common.js:
 *   window.rondaConfig = { messages: { 'core-fechar': 'Fechar janela' } };
 *
 * Este arquivo roda antes do núcleo (Ronda-core.js).
 */
window.rondaMessages = {
	// Núcleo: barra, diálogos comuns, motivos e preferências
	'core-previa-titulo': 'Prévia da edição em $1',
	'core-previa-sem-mudancas': 'Nenhuma mudança em relação à versão atual.',
	'core-previa-botao': 'Prévia',
	'core-tema-folha': 'Folha de estilo (página desta wiki ou endereço de um site da Wikimedia)',
	'core-tema-folha-dica': 'Ex.: Usuário:Fulano/Tema.css ou https://meta.wikimedia.org/wiki/Usuário:Fulano/Tema.css',
	'core-tema-folha-invalida': 'Use uma página desta wiki ou um endereço de um site da Wikimedia (outros sites não são carregados).',
	'core-tema-base': 'Usar o estilo do Ronda por baixo da folha (desmarcado: só a folha e o jQuery UI)',
	'core-tema-aplicado': 'Tema aplicado.',
	'core-meta-tema': 'Tema:',
	'core-tema': 'Tema (aparência da barra e das janelas)',
	'core-desfazer': 'Desfazer',
	'core-recarregar': 'Recarregar',
	'core-boas-vindas-opcao': 'Mandar mensagem de boas-vindas a $1 (a página de discussão ainda não existe)',
	'core-desfazendo': 'desfazendo…',
	'core-desfazer-uma': 'O Ronda fez 1 edição: $2.',
	'core-desfazer-varias': 'O Ronda fez $1 edições: $2.',
	'core-desfazer-resumo': 'Desfazendo ação feita pelo Ronda',
	'core-desfazer-motivo-criacao': 'Desfazendo criação feita pelo Ronda',
	'core-desfeitas': 'Edições desfeitas: $1.',
	'core-desfazer-falhou': 'Não foi possível desfazer (a página mudou depois): $1.',
	'core-desfazer-outros-editaram': 'Não eliminadas, porque outra pessoa já editou (ou não foi possível conferir todo o histórico): $1.',
	'core-resultado-desconhecido': 'Sem resposta do servidor: a edição pode ter sido gravada. Confira o histórico da página antes de repetir.',
	'core-edicao-captcha': 'A edição não foi gravada: a wiki pediu um captcha. Faça esta edição pelo formulário da página.',
	'core-edicao-recusada': 'A edição não foi gravada ($1).',
	'core-desfazer-criadas': 'Páginas criadas que precisam ser eliminadas por um administrador: $1.',
	'core-erro': 'Erro: $1',
	'core-nome': 'Ronda',
	'core-pdu-nao-elimina': '$1 é a discussão de um usuário que existe: só se eliminam subpáginas de discussão e discussões de usuários que não existem.',
	'core-complementos': 'Complementos',
	'core-barra-em-complementos': 'Em Complementos',
	'core-complementos-dica': 'Botões de outras ferramentas instaladas (complementos do Ronda)',
	'core-complemento-erro': 'O complemento "$1" teve um erro; veja o console do navegador (F12).',
	'core-diag-complementos': 'Complementos',
	'core-blindada': '"$1" é uma página blindada: eliminar, mover e afins não estão disponíveis nela',
	'core-sessao-expirada': 'Você não está mais conectado à sua conta (a sessão expirou ou você saiu em outra aba). Nada foi gravado: entre de novo e repita a ação.',
	'core-sem-aviso-criador-nao-elegivel': 'sem aviso (criador não elegível)',
	'core-aviso-enviado-a': 'aviso enviado a $1',
	'core-fechar': 'Fechar',
	'core-feito': ': feito',
	'core-simulacao-ligada': 'Simulação ligada: nada será gravado na wiki.',
	'core-simulacao-desligada': 'Simulação desligada: as ações voltam a ser gravadas.',
	'core-concluido-com-falhas': 'Terminado, mas $1 {{PLURAL:$1|etapa falhou|etapas falharam}}; veja o registro.',
	'core-tentar-de-novo': 'Tentar de novo ($1)',
	'core-tentando-de-novo': 'Tentando de novo: $1 etapa(s).',
	'core-proxima-da-fila': 'Feito. Próxima da fila ($1/$2) ›',
	'core-descartar-texto': 'Fechar e descartar o texto digitado?',
	'core-descartar': 'Descartar',
	'core-atalho-enviar': 'Atalho: Ctrl+Enter (no Mac, Cmd+Enter)',
	'core-sessao-entrar': 'Entrar (abre numa aba nova)',
	'core-copiar': 'Copiar $1',
	'core-copiado': 'Copiado: $1',
	'core-copiar-falhou': 'Não foi possível copiar. Selecione o texto e use Ctrl+C.',
	'core-outro-motivo': 'Outro motivo',
	'core-detalhes-opcional-digite-para-buscar-um': 'Detalhes (opcional) — digite para buscar um motivo',
	'core-atualizar-lista-de-motivos': 'Atualizar lista de motivos',
	'core-lista-de-motivos-atualizada': 'Lista de motivos atualizada.',
	'core-motivo': 'Motivo',
	'core-detalhes': 'Detalhes',
	'core-limpar': 'Limpar',
	'core-limpar-detalhes': 'Limpar os detalhes',
	'core-outra-duracao': 'Outra duração…',
	'core-nome-versao': 'Ronda $1',
	'core-paginas-editadas': 'Páginas editadas',
	'core-seguir-as-minhas-preferencias-do-mediawiki': 'Seguir as minhas preferências do MediaWiki (padrão)',
	'core-sempre-vigiar': 'Sempre vigiar',
	'core-nao-mudar-a-vigilancia': 'Não mudar a vigilância',
	'core-deixar-de-vigiar': 'Deixar de vigiar',
	'core-prazo-nota': 'Por quanto tempo vigiar as páginas, conforme o tipo de ação. Vale quando a página passa a ser vigiada (acima); uma página que você já vigia sem prazo, ou com prazo mais longo, continua como está.',
	'core-prazo-revert': 'Reversões (Reverter, links rápidos, restaurar versão)',
	'core-prazo-warn': 'Avisos e notificações (discussão do usuário)',
	'core-prazo-tag': 'Marcações (Manutenção, Esboço, Fusão, Redirecionar)',
	'core-prazo-deletion': 'Propostas de eliminação (a página e a discussão criada)',
	'core-prazo-request': 'Pedidos e registros (páginas do domínio Wikipédia)',
	'core-prazo-move': 'Mover, Restaurar e as páginas editadas pelo Desligar',
	'core-prazo-sem-prazo': 'Sem prazo',
	'core-prazo-1-semana': '1 semana',
	'core-prazo-2-semanas': '2 semanas',
	'core-prazo-1-mes': '1 mês',
	'core-prazo-3-meses': '3 meses',
	'core-prazo-6-meses': '6 meses',
	'core-mostrar-o-icone-na-barra': 'Mostrar o ícone na barra',
	'core-barra-intro': 'Escolha a ordem dos botões (▲ ▼) e onde cada um fica: na barra, no menu "Mais" (no fim da barra) ou escondido. Cada botão continua aparecendo só nas páginas em que pode ser usado.',
	'core-barra-grupo-patrulha': 'Patrulha e edição',
	'core-barra-grupo-admin': 'Ações administrativas (à direita da barra)',
	'core-barra-na-barra': 'Na barra',
	'core-barra-no-mais': 'No menu "Mais"',
	'core-barra-escondido': 'Escondido',
	'core-barra-subir': 'Subir',
	'core-barra-descer': 'Descer',
	'core-barra-padrao': 'Voltar à barra padrão',
	'core-barra-mais': 'Mais',
	'core-barra-menos': 'Menos',
	'core-barra-mais-dica': 'Mostrar ou esconder os botões guardados no menu "Mais" (Preferências › Barra)',
	'core-modo-de-simulacao-nada-e-gravado': 'Modo de simulação (nada é gravado)',
	'core-meta-dica': 'Ronda $1 — versão, novidades, preferências, documentação e informar erro',
	'core-meta-versao': 'Versão',
	'core-meta-novidades': 'Novidades',
	'core-meta-rapido': 'Rápido',
	'core-meta-novidades-desta-versao': 'histórico de versões',
	'core-meta-segundo-plano': 'Carregar Informações em segundo plano',
	'core-meta-links-rapidos': 'Links rápidos de reversão',
	'core-meta-preferencias': 'Preferências…',
	'core-meta-documentacao': 'Documentação',
	'core-meta-historico': 'Histórico de versões',
	'core-meta-informar-erro': 'Informar erro',
	'core-novidades-desde': 'Novidades do Ronda, da versão $1 à $2',
	'core-novidades-anteriores': 'Versões anteriores, no histórico de versões',
	'core-atualizar': 'Forçar atualização do Ronda',
	'core-reverter-experiente': 'Links rápidos: confirmar antes de reverter contas com pelo menos N edições ou com o direito de reverter (0 = nunca)',
	'core-rascunho-recuperado': 'Rascunho recuperado: o texto que você tinha digitado voltou.',
	'core-rascunho-descartar': 'Descartar',
	'core-esr-faltam': 'vence em $1 (faltam $2 dias)',
	'core-esr-falta-1': 'vence em $1 (falta 1 dia)',
	'core-esr-hoje': 'vencida hoje ($1)',
	'core-esr-vencida': 'vencida em $1 (há $2 dias)',
	'core-esr-vencida-1': 'vencida em $1 (há 1 dia)',
	'core-diag-titulo': 'Diagnóstico',
	'core-diag-carregamento': 'Carregamento',
	'core-diag-pelo-carregador': 'pelo carregador (Ronda-loader.js)',
	'core-diag-pelo-gadget': 'pelo gadget',
	'core-diag-pelo-gadget-beta': 'pelo gadget, na versão de teste (canal de testes)',
	'core-diag-outro-caminho': 'por outro caminho (console ou teste)',
	'core-diag-arquivos': 'Arquivos executados',
	'core-diag-versoes-misturadas': 'Arquivos de outra versão',
	'core-diag-falhas': 'Arquivos com falha',
	'core-diag-modulos': 'Módulos',
	'core-diag-modulos-valor': '$1 registrados, $2 disponíveis nesta página',
	'core-diag-erros': 'Erros recentes',
	'core-diag-nenhum': 'nenhum',
	'core-diag-simulacao': 'Modo de simulação',
	'core-diag-sim': 'ligado',
	'core-diag-nao': 'desligado',
	'core-diag-publicada': 'Versão publicada',
	'core-diag-verificando': 'Versão publicada: verificando…',
	'core-diag-desatualizado': 'há uma versão mais nova; use "Forçar atualização do Ronda" (ou espere alguns minutos pelo cache da Wikimedia)',
	'core-diag-em-dia': 'em dia',
	'core-diag-nao-consultada': 'não foi possível consultar',
	'core-atualizar-baixando': 'Baixando a versão publicada, sem o cache do navegador…',
	'core-atualizar-falhou': 'Não foi possível baixar os arquivos do Ronda. Tente de novo ou recarregue a página sem cache (Ctrl+Shift+R).',
	'core-atualizar-feito': 'Ronda atualizado: $1 → $2.',
	'core-atualizar-igual': 'Ronda na versão $1, a mais recente que chegou ao seu navegador. Uma versão recém-publicada pode levar alguns minutos para passar pelos servidores de cache da Wikimedia.',
	'core-meta-github': 'Código no GitHub',
	'core-novidades-da-versao': 'Novidades da versão $1 do Ronda',
	'core-novidades-historico': 'histórico completo',
	'core-novidades-selo': 'novo',
	'core-novidades-selo-dica': 'O Ronda foi atualizado para a versão $1: clique para ver as novidades',
	'core-recolher-a-barra': 'Recolher a barra',
	'core-modo-de-simulacao': 'Modo de simulação',
	'core-nao-mostrar-mais': 'Não mostrar mais',
	'core-nao-mostrar-mais-dica': 'Não abrir mais faixas sozinho (boas-vindas e novidades). O meta-painel continua no botão "Ronda".',
	'core-boasvindas-onde-meta': 'Clique em "Ronda", no início desta barra, para abrir as preferências, a documentação e as novidades.',
	'core-relato-titulo': 'Informar erro no Ronda',
	'core-relato-explicacao': 'O relato vai para uma seção nova em ',
	'core-relato-assunto': 'Assunto',
	'core-relato-o-que-aconteceu': 'O que aconteceu',
	'core-relato-titulo-exemplo': 'Ex.: o Mover não mostra o destino',
	'core-relato-texto-exemplo': 'O que você fez, o que esperava e o que aconteceu. A assinatura é acrescentada sozinha.',
	'core-relato-incluir-ambiente': 'Incluir informações técnicas (versão, página, tema, navegador e erros recentes)',
	'core-relato-enviar': 'Enviar',
	'core-relato-resumo': 'Relato de erro do Ronda: $1',
	'core-relato-enviado': 'Relato enviado: ',
	'core-fila-remocoes-bytes': 'Grandes remoções: edições que tiraram pelo menos (bytes)',
	'core-fila-abusos-filtros': 'Filtro de abusos: números dos filtros mostrados (ex.: 3, 17, 42; vazio = todos)',
	'core-fila-er': 'Mostrar a fila Eliminação rápida (as marcadas há mais tempo primeiro, com a regra, e as marcações removidas ao lado)',
	'core-fila-esr': 'Mostrar a fila ESR vencidas (semirrápidas com o prazo esgotado, para quem pode eliminar)',
	'core-fila-desbloqueio': 'Mostrar a fila Pedidos de desbloqueio (para quem pode bloquear)',
	'core-fila-pedidos-protecao': 'Mostrar a fila Pedidos de proteção (para quem pode proteger)',
	'core-fila-pedidos-restauro': 'Mostrar a fila Pedidos de restauro (para quem pode restaurar)',
	'core-fila-pedidos-vandalismo': 'Mostrar a fila Notificações de vandalismo (para quem pode bloquear)',
	'core-fila-pedidos-incidentes': 'Mostrar a fila Notificações de incidentes (para quem pode bloquear)',
	'core-fila-abusos-alerta': 'Filtros com alerta (números; nenhum = sem alertas)',
	'core-fila-abusos-escolher': 'Escolher filtros pela descrição…',
	'core-fila-pequenas-bytes': 'Páginas novas pequenas: páginas com menos de (bytes)',
	'core-fila-contas-dias': 'Páginas novas de contas novas: conta criada há até (dias)',
	'core-fila-contas-edicoes': 'Páginas novas de contas novas: conta com até (edições)',
	'core-pre-carregar-paineis': 'Carregar antes o painel Informações, para abrir pronto',
	'core-pre-carregar-hover': 'Ao passar o mouse no botão (padrão; o básico do usuário já ao abrir a página)',
	'core-pre-carregar-sempre': 'Sempre, logo depois que a página abre (faz consultas em toda página)',
	'core-pre-carregar-nunca': 'Nunca: só ao abrir o painel (nem o básico do usuário)',
	'core-pedir-confirmacao-antes-de-reverter-pelos': 'Pedir confirmação antes de reverter pelos links rápidos',
	'core-abrir-o-avisar-depois-de-reverter': 'Abrir o Avisar depois de "reverter todas"',
	'core-links-rapidos-em-diffs-e-versoes': 'Links rápidos em diffs e versões antigas',
	'core-links-rapidos-no-historico': 'Links rápidos no histórico',
	'core-links-rapidos-nas-contribuicoes': 'Links rápidos nas contribuições',
	'core-links-rapidos-nas-mudancas-recentes': 'Links rápidos nas mudanças recentes',
	'core-links-rapidos-nas-paginas-vigiadas': 'Links rápidos nas páginas vigiadas',
	'core-dias-considerados-para-sugerir-o-nivel': 'Dias considerados para sugerir o nível',
	'core-confirmar-aviso-repetido-em-24-h': 'Confirmar aviso repetido em 24 h ou discussão editada há menos de 1 minuto',
	'core-avisos-experiente': 'Indicar conta experiente com mais de (edições; 0 = não indicar)',
	'core-dominios-onde-o-desligar-remove-ligacoes': 'Domínios onde o Desligar remove ligações (ex.: 0|14)',
	'core-desligar-tambem-no-dominio-da-propria': 'Desligar também no domínio da própria página',
	'core-religar-depois-de-mover': 'Oferecer "Ajustar ligações" depois de mover',
	'core-lote-maximo': 'Ações em lote: máximo de páginas por operação',
	'core-lote-confirmar-a-partir': 'Ações em lote: pedir confirmação a partir de quantas páginas',
	'core-lote-limite': 'Você selecionou $1 páginas. O limite por operação é $2. Processe as $2 primeiras (na ordem da lista) ou volte e ajuste a seleção. Para muitas páginas, peça a um robô.',
	'core-lote-processar-primeiras': 'Processar as $1 primeiras',
	'core-lote-limite-admin': 'Você selecionou $1 páginas. O limite por operação é $2. Como administrador, você pode passar do limite; operações grandes são mais difíceis de conferir e de desfazer.',
	'core-lote-processar-todas': 'Processar todas as $1',
	'core-lote-voltar': 'Voltar e ajustar a seleção',
	'core-lote-resto-titulo': '{{PLURAL:$1|1 página ficou|$1 páginas ficaram}} de fora',
	'core-lote-resto-texto': 'Estas páginas não foram processadas, por causa do limite por operação. Copie a lista para rodar um segundo lote.',
	'core-lote-copiar': 'Copiar',
	'core-lote-copiado': 'Lista copiada.',
	'core-dominios-do-botao-manutencao-ex-0': 'Domínios do botão Manutenção (ex.: 0, 4)',
	'core-er-antiga-dias': 'Alertar ao propor ER para artigo criado há pelo menos (dias; 0 = não considerar)',
	'core-er-antiga-iw': 'Alertar ao propor ER para artigo com pelo menos (interwikis; 0 = não considerar)',
	'core-preferencias-salvas-a-pagina-sera-recarregada': 'Preferências salvas. A página será recarregada.',
	'core-preferencias-restauradas-para-o-padrao': 'Preferências restauradas para o padrão.',
	'core-o-seu-common-js-ou-o': 'O seu common.js (ou o pacote de teste) define window.rondaConfig; esses valores continuam valendo por cima das preferências salvas aqui.',
	'core-preferencias-do-ronda': 'Preferências do Ronda',
	'core-salvar': 'Salvar',
	'core-restaurar-padroes': 'Restaurar padrões',
	'core-cancelar': 'Cancelar',
	'core-simulacao-nada-foi-salvo': 'Simulação: $1$2. Nada foi salvo.',
	'core-exibir-ocultar-a-barra-do-ronda': 'Exibir/ocultar a barra do Ronda',
	'core-configurar-o-ronda': 'Configurar o Ronda',
	'core-recolher-expandir-a-barra': 'Recolher/expandir a barra',
	'core-preferencias': 'Preferências',
	'core-simulacao': 'Simulação',
	'core-pendentes-feitos': 'Edição publicada: avisos e registros enviados.',
	'core-pendentes-falha': 'Edição publicada, mas um aviso ou registro não foi enviado. Confira o Histórico de ações.',
	'core-canal-beta': 'Usar a versão de teste (beta)',
	'core-canal-beta-nota': 'Carrega o canal de testes no lugar da versão estável do gadget: você recebe as novidades antes de todos, mas elas podem ter erros. Vale ao recarregar a página; desmarque para voltar à estável.',
	'core-canal-beta-curto': 'versão de teste',
	'core-teste-selo': 'beta',
	'core-teste-selo-dica': 'Versão de teste ($1): pode ter erros. Veja no meta-painel como voltar à versão estável.',
	'core-teste-aviso-gadget': 'Esta é uma versão de teste: pode ter erros. Para voltar à versão estável, desmarque "Usar a versão de teste (beta)" em Preferências › Geral e recarregue a página.',
	'core-teste-abrir-preferencias': 'Abrir as preferências',
	'core-teste-aviso-script': 'Esta é uma versão de teste, do canal de testes: pode ter erros. Para usar a versão estável, ative o gadget Ronda nas suas preferências e tire a linha do Ronda da sua common.js.',
	'core-teste-ativar-gadget': 'Ativar o gadget',
	'core-teste-editar-common': 'Editar a common.js',
	'core-faixas-mostrar': 'Mostrar as novidades depois de cada atualização (e as boas-vindas)',
	'core-faixas-ligadas': 'As novidades voltam a aparecer depois das atualizações.',
	'core-faixas-desligadas': 'As novidades não abrem mais sozinhas; o selo "novo" continua no nome Ronda.',
	'core-prefs-buscar': 'Buscar uma opção (ex.: vigiar, filtro, atalho)',
	'core-prefs-nada': 'Nenhuma opção com esse texto.',
	'core-prefs-aba-geral': 'Aparência, simulação e o que o Ronda carrega sozinho.',
	'core-prefs-aba-patrulha': 'Como reverter e avisar: confirmações, links rápidos e níveis dos avisos.',
	'core-prefs-aba-vigilancia': 'Se e por quanto tempo vigiar as páginas em que você age.',
	'core-prefs-aba-filas': 'Limites e filtros das filas do botão Filas, e quais filas mostrar.',
	'core-prefs-aba-outros': 'Alertas da eliminação rápida, Desligar e Manutenção.',
	'core-prefs-aba-barra': 'Atalho da paleta de comandos e a ordem e o lugar de cada botão.',
	'core-hist-titulo': 'Histórico de ações',
	'core-hist-ajuda': 'As últimas 50 ações gravadas pelo Ronda com esta conta neste navegador, da mais recente para a mais antiga.',
	'core-hist-vazio': 'Nenhuma ação registrada ainda.',
	'core-hist-limpar': 'Limpar o histórico',
	'core-hist-edicao': 'Edição',
	'core-hist-reversao': 'Reversão',
	'core-hist-eliminacao': 'Eliminação',
	'core-hist-restauro': 'Restauro',
	'core-hist-protecao': 'Proteção',
	'core-hist-bloqueio': 'Bloqueio',
	'core-hist-desbloqueio': 'Desbloqueio',
	'core-hist-mocao': 'Moção',
	'core-hist-patrulha': 'Patrulha',
	'core-paleta-atalho': 'Atalho da paleta de comandos (ex.: Ctrl+K, Ctrl+/, Alt+K; vazio = desligado). Ctrl vale também como Cmd no Mac',
	'core-atalhos-nota': 'Atalhos no diff, como os do MediaWiki (Alt+Shift+tecla; vazio = sem atalho). A, B e os números não colidem com os atalhos do MediaWiki.',
	'core-atalho-reverter': 'Reverter (abre o diálogo)',
	'core-atalho-vandalismo': 'Reverter todas (link rápido)',
	'core-atalho-avisar': 'Avisar',
	'core-atalho-bloqueio': 'Bloquear',
	'core-atalho-info': 'Informações',
	'core-atalho-proxima': 'Próxima da fila',
	'core-paleta-meta': 'Comandos… ($1)',
	'core-paleta-sem-atalho': 'sem atalho',
	'core-paleta-titulo': 'Comandos do Ronda',
	'core-paleta-buscar': 'Um comando, uma página, Usuário:Nome ou um número (↑↓ e Enter)',
	'core-paleta-nada': 'Nada encontrado: nenhum comando nem página com esse nome.',
	'core-paleta-procurando': 'Procurando páginas…',
	'core-paleta-grupo-acoes': 'Ação',
	'core-paleta-grupo-admin': 'Administração',
	'core-paleta-grupo-filas': 'Filas',
	'core-paleta-grupo-ronda': 'Ronda',
	'core-paleta-grupo-temas': 'Tema',
	'core-paleta-fila': 'Filas › $1',
	'core-paleta-tema': 'Tema: $1',
	'core-paleta-grupo-usuario': 'Usuário',
	'core-paleta-grupo-pagina': 'Página',
	'core-paleta-grupo-numero': 'Número',
	'core-paleta-ir': 'Ir para $1',
	'core-paleta-contribuicoes': 'Contribuições de $1',
	'core-paleta-informacoes': 'Informações de $1',
	'core-paleta-avisar': 'Avisar $1',
	'core-paleta-bloquear': 'Bloquear $1',
	'core-paleta-eliminar': 'Eliminar $1',
	'core-paleta-proteger': 'Proteger $1',
	'core-paleta-revisao': 'Ir para a revisão $1',
	'core-paleta-filtro': 'Ir para o filtro de abusos $1',
	'core-paleta-meta-painel': 'Meta-painel',
	'core-paleta-simulacao-ligar': 'Ligar o modo de simulação',
	'core-paleta-simulacao-desligar': 'Desligar o modo de simulação',
	'core-nada-e-gravado-na-wiki-as': 'Nada é gravado na wiki; as escritas aparecem no console',
	'core-boasvindas-texto': 'Boas-vindas ao Ronda! Ele pode ser ajustado ao seu jeito: vigilância das páginas, links de reversão rápida, avisos, simulação e outras opções ficam nas preferências.',
	'core-boasvindas-onde': 'Elas ficam depois em "$1", no menu de ações (aba "Mais").',
	'core-boasvindas-onde-movel': 'Elas ficam depois no link "$1", nesta barra.',
	'core-boasvindas-configurar': 'Configurar em 1 minuto',
	'core-config-titulo': 'Configuração inicial',
	'core-config-oferta': 'Novo: a configuração inicial reúne numa janela as principais escolhas do Ronda (tema, links de reversão, vigilância, filas e simulação), já com a sua configuração atual. Ela fica também no menu "Ronda".',
	'core-config-oferta-botao': 'Revisar a configuração',
	'core-config-intro': 'Algumas escolhas que mudam o que você vê logo de saída. Os valores marcados são os padrões; tudo pode ser mudado depois nas preferências.',
	'core-config-aparencia': 'Aparência',
	'core-config-reversao': 'Reversão',
	'core-config-reversao-nota': 'Mostrar os links rápidos de reversão (reverter, +comentário, reverter todas) em:',
	'core-config-links-diff': 'diffs e versões antigas',
	'core-config-links-history': 'histórico das páginas',
	'core-config-links-contribs': 'contribuições dos usuários',
	'core-config-links-recentchanges': 'mudanças recentes',
	'core-config-links-watchlist': 'páginas vigiadas',
	'core-config-reversao-depois': 'Ao reverter:',
	'core-config-vigilancia': 'Vigilância',
	'core-config-vigilancia-nota': 'O que fazer com as páginas que o Ronda edita por você (reverter, avisar, marcar, propor eliminação). Por quanto tempo vigiar, por tipo de ação, fica nas preferências.',
	'core-config-filas': 'Filas administrativas',
	'core-config-filas-nota': 'Quais mostrar no botão Filas:',
	'core-config-experimentar': 'Experimentar',
	'core-config-experimentar-nota': 'No modo de simulação, nada é gravado: dá para clicar em tudo e ver o que seria feito. Ele é desligado pelo menu "Ronda", no início da barra.',
	'core-config-todas': 'Ver todas as preferências',
	'core-config-salvar': 'Salvar',
	'core-config-padroes': 'Usar os padrões',
	'core-boasvindas-documentacao': 'Documentação',
	'core-boasvindas-entendi': 'Entendi',

	// Patrulha: Reverter, Avisar, Usuário, Listar e reversão rápida
	'patrulha-previa-sem-diff': 'Sem diferença para mostrar.',
	'patrulha-previa-sem-texto': 'Sem texto para mostrar.',
	'patrulha-o-aviso-ja-foi-deixado-nas': 'O aviso "$1" já foi deixado nas últimas 24 horas.',
	'patrulha-a-discussao-do-usuario-foi-editada': 'A discussão do usuário foi editada há menos de um minuto$1.',
	'patrulha-bloqueado-ate': '$1 tem um $3 até $2.',
	'patrulha-bloqueado-indefinido': '$1 tem um $2 sem prazo (indefinido).',
	'patrulha-aviso-bloqueio-total': 'bloqueio total',
	'patrulha-aviso-bloqueio-parcial': 'bloqueio parcial (só em algumas páginas ou domínios)',
	'patrulha-bloqueio-intervalo': 'O bloqueio é do intervalo $1.',
	'patrulha-bloqueio-por': 'Feito por $1.',
	'patrulha-bloqueio-motivo': 'Motivo: $1',
	'patrulha-usuario-experiente': '$1 tem $2 edições (mais de $3), uma conta experiente: um aviso padronizado provavelmente não surtirá efeito. Considere escrever uma mensagem pessoal.',
	'patrulha-nome-oculto': '(nome oculto)',
	'patrulha-contribuicoes': 'contribuições',
	'patrulha-pagina-relacionada-ao-aviso': 'Página relacionada ao aviso',
	'patrulha-filtrar-avisos': 'Filtrar avisos…',
	'patrulha-boas-vindas-sugerido': 'sugerido (discussão ainda não criada)',
	'patrulha-usuario': 'Usuário: ',
	'patrulha-discussao-ainda-nao-criada': ' — discussão ainda não criada',
	'patrulha-reversao': 'Reversão',
	'patrulha-ha-mais-de-50-edicoes-depois': 'Há mais de 50 edições depois da versão da esquerda. Reverta pelo histórico da página.',
	'patrulha-a-versao-da-esquerda-ja-e': 'A versão da esquerda já é a versão atual da página.',
	'patrulha-desfaz-edicao-oes-e-volta-a': 'Desfaz $1 edição(ões) e volta à versão de ',
	'patrulha-reverter-mesmo-assim-desfaz-tambem-as': 'Reverter mesmo assim (desfaz também as edições de $1)',
	'patrulha-depois-da-versao-da-esquerda-tambem': 'Depois da versão da esquerda também editaram: $1.',
	'patrulha-acrescentado-ao-resumo-da-edicao': 'Acrescentado ao resumo da edição',
	'patrulha-comentario-opcional': 'Comentário (opcional)',
	'patrulha-usar-a-reversao-rapida-rollback': 'Usar a reversão rápida (rollback)',
	'patrulha-avisos-opcional': 'Avisos (opcional)',
	'patrulha-avisos': 'Avisos',
	'patrulha-ja-notificado': 'já notificado',
	'patrulha-guerra-aviso': '$1 reverteu $2 vezes em "$3" nas últimas 24 h: possível guerra de edições.',
	'patrulha-guerra-sugerido': 'sugerido ($1 reversões em 24 h)',
	'paginas-info-reversoes': 'Reversões (24 h)',
	'paginas-info-reversoes-guerra': 'possível guerra de edições',
	'patrulha-ja-notificado-dica': 'o usuário já está em $1',
	'patrulha-favoritos': 'Favoritos',
	'patrulha-adicionar-aos-favoritos': 'Adicionar aos favoritos (o aviso passa a aparecer no topo)',
	'patrulha-remover-dos-favoritos': 'Remover dos favoritos',
	'patrulha-pagina': 'Página',
	'patrulha-filtrar': 'Filtrar',
	'patrulha-nivel': 'Nível $1$2',
	'patrulha-ultimo-aviso-desta-serie-em': 'Último aviso desta série: $1, em $2$3.',
	'patrulha-marca-do-ronda': ' (marca do Ronda)',
	'patrulha-marca-da-predefinicao': ' (marca da predefinição)',
	'patrulha-pelo-resumo-da-edicao': ' (pelo resumo da edição)',
	'patrulha-notificar-em-pedido-preenchido': 'Notificar em $1 (pedido preenchido)',
	'patrulha-registrar-pedido-em-wp-pedidos-revisao': 'Registrar pedido em WP:Pedidos/Revisão de nomes de usuário',
	'patrulha-ultimo-aviso-em': ' — último: $1 aviso em $2',
	'patrulha-escolha-ao-menos-um-aviso': 'Escolha ao menos um aviso.',
	'patrulha-previa-titulo': 'Prévia — $1',
	'patrulha-confirmar': 'Confirmar',
	'patrulha-enviar-mesmo-assim': 'Enviar mesmo assim?',
	'patrulha-enviar-mesmo-assim-botao': 'Enviar mesmo assim',
	'patrulha-ha-edicoes-de-outras-pessoas-depois': 'Há edições de outras pessoas depois da versão da esquerda. Confirme para reverter mesmo assim.',
	'patrulha-revertendo': 'Revertendo $1',
	'patrulha-reversao-rapida': 'reversão rápida',
	'patrulha-nada-a-desfazer': 'nada a desfazer',
	'patrulha-patrulhadas-n': '{{PLURAL:$1|$1 edição marcada|$1 edições marcadas}}',
	'patrulha-marcando-como-patrulhada': 'Marcando como patrulhada',
	'patrulha-pedido-de-revisao-do-nome-de': 'Pedido de revisão do nome de usuário',
	'patrulha-notificacao-de-vandalismo': 'Notificação de vandalismo',
	'patrulha-avisando': 'Avisando $1',
	'patrulha-processo-interrompido-a-reversao-falhou-entao': 'Processo interrompido: a reversão falhou, então nenhum aviso foi enviado.',
	'patrulha-concluido': 'Concluído.',
	'patrulha-nao-concluido-veja-o-registro': 'Não concluído; veja o registro.',
	'patrulha-abrir-a-discussao-do-usuario': 'Abrir a discussão do usuário',
	'patrulha-recarregar-a-pagina': 'Recarregar a página',
	'patrulha-abrir-a-pagina': 'Abrir a página',
	'patrulha-reverter-titulo': 'Reverter — ',
	'patrulha-avisar-titulo': 'Avisar — ',
	'patrulha-reverter-botao': 'Reverter',
	'patrulha-reverter-agora': 'Reverter agora',
	'patrulha-reverter-agora-dica': 'Reverte já; depois escolha os avisos com calma e clique em Enviar aviso',
	'patrulha-revertido-agora': 'Revertido. Escolha os avisos e clique em "Enviar aviso".',
	'patrulha-enviar-aviso': 'Enviar aviso',
	'patrulha-previa-botao': 'Prévia',
	'patrulha-experiente-edicoes': '$1 tem $2 edições. Reverter mesmo assim?',
	'patrulha-experiente-reversor': '$1 tem o direito de reverter ($2 edições). Reverter mesmo assim?',
	'patrulha-reverter-mesmo-assim': 'Reverter mesmo assim',
	'patrulha-varias-rotulo': 'Reverter várias',
	'patrulha-varias-dica': 'Reverter, de uma vez, as edições deste usuário que ainda são a versão atual das páginas',
	'patrulha-varias-titulo': 'Reverter várias edições de $1',
	'patrulha-varias-explicacao': '$1 página(s) nesta lista de contribuições ainda têm como versão atual uma edição deste usuário. Cada uma volta à última versão de outra pessoa.',
	'patrulha-varias-todas': 'marcar todas',
	'patrulha-varias-nenhuma-marcada': 'desmarcar todas',
	'patrulha-varias-modo': 'Tipo',
	'patrulha-varias-modo-normal': 'Reverter (resumo padrão)',
	'patrulha-varias-modo-vandalismo': 'Vandalismo (resumo de vandalismo)',
	'patrulha-varias-confirmar': 'Reverter $1 página(s) editada(s) por $2?',
	'patrulha-varias-feito': 'Edições revertidas.',
	'patrulha-varias-com-falhas': 'Algumas páginas não foram revertidas; veja o registro.',
	'patrulha-varias-nenhuma': 'Nenhuma edição deste usuário é a versão atual nas páginas desta lista.',
	'patrulha-proxima': 'Próxima ($1/$2) ›',
	'patrulha-proxima-sem': 'Próxima ›',
	'patrulha-proxima-dica': 'Fila "$1": abrir o próximo item ($2)',
	'patrulha-escalonamento': 'Já recebeu o terceiro aviso de: $1 (últimos $2 dias). Em vez de mais um aviso, o próximo passo costuma ser o bloqueio.',
	'patrulha-escalonamento-notificar': 'Marque o aviso para enviar o pedido já preenchido, ou:',
	'patrulha-ja-recebeu-o-terceiro-aviso-de': 'Já recebeu o terceiro aviso de "$1" na janela de $2 dias. O próximo passo costuma ser o bloqueio. ',
	'patrulha-bloquear': 'Bloquear…',
	'patrulha-notificar-vandalismo': 'Notificar vandalismo',
	'patrulha-nome-de-usuario-ou-ip': 'Nome de usuário ou IP',
	'patrulha-avisar-botao': 'Avisar',
	'patrulha-usuario-a-avisar': 'Usuário a avisar',
	'patrulha-continuar': 'Continuar',
	'patrulha-desfazer-as-edicoes-ate-a-versao': 'Desfazer as edições até a versão da esquerda e, se quiser, avisar o usuário',
	'patrulha-enviar-avisos-ao-usuario-multipla-escolha': 'Enviar avisos ao usuário (múltipla escolha, com nível sugerido)',
	'patrulha-sem-prazo': 'sem prazo',
	'patrulha-ate': 'até $1',
	'patrulha-consultando': 'Consultando…',
	'patrulha-local': 'Local: $1',
	'patrulha-pais': 'País: $1',
	'patrulha-provedor': 'Provedor: $1',
	'patrulha-organizacao': 'Organização: $1',
	'patrulha-asn': 'ASN: $1',
	'patrulha-conexao': 'Conexão: $1',
	'patrulha-tipo': 'Tipo: $1',
	'patrulha-proxy': 'Proxy: $1',
	'patrulha-sem-informacoes-para-este-ip': 'Sem informações para este IP.',
	'patrulha-nao-foi-possivel-consultar': 'Não foi possível consultar: $1',
	'patrulha-o-usuario': 'O usuário ',
	'patrulha-nao-existe': ' não existe.',
	'patrulha-bloqueio-parcial': 'Bloqueio parcial',
	'patrulha-bloqueado': 'Bloqueado',
	'patrulha-por': ' $1, por $2$3',
	'patrulha-travado-globalmente': 'Travado globalmente',
	'patrulha-mais-de': 'mais de ',
	'patrulha-registro': 'Registro: ',
	'patrulha-primeira-edicao': 'Primeira edição: ',
	'patrulha-edicoes': 'Edições: ',
	'patrulha-grupos': 'Grupos: ',
	'patrulha-nenhum-aviso-em-serie': 'nenhum aviso em série',
	'patrulha-a-discussao-nao-existe': 'a discussão não existe',
	'patrulha-conta-global': 'conta global',
	'patrulha-contador-edicoes': 'contador de edições',
	'patrulha-contador-edicoes-dica': 'Edições por domínio, mês e página (XTools)',
	'patrulha-paginas-criadas-xtools': 'páginas criadas (XTools)',
	'patrulha-paginas-criadas-xtools-dica': 'Páginas criadas pela conta, inclusive as eliminadas (XTools)',
	'patrulha-direito-voto': 'direito ao voto',
	'patrulha-direito-voto-dica': 'Confere se a conta pode votar na Wikipédia em português',
	'patrulha-enviar-aviso-acao': 'enviar aviso',
	'patrulha-alterar-bloqueio': 'alterar bloqueio',
	'patrulha-bloqueio-global': 'Bloqueio global$1',
	'patrulha-duracao-indefinido': 'sem prazo',
	'patrulha-duracao-second': '$1 {{PLURAL:$1|segundo|segundos}}',
	'patrulha-duracao-minute': '$1 {{PLURAL:$1|minuto|minutos}}',
	'patrulha-duracao-hour': '$1 {{PLURAL:$1|hora|horas}}',
	'patrulha-duracao-day': '$1 {{PLURAL:$1|dia|dias}}',
	'patrulha-duracao-week': '$1 {{PLURAL:$1|semana|semanas}}',
	'patrulha-duracao-fortnight': '$1 {{PLURAL:$1|quinzena|quinzenas}}',
	'patrulha-duracao-month': '$1 {{PLURAL:$1|mês|meses}}',
	'patrulha-duracao-year': '$1 {{PLURAL:$1|ano|anos}}',
	'patrulha-ocultadas': 'Ocultadas: ',
	'patrulha-ocultadas-suprimidas': ' ($1 suprimidas)',
	'patrulha-ocultadas-dica': 'Edições com conteúdo ou resumo ocultado, entre as 500 mais recentes',
	'patrulha-filtro-impedidas': '$1 {{PLURAL:$1|impedida|impedidas}}',
	'patrulha-filtro-avisos': '$1 {{PLURAL:$1|aviso|avisos}}',
	'patrulha-filtro-so-registro': 'só registro',
	'patrulha-filtro-em': ' em $1 ($2)',
	'patrulha-filtro-ver': 'ver ocorrências',
	'patrulha-revertidas': 'Revertidas: ',
	'patrulha-restaurada-versao-autor-oculto': 'Restaurada a versão $1 (autor oculto)',
	'patrulha-up-situacao': 'Situação',
	'patrulha-up-conta': 'Conta',
	'patrulha-up-bloqueios': 'Bloqueios',
	'patrulha-up-outras-wikis': 'Outras wikis',
	'patrulha-up-verificacao': 'Verificação',
	'patrulha-caso': 'caso em Pedidos a verificadores',
	'patrulha-caso-aberto': 'caso aberto',
	'patrulha-caso-aberto-desde': 'caso aberto (desde $1)',
	'patrulha-caso-encerrado': 'caso encerrado',
	'patrulha-fantoches': 'Fantoches: ',
	'patrulha-fantoches-suspeitos': 'Fantoches suspeitos: ',
	'patrulha-bloqueado-em-n-wikis': 'bloqueado em $1:',
	'patrulha-e-mais-n': 'e mais $1',
	'patrulha-up-contribuicoes': 'Contribuições',
	'patrulha-up-atividade': 'Atividade',
	'patrulha-up-avisos': 'Avisos ($1 d)',
	'patrulha-up-filtro': 'Filtro ($1 d)',
	'patrulha-up-faixa': 'Faixa',
	'patrulha-up-acoes': 'Ações',
	'patrulha-up-ver': 'Ver',
	'patrulha-up-checkuser': 'CheckUser',
	'patrulha-up-ip': 'IP',
	'patrulha-ip': 'IP: ',
	'patrulha-ultimo-bloqueio': 'último $1, por $2$3$4',
	'patrulha-eliminar-as-criadas-n': 'eliminar as criadas ($1)',
	'patrulha-paginas-criadas': 'Páginas criadas: ',
	'patrulha-nao-existe-mais': ' não existe mais',
	'patrulha-nao-existem-mais': ' não existem mais',
	'patrulha-entre-as-200-mais-recentes': ', entre as 200 mais recentes',
	'patrulha-eliminar-as-criadas': 'eliminar as criadas',
	'patrulha-abre-o-lote-com-as-paginas': 'Abre o Lote com as páginas criadas por $1',
	'patrulha-eliminadas': 'Eliminadas: ',
	'patrulha-ultima-edicao': 'Última edição: ',
	'patrulha-7-dias': '7 dias: $1$2',
	'patrulha-dominios': 'Domínios: $1',
	'patrulha-reverter-todas-no-topo': 'reverter todas no topo ($1)',
	'patrulha-registro-de-verificacoes': 'registro de verificações',
	'patrulha-informacoes-do-ip': 'informações do IP',
	'patrulha-consulta-a-ferramenta-de-informacoes-de': 'Consulta a ferramenta de informações de IP da wiki (o acesso fica registrado)',
	'patrulha-carregando-informacoes-de': 'Carregando informações de $1…',
	'patrulha-nao-foi-possivel-obter-as-informacoes': 'Não foi possível obter as informações de $1.',
	'patrulha-usuario-botao': 'Usuário',
	'patrulha-mostrar-ou-esconder-as-informacoes-do': 'Mostrar ou esconder as informações do usuário (registro, edições, grupos, bloqueio, avisos)',
	'patrulha-paginas-vigiadas': 'Páginas vigiadas',
	'patrulha-paginas-vigiadas-alteradas-recentemente': 'Páginas vigiadas alteradas recentemente',
	'patrulha-nenhuma-alteracao-recente': 'Nenhuma alteração recente.',
	'patrulha-mudancas-recentes': 'Mudanças recentes',
	'patrulha-mudancas-recentes-nao-autopatrulhadas-no-dominio': 'Mudanças recentes não autopatrulhadas no domínio principal',
	'patrulha-paginas-novas': 'Páginas novas',
	'patrulha-paginas-novas-ainda-nao-patrulhadas': 'Páginas novas ainda não patrulhadas',
	'patrulha-nenhuma-pagina-nova-nao-patrulhada-que': 'Nenhuma página nova não patrulhada (que não seja redirecionamento) criada no último mês.',
	'patrulha-edicoes-a-revisar': 'Edições a revisar',
	'patrulha-edicoes-nao-patrulhadas-com-grande-chance': 'Edições não patrulhadas que a wiki aponta como provavelmente danosas (as de provável má-fé primeiro)',
	'patrulha-nenhuma-edicao-para-patrulhar-ou-desfazer': 'Nenhuma edição para patrulhar ou desfazer.',
	'patrulha-eliminacao-rapida': 'Eliminação rápida',
	'patrulha-paginas-marcadas-para-eliminacao-rapida': 'Páginas marcadas para eliminação rápida',
	'patrulha-nenhuma-pagina-marcada-para-eliminacao-rapida': 'Nenhuma página marcada para eliminação rápida.',
	'patrulha-fila-er-removidas': 'Marcações removidas',
	'patrulha-fila-er-removidas-dica': 'Páginas que saíram da eliminação rápida sem ser eliminadas (últimos 30 dias): quem tirou a marca, quando e com que resumo',
	'patrulha-er-removida-resumo': 'Resumo:',
	'patrulha-fila-er-removidas-vazia': 'Nenhuma marca de eliminação rápida removida nos últimos 30 dias.',
	'patrulha-er-removida-criador': 'autor',
	'patrulha-er-removida-conta-nova': 'conta nova, $1 edições',
	'patrulha-er-removida-temporaria': 'conta temporária',
	'patrulha-er-removida-ip': 'IP',
	'patrulha-er-removida-diff': 'diff',
	'patrulha-er-removida-via': 'pela edição em $1',
	'patrulha-er-removida-sem-resumo': 'sem resumo',
	'patrulha-boa-fe': '· boa-fé $1',
	'patrulha-carregando': 'Carregando…',
	'patrulha-nao-foi-possivel-obter-a-lista': 'Não foi possível obter a lista "$1".',
	'patrulha-fila-remocoes': 'Grandes remoções',
	'patrulha-fila-remocoes-dica': 'Edições recentes no domínio principal que tiraram pelo menos $1 bytes (sem as reversões e sem as já desfeitas)',
	'patrulha-fila-remocoes-vazia': 'Nenhuma edição recente tirou $1 bytes ou mais.',
	'patrulha-fila-remocoes-nota': 'tirou $1% da página',
	'patrulha-fila-abusos': 'Filtro de abusos',
	'patrulha-fila-abusos-dica': 'Edições recentes que dispararam o filtro de abusos e foram gravadas (os filtros mostrados ficam nas preferências)',
	'patrulha-fila-abusos-vazia': 'Nenhuma edição gravada disparou esses filtros recentemente.',
	'patrulha-fila-abusos-filtro': 'filtro $1',
	'patrulha-fila-alertas': 'Filtros monitorados',
	'patrulha-fila-desbloqueio': 'Pedidos de desbloqueio',
	'patrulha-fila-esr': 'ESR vencidas',
	'patrulha-fila-esr-dica': 'Páginas em eliminação semirrápida com o prazo esgotado, das mais antigas para as mais novas',
	'patrulha-fila-esr-vazia': 'Nenhuma eliminação semirrápida vencida.',
	'patrulha-fila-desbloqueio-dica': 'Pedidos de desbloqueio abertos e as subcategorias (como a dos usuários renomeados aguardando nova análise), os mais antigos primeiro, com a origem de cada um e filtro por origem; "!" quando há pedido novo',
	'patrulha-fila-desbloqueio-vazia': 'Nenhum pedido de desbloqueio aberto.',
	'patrulha-fila-ha': 'há $1',
	'patrulha-fila-todas': 'Todas',
	'patrulha-idade-minutos': 'menos de 1 h',
	'patrulha-idade-horas': '$1 h',
	'patrulha-idade-dias': '$1 dias',
	'patrulha-fila-acao-diff': 'diff',
	'patrulha-fila-acao-reverter': 'reverter',
	'patrulha-fila-acao-avisar': 'avisar',
	'patrulha-link-revertendo': 'revertendo…',
	'patrulha-link-restaurando': 'restaurando…',
	'patrulha-link-restaurar': 'restaurar',
	'patrulha-avisar-depois-dica': 'Abrir o Avisar para $1, com a página já preenchida',
	'patrulha-fila-acao-bloquear': 'bloquear',
	'patrulha-fila-alertas-dica': 'Ocorrências recentes dos filtros com alerta, inclusive as impedidas; "!" quando há ocorrência nova',
	'patrulha-fila-alertas-vazia': 'Nenhuma ocorrência recente nos filtros com alerta.',
	'patrulha-af-monitorar': 'Monitorar este filtro',
	'patrulha-af-deixar-de-monitorar': 'Deixar de monitorar',
	'patrulha-af-monitorar-dica': 'Avisar quando este filtro disparar (Filas › Filtros monitorados); clique de novo para deixar de monitorar',
	'patrulha-af-monitorando': 'Monitorando o filtro $1: você será avisado quando ele disparar.',
	'patrulha-af-nao-monitorando': 'O filtro $1 não é mais monitorado.',
	'patrulha-af-publicos': 'públicos',
	'patrulha-af-privados': 'privados',
	'patrulha-af-protegidos': 'protegidos',
	'patrulha-af-suprimidos': 'suprimidos',
	'patrulha-af-ocultos': 'registros ocultos',
	'patrulha-af-detalhes': 'detalhes privados (IP)',
	'patrulha-af-sem-suprimidos': 'Filtro suprimido: o registro só aparece para supressores.',
	'patrulha-af-sem-privados': 'Filtro privado: o registro pede o direito de ver filtros privados.',
	'patrulha-af-sem-protegidos': 'Filtro protegido: o registro pede acesso às variáveis protegidas.',
	'patrulha-af-sem-acesso': 'Esta conta não vê o registro deste filtro.',
	'patrulha-af-marca-privado': 'privado',
	'patrulha-af-marca-protegido': 'protegido',
	'patrulha-af-marca-suprimido': 'suprimido',
	'patrulha-af-marca-desativado': 'desativado',
	'patrulha-af-buscar': 'Buscar por número ou descrição',
	'patrulha-af-mostrar-desativados': 'Mostrar filtros desativados',
	'patrulha-af-voce-ve': 'Esta conta vê no registro: ',
	'patrulha-af-col-fila': 'Fila',
	'patrulha-af-col-alerta': 'Alerta',
	'patrulha-af-col-descricao': 'Descrição',
	'patrulha-af-nenhum': 'Não foi possível obter a lista de filtros.',
	'patrulha-af-escolher-titulo': 'Filtros de abusos',
	'patrulha-af-escolher-ajuda': 'Fila: filtros mostrados em Filas › Filtro de abusos (nenhum marcado = todos). Alerta: avisa enquanto a wiki está aberta, a cada minuto, quando o filtro dispara. Filtros cujo registro esta conta não vê ficam esmaecidos (a dica diz por quê).',
	'patrulha-af-aplicar': 'Aplicar',
	'patrulha-af-alerta-titulo': 'Filtro de abusos',
	'patrulha-af-alerta-em': ' em $1',
	'patrulha-af-alerta-mais': 'e mais $1',
	'patrulha-af-alerta-fila': 'ver na fila',
	'patrulha-af-alerta-selo': '$1 ocorrência(s) nova(s) nos filtros com alerta',
	'patrulha-fila-pequenas': 'Páginas novas pequenas',
	'patrulha-fila-pequenas-dica': 'Páginas novas no domínio principal que continuam com menos de $1 bytes, sem redirecionamentos, desambiguações e eliminadas (para quem patrulha, só as ainda não patrulhadas)',
	'patrulha-fila-pequenas-nota': 'agora com $1 bytes',
	'patrulha-fila-pequenas-vazia': 'Nenhuma página nova recente com menos de $1 bytes.',
	'patrulha-fila-contas': 'Páginas novas de contas novas',
	'patrulha-fila-contas-dica': 'Páginas novas no domínio principal criadas por contas registradas há até $1 dias e com até $2 edições',
	'patrulha-fila-contas-vazia': 'Nenhuma página nova recente de conta nova.',
	'patrulha-fila-contas-nota': 'conta de $1 {{PLURAL:$1|dia|dias}}, $2 {{PLURAL:$2|edição|edições}}',
	'patrulha-fila-contas-hoje': 'conta criada hoje, $1 {{PLURAL:$1|edição|edições}}',
	'patrulha-fila-contas-ip': 'sem conta (IP)',
	'patrulha-fila-semref': 'Páginas novas sem <ref>',
	'patrulha-fila-semref-dica': 'Páginas novas no domínio principal sem nenhuma tag <ref> no texto (sem as já marcadas para eliminação)',
	'patrulha-fila-semref-vazia': 'Nenhuma página nova recente sem <ref>.',
	'patrulha-listar-rotulo': 'Filas: ',
	'patrulha-listar-botao': 'Filas',
	'patrulha-paginas-vigiadas-mudancas-recentes-paginas-novas': 'Páginas vigiadas, mudanças recentes, páginas novas, edições a revisar e eliminação rápida',
	'patrulha-a-pagina-nao-tem-revisoes': 'a página não tem revisões',
	'patrulha-pagina-nao-encontrada': 'a página "$1" não foi encontrada',
	'patrulha-a-ultima-edicao-e-de-nao': 'a última edição é de $1, não de $2',
	'patrulha-ha-mais-de-50-edicoes-seguidas': 'há mais de 50 edições seguidas de $1',
	'patrulha-todas-as-edicoes-da-pagina-sao': 'todas as edições da página são de $1 (não há versão anterior de outra pessoa)',
	'patrulha-ok': 'OK',
	'patrulha-revertido-edicao-oes': 'revertido ($1 edição(ões))',
	'patrulha-revertida-s-edicao-oes-de-em': 'Revertida(s) $1 edição(ões) de $2 em $3.',
	'patrulha-nao-revertido': 'não revertido: $1',
	'patrulha-nao-foi-possivel-reverter': 'Não foi possível reverter: $1',
	'patrulha-versao-restaurada-log': 'versão restaurada',
	'patrulha-versao-restaurada': 'Versão $1 restaurada.',
	'patrulha-o-conteudo-da-versao-esta-oculto': 'o conteúdo da versão está oculto',
	'patrulha-nao-restaurada': 'não restaurada: $1',
	'patrulha-reverter-comentario': '+comentário',
	'patrulha-ver-diff-da-reversao': 'Ver o diff desta reversão',
	'patrulha-copiar-a-faixa': 'a faixa',
	'patrulha-copiar-o-nome': 'o nome',
	'patrulha-desfazer-propria': 'desfazer',
	'patrulha-desfazer-propria-dica': 'Desfazer só esta edição sua',
	'patrulha-desfazer-propria-diff-dica': 'Desfazer o que este diff mostra (voltar à versão da esquerda)',
	'patrulha-desfazer-criacao': 'esta é a primeira edição da página (não há o que desfazer; para apagar a página, use as propostas de eliminação)',
	'patrulha-diff-mudou': 'O diff mudou desde que estes links apareceram; nada foi feito. Os links foram atualizados para o diff da tela.',
	'patrulha-desfazer-diff-longo': 'a versão da esquerda do diff está antes das últimas $1 edições; para voltar a ela, use "restaurar" na versão da esquerda',
	'patrulha-desfazer-nada': 'a versão da esquerda já é a atual',
	'patrulha-fila-incompleta': 'Lista incompleta: há mais páginas, ou parte das categorias não foi lida.',
	'patrulha-desfazer-mais-novas': '$1 fez mais $2 {{PLURAL:$2|edição|edições}} nesta página depois do que está na tela. Desfazer as $3 edições?',
	'patrulha-pagina-mudou-muito': 'a página mudou desde que esta lista foi aberta; recarregue-a',
	'patrulha-restaurar-nao-vistas': 'Desde que você abriu a página, houve mais $1 {{PLURAL:$1|edição|edições}}, de: $2. Restaurar mesmo assim?',
	'patrulha-restaurar-mesmo-assim': 'Restaurar mesmo assim',
	'patrulha-desfazer-outros': 'Desfazer as $1 edições deste diff? Entre elas há edições de: $2.',
	'patrulha-desfazer-mesmo-assim': 'Desfazer mesmo assim',
	'patrulha-desfazer-cancelado': 'cancelado',
	'patrulha-desfazer-propria-comentario-dica': 'Desfazer esta edição sua com um comentário no resumo',
	'patrulha-desfazer-propria-titulo': 'Desfazer a sua edição em $1',
	'patrulha-desfazendo': 'desfazendo…',
	'patrulha-desfeito-edicao-oes': 'desfeito ($1 edição(ões))',
	'patrulha-desfeita-s-propria-s-em': 'Desfeita(s) $1 edição(ões) sua(s) em $2.',
	'patrulha-reverter-comentario-dica': 'Desfazer só esta edição, com um comentário seu no resumo (de boa-fé, se marcado)',
	'patrulha-reverter-linha-dica': 'Desfazer só esta edição de $1',
	'patrulha-reverter-diff-dica': 'Desfazer o que este diff mostra (voltar à versão da esquerda)',
	'patrulha-reverter-comentario-diff-dica': 'Desfazer o que este diff mostra (voltar à versão da esquerda), com um comentário seu no resumo (de boa-fé, se marcado)',
	'patrulha-comentario-titulo': 'Reverter as edições de $1 com um comentário',
	'patrulha-comentario': 'Comentário',
	'patrulha-comentario-dica': 'Vai no resumo da reversão',
	'patrulha-comentario-bf': 'Edição de boa-fé (usa o resumo de boa-fé)',
	'patrulha-reverter-vandalismo': 'reverter todas',
	'patrulha-reverter-todas-n': 'reverter todas ($1)',
	'patrulha-reverter-todas-dica-n': '{{PLURAL:$1|Reverte a última edição|Reverte as $1 edições seguidas}} de $2$3 e abre o aviso',
	'patrulha-reverter-todas-dica-n-sem-aviso': '{{PLURAL:$1|Reverte a última edição|Reverte as $1 edições seguidas}} de $2$3',
	'patrulha-reverter-todas-bytes': ' (efeito: $1 bytes)',
	'patrulha-reverter-confirmar': 'Reverter as edições de $1 em $2?',
	'patrulha-refazer': 'Refazer',
	'patrulha-refazendo': 'refazendo…',
	'patrulha-refeito': 'refeito',
	'patrulha-nao-refeito': 'Não foi possível refazer: $1',
	'patrulha-reverter-como-vandalismo-e-abrir-o': 'Reverter todas as edições seguidas de $1 e abrir o aviso',
	'patrulha-restaurar-esta-versao': 'Restaurar esta versão',
	// 0.17.0
	'patrulha-ja-revertido': 'Já revertido por $1 (há $2). Confira o histórico antes de reverter de novo.',
	'patrulha-diffs-revertidos': 'Edições revertidas:',
	'patrulha-er-recriada': '{{PLURAL:$1|eliminada antes|eliminada $1 vezes antes}}',
	'patrulha-er-avisado': 'aviso numa discussão de usuário',
	'patrulha-er-sem-aviso': 'sem aviso ao criador',
	'patrulha-er-impugnacao': 'impugnação na discussão',
	'patrulha-er-discussao': 'tem discussão',
	'patrulha-fila-propostas': 'Minhas propostas',
	'patrulha-fila-propostas-dica': 'Páginas que você propôs para eliminação pelo Ronda (ER, ESR e consenso) e o desfecho de cada uma',
	'patrulha-fila-propostas-vazia': 'Nenhuma proposta registrada.',
	'patrulha-proposta-eliminada': 'eliminada',
	'patrulha-proposta-em-analise': 'em análise',
	'patrulha-proposta-mantida': 'mantida',
	'patrulha-proposta-pe': 'consenso',
	'patrulha-fila-pedidos-vazia': 'Nenhum pedido sem resposta.',
	'patrulha-pedido-sem-data': 'sem data',
	'patrulha-up-estatutos': 'estatutos',
	'patrulha-up-estatutos-dica': 'Atribuir ou remover estatutos (os que a sua conta pode alterar)',
	'patrulha-cu-adicionar': 'adicionar à investigação',
	'patrulha-cu-retirar': 'retirar da investigação',
	'patrulha-cu-adicionar-dica': 'Guarda a conta neste navegador para abrir uma investigação com várias contas juntas (até $1; a lista some em 7 dias)',
	'patrulha-cu-contas': 'investigação: {{PLURAL:$1|1 conta|$1 contas}}',
	'patrulha-cu-abrir': 'abrir',
	'patrulha-cu-limpar': 'limpar',

	// Páginas: Manutenção, ER, ESR, Consenso, Mover, #R, Esboço, Fusão, Busca, PetScan, Informações, Pedido e Não assinou
	'paginas-vda-verificar': 'verificar',
	'paginas-vda-verificar-dica': 'Compara o texto com os links externos da página (rápido e sem gastar a cota de buscas)',
	'paginas-vda-web': 'buscar na web',
	'paginas-vda-web-dica': 'Também procura cópias na web por um buscador. Use quando precisar: a cota é de cerca de mil buscas por dia, dividida com todas as wikis',
	'paginas-vda-relatorio': 'relatório completo',
	'paginas-vda-verificando': 'verificando os links… (pode levar meio minuto)',
	'paginas-vda-buscando': 'buscando na web… (pode levar um ou dois minutos)',
	'paginas-vda-resultado': '$1% — $2',
	'paginas-vda-suspeito': 'cópia suspeita',
	'paginas-vda-possivel': 'cópia possível',
	'paginas-vda-nenhum': 'sem indício de cópia',
	'paginas-vda-so-links': 'só links da página: $1 fonte(s)',
	'paginas-vda-com-web': 'com busca na web: $1 fonte(s)',
	'paginas-vda-cache': ', resultado guardado pela ferramenta',
	'paginas-vda-erro': 'não foi possível verificar: $1',
	'paginas-vda-demorou': 'a ferramenta demorou demais; tente o relatório completo',
	'paginas-vda-indisponivel': 'a ferramenta não respondeu',
	'paginas-vda-propor': 'propor eliminação',
	'paginas-vda-sem-fontes': 'nenhuma fonte comparada: a ferramenta não conseguiu ler nenhum link externo da página',
	'paginas-vda-sem-fontes-web': 'nenhuma fonte comparada: a busca não achou páginas para comparar',
	'paginas-vda-tente-web': 'buscar na web',
	'paginas-vda-via': '— via',
	'paginas-vda-abrir-consulta': 'Abrir esta consulta no detector, com as partes iguais destacadas',
	'paginas-vda-credito': 'Earwig\'s Copyvio Detector, de The Earwig',
	'paginas-info-recriacao': 'Recriação',
	'paginas-info-recriada': 'recriada: já foi eliminada em $1',
	'paginas-info-recriada-alerta': 'recriação ainda não patrulhada: a página já foi eliminada em $1',
	'paginas-info-recriada-curto': 'Recriação de página eliminada, ainda não patrulhada',
	'paginas-info-recriada-proteger': 'se for eliminada de novo, considere proteger contra criação',
	'paginas-info-parecidas': 'Parecidas',
	'paginas-info-fundir': 'fundir',
	'paginas-info-redirecionar-para': 'redirecionar para',
	'paginas-elim-botao': 'Propor eliminação',
	'paginas-elim-dica': 'Propor a eliminação desta página: rápida, semirrápida ou por consenso',
	'paginas-elim-titulo': 'Propor eliminação: $1',
	'paginas-elim-rapida': 'Rápida',
	'paginas-elim-semirrapida': 'Semirrápida',
	'paginas-elim-consenso': 'Por consenso',
	'paginas-elim-rapida-desc': 'Para casos evidentes, enquadrados numa regra. Um administrador avalia em pouco tempo.',
	'paginas-elim-semirrapida-desc': 'Para problemas que podem ser corrigidos: a página fica marcada por alguns dias antes da decisão.',
	'paginas-elim-consenso-desc': 'Abre uma discussão com a comunidade, em Wikipédia:Páginas para eliminar.',
	'paginas-elim-continuar': 'Continuar',
	'paginas-elim-escolha': 'Escolha o tipo de proposta.',
	'paginas-detectar-vda': 'Detectar VDA',
	'paginas-detectar-vda-dica': 'compara o texto com a web no detector de cópia (abre numa aba nova)',
	'paginas-sugeridas': 'Sugeridas para esta página',
	'paginas-usadas-recentemente': 'Usadas recentemente',
	'paginas-sug-sem-fontes': 'nenhuma referência no texto',
	'paginas-sug-sem-notas': 'há fontes no fim, mas nenhuma nota no texto',
	'paginas-sug-mais-notas': 'seções sem referência: $1',
	'paginas-sug-uma-fonte': 'só uma referência',
	'paginas-sug-formatar-referencias': 'referência só com o endereço (URL)',
	'paginas-sug-sem-categorias': 'nenhuma categoria visível',
	'paginas-sug-poucas-ligacoes': 'só $1 ligação(ões) interna(s)',
	'paginas-sug-sem-secoes': 'texto longo sem seções',
	'paginas-sug-sem-introducao': 'começa direto numa seção, sem introdução',
	'paginas-sug-desambiguacoes': '$1 ligação(ões) para páginas de desambiguação',
	'paginas-marcacoes-salvas-mas-acao-oes-posterior': 'Marcações salvas, mas $1 ação(ões) posterior(es) falharam.',
	'paginas-filtrar-marcacoes': 'Filtrar marcações…',
	'paginas-presentes-na-pagina-desmarque-para-remover': 'Presentes na página — desmarque para remover',
	'paginas-outras': 'Outras',
	'paginas-avisar-o-criador-da-pagina-quando': 'Avisar o criador da página quando aplicável (ex.: Sem fontes, Sem categoria)',
	'paginas-nenhuma-marcacao-do-catalogo-encontrada-na': 'Nenhuma marcação do catálogo encontrada na introdução.',
	'paginas-nenhuma-alteracao-em-relacao-ao-estado': 'Nenhuma alteração em relação ao estado atual da página.',
	'paginas-marcacoes-aplicadas-ao-texto-publique-a': 'Marcações aplicadas ao texto. Publique a edição para salvar.',
	'paginas-marcacoes-atualizadas': 'Marcações atualizadas.',
	'paginas-a-versao-atual-da-pagina-ja': 'A versão atual da página já está nesse estado.',
	'paginas-manutencao-titulo': 'Manutenção — $1',
	'paginas-aplicar': 'Aplicar',
	'paginas-atualizar-nomes-alternativos': 'Atualizar nomes alternativos',
	'paginas-manutencao-botao': 'Manutenção',
	'paginas-adicionar-ou-remover-predefinicoes-de-manutencao': 'Adicionar ou remover predefinições de manutenção',
	'paginas-a-pagina-ja-tem-uma-marcacao': 'a página já tem uma marcação de eliminação',
	'paginas-conflito-de-edicao': 'conflito de edição',
	'paginas-a-pagina-nao-existe-mais': 'a página não existe mais',
	'paginas-marcando': 'Marcando $1',
	'paginas-aviso-ao-criador': 'Aviso ao criador',
	'paginas-sera-enviado-ao-publicar-a-edicao': 'será enviado ao publicar a edição',
	'paginas-marca-inserida-no-texto-publique-a': 'Marca inserida no texto. Publique a edição para salvar.',
	'paginas-a-marcacao-nao-foi-feita-veja': 'A marcação não foi feita; veja o registro.',
	'paginas-escolha-a-regra': 'Escolha a regra…',
	'paginas-er-mais-uma-regra': 'Outra regra',
	'paginas-er-mais-uma-regra-dica': 'A página se enquadra em mais de uma regra: marca com {{ER-múltipla}} (basta uma regra valer)',
	'paginas-er-tirar-regra': 'Tirar esta regra',
	'paginas-observacao-para-quem-for-eliminar-opcional': 'Observação para quem for eliminar (opcional)',
	'paginas-aviso-de-eliminacao-rapida-aviso-er': 'Aviso de eliminação rápida (Aviso-ER)',
	'paginas-imp-rotulo': 'Impugnar $1',
	'paginas-imp-dica': 'Impugnar a proposta de eliminação rápida ou semirrápida (tira a marcação, com justificativa)',
	'paginas-imp-titulo': 'Impugnar $1: $2',
	'paginas-imp-titulo-retirar': 'Retirar a sua proposta de $1: $2',
	'paginas-imp-marcada-por': 'Marcada por',
	'paginas-imp-motivo': 'Justificativa',
	'paginas-imp-motivo-opcional': 'Motivo (opcional)',
	'paginas-imp-motivo-dica': 'Por que a proposta não vale, apontando as políticas ou recomendações que permitem a página (vai no resumo)',
	'paginas-imp-motivo-retirar': 'Vai no resumo',
	'paginas-imp-politicas': 'Veja:',
	'paginas-imp-sem-melhorias': 'Você não editou a página desde a marcação. Sem melhorias significativas, a política recomenda considerar fortemente a eliminação por consenso em vez da impugnação.',
	'paginas-imp-avisar': 'Avisar quem propôs ($1)',
	'paginas-imp-avisar-endosso': 'Avisar também $1 (mexeu na proposta depois da marcação, por exemplo para endossá-la)',
	'paginas-imp-no-texto': 'Marcação de $1 tirada do texto. Publique a edição para concluir (os avisos marcados vão depois).',
	'paginas-imp-discussao': 'Publicar a justificativa também na discussão da página',
	'paginas-imp-botao': 'Impugnar',
	'paginas-imp-botao-retirar': 'Retirar',
	'paginas-imp-resumo': 'Impugnação de $1',
	'paginas-imp-resumo-retirar': 'Proposta de $1 retirada por quem a fez',
	'paginas-imp-titulo-discussao': 'Impugnação da $1',
	'paginas-imp-titulo-aviso': 'Impugnação da $1 de [[$2]]',
	'paginas-imp-texto-aviso': 'Olá, $1. A proposta de $2 de [[$3]] foi impugnada',
	'paginas-imp-resumo-aviso': 'Aviso: impugnação de $1 em [[$2]]',
	'paginas-imp-feita': 'Marcação de $1 impugnada.',
	'paginas-imp-retirada': 'Proposta de $1 retirada.',
	'paginas-imp-nao-esta-no-texto': 'A marcação de $1 não está no texto desta página (pode vir de uma predefinição incluída nela).',
	'paginas-nao-remova-a-marcacao-aviso-nao': 'Não remova a marcação (Aviso-não remova)',
	'paginas-nao-avisar': 'Não avisar',
	'paginas-aviso-a-mais': 'Aviso a mais',
	'paginas-nenhum': '(nenhum)',
	'paginas-nivel-sugerido': 'nível sugerido',
	'paginas-nivel-n': 'nível $1',
	'paginas-favoritos': 'Favoritos',
	'paginas-o-redirecionamento-tem-afluente-s-confira': 'O redirecionamento tem $1 afluente(s). Confira antes de propor R1 — ',
	'paginas-ver-lista': 'ver lista',
	'paginas-regra': 'Regra',
	'paginas-observacao': 'Observação',
	'paginas-pagina-proposta-para-eliminacao-rapida': 'Página proposta para eliminação rápida.',
	'paginas-eliminacao-rapida': 'Eliminação rápida — $1',
	'paginas-propor': 'Propor',
	'paginas-outro-sem-assunto': 'Outro (sem assunto)',
	'paginas-justificativa-a-assinatura-e-acrescentada-automa': 'Justificativa. A assinatura é acrescentada automaticamente.',
	'paginas-ma-traducao-esr-matrad': 'Má tradução (ESR-matrad)',
	'paginas-codigo-da-lingua-de-origem-ex': 'Código da língua de origem, ex.: en, es',
	'paginas-assunto': 'Assunto',
	'paginas-lingua-de-origem': 'Língua de origem',
	'paginas-justificativa-esr-arquivo': 'Justificativa (ESR-arquivo)',
	'paginas-justificativa': 'Justificativa',
	'paginas-avisar-o-criador-aviso-esr': 'Avisar o criador (Aviso-ESR)',
	'paginas-comentario': 'Comentário',
	'paginas-pagina-proposta-para-eliminacao-semirrapida': 'Página proposta para eliminação semirrápida.',
	'paginas-eliminacao-semirrapida': 'Eliminação semirrápida — $1',
	'paginas-ja-tem-marcacao-aviso': 'A página já tem uma marcação de eliminação.',
	'paginas-er': 'ER',
	'paginas-er-antiga': 'Atenção: este artigo $1. A eliminação rápida é para casos evidentes; se o problema for vandalismo ou uma edição recente, considere restaurar uma versão anterior.',
	'paginas-er-antiga-idade': 'existe desde $1 ($2)',
	'paginas-er-antiga-iw': 'tem $1 {{PLURAL:$1|interwiki|interwikis}}',
	'paginas-er-antiga-e': ' e ',
	'paginas-er-antiga-historico': 'Ver o histórico',
	'paginas-ha-anos': 'há $1 {{PLURAL:$1|ano|anos}}',
	'paginas-ha-meses': 'há $1 {{PLURAL:$1|mês|meses}}',
	'paginas-ha-dias': 'há $1 {{PLURAL:$1|dia|dias}}',
	'paginas-hoje': 'hoje',
	'paginas-propor-a-eliminacao-rapida-desta-pagina': 'Propor a eliminação rápida desta página',
	'paginas-esr': 'ESR',
	'paginas-propor-a-eliminacao-semirrapida-desta-pagina': 'Propor a eliminação semirrápida desta página',
	'paginas-arquivando-pedido-de-eliminacao': 'Arquivando pedido de eliminação',
	'paginas-o-modelo-da-discussao-nao-tem': 'o modelo da discussão não tem o comentário esperado ("… canceladas -->")',
	'paginas-ha-mais-de-30-discussoes-arquivadas': 'há mais de 30 discussões arquivadas',
	'paginas-a-pagina-ja-existe': 'a página já existe',
	'paginas-justificativa-da-eliminacao-nao-precisa-assinar': 'Justificativa da eliminação. Não precisa assinar.',
	'paginas-titulo-de-outra-pagina-para-incluir': 'Título de outra página para incluir na mesma discussão',
	'paginas-incluir': 'Incluir',
	'paginas-avisar-os-criadores-das-paginas': 'Avisar os criadores das páginas',
	'paginas-retirar': 'Retirar',
	'paginas-titulo-invalido': 'título inválido',
	'paginas-a-pagina-nao-existe': 'a página não existe',
	'paginas-dominio-nao-permitido': 'domínio não permitido',
	'paginas-a-pagina-ja-esta-na-proposta': 'a página já está na proposta',
	'paginas-sera-criada': 'Será criada ',
	'paginas-proposta-conjunta-opcional': 'Proposta conjunta (opcional)',
	'paginas-discussao-anterior-de': 'Discussão anterior de $1',
	'paginas-arquivada-em': 'arquivada em $1',
	'paginas-criando': 'Criando $1',
	'paginas-redirecionando': 'Redirecionando $1',
	'paginas-criador-de': 'Criador de $1',
	'paginas-processo-interrompido-a-discussao-mestra-nao': 'Processo interrompido: a discussão mestra não pôde ser preparada.',
	'paginas-proposta-de-eliminacao-criada': 'Proposta de eliminação criada.',
	'paginas-a-proposta-nao-foi-concluida-veja': 'A proposta não foi concluída; veja o registro.',
	'paginas-abrir-a-discussao': 'Abrir a discussão',
	'paginas-eliminacao-por-consenso': 'Eliminação por consenso — $1',
	'paginas-propor-eliminacao': 'Propor eliminação',
	'paginas-consenso': 'Consenso',
	'paginas-propor-a-eliminacao-por-consenso-desta': 'Propor a eliminação por consenso desta página (e de outras na mesma discussão)',
	'paginas-o-destino-ja-existe-e-voce': 'o destino já existe e você não pode eliminá-lo',
	'paginas-o-destino-ja-existe': 'o destino já existe',
	'paginas-o-destino-e-igual-a-origem': 'o destino é igual à origem',
	'paginas-o-titulo-de-destino-esta-protegido': 'o título de destino está protegido contra criação',
	'paginas-novo-titulo-sem-o-dominio': 'Novo título, sem o domínio',
	'paginas-mover-tambem-a-pagina-de-discussao': 'Mover também a página de discussão',
	'paginas-criar-um-redirecionamento': 'Criar um redirecionamento',
	'paginas-suprimir-redirecionamento-da-pagina-de-discussao': 'Suprimir redirecionamento da página de discussão',
	'paginas-eliminar-o-destino-antes-de-mover': 'Eliminar o destino antes de mover (R2)',
	'paginas-pe-aberta': 'Já existe uma discussão de eliminação desta página, criada em $1, que não está marcada como encerrada (sem {{Nomeação concluída}} nem a categoria de propostas encerradas). Não abra outra: se a marcação foi removida, restaure-a. Discussão: ',
	'paginas-pe-anterior-existe': ' já existe (criada em $1) e está encerrada. Ela pode ser arquivada numa subpágina para abrir a nova proposta.',
	'paginas-pe-anterior-arquivar': 'Arquivar $1 numa subpágina (/1, /2…) e abrir a nova',
	'paginas-pe-anterior-confirme': 'Já existe uma discussão de eliminação encerrada desta página. Marque a opção de arquivá-la para abrir a nova.',
	'paginas-avisos-nao-enviados': 'A página foi alterada, mas estas mensagens não foram enviadas: $1.',
	'paginas-etapa-anterior-falhou': 'não foi feito, porque uma etapa anterior desta página falhou',
	'paginas-pe-existe-interrompido': 'já existe uma discussão de eliminação; nada foi arquivado',
	'paginas-pe-existe-extra': '$1 já tem uma discussão de eliminação ($2) e não pode entrar numa proposta conjunta.',
	'paginas-confirmo-eliminar-destino': 'Confirmo: "$1" tem conteúdo ou histórico próprio e deve ser eliminada pela R2',
	'paginas-marque-a-confirmacao': 'O destino "$1" tem conteúdo ou histórico próprio. Para eliminá-lo, marque também a caixa de confirmação.',
	'paginas-confira-o-destino': 'O destino já existe. Confira a situação dele no formulário antes de mover.',
	'paginas-eliminar-tambem-a-discussao-do-destino': 'Eliminar também a discussão do destino (R2)',
	'paginas-principal': '(Principal)',
	'paginas-esta-livre': '$1 está livre.',
	'paginas-e-um-redirecionamento': 'é um redirecionamento$1',
	'paginas-e-uma-pagina-com-conteudo': 'é uma página com conteúdo',
	'paginas-com-mais-de-uma-edicao': ', com mais de uma edição',
	'paginas-com-uma-edicao': ', com uma edição',
	'paginas-ja-existe': ' já existe: $1.$2',
	'paginas-so-quem-pode-eliminar-paginas-pode': ' Só quem pode eliminar páginas pode mover para cá.',
	'paginas-o-destino-nao-e-um-redirecionamento': 'O destino não é um redirecionamento de uma só edição para esta página. Só elimine se tiver certeza; a eliminação pede uma segunda confirmação.',
	'paginas-tambem-ja-existe': ' também já existe.$1',
	'paginas-a-discussao-nao-sera-movida': ' A discussão não será movida.',
	'paginas-destino': 'Destino: $1.',
	'paginas-novo-titulo': 'Novo título',
	'paginas-a-pagina-de-discussao-do-usuario': 'A página de discussão do usuário não é movida junto com a página de usuário.',
	'paginas-o-destino-ja-existe-marque-eliminar': 'O destino já existe. Marque "Eliminar o destino antes de mover" ou escolha outro título.',
	'paginas-o-destino-ja-existe-sem-direito': 'O destino já existe e você não pode eliminá-lo. Escolha outro título ou peça a eliminação (R2).',
	'paginas-eliminando-r2': 'Eliminando $1 (R2)',
	'paginas-movendo-para': 'Movendo $1 para $2',
	'paginas-a-discussao-nao-sera-movida-ja': 'A discussão não será movida: $1 já existe.',
	'paginas-feito': '$1: feito',
	'paginas-pagina-movida': 'Página movida.',
	'paginas-a-mocao-nao-foi-concluida-veja': 'A moção não foi concluída; veja o registro.',
	'paginas-abrir-a-pagina-movida': 'Abrir a página movida',
	'paginas-ajustar-ligacoes': 'Ajustar ligações…',
	'paginas-mover-titulo': 'Mover — $1',
	'paginas-mover-botao': 'Mover',
	'paginas-mover-esta-pagina-para-outro-titulo': 'Mover esta página para outro título',
	'paginas-pagina-de-destino': 'Página de destino',
	'paginas-motivo-obrigatorio-em-categorias': 'Motivo (obrigatório em categorias)',
	'paginas-motivo-opcional': 'Motivo (opcional)',
	'paginas-redirecionamento-feito': 'Redirecionamento feito.',
	'paginas-todo-o-conteudo-atual-da-pagina': 'Todo o conteúdo atual da página será substituído pelo redirecionamento.',
	'paginas-redirecionar-para': 'Redirecionar para',
	'paginas-redirecionar': 'Redirecionar',
	'paginas-tema-ex-biografia-geografia-vazio-esboco': 'Tema, ex.: biografia, geografia (vazio = esboço genérico)',
	'paginas-ja-existe-um-esboco-nesta-pagina': 'Já existe um esboço nesta página.',
	'paginas-esboco-adicionado': 'Esboço adicionado.',
	'paginas-esboco-titulo': 'Esboço — $1',
	'paginas-marcar': 'Marcar',
	'paginas-pagina-que-permanecera': 'Página que permanecerá',
	'paginas-pagina-que-sera-fundida-com-a': 'Página que será fundida com a de cima',
	'paginas-marcando-f-de': 'Marcando $1 (f-de)',
	'paginas-marcando-f-com': 'Marcando $1 (f-com)',
	'paginas-proposta-de-fusao-adicionada': 'Proposta de fusão adicionada.',
	'paginas-fusao': 'Fusão',
	'paginas-propor-fusao': 'Propor fusão',
	'paginas-buscar-fontes': 'Buscar fontes',
	'paginas-eliminada-em': 'Eliminada em ',
	'paginas-info-nao-existe': 'A página não existe.',
	'paginas-referencias': 'referências',
	'paginas-ja-proposta-para-eliminacao': 'já proposta para eliminação',
	'paginas-nunca-proposta-para-eliminacao': 'nunca proposta para eliminação',
	'paginas-tamanho': 'Tamanho',
	'paginas-qualidade': 'Qualidade',
	'paginas-ultima-edicao': 'Última edição',
	'paginas-vigilantes': 'Vigilantes',
	'paginas-poucos-ou-nenhum': 'poucos ou nenhum',
	'paginas-edicoes-eliminadas': 'Edições eliminadas',
	'paginas-registros': 'Registros',
	'paginas-visualizacoes': 'Visualizações',
	'paginas-mais-informacoes': 'Mais informações',
	'paginas-info-situacao': 'Situação',
	'paginas-info-protecao': 'Proteção',
	'paginas-info-criacao': 'Criação',
	'paginas-info-edicoes': 'Edições',
	'paginas-info-conteudo': 'Conteúdo',
	'paginas-info-manutencao': 'Manutenção',
	'paginas-info-ligacoes': 'Ligações',
	'paginas-info-patrulha': 'Patrulha',
	'paginas-info-publico': 'Público',
	'paginas-ja-eliminada-em': 'já eliminada; última vez em ',
	'paginas-info-sem-protecao': 'sem proteção',
	'paginas-info-registro': 'registro',
	'paginas-info-por': ' por ',
	'paginas-info-eliminacao': '$1 eliminação',
	'paginas-info-eliminacoes': '$1 eliminações',
	'paginas-info-restauro': ', $1 restauro',
	'paginas-info-restauros': ', $1 restauros',
	'paginas-info-discussao-pe': 'discussão de eliminação',
	'paginas-info-ainda-ligada': 'ainda há ligações para cá no domínio principal',
	'paginas-info-sem-ligacoes': 'nenhuma ligação do domínio principal',
	'paginas-info-criada-por': 'por ',
	'paginas-info-em': ' em $1',
	'paginas-info-total': 'Total: ',
	'paginas-info-editores': 'Editores: $1$2',
	'paginas-info-ips': ' ($1 IPs)',
	'paginas-info-qualidade-auto': 'estimada automaticamente: $1',
	'paginas-info-qualidade-auto-dica': 'Critérios do quadro "Parâmetros de qualidade" verificados automaticamente; a avaliação oficial é feita por editores',
	'paginas-info-qualidade-criterios': 'ver critérios',
	'paginas-info-qualidade-falta': 'para a $1 falta: $2',
	'paginas-qualidade-titulo': 'Parâmetros de qualidade',
	'paginas-qualidade-estimada': 'Qualidade estimada',
	'paginas-qualidade-nivel': 'Qualidade $1',
	'paginas-qualidade-meta': 'meta: $1',
	'paginas-qualidade-nota': 'Estimativa automática, baseada no quadro "Parâmetros de qualidade". Contagens de referências, imagens e parágrafos são aproximadas; a avaliação oficial é feita por editores. Referência:',
	'paginas-qualidade-nota-aproximada': 'Estimativa automática, baseada no quadro "Parâmetros de qualidade". Como o painel não foi aberto na versão atual do artigo, referências e imagens foram contadas no wikitexto, de forma mais aproximada. Referência:',
	'paginas-info-referencias': '{{PLURAL:$1|1 referência|$1 referências}}',
	'paginas-info-marcacoes': '$1: $2',
	'paginas-info-esr': 'Em eliminação semirrápida: $1',
	'paginas-info-nenhuma-marcacao': 'nenhuma marcação',
	'paginas-info-afluentes-principal': 'afluentes no domínio principal',
	'paginas-info-orfa': 'órfã (sem afluentes no domínio principal)',
	'paginas-info-linguas': 'em {{PLURAL:$1|outra língua|$1 outras línguas}}',
	'paginas-info-interwikis': 'interwikis',
	'paginas-info-sem-wikidata': 'sem item ligado no Wikidata',
	'paginas-info-procurar-wikidata': 'procurar',
	'paginas-info-wikidata-nao-registrado': 'a página ainda não registrou o item;',
	'paginas-info-purgar': 'purgar',
	'paginas-info-nova-nao-patrulhada': 'página nova não patrulhada',
	'paginas-info-marcar-patrulhada': 'marcar como patrulhada',
	'paginas-info-patrulhada': 'patrulhada',
	'paginas-info-edicoes-nao-patrulhadas': '{{PLURAL:$1|1 edição não patrulhada|$1 edições não patrulhadas}}',
	'paginas-info-tudo-patrulhado': 'tudo patrulhado',
	'paginas-info-visualizacoes': '$1 visualizações em 30 dias',
	'paginas-info-historico': 'histórico',
	'paginas-nao-foi-possivel-obter-as-informacoes': 'Não foi possível obter as informações da página.',
	'paginas-segunda-pagina': 'Página 2',
	'paginas-ocultar-o-nome-no-pedido': 'Ocultar o nome no pedido',
	'paginas-argumentacao': 'Argumentação',
	'paginas-nao-precisa-assinar': '$1 Não precisa assinar.',
	'paginas-pedido-enviado': 'Pedido enviado.',
	'paginas-pedido': 'Pedido',
	'paginas-tipo-de-pedido': 'Tipo de pedido',
	'paginas-enviar-pedido': 'Enviar pedido',
	'paginas-quem-deixou-de-assinar': 'Quem deixou de assinar',
	'paginas-data-do-comentario-opcional': 'Data do comentário (opcional)',
	'paginas-nao-assinou': 'Não assinou',
	'paginas-data': 'Data',
	'paginas-inserir': 'Inserir',
	'paginas-redirecionar-para-outro-titulo': 'Transformar a página num redirecionamento, ou criar redirecionamentos para ela',
	'paginas-marcar-o-artigo-como-esboco': 'Marcar o artigo como esboço',
	'paginas-propor-a-fusao-desta-pagina-com': 'Propor a fusão desta página com outra',
	'paginas-busca': 'Busca',
	'paginas-opcoes-para-a-busca-de-fontes': 'Opções para a busca de fontes',
	'paginas-petscan-redirecionamentos': 'incluir redirecionamentos',
	'paginas-petscan-subcategorias': 'Subcategorias:',
	'paginas-petscan-dominios': 'Domínios:',
	'paginas-petscan-so-esta': 'só esta categoria',
	'paginas-petscan-niveis': 'até $1 nível(is)',
	'paginas-petscan-ns-artigos': 'artigos',
	'paginas-petscan-ns-anexos': 'artigos e anexos',
	'paginas-petscan-ns-categorias': 'categorias',
	'paginas-petscan-ns-todos': 'todos',
	'paginas-petscan-grupo-manutencao': 'Manutenção',
	'paginas-petscan-grupo-tamanho': 'Tamanho',
	'paginas-petscan-grupo-dados': 'Wikidata e imagem',
	'paginas-petscan-grupo-tempo': 'Criação e edição',
	'paginas-petscan': 'PetScan',
	'paginas-procurar-paginas-nesta-categoria-com-o': 'Procurar páginas nesta categoria com o PetScan',
	'paginas-informacoes': 'Informações',
	'paginas-informacoes-sobre-a-pagina-ou-usuario': 'Informações sobre a página e, em páginas de usuário e contribuições, sobre o usuário',
	'paginas-info-usuario': 'Usuário: $1',
	'paginas-info-pagina': 'Página: $1',
	'paginas-redirecionar-botao': 'Redirecionar',
	'paginas-redir-modo': 'O que fazer',
	'paginas-redir-modo-para': 'Transformar esta página num redirecionamento para outra',
	'paginas-redir-modo-aqui': 'Criar redirecionamentos para "$1"',
	'paginas-redir-aqui-titulo': 'Redirecionamentos para $1',
	'paginas-redir-aqui-info': 'Cada título abaixo vira um redirecionamento para "$1". Títulos que já existem ficam como estão. Até $2 por vez.',
	'paginas-redir-aqui-rotulo': 'Títulos',
	'paginas-redir-aqui-titulos': 'Um título por linha',
	'paginas-redir-aqui-sugestao': 'Sugestão:',
	'paginas-redir-aqui-botao': 'Criar redirecionamentos',
	'paginas-redir-aqui-criado': 'criado',
	'paginas-redir-aqui-ja-redireciona': 'já redireciona para cá',
	'paginas-redir-aqui-redireciona-outra': 'já existe, como redirecionamento para "$1"; não mexido',
	'paginas-redir-aqui-existe': 'já existe; não mexido',
	'paginas-redir-aqui-invalido': 'título inválido',
	'paginas-redir-aqui-nada': 'Nenhum redirecionamento a criar: todos os títulos já existem ou são inválidos.',
	'paginas-redir-aqui-feito': '$1 redirecionamento(s) criado(s).',
	'paginas-redir-aqui-ver': 'Ver os redirecionamentos',
	'paginas-informacoes-sobre-a-pagina': 'Informações sobre a página',
	'paginas-fazer-um-pedido-sobre-uma-pagina': 'Fazer um pedido sobre uma página ou um usuário',
	// 0.17.0
	'paginas-pedido-diffs': 'Incluir as edições revertidas do usuário (diffs dos últimos 7 dias)',
	'paginas-rec-rotulo': 'Recusar ER',
	'paginas-rec-dica': 'Recusar a eliminação rápida: retira a marcação, com o motivo, e pode abrir em seguida a ESR ou o consenso',
	'paginas-rec-titulo': 'Recusar a eliminação rápida de $1',
	'paginas-rec-motivo-dica': 'Por que a regra não se aplica',
	'paginas-rec-depois': 'Depois',
	'paginas-rec-so-recusar': 'Só recusar',
	'paginas-rec-esr': 'Propor a eliminação semirrápida (ESR)',
	'paginas-rec-consenso': 'Propor a eliminação por consenso (PE)',
	'paginas-rec-botao': 'Recusar',
	'paginas-rec-feita': 'Eliminação rápida recusada.',
	'paginas-rec-resumo': 'Eliminação rápida recusada ($1)',
	'paginas-rec-titulo-discussao': 'Recusa de eliminação rápida',
	'paginas-rec-titulo-aviso': 'Eliminação rápida recusada: $1',
	'paginas-rec-texto-aviso': 'Olá, $1. A proposta de eliminação rápida de [[$2]] (regra $3) foi recusada',
	'paginas-rec-resumo-aviso': 'Aviso: eliminação rápida de [[$1]] recusada',

	// Administração: Eliminar, Desligar, Proteger, Bloquear, Restaurar e Lote
	'admin-marcada-para-eliminacao-rapida-pela-regra': 'Marcada para eliminação rápida pela regra $1.$2',
	'admin-marcada-para-eliminacao-rapida-pelas-regras': 'Marcada para eliminação rápida pelas regras $1 (basta uma valer). O motivo traz todas; ajuste nos detalhes se for eliminar por uma só.',
	'admin-a-regra-nao-foi-encontrada-no': ' A regra não foi encontrada no menu de motivos; informe-a nos detalhes.',
	'admin-a-pagina-esta-em-eliminacao-semirrapida': 'A página está em eliminação semirrápida ou por consenso. Verifique o processo antes de eliminar.',
	'admin-afluentes-transclusoes': 'Afluentes: $1 · Transclusões: $2$3 — ',
	'admin-usos-do-ficheiro': ' · Usos do ficheiro: $1',
	'admin-eliminar-tambem-a-pagina-de-discussao': 'Eliminar também a página de discussão',
	'admin-eliminar-tambem-a-pdu': 'Eliminar também a discussão do usuário (PDU)',
	'admin-eliminar-tambem-redirecionamento-s-para-esta': 'Eliminar também $1 redirecionamento(s) para esta página$2',
	'admin-remover-as-ligacoes-afluentes-depois-abre': 'Remover as ligações afluentes depois (abre o Desligar)',
	'admin-pagina-eliminada': 'Página eliminada.',
	'admin-redirecionamento-s-eliminado-s': '$1 redirecionamento(s) eliminado(s)$2',
	'admin-falharam': '; falharam: $1',
	'admin-eliminar-titulo': 'Eliminar $1',
	'admin-eliminar-botao': 'Eliminar',
	'admin-a-pagina-nao-existe-talvez-ja': 'A página não existe (talvez já tenha sido eliminada).',
	'admin-nao-foi-possivel-carregar-os-motivos': 'Não foi possível carregar os motivos de eliminação; use o campo de detalhes.',
	'admin-eliminar-esta-pagina': 'Eliminar esta página',
	'admin-motivo-opcional-vai-no-sumario': 'Motivo (opcional), vai no sumário',
	'admin-pagina-s-ligam-a': ' página(s) ligam a "',
	'admin-dominios': ' (domínios: ',
	'admin-revise-antes-de-continuar': '). Revise antes de continuar.',
	'admin-selecionar-todas': ' Selecionar todas',
	'admin-ligacao-nao-encontrada-no-texto-provavelmente': ' — ligação não encontrada no texto (provavelmente vem de predefinição)',
	'admin-via-aviso': '$1 página(s) recebem a ligação só por predefinição: o texto delas não tem a ligação, então ficam de fora.',
	'admin-via-nenhuma': 'Nenhuma destas páginas tem a ligação no próprio texto: todas a recebem por predefinição.',
	'admin-via-corrija': 'Para mudar a ligação, edite a predefinição:',
	'admin-via-de': ' — vem de',
	'admin-via-predefinicao': ' — vem de uma predefinição',
	'admin-erro': ' — erro: $1',
	'admin-de-pagina-s-editada-s': '$1 de $2 página(s) editada(s).',
	'admin-desligar-titulo': 'Desligar $1',
	'admin-remover-ligacoes': 'Remover ligações',
	'admin-religar-titulo': 'Religar: $1 → $2',
	'admin-religar-botao': 'Trocar ligações',
	'admin-religar-manter-texto': 'Manter o texto exibido ([[Antigo]] vira [[Novo|Antigo]])',
	'admin-religar-redirecionamento': ' (redirecionamento)',
	'admin-religar-sumario': 'Religar: [[$1]] → [[$2]] (página movida)',
	'admin-religar-nada': 'Nenhuma página liga a "$1".',
	'admin-religar-confirmar': 'Trocar as ligações em $1 páginas?',
	'admin-desligar-confirmar': 'Remover as ligações em $1 páginas?',
	'admin-religar-info-com-redirecionamento': '$1 página(s) ligam a "$2". Como ficou um redirecionamento, as ligações continuam funcionando: vêm marcados só os redirecionamentos (que viraram duplos) e as predefinições. Discussões começam desmarcadas. Até $3 páginas por vez.',
	'admin-religar-info-sem-redirecionamento': '$1 página(s) ligam a "$2". Como não ficou redirecionamento, essas ligações estão vermelhas e vêm todas marcadas (menos as discussões). Até $3 páginas por vez.',
	'admin-nenhuma-pagina-liga-a-esta-nos': 'Nenhuma página liga a esta nos domínios configurados.',
	'admin-desligar-botao': 'Desligar',
	'admin-remover-as-ligacoes-de-outras-paginas': 'Remover as ligações de outras páginas para esta',
	'admin-todos-os-usuarios': 'Todos os usuários',
	'admin-edicao-e-mocao-ligadas-mudar-uma': 'Edição e moção ligadas: mudar uma muda a outra. Clique para separar.',
	'admin-edicao-e-mocao-separadas-clique-para': 'Edição e moção separadas. Clique para ligar (a moção passa a seguir a edição).',
	'admin-acao': 'Ação',
	'admin-nivel': 'Nível',
	'admin-duracao': 'Duração',
	'admin-protecao-atual': 'Proteção atual: $1',
	'admin-manter': 'Manter ($1)',
	'admin-ex-2-weeks': 'Ex.: 2 weeks',
	'admin-protecao-em-cascata-protege-as-paginas': 'Proteção em cascata (protege as páginas transcluídas)',
	'admin-a-cascata-exige-um-destes-niveis': 'A cascata exige um destes níveis de edição: $1.',
	'admin-protecao-aplicada': 'Proteção aplicada.',
	'admin-proteger-titulo': 'Proteger $1',
	'admin-proteger-botao': 'Proteger',
	'admin-alterar-a-protecao-desta-pagina': 'Alterar a proteção desta página',
	'admin-nao-notificar': 'Não notificar',
	'admin-bloqueado-sem-acesso-a-discussao': 'Bloqueado (sem acesso à discussão)',
	'admin-bloqueado-disc-com-acesso-a-discussao': 'Bloqueado-disc (com acesso à discussão)',
	'admin-bloqueado-cpv-conta-para-vandalismo': 'Bloqueado-CPV (conta para vandalismo)',
	'admin-proxy': 'Proxy',
	'admin-simulacao-notificacao-de-bloqueio-de-nada': 'Simulação: notificação de bloqueio de $1. Nada foi salvo.',
	'admin-ex-3-days-2027-01-01': 'Ex.: 3 days, 2027-01-01',
	'admin-pagina-1-pagina-2-ate-10': 'Página 1|Página 2 (até 10)',
	'admin-numeros-dos-dominios-ex-0-10': 'Números dos domínios, ex.: 0|10',
	'admin-impedir-a-criacao-de-contas': 'Impedir a criação de contas',
	'admin-impedir-tambem-as-contas-registradas-que': 'Impedir também as contas registradas que usam este IP',
	'admin-impedir-a-edicao-pelos-ips-usados': 'Impedir a edição pelos IPs usados pela conta (bloqueio automático)',
	'admin-impedir-o-envio-de-e-mail': 'Impedir o envio de e-mail',
	'admin-impedir-a-edicao-da-propria-pagina': 'Impedir a edição da própria página de discussão',
	'admin-ocultar-o-nome-de-usuario': 'Ocultar o nome de usuário',
	'admin-outra-duracao': 'Outra duração',
	'admin-paginas': 'Páginas',
	'admin-dominios-rotulo': 'Domínios',
	'admin-multibloqueio-info': 'Este alvo já tem {{PLURAL:$1|um bloqueio|$1 bloqueios}}. Escolha se quer alterar ou remover {{PLURAL:$1|esse bloqueio|um deles}}, ou acrescentar outro, que vale junto.',
	'admin-multibloqueio-escolha': 'O que fazer',
	'admin-multibloqueio-descricao': '$1 ($2, por $3, expira: $4; motivo: $5)',
	'admin-multibloqueio-alterar': 'Alterar o bloqueio $1',
	'admin-multibloqueio-remover': 'Remover o bloqueio $1',
	'admin-multibloqueio-grupo-alterar': 'Alterar',
	'admin-multibloqueio-grupo-remover': 'Desbloquear',
	'admin-desbloquear': 'Desbloquear',
	'admin-desbloquear-titulo': 'Desbloquear ',
	'admin-desbloqueio-motivo': 'Motivo do desbloqueio',
	'admin-desbloqueio-motivo-exemplo': 'Opcional',
	'admin-desbloqueado': 'Bloqueio #$1 de $2 removido. ',
	'admin-multibloqueio-novo': 'Acrescentar um novo bloqueio ({{PLURAL:$1|o atual continua|os atuais continuam}} valendo)',
	'admin-multibloqueio-adicionar': 'Acrescentar bloqueio',
	'admin-multibloqueio-total': 'total',
	'admin-multibloqueio-sem-prazo': 'sem prazo',
	'admin-multibloqueio-parcial': 'parcial',
	'admin-ja-coberto-por-bloqueio-de-intervalo': 'Já coberto por bloqueio de intervalo: $1.',
	'admin-alvo': 'Alvo',
	'admin-opcoes': 'Opções',
	'admin-notificar-o-usuario': 'Notificar o usuário',
	'admin-foi-bloqueado': '$1 foi bloqueado. ',
	'admin-ver-registro': 'Ver registro',
	'admin-bloqueado-sem-notificacao': '$1 foi bloqueado, mas a notificação na discussão não foi enviada: $2',
	'admin-usuario-notificado': 'Usuário notificado.',
	'admin-alterar-bloqueio-de': 'Alterar bloqueio de ',
	'admin-bloquear-titulo': 'Bloquear ',
	'admin-alterar-bloqueio': 'Alterar bloqueio',
	'admin-bloquear-botao': 'Bloquear',
	'admin-bloquear-este-usuario-ou-ip': 'Bloquear este usuário ou IP',
	'admin-reversor-limites': 'Como reversor, você pode bloquear IPs e contas não confirmadas por até 24 horas, por vandalismo. Bloqueios fora desses limites são considerados abuso da ferramenta.',
	'admin-reversor-confirmado': 'Como reversor, você não pode bloquear $1: a conta é confirmada. Se for o caso, notifique os administradores.',
	'admin-reversor-notificar-vandalismo': 'Notificar vandalismo',
	'admin-reversor-notificar-incidente': 'Notificar incidente',
	'admin-restaurar-tambem-a-pagina-de-discussao': 'Restaurar também a página de discussão',
	'admin-nao-ha-edicoes-eliminadas-desta-pagina': 'Não há edições eliminadas desta página.',
	'admin-pagina-restaurada': 'Página restaurada.',
	'admin-restaurar-titulo': 'Restaurar — $1',
	'admin-edicao-oes-eliminada-s': ' edição(ões) eliminada(s)',
	'admin-eliminada-em-por': '; eliminada em $1 por $2$3',
	'admin-escolher-edicoes': 'escolher edições',
	'admin-restaurar-botao': 'Restaurar',
	'admin-ligacoes-desta-pagina': 'Ligações desta página',
	'admin-paginas-desta-categoria': 'Páginas desta categoria',
	'admin-paginas-criadas-por': 'Páginas criadas por $1',
	'admin-paginas-com-um-prefixo': 'Páginas com um prefixo',
	'admin-lista-digitada': 'Lista digitada',
	'admin-carregar-paginas': 'Carregar páginas',
	'admin-lote-filtros': 'Filtros',
	'admin-lote-filtro-dominios': 'Domínios',
	'admin-lote-filtro-manter': 'Manter só os títulos que contêm',
	'admin-lote-filtro-manter-exemplo': 'ex.: (desambiguação)',
	'admin-lote-filtro-remover': 'Tirar os títulos que contêm',
	'admin-lote-filtro-remover-exemplo': 'ex.: /Arquivo',
	'admin-lote-filtro-regex': 'Usar expressões regulares',
	'admin-lote-filtro-outra-lista': 'Comparar com outra lista',
	'admin-lote-filtro-outra-tirar': 'Tirar as páginas que estão nesta lista',
	'admin-lote-filtro-outra-manter': 'Manter só as páginas que também estão nesta lista',
	'admin-lote-filtro-outra-lista-exemplo': 'Um título por linha',
	'admin-lote-filtro-contagem': '$1 de $2 páginas passam pelos filtros.',
	'admin-eliminar-tambem-as-paginas-de-discussao': 'Eliminar também as páginas de discussão (exceto discussões de usuário)',
	'admin-eliminar-tambem-as-pdus': 'Eliminar também as discussões de usuário (PDU) das páginas de usuário',
	'admin-indefinida': 'Indefinida',
	'admin-edicao-ou-criacao-se-nao-existir': 'Edição (ou criação, se não existir)',
	'admin-mocao': 'Moção',
	'admin-prefixo-com-o-dominio-ex-predefinicao': 'Prefixo (com o domínio, ex.: Predefinição:Info/)',
	'admin-um-titulo-por-linha-ate-50': 'Um título por linha (até 500)',
	'admin-nenhuma-pagina-encontrada': 'Nenhuma página encontrada.',
	'admin-nao-existe': ' (não existe)',
	'admin-escolha-ao-menos-uma-pagina': 'Escolha ao menos uma página.',
	'admin-lote-escolha-o-nivel': '— escolha —',
	'admin-pagina-mudou-confirmar': 'A página foi editada depois que este diálogo foi aberto (a marcação ou o conteúdo podem ter mudado). Eliminar mesmo assim?',
	'admin-reversor-so-altera-os-proprios': 'Reversores só podem alterar bloqueios feitos por eles mesmos; para os demais, acrescente um novo bloqueio ou faça um pedido aos administradores.',
	'admin-lote-remover-protecao': 'Remover proteção (todos os usuários)',
	'admin-lote-confirmar-eliminar': 'Eliminar {{PLURAL:$1|1 página|$1 páginas}}?',
	'admin-lote-confirmar-restaurar': 'Restaurar {{PLURAL:$1|1 página|$1 páginas}}?',
	'admin-lote-confirmar-proteger': 'Alterar a proteção de {{PLURAL:$1|1 página|$1 páginas}}?',
	'admin-eliminando': 'Eliminando ',
	'admin-restaurando': 'Restaurando ',
	'admin-protegendo': 'Protegendo ',
	'admin-lote-lista-parcial': 'Lista parcial: há mais páginas do que as $1 carregadas aqui.',
	'admin-lote-concluido': 'Lote concluído.',
	'admin-lote-interrompido-veja-o-registro': 'Lote interrompido; veja o registro.',
	'admin-lote': 'Lote',
	'admin-lote-pdu': 'Ficaram fora (discussões de usuários que existem): $1',
	'admin-lote-blindadas': 'Páginas blindadas, fora da eliminação: $1',
	'admin-origem': 'Origem',
	'admin-executar': 'Executar',
	'admin-restaurar-esta-pagina-eliminada': 'Restaurar esta página eliminada',
	'admin-eliminar-restaurar-ou-proteger-varias-paginas': 'Eliminar, restaurar ou proteger várias páginas de uma vez',
	// 0.17.0
	'admin-prazo-definido': 'Prazo definido (menu abaixo)',
	'admin-prazo-indeterminado': 'Prazo indeterminado',
	'admin-prazo-indeterminado-rotulo': 'indefinido',
	'admin-duracao-sugerida': 'Sugerido: $1 (bloqueios anteriores: $2)',
	'admin-protecao-sugerida': 'Sugerido: $1, por $2 (proteções anteriores: $3)',
	'admin-ocultar-rotulo': 'Ocultar',
	'admin-ocultar-dica': 'Ocultar (ou suprimir) a versão nova deste diff',
	'admin-ocultar-titulo': 'Ocultar a versão $1',
	'admin-ocultar-revisao-info': 'Versão $1, de $2.',
	'admin-ocultar-o-que': 'Ocultar',
	'admin-ocultar-conteudo': 'Conteúdo da versão',
	'admin-ocultar-resumo': 'Resumo da edição',
	'admin-ocultar-usuario': 'Nome de usuário ou IP',
	'admin-ocultar-suprimir': 'Suprimir (oculto também dos administradores)',
	'admin-ocultar-nada': 'Escolha pelo menos uma coisa para ocultar.',
	'admin-ocultar-botao': 'Ocultar',
	'admin-ocultar-falhou': 'A versão $1 não foi ocultada: $2',
	'admin-ocultar-feito': 'Versão $1 ocultada.',
	'admin-ocultar-suprimida': 'Versão $1 suprimida.',
	'admin-estatutos-titulo': 'Estatutos de $1',
	'admin-estatutos-grupos': 'Grupos que a sua conta pode alterar',
	'admin-estatutos-atual': '(atual)',
	'admin-estatutos-nao-atribui': 'A sua conta não pode atribuir este estatuto',
	'admin-estatutos-nao-remove': 'A sua conta não pode remover este estatuto',
	'admin-estatutos-motivo': 'Motivo',
	'admin-estatutos-motivo-dica': 'Ex.: aprovado no pedido; link do pedido',
	'admin-estatutos-mensagem': 'Deixar a mensagem de boas-vindas ao estatuto na discussão ({{Novo …}})',
	'admin-estatutos-especial': 'Abrir Especial:Permissões',
	'admin-estatutos-botao': 'Salvar estatutos',
	'admin-estatutos-nenhum': 'A sua conta não pode alterar nenhum estatuto.',
	'admin-estatutos-sem-mudanca': 'Nada mudou.',
	'admin-estatutos-feito': 'Estatutos de $1 alterados.',
	'admin-estatutos-mudaram': 'Os estatutos de $1 foram alterados por outra pessoa desde que o diálogo abriu. Feche e abra de novo.',
	'admin-estatutos-resumo-mensagem': 'Notificação de mudança de estatutos',
	'admin-estatutos-mensagem-falhou': 'Os estatutos foram alterados, mas a mensagem na discussão não foi publicada.'
};

/* ===== Ronda-core.js ===== */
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

/* ===== Ronda-catalogo.js ===== */
/**
 * Ronda — catálogo de marcações de manutenção
 *
 * Portado de MediaWiki:Gadget-fastbuttons.js/buttonsList.js (fastb.buttons.maintenance).
 * Campos:
 *   id          identificador interno
 *   group       grupo (quadro) no diálogo de Manutenção
 *   label       texto da opção
 *   title       dica
 *   template    nome real da predefinição depois de salva (usado para detectar;
 *               os redirecionamentos para ela são resolvidos pela API)
 *   action      código inserido (pode ter subst:)
 *   extra       texto fixo acrescentado antes de }} (ex.: data)
 *   params      [ { name, label, required, external } ] — campos exibidos ao marcar;
 *               external = não vai para a predefinição (uso em etapa seguinte)
 *   groupable   false = nunca entra em {{Múltiplos problemas}}
 *   placement   'fim' = antes das categorias, em vez do topo
 *   warn        predefinição Aviso-<warn> enviada ao criador após marcar
 *   sameEditor  só avisa se o criador for o único editor
 *   listing     após marcar, abre seção em WP:Páginas precisando de manutenção
 */
/* Arquivo de origem dos módulos registrados a seguir (no gadget, a barra os ordena por ele) */
window.ronda.currentFile = 'Ronda-catalogo.js';

( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

ronda.catalog = ronda.catalog || {};

ronda.catalog.multipleIssues = 'Múltiplos problemas';

ronda.catalog.maintenance = [
	{ id: 's-fontes', group: 'Fontes e referências', label: 'Sem fontes', template: 'Sem-fontes', action: 'subst:s-fontes',
		title: 'Página não cita nenhuma fonte ou referência', warn: 'cite fonte', sameEditor: true },
	{ id: 's-fontes-bpv', group: 'Fontes e referências', label: 'Sem fontes BPV', template: 'Sem-fontes-bpv', action: 'subst:s-fontes-bpv',
		title: 'Biografia de pessoa viva que não cita nenhuma fonte', warn: 'cite fonte', sameEditor: true },
	{ id: 's-notas', group: 'Fontes e referências', label: 'Sem notas', template: 'Sem notas', action: 'subst:s-notas',
		title: 'Existem fontes no final da página, mas não são citadas no corpo do artigo' },
	{ id: 's-notas-bpv', group: 'Fontes e referências', label: 'Sem notas BPV', template: 'Sem notas BPV', action: 'subst:s-notas-bpv',
		title: 'Biografia de pessoa viva com fontes no final, mas não citadas no corpo' },
	{ id: 'm-notas', group: 'Fontes e referências', label: 'Mais notas', template: 'Mais notas', action: 'subst:m-notas',
		title: 'Página cita fontes confiáveis, mas não cobre todo o texto' },
	{ id: 'm-fontes-bpv', group: 'Fontes e referências', label: 'Mais fontes BPV', template: 'Mais fontes-bpv', action: 'subst:m-fontes-bpv',
		title: 'Biografia de pessoa viva que cita fontes, porém que não cobrem todo o texto' },
	{ id: 'fpr', group: 'Fontes e referências', label: 'Fonte primária', template: 'Fontes primárias', action: 'subst:fpr',
		title: 'Artigo necessita de fontes secundárias confiáveis publicadas por terceiros' },
	{ id: '1f', group: 'Fontes e referências', label: 'Uma fonte', template: 'Uma-fonte', action: 'subst:1F',
		title: 'Página se baseia numa única fonte' },
	{ id: 'f-referencias', group: 'Fontes e referências', label: 'Formatar referências', template: 'Formatar referências', action: 'subst:f-referências',
		title: 'Artigo contém referências que necessitam de formatação' },
	{ id: 'wkf', group: 'Formatação e estilo', label: 'Wikificar', template: 'Wikificação', action: 'subst:wkf',
		title: 'Não está formatado de acordo com o livro de estilo' },
	{ id: 'rec', group: 'Formatação e estilo', label: 'Reciclagem', template: 'Reciclagem', action: 'subst:rec',
		title: 'Página precisa ser reciclada de acordo com o livro de estilo' },
	{ id: 's-cat', group: 'Categorias', label: 'Sem categoria', template: 'Sem cat', action: 'subst:s-cat',
		title: 'Página não está em nenhuma categoria', warn: 'categoria' },
	{ id: 'c-def', group: 'Categorias', label: 'Categorização deficiente', template: 'Cat def', action: 'subst:c-def',
		title: 'Página está com categorização deficiente' },
	{ id: 'sem-infocaixa', group: 'Formatação e estilo', label: 'Sem infocaixa', template: 'Sem infocaixa', action: 'Sem infocaixa',
		title: 'Página não possui nenhuma infocaixa', groupable: false,
		params: [ { name: '1', label: 'Infocaixa sugerida (só o NOME, sem "Predefinição:Info/")' } ] },
	{ id: 'sem-sinopse', group: 'Formatação e estilo', label: 'Sem sinopse', template: 'Sem sinopse', action: 'Sem sinopse',
		title: 'Página não possui nenhuma sinopse', groupable: false, placement: 'fim' },
	{ id: 'parcial', group: 'Conteúdo', label: 'Parcial', template: 'Parcial', action: 'Parcial', extra: '|{{subst:DATA}}',
		title: 'Artigo possui passagens que não respeitam o princípio da imparcialidade' },
	{ id: 'pub', group: 'Conteúdo', label: 'Publicidade', template: 'Publicidade', action: 'subst:pub',
		title: 'O conteúdo da página está possivelmente apresentado em formato publicitário' },
	{ id: 'ctx', group: 'Conteúdo', label: 'Contexto', template: 'Contextualizar', action: 'subst:ctx',
		title: 'Página carece de contexto' },
	{ id: 'nao-enc', group: 'Conteúdo', label: 'Não enciclopédico', template: 'Não enciclopédico', action: 'subst:não-enc',
		title: 'O conteúdo da página é possivelmente apresentado de maneira não enciclopédica' },
	{ id: 'global', group: 'Perspectiva global', label: 'Global', template: 'Global', action: 'Global', groupable: false,
		title: 'Conteúdo redigido sob uma perspectiva regionalizada (genérico)' },
	{ id: 'global-lusofonia', group: 'Perspectiva global', label: 'Global/Lusofonia', template: 'Global/Lusofonia', action: 'Global/Lusofonia', groupable: false,
		title: 'Conteúdo redigido sob uma perspectiva majoritariamente lusófona' },
	{ id: 'global-brasil', group: 'Perspectiva global', label: 'Global/Brasil', template: 'Global/Brasil', action: 'Global/Brasil', groupable: false,
		title: 'Conteúdo redigido sob uma perspectiva majoritariamente brasileira' },
	{ id: 'global-portugal', group: 'Perspectiva global', label: 'Global/Portugal', template: 'Global/Portugal', action: 'Global/Portugal', groupable: false,
		title: 'Conteúdo redigido sob uma perspectiva majoritariamente portuguesa' },
	{ id: 'm-traducao', group: 'Conteúdo', label: 'Má tradução', template: 'Má tradução', action: 'subst:m-tradução', groupable: false,
		title: 'O conteúdo da página está possivelmente mal traduzido',
		params: [ { name: '1', label: 'Página original, ex.: consulte [[:en:Título]] (inglês)' } ] },
	// Convite a ampliar (não é problema): fora de {{Múltiplos problemas}}; data em data=
	{ id: 'expandir-traducao', group: 'Conteúdo', label: 'Expandir por tradução', template: 'Expandir por tradução', action: 'Expandir por tradução',
		extra: '|data={{subst:DATA}}', groupable: false,
		title: 'O artigo pode ser ampliado com conteúdo traduzido de outra Wikipédia',
		params: [ { name: 'idioma', label: 'Idioma de origem (código, ex.: en)', required: true },
			{ name: 'página', label: 'Página de origem (vazio: a do Wikidata)' },
			{ name: 'idioma2', label: 'Segundo idioma (opcional, ex.: fr)' },
			{ name: 'página2', label: 'Segunda página' } ] },
	{ id: 'criado-ia', group: 'Conteúdo', label: 'Criado por IA', template: 'Criado por IA', action: 'subst:criado-ia',
		title: 'O conteúdo da página foi possivelmente criado por IA' },
	// No FastButtons, templatename estava como "publicidade" (erro): corrigido
	{ id: 'corrigir', group: 'Formatação e estilo', label: 'Corrigir', template: 'Corrigir', action: 'Corrigir',
		title: 'O conteúdo possivelmente precisa de correção ortográfico-gramatical' },
	{ id: 'revisao', group: 'Conteúdo', label: 'Revisão', template: 'Revisão', action: 'Revisão',
		title: 'O conteúdo da página está possivelmente inconsistente' },
	{ id: 'intro', group: 'Formatação e estilo', label: 'Má introdução', template: 'Má introdução', action: 'subst:Intro',
		title: 'A página não possui uma seção introdutória ou ela está malformatada' },
	{ id: 'sin', group: 'Formatação e estilo', label: 'Sinopse extensa', template: 'Sinopse', action: 'subst:sin',
		title: 'A sinopse do artigo é extensa demais ou muito detalhada' },
	{ id: 'em-manutencao', group: 'Estado da página', label: 'Em manutenção', template: 'Em manutenção', action: 'Em manutenção', groupable: false,
		title: 'Manutenção emergencial, a fim de evitar uma eliminação', listing: true,
		params: [ { name: 'situacao', label: 'Resumo da situação atual (vai para WP:Páginas precisando de manutenção)', required: true, external: true } ] },
	{ id: 'em-construcao', group: 'Estado da página', label: 'Em construção', template: 'Em construção', action: 'Em construção', groupable: false,
		title: 'Página em processo de construção' },
	{ id: 'e-traducao', group: 'Estado da página', label: 'Em tradução', template: 'Em tradução', action: 'subst:e-tradução', groupable: false,
		title: 'Página em processo de tradução' },
	{ id: 'desatualizado', group: 'Conteúdo', label: 'Desatualizado', template: 'Desatualizado', action: 'Desatualizado', extra: '|{{subst:DATA}}',
		title: 'A página contém conteúdo que pode estar desatualizado' },
	{ id: 'ev-atual', group: 'Estado da página', label: 'Evento atual', template: 'Evento atual', action: 'subst:ev-atual', groupable: false,
		title: 'Artigo sobre um evento atual',
		params: [ { name: '1', label: 'Tema do evento (ver Predefinição:Evento atual#Uso)' } ] },
	{ id: 'ev-futuro', group: 'Estado da página', label: 'Evento futuro', template: 'Evento futuro', action: 'subst:ev-futuro', groupable: false,
		title: 'Artigo sobre um evento futuro',
		params: [ { name: '1', label: 'Tema do evento (ver Predefinição:Evento futuro#Uso)' } ] },
	// O FastButtons acrescentava "|{{subst:DATA}}" sem nome depois de 1= e 2=, o que
	// sobrescreve o parâmetro 1. Data omitida até confirmar a assinatura da predefinição.
	{ id: 'renomear', group: 'Estado da página', label: 'Renomear página', template: 'Renomear página', action: 'Renomear página', groupable: false,
		title: 'Proposta de renomeação da página',
		params: [ { name: '1', label: 'Novo nome', required: true }, { name: '2', label: 'Motivo' } ] },
	{ id: 'lig-ambiguas', group: 'Formatação e estilo', label: 'Ligações ambíguas', template: 'Ligações ambíguas', action: 'subst:Ligações ambíguas',
		title: 'Artigo com múltiplas ligações para páginas de desambiguação' }
];

/* ================================================================== *
 * Avisos a usuários (módulos Reverter e Avisar)
 *
 * Catálogo único: junta MediaWiki:Gadget-diffTools.js/buttonsList.js e
 * fastb.buttons.warn do FastButtons. Quando os dois usavam predefinições
 * diferentes para o mesmo aviso, vale a do Reversão e Avisos (a lista mais recente).
 * Campos:
 *   id        identificador interno (também vai na marca oculta do aviso)
 *   group     grupo exibido no diálogo
 *   label     texto da ficha
 *   title     dica
 *   code      conteúdo do {{subst:…}}. Variáveis: $pagina, $nivel e $<campo>
 *   levels    { 1: código, 2: código, 3: código } para avisos em série
 *   summary   resumo da edição (nível 1); nos níveis 2 e 3 vira "Segundo/Terceiro aviso…",
 *             como no Reversão e Avisos, para que o histórico continue legível pelas duas ferramentas
 *   match     outros textos que identificam o aviso em resumos antigos (ex.: nome da
 *             predefinição usado pelo FastButtons), para sugerir o próximo nível
 *   fields    [ { key, label, required, options: [ [ valor, rótulo ] ] } ]
 *             ou, para várias caixas de seleção, checks: [ [ valor, rótulo, dica ] ];
 *             o valor do campo é a lista dos marcados ("2.2, 3.1 e 3.5")
 *   ip        true = só para IPs; false = só para contas
 *   welcome   false = (sem efeito desde a 1.0.4) marcava os avisos que não levavam a antiga opção
 *             "Incluir boas-vindas" do Avisar; as boas-vindas agora são um aviso (newTalk)
 *   subst     false = transclui em vez de substituir
 *   sign      false = não acrescenta ~~~~ (a predefinição já assina)
 *   report    'default' | 'optional' = oferece o pedido em WP:Pedidos/Revisão de nomes de usuário
 *   top       true = vai no topo da discussão (ex.: Vandalismo repetido, boas-vindas)
 *   newTalk   true = sugerido no Avisar quando a discussão do usuário ainda não existe (as boas-vindas)
 *   header    título de seção posto antes do aviso (ex.: Notificação de bloqueio)
 *   blocked   true = feito para quem já está bloqueado (notificações de bloqueio): o Avisar
 *             não pede a confirmação de usuário bloqueado quando só ele é escolhido
 * ================================================================== */

/**
 * Avisos em série no padrão Aviso-<tema><nível> (WP:AU):
 * 1 = página, 2 = texto adicional, dif = endereço do diff.
 * @param {string} prefixo Nome da série sem o nível (ex.: 'Aviso-spam')
 * @param {string} [extra] Parâmetro 2 (ex.: '$descricao' no genérico)
 */
function serie( prefixo, extra ) {
	var out = {};

	[ 1, 2, 3 ].forEach( function ( n ) {
		out[ n ] = prefixo + n + '|$pagina|' + ( extra || '' ) + '|dif=$dif';
	} );
	return out;
}

ronda.catalog.welcome = {
	user: 'bem-vindo(a)',  // boas-vindas junto dos avisos dos painéis (ER, ESR, Consenso…) para contas
	ip: 'bem-vindo IP'     // e para IPs (no Avisar, são os avisos "bv" e "bv-ip")
};

/** Observação opcional dos avisos de nome impróprio, como no FastButtons (parâmetro 1 da predefinição) */
var OBS_NOME = [ { key: 'obs', label: 'Observação (opcional)' } ];

ronda.catalog.warnings = [
	/* ---------------- Boas-vindas ---------------- */
	{ id: 'bv', group: 'Boas-vindas', label: 'Boas-vindas', code: 'bem-vindo(a)', ip: false, welcome: false, newTalk: true, top: true,
		title: 'Boas-vindas à Wikipédia (conta registrada)', summary: 'Mensagem de boas-vindas a novo usuário' },
	{ id: 'bv-ip', group: 'Boas-vindas', label: 'Boas-vindas (IP)', code: 'bem-vindo IP', ip: true, welcome: false, newTalk: true, top: true,
		title: 'Boas-vindas para usuário não registrado', summary: 'Mensagem de boas-vindas a novo usuário' },
	{ id: 'av-bv', group: 'Boas-vindas', label: 'Erro em artigo + boas-vindas', code: 'bv-av-registrado|$pagina', ip: false, welcome: false,
		title: 'Aviso sobre erro em artigo e boas-vindas (conta registrada)', summary: 'Aviso sobre erro em artigo e boas-vindas' },
	{ id: 'av-bv-ip', group: 'Boas-vindas', label: 'Erro em artigo + boas-vindas (IP)', code: 'bv-av|$pagina', ip: true, welcome: false,
		title: 'Aviso sobre erro em artigo e boas-vindas (IP)', summary: 'Aviso sobre erro em artigo e boas-vindas' },
	{ id: 'bv-propaganda', group: 'Boas-vindas', label: 'Propaganda + boas-vindas', code: 'bv-propaganda', welcome: false,
		title: 'Pede que não faça propaganda e dá as boas-vindas', summary: 'Aviso sobre propaganda e boas-vindas' },

	/* ---------------- Em série (níveis 1 a 3) ---------------- */
	{ id: 'generico', group: 'Avisos em série', label: 'Genérico (erro em artigo)',
		levels: serie( 'Aviso-genérico', '$descricao' ),
		fields: [ { key: 'descricao', label: 'Descrição do erro (opcional)' } ],
		title: 'Aviso genérico sobre erro em artigo', summary: 'Aviso', match: [ 'subst:aviso|', 'predefinição:aviso|', 'aviso-genérico' ] },
	{ id: 'vandalismo', group: 'Avisos em série', label: 'Vandalismo', levels: serie( 'Aviso-vandalismo' ),
		title: 'Não vandalize os artigos', summary: 'Aviso sobre vandalismo', match: [ 'aviso-vandalismo' ] },
	{ id: 'spam', group: 'Avisos em série', label: 'Spam', levels: serie( 'Aviso-spam' ),
		title: 'Não insira ligações externas inadequadas', summary: 'Aviso sobre spam', match: [ 'av-spam', 'aviso-spam' ] },
	{ id: 'publicidade', group: 'Avisos em série', label: 'Publicidade', levels: serie( 'Aviso-publicidade' ),
		title: 'Não inclua informações promocionais', summary: 'Aviso sobre divulgação publicitária', match: [ 'av-pub', 'aviso-publicidade' ] },
	{ id: 'bpv', group: 'Avisos em série', label: 'Difamação (BPV)', levels: serie( 'Aviso-bpv' ), welcome: false,
		title: 'Não adicione conteúdo difamatório em biografias de pessoas vivas', summary: 'Aviso sobre difamação',
		match: [ 'av-bpv', 'aviso-bpv', 'adição de difamação' ] },
	{ id: 'teste', group: 'Avisos em série', label: 'Testes', levels: serie( 'Aviso-teste' ),
		title: 'Não faça testes nos artigos', summary: 'Aviso sobre testes', match: [ 'av-teste', 'aviso-teste' ] },
	{ id: 'fontes', group: 'Avisos em série', label: 'Cite fontes',
		levels: serie( 'Aviso-cite fonte' ),
		title: 'Faltou citar fontes', summary: 'Aviso sobre falta de fontes', match: [ 'aviso-cite fonte' ] },
	{ id: 'ia', group: 'Avisos em série', label: 'Uso de IA', levels: serie( 'Aviso-IA' ),
		title: 'Não use IA para editar artigos', summary: 'Aviso sobre uso de IA', match: [ 'aviso-ia' ] },
	{ id: 'mocao', group: 'Avisos em série', label: 'Moção indevida', levels: serie( 'Aviso-moção' ),
		title: 'Não mova páginas indevidamente', summary: 'Aviso sobre moção indevida', match: [ 'aviso-moção' ] },
	{ id: 'remocao', group: 'Avisos em série', label: 'Remoção de conteúdo', levels: serie( 'Aviso-remoção' ),
		title: 'Não remova conteúdo dos artigos', summary: 'Aviso sobre remoção de conteúdos', match: [ 'av-remoção', 'aviso-remoção' ] },
	{ id: 'tag', group: 'Avisos em série', label: 'Remoção de marcação', levels: serie( 'Aviso-tag' ),
		title: 'Não remova predefinições de manutenção', summary: 'Aviso sobre remoção de predefinições de manutenção' },
	{ id: 'ataques', group: 'Avisos em série', label: 'Ataques pessoais', levels: serie( 'Aviso-ataque' ),
		title: 'Não faça ataques pessoais', summary: 'Aviso sobre ataques pessoais', match: [ 'av-nfap', 'aviso-ataque' ] },
	{ id: 'forum', group: 'Avisos em série', label: 'Discussão como fórum', levels: serie( 'Aviso-fórum' ), welcome: false,
		title: 'Não use páginas de discussão como fórum', summary: 'Aviso de uso de páginas de discussão como fórum' },

	/* ---------------- Fontes e conteúdo ---------------- */
	{ id: 'fnc', group: 'Fontes e conteúdo', label: 'Fontes não confiáveis', code: 'Aviso-fontes não confiáveis|$pagina',
		title: 'Não use fontes não confiáveis', summary: 'Aviso sobre uso de fontes não confiáveis' },
	{ id: 'imdb', group: 'Fontes e conteúdo', label: 'IMDb como fonte', code: 'Aviso-IMDb|$pagina',
		title: 'Não cite o IMDb como fonte', summary: 'Aviso sobre uso do IMDb como fonte' },
	{ id: 'wp-fonte', group: 'Fontes e conteúdo', label: 'Wikipédia como fonte', code: 'Aviso-Wikipédia|$pagina',
		title: 'Não cite a Wikipédia como fonte', summary: 'Aviso sobre uso da Wikipédia como fonte' },
	{ id: 'fonte-removida', group: 'Fontes e conteúdo', label: 'Fontes removidas', code: 'Av-fonte|$pagina',
		title: 'Não remova fontes', summary: 'Aviso sobre remoção de fontes' },
	{ id: 'npi', group: 'Fontes e conteúdo', label: 'Pesquisa inédita', code: 'Av-npi|$pagina',
		title: 'Material não verificável por fontes', summary: 'Aviso sobre pesquisa inédita' },
	{ id: 'vda', group: 'Fontes e conteúdo', label: 'Violação de direitos de autor', code: 'Aviso-cópia|$pagina',
		title: 'Conteúdo copiado (VDA)', summary: 'Aviso sobre violação de direitos de autor' },
	{ id: 'vda-url', group: 'Fontes e conteúdo', label: 'Cópia (com URL)', code: 'cópia|$pagina|$url',
		title: 'Artigo copiado de fonte externa, indicando a origem', summary: 'Aviso sobre violação de direitos de autor',
		fields: [ { key: 'url', label: 'URL da página copiada', required: true } ] },
	{ id: 'vda-suspeito', group: 'Fontes e conteúdo', label: 'Suspeita de VDA', code: 'Aviso-suspeito|$pagina|15 minutos',
		title: 'Suspeita de violação de direitos de autor', summary: 'Aviso sobre suspeita de violação de direitos de autor' },
	{ id: 'parcial', group: 'Fontes e conteúdo', label: 'Parcialidade', code: 'Aviso-pdi|$pagina',
		title: 'Não faça edições parciais', summary: 'Aviso sobre parcialidade' },
	{ id: 'conflito', group: 'Fontes e conteúdo', label: 'Conflito de interesses', code: 'Aviso-conflito de interesses|$pagina',
		title: 'Conflito de interesses', summary: 'Aviso sobre conflitos de interesses' },
	{ id: 'autobiografia', group: 'Fontes e conteúdo', label: 'Autobiografia', code: 'Aviso-autobiografia|$pagina',
		title: 'Não crie autobiografias', summary: 'Aviso sobre autobiografia' },
	{ id: 'propaganda', group: 'Fontes e conteúdo', label: 'Propaganda', code: 'propaganda|$pagina',
		title: 'Não faça propaganda', summary: 'Aviso sobre propaganda' },
	{ id: 'blogue', group: 'Fontes e conteúdo', label: 'Não é um blogue', code: 'Aviso-blogue|$pagina',
		title: 'Não use a Wikipédia como blogue ou plataforma de divulgação', summary: 'Aviso sobre não ser um blogue' },

	/* ---------------- Estilo e edição ---------------- */
	{ id: 'vlp', group: 'Estilo e edição', label: 'Variante da língua (VLP)', code: 'Aviso-ortografia|$pagina',
		title: 'Não mude a variante da língua portuguesa', summary: 'Aviso sobre mudanças entre [[WP:VLP]]' },
	{ id: 'previsao', group: 'Estilo e edição', label: 'Mostrar previsão', code: 'Mostrar previsão|$pagina',
		title: 'Não faça salvamentos sucessivos; use "Mostrar previsão"', summary: 'Aviso sobre botão de previsão' },
	{ id: 'layout', group: 'Estilo e edição', label: 'Mudança drástica de layout', code: 'Av-layout|$pagina',
		title: 'Mudanças drásticas no layout de artigos', summary: 'Aviso sobre mudanças drásticas em layout de artigos' },
	{ id: 'icones', group: 'Estilo e edição', label: 'Ícones e bandeiras', code: 'Aviso-ícones|$pagina',
		title: 'Não use ícones ou bandeiras fora das recomendações', summary: 'Aviso sobre uso indevido de ícones ou bandeiras' },
	{ id: 'assinatura', group: 'Estilo e edição', label: 'Assinatura em artigo', code: 'Aviso-assinatura|$pagina',
		title: 'Não assine artigos', summary: 'Aviso sobre assinatura em artigos' },
	{ id: 'traducao', group: 'Estilo e edição', label: 'Tradução em andamento', code: 'Aviso-tradução|$pagina',
		title: 'Tradução em andamento de artigos', summary: 'Aviso sobre tradução em andamento de artigos' },
	{ id: 'informe', group: 'Estilo e edição', label: 'Marcou sem informar', code: 'informar|$pagina',
		title: 'Incluiu predefinição de aviso ou alerta em artigo sem informar o motivo',
		summary: 'Aviso sobre inclusão de predefinição de aviso ou alerta em artigo sem informar' },
	{ id: 'categoria', group: 'Estilo e edição', label: 'Faltou categoria', code: 'Aviso-categoria|$pagina',
		title: 'Faltou categorizar a página', summary: 'Aviso sobre artigo não categorizado', match: [ 'av-categoria' ] },
	{ id: 'interwiki', group: 'Estilo e edição', label: 'Faltou interwiki', code: 'Aviso-interwiki|$pagina',
		title: 'Faltou ligar a página aos outros idiomas', summary: 'Aviso sobre artigo sem hiperligações para outros idiomas',
		match: [ 'av-interwiki' ] },
	{ id: 'assinatura', group: 'Estilo e edição', label: 'Assinatura não permitida', code: 'Aviso-assinatura não permitida|1=$pontos',
		title: 'Assinatura em desacordo com as regras para assinaturas', summary: 'Aviso sobre [[Wikipédia:Regras para assinaturas|assinatura não permitida]]',
		fields: [ { key: 'pontos', label: 'Regras violadas', required: true, checks: [
			[ '1.1', '1.1 Não identifica o usuário', 'A assinatura destina-se a identificar clara e inequivocamente o usuário em questão.' ],
			[ '2.1', '2.1 Engana, traz mensagens ou sugere cargos', 'Não é permitido ter uma assinatura que induza o leitor em erro atribuindo-a a terceiro, que contenha mensagens de nenhum tipo, ou que leve o leitor a supor o desempenho de cargos ou funções de controlo ou vigilância do conteúdo ou qualidade dos artigos.' ],
			[ '2.2', '2.2 Sem ligação para a página ou a discussão do usuário', 'A assinatura deve obrigatoriamente conter um link para a página do usuário ou de discussão.' ],
			[ '2.3', '2.3 Anúncios', 'Não são permitidos quaisquer anúncios nas assinaturas, que devem conter apenas e tão somente o nome do utilizador.' ],
			[ '2.4', '2.4 Ligações externas', 'Não são permitidos links externos para outros sites fora do âmbito dos projetos da Wikimedia.' ],
			[ '3.1', '3.1 Imagens ou <math>', 'Não são permitidas imagens, nem fórmulas feitas com <math> em assinaturas.' ],
			[ '3.2', '3.2 Texto a piscar ou animações', 'Não é permitido texto a piscar ou quaisquer outras animações.' ],
			[ '3.3', '3.3 Maior que 16 caracteres "m"', 'O tamanho visível da assinatura não deve ultrapassar 16 caracteres "m" em tamanho e fonte normal.' ],
			[ '3.4', '3.4 Altera o espaçamento entre linhas', 'O tamanho das letras não deve alterar o espaçamento normal entre linhas.' ],
			[ '3.5', '3.5 Mais de 3 cores', 'Não é permitido usar mais de 3 cores na assinatura, incluindo o preto.' ],
			[ '4.1', '4.1 Predefinição sem subst:', 'O software só permite a inclusão de predefinições se for usado subst:.' ],
			[ '4.2', '4.2 Código com mais de 255 caracteres', 'O código wiki da assinatura (depois de substituída, e sem contar a data) deve ter no máximo 255 caracteres.' ],
			[ '4.3', '4.3 Código mal formatado ou não fechado', 'Qualquer código HTML ou wiki deve estar corretamente formatado e fechado.' ],
			[ '5.1', '5.1 Acessibilidade ou código obsoleto', 'A assinatura deve seguir as regras de acessibilidade e não deve conter códigos obsoletos.' ]
		] } ] },

	/* ---------------- Eliminação ---------------- */
	{ id: 'av-er', group: 'Eliminação', label: 'Eliminação rápida', code: 'aviso-ER|$pagina|$regra|$obs', welcome: false,
		title: 'Aviso sobre eliminação rápida', summary: 'Aviso sobre eliminação rápida',
		fields: [ { key: 'regra', label: 'Regra de eliminação (ex.: A4)', required: true }, { key: 'obs', label: 'Observação (opcional)' } ] },
	{ id: 'av-esr', group: 'Eliminação', label: 'Eliminação semirrápida', code: 'aviso-ESR|$pagina', welcome: false,
		title: 'Aviso sobre eliminação semirrápida', summary: 'Aviso sobre eliminação semirrápida' },
	{ id: 'av-pe', group: 'Eliminação', label: 'Eliminação por consenso', code: 'aviso-PE|$pagina', welcome: false,
		title: 'Aviso sobre eliminação por consenso', summary: 'Aviso sobre eliminação por consenso' },
	{ id: 'nao-remova', group: 'Eliminação', label: 'Removeu marca de eliminação', code: 'Aviso-não remova|$pagina|$tipo',
		title: 'Não remova marcações de eliminação', summary: 'Aviso sobre remoção da marcação de eliminação',
		match: [ 'não remova' ],
		fields: [ { key: 'tipo', label: 'Tipo de marcação', options: [ [ '', 'Não especificar' ],
			[ 'er', 'Eliminação rápida' ], [ 'esr', 'Eliminação semirrápida' ], [ 'ec', 'Eliminação por consenso' ] ] } ] },

	/* ---------------- Conduta ---------------- */
	{ id: 'ameaca', group: 'Conduta', label: 'Ameaça judicial', code: 'Av-ameaça', welcome: false,
		title: 'Não faça ameaças judiciais', summary: 'Aviso sobre ameaças judiciais' },
	{ id: 'linguagem', group: 'Conduta', label: 'Linguagem inadequada', code: 'linguagem incorreta',
		title: 'Não insulte nem use linguagem inadequada', summary: 'Aviso sobre linguagem inadequada' },
	{ id: 'morder', group: 'Conduta', label: 'Morder os novatos', code: 'morder|$usuario|$obs', welcome: false,
		title: 'Não seja agressivo com os novatos', summary: 'Aviso sobre agressividade com novatos',
		fields: [ { key: 'usuario', label: 'Usuário que foi "mordido"', required: true }, { key: 'obs', label: 'Observação (opcional)' } ] },
	{ id: 'assine', group: 'Conduta', label: 'Assine os comentários', code: 'assine|$local',
		title: 'Faltou assinar um comentário', summary: 'Aviso sobre assinatura de comentários',
		fields: [ { key: 'local', label: 'Local do comentário', required: true } ] },
	{ id: 'ge', group: 'Conduta', label: 'Guerra de edições', code: 'aviso-GE|$pagina', welcome: false,
		title: 'A página foi protegida por guerra de edições', summary: 'Aviso sobre guerra de edições' },
	{ id: 'pdu', group: 'Conduta', label: 'Uso da PDU', code: 'Av-pdu',
		title: 'Uso impróprio da página de discussão de usuário', summary: 'Aviso sobre uso impróprio de página de discussão de usuário' },
	{ id: 'pu', group: 'Conduta', label: 'Página de usuário', code: 'av-página de usuário',
		title: 'Considere refazer a página de usuário', summary: 'Aviso sobre a página de usuário' },
	{ id: 'branqueio', group: 'Conduta', label: 'Branqueio da PDU', code: 'Branqueio|1||~~' + '~~', sign: false, welcome: false,
		title: 'Mensagem sobre o branqueio da página de discussão do usuário', summary: 'Mensagem sobre branqueio da PDU' },
	{ id: 'branqueio-avisos', group: 'Conduta', label: 'Removeu avisos da PDU', code: 'Branqueio|2||~~' + '~~', sign: false, welcome: false,
		title: 'Mensagem sobre a remoção de avisos da página de discussão do usuário', summary: 'Mensagem sobre remoção de avisos da PDU' },
	{ id: 'vandalismo-repetido', group: 'Conduta', label: 'Vandalismo repetido (IP)', code: 'Vandalismo repetido',
		subst: false, sign: false, welcome: false, ip: true, top: true, blocked: true,
		title: 'Marca que informa que o IP tem sido bloqueado com frequência', summary: 'Marcando IP com vandalismo repetido' },

	/* ---------------- Notificação de bloqueio (como no FastButtons) ---------------- */
	{ id: 'bloqueado', group: 'Notificação de bloqueio', label: 'Bloqueado', code: 'bloqueado|$tempo|$motivo', welcome: false, blocked: true,
		header: 'Notificação de bloqueio',
		title: 'Bloqueio quando o usuário NÃO pode usar a própria discussão', summary: 'Notificação de bloqueio',
		fields: [ { key: 'tempo', label: 'Duração', required: true }, { key: 'motivo', label: 'Motivo', required: true } ] },
	{ id: 'bloqueado-disc', group: 'Notificação de bloqueio', label: 'Bloqueado (pode usar a discussão)',
		code: 'bloqueado-disc|$tempo|$motivo', welcome: false, blocked: true, header: 'Notificação de bloqueio',
		title: 'Bloqueio quando o usuário pode usar a própria discussão', summary: 'Notificação de bloqueio',
		fields: [ { key: 'tempo', label: 'Duração', required: true }, { key: 'motivo', label: 'Motivo', required: true } ] },
	{ id: 'bloqueado-cpv', group: 'Notificação de bloqueio', label: 'Conta para vandalismo', code: 'bloqueado-CPV', welcome: false, blocked: true,
		header: 'Notificação de bloqueio', ip: false,
		title: 'Bloqueio de conta usada só para vandalismo', summary: 'Notificação de bloqueio' },
	{ id: 'proxy', group: 'Notificação de bloqueio', label: 'Proxy', code: 'proxy', welcome: false, blocked: true, header: 'Notificação de bloqueio',
		title: 'Notificação de proxy bloqueado', summary: 'Notificação de bloqueio' },

	/* ---------------- Nome impróprio ---------------- */
	{ id: 'nome-ofensivo', group: 'Nome impróprio', label: 'Ofensivo/difamatório', code: 'Nome impróprio/ofensivo-difamatório|1=$obs',
		fields: OBS_NOME, ip: false, welcome: false, report: 'default',
		title: 'Nome ofensivo ou difamatório, passível de bloqueio imediato',
		summary: 'Aviso sobre nome impróprio ([[WP:NOMEATAQUE|ofensivo]]/[[WP:ABUSOBPV|difamatório]])' },
	{ id: 'nome-promocional', group: 'Nome impróprio', label: 'Promocional', code: 'Nome impróprio/promocional-compartilhado|1=$obs',
		fields: OBS_NOME, ip: false, welcome: false, report: 'optional',
		title: 'Nome de empresa, organização, site, produto, grupo ou evento',
		summary: 'Aviso sobre nome impróprio ([[WP:NOMEPROMO|promocional]])' },
	{ id: 'nome-confuso', group: 'Nome impróprio', label: 'Confuso/comprido', code: 'Nome impróprio/confuso-comprido|1=$obs',
		fields: OBS_NOME, ip: false, welcome: false, report: 'optional',
		title: 'Nome confuso, ininteligível ou excessivamente comprido',
		summary: 'Aviso sobre nome impróprio ([[WP:NOMECONF|confuso]]/[[WP:NOMECOMPRIDO|comprido]])' },
	{ id: 'nome-enganoso', group: 'Nome impróprio', label: 'Enganoso', code: 'Nome impróprio/enganoso|1=$obs',
		fields: OBS_NOME, ip: false, welcome: false, report: 'optional',
		title: 'Nome potencialmente enganoso', summary: 'Aviso sobre nome impróprio ([[WP:NOMEENGANOSO|enganoso]])' },
	{ id: 'nome-caracteres', group: 'Nome impróprio', label: 'Fora dos sistemas de escrita', code: 'Nome impróprio/caracteres|1=$obs',
		fields: OBS_NOME, ip: false, welcome: false, report: 'optional',
		title: 'Nome com caracteres fora dos sistemas de escrita', summary: 'Aviso sobre nome impróprio ([[WP:NOEMOJI|caracteres fora dos sistemas de escrita]])' }
];

/*
 * Categorias de quem já foi notificado (na discussão do usuário). Os avisos dos grupos
 * listados ficam esmaecidos, com a nota "já notificado", mas continuam selecionáveis.
 */
/* Categorias das filas de administração (Filas › Eliminação rápida e Pedidos de desbloqueio) */
ronda.catalog.speedyCategory = 'Categoria:!Páginas para eliminação rápida';
ronda.catalog.unblockCategory = 'Categoria:!Pedidos de desbloqueio';

ronda.catalog.notifiedCategories = [
	{ category: 'Categoria:!Usuários com nomes impróprios notificados', groups: [ 'Nome impróprio' ] },
	{ category: 'Categoria:!Usuários com nomes impróprios passíveis de bloqueio', groups: [ 'Nome impróprio' ] }
];

/* ================================================================== *
 * Motivos de eliminação de reserva (mesma base da ferramenta de
 * eliminação em massa adaptada de en:User:Animum/massdelete.js).
 * Prevalecem sobre os menus nativos (MediaWiki:Deletereason-dropdown):
 * uma regra de ER do catálogo (rótulo "X1 - …") substitui a do menu com o
 * mesmo código, ou entra se faltar (como a D2 em discussões).
 *   ns   domínios do grupo; 'talk' = discussões; sem ns = todos
 *   add  opção sem código de regra que entra sempre, logo depois das regras
 *        do grupo (ex.: um caso particular da D2)
 * ================================================================== */

ronda.catalog.deletionReasons = [
	{ label: 'Redirecionamentos', options: [
		{ label: 'R1 - Redirecionamento indevido, desnecessário, sem afluentes, para página inexistente ou eliminada', value: 'R1 - [[WP:ER#ERr1|Redirecionamento indevido, desnecessário, sem afluentes, para página inexistente ou eliminada]]' },
		{ label: 'R2 - Eliminação de redirecionamento para movimentar página de destino', value: 'R2 - [[WP:ER#ERr2|Eliminação de redirecionamento para movimentar página de destino]]' }
	] },
	{ label: 'Eliminação de páginas de usuário', ns: [ 2, 3 ], options: [
		{ label: 'U1 - Uso impróprio da página ou subpágina de usuário', value: 'U1 - [[WP:ER#ERU1|Uso impróprio da página ou subpágina de usuário]]' },
		{ label: 'U2 - Página de usuário criada por outro usuário', value: 'U2 - [[WP:ER#ERU2|Página de usuário criada por outro usuário]]' }
	] },
	{ label: 'Eliminação de ficheiros', ns: [ 6 ], options: [
		{ label: 'F1 - Ficheiro duplicado ou que não cumpre a política de conteúdo restrito', value: 'F1 - [[WP:ER#ERF1|Ficheiro duplicado ou que não cumpre a política de conteúdo restrito]]' }
	] },
	{ label: 'Eliminação de predefinições e módulos', ns: [ 10, 11, 828, 829 ], options: [
		{ label: 'P1 - Predefinição vazia, desnecessária ou substituída', value: 'P1 - [[WP:ER#ERP1|Predefinição vazia, desnecessária ou substituída]]' },
		{ label: 'P2 - Predefinição que seja deturpação inequívoca de regras estabelecidas', value: 'P2 - [[WP:ER#ERP2|Predefinição que seja deturpação inequívoca de regras estabelecidas]]' }
	] },
	{ label: 'Eliminação de categorias', ns: [ 14 ], options: [
		{ label: 'C1 - Categoria vazia, desnecessária ou substituída', value: 'C1 - [[WP:ER#ERC1|Categoria vazia, desnecessária ou substituída]]' }
	] },
	{ label: 'Eliminação de páginas de discussão', ns: 'talk', options: [
		{ label: 'D1 - Discussão de página inexistente', value: 'D1 - [[WP:ER#ERd1|Discussão de página inexistente]]' },
		{ label: 'D2 - Discussões de páginas para eliminação ou com histórico irrelevante', value: 'D2 - [[WP:ER#ERd2|Discussões de páginas para eliminação ou com histórico irrelevante]]' },
		{ label: 'Discussão de página de redirecionamento', value: 'Discussão de página de redirecionamento', add: true }
	] },
	{ label: 'Eliminação no domínio principal', ns: [ 0 ], options: [
		{ label: 'A2 - Sem contexto', value: 'A2 - [[WP:ER#ERa2|Sem contexto]]' },
		{ label: 'A3 - Sem conteúdo', value: 'A3 - [[WP:ER#ERa3|Sem conteúdo]]' },
		{ label: 'A4 - Sem indicação de importância (pessoa, animal, organização, evento ou conteúdo web)', value: 'A4 - [[WP:ER#ERa4|Sem indicação de importância (pessoa, animal, organização, evento ou conteúdo web)]]' },
		{ label: 'A5 - Sem indicação de importância (gravação musical ou livro)', value: 'A5 - [[WP:ER#ERa5|Sem indicação de importância (gravação musical ou livro)]]' },
		{ label: 'A6 - Artigo criado recentemente que duplica um tópico existente', value: 'A6 - [[WP:ER#ERa6|Artigo criado recentemente que duplica um tópico existente]]' },
		{ label: 'Autobiografia', value: '[[WP:AUTO|Autobiografia]]' },
		{ label: 'Biografia sem notoriedade', value: '[[WP:BSRE|Biografia sem notoriedade]]' },
		{ label: 'Currículo', value: '[[WP:CURRÍCULO|Currículo]]' },
		{ label: 'Difamação sem fontes comprobatórias', value: '[[WP:BPV|Difamação sem fontes comprobatórias]]' },
		{ label: 'Diretório de links', value: '[[WP:NOLINKS|Diretório de links]]' },
		{ label: 'Desambiguação desnecessária', value: '[[WP:DES|Desambiguação desnecessária]]' },
		{ label: 'Disparate / incompreensível', value: 'Disparate / incompreensível' },
		{ label: 'Entrada de dicionário', value: '[[WP:NODIC|Entrada de dicionário]]' },
		{ label: 'Falso e/ou especulativo', value: '[[WP:Verificabilidade|Falso e/ou especulativo]]' },
		{ label: 'Fórum de discussão / blog', value: '[[WP:FORUM|Fórum de discussão / blog]]' },
		{ label: 'Guia ou manual', value: '[[WP:GUIA|Guia ou manual]]' },
		{ label: 'Ofensivo / baixo calão', value: 'Ofensivo / baixo calão' },
		{ label: 'Repositório desordenado de informação', value: '[[WP:RDI|Repositório desordenado de informação]]' },
		{ label: 'Spam / propaganda / proselitismo religioso ou político', value: '[[WP:SPAM|Spam / propaganda / proselitismo religioso ou político]]' },
		{ label: 'Texto em língua estrangeira', value: '[[WP:EST|Texto em língua estrangeira]]' },
		{ label: 'Texto em maiúsculas', value: '[[WP:MAIÚSCULAS|Texto em maiúsculas]]' },
		{ label: 'Texto pronto', value: '[[WP:TEXTOPRONTO|Texto pronto]]' },
		{ label: 'Texto opinativo', value: '[[WP:OPI|Texto opinativo]]' }
	] },
	{ label: 'Motivos relacionados a ESR, EC ou redirecionamentos', ns: [ 0, 6 ], options: [
		{ label: 'ESR - Eliminação semirrápida', value: '[[WP:ESR|Eliminação semirrápida]]' },
		{ label: 'ESR-MATRAD - Eliminação por má tradução (automática ou incompreensível)', value: '[[WP:ESR-MATRAD|Eliminação por má tradução (automática ou incompreensível)]]' },
		{ label: 'ESR-SIW - Eliminação semirrápida de artigo sem fontes nem ligações interlínguas', value: '[[WP:ESR-SIW|Eliminação semirrápida de artigo sem fontes nem ligações interlínguas]]' }
	] },
	{ label: 'Regras gerais', options: [
		{ label: 'G1 - Eliminação técnica', value: 'G1 - [[WP:ER#ERg1|Eliminação técnica]]' },
		{ label: 'G2 - Impróprio', value: 'G2 - [[WP:ER#ERg2|Impróprio]]' },
		{ label: 'G3 - Violação de direitos autorais', value: 'G3 - [[WP:ER#ERg3|Violação de direitos autorais]]' },
		{ label: 'G4 - Página criada por editor bloqueado ou banido', value: 'G4 - [[WP:ER#ERg4|Página criada por editor bloqueado ou banido]]' },
		{ label: 'G5 - Aparecimento recorrente', value: 'G5 - [[WP:ER#ERg5|Aparecimento recorrente]]' },
		{ label: 'G6 - Spam', value: 'G6 - [[WP:ER#ERg6|Spam]]' },
		{ label: 'G7 - Eliminação a pedido do autor', value: 'G7 - [[WP:ER#ERg7|Eliminação a pedido do autor]]' }
	] }
];

/* ================================================================== *
 * Eliminação rápida (módulo Rápida)
 *
 * Portado de fastb.buttons.ER. Campos:
 *   rule      regra (vai em {{ER|<regra>}})
 *   title     descrição
 *   ns        domínios em que a regra vale (sem ns = todos)
 *   talk      só em páginas de discussão (domínios ímpares)
 *   redirect  só em redirecionamentos
 *   warn      aviso ao criador: 'required' (padrão: sempre, só escolhe o modelo),
 *             'on' (opcional, marcado), 'off' (opcional, desmarcado) ou 'none' (sem aviso)
 * ================================================================== */

ronda.catalog.speedy = [
	{ rule: 'A2', title: 'Sem contexto', ns: [ 0 ] },
	{ rule: 'A3', title: 'Sem conteúdo', ns: [ 0 ] },
	{ rule: 'A4', title: 'Sem indicação de importância (pessoas, animais, organizações, conteúdo web, eventos)', ns: [ 0 ] },
	{ rule: 'A5', title: 'Sem indicação de importância (gravações musicais e livros)', ns: [ 0 ] },
	{ rule: 'A6', title: 'Artigo criado recentemente que duplica um tópico existente', ns: [ 0 ] },
	{ rule: 'C1', title: 'Categoria vazia, desnecessária ou substituída', ns: [ 14 ], warn: 'on' },
	{ rule: 'D1', title: 'Discussão de página inexistente', talk: true, warn: 'on' },
	{ rule: 'D2', title: 'Discussão de página para eliminação ou com histórico irrelevante', talk: true, warn: 'on' },
	{ rule: 'U1', title: 'Uso impróprio da página de usuário', ns: [ 2, 3 ] },
	{ rule: 'U2', title: 'Página de usuário criada por outro usuário', ns: [ 2 ] },
	{ rule: 'P1', title: 'Predefinição vazia, desnecessária ou substituída', ns: [ 10 ], warn: 'on' },
	{ rule: 'P2', title: 'Predefinição que é uma deturpação das regras', ns: [ 10 ] },
	{ rule: 'F1', title: 'Ficheiro duplicado ou que não cumpre a política de conteúdo restrito', ns: [ 6 ] },
	{ rule: 'R1', title: 'Redirecionamento indevido, desnecessário, sem afluentes, para página inexistente ou eliminada', redirect: true, warn: 'on' },
	{ rule: 'R2', title: 'Redirecionamento sem histórico relevante (mover para cá a página redirecionada)', redirect: true, warn: 'off' },
	{ rule: 'G1', title: 'Eliminação técnica', warn: 'off' },
	{ rule: 'G2', title: 'Impróprio' },
	{ rule: 'G3', title: 'Violação flagrante de direitos de autor, sem histórico relevante', ns: [ 0 ] },
	{ rule: 'G4', title: 'Página criada por editor bloqueado ou banido', ns: [ 0 ], warn: 'off' },
	{ rule: 'G5', title: 'Aparecimento recorrente (conteúdo igual ao eliminado por consenso)' },
	{ rule: 'G6', title: 'Título é spam', ns: [ 0 ] },
	{ rule: 'G7', title: 'Eliminação a pedido do autor', warn: 'none' }
];

/*
 * Atalhos de regra aceitos pela {{ER}} e pela {{ER-múltipla}} (via {{Er/código}}),
 * em minúsculas → código. Os códigos (a4, g6…) são reconhecidos pelo catálogo acima.
 * Os atalhos de discussão (disc, 18…) viram D1 ou D2 conforme a página principal
 * exista; sem essa informação, ficam como D2.
 */
ronda.catalog.speedyAliases = {
	dpr: 'G1', 8: 'G1',
	'impróprio': 'G2', improprio: 'G2', 20: 'G2',
	vda: 'G3', 13: 'G3',
	lta: 'G4', 'lta spam': 'G4',
	recorrente: 'G5', 5: 'G5',
	spam: 'G6', website: 'G6', 2: 'G6', 6: 'G6', 'crosswiki spam': 'G6', 'cross-wiki spam': 'G6',
	engano: 'G7', 1: 'G7', 7: 'G7', 12: 'G7', 'subpágina': 'G7',
	cat: 'C1', categ: 'C1', categoria: 'C1',
	disc: 'D2', discussao: 'D2', 'discussão': 'D2', 18: 'D2',
	'usuário': 'U1',
	predef: 'P1', 'predefinição': 'P1',
	14: 'F1',
	redir: 'R1', redirect: 'R1', salto: 'R1', 17: 'R1',
	9: 'R2'
};

/* ================================================================== *
 * Eliminação semirrápida (módulo Semirrápida)
 *
 * Justificativas-padrão por assunto, portadas de
 * fastb.defaultJustificationsESR. template = predefinição própria do assunto
 * (usada como {{subst:<template>|1=~~~~|2=<justificativa>}}).
 * ================================================================== */

( function () {
	var FONTES = ' Páginas pessoais, sites de fãs, sites colaborativos (como Discogs, IMDb, Wikipédia, etc.), fóruns de discussão,'
			+ ' blogues (como Blogspot, Blogger, WordPress, etc.) e redes sociais (como Facebook, Instagram, Twitter, etc.)'
			+ ' não são fontes confiáveis.',
		SEM_FONTES = 'sem [[WP:FC|fontes confiáveis]] e [[WP:FI|independentes]] que confirmem as afirmações do texto e atestem ',
		GENERICO = 'Artigo ' + SEM_FONTES + 'notoriedade.';

	/** Texto completo, com o critério específico de notoriedade quando houver */
	function esr( lead, criterio ) {
		return lead + ' Ver [[WP:V|princípio da verificabilidade]] e [[WP:CDN|critérios de notoriedade]]'
			+ ( criterio ? ' (e o [[Wikipédia:Critérios de notoriedade/' + criterio[ 0 ] + '|critério específico para '
				+ criterio[ 1 ] + ']])' : '' )
			+ '.' + FONTES;
	}

	ronda.catalog.esrSubjects = [
		{ label: 'Arte', text: esr( GENERICO ) },
		{ label: 'Banda', template: 'ESR-banda', text: esr( 'Artigo sobre banda/grupo musical ' + SEM_FONTES
			+ 'a notoriedade do artista ou de sua obra.', [ 'Música', 'música' ] ) },
		{ label: 'Cantores, álbuns e músicas', text: esr( 'Artigo relacionado à música ' + SEM_FONTES
			+ 'a notoriedade do artista ou de sua obra.', [ 'Música', 'música' ] ) },
		{ label: 'Ciência', text: esr( GENERICO ) },
		{ label: 'Ciências sociais', text: esr( GENERICO ) },
		{ label: 'Educação', text: esr( GENERICO, [ 'Educação', 'educação' ] ) },
		{ label: 'Entretenimento', text: esr( GENERICO ) },
		{ label: 'Esporte/desporto', text: esr( GENERICO, [ 'Desporto', 'desporto' ] ) },
		{ label: 'História e sociedade', text: esr( GENERICO ) },
		{ label: 'Medicina', text: esr( GENERICO ) },
		{ label: 'Organização', template: 'ESR-organização', text: esr( 'Artigo sobre organização '
			+ SEM_FONTES + 'a notoriedade da organização.' ) },
		{ label: 'Países', text: esr( GENERICO ) },
		{ label: 'Pessoas', template: 'ESR-bio', text: esr( 'Biografia ' + SEM_FONTES
			+ 'a notoriedade do biografado.', [ 'Biografias', 'biografias' ] ) },
		{ label: 'Política', text: esr( GENERICO, [ 'Política', 'política' ] ) }
	];
}() );

/* ================================================================== *
 * Pedidos (módulo Pedido), portado de fastb.buttons.requests
 *
 *   page     página de pedidos; o modelo vem de <page>/Padrão, onde
 *            "Nome ou IP"/"página"/"Exemplo" vira o alvo e "Razão", a argumentação
 *   target   'user' (pede usuário; pode ocultar o nome) | 'page' | 'free' (Outro)
 *   history  dois campos de página (Página 1 / Página 2)
 *   noText   sem argumentação (Nome impróprio)
 * ================================================================== */

ronda.catalog.requests = [
	{ id: 'vandalismo', label: 'Vandalismo', target: 'user', page: 'Wikipédia:Pedidos/Notificações de vandalismo',
		title: 'Notificar a ação de um vândalo',
		placeholder: 'Dê mais detalhes sobre o vandalismo.' },
	{ id: 'desprotecao', label: 'Desproteção', target: 'page', page: 'Wikipédia:Pedidos/Desproteção',
		title: 'Pedir a desproteção de uma página', placeholder: 'Justifique o pedido de desproteção.' },
	{ id: 'edicao', label: 'Edição', target: 'page', page: 'Wikipédia:Pedidos/Páginas protegidas',
		title: 'Pedir uma alteração numa página protegida', placeholder: 'Especifique a alteração e o motivo.' },
	{ id: 'historico', label: 'Histórico', target: 'page', history: true, page: 'Wikipédia:Pedidos/Histórico',
		title: 'Pedir a fusão do histórico de uma página com outra', placeholder: 'Justifique a fusão de históricos.' },
	{ id: 'protecao', label: 'Proteção', target: 'page', page: 'Wikipédia:Pedidos/Proteção',
		title: 'Pedir a proteção de uma página', placeholder: 'Justifique o pedido de proteção.' },
	{ id: 'restauro', label: 'Restauro', target: 'page', page: 'Wikipédia:Pedidos/Restauro',
		title: 'Pedir o restauro de uma página', placeholder: 'Justifique o pedido de restauro.' },
	{ id: 'ocultacao', label: 'Ocultação', target: 'page', page: 'Wikipédia:Pedidos/Ocultação',
		title: 'Pedir a ocultação de uma ou mais edições', placeholder: 'Especifique as edições e o motivo.' },
	{ id: 'nome', label: 'Nome impróprio', target: 'user', noText: true, page: 'Wikipédia:Pedidos/Revisão de nomes de usuário',
		title: 'Notificar um usuário com nome impróprio' },
	{ id: 'incidente', label: 'Incidente', target: 'user', page: 'Wikipédia:Pedidos/Notificação de incidentes',
		title: 'Notificar incidentes urgentes de conduta', placeholder: 'Esclareça o pedido.' },
	{ id: 'outro', label: 'Outro', target: 'free', page: 'Wikipédia:Pedidos/Outros',
		title: 'Fazer um pedido sobre outro assunto', placeholder: 'Esclareça o pedido.' }
];

/*
 * Filas de pedidos (administração): seções das páginas de pedidos ainda sem resposta.
 * Como no AssistenteEncerramentos: cada pedido é uma seção de nível 2, e está
 * respondido quando, logo depois do título, começa por {{Respondido|…}} ou {{Respondido2|…}}.
 *   id      id da fila (Filas)        right    direito para ver a fila
 *   config  chave em config.adminQueues (desligável nas preferências)
 */

var wpPedidosP = 'Wikipédia:Pedidos/';
	
ronda.catalog.requestQueues = [
	{ id: 'PPROT', page: wpPedidosP + 'Proteção', right: 'protect', config: 'protection',
		label: 'Pedidos de proteção', title: 'Pedidos de proteção ainda sem resposta, os mais antigos primeiro' },
	{ id: 'PREST', page: wpPedidosP + 'Restauro', right: 'undelete', config: 'undelete',
		label: 'Pedidos de restauro', title: 'Pedidos de restauro ainda sem resposta, os mais antigos primeiro' },
	{ id: 'PVAND', page: wpPedidosP + 'Notificações de vandalismo', right: 'block', config: 'vandalism',
		label: 'Notificações de vandalismo', title: 'Notificações de vandalismo ainda sem resposta, as mais antigas primeiro' },
	{ id: 'PINCI', page: wpPedidosP + 'Notificação de incidentes', right: 'block', config: 'incident',
	 	label: 'Notificações de incidentes', title: 'Notificações de incidentes ainda sem resposta, as mais antigas primeiro' }
];

/* ================================================================== *
 * Estatutos (concessão pelo painel Informações do usuário), como no
 * AssistenteDeEstatutos: mensagem na discussão de quem recebe o estatuto.
 * ================================================================== */

ronda.catalog.groupMessages = {
	sysop: '{{subst:Novo administrador}}',
	rollbacker: '{{subst:Novo reversor}}',
	'interface-admin': '{{subst:Novo administrador de interface}}',
	autoreviewer: '{{subst:Novo autorrevisor}}',
	bureaucrat: '{{subst:Novo burocrata}}',
	eliminator: '{{subst:Novo eliminador}}'
};

/* ================================================================== *
 * Sugestões de duração: bloqueio (pelo número de bloqueios anteriores) e
 * proteção (pelo número de proteções anteriores). A última vale para os demais.
 * ================================================================== */

ronda.catalog.blockLadder = {
	ip: [ '31 hours', '1 week', '1 month', '3 months', '1 year' ],
	user: [ '1 day', '1 week', '1 month', 'infinite' ],
	temp: [ '1 day', '1 week', '1 month', '3 months' ]
};

ronda.catalog.protectLadder = [ '1 week', '1 month', '3 months', '1 year', 'infinite' ];

/* ================================================================== *
 * Busca de fontes (artigos) e PetScan (categorias)
 * ================================================================== */

ronda.catalog.search = [
	{ label: 'Google', title: 'Pesquisar o título no Google', url: '//www.google.com/search?&as_eq=wikipedia&as_epq=' },
	{ label: 'Google Notícias', title: 'Pesquisar o título no Google Notícias', url: '//google.com/search?tbm=nws&q=' },
	{ label: 'Google Livros', title: 'Pesquisar o título no Google Livros', url: '//books.google.com/books?&as_brr=0&as_epq=' },
	{ label: 'Google Acadêmico', title: 'Pesquisar o título no Google Acadêmico', url: '//scholar.google.com/scholar?q=' },
	{ label: 'Google Brasil', title: 'Pesquisar o título no Google Brasil', url: '//www.google.com/search?cr=countryBR&q=' },
	{ label: 'Google Portugal', title: 'Pesquisar o título no Google Portugal', url: '//www.google.com/search?cr=countryPT&q=' },
	{ label: 'Bing', title: 'Pesquisar o título no Bing', url: '//www.bing.com/search?q=' }
];

/*
 * PetScan: consultas prontas na categoria. params é um objeto ou uma função ( agora ) → objeto
 * (para datas relativas). group separa as linhas do painel.
 */
function petscanDate( now, days ) {
	return new Date( now - days * 864e5 ).toISOString().slice( 0, 10 ).replace( /-/g, '' );
}

ronda.catalog.petscan = [
	{ group: 'manutencao', label: 'Sem fontes', title: 'Páginas desta categoria que precisam de fontes', params: { templates_yes: 'Sem-fontes' } },
	{ group: 'manutencao', label: 'Revisão', title: 'Páginas desta categoria que precisam de revisão', params: { templates_yes: 'Revisão' } },
	{ group: 'manutencao', label: 'Wikificação', title: 'Páginas desta categoria que precisam de wikificação', params: { templates_yes: 'Wikificação' } },
	{ group: 'tamanho', label: 'Menos de 1 000 bytes ou 4 links', title: 'Páginas pequenas desta categoria', params: { smaller: 1000, minlinks: 4 } },
	{ group: 'tamanho', label: 'Menos de 500 bytes ou 2 links', title: 'Páginas muito pequenas desta categoria', params: { smaller: 500, minlinks: 2 } },
	{ group: 'dados', label: 'Sem item no Wikidata', title: 'Páginas desta categoria ainda não ligadas a um item do Wikidata', params: { wikidata_item: 'without' } },
	{ group: 'dados', label: 'Sem imagem', title: 'Páginas desta categoria sem imagem principal', params: { page_image: 'no' } },
	{ group: 'tempo', label: 'Criadas nos últimos 7 dias', title: 'Páginas desta categoria criadas na última semana', params: { max_age: 168, only_new: 'on' } },
	{ group: 'tempo', label: 'Criadas nos últimos 30 dias', title: 'Páginas desta categoria criadas no último mês', params: { max_age: 720, only_new: 'on' } },
	{ group: 'tempo', label: 'Sem edição há mais de 1 ano', title: 'Páginas desta categoria cuja última edição tem mais de um ano', params: function ( now ) {
		return { before: petscanDate( now, 365 ) };
	} },
	{ group: 'tempo', label: 'Sem edição há mais de 5 anos', title: 'Páginas desta categoria cuja última edição tem mais de cinco anos', params: function ( now ) {
		return { before: petscanDate( now, 5 * 365 ) };
	} }
];

}( window.ronda ) );

/* ===== Ronda-patrulha.js ===== */
/**
 * Ronda — patrulha
 *
 * Reúne, num só arquivo, os módulos ligados a edições e usuários:
 * - Reverter e Avisar (sucessores do Reversão e Avisos; Avisar sempre disponível em
 *   diffs, reversões e versões antigas);
 * - Usuário (painel do usuário-alvo, como no FastButtons);
 * - Listar (páginas vigiadas, mudanças recentes, páginas novas, edições a
 *   revisar e eliminação rápida);
 * - reversão rápida (BF / normal / vandalismo) e "restaurar esta versão" em
 *   diffs, histórico, contribuições, mudanças recentes e páginas vigiadas.
 * Cada módulo continua no seu próprio bloco (escopo isolado).
 */

/**
 * Ronda — módulos Reverter e Avisar (sucessores do Reversão e Avisos)
 *
 * Reverter (no diff):
 * - Desfaz as edições até a versão da esquerda com undo/undoafter, que sempre
 *   parte da versão atual: nada de reescrever o texto antigo por cima.
 * - Antes de reverter, confere quem editou depois da versão da esquerda. Se houver
 *   edições de outras pessoas, avisa e só prossegue com confirmação explícita.
 * - Quem tem o direito "rollback" pode usar a reversão rápida quando ela tem
 *   exatamente o mesmo efeito (todas as edições posteriores são do usuário revertido).
 * - Pode marcar a edição como patrulhada e enviar avisos na mesma operação.
 *
 * Avisar (no diff, após uma reversão, na página/discussão do usuário e nas contribuições):
 * - Avisos de múltipla escolha a partir de um catálogo único (ronda.catalog.warnings).
 * - Sugere o nível do aviso a partir da discussão do usuário: marcas ocultas
 *   deixadas pelo Ronda e resumos de edição do Reversão e Avisos/FastButtons, dentro de uma
 *   janela de dias configurável. Depois do terceiro aviso, sugere o bloqueio.
 * - Boas-vindas opcionais junto do aviso, como o "bv+1" do Reversão e Avisos.
 * - Nome impróprio: aviso + pedido em WP:Pedidos/Revisão de nomes de usuário.
 */
/* jshint laxbreak: true */
/* global mw, $ */
/* Arquivo de origem dos módulos registrados a seguir (no gadget, a barra os ordena por ele) */
window.ronda.currentFile = 'Ronda-patrulha.js';

( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

var DAY = 864e5,
	LEVEL_WORDS = { 2: 'Segundo ', 3: 'Terceiro ' },
	LEVEL_ORDINAL = { 1: 'primeiro', 2: 'segundo', 3: 'terceiro' };

function cfg() {
	return ronda.config.warnings;
}

function talkTitle( user ) {
	return mw.config.get( 'wgFormattedNamespaces' )[ 3 ] + ':' + user;
}

/** A página aberta é a discussão do usuário (não uma subpágina dela) */
function onTalkOf( user ) {
	return mw.config.get( 'wgNamespaceNumber' ) === 3 && String( mw.config.get( 'wgTitle' ) || '' ).replace( /_/g, ' ' ) === user;
}

/* ================================================================== *
 * Funções puras
 * ================================================================== */

function lcfirst( s ) {
	return s.charAt( 0 ).toLowerCase() + s.slice( 1 );
}

function normalize( s ) {
	return String( s || '' ).replace( /\s+/g, ' ' ).trim().toLowerCase();
}

function escapeRe( s ) {
	return s.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );
}

/** Código do aviso no nível pedido */
function codeFor( item, level ) {
	return item.levels ? item.levels[ level ] : item.code;
}

/** Usa $pagina, $nivel e $<campo>; parâmetros vazios no fim são retirados */
function fill( code, values ) {
	return code.replace( /\$([a-z]+)/g, function ( all, key ) {
		return Object.prototype.hasOwnProperty.call( values, key ) ? String( values[ key ] ) : all;
	} ).replace( /(?:\|\s*(?:\w+\s*=\s*)?)+$/, '' ); // parâmetros vazios no fim (|, |1=) saem
}

function needsPage( item ) {
	var codes = item.levels
		? Object.keys( item.levels ).map( function ( k ) {
			return item.levels[ k ];
		} )
		: [ item.code ];

	return codes.some( function ( c ) {
		return c.indexOf( '$pagina' ) !== -1;
	} );
}

/** Resumo: nível 1 = summary; níveis 2 e 3 = "Segundo/Terceiro aviso…", como no Reversão e Avisos */
function summaryFor( item, level ) {
	return item.levels && LEVEL_WORDS[ level ]
		? LEVEL_WORDS[ level ] + lcfirst( item.summary )
		: item.summary;
}

/**
 * Wikitexto de um aviso.
 * @param {Object} item Item de ronda.catalog.warnings
 * @param {number|null} level
 * @param {Object} values { pagina, <campos> }
 * @return {string}
 */
function build( item, level, values ) {
	var key, text,
		v = { nivel: level || '', dif: '' };

	// Campos opcionais e o diff que não vierem preenchidos saem vazios (e são retirados do fim)
	( item.fields || [] ).forEach( function ( f ) {
		v[ f.key ] = '';
	} );
	for ( key in values ) {
		if ( Object.prototype.hasOwnProperty.call( values, key ) ) {
			v[ key ] = values[ key ];
		}
	}

	text = '{{' + ( item.subst === false ? '' : 'subst:' ) + fill( codeFor( item, level ), v ) + '}}';

	if ( item.sign !== false ) {
		text += ' ~~' + '~~';
	}

	return text;
}

var MESES = [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
	'agosto', 'setembro', 'outubro', 'novembro', 'dezembro' ];

/** Nome da série (prefixo sem o nível) a partir do código do nível 1: 'Aviso-spam1|…' → 'Aviso-spam' */
function seriesName( item ) {
	var c = item.levels && item.levels[ 1 ];

	return c ? c.split( '|' )[ 0 ].replace( /1$/, '' ).trim() : '';
}

/** Data de uma assinatura da pt.wiki ("15h30min de 8 de dezembro de 2026 (UTC)") em ms, ou NaN */
function signatureTime( s ) {
	var m = /(\d{1,2})h(\d{2})min de (\d{1,2}) de ([a-zç]+) de (\d{4}) \(UTC\)/i.exec( s || '' ),
		month = m ? MESES.indexOf( m[ 4 ].toLowerCase() ) : -1;

	return month === -1 ? NaN : Date.UTC( Number( m[ 5 ] ), month, Number( m[ 3 ] ), Number( m[ 1 ] ), Number( m[ 2 ] ) );
}

/**
 * Marcas padronizadas das predefinições de aviso em série:
 * <!-- Substituído da Predefinição:Aviso-spam2 --> seguida da assinatura (mesma linha).
 * @return {Array} [ { level, time } ]
 */
function standardMarks( item, text ) {
	var m, re, name = seriesName( item ), out = [];

	if ( !name ) {
		return out;
	}
	// Primeira letra sem distinção de maiúsculas; espaço e sublinhado equivalentes
	re = new RegExp( '<!--\\s*Substitu[íi]do da Predefinição:\\s*[' + escapeRe( name.charAt( 0 ).toUpperCase() ) +
		escapeRe( name.charAt( 0 ).toLowerCase() ) + ']' +
		escapeRe( name.slice( 1 ) ).replace( /[ _]/g, '[ _]' ) + '([1-3])\\s*-->([^\\n]*)', 'g' );
	while ( ( m = re.exec( text || '' ) ) ) {
		out.push( { level: Number( m[ 1 ] ), time: signatureTime( m[ 2 ] ) } );
	}
	return out;
}

/**
 * Aviso mais alto desta série já recebido dentro da janela.
 * Fontes: marca padronizada das predefinições (<!-- Substituído da Predefinição:Aviso-x2 -->,
 * com a data da assinatura), marcas do Ronda no texto atual e resumos de edição do histórico
 * ("Aviso sobre X", "Segundo aviso sobre X", "Bem vindo + Aviso sobre X"…).
 * @param {Object} item
 * @param {Array} revisions [ { timestamp, comment } ] da discussão do usuário
 * @param {string} text Conteúdo atual da discussão
 * @param {number} now Data atual (ms)
 * @param {number} days Janela, em dias
 * @return {Object|null} { level, time, source: 'predefinicao' | 'ronda' | 'resumo' }
 */
function previous( item, revisions, text, now, days ) {
	var m, re,
		best = null,
		since = now - days * DAY,
		base = normalize( item.summary ),
		needles = ( item.match || [] ).map( normalize );

	if ( !item.levels ) {
		return null;
	}

	function consider( level, time, source ) {
		if ( isNaN( time ) || time < since || time > now + DAY ) {
			return;
		}
		if ( !best || level > best.level || ( level === best.level && time > best.time ) ) {
			best = { level: level, time: time, source: source };
		}
	}

	standardMarks( item, text ).forEach( function ( x ) {
		consider( x.level, x.time, 'predefinicao' );
	} );

	// Marca oculta das versões anteriores (até a 0.17.15), que ainda pode estar nas discussões
	re = new RegExp( '<!-- ronda-aviso:' + escapeRe( item.id ) + '(?::(\\d))?:(\\d{4}-\\d{2}-\\d{2}) -->', 'g' );
	while ( ( m = re.exec( text || '' ) ) ) {
		consider( Number( m[ 1 ] || 1 ), Date.parse( m[ 2 ] + 'T12:00:00Z' ), 'ronda' );
	}

	( revisions || [] ).forEach( function ( r ) {
		var time = Date.parse( r.timestamp );

		String( r.comment || '' ).split( ';' ).forEach( function ( part ) {
			var p = normalize( part ).replace( /^bem[ -]?vindo\s*\+\s*/, '' ),
				level = /^segundo /.test( p ) ? 2 : /^terceiro /.test( p ) ? 3 : 1,
				core = level > 1 ? p.replace( /^(segundo|terceiro) /, '' ) : p;

			if ( core === base || needles.some( function ( n ) {
				return p.indexOf( n ) !== -1;
			} ) ) {
				consider( level, time, 'resumo' );
			}
		} );
	} );

	return best;
}

/** Próximo nível a partir do anterior; depois do 3º, sugere o bloqueio */
/**
 * Confirmações antes de avisar, como no Twinkle:
 * - o mesmo aviso nas últimas 24 h (marcas do Ronda ou resumos de edição);
 * - qualquer edição na discussão no último minuto (outra pessoa pode ter avisado).
 * @return {Array} textos dos alertas
 */
function confirmations( chosen, talk, now ) {
	var out = [],
		last = talk.revisions && talk.revisions[ 0 ];

	chosen.forEach( function ( c ) {
		var item = c.item,
			base = normalize( item.summary ),
			recent = item.levels
				? previous( item, talk.revisions, talk.text, now, 1 )
				: ( talk.revisions || [] ).some( function ( r ) {
					return Date.parse( r.timestamp ) > now - DAY && normalize( r.comment || '' ).indexOf( base ) !== -1;
				} );

		if ( recent ) {
			out.push( ronda.msg( 'patrulha-o-aviso-ja-foi-deixado-nas', item.label ) );
		}
	} );

	if ( last && Date.parse( last.timestamp ) > now - 60000 ) {
		out.push( ronda.msg( 'patrulha-a-discussao-do-usuario-foi-editada', last.comment ? ' ("' + last.comment + '")' : '' ) );
	}
	return out;
}

function suggest( prev ) {
	if ( !prev ) {
		return { level: 1, block: false };
	}
	if ( prev.level >= 3 ) {
		return { level: 3, block: true };
	}
	return { level: prev.level + 1, block: false };
}

/** Prazo de um bloqueio em milissegundos (sem prazo = Infinity) */
function expiryTime( expiry ) {
	return !expiry || /^(infinit|indefinit|never)/i.test( expiry ) ? Infinity : Date.parse( expiry );
}

/**
 * Bloqueio ativo do usuário, a partir da consulta do Avisar: list=users (blockinfo)
 * para contas; list=blocks (bkip, que inclui os bloqueios de intervalo) para IPs.
 * Com vários bloqueios, vale o total antes do parcial e, entre eles, o que termina por último.
 * @return {Object|null} { expiry, infinite, by, reason, partial, range }
 */
function blockOf( q, user ) {
	var u = ( ( q && q.users ) || [] )[ 0 ],
		list = ( ( q && q.blocks ) || [] ).map( function ( b ) {
			return { expiry: b.expiry, by: b.by, reason: b.reason || '', user: b.user,
				partial: !!b.partial || !$.isEmptyObject( b.restrictions || {} ) };
		} ),
		b;

	if ( u && u.blockid ) {
		list.push( { expiry: u.blockexpiry, by: u.blockedby, reason: u.blockreason || '', partial: !!u.blockpartial } );
	}
	b = list.sort( function ( x, y ) {
		var tx = expiryTime( x.expiry ),
			ty = expiryTime( y.expiry );

		return ( Number( x.partial ) - Number( y.partial ) ) || ( tx === ty ? 0 : tx < ty ? 1 : -1 );
	} )[ 0 ];
	if ( !b ) {
		return null;
	}
	return {
		expiry: b.expiry,
		infinite: expiryTime( b.expiry ) === Infinity,
		by: b.by || '',
		reason: b.reason,
		partial: b.partial,
		// Bloqueio de um intervalo que inclui o IP (ex.: 192.0.2.0/24)
		range: b.user && b.user !== user && /\//.test( b.user ) ? b.user : null
	};
}

/** "Fulano tem um bloqueio total até 30/11/2026, 15:00." (ou "… sem prazo (indefinido).") */
function blockText( block, user ) {
	var kind = ronda.msg( block.partial ? 'patrulha-aviso-bloqueio-parcial' : 'patrulha-aviso-bloqueio-total' );

	return block.infinite
		? ronda.msg( 'patrulha-bloqueado-indefinido', user, kind )
		: ronda.msg( 'patrulha-bloqueado-ate', user, new Date( block.expiry ).toLocaleString( 'pt-BR', { dateStyle: 'short', timeStyle: 'short' } ), kind );
}

/** Motivo do bloqueio sem a marcação de ligações: [[alvo|texto]] → texto, [[alvo]] → alvo */
function plainReason( text ) {
	return ronda.util.plainLinks( text );
}

/** Algum dos avisos escolhidos pede confirmação por o usuário estar bloqueado? (as notificações de bloqueio, não) */
function blockedConfirm( chosen, block ) {
	return !!block && chosen.some( function ( c ) {
		return !c.item.blocked;
	} );
}

/** Usuário experiente: mais de `limit` edições (warnings.experienced; 0 desliga) */
function experienced( edits, limit ) {
	limit = Number( limit ) || 0;
	return limit > 0 && typeof edits === 'number' && edits > limit;
}

/**
 * Plano de reversão.
 * @param {Array} revs Revisões da mais nova para a mais antiga (rvendid = oldId)
 * @param {number} oldId Versão da esquerda (a que será restaurada)
 * @param {string} target Usuário revertido
 * @return {Object} { latest, restored, newer: [], others: [], reached }
 */
function analyzeRevert( revs, oldId, target ) {
	var restored = null,
		newer = [],
		others = [];

	( revs || [] ).forEach( function ( r ) {
		var user = r.userhidden ? ronda.msg( 'patrulha-nome-oculto' ) : r.user;

		if ( restored ) {
			return;
		}
		if ( r.revid === oldId ) {
			restored = r;
			return;
		}
		newer.push( r );
		if ( user !== target && others.indexOf( user ) === -1 ) {
			others.push( user );
		}
	} );

	return {
		latest: ( revs && revs[ 0 ] ) || null,
		restored: restored,
		newer: newer,
		others: others,
		reached: !!restored
	};
}

/** Resumo da reversão (ronda.revertSummary): $1 = autor da versão restaurada, $2 = usuário revertido, $3 = versão */
function revertSummary( tpl, restoredUser, target, oldId, comment ) {
	return ronda.revertSummary( tpl, { restored: restoredUser || undefined, target: target, revid: oldId, comment: comment } );
}

/** Discussão do usuário: histórico recente, texto atual e categorias de notificado */
ronda.loadTalk = loadTalk;

ronda.warnings = {
	fill: fill,
	build: build,
	needsPage: needsPage,
	summaryFor: summaryFor,
	previous: previous,
	seriesName: seriesName,
	signatureTime: signatureTime,
	difUrl: difUrl,
	suggest: suggest,
	confirmations: confirmations,
	blockOf: blockOf,
	blockText: blockText,
	blockedConfirm: blockedConfirm,
	experienced: experienced
};

ronda.revert = {
	analyze: analyzeRevert,
	summary: revertSummary,
	alreadyReverted: alreadyReverted
};

/* ================================================================== *
 * Leituras
 * ================================================================== */

/** O usuário já está numa categoria de notificado que vale para este aviso? Devolve a entrada ou null */
function notified( item, talk ) {
	var cats = ( talk && talk.categories ) || [];

	return ( ronda.catalog.notifiedCategories || [] ).filter( function ( c ) {
		return cats.indexOf( c.category ) !== -1 && ( c.groups || [] ).indexOf( item.group ) !== -1;
	} )[ 0 ] || null;
}

function loadTalk( user ) {
	var title = talkTitle( user );

	// .then( first ) deixa só os dados (mw.Api resolve com dados + jqXHR)
	function first( data ) {
		return data;
	}

	return $.when(
		ronda.api.get( {
			action: 'query',
			titles: title,
			prop: 'revisions',
			rvprop: 'timestamp|comment',
			rvlimit: 50
		} ).then( first ),
		ronda.api.get( {
			action: 'query',
			titles: title,
			rvprop: 'content',
			rvslots: 'main',
			// Categorias de usuário já notificado (ex.: nome impróprio)
			prop: 'revisions|categories',
			clcategories: ( ronda.catalog.notifiedCategories || [] ).map( function ( c ) {
				return c.category;
			} ).join( '|' ) || undefined
		} ).then( first )
	).then( function ( a, b ) {
		var hist = a.query.pages[ 0 ],
			cur = b.query.pages[ 0 ];

		return {
			exists: !hist.missing,
			revisions: hist.revisions || [],
			text: cur.revisions ? cur.revisions[ 0 ].slots.main.content : '',
			categories: ( cur.categories || [] ).map( function ( c ) {
				return c.title;
			} )
		};
	} );
}

/**
 * Situação do usuário para o Avisar: bloqueio ativo e, para contas, o número de edições.
 * Nunca rejeita: se a consulta falhar, o diálogo abre sem essas informações.
 * @return {Promise} { block: blockOf() ou null, edits: número ou null }
 */
/* ---------------- Guerra de edições ---------------- */

var REVERT_TAGS = [ 'mw-rollback', 'mw-undo', 'mw-manual-revert' ],
	WAR_LIMIT = 3;

/**
 * Reversões por usuário entre as edições dadas (etiquetas de reversão do MediaWiki).
 * @return {Object[]} [ { user, n } ], do que mais reverteu para o que menos
 */
function revertCounts( revisions ) {
	var by = {};

	( revisions || [] ).forEach( function ( r ) {
		if ( r.user && ( r.tags || [] ).some( function ( t ) {
			return REVERT_TAGS.indexOf( t ) !== -1;
		} ) ) {
			by[ r.user ] = ( by[ r.user ] || 0 ) + 1;
		}
	} );
	return Object.keys( by ).map( function ( u ) {
		return { user: u, n: by[ u ] };
	} ).sort( function ( a, b ) {
		return b.n - a.n;
	} );
}

/** Edições das últimas 24 h na página, com as etiquetas */
function loadRecentRevisions( title ) {
	return ronda.api.get( { action: 'query', titles: title, prop: 'revisions', rvprop: 'user|timestamp|tags', rvlimit: 100,
		rvend: new Date( Date.now() - 864e5 ).toISOString() } ).then( function ( d ) {
		return ( ( ( d.query || {} ).pages || [] )[ 0 ] || {} ).revisions || [];
	}, function () {
		return [];
	} );
}

ronda.editWar = { counts: revertCounts, load: loadRecentRevisions, LIMIT: WAR_LIMIT };

/* ---------------- Edições revertidas (para as notificações de vandalismo) ---------------- */

/** Das contribuições (mais novas primeiro), as que foram revertidas (etiqueta mw-reverted), até max */
function revertedDiffs( contribs, max ) {
	return ( contribs || [] ).filter( function ( c ) {
		return c.revid && ( c.tags || [] ).indexOf( 'mw-reverted' ) !== -1;
	} ).slice( 0, max || 10 ).map( function ( c ) {
		return { title: c.title, revid: c.revid };
	} );
}

/** "Edições revertidas: [[Especial:Diff/1|1]], [[Especial:Diff/2|2]]." ou '' */
function diffsText( list ) {
	return list && list.length ? ronda.msg( 'patrulha-diffs-revertidos' ) + ' ' + list.map( function ( d, i ) {
		return '[[Special:Diff/' + d.revid + '|' + ( i + 1 ) + ']]';
	} ).join( ', ' ) + '.' : '';
}

/** Edições do usuário revertidas nos últimos `days` dias (padrão 7); nunca rejeita */
function loadRevertedDiffs( user, days ) {
	return ronda.api.get( { action: 'query', list: 'usercontribs', ucuser: user, ucprop: 'ids|title|tags|timestamp', uclimit: 100,
		ucend: new Date( Date.now() - ( days || 7 ) * 864e5 ).toISOString() } ).then( function ( d ) {
		return revertedDiffs( ( d.query || {} ).usercontribs, 10 );
	}, function () {
		return $.Deferred().resolve( [] ).promise();
	} );
}

ronda.reverted = { diffs: revertedDiffs, text: diffsText, load: loadRevertedDiffs };

/**
 * Já revertido por outra pessoa? A edição mais recente não é do usuário, é uma reversão
 * (etiqueta do MediaWiki) e o usuário editou antes dela.
 * @param {Array} revs Revisões da mais nova para a mais antiga, com user, tags e timestamp
 * @return {Object|null} { by, timestamp, revid }
 */
function alreadyReverted( revs, target ) {
	var top = ( revs || [] )[ 0 ];

	if ( !top || !target || top.user === target || !( top.tags || [] ).some( function ( t ) {
		return REVERT_TAGS.indexOf( t ) !== -1;
	} ) ) {
		return null;
	}
	return revs.slice( 1 ).some( function ( r ) {
		return r.user === target;
	} ) ? { by: top.userhidden ? ronda.msg( 'patrulha-nome-oculto' ) : top.user, timestamp: top.timestamp, revid: top.revid } : null;
}

function loadStanding( user ) {
	var isIP = mw.util.isIPAddress( user, true ),
		params = isIP
			? { action: 'query', list: 'blocks', bkip: user, bkprop: 'user|by|expiry|reason|flags', bklimit: 10 }
			: { action: 'query', list: 'users', ususers: user, usprop: 'editcount|blockinfo' };

	return ronda.api.get( params ).then( function ( data ) {
		var q = ( data && data.query ) || {},
			u = ( q.users || [] )[ 0 ];

		return {
			block: blockOf( q, user ),
			edits: u && !u.missing && !u.invalid && typeof u.editcount === 'number' ? u.editcount : null
		};
	}, function () {
		return $.Deferred().resolve( { block: null, edits: null } ).promise();
	} );
}

/**
 * Revisões de uma página, da atual até baseId (inclusive), seguindo a continuação: um
 * diff longo (ex.: semanas de edições) não para nas primeiras 50. Até DOWN_TO_PAGES
 * consultas de 'max' (500, ou 5000 com apihighlimits); além disso, a lista vem sem a base.
 * @return {jQuery.Promise} resolve com { query: { pages: [ { …, revisions } ] } }
 */
var DOWN_TO_PAGES = 10;

ronda.revisionsDownTo = function ( title, baseId, rvprop ) {
	var all = [],
		first = null;

	function step( cont, n ) {
		return ronda.api.get( $.extend( { action: 'query', titles: title, prop: 'revisions', rvprop: rvprop,
			rvlimit: 'max', rvendid: baseId }, cont || {} ) ).then( function ( data ) {
			var p = ( ( data.query && data.query.pages ) || [] )[ 0 ] || {};

			first = first || p;
			all = all.concat( p.revisions || [] );
			if ( data.continue && n + 1 < DOWN_TO_PAGES ) {
				return step( data.continue, n + 1 );
			}
			return { query: { pages: [ $.extend( {}, first, { revisions: all } ) ] } };
		} );
	}
	return step( null, 0 );
};

function loadRevertPlan( ctx ) {
	return ronda.revisionsDownTo( ctx.page, ctx.oldId, 'ids|user|timestamp|tags' ).then( function ( data ) {
		var page = data.query.pages[ 0 ],
			plan = analyzeRevert( page.revisions || [], ctx.oldId, ctx.targetUser );

		plan.reverted = alreadyReverted( page.revisions || [], ctx.targetUser );
		return plan;
	} );
}

/* ================================================================== *
 * Interface
 * ================================================================== */

function formatDate( time ) {
	return ronda.util.formatDate( time );
}

function userLinks( user ) {
	return $( '<span></span>' ).append(
		$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( talkTitle( user ) ) ).text( user ),
		' (',
		$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( 'Special:Contributions/' + user ) ).text( ronda.msg( 'patrulha-contribuicoes' ) ),
		')'
	);
}

/** "a", "a e b", "a, b e c" */
function listText( values ) {
	return ronda.util.listText( values );
}

/** Campo de várias caixas de seleção (fields[].checks) dentro dos parâmetros de um aviso */
function checksField( f, $params ) {
	var $box = $( '<div class="ronda-checks"></div>' ),
		boxes = f.checks.map( function ( c ) {
			var cb = ronda.ui.checkbox( c[ 1 ], false );

			cb.$element.attr( 'title', c[ 2 ] || '' );
			cb.$input.on( 'change', function () {
				$box.removeClass( 'ui-state-error' );
			} );
			$box.append( cb.$element );
			return { value: c[ 0 ], cb: cb };
		} );

	$params.append( $( '<div class="ronda-row"></div>' ).append( $( '<label></label>' ).text( f.label ), $box ) );
	return {
		def: f,
		$input: $box,
		get: function () {
			return listText( boxes.filter( function ( b ) {
				return b.cb.isChecked();
			} ).map( function ( b ) {
				return b.value;
			} ) );
		}
	};
}

/**
 * @param {Object} ctx
 * @param {string} mode 'revert' | 'warn'
 * @param {Object} talk Resultado de loadTalk()
 * @param {Object|null} plan Resultado de loadRevertPlan()
 * @param {Object} [standing] Resultado de loadStanding(): { block, edits }
 */
/** Endereço do diff da edição em questão (parâmetro dif= dos avisos em série), ou '' */
function difUrl( ctx ) {
	var id = ctx && ctx.newId,
		server = mw.config.get( 'wgServer' );

	return id && server && ( ctx.type === 'diff' || ctx.type === 'rollback' )
		? server + ( mw.config.get( 'wgScript' ) || '/w/index.php' ) + '?diff=' + id
		: '';
}

function showForm( ctx, mode, talk, plan, standing ) {
	var $dlg, $revertBox, $warnBox, cbForce, cbRollback, $comment, $revertNow,
		revertedEarly = false,
		user = ctx.targetUser,
		isIP = mw.util.isIPAddress( user ),
		now = Date.now(),
		days = cfg().window,
		canRevert = mode === 'revert' && plan && plan.reached && plan.newer.length > 0,
		rollbackable = canRevert && !plan.others.length && ronda.can( 'rollback' )
			&& plan.restored.user !== user,
		items = [],
		// Página do aviso: a da edição (diff, reversão, versão antiga), mesmo que seja uma página de usuário;
		// nas contribuições e ao só visitar a página ou a discussão do usuário, fica vazia
		$page = ronda.ui.text( ctx.ns !== -1 && ( ctx.type === 'diff' || ctx.type === 'rollback' || ctx.isRevision || [ 2, 3 ].indexOf( ctx.ns ) === -1 )
			? ctx.page : '', ronda.msg( 'patrulha-pagina-relacionada-ao-aviso' ) ),
		// O foco começa no filtro: digitar "vand" e Enter já marca o aviso
		$filter = ronda.ui.text( '', ronda.msg( 'patrulha-filtrar-avisos' ) ).addClass( 'ronda-filtro' ).attr( 'autofocus', 'autofocus' ),
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		$content = $( '<div></div>' );

	$content.append( ronda.ui.message( 'highlight', $( '<span></span>' ).append(
		document.createTextNode( ( isIP ? ronda.msg( 'patrulha-ip' ) : ronda.msg( 'patrulha-usuario' ) ) ),
		userLinks( user ),
		document.createTextNode( talk.exists ? '' : ronda.msg( 'patrulha-discussao-ainda-nao-criada' ) )
	) ) );

	standing = standing || {};

	// Bloqueio ativo: até quando, por quem e o motivo (ao enviar, o Ronda pede confirmação)
	if ( standing.block ) {
		// Texto vindo da wiki (motivo, autor) sempre como nó de texto, nunca como HTML
		$content.append( ronda.ui.message( 'error', $( '<span class="ronda-warn-blocked"></span>' ).append(
			$( '<b></b>' ).text( blockText( standing.block, user ) ),
			document.createTextNode( ( standing.block.range ? ' ' + ronda.msg( 'patrulha-bloqueio-intervalo', standing.block.range ) : '' )
				+ ( standing.block.by ? ' ' + ronda.msg( 'patrulha-bloqueio-por', standing.block.by ) : '' )
				+ ( standing.block.reason ? ' ' + ronda.msg( 'patrulha-bloqueio-motivo', plainReason( standing.block.reason ) ) : '' ) )
		) ) );
	}

	// Usuário experiente: um aviso padronizado provavelmente não surtirá efeito
	if ( experienced( standing.edits, cfg().experienced ) ) {
		$content.append( ronda.ui.message( 'highlight', $( '<span class="ronda-warn-experienced"></span>' ).text(
			ronda.msg( 'patrulha-usuario-experiente', user, standing.edits.toLocaleString( 'pt-BR' ), Number( cfg().experienced ).toLocaleString( 'pt-BR' ) )
		) ) );
	}

	// Guerra de edições: reverteu muitas vezes nesta página nas últimas 24 h
	if ( standing.reverts >= WAR_LIMIT ) {
		$content.append( ronda.ui.message( 'highlight', $( '<span class="ronda-warn-war"></span>' ).text(
			ronda.msg( 'patrulha-guerra-aviso', user, standing.reverts, ctx.page ) ) ) );
	}

	// Escalonamento: já recebeu o terceiro aviso de alguma série na janela → o próximo passo é o bloqueio
	if ( !standing.block ) {
		( function () {
			var top = ronda.catalog.warnings.filter( function ( item ) {
				return !( ( item.ip === true && !isIP ) || ( item.ip === false && isIP ) ) &&
					suggest( previous( item, talk.revisions, talk.text, now, days ) ).block;
			} );

			if ( top.length ) {
				$content.append( escalation( ctx, top ) );
			}
		}() );
	}

	/* ---------------- Reversão ---------------- */

	if ( mode === 'revert' ) {
		$revertBox = $( '<fieldset class="ui-widget-content ui-corner-all"></fieldset>' )
			.append( $( '<legend></legend>' ).text( ronda.msg( 'patrulha-reversao' ) ) );

		if ( !plan || !plan.reached ) {
			$revertBox.append( ronda.ui.message( 'error',
				ronda.msg( 'patrulha-ha-mais-de-50-edicoes-depois' ) ) );
		} else if ( !plan.newer.length ) {
			$revertBox.append( ronda.ui.message( 'highlight', ronda.msg( 'patrulha-a-versao-da-esquerda-ja-e' ) ) );
		} else {
			$revertBox.append( $( '<p></p>' ).append(
				document.createTextNode( ronda.msg( 'patrulha-desfaz-edicao-oes-e-volta-a', plan.newer.length ) ),
				$( '<b></b>' ).text( plan.restored.user || ronda.msg( 'patrulha-nome-oculto' ) ),
				document.createTextNode( ' de ' + formatDate( Date.parse( plan.restored.timestamp ) ) + '.' )
			) );

			// Outra pessoa já reverteu: o mais provável é que não haja nada a fazer
			if ( plan.reverted ) {
				$revertBox.append( ronda.ui.message( 'error', $( '<span class="ronda-ja-revertido"></span>' ).text(
					ronda.msg( 'patrulha-ja-revertido', plan.reverted.by, ronda.lists ? ronda.lists.age( plan.reverted.timestamp ) : formatDate( Date.parse( plan.reverted.timestamp ) ) ) ) ) );
			}

			if ( plan.others.length ) {
				cbForce = ronda.ui.checkbox( ronda.msg( 'patrulha-reverter-mesmo-assim-desfaz-tambem-as', plan.others.join( ', ' ) ), false );
				$revertBox.append(
					ronda.ui.message( 'error', ronda.msg( 'patrulha-depois-da-versao-da-esquerda-tambem', plan.others.join( ', ' ) ) ),
					cbForce.$element
				);
			}

			$comment = ronda.ui.text( '', ronda.msg( 'patrulha-acrescentado-ao-resumo-da-edicao' ) );
			$revertBox.append( ronda.ui.row( ronda.msg( 'patrulha-comentario-opcional' ), $comment ) );

			if ( rollbackable ) {
				cbRollback = ronda.ui.checkbox( ronda.msg( 'patrulha-usar-a-reversao-rapida-rollback' ), true );
				$revertBox.append( cbRollback.$element );
			}

			// Reverte já, enquanto os avisos são escolhidos; o botão principal passa a só enviar os avisos
			$revertNow = $( '<button type="button" class="ui-button-red"></button>' )
				.text( ronda.msg( 'patrulha-reverter-agora' ) )
				.attr( 'title', ronda.msg( 'patrulha-reverter-agora-dica' ) )
				.button()
				.on( 'click', function () {
					revertNow();
				} );
			$revertBox.append( $( '<div class="ronda-refresh"></div>' ).append( $revertNow ) );
		}

		$content.append( $revertBox );
	}

	/* ---------------- Avisos ---------------- */

	$warnBox = $( '<fieldset class="ui-widget-content ui-corner-all"></fieldset>' )
		.append( $( '<legend></legend>' ).text( mode === 'revert' ? ronda.msg( 'patrulha-avisos-opcional' ) : ronda.msg( 'patrulha-avisos' ) ) );

	$warnBox.append( ronda.ui.row( ronda.msg( 'patrulha-pagina' ), $page ), ronda.ui.row( ronda.msg( 'patrulha-filtrar' ), $filter ) );

	( function () {
		var lastGroup = null,
			$group = null,
			// Favoritos: no topo; cada aviso marcado com a estrela sai do seu grupo e vem para cá
			$fav = $( '<fieldset class="ui-widget-content ui-corner-all ronda-warn-group ronda-warn-fav"></fieldset>' )
				.append( $( '<legend></legend>' ).text( ronda.msg( 'patrulha-favoritos' ) ) )
				.appendTo( $warnBox );

		/** Põe o aviso no fieldset certo, na ordem do catálogo */
		function place( $el ) {
			var $target = ronda.favorites.has( $el.data( 'id' ) ) ? $fav : $el.data( 'home' ),
				$next = $target.children( '.ronda-warn' ).filter( function () {
					return $( this ).data( 'order' ) > $el.data( 'order' );
				} ).first();

			if ( $next.length ) {
				$el.insertBefore( $next );
			} else {
				$el.appendTo( $target );
			}
		}

		ronda.catalog.warnings.forEach( function ( item, order ) {
			var cb, prev, sug, $params, $level, fields, report, vreport, k, $note, $star, done, war, fresh;

			if ( ( item.ip === true && !isIP ) || ( item.ip === false && isIP ) ) {
				return;
			}

			// Um fieldset por grupo do catálogo
			if ( item.group !== lastGroup ) {
				lastGroup = item.group;
				$group = $( '<fieldset class="ui-widget-content ui-corner-all ronda-warn-group"></fieldset>' )
					.append( $( '<legend></legend>' ).text( item.group ) )
					.appendTo( $warnBox );
			}

			prev = previous( item, talk.revisions, talk.text, now, days );
			sug = suggest( prev );
			done = notified( item, talk );

			war = item.id === 'ge' && standing.reverts >= WAR_LIMIT;
			// Boas-vindas (newTalk no catálogo): sugeridas quando a discussão ainda não existe
			fresh = !!item.newTalk && !talk.exists;
			cb = ronda.ui.checkbox( item.label + ( prev ? ' · ' + prev.level : '' ) + ( done ? ' · ' + ronda.msg( 'patrulha-ja-notificado' ) : '' ) +
				( war ? ' · ' + ronda.msg( 'patrulha-guerra-sugerido', standing.reverts ) : '' ) +
				( fresh ? ' · ' + ronda.msg( 'patrulha-boas-vindas-sugerido' ) : '' ), fresh );
			$params = $( '<div class="ronda-tag-params"></div>' ).hide();

			if ( item.levels ) {
				$level = $( '<select class="ronda-level"></select>' );
				for ( k = 1; k <= 3; k++ ) {
					$( '<option></option>' ).val( k )
						.text( ronda.msg( 'patrulha-nivel', k, k === sug.level && prev ? ' (sugerido)' : '' ) )
						.appendTo( $level );
				}
				$level.val( sug.level );
				$params.append( $level );

				if ( prev ) {
					$note = $( '<div class="ronda-warn-note"></div>' ).text(
						ronda.msg( 'patrulha-ultimo-aviso-desta-serie-em', LEVEL_ORDINAL[ prev.level ], formatDate( prev.time ), prev.source === 'predefinicao' ? ronda.msg( 'patrulha-marca-da-predefinicao' ) : prev.source === 'ronda' ? ronda.msg( 'patrulha-marca-do-ronda' ) : ronda.msg( 'patrulha-pelo-resumo-da-edicao' ) )
					);
					$params.append( $note );
				}
				if ( sug.block ) {
					$params.append( blockHint( ctx, item ) );
					// Notificação já preenchida em WP:Pedidos/Notificações de vandalismo
					vreport = ronda.ui.checkbox( ronda.msg( 'patrulha-notificar-em-pedido-preenchido', cfg().vandalismPage.replace( /^Wikipédia:/, 'WP:' ) ), !ronda.can( 'block' ) );
					$params.append( vreport.$element );
				}
			}

			fields = ( item.fields || [] ).map( function ( f ) {
				var $input;

				if ( f.checks ) {
					// Várias caixas: o valor é a lista dos marcados ("2.2, 3.1 e 3.5")
					return checksField( f, $params );
				}
				if ( f.options ) {
					$input = $( '<select></select>' );
					f.options.forEach( function ( o ) {
						$( '<option></option>' ).val( o[ 0 ] ).text( o[ 1 ] ).appendTo( $input );
					} );
					$params.append( ronda.ui.row( f.label, $input ) );
				} else {
					$input = ronda.ui.text( '', f.label );
					$params.append( $input );
				}
				return { def: f, $input: $input };
			} );

			if ( item.report ) {
				report = ronda.ui.checkbox( ronda.msg( 'patrulha-registrar-pedido-em-wp-pedidos-revisao' ), item.report === 'default' );
				$params.append( report.$element );
			}

			cb.$element
				.addClass( 'ronda-tag ronda-warn' + ( prev ? ' ronda-warn-prior' : '' ) + ( done ? ' ronda-warn-done' : '' ) + ( war || fresh ? ' ronda-warn-sugerido' : '' ) )
				.attr( 'title', item.title + ( prev
					? ronda.msg( 'patrulha-ultimo-aviso-em', LEVEL_ORDINAL[ prev.level ], formatDate( prev.time ) )
					: '' ) + ( done ? ' — ' + ronda.msg( 'patrulha-ja-notificado-dica', done.category ) : '' ) )
				.data( 'search', normalize( item.label + ' ' + item.group + ' ' + item.title ) )
				.append( $params );

			if ( $params.children().length ) {
				cb.$input.on( 'change', function () {
					$params.toggle( cb.isChecked() );
					cb.$element.toggleClass( 'ronda-tag-open', cb.isChecked() );
				} );
			}

			$star = $( '<a href="#" role="button" class="ronda-fav"></a>' );
			function paintStar() {
				var on = ronda.favorites.has( item.id );

				$star.text( on ? '★' : '☆' ).attr( {
					title: on ? ronda.msg( 'patrulha-remover-dos-favoritos' ) : ronda.msg( 'patrulha-adicionar-aos-favoritos' ),
					'aria-pressed': String( on )
				} );
			}
			paintStar();
			$star.on( 'click', function ( e ) {
				e.preventDefault();
				ronda.favorites.toggle( item.id ).then( null, ronda.fail );
				paintStar();
				place( cb.$element );
				$filter.trigger( 'input' );
			} );
			cb.$element.children( 'label' ).after( $star );
			cb.$element.data( { id: item.id, order: order, home: $group } );

			place( cb.$element );
			items.push( { item: item, cb: cb, $level: $level, fields: fields, report: report, vreport: vreport } );
		} );
	}() );

	// Pré-seleção (ex.: reversão de vandalismo abre com "Vandalismo" marcado)
	items.forEach( function ( it ) {
		if ( ctx.preselect && it.item.id === ctx.preselect ) {
			it.cb.$input.prop( 'checked', true ).trigger( 'change' );
		}
	} );

	// Esconde os grupos vazios (os favoritos, se não houver nenhum)
	setTimeout( function () {
		$filter.trigger( 'input' );
	} );
	$content.append( $warnBox, $progress, $log );

	$filter.on( 'input', function () {
		var term = normalize( $filter.val() );

		$warnBox.find( '.ronda-warn' ).each( function () {
			$( this ).toggle( !term || $( this ).data( 'search' ).indexOf( term ) !== -1 );
		} );
		// Esconde os grupos que ficaram sem nenhum aviso visível
		$warnBox.children( '.ronda-warn-group' ).each( function () {
			$( this ).toggle( $( this ).children( '.ronda-warn' ).filter( function () {
				return this.style.display !== 'none';
			} ).length > 0 );
		} );
	} );

	// Enter no filtro marca o primeiro aviso visível (Esc com texto limpa o filtro: ronda.ui.dialog)
	$filter.on( 'keydown', function ( e ) {
		var $first;

		if ( e.key === 'Enter' && !e.ctrlKey && !e.metaKey && $filter.val().trim() ) {
			e.preventDefault();
			$first = $warnBox.find( '.ronda-warn' ).filter( function () {
				return this.style.display !== 'none' && !$( this ).closest( '.ronda-warn-group' ).is( function () {
					return this.style.display === 'none';
				} );
			} ).first();
			if ( $first.length ) {
				$first.children( 'input[type=checkbox]' ).first().prop( 'checked', true ).trigger( 'change' );
				// O texto do filtro fica selecionado: digitar de novo já procura o próximo aviso
				$filter.trigger( 'select' );
			}
		}
	} );

	/* ---------------- Execução ---------------- */

	function log( type, text ) {
		$( '<li></li>' ).addClass( type ? 'ui-state-' + type : '' ).text( text ).appendTo( $log );
	}

	function collect() {
		var ok = true,
			page = $page.val().trim(),
			chosen = [];

		items.forEach( function ( it ) {
			var values = { pagina: ronda.templateSafe( page ), dif: difUrl( ctx ) },
				level = it.$level ? Number( it.$level.val() ) : null;

			if ( !it.cb.isChecked() ) {
				return;
			}

			if ( needsPage( it.item ) ) {
				ok = ronda.ui.require( $page, !!page ) && ok;
			}

			it.fields.forEach( function ( f ) {
				var v = String( ( f.get ? f.get() : f.$input.val() ) || '' ).trim();

				values[ f.def.key ] = ronda.templateSafe( v );
				if ( f.def.required ) {
					ok = ronda.ui.require( f.$input, !!v ) && ok;
				}
			} );

			chosen.push( {
				item: it.item,
				level: level,
				values: values,
				report: !!( it.report && it.report.isChecked() ),
				vreport: !!( it.vreport && it.vreport.isChecked() )
			} );
		} );

		return ok ? chosen : null;
	}

	/** Texto da edição na discussão: { top, parts, summary } */
	function warningEdit( chosen ) {
		var built = function ( c ) {
				var t = build( c.item, c.level, c.values );

				return c.item.header ? '== ' + c.item.header + ' ==\n' + t : t;
			},
			// "top": no início da discussão (ex.: Vandalismo repetido e as boas-vindas, antes de tudo,
			// como no FastButtons e no Reversão e Avisos)
			top = chosen.filter( function ( c ) {
				return c.item.top;
			} ).map( built ),
			parts = chosen.filter( function ( c ) {
				return !c.item.top;
			} ).map( built ),
			summary = chosen.map( function ( c ) {
				return summaryFor( c.item, c.level );
			} ).join( '; ' );

		return { top: top, parts: parts, summary: summary };
	}

	/** Prévia dos avisos escolhidos, como ficarão na discussão */
	function preview() {
		var chosen = collect(),
			w;

		if ( !chosen || !chosen.length ) {
			mw.notify( ronda.msg( 'patrulha-escolha-ao-menos-um-aviso' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}
		w = warningEdit( chosen );
		ronda.api.post( {
			action: 'parse',
			title: talkTitle( user ),
			text: w.top.concat( w.parts ).join( '\n\n' ),
			pst: true,
			prop: 'text',
			disablelimitreport: true,
			disableeditsection: true,
			formatversion: 2
		} ).then( function ( data ) {
			ronda.ui.dialog( {
				title: ronda.msg( 'patrulha-previa-titulo', talkTitle( user ) ),
				width: 760,
				content: $( '<div class="ronda-preview mw-parser-output"></div>' ).html( data.parse.text )
			} );
		}, ronda.fail );
	}

	/**
	 * Pede confirmação: usuário bloqueado (sempre, exceto se só houver notificações de bloqueio);
	 * aviso repetido em 24 h e discussão editada há menos de 1 min (warnings.confirm)
	 */
	function confirmThen( chosen, go ) {
		var issues = chosen.length && cfg().confirm !== false ? confirmations( chosen, talk, Date.now() ) : [];

		if ( blockedConfirm( chosen, standing.block ) ) {
			issues.unshift( blockText( standing.block, user ) );
		}

		if ( !issues.length ) {
			go();
			return;
		}
		ronda.ui.confirm( ronda.ui.message( 'error', $( '<span></span>' ).append( issues.map( function ( t ) {
			return $( '<div></div>' ).text( t );
		} ), $( '<div></div>' ).text( ronda.msg( 'patrulha-enviar-mesmo-assim' ) ) ) ),
		ronda.msg( 'patrulha-enviar-mesmo-assim-botao' ), { width: 480 } ).then( go, function () {} );
	}

	function run() {
		var chosen = collect();

		if ( chosen ) {
			confirmThen( chosen, function () {
				execute( chosen );
			} );
		}
	}

	/** Tarefas da reversão e da marcação das edições revertidas como patrulhadas */
	function revertTasks() {
		var tasks = [];

		tasks.push( { critical: true, label: ronda.msg( 'patrulha-revertendo', ctx.page ), fn: function () {
			var useRollback = cbRollback && cbRollback.isChecked(),
				summary = revertSummary( useRollback ? ronda.config.revert.rollbackSummary : ronda.config.revert.summary,
					plan.restored.user, user, ctx.oldId, $comment.val().trim() );

			if ( useRollback ) {
				return ronda.api.postWithToken( 'rollback', ronda.params( {
					action: 'rollback',
					title: ctx.page,
					user: user,
					summary: summary,
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'revert' )
				} ) ).then( function () {
					return ronda.msg( 'patrulha-reversao-rapida' );
				} );
			}

			return ronda.post( {
				action: 'edit',
				title: ctx.page,
				undo: plan.latest.revid,
				undoafter: ctx.oldId,
				summary: summary,
				nocreate: true,
				watchlist: ronda.config.watchlist,
				watchlistexpiry: ronda.watchExpiry( 'revert' )
			} ).then( function ( data ) {
				return data && data.edit && data.edit.nochange !== undefined ? ronda.msg( 'patrulha-nada-a-desfazer' ) : 'feito';
			} );
		} } );

		// Reverter é revisar: as edições desfeitas ficam sempre marcadas como patrulhadas
		if ( ronda.can( 'patrol' ) && plan.newer.length ) {
			tasks.push( { label: ronda.msg( 'patrulha-marcando-como-patrulhada' ), fn: function () {
				return ronda.patrolRevisions( plan.newer.map( function ( r ) {
					return r.revid;
				} ) ).then( function ( n ) {
					return ronda.msg( 'patrulha-patrulhadas-n', n );
				} );
			} } );
		}

		return tasks;
	}

	function mainButton() {
		return $dlg.dialog( 'widget' ).find( '.ui-dialog-buttonpane button' ).first();
	}

	/** "Reverter agora": só a reversão, antes dos avisos */
	function revertNow() {
		var tasks;

		if ( cbForce && !cbForce.isChecked() ) {
			ronda.ui.require( cbForce.$element, false );
			mw.notify( ronda.msg( 'patrulha-ha-edicoes-de-outras-pessoas-depois' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}
		tasks = revertTasks();
		$revertBox.find( 'input' ).prop( 'disabled', true );
		$revertNow.button( 'disable' );
		// O botão principal também reverte: espera esta reversão terminar
		mainButton().button( 'disable' );

		( function next( i ) {
			var task = tasks[ i ];

			if ( !task ) {
				revertedEarly = true;
				$revertNow.parent().replaceWith( ronda.ui.message( 'highlight', ronda.msg( 'patrulha-revertido-agora' ) ) );
				mainButton().button( 'option', 'label', ronda.msg( 'patrulha-enviar-aviso' ) ).button( 'enable' );
				return;
			}
			$.when( task.fn() ).then( function ( info ) {
				log( '', task.label + ( typeof info === 'string' ? ': ' + info : ronda.msg( 'core-feito' ) ) );
				next( i + 1 );
			}, function ( code, data ) {
				log( 'error', task.label + ': ' + ronda.errorText( code, data ) );
				if ( task.critical ) {
					$revertBox.find( 'input' ).prop( 'disabled', false );
					$revertNow.button( 'enable' );
					mainButton().button( 'enable' );
				} else {
					next( i + 1 );
				}
			} );
		}( 0 ) );
	}

	function execute( chosen ) {
		var tasks = [],
			doRevert = canRevert && !revertedEarly && ( !cbForce || cbForce.isChecked() );

		if ( !chosen ) {
			return;
		}
		if ( canRevert && !revertedEarly && cbForce && !cbForce.isChecked() ) {
			ronda.ui.require( cbForce.$element, false );
			mw.notify( ronda.msg( 'patrulha-ha-edicoes-de-outras-pessoas-depois' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}
		if ( !doRevert && !chosen.length ) {
			mw.notify( ronda.msg( 'patrulha-escolha-ao-menos-um-aviso' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}

		if ( doRevert ) {
			tasks = tasks.concat( revertTasks() );
		}

		chosen.filter( function ( c ) {
			return c.report;
		} ).forEach( function () {
			tasks.push( { label: ronda.msg( 'patrulha-pedido-de-revisao-do-nome-de' ), fn: function () {
				return ronda.post( {
					action: 'edit',
					title: cfg().reportPage,
					appendtext: '\n\n{{subst:NUI|' + user + '}}',
					summary: 'Pedido: revisão do nome de usuário [[Special:Contributions/' + user + '|' + user + ']]',
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'request' )
				} );
			} } );
		} );

		chosen.filter( function ( c ) {
			return c.vreport;
		} ).forEach( function ( c ) {
			tasks.push( { label: ronda.msg( 'patrulha-notificacao-de-vandalismo' ), fn: function () {
				return reportVandal( user, c, $page.val().trim() );
			} } );
		} );

		if ( chosen.length ) {
			tasks.push( { label: ronda.msg( 'patrulha-avisando', user ), fn: function () {
				var w = warningEdit( chosen );

				return ronda.post( $.extend( {
					action: 'edit',
					title: talkTitle( user ),
					summary: w.summary,
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'warn' )
				}, w.parts.length ? { appendtext: ( talk.exists ? '\n\n' : '' ) + w.parts.join( '\n\n' ) } : {},
				w.top.length ? { prependtext: w.top.join( '\n\n' ) + '\n\n' } : {} ) );
			} } );
		}

		ronda.ui.runner( $dlg, $progress, $log, null, { abortText: ronda.msg( 'patrulha-processo-interrompido-a-reversao-falhou-entao' ) } )( tasks, finish );
	}

	function finish( ok, logger, info ) {
		var retry = ronda.ui.retryButtons( $dlg );

		ronda.ui.notifyFinish( ok, info, ronda.msg( 'patrulha-concluido' ), ronda.msg( 'patrulha-nao-concluido-veja-o-registro' ) );

		$dlg.dialog( 'option', 'buttons', retry.concat( [ {
			// Já na discussão do usuário: recarregar mostra o aviso; abrir de novo seria o mesmo
			text: onTalkOf( user ) ? ronda.msg( 'patrulha-recarregar-a-pagina' ) : ronda.msg( 'patrulha-abrir-a-discussao-do-usuario' ),
			click: function () {
				if ( onTalkOf( user ) ) {
					location.reload();
				} else {
					location.href = mw.util.getUrl( talkTitle( user ) );
				}
			}
		}, {
			text: mode === 'revert' ? ronda.msg( 'patrulha-abrir-a-pagina' ) : ronda.msg( 'core-fechar' ),
			'class': retry.length ? '' : 'ui-priority-primary ui-button-blue',
			click: function () {
				if ( mode === 'revert' ) {
					location.href = mw.util.getUrl( ctx.page );
				} else {
					ronda.ui.close( $dlg );
				}
			}
		} ] ) );
	}

	$dlg = ronda.ui.dialog( {
		title: ( mode === 'revert' ? ronda.msg( 'patrulha-reverter-titulo' ) : ronda.msg( 'patrulha-avisar-titulo' ) ) + user,
		width: 720,
		content: $content,
		buttons: [ {
			text: mode === 'revert' && canRevert ? ronda.msg( 'patrulha-reverter-botao' ) : ronda.msg( 'patrulha-enviar-aviso' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: run
		}, {
			text: ronda.msg( 'patrulha-previa-botao' ),
			click: preview
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );

	$dlg.tooltip( { tooltipClass: 'ronda-tooltip' } );
}

/**
 * Notificação em WP:Pedidos/Notificações de vandalismo a partir do modelo
 * <página>/Padrão (o mesmo do módulo Pedido).
 */
function reportVandal( user, c, page ) {
	var req = ( ronda.catalog.requests || [] ).filter( function ( r ) {
			return r.id === 'vandalismo';
		} )[ 0 ] || { target: 'user' },
		title = cfg().vandalismPage,
		text = 'Continua depois do terceiro aviso sobre ' + c.item.label.toLowerCase()
			+ ( page ? ' (em [[' + page + ']])' : '' ) + '.';

	// Com as edições revertidas (diffs), para quem atende não ter de procurar
	return loadRevertedDiffs( user ).then( function ( diffs ) {
		if ( diffs.length ) {
			text += ' ' + diffsText( diffs );
		}
		return ronda.api.get( {
			action: 'query',
			titles: title + '/Padrão',
			prop: 'revisions',
			rvprop: 'content',
			rvslots: 'main'
		} );
	} ).then( function ( data ) {
		var p = data.query.pages[ 0 ],
			model = p.revisions ? p.revisions[ 0 ].slots.main.content : '',
			body = model && ronda.pageTools
				? ronda.pageTools.buildRequest( model, { request: req, target: user, text: text } )
				: '== [[Special:Contributions/' + user + '|' + user + ']] ==\n' + text + ' ~~' + '~~';

		return ronda.post( {
			action: 'edit',
			title: title,
			appendtext: '\n' + body,
			summary: 'Pedido: vandalismo — [[Special:Contributions/' + user + '|' + user + ']]',
			watchlist: ronda.config.watchlist,
			watchlistexpiry: ronda.watchExpiry( 'request' )
		} );
	} );
}

/** Sugestão de bloqueio depois do terceiro aviso */
function blockHint( ctx, item ) {
	var block = ronda.getModule( 'bloqueio' ),
		$msg = $( '<span></span>' ).text( ronda.msg( 'patrulha-ja-recebeu-o-terceiro-aviso-de', item.label, cfg().window ) );

	if ( block && block.isAvailable( ctx ) ) {
		$msg.append( $( '<button type="button"></button>' ).text( ronda.msg( 'patrulha-bloquear' ) ).button().on( 'click', function () {
			block.open( ctx );
		} ) );
	} else {
		$msg.append( $( '<a target="_blank"></a>' )
			.attr( 'href', mw.util.getUrl( cfg().vandalismPage ) )
			.text( ronda.msg( 'patrulha-notificar-vandalismo' ) ) );
	}

	return ronda.ui.message( 'error', $msg );
}

/**
 * Faixa de escalonamento no topo do Avisar: as séries em que o usuário já recebeu o
 * terceiro aviso na janela. Em vez de mais um aviso: Bloquear (quem pode) ou
 * notificar o vandalismo (os demais; o aviso marcado também oferece o pedido preenchido).
 */
function escalation( ctx, items ) {
	var block = ronda.getModule( 'bloqueio' ),
		$msg = $( '<span class="ronda-warn-escalation"></span>' ).append( $( '<b></b>' ).text(
			ronda.msg( 'patrulha-escalonamento', items.map( function ( i ) {
				return i.label;
			} ).join( ', ' ), cfg().window ) ), ' ' );

	if ( block && block.isAvailable( ctx ) ) {
		$msg.append( $( '<button type="button" class="ui-button-red"></button>' ).text( ronda.msg( 'patrulha-bloquear' ) ).button().on( 'click', function () {
			block.open( ctx );
		} ) );
	} else {
		$msg.append( document.createTextNode( ronda.msg( 'patrulha-escalonamento-notificar' ) + ' ' ),
			$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( cfg().vandalismPage ) ).text( ronda.msg( 'patrulha-notificar-vandalismo' ) ) );
	}
	return ronda.ui.message( 'error', $msg );
}

/** Pergunta o usuário quando o diff não o identifica (ex.: nome oculto) */
function askUser( ctx, done ) {
	var $user = ronda.ui.text( '', ronda.msg( 'patrulha-nome-de-usuario-ou-ip' ) ),
		$dlg;

	function ok() {
		var name = $user.val().trim().replace( /^(Usuário|User|Usuária)(\s+Discussão)?:/i, '' );

		if ( ronda.ui.require( $user, !!name ) ) {
			ronda.ui.close( $dlg );
			done( $.extend( {}, ctx, { targetUser: name.charAt( 0 ).toUpperCase() + name.slice( 1 ) } ) );
		}
	}

	$user.on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' ) {
			ok();
		}
	} );
	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'patrulha-avisar-botao' ),
		width: 420,
		content: ronda.ui.row( ronda.msg( 'patrulha-usuario-a-avisar' ), $user ),
		buttons: [ { text: ronda.msg( 'patrulha-continuar' ), 'class': 'ui-priority-primary ui-button-blue', click: ok },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
}

function open( ctx, mode ) {
	if ( !ctx.targetUser ) {
		askUser( ctx, function ( c ) {
			open( c, mode );
		} );
		return;
	}

	$.when(
		loadTalk( ctx.targetUser ),
		mode === 'revert' ? loadRevertPlan( ctx ) : null,
		loadStanding( ctx.targetUser ),
		// Reversões do usuário na página nas últimas 24 h (guerra de edições)
		ctx.page && ctx.ns >= 0 ? loadRecentRevisions( ctx.page ) : null
	).then( function ( talk, plan, standing, recent ) {
		var mine = revertCounts( recent ).filter( function ( x ) {
			return x.user === ctx.targetUser;
		} )[ 0 ];

		showForm( ctx, mode, talk, plan, $.extend( {}, standing, { reverts: mine ? mine.n : 0 } ) );
	}, ronda.fail );
}

function isOther( ctx ) {
	return !!ctx.targetUser && ctx.targetUser !== ronda.me;
}

ronda.registerModule( {
	id: 'reverter',
	label: ronda.msg( 'patrulha-reverter-botao' ),
	title: ronda.msg( 'patrulha-desfazer-as-edicoes-ate-a-versao' ),
	order: 4,
	isAvailable: function ( ctx ) {
		return ctx.type === 'diff'
			&& !!ctx.oldId
			&& isOther( ctx )
			&& ronda.can( 'edit' );
	},
	open: function ( ctx ) {
		open( ctx, 'revert' );
	}
} );

ronda.registerModule( {
	id: 'avisar',
	label: ronda.msg( 'patrulha-avisar-botao' ),
	title: ronda.msg( 'patrulha-enviar-avisos-ao-usuario-multipla-escolha' ),
	order: 6,
	isAvailable: function ( ctx ) {
		// Diff, reversão e versão antiga: sempre (o usuário é perguntado se não for identificado)
		if ( ctx.type === 'diff' || ctx.type === 'rollback' || ctx.isRevision ) {
			return ronda.can( 'edit' );
		}
		return isOther( ctx )
			&& ronda.can( 'edit' )
			&& ronda.isUserContext( ctx );
	},
	open: function ( ctx ) {
		open( ctx, 'warn' );
	}
} );

}( window.ronda ) );

/**
 * Ronda — painel do usuário
 *
 * Portado do botão "Usuário" do FastButtons. Em páginas e discussões de
 * usuário e em Especial:Contribuições, o botão Usuário abre (e fecha) uma
 * faixa dentro da barra do Ronda com:
 * - situação: não existe, bloqueado (até quando, por quem, motivo), travado globalmente;
 * - registro (ou primeira edição, para IPs e contas antigas sem data) e edições;
 * - grupos locais e globais, com o rótulo no gênero do usuário;
 * - avisos em série recebidos nos últimos dias (mesma detecção do Avisar);
 * - bloqueios anteriores, edições revertidas, páginas criadas (e quantas não
 *   existem mais), contribuições eliminadas;
 * - atividade: última edição, edições em 24 h e 7 dias, domínios mais editados;
 * - data em que cada grupo local atual foi atribuído (ligação para o registro);
 * - links para contribuições, registros e bloqueios; CheckUser (para quem pode);
 * - IPs: faixa /24 ou /64, bloqueio global, ferramentas externas e IPInfo;
 * - atalhos "enviar aviso", "bloquear", "reverter todas no topo" e
 *   "eliminar as criadas" (abre o Lote).
 */
/* jshint laxbreak: true */
/* global mw, $ */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

var DAY = 864e5,
	// [ masculino, feminino, desconhecido ] e, opcionalmente, página de pedidos
	GROUPS = {
		sysop: [ 'Administrador', 'Administradora', 'Administrador(a)', 'Administradores/Pedidos de aprovação' ],
		bureaucrat: [ 'Burocrata', 'Burocrata', 'Burocrata', 'Burocratas/Pedidos de aprovação' ],
		checkuser: [ 'Verificador de contas', 'Verificadora de contas', 'Verificador(a) de contas', 'Verificadores de contas/Candidaturas' ],
		suppress: [ 'Supressor', 'Supressora', 'Supressor(a)', 'Supressores/Candidaturas' ],
		'interface-admin': [ 'Administrador de interface', 'Administradora de interface', 'Administrador(a) de interface',
			'Administradores de interface/Pedidos de aprovação' ],
		eliminator: [ 'Eliminador', 'Eliminadora', 'Eliminador(a)', 'Eliminadores/Pedidos de aprovação' ],
		bot: [ 'Robô', 'Robô', 'Robô', 'Robôs/Pedidos de aprovação' ],
		rollbacker: [ 'Reversor', 'Reversora', 'Reversor(a)' ],
		autoreviewer: [ 'Autorrevisor', 'Autorrevisora', 'Autorrevisor(a)' ],
		reviewer: [ 'Revisor', 'Revisora', 'Revisor(a)' ],
		patroller: [ 'Patrulhador', 'Patrulhadora', 'Patrulhador(a)' ],
		accountcreator: [ 'Criador de conta', 'Criadora de conta', 'Criador(a) de conta' ],
		'ipblock-exempt': [ 'Isento de bloqueio de IP', 'Isenta de bloqueio de IP', 'Isento(a) de bloqueio de IP' ],
		'event-organizer': [ 'Organizador de eventos', 'Organizadora de eventos', 'Organizador(a) de eventos' ],
		extendedconfirmed: [ 'Confirmado estendido', 'Confirmada estendida', 'Confirmado(a) estendido(a)' ],
		autoextendedconfirmed: [ 'Autoconfirmado estendido', 'Autoconfirmada estendida', 'Autoconfirmado(a) estendido(a)' ],
		confirmed: [ 'Confirmado', 'Confirmada', 'Confirmado(a)' ],
		autoconfirmed: [ 'Autoconfirmado', 'Autoconfirmada', 'Autoconfirmado(a)' ],
		// Globais
		steward: [ 'Steward', 'Steward', 'Steward' ],
		'global-sysop': [ 'Administrador global', 'Administradora global', 'Administrador(a) global' ],
		'global-rollbacker': [ 'Reversor global', 'Reversora global', 'Reversor(a) global' ],
		'global-ipblock-exempt': [ 'Isento global de bloqueio de IP', 'Isenta global de bloqueio de IP', 'Isento(a) global de bloqueio de IP' ],
		'global-bot': [ 'Robô global', 'Robô global', 'Robô global' ],
		'global-deleter': [ 'Eliminador global', 'Eliminadora global', 'Eliminador(a) global' ],
		'global-flow-create': [ 'Criador global de discussões', 'Criadora global de discussões', 'Criador(a) global de discussões' ],
		'global-interface-editor': [ 'Editor global de interface', 'Editora global de interface', 'Editor(a) global de interface' ],
		'global-temporary-account-viewer': [ 'Visualizador global de IP de contas temporárias', 'Visualizadora global de IP de contas temporárias', 'Visualizador(a) global de IP de contas temporárias' ],
		'abusefilter-helper': [ 'Ajudante do filtro de edições', 'Ajudante do filtro de edições', 'Ajudante do filtro de edições' ],
		'abusefilter-maintainer': [ 'Mantenedor do filtro de edições', 'Mantenedora do filtro de edições', 'Mantenedor(a) do filtro de edições' ],
		apihighlimits: [ 'Solicitante de limite elevado da API', 'Solicitante de limite elevado da API', 'Solicitante de limite elevado da API' ],
		'captcha-exempt': [ 'Isento de CAPTCHA', 'Isenta de CAPTCHA', 'Isento(a) de CAPTCHA' ],
		founder: [ 'Fundador', 'Fundadora', 'Fundador(a)' ],
		'local-bot': [ 'Robô local', 'Robô local', 'Robô local' ],
		'new-wikis-importer': [ 'Importador de novas wikis', 'Importadora de novas wikis', 'Importador(a) de novas wikis' ],
		ombuds: [ 'Membro da Comissão de Ouvidoria', 'Membra da Comissão de Ouvidoria', 'Membro(a) da Comissão de Ouvidoria' ],
		'recursive-export': [ 'Exportador recursivo', 'Exportadora recursiva', 'Exportador(a) recursivo(a)' ],
		staff: [ 'Funcionário da Fundação Wikimedia', 'Funcionária da Fundação Wikimedia', 'Funcionário(a) da Fundação Wikimedia' ],
		sysadmin: [ 'Administrador de sistemas', 'Administradora de sistemas', 'Administrador(a) de sistemas' ],
		'vrt-permissions': [ 'Agente VRT', 'Agente VRT', 'Agente VRT' ],
		'u4c-member': [ 'Membro do Comitê de Coordenação do Código Universal de Conduta', 'Membra do Comitê de Coordenação do Código Universal de Conduta', 'Membro(a) do Comitê de Coordenação do Código Universal de Conduta' ],
		'wmf-researcher': [ 'Pesquisador da Fundação Wikimedia', 'Pesquisadora da Fundação Wikimedia', 'Pesquisador(a) da Fundação Wikimedia' ],
		'wmf-email-block-override': [ 'Isento de restrições de e-mail da Fundação Wikimedia', 'Isenta de restrições de e-mail da Fundação Wikimedia', 'Isento(a) de restrições de e-mail da Fundação Wikimedia' ],
		'wmf-antiabuse-restricted': [ 'Acesso restrito anti abuso da Fundação Wikimedia', 'Acesso restrito anti abuso da Fundação Wikimedia', 'Acesso restrito anti abuso da Fundação Wikimedia' ],
		'wmf-legal': [ 'Equipe jurídica da Fundação Wikimedia', 'Equipe jurídica da Fundação Wikimedia', 'Equipe jurídica da Fundação Wikimedia' ]	},
	HIDDEN = [ '*', 'user', 'temp' ];

/* ================================================================== *
 * Funções puras
 * ================================================================== */

function genderIndex( gender ) {
	return { male: 0, female: 1 }[ gender ] !== undefined ? { male: 0, female: 1 }[ gender ] : 2;
}

/**
 * Grupos para exibição, em ordem alfabética. "Autoconfirmado" só aparece
 * quando é o único grupo, como no FastButtons.
 * @return {Array} [ { name, label, page } ]
 */
function groupList( local, global, gender ) {
	var idx = genderIndex( gender ),
		seen = {},
		list = ( local || [] ).concat( global || [] ).filter( function ( g ) {
			if ( HIDDEN.indexOf( g ) !== -1 || seen[ g ] ) {
				return false;
			}
			seen[ g ] = true;
			return true;
		} ).map( function ( g ) {
			var e = GROUPS[ g ];

			return {
				name: g,
				label: e ? e[ idx ] : g,
				page: e && e[ 3 ] ? 'Wikipédia:' + e[ 3 ] : null,
				local: ( local || [] ).indexOf( g ) !== -1
			};
		} ).sort( function ( a, b ) {
			return a.label.localeCompare( b.label, 'pt' );
		} );

	if ( list.length > 1 ) {
		list = list.filter( function ( g ) {
			return g.name !== 'autoconfirmed';
		} );
	}
	return list;
}

/**
 * Avisos em série recebidos na janela de dias, do mais recente ao mais antigo.
 * Usa a mesma detecção do Avisar (marcas ocultas e resumos do Reversão e Avisos).
 * @return {Array} [ { item, level, time } ]
 */
function recentWarnings( talk, now, days ) {
	if ( !ronda.warnings || !ronda.catalog.warnings ) {
		return [];
	}

	return ronda.catalog.warnings.map( function ( item ) {
		var prev = ronda.warnings.previous( item, talk.revisions, talk.text, now, days );

		return prev ? { item: item, level: prev.level, time: prev.time } : null;
	} ).filter( Boolean ).sort( function ( a, b ) {
		return b.time - a.time;
	} );
}

/**
 * Junta as respostas da API num resumo único.
 * @param {Object} q data.query
 * @param {boolean} isIP
 * @return {Object} { missing, editcount, more, registration, firstEdit, gender, groups, block, locked }
 */
function summarize( q, isIP ) {
	var u, contribs = q.usercontribs || [],
		block = ( q.blocks || [] )[ 0 ],
		gui = q.globaluserinfo || {};

	if ( isIP ) {
		return {
			missing: false,
			editcount: contribs.length,
			more: !!q.more,
			registration: null,
			firstEdit: contribs[ 0 ] ? contribs[ 0 ].timestamp : null,
			gender: 'unknown',
			groups: [],
			block: block ? {
				expiry: block.expiry,
				by: block.by,
				reason: block.reason,
				partial: !!block.partial || !$.isEmptyObject( block.restrictions || {} ),
				range: block.user
			} : null,
			locked: false
		};
	}

	u = ( q.users || [] )[ 0 ] || { missing: true };
	if ( u.missing || u.invalid ) {
		return { missing: true };
	}

	return {
		missing: false,
		editcount: u.editcount,
		more: false,
		registration: u.registration || null,
		firstEdit: contribs[ 0 ] ? contribs[ 0 ].timestamp : null,
		gender: u.gender || 'unknown',
		groups: groupList( u.groups, gui.groups, u.gender ),
		block: u.blockid ? { expiry: u.blockexpiry, by: u.blockedby, reason: u.blockreason, partial: !!u.blockpartial } : null,
		locked: gui.locked !== undefined && gui.locked !== false
	};
}

/** Expande um IPv6 abreviado para 8 blocos */
function expandIPv6( ip ) {
	var parts = ip.split( '::' ),
		head = parts[ 0 ] ? parts[ 0 ].split( ':' ) : [],
		tail = parts.length > 1 && parts[ 1 ] ? parts[ 1 ].split( ':' ) : [],
		fill = [],
		i;

	for ( i = head.length + tail.length; i < 8; i++ ) {
		fill.push( '0' );
	}
	return ( parts.length > 1 ? head.concat( fill, tail ) : head ).map( function ( h ) {
		return h.toLowerCase().replace( /^0+(?=.)/, '' );
	} );
}

/** Faixa usual do IP: /24 (IPv4) ou /64 (IPv6); null para faixas e contas */
function ipRange( ip ) {
	if ( !ip || ip.indexOf( '/' ) !== -1 ) {
		return null;
	}
	if ( mw.util.isIPv4Address( ip ) ) {
		return ip.split( '.' ).slice( 0, 3 ).join( '.' ) + '.0/24';
	}
	if ( mw.util.isIPv6Address( ip ) ) {
		return expandIPv6( ip ).slice( 0, 4 ).join( ':' ) + '::/64';
	}
	return null;
}

/**
 * Atividade a partir das contribuições (mais recentes primeiro).
 * @return {Object} { last, day, week, full, namespaces: [ [ ns, n ] ], reverted, sample, top: [ títulos ] }
 */
function activity( contribs, now ) {
	var byNs = {},
		sample = contribs.slice( 0, 100 ),
		out = {
			last: contribs[ 0 ] ? contribs[ 0 ].timestamp : null,
			day: 0,
			week: 0,
			full: contribs.length >= 500,
			reverted: 0,
			sample: sample.length,
			top: []
		};

	contribs.forEach( function ( c ) {
		var age = now - Date.parse( c.timestamp );

		out.day += age <= 864e5 ? 1 : 0;
		out.week += age <= 7 * 864e5 ? 1 : 0;
		byNs[ c.ns ] = ( byNs[ c.ns ] || 0 ) + 1;
		if ( c.top && out.top.indexOf( c.title ) === -1 ) {
			out.top.push( c.title );
		}
	} );
	sample.forEach( function ( c ) {
		out.reverted += ( c.tags || [] ).indexOf( 'mw-reverted' ) !== -1 ? 1 : 0;
	} );
	out.namespaces = Object.keys( byNs ).map( function ( ns ) {
		return [ Number( ns ), byNs[ ns ] ];
	} ).sort( function ( a, b ) {
		return b[ 1 ] - a[ 1 ];
	} );
	return out;
}

/**
 * Bloqueios anteriores no registro (mais recentes primeiro).
 * @return {Object} { count, last: { timestamp, by, duration, reason, action } | null }
 */
function blockHistory( events ) {
	var blocks = ( events || [] ).filter( function ( e ) {
			return e.action === 'block' || e.action === 'reblock';
		} ),
		last = blocks[ 0 ];

	return {
		count: blocks.filter( function ( e ) {
			return e.action === 'block';
		} ).length,
		last: last ? {
			timestamp: last.timestamp,
			by: last.user,
			duration: ( last.params || {} ).duration || '',
			expiry: ( last.params || {} ).expiry || '',
			reason: last.comment || '',
			action: last.action
		} : null
	};
}

/**
 * Quando cada grupo atual foi atribuído: a entrada mais recente do registro de
 * permissões em que o grupo passou a constar.
 * @return {Object} { grupo: timestamp }
 */
function groupDates( events, groups ) {
	var out = {};

	function names( list ) {
		return ( list || [] ).map( function ( g ) {
			return g && g.group ? g.group : g;
		} );
	}

	( events || [] ).forEach( function ( e ) {
		var pr = e.params || {},
			before = names( pr.oldgroups ),
			after = names( pr.newgroups );

		groups.forEach( function ( g ) {
			if ( !out[ g ] && after.indexOf( g ) !== -1 && before.indexOf( g ) === -1 ) {
				out[ g ] = e.timestamp;
			}
		} );
	} );
	return out;
}

/**
 * Duração de bloqueio do registro ("3 weeks", "1 day 12 hours", "infinite") em português.
 * O registro guarda o texto digitado no formulário, em inglês; o que não for reconhecido
 * vira a data de expiração (se houver) ou fica como veio.
 */
function durationText( duration, expiry ) {
	var units = {
			second: 'patrulha-duracao-second', sec: 'patrulha-duracao-second',
			minute: 'patrulha-duracao-minute', min: 'patrulha-duracao-minute',
			hour: 'patrulha-duracao-hour', day: 'patrulha-duracao-day',
			week: 'patrulha-duracao-week', fortnight: 'patrulha-duracao-fortnight',
			month: 'patrulha-duracao-month', year: 'patrulha-duracao-year'
		},
		parts = [],
		ok = true,
		rest;

	duration = String( duration || '' ).trim();
	if ( !duration ) {
		return '';
	}
	if ( /^(infinit|indefinit|never)/i.test( duration ) ) {
		return ronda.msg( 'patrulha-duracao-indefinido' );
	}
	rest = duration.replace( /(\d+(?:[.,]\d+)?)\s*([a-z]+?)s?\b/gi, function ( m, n, u ) {
		u = u.toLowerCase();
		if ( !units[ u ] ) {
			ok = false;
			return m;
		}
		parts.push( ronda.msg( units[ u ], n.replace( '.', ',' ) ) );
		return '';
	} ).replace( /\s+|,|\band\b/gi, '' );

	if ( ok && parts.length && !rest ) {
		return parts.length > 1 ? parts.slice( 0, -1 ).join( ', ' ) + ' e ' + parts[ parts.length - 1 ] : parts[ 0 ];
	}
	if ( expiry && !/^infinit/.test( expiry ) && !isNaN( Date.parse( expiry ) ) ) {
		return ronda.msg( 'patrulha-ate', new Date( expiry ).toLocaleString( 'pt-BR' ) );
	}
	return duration;
}

/**
 * Resumo do registro do filtro de abusos na janela de dias.
 * @param {Array} entries list=abuselog, do mais recente ao mais antigo
 * @return {Object} { count, disallowed, warned, entries }
 */
function abuseSummary( entries, now, days ) {
	var since = now - days * 864e5,
		list = ( entries || [] ).filter( function ( e ) {
			return Date.parse( e.timestamp ) >= since;
		} );

	function has( e, re ) {
		return re.test( e.result || '' );
	}

	return {
		count: list.length,
		disallowed: list.filter( function ( e ) {
			return has( e, /\b(disallow|block|blockautopromote|degroup)\b/ );
		} ).length,
		warned: list.filter( function ( e ) {
			return has( e, /\bwarn\b/ ) && !has( e, /\b(disallow|block|degroup)\b/ );
		} ).length,
		entries: list
	};
}

/**
 * Bloqueios locais em outras wikis (meta=globaluserinfo, guiprop=merged).
 * @return {Array} [ { wiki, url, expiry, reason } ]
 */
function otherWikiBlocks( merged, currentWiki ) {
	return ( merged || [] ).filter( function ( w ) {
		return w.blocked && w.wiki !== currentWiki;
	} ).map( function ( w ) {
		return {
			wiki: w.wiki,
			url: w.url,
			host: String( w.url || w.wiki ).replace( /^https?:\/\//, '' ).replace( /\.org$/, '' ),
			expiry: w.blocked.expiry,
			reason: w.blocked.reason || ''
		};
	} );
}

/** Edições das contribuições carregadas com conteúdo ou resumo ocultado */
function hiddenEdits( contribs ) {
	var list = ( contribs || [] ).filter( function ( c ) {
		return c.texthidden || c.commenthidden;
	} );

	return {
		count: list.length,
		suppressed: list.filter( function ( c ) {
			return c.suppressed;
		} ).length
	};
}

/*
 * Verificação (CheckUser): o caso em Wikipédia:Pedidos a verificadores/Caso/<nome> e as
 * categorias "!Fantoches de <nome>" e "!Fantoches suspeitos de <nome>". O caso aberto não
 * vem marcado na própria página: está na lista "Investigações em andamento" da página
 * principal, numa linha {{Wikipédia:Pedidos a verificadores/Listar|<nome>|<data>}}.
 */
var CU_REQUESTS = 'Pedidos a verificadores';

/** Nome como título: espaços no lugar de "_", sem espaços sobrando, inicial maiúscula */
function titleName( s ) {
	s = String( s || '' ).replace( /_/g, ' ' ).replace( /\s+/g, ' ' ).trim();
	return s.charAt( 0 ).toUpperCase() + s.slice( 1 );
}

/** Títulos consultados para um usuário: { case, confirmed, suspected } */
function sockTitles( user ) {
	var ns = mw.config.get( 'wgFormattedNamespaces' ),
		name = titleName( user );

	return {
		'case': ns[ 4 ] + ':' + CU_REQUESTS + '/Caso/' + name,
		confirmed: ns[ 14 ] + ':!Fantoches de ' + name,
		suspected: ns[ 14 ] + ':!Fantoches suspeitos de ' + name
	};
}

/** Casos em andamento na página principal: { nome: 'data de abertura' ('' se não der para ler) } */
function openCases( text ) {
	var open = String( text || '' ).replace( /<!--[\s\S]*?-->/g, '' ).split( /^=\s*Investigações encerradas/m )[ 0 ],
		re = /\{\{\s*[^{}|]*Pedidos a verificadores\/Listar\s*\|([^{}|]*)(?:\|([^{}]*))?\}\}/g,
		out = {},
		m, date;

	while ( ( m = re.exec( open ) ) ) {
		date = /\d{1,2} de [a-zç]+ de \d{4}/i.exec( m[ 2 ] || '' );
		if ( titleName( m[ 1 ] ) ) {
			out[ titleName( m[ 1 ] ) ] = date ? date[ 0 ] : '';
		}
	}
	return out;
}

/**
 * Situação de verificação, pelas páginas da consulta (prop=info|categoryinfo dos
 * sockTitles) e pelo texto da página principal: { case: { title, open, since } | null,
 * confirmed, suspected } (contagens de páginas nas categorias; 0 se vazias ou ausentes).
 * Sem o texto da página principal (mainText null), open é null: não se sabe.
 */
function sockInfo( user, pages, mainText ) {
	var t = sockTitles( user ),
		byTitle = {},
		open = mainText === null ? null : openCases( mainText ),
		name = titleName( user ),
		c;

	( pages || [] ).forEach( function ( p ) {
		byTitle[ titleName( p.title ) ] = p;
	} );
	c = byTitle[ titleName( t[ 'case' ] ) ];

	function count( title ) {
		var p = byTitle[ titleName( title ) ];

		return p && p.categoryinfo ? p.categoryinfo.pages || 0 : 0;
	}

	return {
		'case': c && !c.missing && !c.invalid ? {
			title: c.title,
			open: open ? Object.prototype.hasOwnProperty.call( open, name ) : null,
			since: open && open[ name ] || ''
		} : null,
		confirmed: count( t.confirmed ),
		suspected: count( t.suspected )
	};
}

ronda.userInfo = {
	sockTitles: sockTitles,
	openCases: openCases,
	sockInfo: sockInfo,
	durationText: durationText,
	abuseSummary: abuseSummary,
	otherWikiBlocks: otherWikiBlocks,
	hiddenEdits: hiddenEdits,
	groupList: groupList,
	recentWarnings: recentWarnings,
	summarize: summarize,
	ipRange: ipRange,
	activity: activity,
	blockHistory: blockHistory,
	groupDates: groupDates
};

/* ================================================================== *
 * Leituras
 * ================================================================== */

function loadUser( user, isIP ) {
	var params = isIP ? {
		action: 'query',
		list: 'usercontribs|blocks',
		uclimit: 500,
		ucdir: 'newer',
		ucprop: 'timestamp',
		bkip: user,
		bkprop: 'user|by|expiry|reason|restrictions',
		bklimit: 1
	} : {
		action: 'query',
		list: 'users|usercontribs',
		ususers: user,
		usprop: 'editcount|registration|groups|blockinfo|gender',
		ucuser: user,
		uclimit: 1,
		ucdir: 'newer',
		ucprop: 'timestamp',
		meta: 'globaluserinfo',
		guiuser: user,
		guiprop: 'groups'
	};

	if ( isIP && user.indexOf( '/' ) !== -1 ) {
		params.uciprange = user;
	} else {
		params.ucuser = user;
	}

	return ronda.api.get( params ).then( function ( data ) {
		var q = data.query || {};

		q.more = !!( data[ 'continue' ] && data[ 'continue' ].uccontinue );
		return summarize( q, isIP );
	} );
}

/** Resolve com os dados ou null; nunca rejeita (cada informação extra é opcional) */
function soft( promise ) {
	return ronda.util.soft( promise );
}

/**
 * Informações extras do painel: contribuições recentes, bloqueios anteriores,
 * páginas criadas, contribuições eliminadas, permissões e bloqueio global.
 */
function loadExtra( user, isIP ) {
	var userPage = mw.config.get( 'wgFormattedNamespaces' )[ 2 ] + ':' + user,
		isRange = user.indexOf( '/' ) !== -1,
		contribs = {
			action: 'query',
			list: 'usercontribs',
			uclimit: 500,
			ucprop: 'ids|title|timestamp|tags|flags|comment'
		},
		abuseDays = 30,
		global = { action: 'query', list: 'globalblocks', bgprop: 'target|address|by|expiry|reason|range', bglimit: 1 };

	contribs[ isRange ? 'uciprange' : 'ucuser' ] = user;
	global[ isIP ? 'bgip' : 'bgtargets' ] = user;

	return $.when(
		soft( ronda.api.get( contribs ) ),
		isRange ? null : soft( ronda.api.get( { action: 'query', list: 'logevents', letype: 'block', letitle: userPage,
			lelimit: 50, leprop: 'type|timestamp|user|details|comment' } ) ),
		isRange ? null : soft( ronda.api.get( { action: 'query', list: 'logevents', letype: 'create', leuser: user,
			lelimit: 500, leprop: 'title' } ) ),
		isRange || !ronda.can( 'deletedhistory' ) ? null : soft( ronda.api.get( { action: 'query', list: 'alldeletedrevisions',
			adruser: user, adrlimit: 500, adrprop: 'ids' } ) ),
		isIP ? null : soft( ronda.api.get( { action: 'query', list: 'logevents', letype: 'rights', letitle: userPage,
			lelimit: 50, leprop: 'timestamp|details' } ) ),
		soft( ronda.api.get( global ) ),
		isRange ? null : soft( ronda.api.get( { action: 'query', list: 'abuselog', afluser: user, afllimit: 50,
			aflend: new Date( Date.now() - abuseDays * 864e5 ).toISOString(),
			aflprop: 'ids|filter|title|action|result|timestamp|hidden' } ) ),
		isIP ? null : soft( ronda.api.get( { action: 'query', meta: 'globaluserinfo', guiuser: user, guiprop: 'merged' } ) ),
		// Verificação: caso e categorias de fantoches; a página principal diz se o caso está aberto
		isRange ? null : soft( ronda.api.get( { action: 'query', prop: 'info|categoryinfo', titles: $.map( sockTitles( user ), function ( t ) {
			return t;
		} ).join( '|' ) } ) ),
		isRange ? null : soft( ronda.api.get( { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main',
			titles: mw.config.get( 'wgFormattedNamespaces' )[ 4 ] + ':' + CU_REQUESTS } ) )
	).then( function ( uc, blk, created, deleted, rights, gb, afl, gui, socks, cuMain ) {
		var cuRev = cuMain && cuMain.query && ( ( cuMain.query.pages || [] )[ 0 ] || {} ).revisions;

		var titles = ( created && created.query.logevents || [] ).map( function ( e ) {
				return e.title;
			} ).filter( function ( t, i, a ) {
				return t && a.indexOf( t ) === i;
			} ),
			adr = deleted && deleted.query.alldeletedrevisions || [],
			out = {
				contribs: uc ? uc.query.usercontribs || [] : null,
				blocks: blk ? blockHistory( blk.query.logevents ) : null,
				created: created ? { total: titles.length, missing: 0, existing: [] } : null,
				deleted: deleted ? adr.reduce( function ( n, p ) {
					return n + ( p.revisions || [] ).length;
				}, 0 ) : null,
				deletedMore: !!( deleted && deleted[ 'continue' ] ),
				rights: rights ? rights.query.logevents || [] : null,
				globalBlock: gb && gb.query && ( gb.query.globalblocks || [] )[ 0 ] || null,
				abuse: afl && afl.query ? $.extend( abuseSummary( afl.query.abuselog, Date.now(), abuseDays ), {
					days: abuseDays,
					more: !!afl[ 'continue' ]
				} ) : null,
				otherBlocks: gui && gui.query && gui.query.globaluserinfo ?
					otherWikiBlocks( gui.query.globaluserinfo.merged, mw.config.get( 'wgDBname' ) ) : null,
				hidden: uc ? hiddenEdits( uc.query.usercontribs ) : null,
				socks: socks && socks.query ? sockInfo( user, socks.query.pages,
					cuRev && cuRev[ 0 ] ? ( cuRev[ 0 ].slots ? cuRev[ 0 ].slots.main.content : cuRev[ 0 ].content ) : null ) : null
			};

		if ( !titles.length ) {
			return out;
		}

		// Quais ainda existem (até 200 títulos, em lotes de 50)
		return ronda.sequence( [ 0, 50, 100, 150 ].filter( function ( i ) {
			return i < titles.length;
		} ), function ( i ) {
			return ronda.api.get( { action: 'query', prop: 'info', titles: titles.slice( i, i + 50 ).join( '|' ) } ).then( function ( d ) {
				( d.query.pages || [] ).forEach( function ( p ) {
					if ( p.missing ) {
						out.created.missing++;
					} else if ( !p.invalid ) {
						out.created.existing.push( p.title );
					}
				} );
			} );
		} ).then( function () {
			return out;
		} );
	} );
}

/** A discussão do usuário: o mesmo carregamento do Avisar (ronda.loadTalk) */
function loadTalk( user ) {
	return ronda.loadTalk( user );
}

/* ================================================================== *
 * Interface
 * ================================================================== */

function formatDate( ts ) {
	return ronda.util.formatDate( ts );
}

function link( title, text, params ) {
	return $( '<a></a>' ).attr( 'href', mw.util.getUrl( title, params ) ).text( text );
}

function expiryText( expiry ) {
	return /^infinit/.test( expiry || '' ) ? ronda.msg( 'patrulha-sem-prazo' ) : ronda.msg( 'patrulha-ate', new Date( expiry ).toLocaleString( 'pt-BR' ) );
}

/** [[alvo|texto]] → texto, [[alvo]] → alvo (motivos de bloqueio vêm em wikitexto) */
function plain( text ) {
	return ronda.util.plainLinks( text );
}

/** Link que abre um módulo do Ronda */
function action( mod, ctx, text ) {
	return $( '<a href="#" role="button"></a>' )
		.addClass( 'ronda-up-action' + ( mod.admin ? ' ronda-up-admin' : '' ) )
		.text( text )
		.attr( 'title', mod.title || '' )
		.on( 'click', function ( e ) {
			e.preventDefault();
			mod.open( ctx );
		} );
}

function sep() {
	return ronda.util.sep();
}

/** Informações do IP pela extensão IPInfo (o acesso fica registrado; só ao clicar) */
function ipInfo( revid, $out ) {
	$out.text( ronda.msg( 'patrulha-consultando' ) );
	$.ajax( {
		url: mw.util.wikiScript( 'rest' ) + '/ipinfo/v0/revision/' + revid + '?dataContext=infobox&language=' + mw.config.get( 'wgUserLanguage' ),
		method: 'POST',
		contentType: 'application/json',
		data: JSON.stringify( { token: mw.user.tokens.get( 'csrfToken' ) } )
	} ).then( function ( res ) {
		var parts = [];

		( res && res.info || [] ).forEach( function ( entry ) {
			$.each( entry.data || {}, function ( source, d ) {
				var loc = ( d.location || [] ).map( function ( l ) {
						return l.label;
					} ),
					proxies = $.map( d.proxyType || {}, function ( on, k ) {
						return on ? k : null;
					} );

				if ( loc.length ) {
					parts.push( ronda.msg( 'patrulha-local', loc.join( ', ' ) ) );
				}
				if ( d.country && d.country.length ) {
					parts.push( ronda.msg( 'patrulha-pais', d.country.map( function ( c ) {
						return c.label || c;
					} ).join( ', ' ) ) );
				}
				if ( d.isp ) {
					parts.push( ronda.msg( 'patrulha-provedor', d.isp ) );
				}
				if ( d.organization ) {
					parts.push( ronda.msg( 'patrulha-organizacao', d.organization ) );
				}
				if ( d.asn ) {
					parts.push( ronda.msg( 'patrulha-asn', d.asn ) );
				}
				if ( d.connectionType ) {
					parts.push( ronda.msg( 'patrulha-conexao', d.connectionType ) );
				}
				if ( d.userType ) {
					parts.push( ronda.msg( 'patrulha-tipo', d.userType ) );
				}
				if ( proxies.length ) {
					parts.push( ronda.msg( 'patrulha-proxy', proxies.join( ', ' ) ) );
				}
			} );
		} );
		$out.text( parts.length ? parts.join( ' · ' ) : ronda.msg( 'patrulha-sem-informacoes-para-este-ip' ) );
	}, function ( xhr ) {
		var r = xhr && xhr.responseJSON,
			msg = r && r.messageTranslations && ( r.messageTranslations.pt || r.messageTranslations.en );

		$out.text( ronda.msg( 'patrulha-nao-foi-possivel-consultar', msg || ( r && r.message ) || ( xhr && xhr.status ) || 'erro' ) );
	} );
}

var panelLayout = ronda.ui.panelLayout,
	addTo = ronda.ui.addTo;

/**
 * Desenha o painel. info, talk e extra podem ainda não ter chegado (null): sem info, a
 * conta mostra só o nome; sem talk, os avisos ficam de fora; com pending, uma linha
 * avisa que o resto está carregando. As ações e o Ver não dependem de dados.
 */
function render( $panel, ctx, user, isIP, info, talk, extra, pending ) {
	var days = ( ronda.config.warnings && ronda.config.warnings.window ) || 30,
		warns = talk ? recentWarnings( talk, Date.now(), days ) : [],
		avisar = ronda.getModule( 'avisar' ),
		bloquear = ronda.getModule( 'bloqueio' ),
		L = panelLayout(),
		when, editcount, dates, $status, $facts, $warn, $actions, $view;

	$panel.empty();

	if ( info && info.missing ) {
		$panel.append( ronda.ui.message( 'error', $( '<span></span>' ).append(
			document.createTextNode( ronda.msg( 'patrulha-o-usuario' ) ), $( '<b></b>' ).text( user ), document.createTextNode( ronda.msg( 'patrulha-nao-existe' ) )
		) ) );
		return;
	}

	// Linhas na ordem em que aparecem; renderExtra preenche as dele
	L.$status = $status = L.row( ronda.msg( 'patrulha-up-situacao' ) );
	$facts = L.row( ronda.msg( 'patrulha-up-conta' ) );
	L.$blocks = L.row( ronda.msg( 'patrulha-up-bloqueios' ) );
	L.$otherWikis = L.row( ronda.msg( 'patrulha-up-outras-wikis' ) );
	L.$socks = L.row( ronda.msg( 'patrulha-up-verificacao' ) );
	L.$contribs = L.row( ronda.msg( 'patrulha-up-contribuicoes' ) );
	L.$act = L.row( ronda.msg( 'patrulha-up-atividade' ) );
	$warn = L.row( ronda.msg( 'patrulha-up-avisos', days ) );
	L.$abuse = L.row( ronda.msg( 'patrulha-up-filtro', 30 ) );
	L.$range = L.row( ronda.msg( 'patrulha-up-faixa' ) );
	L.$actions = $actions = L.group( ronda.msg( 'patrulha-up-acoes' ) );
	L.$view = $view = L.group( ronda.msg( 'patrulha-up-ver' ) );
	L.$cu = L.group( ronda.msg( 'patrulha-up-checkuser' ) );
	L.$ip = L.group( ronda.msg( 'patrulha-up-ip' ) );

	// Situação
	if ( info && info.block ) {
		$status.append( $( '<span class="ui-state-error ui-corner-all ronda-badge"></span>' ).append(
			$( '<b></b>' ).text( ( info.block.partial ? ronda.msg( 'patrulha-bloqueio-parcial' ) : ronda.msg( 'patrulha-bloqueado' ) )
				+ ( info.block.range && info.block.range !== user ? ' (intervalo ' + info.block.range + ')' : '' ) ),
			document.createTextNode( ronda.msg( 'patrulha-por', expiryText( info.block.expiry ), info.block.by, info.block.reason ? ' — ' + plain( info.block.reason ) : '' ) )
		) );
	}
	if ( info && info.locked ) {
		$status.append( $status.children().length ? ' ' : '', $( '<span class="ui-state-error ui-corner-all ronda-badge"></span>' ).append(
			$( '<b></b>' ).text( ronda.msg( 'patrulha-travado-globalmente' ) )
		) );
	}

	// O nome (ou IP), com o botão de copiar, para pedidos, verificações e discussões
	$facts.append( $( '<b class="ronda-up-nome"></b>' ).text( user ), ' ', ronda.ui.copyButton( user, ronda.msg( 'patrulha-copiar-o-nome' ) ) );

	// Registro, edições e grupos (com o básico)
	when = info && ( info.registration || info.firstEdit );
	editcount = !info || info.editcount === undefined ? '?' : ( info.more ? ronda.msg( 'patrulha-mais-de' ) : '' ) + info.editcount.toLocaleString( 'pt-BR' );
	if ( info ) {
		$facts.append( sep() );
		$facts.append(
			document.createTextNode( ( info.registration ? ronda.msg( 'patrulha-registro' ) : ronda.msg( 'patrulha-primeira-edicao' ) ) ),
			$( '<b></b>' ).text( when ? formatDate( when ) : 'desconhecida' ),
			sep(),
			document.createTextNode( ronda.msg( 'patrulha-edicoes' ) ),
			$( '<b></b>' ).text( editcount )
		);
		if ( !isIP ) {
			$facts.append( sep(), document.createTextNode( ronda.msg( 'patrulha-grupos' ) ) );
			if ( info.groups.length ) {
				dates = extra && extra.rights ? groupDates( extra.rights, info.groups.map( function ( g ) {
					return g.name;
				} ) ) : {};
				info.groups.forEach( function ( g, i ) {
					$facts.append( i ? sep() : '', g.page ? link( g.page + '/' + user, g.label ) : document.createTextNode( g.label ) );
					if ( g.local && dates[ g.name ] ) {
						$facts.append( ' (', link( 'Special:Log/rights', 'desde ' + formatDate( dates[ g.name ] ), {
							page: mw.config.get( 'wgFormattedNamespaces' )[ 2 ] + ':' + user
						} ), ')' );
					}
				} );
			} else {
				$facts.append( $( '<i></i>' ).text( 'nenhum' ) );
			}
		}
	}

	// Avisos recentes (com a discussão)
	if ( warns.length ) {
		warns.forEach( function ( w, i ) {
			$warn.append( i ? sep() : '', $( '<span></span>' )
				.addClass( w.level >= 3 ? 'ronda-up-hot' : '' )
				.attr( 'title', formatDate( w.time ) )
				.text( w.item.label + ' (' + w.level + ')' ) );
		} );
	} else if ( talk ) {
		$warn.append( $( '<i></i>' ).text( talk.exists ? ronda.msg( 'patrulha-nenhum-aviso-em-serie' ) : ronda.msg( 'patrulha-a-discussao-nao-existe' ) ) );
	}

	// Ações: avisar e bloquear primeiro; renderExtra acrescenta as em massa
	if ( avisar && avisar.isAvailable( ctx ) ) {
		$actions.append( $( '<div></div>' ).append( action( avisar, ctx, ronda.msg( 'patrulha-enviar-aviso-acao' ) ).addClass( 'ronda-up-main' ) ) );
	}
	if ( bloquear && bloquear.isAvailable( ctx ) ) {
		$actions.append( $( '<div></div>' ).append( action( bloquear, ctx, info && info.block ? ronda.msg( 'patrulha-alterar-bloqueio' ) : 'bloquear' ).addClass( 'ronda-up-main' ) ) );
	}
	// Estatutos: só para quem pode atribuir ou remover algum grupo
	if ( !isIP && ronda.rights ) {
		ronda.rights.changeable().then( function ( cg ) {
			if ( cg.all.length ) {
				$actions.append( $( '<div></div>' ).append( $( '<a href="#" role="button" class="ronda-up-action ronda-up-admin"></a>' )
					.text( ronda.msg( 'patrulha-up-estatutos' ) ).attr( 'title', ronda.msg( 'patrulha-up-estatutos-dica' ) )
					.on( 'click', function ( e ) {
						e.preventDefault();
						ronda.rights.open( ctx );
					} ) ) );
			}
		} );
	}

	// Ver
	addTo( $view, link( 'Special:Contributions/' + user, ronda.msg( 'patrulha-contribuicoes' ) ) );
	addTo( $view, link( 'Special:Log', 'registros', { user: user } ) );
	addTo( $view, link( 'Special:Log/block', 'bloqueios', { page: mw.config.get( 'wgFormattedNamespaces' )[ 2 ] + ':' + user } ) );
	if ( !isIP ) {
		addTo( $view, link( 'Special:CentralAuth/' + user, ronda.msg( 'patrulha-conta-global' ) ) );
	}
	// Ferramentas externas (XTools e, na pt.wiki, o direito ao voto)
	addTo( $view, external( 'https://xtools.wmcloud.org/ec/' + mw.config.get( 'wgServerName' ) + '/' + encodeURIComponent( user ),
		ronda.msg( 'patrulha-contador-edicoes' ), ronda.msg( 'patrulha-contador-edicoes-dica' ) ) );
	addTo( $view, external( 'https://xtools.wmcloud.org/pages/' + mw.config.get( 'wgServerName' ) + '/' + encodeURIComponent( user ),
		ronda.msg( 'patrulha-paginas-criadas-xtools' ), ronda.msg( 'patrulha-paginas-criadas-xtools-dica' ) ) );
	if ( !isIP && mw.config.get( 'wgDBname' ) === 'ptwiki' ) {
		addTo( $view, external( 'https://alberobot.toolforge.org/voto.php?' + $.param( { user: user } ),
			ronda.msg( 'patrulha-direito-voto' ), ronda.msg( 'patrulha-direito-voto-dica' ) ) );
	}

	renderExtra( ctx, user, isIP, extra || {}, L );

	$panel.append( L.build() );
	if ( pending ) {
		$panel.append( $( '<div class="ronda-up-pendente"></div>' ).append( $( '<i></i>' ).text( ronda.msg( 'patrulha-carregando' ) ) ) );
	}
}

function nsName( ns ) {
	return ns === 0 ? 'principal' : ( mw.config.get( 'wgFormattedNamespaces' )[ ns ] || String( ns ) );
}

function external( url, text, title ) {
	return $( '<a target="_blank" rel="noopener"></a>' ).attr( { href: url, title: title || '' } ).text( text );
}

/** Linhas extras: histórico, atividade, CheckUser, faixa e ferramentas de IP, ações em massa */
function renderExtra( ctx, user, isIP, extra, L ) {
	var userPage = mw.config.get( 'wgFormattedNamespaces' )[ 2 ] + ':' + user,
		act = extra.contribs ? activity( extra.contribs, Date.now() ) : null,
		range = isIP ? ipRange( user ) : null,
		lote = ronda.getModule( 'lote' ),
		gb = extra.globalBlock,
		enc = encodeURIComponent( user ),
		$status = L.$status,
		$ipOut, $ip;

	/** Ação em massa na coluna lateral */
	function massAction( text, title, onClick ) {
		L.$actions.append( $( '<div></div>' ).append( $( '<a href="#" role="button" class="ronda-up-action ronda-up-admin"></a>' )
			.text( text )
			.attr( 'title', title || '' )
			.on( 'click', function ( e ) {
				e.preventDefault();
				onClick();
			} ) ) );
	}

	// Bloqueio global
	if ( gb ) {
		$status.append( $status.children().length ? ' ' : '', $( '<span class="ui-state-error ui-corner-all ronda-badge"></span>' ).append(
			$( '<b></b>' ).text( ronda.msg( 'patrulha-bloqueio-global', gb.range || gb.target ? ' (' + ( gb.range || gb.target ) + ')' : '' ) ),
			document.createTextNode( ronda.msg( 'patrulha-por', expiryText( gb.expiry ), gb.by, gb.reason ? ' — ' + plain( gb.reason ) : '' ) )
		) );
	}

	// Bloqueios em outras wikis: linha própria, discreta; as primeiras e "mais N" ao clicar
	if ( extra.otherBlocks && extra.otherBlocks.length ) {
		( function ( list ) {
			var shown = 5,
				$rest = $( '<span></span>' ).hide();

			function item( b ) {
				return $( '<span></span>' ).append(
					external( b.url ? b.url + '/wiki/Special:Log/block?' + $.param( { page: 'User:' + user } ) : '#', b.host,
						b.reason ? plain( b.reason ) : '' ),
					document.createTextNode( ' (' + ( /^infinit/.test( b.expiry || '' ) ? ronda.msg( 'patrulha-duracao-indefinido' )
						: ronda.msg( 'patrulha-ate', formatDate( b.expiry ) ) ) + ')' )
				);
			}

			L.$otherWikis.append( $( '<span class="ronda-up-hot"></span>' ).text( ronda.msg( 'patrulha-bloqueado-em-n-wikis', list.length ) ), ' ' );
			list.forEach( function ( b, i ) {
				( i < shown ? L.$otherWikis : $rest ).append( i ? ', ' : '', item( b ) );
			} );
			if ( list.length > shown ) {
				L.$otherWikis.append( $rest, ' ', $( '<a href="#" role="button"></a>' )
					.text( ronda.msg( 'patrulha-e-mais-n', list.length - shown ) )
					.on( 'click', function ( e ) {
						e.preventDefault();
						$rest.show();
						$( this ).remove();
					} ) );
			}
		}( extra.otherBlocks ) );
	}

	// Bloqueios anteriores
	if ( extra.blocks ) {
		L.$blocks.append( link( 'Special:Log/block', String( extra.blocks.count ), { page: userPage } ) );
		if ( extra.blocks.last ) {
			L.$blocks.append( sep(), $( '<span></span>' )
				.addClass( extra.blocks.count >= 2 ? 'ronda-up-hot' : '' )
				.text( ronda.msg( 'patrulha-ultimo-bloqueio', formatDate( extra.blocks.last.timestamp ), extra.blocks.last.by,
					extra.blocks.last.duration ? ', ' + durationText( extra.blocks.last.duration, extra.blocks.last.expiry ) : '',
					extra.blocks.last.reason ? ' — ' + plain( extra.blocks.last.reason ) : '' ) ) );
		}
	}

	// Verificação: caso em Pedidos a verificadores (aberto ou encerrado) e categorias de fantoches
	if ( extra.socks ) {
		( function ( s, t ) {
			if ( s[ 'case' ] ) {
				addTo( L.$socks, link( s[ 'case' ].title, s[ 'case' ].open === null ? ronda.msg( 'patrulha-caso' )
					: !s[ 'case' ].open ? ronda.msg( 'patrulha-caso-encerrado' )
						: s[ 'case' ].since ? ronda.msg( 'patrulha-caso-aberto-desde', s[ 'case' ].since ) : ronda.msg( 'patrulha-caso-aberto' ) )
					.addClass( s[ 'case' ].open ? 'ronda-up-hot' : '' )
					.attr( 'title', s[ 'case' ].title ) );
			}
			if ( s.confirmed ) {
				addTo( L.$socks, [ document.createTextNode( ronda.msg( 'patrulha-fantoches' ) ),
					link( t.confirmed, String( s.confirmed ) ).addClass( 'ronda-up-hot' ) ] );
			}
			if ( s.suspected ) {
				addTo( L.$socks, [ document.createTextNode( ronda.msg( 'patrulha-fantoches-suspeitos' ) ),
					link( t.suspected, String( s.suspected ) ) ] );
			}
		}( extra.socks, sockTitles( user ) ) );
	}

	// Edições revertidas
	if ( act && act.sample ) {
		addTo( L.$contribs, [ document.createTextNode( ronda.msg( 'patrulha-revertidas' ) ), $( '<b></b>' )
			.addClass( act.reverted / act.sample >= 0.3 ? 'ronda-up-hot' : '' )
			.text( act.reverted + ' de ' + act.sample ) ] );
	}

	// Páginas criadas (e, nas ações, o atalho para eliminar as que restam)
	if ( extra.created && extra.created.total ) {
		addTo( L.$contribs, [ document.createTextNode( ronda.msg( 'patrulha-paginas-criadas' ) ),
			link( 'Special:Log/create', String( extra.created.total ) + ( extra.created.total >= 500 ? '+' : '' ), { user: user } ),
			document.createTextNode( extra.created.missing ? ' (' + extra.created.missing
				+ ( extra.created.missing === 1 ? ronda.msg( 'patrulha-nao-existe-mais' ) : ronda.msg( 'patrulha-nao-existem-mais' ) )
				+ ( extra.created.total > 200 ? ronda.msg( 'patrulha-entre-as-200-mais-recentes' ) : '' ) + ')' : '' ) ] );
	}

	// Contribuições eliminadas
	if ( extra.deleted !== null && extra.deleted !== undefined ) {
		addTo( L.$contribs, [ document.createTextNode( ronda.msg( 'patrulha-eliminadas' ) ),
			link( 'Special:DeletedContributions/' + user, extra.deleted + ( extra.deletedMore ? '+' : '' ) ) ] );
	}

	// Edições ocultadas (conteúdo ou resumo), entre as contribuições carregadas
	if ( extra.hidden && extra.hidden.count ) {
		addTo( L.$contribs, [ document.createTextNode( ronda.msg( 'patrulha-ocultadas' ) ), $( '<b class="ronda-up-hot"></b>' )
			.text( extra.hidden.count + ( extra.hidden.suppressed ? ronda.msg( 'patrulha-ocultadas-suprimidas', extra.hidden.suppressed ) : '' ) )
			.attr( 'title', ronda.msg( 'patrulha-ocultadas-dica' ) ) ] );
	}

	// Registro do filtro de abusos
	if ( extra.abuse ) {
		renderAbuse( L.$abuse, user, extra.abuse );
	}

	// Atividade
	if ( act && act.last ) {
		addTo( L.$act, [ document.createTextNode( ronda.msg( 'patrulha-ultima-edicao' ) ), $( '<b></b>' ).text( new Date( act.last ).toLocaleString( 'pt-BR' ) ) ] );
		addTo( L.$act, document.createTextNode( '24 h: ' + act.day + ( act.full && act.day === 500 ? '+' : '' ) ) );
		addTo( L.$act, document.createTextNode( ronda.msg( 'patrulha-7-dias', act.week, act.full && act.week === 500 ? '+' : '' ) ) );
		addTo( L.$act, document.createTextNode( ronda.msg( 'patrulha-dominios', act.namespaces.slice( 0, 3 ).map( function ( n ) {
			return nsName( n[ 0 ] ) + ' (' + n[ 1 ] + ')';
		} ).join( ', ' ) ) ) );
	}

	// Ações em massa
	// O mesmo diálogo do "Reverter várias" das contribuições, com as páginas em que o usuário está no topo
	if ( act && act.top.length && ronda.can( 'edit' ) && user !== ronda.me ) {
		massAction( ronda.msg( 'patrulha-reverter-todas-no-topo', act.top.length ), '', function () {
			ronda.quick.revertMany( $.extend( {}, ctx, { targetUser: user } ), act.top.map( function ( t ) {
				return { title: t, revid: null };
			} ) );
		} );
	}
	if ( lote && extra.created && extra.created.existing.length && ronda.can( 'delete' ) ) {
		massAction( ronda.msg( 'patrulha-eliminar-as-criadas-n', extra.created.existing.length ),
			ronda.msg( 'patrulha-abre-o-lote-com-as-paginas', user ), function () {
				lote.open( $.extend( {}, ctx, { targetUser: user } ), { source: 'created', action: 'delete' } );
			} );
	}

	// CheckUser
	if ( ronda.can( 'checkuser' ) ) {
		addTo( L.$cu, link( 'Special:CheckUser/' + user, 'verificar' ) );
		addTo( L.$cu, link( 'Special:Investigate', 'investigar' ) );
	}
	// Investigação montada aos poucos: contas marcadas uma a uma, de painel em painel
	if ( ronda.can( 'checkuser' ) ) {
		renderBasket( L.$cu, user );
	}
	if ( ronda.can( 'checkuser-log' ) ) {
		addTo( L.$cu, link( 'Special:CheckUserLog/' + user, ronda.msg( 'patrulha-registro-de-verificacoes' ) ) );
	}

	if ( !isIP ) {
		return;
	}

	// Faixa
	if ( range ) {
		L.$range.append( $( '<b></b>' ).text( range ), ' ', ronda.ui.copyButton( range, ronda.msg( 'patrulha-copiar-a-faixa' ) ), document.createTextNode( ' — ' ),
			link( 'Special:Contributions/' + range, ronda.msg( 'patrulha-contribuicoes' ) ), sep(),
			link( 'Special:BlockList', 'bloqueios', { wpTarget: range } ), sep(),
			external( 'https://meta.wikimedia.org/wiki/Special:GlobalBlockList?' + $.param( { target: range } ), 'bloqueios globais' ) );
	}

	// Ferramentas externas
	$ip = L.$ip.append(
		external( 'https://whois-referral.toolforge.org/gateway.py?lookup=true&ip=' + enc, 'WHOIS' ), sep(),
		external( 'https://bullseye.toolforge.org/ip/' + enc, 'localização', 'Bullseye' ), sep(),
		external( 'https://ipcheck.toolforge.org/index.php?ip=' + enc, 'proxy', 'IPCheck' ), sep(),
		external( 'https://spur.us/context/' + enc, 'Spur' ), sep(),
		external( 'https://guc.toolforge.org/?by=date&user=' + enc, 'contribuições globais', 'GUC' ) );

	// Informações da própria wiki (IPInfo), só ao clicar: o acesso fica registrado
	if ( ronda.can( 'ipinfo' ) && extra.contribs && extra.contribs[ 0 ] ) {
		$ipOut = $( '<span></span>' );
		$ip.append( sep(), $( '<a href="#" role="button" class="ronda-up-action"></a>' )
			.text( ronda.msg( 'patrulha-informacoes-do-ip' ) )
			.attr( 'title', ronda.msg( 'patrulha-consulta-a-ferramenta-de-informacoes-de' ) )
			.on( 'click', function ( e ) {
				e.preventDefault();
				$( this ).replaceWith( $ipOut );
				ipInfo( extra.contribs[ 0 ].revid, $ipOut );
			} ) );
	}
}

/* ---------------- Investigação (CheckUser) ---------------- */

/*
 * Contas guardadas neste navegador (mw.storage), marcadas uma a uma nos painéis.
 * Quem é verificador abre a Especial:Investigate com elas.
 */
var BASKET_KEY = 'ronda-investigacao:' + ( ronda.me || '' ),
	// Some sozinha uma semana depois da última mudança
	BASKET_TTL_S = 7 * 86400,
	BASKET_MAX = 10;

// Até a 0.21.1, a lista valia para qualquer conta do navegador e não tinha prazo
mw.storage.remove( 'ronda-investigacao' );

function basket() {
	var v;

	try {
		v = JSON.parse( mw.storage.get( BASKET_KEY ) || '[]' );
	} catch ( e ) {
		v = [];
	}
	return Array.isArray( v ) ? v : [];
}

/** Lista nova com a conta acrescentada ou retirada (puro); no máximo BASKET_MAX */
function basketToggle( list, user ) {
	return list.indexOf( user ) !== -1 ? list.filter( function ( u ) {
		return u !== user;
	} ) : list.concat( [ user ] ).slice( -BASKET_MAX );
}

/** Endereço da Especial:Investigate com as contas, sem justificativa */
function investigateUrl( list ) {
	return mw.util.getUrl( 'Special:Investigate', { targets: list.join( '\n' ) } );
}

function renderBasket( $row, user ) {
	var $box = $( '<span class="ronda-investigacao"></span>' );

	function draw() {
		var list = basket(),
			has = list.indexOf( user ) !== -1;

		$box.empty().append( $( '<a href="#" role="button" class="ronda-up-action"></a>' )
			.text( ronda.msg( has ? 'patrulha-cu-retirar' : 'patrulha-cu-adicionar' ) )
			.attr( 'title', ronda.msg( 'patrulha-cu-adicionar-dica', BASKET_MAX ) )
			.on( 'click', function ( e ) {
				e.preventDefault();
				mw.storage.set( BASKET_KEY, JSON.stringify( basketToggle( basket(), user ) ), BASKET_TTL_S );
				draw();
			} ) );
		if ( !list.length ) {
			return;
		}
		$box.append( sep(), $( '<span class="ronda-feed-muted"></span>' ).text( ronda.msg( 'patrulha-cu-contas', list.length ) ).attr( 'title', list.join( ', ' ) ) );
		if ( ronda.can( 'checkuser' ) ) {
			$box.append( ' ', $( '<a></a>' ).attr( 'href', investigateUrl( list ) ).text( ronda.msg( 'patrulha-cu-abrir' ) ).on( 'click', function () {
				mw.storage.remove( BASKET_KEY );
			} ) );
		}
		$box.append( ' · ', $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'patrulha-cu-limpar' ) ).on( 'click', function ( e ) {
			e.preventDefault();
			mw.storage.remove( BASKET_KEY );
			draw();
		} ) );
	}

	draw();
	addTo( $row, $box );
}

ronda.investigation = { all: basket, toggle: basketToggle, url: investigateUrl, KEY: BASKET_KEY, MAX: BASKET_MAX };

/** Linha do filtro de abusos: resumo e, ao clicar, as ocorrências */
function renderAbuse( $line, user, abuse ) {
	var $list;

	$line.append( link( 'Special:AbuseLog', String( abuse.count ) + ( abuse.more ? '+' : '' ), { wpSearchUser: user } ) );
	if ( !abuse.count ) {
		return;
	}
	$line.append( document.createTextNode( ' (' ), $( '<span></span>' )
		.addClass( abuse.disallowed ? 'ronda-up-hot' : '' )
		.text( [ abuse.disallowed ? ronda.msg( 'patrulha-filtro-impedidas', abuse.disallowed ) : '',
			abuse.warned ? ronda.msg( 'patrulha-filtro-avisos', abuse.warned ) : '' ].filter( Boolean ).join( ', ' ) ||
			ronda.msg( 'patrulha-filtro-so-registro' ) ), document.createTextNode( ')' ) );

	$list = $( '<ul class="ronda-up-list"></ul>' ).hide();
	abuse.entries.slice( 0, 10 ).forEach( function ( e ) {
		$list.append( $( '<li></li>' ).append(
			link( 'Special:AbuseLog/' + e.id, new Date( e.timestamp ).toLocaleString( 'pt-BR' ) ),
			document.createTextNode( ' — ' ),
			e.filter_id ? link( 'Special:AbuseFilter/' + e.filter_id, e.filter || ( '#' + e.filter_id ) ) :
				document.createTextNode( e.filter || '?' ),
			document.createTextNode( ronda.msg( 'patrulha-filtro-em', e.title || '?',
				resultText( e.result ) ) )
		) );
	} );
	$line.append( sep(), $( '<a href="#" role="button" class="ronda-up-action"></a>' )
		.text( ronda.msg( 'patrulha-filtro-ver' ) )
		.on( 'click', function ( ev ) {
			ev.preventDefault();
			$list.toggle();
		} ), $list );
}

/** Ações do filtro em português */
function resultText( result ) {
	var names = {
		disallow: 'impedida',
		warn: 'aviso',
		tag: 'etiqueta',
		throttle: 'limite',
		block: 'bloqueio',
		blockautopromote: 'sem autopromoção',
		degroup: 'remoção de grupos'
	};

	return String( result || '' ).split( ',' ).map( function ( r ) {
		r = r.trim();
		return names[ r ] || r;
	} ).filter( Boolean ).join( ', ' ) || ronda.msg( 'patrulha-filtro-so-registro' );
}

ronda.abuseResultText = resultText;

function isAvailable( ctx ) {
	return ronda.isUserContext( ctx );
}

/**
 * O básico do painel (edições, registro, grupos, bloqueio local e trava global): uma
 * consulta leve, buscada uma vez por usuário e pré-carregada ao abrir uma página de usuário.
 */
function loadBasic( user ) {
	return ronda.memo( 'usuario-basico:' + user, function () {
		return loadUser( user, mw.util.isIPAddress( user, true ) );
	} );
}

/** Todos os dados do painel, buscados uma vez por usuário (também em segundo plano, por prefetch) */
function loadAll( user ) {
	var isIP = mw.util.isIPAddress( user, true );

	return ronda.memo( 'usuario:' + user, function () {
		return $.when( loadBasic( user ), loadTalk( user ), loadExtra( user, isIP ) ).then( function ( info, talk, extra ) {
			return { info: info, talk: talk, extra: extra };
		} );
	} );
}

/**
 * Preenche $el em etapas: na hora, o nome, as ações e o Ver; com o básico, a situação
 * e a conta; com o resto (discussão e extras), o painel completo. Cada etapa redesenha
 * o painel, então as linhas aparecem sem esperar as consultas mais lentas.
 */
function fillProgressive( $el, ctx ) {
	var user = ctx.targetUser,
		isIP = mw.util.isIPAddress( user, true ),
		d = { info: null, talk: null, extra: null },
		done = false;

	function draw() {
		render( $el, ctx, user, isIP, d.info, d.talk, d.extra, !done );
	}

	draw();
	loadBasic( user ).then( function ( info ) {
		if ( !done ) {
			d.info = info;
			draw();
		}
	} );
	return loadAll( user ).then( function ( all ) {
		d = all;
		done = true;
		draw();
	}, function () {
		done = true;
		if ( d.info ) {
			// O básico chegou; só os extras falharam: fica o que há, sem "carregando"
			draw();
		} else {
			$el.text( ronda.msg( 'patrulha-nao-foi-possivel-obter-as-informacoes', user ) );
		}
	} );
}

function toggle( ctx ) {
	ronda.ui.togglePanel( 'usuario', function ( $panel ) {
		fillProgressive( $panel, ctx );
	}, ctx.targetUser );
}

/*
 * O painel de usuário não tem mais botão próprio: aparece dentro de Informações
 * (Ronda-paginas.js), sozinho nas contribuições e junto do painel da página nas
 * páginas de usuário. Aqui ficam a carga e o desenho.
 */
ronda.userPanel = {
	isAvailable: isAvailable,
	load: function ( ctx ) {
		return loadAll( ctx.targetUser );
	},
	/** Só o básico (uma consulta leve): pré-carregado ao abrir a página, em qualquer modo menos "desligado" */
	preload: function ( ctx ) {
		return loadBasic( ctx.targetUser );
	},
	/** Preenche $el com o painel do usuário de ctx.targetUser (em etapas: ações na hora, dados ao chegar) */
	fill: fillProgressive,
	toggle: toggle
};

}( window.ronda ) );

/* ================================================================== *
 * Listar — portado do "Listar" do FastButtons
 *
 * Páginas vigiadas, mudanças recentes, páginas novas, edições a revisar
 * (extensão ORES da wiki: provavelmente danosas, as de má-fé primeiro) e eliminação rápida.
 * Cada lista mostra até 10 páginas, uma por linha, com a diferença de
 * tamanho, o autor e o resumo.
 * ================================================================== */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

var MAX = 10,
	// ESR vencidas: quantos dias para trás (além de hoje) procurar subcategorias diárias com páginas
	ESR_BACK = 30,
	LISTS = [
		{ id: 'PV', label: ronda.msg( 'patrulha-paginas-vigiadas' ), title: ronda.msg( 'patrulha-paginas-vigiadas-alteradas-recentemente' ), params: function () {
			return { list: 'watchlist', wlprop: 'user|comment|title|sizes|ids', wlshow: '!bot', wltype: 'edit',
				wlexcludeuser: ronda.me, wllimit: MAX };
		}, key: 'watchlist', link: 'diff', empty: ronda.msg( 'patrulha-nenhuma-alteracao-recente' ) },
		{ id: 'MR', label: ronda.msg( 'patrulha-mudancas-recentes' ), title: ronda.msg( 'patrulha-mudancas-recentes-nao-autopatrulhadas-no-dominio' ), params: function () {
			return { list: 'recentchanges', rctype: 'edit', rcnamespace: 0, rcshow: '!autopatrolled',
				rcprop: 'user|comment|title|sizes|ids', rclimit: MAX };
		}, key: 'recentchanges', link: 'diff', empty: ronda.msg( 'patrulha-nenhuma-alteracao-recente' ) },
		{ id: 'PN', label: ronda.msg( 'patrulha-paginas-novas' ), title: ronda.msg( 'patrulha-paginas-novas-ainda-nao-patrulhadas' ), right: 'patrol', params: function () {
			return { list: 'recentchanges', rctype: 'new', rcnamespace: 0, rcshow: '!patrolled|!redirect',
				rcprop: 'user|comment|title|sizes|ids', rclimit: MAX };
		}, key: 'recentchanges', link: 'rcid',
		empty: ronda.msg( 'patrulha-nenhuma-pagina-nova-nao-patrulhada-que' ) },
		{ id: 'SCORES', label: ronda.msg( 'patrulha-edicoes-a-revisar' ), title: ronda.msg( 'patrulha-edicoes-nao-patrulhadas-com-grande-chance' ),
			right: 'patrol', params: function () {
				return { list: 'recentchanges', rctype: 'edit', rcnamespace: 0, rcshow: '!patrolled|oresreview',
					rcprop: 'user|comment|title|sizes|ids|oresscores', rclimit: 50 };
			}, key: 'recentchanges', link: 'revid', scores: true, empty: ronda.msg( 'patrulha-nenhuma-edicao-para-patrulhar-ou-desfazer' ) },
		// Grandes remoções: o limite (removals.bytes) fica nas preferências
		{ id: 'REM', label: ronda.msg( 'patrulha-fila-remocoes' ), title: ronda.msg( 'patrulha-fila-remocoes-dica', removalBytes() ), params: function () {
			// Com o direito de patrulhar, só as edições de quem não é autopatrulhado
			return { list: 'recentchanges', rctype: 'edit', rcnamespace: 0, rcshow: ronda.can( 'patrol' ) ? '!bot|!autopatrolled' : '!bot',
				rcprop: 'user|comment|title|sizes|ids|tags', rclimit: 500 };
		}, pick: function ( list ) {
			return bigRemovals( list, removalBytes() );
		}, note: function ( item ) {
			return item.oldlen ? ronda.msg( 'patrulha-fila-remocoes-nota', Math.round( ( item.oldlen - item.newlen ) * 100 / item.oldlen ) ) : null;
		}, key: 'recentchanges', link: 'revid', empty: ronda.msg( 'patrulha-fila-remocoes-vazia', removalBytes() ) },
		// Filtro de abusos: os números dos filtros (abuseLog.filters) ficam nas preferências
		{ id: 'FA', label: ronda.msg( 'patrulha-fila-abusos' ), title: ronda.msg( 'patrulha-fila-abusos-dica' ), right: 'abusefilter-log', params: function () {
			var ids = abuseFilters();

			return $.extend( { list: 'abuselog', afllimit: 200, aflprop: 'ids|filter|user|title|action|result|timestamp|revid' },
				ids.length ? { aflfilter: ids.join( '|' ) } : {} );
		}, pick: savedAbuseHits, note: function ( item ) {
			var $note = $( '<span class="ronda-feed-muted"></span>' );

			item.filters.forEach( function ( f, i ) {
				$note.append( i ? '; ' : '', $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:AbuseLog/' + f.log ) )
					.text( ronda.abuse.label( f.id, f.name ) ).attr( 'title', ronda.msg( 'patrulha-fila-abusos-filtro', f.id ) ) );
			} );
			return $note;
		}, key: 'abuselog', link: 'revid', sizes: false, empty: ronda.msg( 'patrulha-fila-abusos-vazia' ) },
		// Filtros com alerta: todas as ocorrências (também as impedidas), da mais recente para a mais antiga
		{ id: 'FAL', label: ronda.msg( 'patrulha-fila-alertas' ), title: ronda.msg( 'patrulha-fila-alertas-dica' ), right: 'abusefilter-log',
			show: function () {
				return ronda.abuse.alertFilters().length > 0;
			}, params: function () {
				return { list: 'abuselog', aflfilter: ronda.abuse.alertFilters().join( '|' ), afllimit: MAX,
					aflprop: 'ids|filter|user|title|action|result|timestamp|revid' };
			}, pick: function ( list ) {
				ronda.abuse.clearBadge();
				return list;
			}, note: function ( e ) {
				return $( '<span class="ronda-feed-muted"></span>' ).append(
					$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:AbuseLog/' + e.id ) ).text( ronda.abuse.label( e.filter_id, e.filter ) ),
					document.createTextNode( ' · ' + ronda.abuseResultText( e.result ) + ' · ' +
						new Date( e.timestamp ).toLocaleString( 'pt-BR', { dateStyle: 'short', timeStyle: 'short' } ) ),
					alertActions( e ) );
			}, key: 'abuselog', link: 'revid', sizes: false, empty: ronda.msg( 'patrulha-fila-alertas-vazia' ) },
		// Páginas novas pequenas: o tamanho máximo (smallPages.bytes) fica nas preferências
		{ id: 'PNP', label: ronda.msg( 'patrulha-fila-pequenas' ), title: ronda.msg( 'patrulha-fila-pequenas-dica', smallPageBytes() ), params: function () {
			// Com o direito de patrulhar, só as ainda não patrulhadas
			return { list: 'recentchanges', rctype: 'new', rcnamespace: 0, rcshow: ronda.can( 'patrol' ) ? '!redirect|!patrolled' : '!redirect',
				rcprop: 'user|comment|title|sizes|ids', rclimit: 500 };
		}, pick: function ( list ) {
			// O tamanho que vale é o atual: criadas pequenas e depois ampliadas ficam de fora
			return loadSmallPages( list, smallPageBytes() );
		}, note: function ( item ) {
			return typeof item.curlen === 'number' && item.curlen !== item.newlen
				? ronda.msg( 'patrulha-fila-pequenas-nota', item.curlen ) : null;
		}, key: 'recentchanges', link: 'rcid', empty: ronda.msg( 'patrulha-fila-pequenas-vazia', smallPageBytes() ) },
		// Páginas novas de contas novas: idade e edições da conta (newAccounts) ficam nas preferências
		{ id: 'PNC', label: ronda.msg( 'patrulha-fila-contas' ), title: ronda.msg( 'patrulha-fila-contas-dica', newAccountLimits().days, newAccountLimits().edits ), params: function () {
			// Com o direito de patrulhar, só as ainda não patrulhadas
			return { list: 'recentchanges', rctype: 'new', rcnamespace: 0, rcshow: ronda.can( 'patrol' ) ? '!redirect|!patrolled' : '!redirect',
				rcprop: 'user|comment|title|sizes|ids', rclimit: 100 };
		}, pick: function ( list ) {
			// Data de registro e edições dos autores (até 50 contas numa consulta)
			var users = [];

			list.forEach( function ( item ) {
				if ( item.user && users.indexOf( item.user ) === -1 && !mw.util.isIPAddress( item.user ) ) {
					users.push( item.user );
				}
			} );
			if ( !users.length ) {
				return newAccountPages( list, {}, newAccountLimits(), Date.now() );
			}
			return ronda.api.get( { action: 'query', list: 'users', ususers: users.slice( 0, 50 ).join( '|' ), usprop: 'registration|editcount' } )
				.then( function ( data ) {
					var info = {};

					( ( data.query && data.query.users ) || [] ).forEach( function ( u ) {
						info[ u.name ] = u;
					} );
					return newAccountPages( list, info, newAccountLimits(), Date.now() );
				} );
		}, note: function ( item ) {
			var a = item.account;

			return !a ? null : a.ip ? ronda.msg( 'patrulha-fila-contas-ip' )
				: a.days === 0 ? ronda.msg( 'patrulha-fila-contas-hoje', a.edits )
					: ronda.msg( 'patrulha-fila-contas-nota', a.days, a.edits );
		}, key: 'recentchanges', link: 'rcid', empty: ronda.msg( 'patrulha-fila-contas-vazia' ) },
		// Páginas novas sem <ref>: lê o texto atual das páginas numa consulta só
		{ id: 'PSR', label: ronda.msg( 'patrulha-fila-semref' ), title: ronda.msg( 'patrulha-fila-semref-dica' ), params: function () {
			// Com o direito de patrulhar, só as ainda não patrulhadas
			return { list: 'recentchanges', rctype: 'new', rcnamespace: 0, rcshow: ronda.can( 'patrol' ) ? '!redirect|!patrolled' : '!redirect',
				rcprop: 'user|comment|title|sizes|ids', rclimit: 50 };
		}, pick: function ( list ) {
			var titles = [];

			list.forEach( function ( item ) {
				if ( titles.indexOf( item.title ) === -1 ) {
					titles.push( item.title );
				}
			} );
			if ( !titles.length ) {
				return [];
			}
			return ronda.api.get( { action: 'query', titles: titles.slice( 0, 50 ).join( '|' ), prop: 'revisions', rvprop: 'content', rvslots: 'main' } )
				.then( function ( data ) {
					var contents = {};

					( ( data.query && data.query.pages ) || [] ).forEach( function ( p ) {
						var rev = ( p.revisions || [] )[ 0 ];

						if ( !p.missing && rev && rev.slots && rev.slots.main ) {
							contents[ p.title ] = rev.slots.main.content || '';
						}
					} );
					return withoutRefs( list, contents );
				} );
		}, key: 'recentchanges', link: 'rcid', empty: ronda.msg( 'patrulha-fila-semref-vazia' ) },
		// Eliminação rápida: as marcadas há mais tempo primeiro, com a regra e há quanto tempo
		{ id: 'ER', label: ronda.msg( 'patrulha-eliminacao-rapida' ), title: ronda.msg( 'patrulha-paginas-marcadas-para-eliminacao-rapida' ),
			category: ronda.catalog.speedyCategory, show: function () {
				return ( ronda.config.adminQueues || {} ).er !== false;
			}, params: function () {
				return { list: 'categorymembers', cmtitle: ronda.catalog.speedyCategory, cmprop: 'title|timestamp', cmsort: 'timestamp', cmdir: 'asc', cmlimit: MAX };
			}, pick: function ( list ) {
				return $.when( speedyRules( list ) ).then( speedySignals );
			}, note: function ( item ) {
				var $note = $( '<span class="ronda-feed-muted"></span>' ).text( [ item.rule, ronda.msg( 'patrulha-fila-ha', age( item.timestamp ) ) ].filter( Boolean ).join( ' · ' ) );

				( item.signals || [] ).forEach( function ( sg ) {
					$note.append( ' · ', $( sg.href ? '<a></a>' : '<span></span>' ).attr( sg.href ? { href: sg.href } : {} )
						.addClass( 'ronda-er-sinal' + ( sg.hot ? ' ronda-up-hot' : '' ) ).text( sg.text ) );
				} );
				return $note;
			}, key: 'categorymembers', link: 'page', empty: ronda.msg( 'patrulha-nenhuma-pagina-marcada-para-eliminacao-rapida' ),
			// Ao lado: marcações removidas sem eliminação (últimos 30 dias, limite das mudanças recentes)
			side: { title: ronda.msg( 'patrulha-fila-er-removidas' ), hint: ronda.msg( 'patrulha-fila-er-removidas-dica' ),
				load: function () {
					return ronda.api.get( { action: 'query', list: 'recentchanges', rctype: 'categorize', rctitle: ronda.catalog.speedyCategory,
						rcprop: 'ids|timestamp|comment|user|flags', rclimit: 100 } ).then( function ( d ) {
						return removedSpeedy( ( d.query || {} ).recentchanges || [] );
					} );
				}, render: renderRemoved, empty: ronda.msg( 'patrulha-fila-er-removidas-vazia' ) } },
		// ESR vencidas (quem pode eliminar): subcategorias diárias com o prazo esgotado, as mais antigas primeiro.
		// As diárias ficam dentro das mensais, não na raiz: consulta direta pelos títulos dos últimos ESR_BACK dias.
		{ id: 'ESRV', label: ronda.msg( 'patrulha-fila-esr' ), title: ronda.msg( 'patrulha-fila-esr-dica' ), right: 'delete',
			category: ronda.esr.CATEGORY, deep: true, show: function () {
				return ( ronda.config.adminQueues || {} ).esr !== false;
			}, params: function () {
				return { prop: 'categoryinfo', titles: ronda.esr.dailyTitles( Date.now(), ESR_BACK ).join( '|' ) };
			}, pick: function ( list ) {
				return expiredEsr( list );
			}, facet: function ( item ) {
				return item.origin;
			}, note: function ( item ) {
				return ronda.esr.label( item.esr );
			}, key: 'pages', link: 'page', empty: ronda.msg( 'patrulha-fila-esr-vazia' ) },
		// Pedidos de desbloqueio (quem pode bloquear): os mais antigos primeiro
		// (com as subcategorias, como a dos usuários renomeados aguardando nova análise, cada item com a origem)
		{ id: 'DESB', label: ronda.msg( 'patrulha-fila-desbloqueio' ), title: ronda.msg( 'patrulha-fila-desbloqueio-dica' ), right: 'block',
			category: ronda.catalog.unblockCategory, deep: true, show: function () {
				return ( ronda.config.adminQueues || {} ).unblock !== false;
			}, params: function () {
				return { list: 'categorymembers', cmtitle: ronda.catalog.unblockCategory, cmtype: 'page|subcat', cmprop: 'title|timestamp|type', cmsort: 'timestamp', cmdir: 'asc', cmlimit: 50 };
			}, pick: function ( list ) {
				return withSubcategories( list, ronda.catalog.unblockCategory );
			}, facet: function ( item ) {
				return item.origin;
			}, note: function ( item ) {
				return item.origin + ' · ' + ronda.msg( 'patrulha-fila-ha', age( item.timestamp ) );
			}, key: 'categorymembers', link: 'page', empty: ronda.msg( 'patrulha-fila-desbloqueio-vazia' ) },
		// Minhas propostas de eliminação (registro na conta) e o desfecho de cada uma
		{ id: 'PROP', label: ronda.msg( 'patrulha-fila-propostas' ), title: ronda.msg( 'patrulha-fila-propostas-dica' ), right: 'edit',
			show: function () {
				return !!ronda.proposals && ronda.proposals.all().length > 0;
			}, params: function () {
				return { titles: ronda.proposals.all().slice( 0, 50 ).map( function ( e ) {
					return e.t;
				} ).join( '|' ), prop: 'info|categories', cllimit: 'max' };
			}, pick: function ( pages ) {
				return proposalItems( ronda.proposals.all().slice( 0, 50 ), pages );
			}, facet: function ( item ) {
				return item.status.label;
			}, note: function ( item ) {
				return $( '<span class="ronda-feed-muted"></span>' ).append(
					document.createTextNode( [ item.kindLabel, item.rule, ronda.util.formatDate( item.timestamp ) ].filter( Boolean ).join( ' · ' ) + ' · ' ),
					$( '<b></b>' ).addClass( 'ronda-proposta-' + item.status.id ).text( item.status.label ) );
			}, key: 'pages', link: 'page', empty: ronda.msg( 'patrulha-fila-propostas-vazia' ) }
	].concat( ( ronda.catalog.requestQueues || [] ).map( function ( q ) {
		// Pedidos sem resposta (Proteção, Restauro, Notificações de vandalismo), os mais antigos primeiro
		return { id: q.id, label: q.label, title: q.title, right: q.right, show: function () {
			return ( ronda.config.adminQueues || {} )[ q.config ] !== false;
		}, params: function () {
			return { titles: q.page, prop: 'revisions', rvprop: 'content', rvslots: 'main' };
		}, pick: function ( pages ) {
			var rev = ( ( pages[ 0 ] || {} ).revisions || [] )[ 0 ],
				text = rev && rev.slots ? rev.slots.main.content : '';

			return openRequests( text || '' ).map( function ( r ) {
				return $.extend( r, { href: mw.util.getUrl( q.page ) + '#' + mw.util.escapeIdForLink( r.heading ) } );
			} );
		}, note: function ( item ) {
			return item.timestamp ? ronda.msg( 'patrulha-fila-ha', age( item.timestamp ) ) : ronda.msg( 'patrulha-pedido-sem-data' );
		}, key: 'pages', link: 'page', empty: ronda.msg( 'patrulha-fila-pedidos-vazia' ) };
	} ) ),
	runId = 0;

/**
 * ESR vencidas: das subcategorias diárias, as com o prazo esgotado e com páginas (até 10,
 * as mais antigas primeiro), com as páginas de cada uma. Com o categoryinfo da consulta,
 * pula as que não existem ou estão vazias; sem ele, consulta todas.
 */
function expiredEsr( subcats ) {
	var more = false,
		expired = subcats.filter( function ( c ) {
		return !c.missing && !( c.categoryinfo && !c.categoryinfo.pages );
	} ).map( function ( c ) {
		return { title: c.title, esr: ronda.esr.status( c.title ) };
	} ).filter( function ( c ) {
		return c.esr && c.esr.expired;
	} ).sort( function ( a, b ) {
		return a.esr.tagged - b.esr.tagged;
	} );

	more = expired.length > 10;
	expired = expired.slice( 0, 10 );

	// Uma subcategoria que falha não derruba as outras, mas fica registrada (null); se todas
	// falharem, a fila mostra a falha em vez de "nenhuma vencida" (antes, a falha virava lista vazia)
	return $.when.apply( $, expired.map( function ( c ) {
		return ronda.api.get( { action: 'query', list: 'categorymembers', cmtitle: c.title, cmtype: 'page', cmprop: 'title|timestamp', cmlimit: 50 } )
			.then( function ( d ) {
				more = more || !!d[ 'continue' ];
				return ( ( d.query || {} ).categorymembers || [] ).map( function ( x ) {
					return $.extend( {}, x, { origin: categoryName( c.title ).replace( /^.*\//, '' ), esr: c.esr } );
				} );
			}, function ( code ) {
				// eslint-disable-next-line no-console
				console.warn( '[Ronda] fila ESR vencidas: não foi possível listar "' + c.title + '"', code );
				return $.Deferred().resolve( null ).promise();
			} );
	} ) ).then( function () {
		var lists = [].slice.call( arguments ),
			ok = lists.filter( function ( l ) {
				return l !== null;
			} );

		if ( lists.length && !ok.length ) {
			return $.Deferred().reject( 'ronda-esr-falhou' ).promise();
		}
		return incomplete( [].concat.apply( [], ok ), more || ok.length < lists.length );
	} );
}

/** Marca a lista de uma fila como incompleta: a fila diz isso, em vez de parecer inteira */
function incomplete( list, yes ) {
	if ( yes ) {
		list.incomplete = true;
	}
	return list;
}

/* ---------------- Pedidos sem resposta e propostas (funções puras) ---------------- */

var MONTHS = [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro' ];

/**
 * Primeira assinatura do texto → ISO, ou null. Os dois formatos da pt.wiki:
 * "03h36min de 9 de abril de 2018 (UTC)" e "03:36, 9 abr. 2018 (UTC)".
 */
function firstSignature( text ) {
	var m = /(\d{1,2})h(\d{2})min de (\d{1,2}) de ([a-zç]+) de (\d{4}) \(UTC\)|(\d{1,2}):(\d{2}), (\d{1,2}) ([a-zç]+)\.? (\d{4}) \(UTC\)/i.exec( text || '' ),
		v = m ? ( m[ 1 ] ? m.slice( 1, 6 ) : m.slice( 6, 11 ) ) : null,
		month = v ? MONTHS.map( function ( n ) {
			return n.slice( 0, 3 );
		} ).indexOf( v[ 3 ].toLowerCase().slice( 0, 3 ) ) : -1;

	return month === -1 ? null : new Date( Date.UTC( Number( v[ 4 ] ), month, Number( v[ 2 ] ), Number( v[ 0 ] ), Number( v[ 1 ] ) ) ).toISOString();
}

/**
 * Encerrado, como no AssistenteEncerramentos: logo depois do título (sem contar
 * comentários), a seção começa por {{Respondido|…}} ou {{Respondido2|…}}.
 * @param {string} section A seção inteira, com a linha do título
 */
function isAnswered( section ) {
	var nl = String( section || '' ).indexOf( '\n' ),
		body = ( nl === -1 ? '' : section.slice( nl + 1 ) ).replace( /<!--[\s\S]*?-->/g, '' );

	return /^\s*\{\{\s*[Rr]espondido2?\s*\|/.test( body );
}

/** Nome do título de um pedido: {{u|Fulano}} → Fulano; [[A|b]] → b; sem negrito/itálico */
function requestHeading( line ) {
	var m = /^==\s*(.+?)\s*==\s*$/.exec( line ),
		h = m ? m[ 1 ] : '',
		u = /^\{\{\s*[Uu]\s*\|\s*([^{}|]+?)\s*\}\}$/.exec( h );

	h = u ? u[ 1 ] : h.replace( /\{\{\s*[Uu]\s*\|/, '' ).replace( '}}', '' );
	return ronda.util.plainLinks( h ).replace( /'{2,}/g, '' ).trim();
}

/**
 * Pedidos sem resposta numa página de pedidos: as seções de nível 2 (títulos dentro de
 * comentários, nowiki, pre e syntaxhighlight não contam) que não começam por
 * {{Respondido}}, das mais antigas para as mais novas; as sem assinatura, no fim.
 * @return {Object[]} [ { title, heading, timestamp } ]
 */
function openRequests( text ) {
	var src = String( text || '' ),
		// Mesmo comprimento, sem o que não é texto da página: as posições valem para o original
		masked = src.replace( /<!--[\s\S]*?-->|<nowiki>[\s\S]*?<\/nowiki>|<pre[\s\S]*?<\/pre>|<syntaxhighlight[\s\S]*?<\/syntaxhighlight>/gi, function ( x ) {
			return x.replace( /[^\n]/g, ' ' );
		} ),
		re = /^={1,2}(?!=)[^\n]*=[ \t]*$/gm,
		starts = [],
		out = [],
		m, i, section, heading;

	while ( ( m = re.exec( masked ) ) ) {
		starts.push( m.index );
	}
	for ( i = 0; i < starts.length; i++ ) {
		section = src.slice( starts[ i ], i + 1 < starts.length ? starts[ i + 1 ] : src.length ).replace( /\s+$/, '' );
		if ( !/^==[^=]/.test( section ) || isAnswered( section ) ) {
			continue;
		}
		heading = requestHeading( section.split( '\n', 1 )[ 0 ] );
		if ( heading ) {
			out.push( { title: heading, heading: heading, timestamp: firstSignature( section ) } );
		}
	}
	return out.sort( function ( a, b ) {
		return ( a.timestamp ? Date.parse( a.timestamp ) : Infinity ) - ( b.timestamp ? Date.parse( b.timestamp ) : Infinity );
	} );
}

/** Desfecho de uma proposta pelo estado atual da página (missing, categorias) */
function proposalStatus( entry, page ) {
	var cats = ( page && page.categories || [] ).map( function ( c ) {
			return String( c.title || c ).replace( /^[^:]*:/, '' );
		} ),
		re = entry.k === 'er' ? /^!Páginas para eliminação rápida/ : entry.k === 'esr' ? /^!Páginas para eliminação semirrápida/
			: /^!?Páginas para eliminar|eliminação por consenso/i;

	if ( !page || page.missing ) {
		return { id: 'eliminada', label: ronda.msg( 'patrulha-proposta-eliminada' ) };
	}
	return cats.some( function ( c ) {
		return re.test( c );
	} ) ? { id: 'analise', label: ronda.msg( 'patrulha-proposta-em-analise' ) } : { id: 'mantida', label: ronda.msg( 'patrulha-proposta-mantida' ) };
}

/** Itens da fila Minhas propostas, na ordem do registro (mais recentes primeiro) */
function proposalItems( entries, pages ) {
	var byTitle = {};

	( pages || [] ).forEach( function ( p ) {
		byTitle[ p.title ] = p;
	} );
	return ( entries || [] ).map( function ( e ) {
		return { title: e.t, timestamp: e.d, rule: e.r, kind: e.k,
			kindLabel: e.k === 'er' ? 'ER' : e.k === 'esr' ? 'ESR' : ronda.msg( 'patrulha-proposta-pe' ),
			status: proposalStatus( e, byTitle[ e.t ] || { missing: true } ) };
	} );
}

/** "3 h", "2 dias" */
function age( ts ) {
	var h = Math.max( 0, Math.round( ( Date.now() - Date.parse( ts ) ) / 36e5 ) );

	return h < 1 ? ronda.msg( 'patrulha-idade-minutos' ) : h < 48 ? ronda.msg( 'patrulha-idade-horas', h ) : ronda.msg( 'patrulha-idade-dias', Math.round( h / 24 ) );
}

/** "Categoria:!Usuários renomeados aguardando nova análise" → "Usuários renomeados aguardando nova análise" */
function categoryName( title ) {
	return String( title ).replace( /^[^:]*:/, '' ).replace( /^!/, '' );
}

/**
 * Páginas da categoria e das subcategorias diretas (até 5), cada uma com a origem,
 * das mais antigas para as mais novas.
 */
function withSubcategories( list, category ) {
	var pages = list.filter( function ( x ) {
			return x.type !== 'subcat';
		} ).map( function ( x ) {
			return $.extend( {}, x, { origin: categoryName( category ) } );
		} ),
		allSubs = list.filter( function ( x ) {
			return x.type === 'subcat';
		} ),
		subs = allSubs.slice( 0, 5 ),
		failed = allSubs.length > subs.length;

	return $.when.apply( $, subs.map( function ( c ) {
		return ronda.api.get( { action: 'query', list: 'categorymembers', cmtitle: c.title, cmtype: 'page', cmprop: 'title|timestamp',
			cmsort: 'timestamp', cmdir: 'asc', cmlimit: 50 } ).then( function ( d ) {
			return ( ( d.query || {} ).categorymembers || [] ).map( function ( x ) {
				return $.extend( {}, x, { origin: categoryName( c.title ) } );
			} );
		}, function ( code ) {
			// A fila segue com a categoria principal e as outras subcategorias; o console diz qual faltou
			// eslint-disable-next-line no-console
			console.warn( '[Ronda] fila "' + categoryName( category ) + '": não foi possível listar "' + c.title + '"', code );
			failed = true;
			return [];
		} );
	} ) ).then( function () {
		var more = [].slice.call( arguments ).reduce( function ( acc, l ) {
			return acc.concat( Array.isArray( l ) ? l : [] );
		}, [] );

		return incomplete( pages.concat( more ).sort( function ( a, b ) {
			return Date.parse( a.timestamp ) - Date.parse( b.timestamp );
		} ), failed );
	} );
}

/**
 * Sinais de cada página da fila ER (puro): eliminada antes (recriação), aviso numa
 * discussão de usuário (ligação de lá para a página), impugnação ou conversa na discussão.
 * @param {Object} d { deletions: { título: n }, warned: { título: true }, talk: { título: texto ou '' } }
 */
function erSignalsFor( title, d, rule ) {
	var out = [],
		n = ( d.deletions || {} )[ title ] || 0,
		talk = ( d.talk || {} )[ title ];

	if ( n ) {
		out.push( { text: ronda.msg( 'patrulha-er-recriada', n ), hot: true,
			href: mw.util.getUrl( 'Special:Log/delete', { page: title } ) } );
	}
	// "Sem aviso" só pesa nas regras em que o aviso ao criador é obrigatório
	if ( ( d.warned || {} )[ title ] ) {
		out.push( { text: ronda.msg( 'patrulha-er-avisado' ) } );
	} else if ( speedyWarnMode( rule ) === 'required' ) {
		out.push( { text: ronda.msg( 'patrulha-er-sem-aviso' ), hot: true } );
	}
	if ( typeof talk === 'string' ) {
		out.push( /impugna/i.test( talk ) ? { text: ronda.msg( 'patrulha-er-impugnacao' ), hot: true, href: mw.util.getUrl( d.talkTitles[ title ] ) }
			: { text: ronda.msg( 'patrulha-er-discussao' ), href: mw.util.getUrl( d.talkTitles[ title ] ) } );
	}
	return out;
}

/**
 * Aviso ao criador nas regras de ER (ronda.catalog.speedy, campo warn): 'required' (padrão),
 * 'on' e 'off' (opcional), 'none' (não se avisa). Várias regras ("G6, A4"): vale a mais
 * exigente. Regra desconhecida ou vazia: 'required'.
 */
function speedyWarnMode( rule ) {
	return ronda.speedy.warnMode( String( rule || '' ) );
}

/** Sinais da fila ER: uma consulta para avisos e discussões e uma por página no registro de eliminação */
function speedySignals( list ) {
	var names = mw.config.get( 'wgFormattedNamespaces' ) || {},
		d = { deletions: {}, warned: {}, talk: {}, talkTitles: {} },
		titles = list.map( function ( x ) {
			return x.title;
		} ),
		talks = [];

	if ( !list.length ) {
		return list;
	}
	titles.forEach( function ( t ) {
		var ns = ronda.quick ? ronda.quick.nsOf( t ) : 0,
			base = ns ? t.slice( t.indexOf( ':' ) + 1 ) : t,
			talk = ns % 2 === 0 && names[ ns + 1 ] ? names[ ns + 1 ] + ':' + base : null;

		if ( talk ) {
			d.talkTitles[ t ] = talk;
			talks.push( talk );
		}
	} );

	return $.when(
		ronda.api.get( { action: 'query', titles: titles.join( '|' ), prop: 'linkshere', lhnamespace: 3, lhprop: 'title', lhlimit: 'max' } ).then( function ( r ) {
			( ( r.query || {} ).pages || [] ).forEach( function ( p ) {
				if ( ( p.linkshere || [] ).length ) {
					d.warned[ p.title ] = true;
				}
			} );
		}, $.noop ),
		talks.length ? ronda.api.get( { action: 'query', titles: talks.join( '|' ), prop: 'revisions', rvprop: 'content', rvslots: 'main' } ).then( function ( r ) {
			var byTalk = {};

			( ( r.query || {} ).pages || [] ).forEach( function ( p ) {
				var rev = ( p.revisions || [] )[ 0 ];

				if ( !p.missing && rev && rev.slots ) {
					byTalk[ p.title ] = rev.slots.main.content || '';
				}
			} );
			titles.forEach( function ( t ) {
				if ( d.talkTitles[ t ] && byTalk[ d.talkTitles[ t ] ] !== undefined ) {
					d.talk[ t ] = byTalk[ d.talkTitles[ t ] ];
				}
			} );
		}, $.noop ) : null,
		$.when.apply( $, titles.map( function ( t ) {
			return ronda.api.get( { action: 'query', list: 'logevents', letype: 'delete', letitle: t, leaction: 'delete/delete', lelimit: 10, leprop: 'type' } ).then( function ( r ) {
				d.deletions[ t ] = ( ( r.query || {} ).logevents || [] ).length;
			}, $.noop );
		} ) )
	).then( function () {
		return list.map( function ( x ) {
			return $.extend( {}, x, { signals: erSignalsFor( x.title, d, x.rule ) } );
		} );
	}, function () {
		return list;
	} );
}

/* ---------------- ER removidas ---------------- */

/** Página de uma mudança de categoria: o primeiro [[…]] do comentário ("[[:A]] removida da categoria") */
function categorizedPage( comment ) {
	var m = /\[\[:?([^|\]]+)/.exec( String( comment || '' ) );

	return m ? m[ 1 ].replace( /_/g, ' ' ).trim() : null;
}

/**
 * Da lista de mudanças da categoria (mais recentes primeiro), a última de cada página.
 * @return {Object[]} [ { title, user, timestamp, revid, anon, temp } ]
 */
function latestByPage( list ) {
	var seen = {},
		out = [];

	( list || [] ).forEach( function ( rc ) {
		var page = categorizedPage( rc.comment );

		if ( page && !seen[ page ] ) {
			seen[ page ] = true;
			out.push( { title: page, user: rc.user, timestamp: rc.timestamp, revid: rc.revid, anon: rc.anon !== undefined && rc.anon !== false,
				temp: !!rc.temp } );
		}
	} );
	return out;
}

/**
 * Quem removeu: o autor da página? conta nova (pelos limites da fila de contas novas)? IP?
 * @param {Object} item { user, anon, temp }
 * @param {string} creator autor da primeira versão
 * @param {Object} [account] { registration, editcount }
 * @return {Object[]} [ { id, text, hot } ]
 */
function removerFlags( item, creator, account, limits, now ) {
	var flags = [],
		days;

	if ( creator && creator === item.user ) {
		flags.push( { id: 'criador', text: ronda.msg( 'patrulha-er-removida-criador' ), hot: true } );
	}
	if ( item.anon || item.temp || ( item.user && mw.util.isIPAddress( item.user ) ) ) {
		flags.push( { id: 'ip', text: ronda.msg( item.temp ? 'patrulha-er-removida-temporaria' : 'patrulha-er-removida-ip' ), hot: true } );
	} else if ( account ) {
		days = account.registration ? Math.floor( ( now - Date.parse( account.registration ) ) / 864e5 ) : null;
		if ( ( days !== null && days < limits.days ) || ( Number( account.editcount ) || 0 ) < limits.edits ) {
			flags.push( { id: 'nova', text: ronda.msg( 'patrulha-er-removida-conta-nova', account.editcount || 0 ), hot: true } );
		}
	}
	return flags;
}

/**
 * ER removidas: das mudanças recentes da categoria de ER, as páginas cuja última mudança as
 * deixou fora da categoria e que ainda existem (eliminadas não contam; quem voltou a ser
 * marcada também não). Para cada uma: quem tirou, quando, o resumo da edição, se é o autor
 * da página ou conta nova. As 50 mais recentes (a coluna rola).
 */
function removedSpeedy( list ) {
	var latest = latestByPage( list ).slice( 0, 50 ),
		titles = latest.map( function ( x ) {
			return x.title;
		} ),
		removed;

	if ( !titles.length ) {
		return [];
	}
	return ronda.api.get( { action: 'query', titles: titles.join( '|' ), prop: 'info|categories',
		clcategories: ronda.catalog.speedyCategory, cllimit: 'max' } ).then( function ( data ) {
		var state = {};

		( ( data.query || {} ).pages || [] ).forEach( function ( p ) {
			state[ p.title ] = p.missing ? 'missing' : ( p.categories || [] ).length ? 'in' : 'out';
		} );
		( ( data.query || {} ).normalized || [] ).forEach( function ( n ) {
			if ( state[ n.to ] !== undefined ) {
				state[ n.from ] = state[ n.to ];
			}
		} );
		removed = latest.filter( function ( x ) {
			return state[ x.title ] === 'out';
		} ).slice( 0, 50 );
		if ( !removed.length ) {
			return [];
		}
		return removedDetails( removed );
	} );
}

/** Resumo e página da edição, autor de cada página e dados das contas */
function removedDetails( removed ) {
	var revids = removed.map( function ( x ) {
			return x.revid;
		} ).filter( Boolean ),
		users = [],
		edits = {},
		creators = {},
		accounts = {};

	removed.forEach( function ( x ) {
		if ( x.user && !x.anon && !x.temp && !mw.util.isIPAddress( x.user ) && users.indexOf( x.user ) === -1 ) {
			users.push( x.user );
		}
	} );
	return $.when(
		revids.length ? ronda.api.get( { action: 'query', revids: revids.join( '|' ), prop: 'revisions', rvprop: 'ids|comment|user|timestamp' } ).then( function ( r ) {
			( ( r.query || {} ).pages || [] ).forEach( function ( p ) {
				( p.revisions || [] ).forEach( function ( rev ) {
					edits[ rev.revid ] = { page: p.title, comment: rev.comment || '' };
				} );
			} );
		}, $.noop ) : null,
		users.length ? ronda.api.get( { action: 'query', list: 'users', ususers: users.slice( 0, 50 ).join( '|' ), usprop: 'registration|editcount' } ).then( function ( r ) {
			( ( r.query || {} ).users || [] ).forEach( function ( u ) {
				accounts[ u.name ] = u;
			} );
		}, $.noop ) : null,
		$.when.apply( $, removed.map( function ( x ) {
			return ronda.api.get( { action: 'query', titles: x.title, prop: 'revisions', rvprop: 'user', rvdir: 'newer', rvlimit: 1 } ).then( function ( r ) {
				var p = ( ( r.query || {} ).pages || [] )[ 0 ] || {};

				creators[ x.title ] = ( ( p.revisions || [] )[ 0 ] || {} ).user || null;
			}, $.noop );
		} ) )
	).then( function () {
		var limits = newAccountLimits(),
			now = Date.now();

		return removed.map( function ( x ) {
			var e = edits[ x.revid ] || {};

			return $.extend( {}, x, {
				summary: e.comment || '',
				// Remoção por edição de outra página (ex.: uma predefinição que trazia a marca)
				via: e.page && e.page !== x.title ? e.page : null,
				creator: creators[ x.title ] || null,
				flags: removerFlags( x, creators[ x.title ], accounts[ x.user ], limits, now )
			} );
		} );
	} );
}

/**
 * Coluna "Marcações removidas": uma entrada por página, com a borda pela gravidade
 * (nenhum sinal; um; dois ou mais). Linha 1: página · resumo. Linha 2: quem (sinais) · quando · diff.
 */
function renderRemoved( $out, list ) {
	$out.empty().append( list.map( function ( item ) {
		var flags = item.flags || [],
			level = flags.length >= 2 ? 'perigo' : flags.length ? 'aviso' : 'normal',
			$who = $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Contributions/' + item.user ) ).text( item.user || '?' ),
			$l1 = $( '<div></div>' ).append(
				$( '<a class="ronda-er-removida-titulo"></a>' ).attr( 'href', mw.util.getUrl( item.title ) ).text( item.title ),
				$( '<span class="ronda-feed-muted"></span>' ).append( ' · ', document.createTextNode( ronda.msg( 'patrulha-er-removida-resumo' ) + ' ' ),
					item.summary ? document.createTextNode( item.summary ) : $( '<i></i>' ).text( ronda.msg( 'patrulha-er-removida-sem-resumo' ) ) ) ),
			$l2 = $( '<div></div>' ).append( $who );

		if ( flags.length ) {
			$l2.append( ' ', $( '<span class="ronda-er-removida-sinais"></span>' ).text( '(' + flags.map( function ( f ) {
				return f.text;
			} ).join( ', ' ) + ')' ) );
		}
		$l2.append( $( '<span class="ronda-feed-muted"></span>' ).append( ' · ', document.createTextNode( ronda.msg( 'patrulha-fila-ha', age( item.timestamp ) ) ) ) );
		if ( item.revid ) {
			$l2.append( $( '<span class="ronda-feed-muted"></span>' ).text( ' · ' ),
				$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Diff/' + item.revid ) ).text( ronda.msg( 'patrulha-er-removida-diff' ) ) );
		}
		if ( item.via ) {
			$l2.append( $( '<span class="ronda-feed-muted"></span>' ).text( ' · ' + ronda.msg( 'patrulha-er-removida-via', item.via ) ) );
		}
		return $( '<div class="ronda-er-removida"></div>' ).addClass( 'ronda-er-removida-' + level ).append( $l1, $l2 );
	} ) );
}

/** Regra(s) da marcação {{ER|regra}} ou {{ER-múltipla|regra|…}} de cada página da fila ("G6, A4") */
function speedyRules( list ) {
	if ( !list.length ) {
		return list;
	}
	return ronda.api.get( { action: 'query', titles: list.map( function ( x ) {
		return x.title;
	} ).join( '|' ), prop: 'revisions', rvprop: 'content', rvslots: 'main' } ).then( function ( d ) {
		var rules = {};

		( ( d.query || {} ).pages || [] ).forEach( function ( p ) {
			var text = ( ( ( p.revisions || [] )[ 0 ] || {} ).slots || {} ).main,
				tag = text && ronda.speedy.parse( text.content || '' );

			rules[ p.title ] = tag ? tag.rules.join( ', ' ) : '';
		} );
		return list.map( function ( x ) {
			return $.extend( {}, x, { rule: rules[ x.title ] || '' } );
		} );
	}, function () {
		return list;
	} );
}

/**
 * Selo "!" nas filas de categoria (ER, desbloqueio) com item novo desde a última vez
 * que a fila foi aberta. Uma consulta leve por fila, ao abrir as Filas.
 */
function markFresh( def, $link ) {
	var req;

	if ( !def.category ) {
		return;
	}
	// Com subcategorias (def.deep), a mais recente entre todas as páginas
	req = def.deep
		? ronda.api.get( $.extend( { action: 'query' }, def.params() ) ).then( function ( d ) {
			return def.pick( ( d.query || {} )[ def.key ] || [] );
		} ).then( function ( list ) {
			return { query: { categorymembers: list.slice().reverse() } };
		} )
		: ronda.api.get( { action: 'query', list: 'categorymembers', cmtitle: def.category, cmprop: 'timestamp', cmsort: 'timestamp', cmdir: 'desc', cmlimit: 1 } );
	req.then( function ( d ) {
			var top = ( ( d.query || {} ).categorymembers || [] )[ 0 ],
				seen = ronda.seen.get( 'fila:' + def.id );

			if ( top && ( !seen || top.timestamp > seen ) && !$link.find( '.ronda-alert-badge' ).length ) {
				$link.append( $( '<span class="ronda-alert-badge ronda-alert-badge-after">!</span>' ) ).data( 'top', top.timestamp );
			}
		} );
}

/** Fila de categoria aberta: o que está nela agora conta como visto, na conta */
function seenQueue( id, ts ) {
	var c = {};

	c[ 'fila:' + id ] = ts;
	return ronda.seen.set( c );
}

/**
 * Fila Alertas: agir sem sair da fila. "diff" e "reverter" só para edições gravadas;
 * "avisar" e "bloquear" (quem pode) para o autor da ocorrência.
 */
function alertActions( e ) {
	var $a = $( '<span class="ronda-feed-acoes"></span>' ),
		ctx = { type: 'diff', ns: e.ns || 0, page: e.title, title: e.title, exists: true, targetUser: e.user },
		rev = ronda.getModule( 'reverter' ),
		warn = ronda.getModule( 'avisar' ),
		block = ronda.getModule( 'bloqueio' );

	function act( text, fn ) {
		$a.append( ' · ', $( '<a href="#" role="button"></a>' ).text( text ).on( 'click', function ( ev ) {
			ev.preventDefault();
			fn();
		} ) );
	}

	if ( e.revid ) {
		$a.append( ' · ', $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Diff/' + e.revid ) ).text( ronda.msg( 'patrulha-fila-acao-diff' ) ) );
		if ( rev && e.user && ronda.can( 'edit' ) ) {
			// Volta à versão anterior à edição da ocorrência (o Reverter confere as posteriores)
			act( ronda.msg( 'patrulha-fila-acao-reverter' ), function () {
				ronda.api.get( { action: 'query', revids: e.revid, prop: 'revisions', rvprop: 'ids' } ).then( function ( d ) {
					var r = ( ( ( d.query.pages || [] )[ 0 ] || {} ).revisions || [] )[ 0 ] || {};

					rev.open( $.extend( {}, ctx, { oldId: r.parentid, newId: e.revid } ) );
				}, ronda.fail );
			} );
		}
	}
	if ( warn && e.user && ronda.can( 'edit' ) ) {
		act( ronda.msg( 'patrulha-fila-acao-avisar' ), function () {
			warn.open( ctx );
		} );
	}
	if ( block && e.user && ronda.can( 'block' ) ) {
		act( ronda.msg( 'patrulha-fila-acao-bloquear' ), function () {
			block.open( $.extend( {}, ctx, { type: 'view', ns: 2 } ) );
		} );
	}
	return $a;
}

/** Limite das Grandes remoções, em bytes (preferências: removals.bytes) */
function removalBytes() {
	return Math.max( 1, Number( ( ronda.config.removals || {} ).bytes ) || 2000 );
}

/** Números dos filtros da fila Filtro de abusos (preferências: abuseLog.filters); vazio = todos */
function abuseFilters() {
	var ids = ( ronda.config.abuseLog || {} ).filters;

	return ( Array.isArray( ids ) ? ids : String( ids || '' ).split( /[,\s|]+/ ) ).map( Number ).filter( function ( n ) {
		return n > 0 && Math.floor( n ) === n;
	} );
}

/** Tamanho máximo das Páginas novas pequenas, em bytes (preferências: smallPages.bytes) */
function smallPageBytes() {
	return Math.max( 1, Number( ( ronda.config.smallPages || {} ).bytes ) || 1000 );
}

/** Limites de "conta nova" (preferências: newAccounts.days e newAccounts.edits) */
function newAccountLimits() {
	var c = ronda.config.newAccounts || {};

	return { days: Math.max( 1, Number( c.days ) || 30 ), edits: Math.max( 1, Number( c.edits ) || 100 ) };
}

/* ---------------- Funções puras ---------------- */

/** Probabilidade "true" de um modelo nas pontuações da extensão ORES (oresscores) */
function prob( item, model ) {
	var m = item.oresscores && item.oresscores[ model ];

	return m && typeof m[ 'true' ] === 'number' ? m[ 'true' ] : null;
}

/**
 * Edições a revisar, já filtradas pela wiki (oresreview): as de provável má-fé
 * primeiro e, dentro de cada grupo, da mais danosa para a menos danosa.
 */
function pickSuspects( list ) {
	return list.filter( function ( rev ) {
		return prob( rev, 'damaging' ) !== null;
	} ).sort( function ( a, b ) {
		var fa = prob( a, 'goodfaith' ) < 0.5 ? 0 : 1,
			fb = prob( b, 'goodfaith' ) < 0.5 ? 0 : 1;

		return fa - fb || prob( b, 'damaging' ) - prob( a, 'damaging' );
	} ).slice( 0, MAX );
}

function sizeDiff( item ) {
	var d = ( item.newlen || 0 ) - ( item.oldlen || 0 );

	return d > 0 ? '+' + d : String( d );
}

ronda.lists = { pickSuspects: pickSuspects, sizeDiff: sizeDiff, prob: prob, speedyRules: speedyRules, expiredEsr: expiredEsr, age: age,
	erSignalsFor: erSignalsFor, speedySignals: speedySignals, speedyWarnMode: speedyWarnMode, openRequests: openRequests, isAnswered: isAnswered, requestHeading: requestHeading,
	firstSignature: firstSignature, proposalStatus: proposalStatus, proposalItems: proposalItems,
	categorizedPage: categorizedPage, latestByPage: latestByPage, removerFlags: removerFlags, removedSpeedy: removedSpeedy, renderRemoved: renderRemoved };

/** O texto tem alguma tag <ref> (inclusive <ref name="…"/>)? Comentários não contam */
function hasRefTag( text ) {
	return /<ref[\s>\/]/i.test( String( text || '' ).replace( /<!--[\s\S]*?-->/g, '' ) );
}

/**
 * Páginas novas sem <ref>: as que ainda existem, sem nenhuma tag <ref> no texto atual.
 * Ficam de fora as já marcadas para eliminação e as que viraram redirecionamento.
 * @param {Object[]} list páginas novas (recentchanges), da mais recente para a mais antiga
 * @param {Object} contents texto atual por título (sem o título: página eliminada)
 */
function withoutRefs( list, contents ) {
	var seen = {};

	return list.filter( function ( item ) {
		var text = contents[ item.title ];

		if ( seen[ item.title ] || typeof text !== 'string' ) {
			return false;
		}
		seen[ item.title ] = true;
		return !hasRefTag( text ) && !ronda.hasEliminationTag( text ) && !/^\s*#(redirect|redirecionamento)/i.test( text );
	} ).slice( 0, MAX );
}

ronda.lists.hasRefTag = hasRefTag;
ronda.lists.withoutRefs = withoutRefs;

/**
 * Páginas novas de contas novas: criadas por conta registrada há até `limits.days`
 * dias e com até `limits.edits` edições (ou por IP, que não tem conta). Contas
 * desconhecidas ou sem data de registro (muito antigas) ficam de fora. Cada item
 * ganha `account` ({ days, edits } ou { ip: true }) para a linha.
 * @param {Object[]} list páginas novas (recentchanges)
 * @param {Object} info list=users por nome: { registration, editcount }
 */
function newAccountPages( list, info, limits, now ) {
	return list.filter( function ( item ) {
		var u = info[ item.user ],
			days;

		if ( item.user && mw.util.isIPAddress( item.user ) ) {
			item.account = { ip: true };
			return true;
		}
		if ( !u || !u.registration ) {
			return false;
		}
		days = Math.floor( ( now - Date.parse( u.registration ) ) / ( 24 * 60 * 60 * 1000 ) );
		item.account = { days: Math.max( 0, days ), edits: u.editcount || 0 };
		return days <= limits.days && item.account.edits <= limits.edits;
	} ).slice( 0, MAX );
}

ronda.lists.newAccountPages = newAccountPages;

/**
 * Páginas novas pequenas: criações com menos de `bytes` bytes, das mais recentes para as mais antigas.
 * Com `current` (prop=info por título), vale também o estado atual: ficam de fora as que hoje têm
 * `bytes` ou mais (criadas vazias por engano e depois ampliadas), as que são ou viraram
 * redirecionamento ou desambiguação, e as eliminadas. Cada item que fica ganha `curlen`, o tamanho atual.
 * @param {Object[]} list páginas novas (recentchanges)
 * @param {number} bytes tamanho máximo (exclusivo)
 * @param {Object} [current] { título: { length, redirect, disambig, missing } }; título ausente = estado desconhecido
 */
function smallNewPages( list, bytes, current ) {
	var seen = {};

	return list.filter( function ( item ) {
		var now = current && current[ item.title ];

		if ( seen[ item.title ] || ( item.newlen || 0 ) >= bytes ) {
			return false;
		}
		seen[ item.title ] = true;
		if ( now ) {
			if ( now.missing || now.redirect || now.disambig || ( now.length || 0 ) >= bytes ) {
				return false;
			}
			item.curlen = now.length;
		}
		return true;
	} ).slice( 0, MAX );
}

ronda.lists.smallNewPages = smallNewPages;

/**
 * Páginas novas pequenas pelo tamanho atual: consulta o prop=info das criadas pequenas,
 * de 50 em 50 e na ordem da lista, até ter MAX páginas que continuam pequenas (no máximo 200 títulos).
 * Só entram as páginas já consultadas.
 */
function loadSmallPages( list, bytes ) {
	var titles = [],
		checked = {},
		current = {};

	list.forEach( function ( item ) {
		if ( ( item.newlen || 0 ) < bytes && titles.indexOf( item.title ) === -1 ) {
			titles.push( item.title );
		}
	} );

	function found() {
		return smallNewPages( list.filter( function ( item ) {
			return checked[ item.title ];
		} ), bytes, current );
	}

	function next( start ) {
		var chunk = titles.slice( start, start + 50 ),
			result = found();

		if ( !chunk.length || start >= 200 || result.length >= MAX ) {
			return $.Deferred().resolve( result ).promise();
		}
		// pageprops.disambiguation: desambiguações (__DESAMBIG__ / predefinição de desambiguação)
		return ronda.api.get( { action: 'query', titles: chunk.join( '|' ), prop: 'info|pageprops', ppprop: 'disambiguation' } ).then( function ( data ) {
			chunk.forEach( function ( t ) {
				checked[ t ] = true;
			} );
			( ( data && data.query && data.query.pages ) || [] ).forEach( function ( p ) {
				current[ p.title ] = { length: p.length, redirect: !!p.redirect, missing: !!p.missing,
					disambig: !!( p.pageprops && p.pageprops.disambiguation !== undefined ) };
			} );
			return next( start + 50 );
		} );
	}

	return next( 0 );
}

/**
 * Filtro de abusos: só as ocorrências cuja edição foi gravada (com revid); as
 * impedidas, as que só avisaram (e não foram salvas) e as que não são edições ficam
 * de fora. Uma linha por edição, com todos os filtros que ela disparou.
 * @param {Object[]} list list=abuselog, da mais recente para a mais antiga
 * @return {Object[]} { revid, title, user, timestamp, filters: [ { id, name, log } ] }
 */
function savedAbuseHits( list ) {
	var byRev = {},
		out = [];

	list.forEach( function ( e ) {
		var hit;

		if ( !e.revid ) {
			return;
		}
		hit = byRev[ e.revid ];
		if ( !hit ) {
			hit = byRev[ e.revid ] = { revid: e.revid, title: e.title, user: e.user, timestamp: e.timestamp, filters: [] };
			out.push( hit );
		}
		hit.filters.push( { id: e.filter_id, name: e.filter, log: e.id } );
	} );
	return out.slice( 0, MAX );
}

ronda.lists.savedAbuseHits = savedAbuseHits;
ronda.lists.abuseFilters = abuseFilters;

/**
 * Grandes remoções: edições que tiraram pelo menos `bytes` bytes, das mais recentes
 * para as mais antigas. Ficam de fora as reversões (que costumam tirar vandalismo) e
 * as edições que já foram desfeitas (etiqueta mw-reverted).
 */
function bigRemovals( list, bytes ) {
	var skip = [ 'mw-rollback', 'mw-undo', 'mw-manual-revert', 'mw-reverted' ];

	return list.filter( function ( item ) {
		return ( item.newlen || 0 ) - ( item.oldlen || 0 ) <= -bytes && !( item.tags || [] ).some( function ( t ) {
			return skip.indexOf( t ) !== -1;
		} );
	} ).slice( 0, MAX );
}

ronda.lists.bigRemovals = bigRemovals;

/* ---------------- Interface ---------------- */

function sep() {
	return ronda.util.sep();
}

function pct( p ) {
	return Math.round( p * 100 ) + '%';
}

/* ---------------- Prévia ao passar o mouse ---------------- */

var hoverCache = {},
	$hoverBox = null,
	hoverTimer = null;

/** Conteúdo da prévia: o diff da edição ou, para páginas, o começo do texto */
function hoverContent( item, def ) {
	var key = def.link + ':' + ( item.revid || item.title );

	if ( !hoverCache[ key ] ) {
		hoverCache[ key ] = item.revid && def.link !== 'rcid' && def.link !== 'page'
			? $.when( mw.loader.using( 'mediawiki.diff.styles' ).then( null, function () {
				return null;
			} ), ronda.api.get( { action: 'compare', torev: item.revid, torelative: 'prev', prop: 'diff', formatversion: 2 } ) )
				.then( function ( dummy, res ) {
					var data = res && res.compare ? res : res && res[ 0 ],
						body = data && data.compare && data.compare.body;

					return body ? $( '<table class="diff"></table>' ).append(
						'<colgroup><col class="diff-marker"><col class="diff-content"><col class="diff-marker"><col class="diff-content"></colgroup>', body )
						: $( '<i></i>' ).text( ronda.msg( 'patrulha-previa-sem-diff' ) );
				} )
			: ronda.api.get( { action: 'query', titles: item.title, prop: 'extracts', exchars: 600, explaintext: 1, redirects: 1 } )
				.then( function ( data ) {
					var p = ( ( data.query || {} ).pages || [] )[ 0 ] || {};

					return $( '<p></p>' ).text( p.extract || ronda.msg( 'patrulha-previa-sem-texto' ) );
				} );
	}
	return hoverCache[ key ];
}

function hideHover() {
	clearTimeout( hoverTimer );
	if ( $hoverBox ) {
		$hoverBox.remove();
		$hoverBox = null;
	}
}

/** Mostra a prévia perto do link, depois de um instante com o mouse parado em cima */
function attachHover( $link, item, def ) {
	if ( ronda.isMobile() ) {
		return;
	}
	$link.on( 'mouseenter', function () {
		var el = this;

		hideHover();
		hoverTimer = setTimeout( function () {
			hoverContent( item, def ).then( function ( $c ) {
				var r = el.getBoundingClientRect();

				hideHover();
				$hoverBox = $( '<div class="ronda-hover-preview"></div>' ).append( $c.clone() ).appendTo( document.body ).css( {
					top: r.bottom + window.pageYOffset + 6,
					left: Math.max( 8, Math.min( r.left + window.pageXOffset, window.pageXOffset + document.documentElement.clientWidth - 680 ) )
				} );
			} );
		}, 450 );
	} ).on( 'mouseleave click', hideHover );
}

/** Um resultado por linha: título, diferença de tamanho, autor, resumo (e pontuações, se houver) */
function render( $out, def, list, only ) {
	var $ul = $( '<ul class="ronda-feed"></ul>' ),
		all = list,
		groups = [];

	$out.empty();

	if ( list.incomplete ) {
		$out.append( $( '<div class="ronda-feed-muted ronda-fila-incompleta"></div>' ).text( ronda.msg( 'patrulha-fila-incompleta' ) ) );
	}
	if ( !list.length ) {
		// Incompleta e sem itens: não dá para dizer que não há nenhum
		if ( !list.incomplete ) {
			$out.append( $( '<i></i>' ).text( def.empty ) );
		}
		return;
	}

	// Filas com origens diferentes (def.facet): filtro por origem, com a contagem de cada uma
	if ( def.facet ) {
		list.forEach( function ( item ) {
			var k = def.facet( item ),
				g = groups.filter( function ( x ) {
					return x.k === k;
				} )[ 0 ];

			if ( g ) {
				g.n++;
			} else {
				groups.push( { k: k, n: 1 } );
			}
		} );
		if ( groups.length > 1 ) {
			$out.append( $( '<div class="ronda-feed-facets"></div>' ).append( [ { k: null, n: all.length } ].concat( groups ).reduce( function ( acc, g, i ) {
				return acc.concat( [ i ? document.createTextNode( ' · ' ) : null, $( '<a href="#" role="button"></a>' ).text( ( g.k === null ? ronda.msg( 'patrulha-fila-todas' ) : g.k ) + ' (' + g.n + ')' )
					.toggleClass( 'ronda-up-current', ( only || null ) === g.k )
					.on( 'click', function ( e ) {
						e.preventDefault();
						render( $out, def, all, g.k );
					} ) ].filter( Boolean ) );
			}, [] ) ) );
		}
		if ( only ) {
			list = list.filter( function ( item ) {
				return def.facet( item ) === only;
			} );
		}
	}

	list.slice( 0, MAX ).forEach( function ( item ) {
		// redirect=no em todas: um redirecionamento abre ele mesmo, não o alvo
		var params = $.extend( { redirect: 'no' }, def.link === 'diff' ? { diff: 'cur', oldid: item.old_revid || 'prev' }
				: def.link === 'rcid' ? { rcid: item.rcid }
					: def.link === 'revid' && item.revid ? { diff: item.revid } : {} ),
			$link = $( '<a></a>' ).attr( 'href', item.href || mw.util.getUrl( item.title, params ) ).text( item.title ),
			$li = $( '<li></li>' ).append( $link ),
			dano = def.scores ? prob( item, 'damaging' ) : null,
			fe = def.scores ? prob( item, 'goodfaith' ) : null,
			d, n, comment, note;

		if ( !item.href ) {
			attachHover( $link, item, def );
		}

		if ( def.link === 'page' && def.note ) {
			note = def.note( item );
			if ( note ) {
				$li.append( sep(), typeof note === 'string' ? $( '<span class="ronda-feed-muted"></span>' ).text( note ) : note );
			}
		}
		if ( def.link !== 'page' ) {
			// Listas sem tamanho (def.sizes === false) não mostram a diferença
			if ( def.sizes !== false ) {
				d = sizeDiff( item );
				n = Number( d );
				$li.append( ' ', $( '<span></span>' )
					.addClass( n > 0 ? 'ronda-ok' : n < 0 ? 'ronda-bad' : 'ronda-feed-muted' )
					.toggleClass( 'ronda-feed-big', Math.abs( n ) >= 500 )
					.text( '(' + d + ')' ) );
			}
			if ( item.user ) {
				$li.append( sep(), $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Contributions/' + item.user ) ).text( item.user ) );
			}
			// Informação própria da fila (def.note: texto ou jQuery)
			note = def.note ? def.note( item ) : null;
			if ( note ) {
				$li.append( sep(), typeof note === 'string'
					? $( '<span class="ronda-feed-muted"></span>' ).text( note ) : note );
			}
			if ( dano !== null ) {
				$li.append( sep(), $( '<span class="ronda-bad"></span>' ).text( 'dano ' + pct( dano ) ) );
				if ( fe !== null ) {
					$li.append( ' ', $( '<span class="ronda-feed-muted"></span>' ).text( ronda.msg( 'patrulha-boa-fe', pct( fe ) ) ) );
				}
			}
			comment = ( item.comment || '' ).replace( /<[^>]+>/g, '' ).trim();
			if ( comment ) {
				$li.append( sep(), $( '<span class="ronda-feed-comment"></span>' ).text( comment ).attr( 'title', comment ) );
			}
		}
		$ul.append( $li );
	} );
	// Revisar a próxima: abrir um item guarda a fila (na ordem mostrada) para o botão "Próxima"
	( function () {
		var items = list.slice( 0, MAX ).map( function ( item ) {
			return { href: $ul.children().eq( list.indexOf( item ) ).find( 'a' ).first().attr( 'href' ), title: item.title };
		} );

		$ul.children( 'li' ).each( function ( i ) {
			$( this ).children( 'a' ).first().on( 'click', function ( e ) {
				if ( !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.button ) {
					trail.start( def.label, items, i );
				}
			} );
		} );
	}() );
	$out.append( $ul );
}

/*
 * "Próxima": percorre a fila aberta pelas Filas, item a item. Ao clicar num item, a fila
 * (os itens mostrados, na ordem) fica guardada nesta aba; a página que abrir em seguida
 * vira o item atual, e o botão leva ao seguinte. Em outra página, o botão some (a fila
 * continua guardada para quando voltar). Vale por 2 horas.
 */
var trail = {
	KEY: 'ronda-fila-atual',
	TTL: 2 * 3600 * 1000,

	read: function () {
		var s = null;

		try {
			s = JSON.parse( window.sessionStorage.getItem( trail.KEY ) || 'null' );
		} catch ( e ) {}
		return trail.valid( s ) && Date.now() - s.t < trail.TTL ? s : null;
	},

	/**
	 * Formato guardado: { label, items: [ { href, title } ], index, t }. Um valor de versão
	 * antiga ou corrompido conta como fila nenhuma: os getters do botão (lidos também nas
	 * Preferências) não podem ler items[ index ] de algo que não é lista.
	 */
	valid: function ( s ) {
		return !!s && typeof s === 'object' && Array.isArray( s.items ) && s.items.every( function ( x ) {
			return !!x && typeof x === 'object';
		} ) && typeof s.index === 'number' && s.index >= 0 && s.index < s.items.length && Math.floor( s.index ) === s.index &&
			typeof s.t === 'number';
	},

	write: function ( s ) {
		try {
			window.sessionStorage.setItem( trail.KEY, JSON.stringify( s ) );
		} catch ( e ) {}
	},

	start: function ( label, items, index ) {
		trail.write( { label: label, items: items, index: index, pending: true, t: Date.now() } );
	},

	/** Fila em curso, se esta página for o item atual (a primeira página depois do clique passa a ser) */
	current: function () {
		var s = trail.read(),
			page = String( mw.config.get( 'wgPageName' ) || '' ).replace( /_/g, ' ' );

		if ( !s ) {
			return null;
		}
		if ( s.pending ) {
			s.pending = false;
			s.page = page;
			trail.write( s );
		}
		return s.page === page ? s : null;
	},

	next: function () {
		var s = trail.current();

		if ( !s || s.index >= s.items.length - 1 ) {
			return;
		}
		// Item sem endereço (não deveria acontecer): fica onde está, em vez de abrir ".../undefined"
		if ( !s.items[ s.index + 1 ].href ) {
			return;
		}
		s.index++;
		s.pending = true;
		s.t = Date.now();
		trail.write( s );
		location.href = s.items[ s.index ].href;
	}
};

ronda.trail = trail;

function load( def, $out ) {
	var id = ++runId,
		$side;

	// Fila com coluna ao lado (def.side): duas colunas, cada uma com o seu título
	if ( def.side ) {
		$side = $( '<div class="ronda-fila-col-corpo"></div>' ).text( ronda.msg( 'patrulha-carregando' ) );
		$out.empty().append( $( '<div class="ronda-fila-colunas"></div>' ).append(
			$( '<div class="ronda-fila-col"></div>' ).append( $( '<div class="ronda-fila-col-titulo"></div>' ).text( def.title ),
				$out = $( '<div class="ronda-fila-col-corpo"></div>' ) ),
			$( '<div class="ronda-fila-col"></div>' ).append( $( '<div class="ronda-fila-col-titulo"></div>' ).text( def.side.title ).attr( 'title', def.side.hint ),
				$side ) ) );
		def.side.load().then( function ( list ) {
			if ( id !== runId ) {
				return;
			}
			if ( list.length ) {
				def.side.render( $side, list );
			} else {
				$side.empty().append( $( '<i></i>' ).text( def.side.empty ) );
			}
		}, function () {
			if ( id === runId ) {
				$side.text( ronda.msg( 'patrulha-nao-foi-possivel-obter-a-lista', def.side.title ) );
			}
		} );
	}

	$out.text( ronda.msg( 'patrulha-carregando' ) );

	ronda.api.get( $.extend( { action: 'query' }, def.params() ) ).then( function ( data ) {
		var list = ( data.query && data.query[ def.key ] ) || [];

		// def.pick: filtro ou consulta extra da fila; devolve a lista ou uma promessa dela
		return def.pick ? def.pick( list ) : def.scores ? pickSuspects( list ) : list;
	} ).then( function ( list ) {
		if ( id !== runId ) {
			return;
		}
		render( $out, def, list );
	}, function () {
		if ( id === runId ) {
			$out.text( ronda.msg( 'patrulha-nao-foi-possivel-obter-a-lista', def.label ) );
		}
	} );
}

/** @param {string} [listId] fila a abrir já carregada (ex.: 'FA', pelo alerta do filtro) */
function open( ctx, listId ) {
	ronda.ui.togglePanel( 'listar', function ( $panel ) {
		var $out = $( '<div class="ronda-up-line"></div>' ),
			$bar = $( '<div class="ronda-up-line"></div>' ),
			freshQueue = [];

		$bar.append( document.createTextNode( ronda.msg( 'patrulha-listar-rotulo' ) ) );
		LISTS.filter( function ( def ) {
			return ( !def.right || ronda.can( def.right ) ) && ( !def.show || def.show() );
		} ).forEach( function ( def, i ) {
			$bar.append( i ? document.createTextNode( ' · ' ) : '', $( '<a href="#" role="button"></a>' )
				.text( def.label )
				// Alertas: "!" enquanto houver ocorrência nova
				.append( def.id === 'FAL' && ronda.abuse.badgeCount() ? $( '<span class="ronda-alert-badge ronda-alert-badge-after">!</span>' ) : null )
				.attr( 'title', def.title )
				.on( 'click', function ( e ) {
					e.preventDefault();
					$bar.find( '.ronda-up-current' ).removeClass( 'ronda-up-current' ).removeAttr( 'aria-current' );
					$( this ).addClass( 'ronda-up-current' ).attr( 'aria-current', 'true' );
					// Fila de categoria aberta: o que está nela agora conta como visto
					if ( def.category ) {
						seenQueue( def.id, $( this ).data( 'top' ) || new Date().toISOString() );
						$( this ).find( '.ronda-alert-badge' ).remove();
					}
					load( def, $out );
				} ).attr( 'data-fila', def.id ) );
			freshQueue.push( [ def, $bar.children( 'a' ).last() ] );
		} );

		$panel.append( $bar, $out );
		// "!" das filas de categoria: primeiro relê da conta o que já foi visto (em qualquer dispositivo)
		ronda.seen.sync().then( function () {
			freshQueue.forEach( function ( x ) {
				markFresh( x[ 0 ], x[ 1 ] );
			} );
		} );
		if ( listId ) {
			$bar.find( '[data-fila="' + listId + '"]' ).trigger( 'click' );
		}
	} );
}

/** Filas que esta conta vê agora: [ { id, label, title } ] (para a paleta de comandos) */
ronda.lists.available = function () {
	return LISTS.filter( function ( def ) {
		return ( !def.right || ronda.can( def.right ) ) && ( !def.show || def.show() );
	} ).map( function ( def ) {
		return { id: def.id, label: def.label, title: def.title };
	} );
};

ronda.lists.open = function ( listId ) {
	if ( !$( '#ronda-toolbar .ronda-btn-listar' ).hasClass( 'ronda-btn-on' ) ) {
		open( ronda.ctx, listId );
	} else if ( listId ) {
		$( '[data-fila="' + listId + '"]' ).trigger( 'click' );
	}
};

ronda.registerModule( {
	id: 'listar',
	label: ronda.msg( 'patrulha-listar-botao' ),
	title: ronda.msg( 'patrulha-paginas-vigiadas-mudancas-recentes-paginas-novas' ),
	order: 48,
	isAvailable: function ( ctx ) {
		return true;
	},
	open: open
} );

}( window.ronda ) );

/* ================================================================== *
 * Filtro de abusos: descrições, o que a conta pode ver e alertas
 *
 * - ronda.abuse.info(): todos os filtros (list=abusefilters), com descrição,
 *   situação e marcas (privado, protegido, suprimido) e se a conta vê o registro
 *   deles (a API omite o número de ocorrências, "hitsredacted", quando não vê).
 *   Guardado na sessão por uma hora.
 * - ronda.abuse.access(): o que a conta vê, pelos direitos.
 * - ronda.abuse.openPicker(): escolher os filtros da fila e os dos alertas.
 * - Alertas: com filtros em abuseLog.alert, consulta o registro a cada minuto
 *   (só com a aba visível) e avisa das ocorrências novas, com um selo no Filas.
 * ================================================================== */

( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

var CACHE_KEY = 'ronda-filtros',
	CACHE_TTL = 3600e3,
	unread = 0,
	lastTop = 0,
	POLL = 60e3,
	names = {},
	started = false,
	infoPromise = null;

function session() {
	return mw.storage && mw.storage.session ? mw.storage.session : null;
}

/** "12: Descrição" (ou só "filtro 12", sem descrição) */
function label( id, name ) {
	name = name || names[ id ];
	return name ? id + ': ' + name : ronda.msg( 'patrulha-fila-abusos-filtro', id );
}

function flagged( e, k ) {
	return k in e && e[ k ] !== false;
}

/** Todos os filtros não apagados: { list, byId } */
function info() {
	var cached = session() && session().getObject( CACHE_KEY );

	if ( cached && Date.now() - cached.time < CACHE_TTL ) {
		infoPromise = infoPromise || $.Deferred().resolve( cached.data ).promise();
	}
	if ( !infoPromise ) {
		infoPromise = ronda.api.get( { action: 'query', list: 'abusefilters', abflimit: 'max', abfshow: '!deleted',
			abfprop: 'id|description|status|private|protected|suppressed|hits' } ).then( function ( d ) {
			var list = ( ( d.query || {} ).abusefilters || [] ).map( function ( e ) {
				return {
					id: e.id,
					description: e.description || '',
					enabled: flagged( e, 'enabled' ),
					'private': flagged( e, 'private' ),
					'protected': flagged( e, 'protected' ),
					suppressed: flagged( e, 'suppressed' ),
					// Sem acesso ao registro do filtro, a API esconde o número de ocorrências
					visible: !( 'hitsredacted' in e )
				};
			} );

			if ( session() ) {
				session().setObject( CACHE_KEY, { time: Date.now(), data: list } );
			}
			return list;
		}, function () {
			infoPromise = null;
			return [];
		} );
	}
	return infoPromise.then( function ( list ) {
		var byId = {};

		list.forEach( function ( f ) {
			byId[ f.id ] = f;
			names[ f.id ] = f.description;
		} );
		return { list: list, byId: byId };
	} );
}

/** O que a conta vê no registro do filtro, pelos direitos */
function access() {
	return [
		{ id: 'public', label: ronda.msg( 'patrulha-af-publicos' ), ok: ronda.can( 'abusefilter-log' ) },
		{ id: 'private', label: ronda.msg( 'patrulha-af-privados' ), ok: ronda.can( 'abusefilter-log-private' ) || ronda.can( 'abusefilter-view-private' ) },
		{ id: 'protected', label: ronda.msg( 'patrulha-af-protegidos' ), ok: ronda.can( 'abusefilter-access-protected-vars' ) },
		{ id: 'suppressed', label: ronda.msg( 'patrulha-af-suprimidos' ), ok: ronda.can( 'viewsuppressed' ) },
		{ id: 'hidden', label: ronda.msg( 'patrulha-af-ocultos' ), ok: ronda.can( 'abusefilter-hidden-log' ) },
		{ id: 'details', label: ronda.msg( 'patrulha-af-detalhes' ), ok: ronda.can( 'abusefilter-privatedetails' ) }
	];
}

/** Por que a conta não vê o registro deste filtro */
function whyHidden( f ) {
	var a = {};

	access().forEach( function ( x ) {
		a[ x.id ] = x.ok;
	} );
	if ( f.suppressed && !a.suppressed ) {
		return ronda.msg( 'patrulha-af-sem-suprimidos' );
	}
	if ( f[ 'private' ] && !a[ 'private' ] ) {
		return ronda.msg( 'patrulha-af-sem-privados' );
	}
	if ( f[ 'protected' ] && !a[ 'protected' ] ) {
		return ronda.msg( 'patrulha-af-sem-protegidos' );
	}
	return ronda.msg( 'patrulha-af-sem-acesso' );
}

function marks( f ) {
	return [ f[ 'private' ] ? ronda.msg( 'patrulha-af-marca-privado' ) : '', f[ 'protected' ] ? ronda.msg( 'patrulha-af-marca-protegido' ) : '',
		f.suppressed ? ronda.msg( 'patrulha-af-marca-suprimido' ) : '', f.enabled ? '' : ronda.msg( 'patrulha-af-marca-desativado' ) ].filter( Boolean );
}

/**
 * Escolher filtros: coluna "Fila" (abuseLog.filters) e "Alerta" (abuseLog.alert).
 * @param {Object} cur { filters: [], alert: [] }
 * @param {Function} done function ( { filters, alert } )
 */
function openPicker( cur, done ) {
	var $dlg,
		$box = $( '<div class="ronda-af-picker"></div>' ).text( ronda.msg( 'patrulha-carregando' ) ),
		$search = ronda.ui.text( '', ronda.msg( 'patrulha-af-buscar' ) ),
		cbOff = ronda.ui.checkbox( ronda.msg( 'patrulha-af-mostrar-desativados' ), false ),
		$access = $( '<div class="ronda-af-access"></div>' ).append( document.createTextNode( ronda.msg( 'patrulha-af-voce-ve' ) ) );

	access().forEach( function ( x, i ) {
		$access.append( i ? ' · ' : '', $( '<span></span>' ).addClass( x.ok ? 'ronda-ok' : 'ronda-feed-muted' )
			.text( ( x.ok ? '✓ ' : '✗ ' ) + x.label ) );
	} );

	function filter() {
		var q = $search.val().toLowerCase().trim(),
			off = cbOff.isChecked();

		$box.find( 'tr[data-id]' ).each( function () {
			var $tr = $( this );

			$tr.toggle( ( off || $tr.data( 'enabled' ) || $tr.find( 'input:checked' ).length > 0 ) &&
				( !q || $tr.text().toLowerCase().indexOf( q ) !== -1 ) );
		} );
	}

	info().then( function ( data ) {
		var $table = $( '<table class="ronda-af-table"></table>' ).append( $( '<tr></tr>' ).append(
			$( '<th></th>' ).text( ronda.msg( 'patrulha-af-col-fila' ) ),
			$( '<th></th>' ).text( ronda.msg( 'patrulha-af-col-alerta' ) ),
			$( '<th></th>' ).text( '#' ),
			$( '<th></th>' ).text( ronda.msg( 'patrulha-af-col-descricao' ) ) ) );

		data.list.forEach( function ( f ) {
			var m = marks( f ),
				$tr = $( '<tr></tr>' ).attr( 'data-id', f.id ).data( 'enabled', f.enabled )
					.toggleClass( 'ronda-af-off', !f.visible );

			[ 'filters', 'alert' ].forEach( function ( k ) {
				$( '<td></td>' ).append( $( '<input type="checkbox">' ).attr( 'data-k', k )
					.prop( 'checked', ( cur[ k ] || [] ).indexOf( f.id ) !== -1 )
					.prop( 'disabled', !f.visible ) ).appendTo( $tr );
			} );
			$tr.append( $( '<td></td>' ).append( $( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( 'Special:AbuseFilter/' + f.id ) ).text( f.id ) ),
				$( '<td></td>' ).append( document.createTextNode( f.description ),
					m.length ? $( '<span class="ronda-feed-muted"></span>' ).text( ' (' + m.join( ', ' ) + ')' ) : null ) );
			if ( !f.visible ) {
				$tr.attr( 'title', whyHidden( f ) );
			}
			$table.append( $tr );
		} );
		$box.empty().append( data.list.length ? $table : document.createTextNode( ronda.msg( 'patrulha-af-nenhum' ) ) );
		filter();
	} );

	$search.on( 'input', filter );
	cbOff.$input.on( 'change', filter );

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'patrulha-af-escolher-titulo' ),
		width: 620,
		content: [ $access, $( '<p class="ronda-feed-muted"></p>' ).text( ronda.msg( 'patrulha-af-escolher-ajuda' ) ),
			$search, cbOff.$element, $box ],
		buttons: [ { text: ronda.msg( 'patrulha-af-aplicar' ), 'class': 'ui-priority-primary ui-button-blue', click: function () {
			var out = { filters: [], alert: [] };

			$box.find( 'input:checked' ).each( function () {
				out[ $( this ).attr( 'data-k' ) ].push( Number( $( this ).closest( 'tr' ).attr( 'data-id' ) ) );
			} );
			ronda.ui.close( $dlg );
			done( out );
		} }, { text: ronda.msg( 'core-cancelar' ), click: function () {
			ronda.ui.close( $dlg );
		} } ]
	} );
}

/* ---------------- Alertas ---------------- */

function alertFilters() {
	var ids = ( ronda.config.abuseLog || {} ).alert;

	return ( Array.isArray( ids ) ? ids : [] ).map( Number ).filter( function ( n ) {
		return n > 0;
	} );
}

function badge( n ) {
	var $fal = $( '[data-fila="FAL"]' );

	$( '#ronda-toolbar .ronda-btn-listar' ).toggleClass( 'ronda-btn-alert', n > 0 )
		.attr( 'data-alerta', n > 0 ? ronda.msg( 'patrulha-af-alerta-selo', n ) : null );
	// Com as Filas abertas, o "!" também na fila Alertas
	if ( n > 0 && $fal.length && !$fal.find( '.ronda-alert-badge' ).length ) {
		$fal.append( $( '<span class="ronda-alert-badge ronda-alert-badge-after">!</span>' ) );
	}
}

function badgeCount() {
	return unread;
}

/**
 * Ocorrências vistas (a fila Alertas foi aberta): tira o selo do botão Filas e da fila,
 * e grava na conta, para não voltarem com "!" em outro dispositivo.
 */
function clearBadge() {
	unread = 0;
	badge( 0 );
	$( '[data-fila="FAL"] .ronda-alert-badge' ).remove();
	if ( lastTop && lastTop > ( ronda.seen.get( 'af:lido' ) || 0 ) ) {
		ronda.seen.set( { 'af:lido': lastTop } );
	}
}

/**
 * Ocorrências novas desde a última vista (o maior id do registro).
 * Na primeira vez só marca o ponto de partida, para não avisar do passado.
 * @return {Object[]} as novas, da mais recente para a mais antiga
 */
function fresh( entries, seen ) {
	if ( seen === null ) {
		return [];
	}
	return entries.filter( function ( e ) {
		return e.id > seen;
	} );
}

function notifyHits( hits ) {
	var $msg = $( '<div></div>' );

	hits.slice( 0, 3 ).forEach( function ( e ) {
		$msg.append( $( '<div></div>' ).append(
			$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:AbuseLog/' + e.id ) ).text( label( e.filter_id, e.filter ) ),
			document.createTextNode( ' — ' + ( e.user || '?' ) + ronda.msg( 'patrulha-af-alerta-em', e.title || '?' ) ) ) );
	} );
	if ( hits.length > 3 ) {
		$msg.append( $( '<div></div>' ).text( ronda.msg( 'patrulha-af-alerta-mais', hits.length - 3 ) ) );
	}
	$msg.append( $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'patrulha-af-alerta-fila' ) ).on( 'click', function ( ev ) {
		ev.preventDefault();
		ronda.lists.open( 'FAL' );
	} ) );
	mw.notify( $msg, { title: ronda.msg( 'patrulha-af-alerta-titulo' ), type: 'warn', autoHide: false, tag: 'ronda-filtro' } );
}

function poll() {
	var ids = alertFilters();

	if ( !ids.length || document.hidden ) {
		return $.Deferred().resolve( [] ).promise();
	}
	// Na mesma consulta, o que já foi avisado e lido, como está na conta agora (outro dispositivo pode ter visto)
	return ronda.api.get( { action: 'query', list: 'abuselog', aflfilter: ids.join( '|' ), afllimit: 20,
		aflprop: 'ids|filter|user|title|action|result|timestamp|revid', meta: 'userinfo', uiprop: 'options' } ).then( function ( d ) {
		var entries, warned, read, hits, top, changes = {};

		ronda.seen.refresh( d );
		entries = ( ( d && d.query ) || {} ).abuselog || [];
		warned = ronda.seen.get( 'af:avisado' );
		warned = warned === undefined ? null : Number( warned );
		read = ronda.seen.get( 'af:lido' );
		hits = fresh( entries, warned );
		top = entries.length ? entries[ 0 ].id : ( warned || 0 );
		lastTop = Math.max( lastTop, top );

		// Primeira vez: o ponto de partida conta como avisado e lido
		if ( warned === null ) {
			changes[ 'af:avisado' ] = top;
			changes[ 'af:lido' ] = top;
			read = top;
		} else if ( top > warned ) {
			// Grava antes de avisar: outra aba ou dispositivo não repete o alerta
			changes[ 'af:avisado' ] = top;
		}
		ronda.seen.set( changes );

		unread = entries.filter( function ( e ) {
			return e.id > ( read === undefined ? top : Number( read ) );
		} ).length;
		badge( unread );
		if ( !unread ) {
			$( '[data-fila="FAL"] .ronda-alert-badge' ).remove();
		}
		if ( hits.length ) {
			notifyHits( hits );
		}
		return hits;
	}, function () {
		return [];
	} );
}

function start() {
	if ( started || !alertFilters().length || !ronda.can( 'abusefilter-log' ) ) {
		return;
	}
	started = true;
	info();
	poll();
	setInterval( poll, POLL );
}

ronda.abuse = {
	info: info,
	access: access,
	label: label,
	openPicker: openPicker,
	fresh: fresh,
	poll: poll,
	clearBadge: clearBadge,
	badgeCount: badgeCount,
	alertFilters: alertFilters,
	toggleWatch: toggleWatch
};

/* ---------------- Monitorar este filtro (Especial:Filtro de abusos/N) ---------------- */

/** Número do filtro da página Especial:Filtro de abusos/N, ou null */
function pageFilter( ctx ) {
	var m = ctx.special === 'AbuseFilter' && /\/(\d+)$/.exec( mw.config.get( 'wgPageName' ) || '' );

	return m ? Number( m[ 1 ] ) : null;
}

/** Liga ou desliga o alerta de um filtro (preferência abuseLog.alert), sem recarregar */
function toggleWatch( id ) {
	var cur = alertFilters(),
		on = cur.indexOf( id ) === -1,
		next = on ? cur.concat( [ id ] ) : cur.filter( function ( n ) {
			return n !== id;
		} );

	return ronda.savePrefs( { 'abuseLog.alert': next }, { reload: false } ).then( function () {
		mw.notify( ronda.msg( on ? 'patrulha-af-monitorando' : 'patrulha-af-nao-monitorando', label( id ) ),
			{ title: ronda.msg( 'core-nome' ), type: 'success' } );
		if ( on && !started ) {
			start();
		}
		return on;
	} );
}

function watchLabel( id ) {
	return ronda.msg( alertFilters().indexOf( id ) === -1 ? 'patrulha-af-monitorar' : 'patrulha-af-deixar-de-monitorar' );
}

ronda.registerModule( {
	id: 'monitorar-filtro',
	label: ronda.msg( 'patrulha-af-monitorar' ),
	title: ronda.msg( 'patrulha-af-monitorar-dica' ),
	order: 49,
	isAvailable: function ( ctx ) {
		return !!pageFilter( ctx ) && ronda.can( 'abusefilter-log' );
	},
	open: function ( ctx ) {
		var id = pageFilter( ctx );

		toggleWatch( id ).then( function () {
			$( '#ronda-toolbar .ronda-btn-monitorar-filtro' ).button( 'option', 'label', watchLabel( id ) );
		}, ronda.fail );
	}
} );

// O rótulo certo (monitorar ou deixar de monitorar) depois que a barra aparece
mw.hook( 'ronda.ready' ).add( function () {
	var id = ronda.ctx && pageFilter( ronda.ctx );

	if ( id ) {
		$( '#ronda-toolbar .ronda-btn-monitorar-filtro' ).button( 'option', 'label', watchLabel( id ) );
	}
} );

mw.hook( 'ronda.ready' ).add( start );

}( window.ronda ) );

/* ================================================================== *
 * Reversão rápida e "restaurar esta versão" (como no Twinkle)
 *
 * Links ao lado da edição atual em diffs, histórico, contribuições,
 * mudanças recentes e páginas vigiadas:
 *   reverter       direto, com o resumo padrão
 *   +comentário    pede um comentário, que vai no resumo; "edição de boa-fé"
 *                  (marcado por padrão, lembrado no navegador) usa o resumo de boa-fé
 *   vandalismo     direto e, depois, abre o Avisar com "Vandalismo"
 *                  e a página preenchidos (nível sugerido)
 * Só "vandalismo" usa a reversão rápida da API, e só para quem tem
 * o direito rollback; os demais (e quem não tem o direito) desfazem
 * (undo/undoafter) até a última versão de outra pessoa. Se outra pessoa
 * editou depois, não reverte.
 * "restaurar" aparece nas versões antigas: no diff (versão da esquerda), na
 * página de uma versão antiga e em cada linha do histórico.
 * ================================================================== */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

/* ---------------- Funções puras ---------------- */

/**
 * Plano da reversão rápida a partir das revisões (da mais nova para a mais antiga).
 * @return {Object} { ok, reason, count, good }
 */
function quickPlan( revs, user ) {
	var i = 0;

	if ( !revs.length ) {
		return { ok: false, reason: ronda.msg( 'patrulha-a-pagina-nao-tem-revisoes' ) };
	}
	if ( revs[ 0 ].user !== user ) {
		if ( ronda.revert && ronda.revert.alreadyReverted( revs, user ) ) {
			return { ok: false, reverted: true, reason: ronda.msg( 'patrulha-ja-revertido', revs[ 0 ].user,
				ronda.lists ? ronda.lists.age( revs[ 0 ].timestamp ) : revs[ 0 ].timestamp ) };
		}
		return { ok: false, reason: ronda.msg( 'patrulha-a-ultima-edicao-e-de-nao', revs[ 0 ].user || ronda.msg( 'patrulha-nome-oculto' ), user ) };
	}
	while ( i < revs.length && revs[ i ].user === user ) {
		i++;
	}
	if ( i >= revs.length ) {
		return { ok: false, reason: revs.length >= 50
			? ronda.msg( 'patrulha-ha-mais-de-50-edicoes-seguidas', user )
			: ronda.msg( 'patrulha-todas-as-edicoes-da-pagina-sao', user ) };
	}
	return { ok: true, count: i, good: revs[ i ], latest: revs[ 0 ] };
}

/**
 * Plano com o escopo do que está na tela (todos os links rápidos menos "reverter todas", que
 * pega todas as edições seguidas do autor). Num diff (baseId = a versão da
 * esquerda), desfaz o que o diff mostra: volta à versão da esquerda. Nas listas, só a
 * edição da linha. `others`: outras pessoas no intervalo.
 * shownId: a versão que a tela mostra (a da linha, ou a nova do diff). Se já houver edições
 * mais novas, elas também são desfeitas, e `newer` diz quantas, para confirmar antes: quem
 * clicou não as viu.
 */
function scopedPlan( revs, user, baseId, shownId ) {
	var top = quickPlan( revs, user ),
		// Quantas edições há acima da que está na tela (0: a tela está em dia)
		newer = 0,
		i, others;

	// A última edição precisa ser sua (mesmas mensagens do reverter, ex.: "já revertido")
	if ( !top.ok && revs.length && revs[ 0 ].user !== user ) {
		return top;
	}
	if ( !revs.length ) {
		return top;
	}
	if ( shownId ) {
		while ( newer < revs.length && Number( revs[ newer ].revid ) !== Number( shownId ) ) {
			newer++;
		}
		if ( newer >= revs.length ) {
			// A versão da tela não está entre as lidas: numa linha, não há como saber o que desfazer
			if ( !baseId ) {
				return { ok: false, reason: ronda.msg( 'patrulha-pagina-mudou-muito' ) };
			}
			newer = 0;
		}
	}
	if ( !baseId && newer ) {
		if ( newer + 1 >= revs.length ) {
			return { ok: false, reason: ronda.msg( 'patrulha-desfazer-criacao' ) };
		}
		baseId = revs[ newer + 1 ].revid;
	}
	if ( !baseId ) {
		if ( revs.length < 2 ) {
			return { ok: false, reason: ronda.msg( 'patrulha-desfazer-criacao' ) };
		}
		return { ok: true, count: 1, good: revs[ 1 ], latest: revs[ 0 ], others: [], newer: 0 };
	}
	for ( i = 0; i < revs.length && Number( revs[ i ].revid ) !== Number( baseId ); i++ ) {
		// procura a versão da esquerda
	}
	if ( i >= revs.length ) {
		return { ok: false, reason: ronda.msg( 'patrulha-desfazer-diff-longo', revs.length ) };
	}
	if ( i === 0 ) {
		return { ok: false, reason: ronda.msg( 'patrulha-desfazer-nada' ) };
	}
	others = [];
	revs.slice( 0, i ).forEach( function ( r ) {
		var name = r.user || ronda.msg( 'patrulha-nome-oculto' );

		if ( r.user !== user && others.indexOf( name ) === -1 ) {
			others.push( name );
		}
	} );
	return { ok: true, count: i, good: revs[ i ], latest: revs[ 0 ], others: others, newer: newer };
}

function fillSummary( tpl, restoredUser, user, revid, reason ) {
	return ronda.revertSummary( tpl, { restored: restoredUser, target: user, revid: revid, reason: reason } );
}

/**
 * Domínio de um título. wgNamespaceIds traz também os nomes no gênero ("Usuária", como a
 * API devolve os títulos) e os atalhos ("WP"); wgFormattedNamespaces, só o nome neutro.
 */
function nsOf( title ) {
	var names = mw.config.get( 'wgFormattedNamespaces' ) || {},
		ids = mw.config.get( 'wgNamespaceIds' ) || {},
		prefix = title.indexOf( ':' ) > 0 ? title.slice( 0, title.indexOf( ':' ) ).trim() : '',
		key = prefix.toLowerCase().replace( /\s+/g, '_' ),
		found = 0;

	if ( key && Object.prototype.hasOwnProperty.call( ids, key ) ) {
		return ids[ key ];
	}

	Object.keys( names ).forEach( function ( n ) {
		if ( prefix && names[ n ] === prefix ) {
			found = Number( n );
		}
	} );
	return found;
}

ronda.quick = { plan: quickPlan, scopedPlan: scopedPlan, summary: fillSummary, nsOf: nsOf, links: revertLinks, revert: revertNow, prefetch: prefetch, experienced: experiencedCheck, revertMany: openRevertMany };

/* ---------------- Ações ---------------- */

function cfg() {
	return ronda.config.revert;
}

/**
 * Título da página de uma revisão. Nas contribuições, o link do título pode não trazer
 * o título exato; o número da revisão (data-mw-revid da linha) sempre traz.
 */
function titleOfRevision( revid, fallback ) {
	if ( !revid ) {
		return $.Deferred().resolve( fallback ).promise();
	}
	return ronda.api.get( { action: 'query', revids: revid, prop: 'info' } ).then( function ( data ) {
		var p = ( data.query && data.query.pages || [] )[ 0 ];

		return p && p.title && !p.missing ? p.title : fallback;
	}, function () {
		return fallback;
	} );
}

/**
 * Título (pela revisão, nas contribuições) e as revisões: { title, data }. Sem base, as
 * últimas 50; com base (a versão da esquerda do diff), todas até ela.
 */
function fetchRevisions( title, revid, base ) {
	return titleOfRevision( revid, title ).then( function ( t ) {
		if ( base ) {
			return ronda.revisionsDownTo( t, base, 'ids|user|timestamp|tags|size' ).then( function ( data ) {
				return { title: t, data: data };
			} );
		}
		return ronda.api.get( {
			action: 'query',
			titles: t,
			prop: 'revisions',
			rvprop: 'ids|user|timestamp|tags|size',
			rvlimit: 50
		} ).then( function ( data ) {
			return { title: t, data: data };
		} );
	} );
}

/*
 * Pré-carregamento da reversão rápida: as revisões, a checagem de conta experiente e a
 * chave de rollback, em paralelo. Vale por PREFETCH_TTL; no clique, o que já veio é
 * reaproveitado. O rollback usa as revisões pré-carregadas mesmo que tenham alguns
 * segundos (o servidor confere se a última edição ainda é do autor); o desfazer
 * (undo/undoafter) só as usa se forem bem recentes, senão consulta de novo.
 */
var PREFETCH_TTL = 60000,
	UNDO_FRESH = 5000,
	prefetched = {};

function prefetch( title, user, revid ) {
	var key = title + '\n' + user + '\n' + ( revid || '' ),
		cur = prefetched[ key ];

	if ( cur && Date.now() - cur.at < PREFETCH_TTL ) {
		return cur;
	}
	cur = prefetched[ key ] = {
		key: key,
		at: Date.now(),
		revisions: fetchRevisions( title, revid ),
		experienced: experiencedCheck( user )
	};
	cur.revisions.then( null, function () {
		if ( prefetched[ key ] === cur ) {
			delete prefetched[ key ];
		}
	} );
	if ( ronda.can( 'rollback' ) && ronda.api.getToken ) {
		ronda.api.getToken( 'rollback' );
	}
	return cur;
}

/**
 * scope: null = todas as edições seguidas do autor (reverter, vandalismo, Reverter várias);
 * { base, shown } = o escopo da tela (scopedPlan): base = a versão da esquerda do diff ou null;
 * shown = a versão que a tela mostra.
 */
function revertNow( title, user, mode, reason, revid, pre, scope ) {
	// "all" = "reverter todas" (links rápidos); "vandal" = Reverter várias com o tipo Vandalismo
	var useRollback = ( mode === 'all' || mode === 'vandal' ) && ronda.can( 'rollback' ),
		usePre = !!pre && ( useRollback || Date.now() - pre.at < UNDO_FRESH );

	if ( pre ) {
		delete prefetched[ pre.key ];
	}
	return ( usePre ? pre.revisions : fetchRevisions( title, revid, scope && scope.base ) ).then( function ( got ) {
		var base = scope && scope.base,
			loaded = ( ( got.data.query.pages[ 0 ] || {} ).revisions || [] );

		// As pré-carregadas são só as últimas 50: num diff mais longo, busca até a versão da esquerda
		if ( usePre && base && !loaded.some( function ( r ) {
			return Number( r.revid ) === Number( base );
		} ) ) {
			return fetchRevisions( got.title, revid, base );
		}
		return got;
	} ).then( function ( got ) {
		var data = got.data,
			page, revs, plan, tpl, summary;

		title = got.title;
		page = data.query.pages[ 0 ] || {};
		revs = page.revisions || [];
		plan = page.missing ? { ok: false, reason: ronda.msg( 'patrulha-pagina-nao-encontrada', title ) }
			: scope ? scopedPlan( revs, user, scope.base, scope.shown ) : quickPlan( revs, user );
		tpl = mode === 'agf' ? cfg().agfSummary : mode === 'vandal' ? cfg().vandalSummary
			: mode === 'all' ? cfg().allSummary || cfg().vandalSummary
			: mode === 'self' || mode === 'selfComment' ? cfg().selfSummary || cfg().summary : cfg().summary;

		if ( !plan.ok ) {
			return $.Deferred().reject( 'ronda-quick', plan.reason ).promise();
		}
		// Desfazer o diff inteiro quando há edições de outras pessoas no meio: confirma antes
		// ou edições feitas depois do que está na tela
		if ( ( plan.others && plan.others.length ) || plan.newer ) {
			return ronda.ui.confirm( plan.others.length
				? ronda.msg( 'patrulha-desfazer-outros', plan.count, plan.others.join( ', ' ) )
				: ronda.msg( 'patrulha-desfazer-mais-novas', user, plan.newer, plan.count ),
				ronda.msg( 'patrulha-desfazer-mesmo-assim' ) ).then( function () {
				plan.others = [];
				return execute();
			}, function () {
				return $.Deferred().reject( 'ronda-quick', ronda.msg( 'patrulha-desfazer-cancelado' ) ).promise();
			} );
		}
		return execute();

		function execute() {
		// O comentário vai no $4 do modelo; um modelo sem $4 recebe o comentário entre parênteses
		summary = ronda.revertSummary( tpl, { restored: plan.good.user, target: user, revid: plan.good.revid, count: plan.count,
			reason: reason, comment: reason && String( tpl ).indexOf( '$4' ) === -1 ? reason : null } );

		plan.title = title;
		// As edições revertidas: do topo até a última versão de outra pessoa
		plan.revids = revs.slice( 0, plan.count ).map( function ( r ) {
			return r.revid;
		} );

		return ( useRollback ? ronda.api.postWithToken( 'rollback', ronda.params( {
			action: 'rollback',
			title: title,
			user: user,
			summary: summary,
			watchlist: ronda.config.watchlist,
			watchlistexpiry: ronda.watchExpiry( 'revert' )
		} ) ) : ronda.post( {
			action: 'edit',
			title: title,
			undo: plan.latest.revid,
			undoafter: plan.good.revid,
			summary: summary,
			nocreate: true,
			watchlist: ronda.config.watchlist,
			watchlistexpiry: ronda.watchExpiry( 'revert' )
		} ) ).then( function ( res ) {
			// A versão gravada pela reversão (0 ou ausente na simulação), para ligar ao diff
			plan.newrevid = ( res && res.edit && res.edit.newrevid ) || ( res && res.rollback && res.rollback.revid ) || null;
			// Reverter é revisar: as edições desfeitas ficam marcadas como patrulhadas.
			// A reversão rápida de quem tem autopatrol já as marca no servidor.
			if ( useRollback && ronda.can( 'autopatrol' ) ) {
				plan.patrolled = plan.revids.length;
				return plan;
			}
			return ronda.patrolRevisions( plan.revids ).then( function ( n ) {
				plan.patrolled = n;
				return plan;
			} );
		}, function ( code, info ) {
			// Revisões pré-carregadas e a página mudou: refaz com as atuais (dá a mensagem
			// certa, como "já revertido por X", ou reverte o que for do autor agora)
			if ( usePre && code === 'alreadyrolled' ) {
				return revertNow( title, user, mode, reason, revid );
			}
			return $.Deferred().reject( code, info ).promise();
		} );
		}
	} );
}

function ask( title, label, placeholder, required, done ) {
	var $reason = ronda.ui.text( '', placeholder ),
		$dlg;

	function ok() {
		var v = $reason.val().trim();

		if ( ronda.ui.require( $reason, !required || !!v ) ) {
			ronda.ui.close( $dlg );
			done( v );
		}
	}

	$reason.on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' ) {
			ok();
		}
	} );
	$dlg = ronda.ui.dialog( {
		title: title,
		width: 480,
		content: ronda.ui.row( label, $reason ),
		buttons: [ { text: ronda.msg( 'patrulha-ok' ), 'class': 'ui-priority-primary ui-button-blue', click: ok },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
	$reason.trigger( 'focus' );
}

/**
 * "+comentário": o comentário (obrigatório) vai no resumo. "Edição de boa-fé" troca o
 * resumo padrão pelo de boa-fé; a escolha fica lembrada neste navegador.
 */
function askComment( user, done ) {
	var KEY = 'ronda-comentario-bf',
		$comment = ronda.ui.text( '', ronda.msg( 'patrulha-comentario-dica' ) ),
		cbAgf = ronda.ui.checkbox( ronda.msg( 'patrulha-comentario-bf' ), mw.storage.get( KEY ) !== '0' ),
		$dlg;

	function ok() {
		var v = $comment.val().trim();

		if ( ronda.ui.require( $comment, !!v ) ) {
			mw.storage.set( KEY, cbAgf.isChecked() ? '1' : '0' );
			ronda.ui.close( $dlg );
			done( v, cbAgf.isChecked() );
		}
	}

	$comment.on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' ) {
			ok();
		}
	} );
	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'patrulha-comentario-titulo', user ),
		width: 480,
		content: [ ronda.ui.row( ronda.msg( 'patrulha-comentario' ), $comment ), cbAgf.$element ],
		buttons: [ { text: ronda.msg( 'patrulha-reverter-botao' ), 'class': 'ui-priority-primary ui-button-blue', click: ok },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
	$comment.trigger( 'focus' );
}

/** "Reverte as 3 edições seguidas de X (−753 bytes) e abre o aviso" */
function allHint( revs, plan, user ) {
	var diff = revs[ plan.count ] && revs[ 0 ].size !== undefined && revs[ plan.count ].size !== undefined
			? revs[ 0 ].size - revs[ plan.count ].size : null,
		bytes = diff === null ? '' : ( diff > 0 ? '−' : diff < 0 ? '+' : '±' ) + Math.abs( diff );

	return ronda.msg( cfg().vandalWarn ? 'patrulha-reverter-todas-dica-n' : 'patrulha-reverter-todas-dica-n-sem-aviso',
		plan.count, user, bytes ? ronda.msg( 'patrulha-reverter-todas-bytes', bytes ) : '' );
}

/** Com as revisões pré-carregadas, "reverter todas" mostra o alcance: rótulo e dica */
function annotate( $box, pre, user ) {
	pre.revisions.then( function ( got ) {
		var page = got.data.query.pages[ 0 ] || {},
			revs = page.revisions || [],
			plan = quickPlan( revs, user ),
			$all = $box.find( '.ronda-quick-vandal' );

		if ( plan.ok && $all.length ) {
			$all.text( ronda.msg( 'patrulha-reverter-todas-n', plan.count ) ).attr( 'title', allHint( revs, plan, user ) );
		}
	} );
}

/** Desfeita uma edição sua: notificação com "Refazer" por alguns segundos */
function notifyRedo( $box, title, plan ) {
	var $redo = $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'patrulha-refazer' ) ),
		$msg = $( '<span></span>' ).append( document.createTextNode( ronda.msg( 'patrulha-desfeita-s-propria-s-em', plan.count, title ) + ' ' ), $redo );

	$redo.one( 'click', function ( e ) {
		e.preventDefault();
		$redo.replaceWith( document.createTextNode( ronda.msg( 'patrulha-refazendo' ) ) );
		ronda.post( {
			action: 'edit',
			title: title,
			undo: plan.newrevid,
			summary: cfg().redoSummary,
			nocreate: true,
			watchlist: ronda.config.watchlist
		} ).then( function ( res ) {
			var rev = res && res.edit && res.edit.newrevid;

			status( $box, 'ok', ronda.msg( 'patrulha-refeito' ), rev ? mw.util.getUrl( 'Special:Diff/' + rev ) : null );
			mw.notify( ronda.msg( 'patrulha-refeito' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
		}, function ( code, info ) {
			var msg = ( info && typeof info === 'object' && ronda.api.getErrorMessage ) ? ronda.api.getErrorMessage( info ).text() : code;

			mw.notify( ronda.msg( 'patrulha-nao-refeito', msg ), { type: 'error', title: ronda.msg( 'core-nome' ) } );
		} );
	} );
	mw.notify( $msg, { type: 'success', title: ronda.msg( 'core-nome' ), autoHideSeconds: 10 } );
}

function confirmFirst( text, go ) {
	if ( !cfg().confirm ) {
		go();
		return;
	}
	ronda.ui.confirm( text, ronda.msg( 'patrulha-reverter-botao' ) ).then( go, function () {} );
}

function status( $box, type, text, href ) {
	$box.empty().append( ( href ? $( '<a></a>' ).attr( { href: href, title: ronda.msg( 'patrulha-ver-diff-da-reversao' ) } ) : $( '<span></span>' ) )
		.addClass( type ? 'ronda-quick-' + type : '' ).text( text ) );
}

/** Executa a reversão rápida a partir de um conjunto de links */
function quick( $box, title, user, mode, revid, baseId, shownId ) {
	var self = mode === 'self' || mode === 'selfComment',
		// Todos os links desfazem o que está na tela (o diff exibido ou a edição da linha);
		// só "reverter todas" (modo all) pega todas as edições seguidas do autor.
		scope = mode === 'all' ? null : { base: baseId || null, shown: shownId || null },
		// Revisões, conta experiente e chave em paralelo (ou o que já foi pré-carregado)
		pre = self ? null : prefetch( title, user, revid );

	function go( reason ) {
		// Diff trocado sem o aviso do MediaWiki: estes links são do diff anterior. Não age;
		// refaz os links com o diff da tela
		var shown = $box.data( 'rondaDiff' );

		if ( shown && ( ronda.syncDiffContext() || Number( shown.oldId ) !== Number( ronda.ctx.oldId ) ||
			Number( shown.newId ) !== Number( ronda.ctx.newId ) ) ) {
			mw.notify( ronda.msg( 'patrulha-diff-mudou' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			mw.hook( 'ronda.diffChanged' ).fire( ronda.ctx );
			return;
		}
		// Clique ou atalho repetido enquanto a primeira ainda conferia a conta: grava uma vez só
		if ( $box.data( 'rondaEnviado' ) ) {
			return;
		}
		$box.data( 'rondaEnviado', true );
		status( $box, '', self ? ronda.msg( 'patrulha-desfazendo' ) : ronda.msg( 'patrulha-link-revertendo' ) );
		revertNow( title, user, mode, reason, revid, pre, scope ).then( function ( plan ) {
			title = plan.title || title;
			// O texto vira link para o diff da reversão, para conferir ou citar num pedido
			status( $box, 'ok', ronda.msg( self ? 'patrulha-desfeito-edicao-oes' : 'patrulha-revertido-edicao-oes', plan.count ),
				plan.newrevid ? mw.util.getUrl( 'Special:Diff/' + plan.newrevid ) : null );
			if ( self && plan.newrevid ) {
				// Clique por engano: "Refazer" por alguns segundos, sem diálogo antes
				notifyRedo( $box, title, plan );
			} else {
				mw.notify( self ? ronda.msg( 'patrulha-desfeita-s-propria-s-em', plan.count, title )
					: ronda.msg( 'patrulha-revertida-s-edicao-oes-de-em', plan.count, user, title ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
			}

			function warnCtx( extra ) {
				return $.extend( {}, ronda.ctx, {
					type: 'diff',
					ns: nsOf( title ),
					page: title,
					targetUser: user
				}, extra || {} );
			}

			if ( mode === 'all' && cfg().vandalWarn && ronda.getModule( 'avisar' ) ) {
				ronda.getModule( 'avisar' ).open( warnCtx( { preselect: 'vandalismo' } ) );
			} else if ( !self && ronda.getModule( 'avisar' ) ) {
				// Reversão comum: o aviso costuma vir em seguida; "avisar" abre o Avisar já com a página
				$box.append( ' · ', link( ronda.msg( 'patrulha-fila-acao-avisar' ), ronda.msg( 'patrulha-avisar-depois-dica', user ), function () {
					ronda.getModule( 'avisar' ).open( warnCtx() );
				}, 'ronda-quick-avisar' ) );
			}
		}, function ( code, info ) {
			var msg = code === 'ronda-quick' ? info
				: ( info && typeof info === 'object' && ronda.api.getErrorMessage ) ? ronda.api.getErrorMessage( info ).text() : code;

			status( $box, 'error', ronda.msg( 'patrulha-nao-revertido', msg ) );
			mw.notify( ronda.msg( 'patrulha-nao-foi-possivel-reverter', msg ), { type: 'error', title: ronda.msg( 'core-nome' ) } );
		} );
	}

	function start( confirmed ) {
		if ( mode === 'selfComment' ) {
			ask( ronda.msg( 'patrulha-desfazer-propria-titulo', title ), ronda.msg( 'patrulha-comentario' ),
				ronda.msg( 'patrulha-comentario-dica' ), true, go );
		} else if ( self ) {
			go();
		} else if ( mode === 'comment' ) {
			askComment( user, function ( reason, agf ) {
				mode = agf ? 'agf' : 'comment';
				go( reason );
			} );
		} else if ( mode === 'all' && !confirmed && ronda.ui.touchScreen() ) {
			// Sem passar o mouse (celular), o alcance aparece antes, numa confirmação curta
			pre.revisions.then( function ( got ) {
				var page = got.data.query.pages[ 0 ] || {},
					p = quickPlan( page.revisions || [], user );

				if ( !p.ok ) {
					go();
					return;
				}
				ronda.ui.confirm( allHint( page.revisions, p, user ), ronda.msg( 'patrulha-reverter-vandalismo' ) ).then( go, function () {} );
			}, go );
		} else if ( confirmed ) {
			go();
		} else {
			confirmFirst( ronda.msg( 'patrulha-reverter-confirmar', user, title ), go );
		}
	}

	// Edição própria: sem a confirmação de conta experiente
	if ( self ) {
		start( true );
		return;
	}
	// Conta experiente (muitas edições ou com o direito de reverter): confirma antes
	pre.experienced.then( function ( text ) {
		if ( text ) {
			ronda.ui.confirm( text, ronda.msg( 'patrulha-reverter-mesmo-assim' ) ).then( function () {
				start( true );
			}, function () {} );
		} else {
			start( false );
		}
	} );
}

/**
 * Texto de confirmação se o autor for experiente: N edições ou mais (revert.experienced)
 * ou com o direito de reverter. null se não for (ou se a consulta falhar).
 */
function experiencedCheck( user ) {
	var min = Number( cfg().experienced ) || 0;

	if ( !min || !user || mw.util.isIPAddress( user ) ) {
		return $.Deferred().resolve( null ).promise();
	}
	return ronda.api.get( { action: 'query', list: 'users', ususers: user, usprop: 'editcount|rights' } ).then( function ( data ) {
		var u = ( ( data.query || {} ).users || [] )[ 0 ] || {},
			edits = u.editcount || 0,
			rollbacker = ( u.rights || [] ).indexOf( 'rollback' ) !== -1;

		if ( edits < min && !rollbacker ) {
			return null;
		}
		return ronda.msg( rollbacker ? 'patrulha-experiente-reversor' : 'patrulha-experiente-edicoes', user, edits.toLocaleString( 'pt-BR' ) );
	}, function () {
		return null;
	} );
}

/* ---------------- Reverter várias (contribuições) ---------------- */

/** Edições do usuário que ainda são a versão atual, nesta página de contribuições: [ { title, revid } ] */
function currentContribs() {
	var out = [];

	$( '#mw-content-text li.mw-contributions-current' ).each( function () {
		var $li = $( this ),
			$a = $li.find( 'a.mw-contributions-title' ).first(),
			title = $a.attr( 'title' ) || $a.text();

		if ( title && !out.some( function ( x ) {
			return x.title === title;
		} ) ) {
			out.push( { title: title, revid: $li.attr( 'data-mw-revid' ) || null } );
		}
	} );
	return out;
}

/**
 * Reverte, uma a uma, as edições atuais escolhidas (cada página até a última versão de
 * outra pessoa), com progresso. "Vandalismo" usa o resumo de vandalismo (e a reversão
 * rápida, para quem tem o direito); o comentário vai no resumo.
 */
function openRevertMany( ctx, list ) {
	var user = ctx.targetUser,
		items = list || currentContribs(),
		$list = $( '<div class="ronda-many-list"></div>' ),
		$mode = $( '<select></select>' ).append(
			$( '<option value="normal"></option>' ).text( ronda.msg( 'patrulha-varias-modo-normal' ) ),
			$( '<option value="vandal"></option>' ).text( ronda.msg( 'patrulha-varias-modo-vandalismo' ) ) ),
		$comment = ronda.ui.text( '', ronda.msg( 'patrulha-acrescentado-ao-resumo-da-edicao' ) ),
		$warn = $( '<div></div>' ),
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		boxes, $dlg;

	if ( !items.length ) {
		mw.notify( ronda.msg( 'patrulha-varias-nenhuma' ), { title: ronda.msg( 'core-nome' ) } );
		return;
	}
	boxes = items.map( function ( it ) {
		var cb = ronda.ui.checkbox( it.title, true );

		$list.append( cb.$element );
		return { item: it, cb: cb };
	} );
	experiencedCheck( user ).then( function ( text ) {
		if ( text ) {
			$warn.append( ronda.ui.message( 'error', text.replace( /\s*Reverter mesmo assim\?$/, '' ) ) );
		}
	} );

	function run() {
		var chosen = boxes.filter( function ( b ) {
				return b.cb.isChecked();
			} ),
			mode = $mode.val(),
			comment = $comment.val().trim();

		if ( !chosen.length ) {
			mw.notify( ronda.msg( 'admin-escolha-ao-menos-uma-pagina' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}
		ronda.ui.confirm( ronda.msg( 'patrulha-varias-confirmar', chosen.length, user ), ronda.msg( 'patrulha-reverter-botao' ) ).then( function () {
			ronda.ui.runner( $dlg, $progress, $log, function ( code, data ) {
				return code === 'ronda-quick' ? data : null;
			} )( chosen.map( function ( b ) {
				return { label: b.item.title, fn: function () {
					return revertNow( b.item.title, user, mode, comment, b.item.revid ).then( function ( plan ) {
						return ronda.msg( 'patrulha-revertido-edicao-oes', plan.count );
					} );
				} };
			} ), function ( ok, logger, info ) {
				ronda.ui.finishButtons( $dlg, ok );
				ronda.ui.notifyFinish( ok, info, ronda.msg( 'patrulha-varias-feito' ), ronda.msg( 'patrulha-varias-com-falhas' ) );
			} );
		}, function () {} );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'patrulha-varias-titulo', user ),
		width: 560,
		content: $( '<div></div>' ).append( $warn,
			$( '<p></p>' ).text( ronda.msg( 'patrulha-varias-explicacao', items.length ) ),
			$( '<div class="ronda-many-toggle"></div>' ).append(
				$( '<a href="#"></a>' ).text( ronda.msg( 'patrulha-varias-todas' ) ).on( 'click', function ( e ) {
					e.preventDefault();
					boxes.forEach( function ( b ) {
						b.cb.$input.prop( 'checked', true );
					} );
				} ), ' · ',
				$( '<a href="#"></a>' ).text( ronda.msg( 'patrulha-varias-nenhuma-marcada' ) ).on( 'click', function ( e ) {
					e.preventDefault();
					boxes.forEach( function ( b ) {
						b.cb.$input.prop( 'checked', false );
					} );
				} ) ),
			$list,
			ronda.ui.row( ronda.msg( 'patrulha-varias-modo' ), $mode ),
			ronda.ui.row( ronda.msg( 'patrulha-comentario-opcional' ), $comment ),
			$progress, $log ),
		buttons: [ { text: ronda.msg( 'patrulha-reverter-botao' ), 'class': 'ui-priority-primary ui-button-red', click: run },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
}

ronda.registerModule( {
	id: 'proxima',
	// "Próxima (3/10)": posição na fila aberta pelas Filas
	get label() {
		var s = ronda.trail && ronda.trail.current();

		// No último item não há próxima: sem posição (antes, "Próxima (2/1)" nas Preferências)
		return s && s.index < s.items.length - 1 ? ronda.msg( 'patrulha-proxima', s.index + 2, s.items.length ) : ronda.msg( 'patrulha-proxima-sem' );
	},
	// Lido também fora da barra (ex.: Preferências › Barra lista todos os botões), inclusive
	// no último item da fila, quando não há próxima: sem ela, dica vazia
	get title() {
		var s = ronda.trail && ronda.trail.current(),
			next = s && s.items[ s.index + 1 ];

		return next ? ronda.msg( 'patrulha-proxima-dica', s.label, next.title ) : '';
	},
	// No fim dos botões de patrulha, como uma seta "seguir"
	order: 59,
	isAvailable: function () {
		var s = ronda.trail && ronda.trail.current();

		return !!s && s.index < s.items.length - 1;
	},
	open: function () {
		ronda.trail.next();
	}
} );

ronda.registerModule( {
	id: 'reverter-varias',
	label: ronda.msg( 'patrulha-varias-rotulo' ),
	title: ronda.msg( 'patrulha-varias-dica' ),
	order: 12,
	isAvailable: function ( ctx ) {
		return ctx.type === 'contribs' && !!ctx.targetUser && ctx.targetUser !== ronda.me &&
			ronda.can( 'edit' ) && mw.config.get( 'wgCanonicalSpecialPageName' ) === 'Contributions';
	},
	open: openRevertMany
} );

/** Restaura uma versão antiga (pede um motivo opcional) */
function restore( title, revid, $box ) {
	ask( 'Restaurar a versão ' + revid, 'Motivo (opcional)', 'Acrescentado ao resumo', false, function ( reason ) {
		var undone = [],
			// A versão atual quando a página abriu: o que veio depois a pessoa não viu
			known = Number( mw.config.get( 'wgCurRevisionId' ) ) || 0;

		status( $box, '', ronda.msg( 'patrulha-link-restaurando' ) );

		ronda.api.get( {
			action: 'query',
			revids: revid,
			prop: 'revisions',
			rvprop: 'content|user|ids',
			rvslots: 'main'
		} ).then( function ( data ) {
			var page = data.query.pages[ 0 ],
				rev = page.revisions && page.revisions[ 0 ];

			if ( !rev || rev.slots.main.texthidden || rev.slots.main.content === undefined ) {
				return $.Deferred().reject( 'ronda-hidden' ).promise();
			}
			// A página da versão, com o título de agora (se foi movida, o antigo é o redirecionamento)
			title = page.title || title;

			// As edições depois desta versão, que a restauração desfaz (para patrulhar)
			return ronda.revisionsDownTo( title, revid, 'ids|user' ).then( function ( d ) {
				var unseen, names = [];

				undone = ( ( d.query.pages[ 0 ] || {} ).revisions || [] ).filter( function ( r ) {
					return r.revid !== Number( revid );
				} );
				unseen = undone.filter( function ( r ) {
					return known && r.revid > known;
				} );
				undone = undone.map( function ( r ) {
					return r.revid;
				} );
				if ( !unseen.length ) {
					return rev;
				}
				unseen.forEach( function ( r ) {
					var name = r.user || ronda.msg( 'patrulha-nome-oculto' );

					if ( names.indexOf( name ) === -1 ) {
						names.push( name );
					}
				} );
				return ronda.ui.confirm( ronda.msg( 'patrulha-restaurar-nao-vistas', unseen.length, names.join( ', ' ) ),
					ronda.msg( 'patrulha-restaurar-mesmo-assim' ) ).then( function () {
					return rev;
				} );
			} );
		} ).then( function ( rev ) {
			return ronda.api.edit( title, function () {
				return ronda.params( {
					text: rev.slots.main.content,
					// Autor oculto: sem ligação para as contribuições (ficaria [[Special:Contribs/|]])
					summary: ( rev.user ? fillSummary( cfg().restoreSummary, rev.user, '', rev.revid, '' )
						: ronda.msg( 'patrulha-restaurada-versao-autor-oculto', rev.revid ) ) + ( reason ? ' (' + reason + ')' : '' ),
					nocreate: true,
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'revert' )
				} );
			} );
		} ).then( function () {
			return ronda.patrolRevisions( undone );
		} ).then( function () {
			status( $box, 'ok', ronda.msg( 'patrulha-versao-restaurada-log' ) );
			mw.notify( ronda.msg( 'patrulha-versao-restaurada', revid ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
		}, function ( code, info ) {
			var msg = code === 'ronda-cancelled' ? ronda.msg( 'patrulha-desfazer-cancelado' )
				: code === 'ronda-hidden' ? ronda.msg( 'patrulha-o-conteudo-da-versao-esta-oculto' )
				: ( info && typeof info === 'object' && ronda.api.getErrorMessage ) ? ronda.api.getErrorMessage( info ).text() : code;

			status( $box, 'error', ronda.msg( 'patrulha-nao-restaurada', msg ) );
		} );
	} );
}

/* ---------------- Links ---------------- */

function link( text, title, fn, cls ) {
	return $( '<a href="#" role="button"></a>' )
		.addClass( cls || '' )
		.text( text )
		.attr( 'title', title )
		.on( 'click', function ( e ) {
			e.preventDefault();
			fn();
		} );
}

/**
 * [reverter | +comentário | reverter todas]; numa edição sua, [desfazer | +comentário].
 * baseId (só no diff): a versão da esquerda, à qual todos voltam, menos "reverter todas".
 * Sem baseId, desfazem só a edição da linha.
 * shownId: a versão que a tela mostra (padrão: revid); com uma mais nova, pergunta antes.
 */
function revertLinks( title, user, revid, baseId, shownId ) {
	var $box = $( '<span class="ronda-quick"></span>' );

	shownId = shownId || revid;

	if ( !user || !ronda.can( 'edit' ) ) {
		return $();
	}
	// Edição própria: desfazer na hora (sem confirmação de conta experiente nem aviso)
	if ( user === ronda.me ) {
		return $box.append( '[',
			link( ronda.msg( 'patrulha-desfazer-propria' ), ronda.msg( baseId ? 'patrulha-desfazer-propria-diff-dica' : 'patrulha-desfazer-propria-dica' ), function () {
				quick( $box, title, user, 'self', revid, baseId, shownId );
			}, 'ronda-quick-self' ), ' | ',
			link( ronda.msg( 'patrulha-reverter-comentario' ), ronda.msg( 'patrulha-desfazer-propria-comentario-dica' ), function () {
				quick( $box, title, user, 'selfComment', revid, baseId, shownId );
			}, 'ronda-quick-comment' ), ']' );
	}
	// Nas listas, pré-carrega quando o mouse (ou o foco) chega aos links
	$box.one( 'mouseenter focusin', function () {
		annotate( $box, prefetch( title, user, revid ), user );
	} );
	$box.append( '[',
		link( ronda.msg( 'patrulha-fila-acao-reverter' ), ronda.msg( baseId ? 'patrulha-reverter-diff-dica' : 'patrulha-reverter-linha-dica', user ), function () {
			quick( $box, title, user, 'normal', revid, baseId, shownId );
		} ), ' | ',
		link( ronda.msg( 'patrulha-reverter-comentario' ), ronda.msg( baseId ? 'patrulha-reverter-comentario-diff-dica' : 'patrulha-reverter-comentario-dica' ), function () {
			quick( $box, title, user, 'comment', revid, baseId, shownId );
		}, 'ronda-quick-comment' ), ' | ',
		link( ronda.msg( 'patrulha-reverter-vandalismo' ), ronda.msg( 'patrulha-reverter-como-vandalismo-e-abrir-o', user ), function () {
			quick( $box, title, user, 'all', revid );
		}, 'ronda-quick-vandal' ), ']' );
	return $box;
}

function restoreLink( title, revid ) {
	var $box = $( '<span class="ronda-quick"></span>' );

	if ( !revid || !ronda.can( 'edit' ) ) {
		return $();
	}
	return $box.append( '[', link( ronda.msg( 'patrulha-link-restaurar' ), ronda.msg( 'patrulha-restaurar-esta-versao' ), function () {
		restore( title, revid, $box );
	} ), ']' );
}

/** O link aponta para este wiki? (relativo ou com o mesmo endereço) */
function isLocalLink( $a ) {
	var href = $a.attr( 'href' ) || '';

	if ( !/^(https?:)?\/\//.test( href ) ) {
		return true;
	}
	try {
		return new URL( href, location.href ).host === location.host;
	} catch ( e ) {
		return false;
	}
}

function userOf( $row ) {
	var $u = $row.find( '.mw-userlink' ).first();

	return ( $u.find( 'bdi' ).text() || $u.text() || '' ).trim();
}

function decorate( $root ) {
	var ctx = ronda.ctx,
		links = cfg().links || {},
		special = ctx.special,
		cur = mw.config.get( 'wgCurRevisionId' );

	// Diff: links na versão nova (se for a atual) e "restaurar" na antiga
	if ( ctx.type === 'diff' && links.diff ) {
		if ( ctx.newId && ( !cur || Number( ctx.newId ) === Number( cur ) ) && !$( '#mw-diff-ntitle2 .ronda-quick' ).length ) {
			// O diff destes links (todos, inclusive "reverter todas"): se a tela mudar, eles não agem
			$( '#mw-diff-ntitle2' ).append( ' ', revertLinks( ctx.page, ctx.targetUser, null, ctx.oldId, ctx.newId )
				.data( 'rondaDiff', { oldId: ctx.oldId, newId: ctx.newId } ) );
			// No diff da versão atual, a reversão é provável: pré-carrega já
			if ( $( '#mw-diff-ntitle2 .ronda-quick-vandal' ).length ) {
				annotate( $( '#mw-diff-ntitle2 .ronda-quick' ).last(), prefetch( ctx.page, ctx.targetUser ), ctx.targetUser );
			}
		}
		if ( ctx.oldId && !$( '#mw-diff-otitle1 .ronda-quick' ).length ) {
			$( '#mw-diff-otitle1' ).append( ' ', restoreLink( ctx.page, ctx.oldId ) );
		}
	}

	// Versão antiga (?oldid=)
	if ( ctx.isRevision && links.diff && !$( '#mw-revision-info .ronda-quick' ).length ) {
		if ( mw.config.get( 'wgRevisionId' ) && Number( mw.config.get( 'wgRevisionId' ) ) !== Number( cur ) ) {
			$( '#mw-revision-info' ).append( ' ', restoreLink( ctx.page, mw.config.get( 'wgRevisionId' ) ) );
		}
	}

	// Histórico: links na linha da versão atual e "restaurar" nas demais
	if ( ctx.action === 'history' && links.history ) {
		$root.find( '#pagehistory li' ).not( ':has(.ronda-quick)' ).each( function () {
			var $li = $( this ),
				revid = $li.attr( 'data-mw-revid' );

			$li.append( ' ', cur && Number( revid ) === Number( cur )
				? revertLinks( ctx.page, userOf( $li ), null, null, revid )
				: restoreLink( ctx.page, revid ) );
		} );
	}

	// Contribuições: edições que ainda são a versão atual
	if ( special === 'Contributions' && links.contribs ) {
		$root.find( 'li.mw-contributions-current' ).not( ':has(.ronda-quick)' ).each( function () {
			var $li = $( this ),
				$a = $li.find( 'a.mw-contributions-title' ).first(),
				title = $a.attr( 'title' ) || $a.text();

			if ( title && ctx.targetUser ) {
				// A revisão da linha decide a página (o título do link é só o plano B)
				$li.append( ' ', revertLinks( title, ctx.targetUser, $li.attr( 'data-mw-revid' ) ) );
			}
		} );
	}

	// Contribuições de IP (contas temporárias de um IP) e globais: o autor é o de cada linha;
	// nas globais, só as linhas deste wiki (as dos outros têm links para fora)
	if ( ( special === 'IPContributions' || special === 'GlobalContributions' ) && links.contribs ) {
		$root.find( 'li.mw-contributions-current' ).not( ':has(.ronda-quick)' ).each( function () {
			var $li = $( this ),
				$a = $li.find( 'a.mw-contributions-title' ).first(),
				title = $a.attr( 'title' ) || $a.text(),
				user = userOf( $li ) || ( special === 'IPContributions' ? ctx.targetUser : '' );

			if ( title && user && isLocalLink( $a ) ) {
				$li.append( ' ', revertLinks( title, user, $li.attr( 'data-mw-revid' ) ) );
			}
		} );
	}

	// Mudanças recentes e páginas vigiadas: linhas da versão mais recente
	if ( ( special === 'Recentchanges' && links.recentchanges ) || ( special === 'Watchlist' && links.watchlist )
		|| ( special === 'Recentchangeslinked' && links.recentchanges ) ) {
		$root.find( '.mw-changeslist-last' ).filter( '.mw-changeslist-edit, .mw-changeslist-src-mw-edit' )
			.not( ':has(.ronda-quick)' ).each( function () {
				var $row = $( this ),
					title = $row.find( 'a.mw-changeslist-title' ).first().text(),
					user = userOf( $row ),
					// Os links vão dentro do conteúdo da linha. Com os filtros (RCFilters), a linha
					// é display: table e prefixo/conteúdo são células; nas mudanças agrupadas,
					// a linha é uma <table> (tbody > tr > td.mw-changeslist-line-inner, e num
					// grupo o primeiro conteúdo é o do resumo). Um filho solto da linha ou da
					// tabela vira outra linha, embaixo e à esquerda.
					$inner = $row.find( '.mw-changeslist-line-inner' ).first(),
					$target = $inner.length ? $inner
						: $row.is( 'tr' ) ? $row.children( 'td' ).last()
							: $row.is( 'table' ) ? $row.find( 'td' ).last() : $row;

				if ( title && user ) {
					$target.append( ' ', revertLinks( title, user, null, null, $row.attr( 'data-mw-revid' ) ) );
				}
			} );
	}
}

// Diff trocado sem recarregar: os links do cabeçalho tinham a versão da esquerda antiga
mw.hook( 'ronda.diffChanged' ).add( function () {
	$( '#mw-diff-ntitle2 .ronda-quick, #mw-diff-otitle1 .ronda-quick' ).remove();
	decorate( $( document ) );
} );

mw.hook( 'ronda.ready' ).add( function () {
	decorate( $( document ) );
	// As mudanças recentes e as páginas vigiadas recarregam a lista sem recarregar a página
	mw.hook( 'wikipage.content' ).add( function ( $content ) {
		if ( ronda.ctx ) {
			decorate( $content );
		}
	} );
} );

ronda.quick.decorate = decorate;

}( window.ronda ) );

/* ===== Ronda-paginas.js ===== */
/**
 * Ronda — páginas
 *
 * Reúne os módulos que marcam ou alteram páginas (para quem edita):
 * Manutenção, ER, ESR, Consenso, Mover, #R, Esboço, Fusão, Busca, PetScan,
 * Informações, Pedido e Não assinou.
 * Cada módulo continua no seu próprio bloco (escopo isolado).
 */

/**
 * Ronda — módulo Manutenção (múltipla escolha)
 *
 * Inspirado no FastButtonsMultiplasEscolhas:
 * - Lista todas as marcações do catálogo; as já presentes vêm marcadas e
 *   desmarcá-las remove a predefinição.
 * - Detecta marcações soltas e dentro de {{Múltiplos problemas}}.
 * - Agrupa (ou desagrupa) em {{Múltiplos problemas}}.
 * - Campos de parâmetro aparecem no próprio diálogo, sem prompts em sequência.
 * Diferenças:
 * - Os nomes alternativos (redirecionamentos) de cada predefinição são
 *   obtidos da API e guardados em cache, em vez de normalizar hífens.
 * - Só a introdução (antes do primeiro título de seção) é reorganizada;
 *   marcações dentro de seções não são tocadas. "Sem sinopse" fica antes das categorias.
 * - Uma marcação mantida nunca é duplicada nem perde os parâmetros (datas etc.).
 * - A edição usa mw.Api#edit: o texto é recalculado sobre a versão atual,
 *   com detecção de conflito.
 * - No formulário de edição, como no FastButtons, as marcações vão para a caixa
 *   de texto e os avisos são enviados quando o usuário publicar.
 */
/* jshint laxbreak: true */
/* global mw, $ */
/* Arquivo de origem dos módulos registrados a seguir (no gadget, a barra os ordena por ele) */
window.ronda.currentFile = 'Ronda-paginas.js';

( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

var ALIASES_TTL = 7 * 24 * 60 * 60 * 1000,
	HATNOTE = /^(dablink|distinguir|hatnote|(mini|ver )?desambig(?!-)|não confundir|nota:|outrosusos|redirect|rellink)/i;

/* ================================================================== *
 * Motor (funções puras)
 * ================================================================== */

function normName( s ) {
	return s
		.replace( /<!--[\s\S]*?-->/g, '' )
		.trim()
		.replace( /^subst\s*:\s*/i, '' )
		.replace( /^(predefinição|template)\s*:\s*/i, '' )
		.replace( /[_\s]+/g, ' ' )
		.toLowerCase();
}

/** Predefinição que começa em i ("{{"), com chaves aninhadas */
function templateAt( text, i ) {
	var inner, sep,
		depth = 1,
		j = i + 2;

	while ( j < text.length - 1 && depth ) {
		if ( text.substr( j, 2 ) === '{{' ) {
			depth++;
			j += 2;
		} else if ( text.substr( j, 2 ) === '}}' ) {
			depth--;
			j += 2;
		} else {
			j++;
		}
	}

	if ( depth ) {
		return null;
	}

	inner = text.slice( i + 2, j - 2 );
	sep = inner.search( /[|\n]/ );

	return {
		start: i,
		end: j,
		text: text.slice( i, j ),
		name: normName( sep === -1 ? inner : inner.slice( 0, sep ) ),
		body: sep === -1 ? '' : inner.slice( sep + 1 )
	};
}

/** Predefinições de nível superior entre from e to (ignora comentários) */
function scan( text, from, to ) {
	var t, close,
		out = [],
		i = from;

	while ( i < to - 1 ) {
		if ( text.substr( i, 4 ) === '<!--' ) {
			close = text.indexOf( '-->', i + 4 );
			i = close === -1 ? to : close + 3;
		} else if ( text.substr( i, 2 ) === '{{' ) {
			t = templateAt( text, i );
			if ( !t ) {
				break;
			}
			out.push( t );
			i = t.end;
		} else {
			i++;
		}
	}

	return out;
}

/** Fim da introdução: início do primeiro título de seção */
function leadEnd( text ) {
	var m = /(^|\n)=[^\n]*=[ \t]*(?=\n|$)/.exec( text );

	return m ? m.index + m[ 1 ].length : text.length;
}

/** Remove [s, e) e, se a linha ficar vazia, a quebra de linha seguinte */
function removeSpan( text, s, e ) {
	var after = e;

	while ( text.charAt( after ) === ' ' || text.charAt( after ) === '\t' ) {
		after++;
	}
	if ( text.charAt( after ) === '\n' ) {
		e = after + 1;
	} else if ( after >= text.length ) {
		e = after;
	}

	var left = text.slice( 0, s ),
		right = text.slice( e );

	// Não deixa três quebras de linha seguidas no ponto da remoção
	if ( /\n\n$/.test( left ) ) {
		right = right.replace( /^\n+/, '' );
	}

	return left + right;
}

/** Ponto de inserção no topo: depois das notas de topo (desambiguação etc.) */
function insertionPoint( text ) {
	var p, t,
		pos = 0;

	for ( ;; ) {
		p = pos;
		while ( /\s/.test( text.charAt( p ) ) ) {
			p++;
		}
		if ( text.substr( p, 2 ) !== '{{' ) {
			break;
		}
		t = templateAt( text, p );
		if ( !t || !HATNOTE.test( t.name ) ) {
			break;
		}
		pos = t.end;
		if ( text.charAt( pos ) === '\n' ) {
			pos++;
		}
	}

	return pos;
}

function insertBeforeCategories( text, tpl ) {
	var idx = text.search( /\n+\[\[\s*(?:Categoria|Category)\s*:/i );

	if ( idx === -1 ) {
		return text.replace( /\s*$/, '' ) + '\n\n' + tpl + '\n';
	}
	return text.slice( 0, idx ) + '\n\n' + tpl + text.slice( idx );
}

function buildTemplate( item, values ) {
	var s = '{{' + item.action;

	( item.params || [] ).forEach( function ( p ) {
		var v = ( ( values && values[ p.name ] ) || '' ).trim();

		if ( v && !p.external ) {
			s += '|' + p.name + '=' + v;
		}
	} );

	return s + ( item.extra || '' ) + '}}';
}

/**
 * @param {string} text
 * @param {Object} o { aliases: { nome → id | '#mp' }, byId }
 * @return {Object} { lead: [ { id, text } ], spans: [], fim: [], present: { id: true }, grouped: boolean }
 */
function analyze( text, o ) {
	var lead = [],
		spans = [],
		fim = [],
		present = {},
		grouped = false;

	scan( text, 0, leadEnd( text ) ).forEach( function ( t ) {
		var id = o.aliases[ t.name ];

		if ( id === '#mp' ) {
			grouped = true;
			spans.push( t );
			scan( t.body, 0, t.body.length ).forEach( function ( c ) {
				var cid = o.aliases[ c.name ];

				cid = ( cid && cid !== '#mp' ) ? cid : null;
				lead.push( { id: cid, text: c.text } );
				if ( cid ) {
					present[ cid ] = true;
				}
			} );
		} else if ( id && o.byId[ id ].placement !== 'fim' ) {
			spans.push( t );
			lead.push( { id: id, text: t.text } );
			present[ id ] = true;
		}
	} );

	scan( text, 0, text.length ).forEach( function ( t ) {
		var id = o.aliases[ t.name ];

		if ( id && id !== '#mp' && o.byId[ id ].placement === 'fim' ) {
			fim.push( { id: id, start: t.start, end: t.end } );
			present[ id ] = true;
		}
	} );

	return { lead: lead, spans: spans, fim: fim, present: present, grouped: grouped };
}

/**
 * Aplica a seleção ao texto.
 * @param {string} text
 * @param {Object} o { aliases, byId, catalog, mpName, checked: { id: true }, values: { id: { param: valor } }, useMP }
 * @return {Object} { text, added: [ids], removed: [ids] }
 */
function apply( text, o ) {
	var a = analyze( text, o ),
		group = [],
		solo = [],
		added = [],
		removed = [],
		out = text,
		block, at, head, tail, a2;

	function addOnce( list, id ) {
		if ( list.indexOf( id ) === -1 ) {
			list.push( id );
		}
	}

	// Marcações da introdução: mantidas (texto original) ou removidas
	a.lead.forEach( function ( occ ) {
		var item = occ.id ? o.byId[ occ.id ] : null;

		if ( item && !o.checked[ occ.id ] ) {
			addOnce( removed, occ.id );
			return;
		}
		( item && item.groupable === false ? solo : group ).push( occ.text );
	} );

	// Novas marcações do topo, na ordem do catálogo
	o.catalog.forEach( function ( item ) {
		var values, hasValues;

		if ( !o.checked[ item.id ] || a.present[ item.id ] || item.placement === 'fim' ) {
			return;
		}

		values = o.values[ item.id ] || {};
		hasValues = ( item.params || [] ).some( function ( p ) {
			return !p.external && ( values[ p.name ] || '' ).trim();
		} );

		( item.groupable === false || hasValues ? solo : group ).push( buildTemplate( item, values ) );
		added.push( item.id );
	} );

	block = ( group.length >= 2 && o.useMP )
		? '{{' + o.mpName + '|\n' + group.join( '\n' ) + '\n}}\n'
		: group.map( function ( t ) {
			return t + '\n';
		} ).join( '' );
	block += solo.map( function ( t ) {
		return t + '\n';
	} ).join( '' );

	if ( a.spans.length || block ) {
		a.spans.slice().sort( function ( x, y ) {
			return y.start - x.start;
		} ).forEach( function ( s ) {
			out = removeSpan( out, s.start, s.end );
		} );

		at = insertionPoint( out );
		head = out.slice( 0, at );
		tail = out.slice( at ).replace( /^\n+/, '' );
		out = head + ( head && !/\n$/.test( head ) ? '\n' : '' ) + block + tail;
	}

	// Marcações do fim (antes das categorias)
	a2 = analyze( out, o );
	a2.fim.slice().sort( function ( x, y ) {
		return y.start - x.start;
	} ).forEach( function ( occ ) {
		if ( !o.checked[ occ.id ] ) {
			out = removeSpan( out, occ.start, occ.end );
			addOnce( removed, occ.id );
		}
	} );

	o.catalog.forEach( function ( item ) {
		if ( item.placement === 'fim' && o.checked[ item.id ] && !a2.present[ item.id ] ) {
			out = insertBeforeCategories( out, buildTemplate( item, o.values[ item.id ] ) );
			added.push( item.id );
		}
	} );

	return { text: out, added: added, removed: removed };
}

ronda.tags = {
	normName: normName,
	scan: scan,
	analyze: analyze,
	apply: apply,
	buildTemplate: buildTemplate
};

/* ================================================================== *
 * Nomes alternativos via API (com cache)
 * ================================================================== */

/** Consulta com continuação, juntando os redirecionamentos de cada página */
function queryRedirects( titles ) {
	var pages = {},
		normalized = [],
		redirects = [],
		params = {
			action: 'query',
			titles: titles.join( '|' ),
			redirects: true,
			prop: 'redirects',
			rdprop: 'title',
			rdnamespace: 10,
			rdlimit: 'max'
		};

	function step( cont ) {
		return ronda.api.get( $.extend( {}, params, cont ) ).then( function ( data ) {
			var q = data.query || {};

			normalized = normalized.concat( q.normalized || [] );
			redirects = redirects.concat( q.redirects || [] );
			( q.pages || [] ).forEach( function ( p ) {
				var cur = pages[ p.title ] || ( pages[ p.title ] = { redirects: [] } );

				cur.redirects = cur.redirects.concat( p.redirects || [] );
			} );

			return data[ 'continue' ] ? step( data[ 'continue' ] ) : null;
		} );
	}

	return step( {} ).then( function () {
		return { pages: pages, normalized: normalized, redirects: redirects };
	} );
}

function loadAliases( refresh ) {
	var key = 'ronda-tag-aliases-v1',
		cached = !refresh && mw.storage.getObject( key ),
		tplNs = mw.config.get( 'wgFormattedNamespaces' )[ 10 ],
		list = ronda.catalog.maintenance.map( function ( item ) {
			return { id: item.id, title: tplNs + ':' + item.template };
		} ).concat( [ { id: '#mp', title: tplNs + ':' + ronda.catalog.multipleIssues } ] );

	if ( cached && cached.map && Date.now() - cached.t < ALIASES_TTL ) {
		return $.Deferred().resolve( cached.map ).promise();
	}

	return queryRedirects( list.map( function ( x ) {
		return x.title;
	} ) ).then( function ( r ) {
		var map = {},
			resolve = {};

		r.normalized.concat( r.redirects ).forEach( function ( n ) {
			resolve[ n.from ] = n.to;
		} );

		list.forEach( function ( x ) {
			var target = x.title,
				hops = 0,
				names;

			while ( resolve[ target ] && hops++ < 5 ) {
				target = resolve[ target ];
			}

			names = [ x.title, target ].concat( ( ( r.pages[ target ] || {} ).redirects || [] ).map( function ( p ) {
				return p.title;
			} ) );

			names.forEach( function ( n ) {
				var k = normName( n );

				if ( !map[ k ] ) {
					map[ k ] = x.id;
				}
			} );
		} );

		mw.storage.setObject( key, { t: Date.now(), map: map } );
		return map;
	} );
}

/* ================================================================== *
 * Ações posteriores
 * ================================================================== */

/** "a", "a e b", "a, b e c" */
function listText( values ) {
	return ronda.util.listText( values );
}

function warnCreator( ctx, items, welcome ) {
	// O mesmo critério de quem pode ser avisado dos outros módulos (ronda.creatorInfo)
	return ronda.creatorInfo( ctx.page ).then( function ( info ) {
		var seen = {},
			creator = info.creator,
			onlyCreator = info.onlyCreator,
			params;

		if ( !creator ) {
			return;
		}

		items = items.filter( function ( item ) {
			if ( seen[ item.warn ] || ( item.sameEditor && !onlyCreator ) ) {
				return false;
			}
			seen[ item.warn ] = true;
			return true;
		} );
		if ( !items.length ) {
			return;
		}

		// Todos os avisos numa única edição da discussão do criador, cada um com a sua assinatura
		params = {
			action: 'edit',
			title: mw.config.get( 'wgFormattedNamespaces' )[ 3 ] + ':' + creator,
			appendtext: items.map( function ( item ) {
				return '\n\n{{subst:Aviso-' + item.warn + '|' + ctx.page + '}} ~~' + '~~';
			} ).join( '' ),
			summary: 'Aviso: [[' + ctx.page + ']] marcada com '
				+ listText( items.map( function ( item ) {
					return ronda.tpl( item.template );
				} ) ),
			watchlist: ronda.config.watchlist,
			watchlistexpiry: ronda.watchExpiry( 'warn' )
		};
		return ( welcome ? ronda.welcomeUser.prepend( params, creator ) : $.Deferred().resolve( params ).promise() ).then( function ( p ) {
			return ronda.post( p );
		} );
	} );
}

/* Depois de publicar no formulário de edição (ronda.pending) */
ronda.pending.register( 'manutencao', function ( a ) {
	var byId = {};

	ronda.catalog.maintenance.forEach( function ( item ) {
		byId[ item.id ] = item;
	} );
	return followUps( { page: a.page }, { added: a.added }, a.values, byId, a.warn, a.welcome );
} );

function followUps( ctx, result, values, byId, warn, welcome ) {
	var tasks = [],
		warnItems = [];

	result.added.forEach( function ( id ) {
		var item = byId[ id ];

		if ( item.listing ) {
			tasks.push( function () {
				return ronda.post( {
					action: 'edit',
					title: 'Wikipédia:Páginas precisando de manutenção',
					section: 'new',
					sectiontitle: '[[' + ctx.page + ']]',
					text: values[ id ].situacao + ' ~~' + '~~',
					summary: 'Manutenção urgente: [[' + ctx.page + ']]',
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'request' )
				} );
			} );
		}
		if ( warn && item.warn ) {
			warnItems.push( item );
		}
	} );

	if ( warnItems.length ) {
		tasks.push( function () {
			return warnCreator( ctx, warnItems, welcome );
		} );
	}

	return ronda.sequence( tasks, function ( fn ) {
		return fn();
	} ).then( function ( results ) {
		var failed = results.filter( function ( r ) {
			return !r.ok;
		} );

		if ( failed.length ) {
			mw.notify( ronda.msg( 'paginas-marcacoes-salvas-mas-acao-oes-posterior', failed.length ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
		}
	} );
}

function summarize( r, o ) {
	var parts = [];

	function names( ids ) {
		return ids.map( function ( id ) {
			return ronda.tpl( o.byId[ id ].template );
		} ).join( ', ' );
	}

	if ( r.added.length ) {
		parts.push( names( r.added ) );
	}
	if ( r.removed.length ) {
		parts.push( 'retirada(s): ' + names( r.removed ) );
	}
	if ( !parts.length ) {
		parts.push( ( o.useMP ? 'agrupadas em ' : 'desagrupadas de ' ) + ronda.tpl( o.mpName ) );
	}

	return 'Marcação: ' + parts.join( '; ' );
}

/**
 * Marcações sugeridas pelo próprio texto (e por dados da API), para o painel
 * "Sugeridas" do diálogo. Só sugere o que existe no catálogo e ainda não está
 * na página; nas famílias (fontes), sugere uma só.
 * @param {string} text Wikitexto
 * @param {Object} info { ns, categories: número de categorias visíveis ou null,
 *   living: biografia de pessoa viva, disambig: ligações para desambiguações,
 *   present: { id: true } }
 * @return {Array} [ { id, reason } ]
 */
function suggestTags( text, info ) {
	var out = [],
		q = ronda.quality,
		present = info.present || {},
		has = {},
		t, refs, refsUnicas, temSecaoFontes, links, semSecoes, lead;

	( ronda.catalog.maintenance || [] ).forEach( function ( m ) {
		has[ m.id ] = true;
	} );

	function add( id, reason ) {
		if ( has[ id ] && !present[ id ] && !out.some( function ( o ) {
			return o.id === id;
		} ) ) {
			out.push( { id: id, reason: reason } );
		}
	}

	if ( info.ns !== 0 || !q || /^\s*#(redirect|redirecionamento)/i.test( text ) ) {
		return out;
	}

	t = text.replace( /<!--[\s\S]*?-->/g, '' );
	refs = t.match( /<ref(?:\s[^>]*[^\/])?>|\{\{\s*(?:sfn|sfnp|harvnb|efn)\s*\|/gi ) || [];
	refsUnicas = ( t.match( /<ref(?:\s[^>]*[^\/])?>[\s\S]*?<\/ref>/gi ) || [] ).length;
	temSecaoFontes = /^==\s*(Referências|Bibliografia|Fontes|Notas e referências)\s*==\s*\n+\s*(\*|\{\{\s*(citar|cite|cita))/im.test( t );
	links = q.ligacoes( t );
	semSecoes = !/^==[^=]/m.test( t );
	lead = t.slice( 0, t.search( /^==/m ) === -1 ? t.length : t.search( /^==/m ) )
		.replace( /\{\{[\s\S]*?\}\}/g, '' ).replace( /\[\[(Ficheiro|File|Imagem|Image|Arquivo):[^\n]*\]\]/gi, '' ).trim();

	// Fontes: uma sugestão só, da mais grave para a mais leve
	if ( !present[ 's-fontes' ] && !present[ 's-fontes-bpv' ] && !present[ 's-notas' ] && !present[ 's-notas-bpv' ] &&
		!present[ 'm-notas' ] && !present[ 'm-fontes-bpv' ] && !present[ '1f' ] ) {
		if ( !refs.length && !temSecaoFontes ) {
			add( info.living ? 's-fontes-bpv' : 's-fontes', ronda.msg( 'paginas-sug-sem-fontes' ) );
		} else if ( !refs.length ) {
			add( info.living ? 's-notas-bpv' : 's-notas', ronda.msg( 'paginas-sug-sem-notas' ) );
		} else {
			t = q.texto( text );
			if ( t.semRef.length ) {
				add( info.living ? 'm-fontes-bpv' : 'm-notas', ronda.msg( 'paginas-sug-mais-notas', t.semRef.slice( 0, 3 ).join( '; ' ) + ( t.semRef.length > 3 ? '…' : '' ) ) );
			} else if ( refsUnicas === 1 && text.length >= 3000 ) {
				add( '1f', ronda.msg( 'paginas-sug-uma-fonte' ) );
			}
		}
	}
	if ( /<ref(?:\s[^>]*)?>\s*\[?\s*https?:\/\/[^\s<\]]+\s*\]?\s*<\/ref>/i.test( text ) ) {
		add( 'f-referencias', ronda.msg( 'paginas-sug-formatar-referencias' ) );
	}
	if ( info.categories === 0 ) {
		add( 's-cat', ronda.msg( 'paginas-sug-sem-categorias' ) );
	}
	if ( text.length >= 1500 && links < 3 ) {
		add( 'wkf', ronda.msg( 'paginas-sug-poucas-ligacoes', links ) );
	} else if ( text.length >= 6000 && semSecoes ) {
		add( 'wkf', ronda.msg( 'paginas-sug-sem-secoes' ) );
	}
	if ( !semSecoes && lead.length < 20 ) {
		add( 'intro', ronda.msg( 'paginas-sug-sem-introducao' ) );
	}
	if ( info.disambig > 0 ) {
		add( 'lig-ambiguas', ronda.msg( 'paginas-sug-desambiguacoes', info.disambig ) );
	}
	return out;
}

ronda.tags.suggest = suggestTags;

/* ================================================================== *
 * Interface
 * ================================================================== */

function showForm( ctx, text, aliases, info ) {
	var byId = {},
		base, a, groupablePresent, items = [],
		$filter = ronda.ui.text( '', ronda.msg( 'paginas-filtrar-marcacoes' ) ).addClass( 'ronda-filtro' ),
		$presentBox = $( '<fieldset class="ui-widget-content ui-corner-all"></fieldset>' )
			.append( $( '<legend></legend>' ).text( ronda.msg( 'paginas-presentes-na-pagina-desmarque-para-remover' ) ) ),
		$addBox = $( '<div class="ronda-tag-groups"></div>' ),
		addGroups = {},
		suggested = {},
		recent = {},
		cbMP, cbWarn, welcomeOpt, $dlg;

	ronda.catalog.maintenance.forEach( function ( item ) {
		byId[ item.id ] = item;
	} );

	/** Um fieldset por grupo do catálogo, na ordem em que aparecem */
	function addGroup( name ) {
		name = name || ronda.msg( 'paginas-outras' );
		if ( !addGroups[ name ] ) {
			addGroups[ name ] = $( '<fieldset class="ui-widget-content ui-corner-all"></fieldset>' )
				.append( $( '<legend></legend>' ).text( name ) )
				.appendTo( $addBox );
		}
		return addGroups[ name ];
	}

	base = {
		aliases: aliases,
		byId: byId,
		catalog: ronda.catalog.maintenance,
		mpName: ronda.catalog.multipleIssues
	};
	a = analyze( text, base );

	// Sugeridas e usadas recentemente: painéis no topo, como os Favoritos do Avisar
	suggestTags( text, $.extend( { ns: ctx.ns, present: a.present }, info || {} ) ).forEach( function ( sg ) {
		suggested[ sg.id ] = sg.reason;
	} );
	ronda.recentTags.list().forEach( function ( id, i ) {
		if ( byId[ id ] && !a.present[ id ] && !suggested[ id ] ) {
			recent[ id ] = i + 1;
		}
	} );
	if ( !$.isEmptyObject( suggested ) ) {
		addGroups[ ':sugeridas' ] = $( '<fieldset class="ui-widget-content ui-corner-all ronda-tag-sug"></fieldset>' )
			.append( $( '<legend></legend>' ).text( ronda.msg( 'paginas-sugeridas' ) ) )
			.appendTo( $addBox );
	}
	if ( !$.isEmptyObject( recent ) ) {
		addGroups[ ':recentes' ] = $( '<fieldset class="ui-widget-content ui-corner-all ronda-tag-recent"></fieldset>' )
			.append( $( '<legend></legend>' ).text( ronda.msg( 'paginas-usadas-recentemente' ) ) )
			.appendTo( $addBox );
	}

	// Respeita o estado atual quando já há duas ou mais marcações agrupáveis
	groupablePresent = a.lead.filter( function ( occ ) {
		return !occ.id || byId[ occ.id ].groupable !== false;
	} ).length;
	cbMP = ronda.ui.checkbox(
		'Agrupar em {{' + ronda.catalog.multipleIssues + '}} quando houver duas ou mais',
		groupablePresent >= 2 ? a.grouped : true
	);
	cbWarn = ronda.ui.checkbox( ronda.msg( 'paginas-avisar-o-criador-da-pagina-quando' ), true );
	// Boas-vindas junto do aviso, se o criador ainda não tiver discussão (aparece só nesse caso)
	welcomeOpt = ronda.welcomeUser.option( ronda.eligibleCreator( ctx.page ) );
	cbWarn.$input.on( 'change', function () {
		welcomeOpt.$element.find( 'input' ).prop( 'disabled', !cbWarn.isChecked() );
	} );

	ronda.catalog.maintenance.forEach( function ( item ) {
		var isPresent = !!a.present[ item.id ],
			cb = ronda.ui.checkbox( item.label, isPresent ),
			$params = $( '<div class="ronda-tag-params"></div>' ).hide(),
			inputs = ( item.params || [] ).map( function ( p ) {
				var $input = ronda.ui.text( '', p.label + ( p.required ? '' : ' (opcional)' ) );

				$params.append( $input );
				return { def: p, $input: $input };
			} );

		cb.$element
			.addClass( 'ronda-tag' + ( isPresent ? ' ronda-tag-present' : '' ) )
			.attr( 'title', item.title )
			.data( { search: ( item.label + ' ' + item.template ).toLowerCase(), id: item.id } )
			.append( $params );

		if ( inputs.length && !isPresent ) {
			cb.$input.on( 'change', function () {
				$params.toggle( cb.isChecked() );
				cb.$element.toggleClass( 'ronda-tag-open', cb.isChecked() );
			} );
		}

		if ( !isPresent && suggested[ item.id ] ) {
			cb.$element.children( 'label' ).after( $( '<span class="ronda-sug-reason"></span>' ).text( suggested[ item.id ] ) );
		}
		( isPresent ? $presentBox
			: suggested[ item.id ] ? addGroups[ ':sugeridas' ]
				: recent[ item.id ] ? addGroups[ ':recentes' ]
					: addGroup( item.group ) ).append( cb.$element );
		items.push( { item: item, cb: cb, inputs: inputs, present: isPresent } );
	} );

	if ( addGroups[ ':recentes' ] ) {
		addGroups[ ':recentes' ].children( '.ronda-tag' ).sort( function ( x, y ) {
			return recent[ $( x ).data( 'id' ) ] - recent[ $( y ).data( 'id' ) ];
		} ).appendTo( addGroups[ ':recentes' ] );
	}

	if ( $presentBox.children( '.ronda-tag' ).length === 0 ) {
		$presentBox.append( $( '<p></p>' ).text( ronda.msg( 'paginas-nenhuma-marcacao-do-catalogo-encontrada-na' ) ) );
	}

	$filter.on( 'input', function () {
		var term = $filter.val().trim().toLowerCase();

		$.each( addGroups, function ( name, $fs ) {
			var shown = 0;

			$fs.children( '.ronda-tag' ).each( function () {
				var match = !term || $( this ).data( 'search' ).indexOf( term ) !== -1;

				$( this ).toggle( match );
				shown += match ? 1 : 0;
			} );
			$fs.toggle( shown > 0 );
		} );
	} );

	/** Opções escolhidas no diálogo; null se falta um campo obrigatório */
	function gather() {
		var checked = {},
			values = {},
			ok = true;

		items.forEach( function ( it ) {
			var id = it.item.id;

			if ( !it.cb.isChecked() ) {
				return;
			}
			checked[ id ] = true;

			if ( !it.present ) {
				values[ id ] = {};
				it.inputs.forEach( function ( p ) {
					var v = p.$input.val().trim();

					values[ id ][ p.def.name ] = v;
					if ( p.def.required ) {
						ok = ronda.ui.require( p.$input, !!v ) && ok;
					}
				} );
			}
		} );

		return ok ? { opts: $.extend( {}, base, { checked: checked, values: values, useMP: cbMP.isChecked() } ), values: values } : null;
	}

	/** Prévia das marcações na página (opcional, como a dos avisos) */
	function previewTags() {
		var g = gather();

		if ( g ) {
			ronda.ui.previewEdit( ctx.page, apply( text, g.opts ).text );
		}
	}

	function submit() {
		var g = gather(),
			opts, values, preview, result;

		if ( !g ) {
			return;
		}
		opts = g.opts;
		values = g.values;
		preview = apply( text, opts );

		if ( preview.text === text ) {
			mw.notify( ronda.msg( 'paginas-nenhuma-alteracao-em-relacao-ao-estado' ), { title: ronda.msg( 'core-nome' ) } );
			return;
		}

		ronda.ui.setBusy( $dlg, true );

		ronda.editPage( ctx.page, function ( revision ) {
			result = apply( revision.content, opts );

			if ( result.text === revision.content ) {
				return $.Deferred().reject( 'ronda-nochange' ).promise();
			}

			return ronda.params( {
				text: result.text,
				summary: summarize( result, opts ),
				minor: true,
				watchlist: ronda.config.watchlist,
				watchlistexpiry: ronda.watchExpiry( 'tag' )
			} );
		} ).then( function ( res ) {
			ronda.recentTags.push( result.added ).then( null, function () {} );
			// Formulário de edição: avisos e registros só quando o usuário publicar
			if ( res.form ) {
				ronda.ui.onSave( 'manutencao', { page: ctx.page, added: result.added, values: values, warn: cbWarn.isChecked(),
					welcome: cbWarn.isChecked() && welcomeOpt.wanted() } );
				mw.notify( ronda.msg( 'paginas-marcacoes-aplicadas-ao-texto-publique-a' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
				ronda.ui.close( $dlg );
				return $.Deferred().reject( 'ronda-form' ).promise();
			}
			return followUps( ctx, result, values, byId, cbWarn.isChecked(), cbWarn.isChecked() && welcomeOpt.wanted() );
		} ).then( function () {
			mw.notify( ronda.msg( 'paginas-marcacoes-atualizadas' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
			ronda.ui.close( $dlg );
			location.reload();
		}, function ( code, data ) {
			if ( code === 'ronda-form' ) {
				return;
			}
			ronda.ui.setBusy( $dlg, false );
			if ( code === 'ronda-nochange' ) {
				mw.notify( ronda.msg( 'paginas-a-versao-atual-da-pagina-ja' ), { title: ronda.msg( 'core-nome' ) } );
			} else {
				ronda.fail( code, data );
			}
		} );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'paginas-manutencao-titulo', ctx.page ),
		width: 680,
		content: $( '<div></div>' ).append(
			$presentBox,
			ronda.ui.row( ronda.msg( 'patrulha-filtrar' ), $filter ),
			$addBox,
			cbMP.$element,
			cbWarn.$element,
			welcomeOpt.$element
		),
		buttons: [ {
			text: ronda.msg( 'paginas-aplicar' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: submit
		}, {
			text: ronda.msg( 'core-previa-botao' ),
			click: previewTags
		}, {
			text: ronda.msg( 'paginas-atualizar-nomes-alternativos' ),
			click: function () {
				ronda.ui.close( $dlg );
				open( ctx, { refresh: true } );
			}
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );

	$dlg.tooltip( { tooltipClass: 'ronda-tooltip' } );
}

/** Dados para as sugestões: categorias visíveis, biografia de pessoa viva, ligações para desambiguações */
function suggestInfo( ctx ) {
	if ( ctx.ns !== 0 || !ctx.exists ) {
		return $.Deferred().resolve( {} ).promise();
	}
	return $.when(
		ronda.api.get( { action: 'query', titles: ctx.page, prop: 'categories', clprop: 'hidden', cllimit: 'max' } ),
		ronda.api.get( { action: 'query', titles: ctx.page, generator: 'links', gplnamespace: 0, gpllimit: 'max',
			prop: 'pageprops', ppprop: 'disambiguation' } )
	).then( function ( c, l ) {
		var cats = ( ( ( c && c.query ? c : c[ 0 ] ).query.pages || [] )[ 0 ] || {} ).categories || [],
			pages = ( ( l && l.query ? l : l[ 0 ] ).query || {} ).pages || [];

		return {
			categories: cats.filter( function ( x ) {
				return !x.hidden;
			} ).length,
			living: cats.some( function ( x ) {
				return /^Categoria:Pessoas vivas$/.test( x.title );
			} ),
			disambig: pages.filter( function ( p ) {
				return p.pageprops && p.pageprops.disambiguation !== undefined;
			} ).length
		};
	}, function () {
		return $.Deferred().resolve( {} ).promise();
	} );
}

function open( ctx, options ) {
	$.when(
		loadAliases( options && options.refresh ),
		ronda.api.get( {
			action: 'query',
			titles: ctx.page,
			prop: 'revisions',
			rvprop: 'content',
			rvslots: 'main'
		} ),
		suggestInfo( ctx )
	).then( function ( aliases, res, info ) {
		var page = ( res && res.query ? res : res[ 0 ] ).query.pages[ 0 ],
			text = ronda.inEditForm() ? $( '#wpTextbox1' ).val()
				: ( page.revisions && page.revisions[ 0 ].slots.main.content ) || '';

		showForm( ctx, text, aliases, info );
	}, ronda.fail );
}

ronda.registerModule( {
	id: 'manutencao',
	label: ronda.msg( 'paginas-manutencao-botao' ),
	title: ronda.msg( 'paginas-adicionar-ou-remover-predefinicoes-de-manutencao' ),
	order: 10,
	isAvailable: function ( ctx ) {
		return ronda.isTaggable( ctx )
			&& ctx.exists
			&& !ctx.isRedirect
			&& ronda.config.maintenance.namespaces.indexOf( ctx.ns ) !== -1
			&& ronda.can( 'edit' );
	},
	open: open
} );

}( window.ronda ) );

/**
 * Ronda — propostas de eliminação rápida (ER) e semirrápida (ESR)
 *
 * Portado do FastButtons, para quem marca a página (não elimina):
 * - Rápida: regras de ronda.catalog.speedy filtradas pelo domínio da página
 *   (redirecionamentos só veem R1/R2; discussões, D1/D2), num menu, com observação.
 *   Gera {{ER|<regra>|3=<obs>|2=~~~~}} no topo. Com mais de uma regra ("+ Outra
 *   regra", até 10, sem repetir), {{ER-múltipla|<regra>|<regra>|proponente=~~~~|obs=<obs>}};
 *   o aviso ao criador segue a regra mais exigente.
 * - Semirrápida (artigos e ficheiros): assunto com justificativa-padrão
 *   (ronda.catalog.esrSubjects), predefinição própria do assunto quando
 *   houver (ESR-banda, ESR-bio), má tradução (ESR-matrad) e ESR-arquivo.
 * Em ambos:
 * - <noinclude> em predefinições, userboxes e páginas transcluídas.
 * - Bloqueia se já houver marcação de eliminação (mesma expressão do Consenso).
 * - Aviso ao criador com os critérios do FastButtons: não avisa a si mesmo,
 *   página vinda de moção, IP que criou há mais de 24 h; nas regras técnicas
 *   o aviso da ER segue o campo warn da regra (obrigatório, opcional marcado ou
 *   desmarcado, ou nenhum).
 * - Marca a página como patrulhada se houver o link de patrulha.
 * - No formulário de edição (como no FastButtons), a marca vai para a caixa
 *   de texto e o aviso é enviado quando o usuário publicar.
 */
/* jshint laxbreak: true */
/* global mw, $ */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

var SIG = '~~' + '~~',
	HATNOTE = /^(dablink|distinguir|hatnote|(mini|ver )?desambig(?!-)|não confundir|nota:|outrosusos|redirect|rellink)/i,
	FORBIDDEN_NS = [ 8, 828 ];

/* ================================================================== *
 * Funções puras
 * ================================================================== */

/** Escapa só as barras verticais fora de [[…]] e {{…}} */
function paramSafe( text ) {
	return ronda.templateSafe( text );
}

/** Regras de ER que valem para a página */
function rulesFor( page ) {
	return ( ronda.catalog.speedy || [] ).filter( function ( r ) {
		if ( page.isRedirect ) {
			return !!r.redirect;
		}
		if ( r.redirect ) {
			return false;
		}
		if ( r.talk ) {
			return page.ns % 2 === 1;
		}
		return !r.ns || r.ns.indexOf( page.ns ) !== -1;
	} );
}

function buildER( rule, obs ) {
	obs = ( obs || '' ).trim();
	return '{{ER|' + rule + ( obs ? '|3=' + paramSafe( obs ) : '' ) + '|2=' + SIG + '}}';
}

/** {{ER-múltipla}}: regras posicionais; assinatura e observação sempre nomeadas */
function buildMultiple( rules, obs ) {
	obs = ( obs || '' ).trim();
	return '{{' + ronda.speedy.MULTI + '|' + rules.join( '|' ) + '|proponente=' + SIG + ( obs ? '|obs=' + paramSafe( obs ) : '' ) + '}}';
}

/** Resumo da marcação: "pela regra [[WP:A4|A4]]" ou "pelas regras [[WP:G6|G6]] e [[WP:A4|A4]]" */
function speedySummary( rules ) {
	var links = rules.map( function ( r ) {
		return '[[WP:' + r + '|' + r + ']]';
	} );

	return links.length > 1
		? 'Eliminação rápida: proposta pelas regras ' + links.slice( 0, -1 ).join( ', ' ) + ' e ' + links[ links.length - 1 ]
		: 'Eliminação rápida: proposta pela regra ' + links[ 0 ];
}

/**
 * @param {Object} o { ns, subject: { label, template } | null, text, matrad: boolean, language }
 */
function buildESR( o ) {
	var just = paramSafe( ( o.text || '' ).trim() );

	if ( o.ns === 6 ) {
		return '{{subst:ESR-arquivo|1=' + just + ' ' + SIG + '}}';
	}
	if ( o.matrad ) {
		return '{{subst:ESR-matrad|1=' + just + ' ' + SIG + '|língua=' + ( o.language || '' ).trim().toLowerCase() + '}}';
	}
	if ( o.subject && o.subject.template ) {
		return '{{subst:' + o.subject.template + '|1=' + SIG + '|2=' + just + '}}';
	}
	return '{{subst:ESR|1=' + just + ' ' + SIG + ( o.subject ? '|assunto=' + o.subject.label : '' ) + '}}';
}

/** Fim das notas de topo (desambiguação etc.) no início do texto */
function afterHatnotes( text ) {
	var m, name,
		pos = 0,
		re = /^\s*\{\{([^{}|]+)(?:\{\{[^{}]*\}\}|[^{}])*\}\}[ \t]*\n?/;

	while ( ( m = re.exec( text.slice( pos ) ) ) ) {
		name = m[ 1 ].trim();
		if ( !HATNOTE.test( name ) ) {
			break;
		}
		pos += m[ 0 ].length;
	}

	return pos;
}

/**
 * Coloca a marcação no texto.
 * @param {Object} o { noinclude, hatnotes: inserir depois das notas de topo }
 */
function place( text, code, o ) {
	var at = o.hatnotes ? afterHatnotes( text ) : 0,
		tag = o.noinclude ? '<noinclude>' + code + '</noinclude>' : code + '\n';

	return text.slice( 0, at ) + tag + text.slice( at );
}

ronda.proposal = {
	paramSafe: paramSafe,
	rulesFor: rulesFor,
	buildER: buildER,
	buildMultiple: buildMultiple,
	speedySummary: speedySummary,
	buildESR: buildESR,
	afterHatnotes: afterHatnotes,
	place: place,
	oldPageCheck: oldPageCheck
};

/* ================================================================== *
 * Operações na wiki
 * ================================================================== */

function hasTag( text ) {
	return ronda.hasEliminationTag( text );
}

/** Conteúdo, transclusões, afluentes e as duas primeiras revisões */
function loadPage( ctx ) {
	return ronda.api.get( {
		action: 'query',
		titles: ctx.page,
		prop: 'revisions|info',
		rvprop: 'content',
		rvslots: 'main',
		list: 'embeddedin|backlinks',
		eititle: ctx.page,
		eilimit: 1,
		bltitle: ctx.page,
		bllimit: 50
	} ).then( function ( data ) {
		var p = data.query.pages[ 0 ];

		return {
			title: p.title,
			ns: p.ns,
			isRedirect: !!p.redirect,
			// No formulário de edição vale o texto da caixa, como no FastButtons
			content: ronda.inEditForm() ? $( '#wpTextbox1' ).val()
				: p.revisions ? p.revisions[ 0 ].slots.main.content : '',
			transcluded: !!( data.query.embeddedin || [] ).length,
			backlinks: data.query.backlinks || []
		};
	} );
}

/**
 * Registro pessoal da proposta (Filas › Minhas propostas). No formulário de edição,
 * só quando a edição for publicada.
 */
function recordProposal( res, title, kind, rule ) {
	if ( !ronda.proposals ) {
		return res;
	}
	if ( res && res.form ) {
		ronda.ui.onSave( 'registro-proposta', { title: title, kind: kind, rule: rule } );
	} else {
		ronda.proposals.record( title, kind, rule );
	}
	return res;
}

ronda.pending.register( 'registro-proposta', function ( a ) {
	return ronda.proposals.record( a.title, a.kind, a.rule );
} );

function tagPage( page, code, summary, hatnotes, record ) {
	return ronda.editPage( page.title, function ( revision ) {
		if ( hasTag( revision.content ) ) {
			return $.Deferred().reject( 'ronda-already-tagged' ).promise();
		}

		return ronda.params( {
			text: place( revision.content, code, { noinclude: ronda.useNoinclude( page ), hatnotes: hatnotes } ),
			summary: summary,
			nocreate: true,
			watchlist: ronda.config.watchlist,
			watchlistexpiry: ronda.watchExpiry( 'deletion' )
		} );
	} ).then( function ( res ) {
		return record ? recordProposal( res, page.title, record.kind, record.rule ) : res;
	} );
}

function errorText( code, data ) {
	return ronda.errorText( code, data, {
		'ronda-already-tagged': ronda.msg( 'paginas-a-pagina-ja-tem-uma-marcacao' ),
		editconflict: ronda.msg( 'paginas-conflito-de-edicao' ),
		missingtitle: ronda.msg( 'paginas-a-pagina-nao-existe-mais' )
	} );
}

/**
 * Tarefas comuns: marcar (crítica), patrulhar e avisar o criador.
 * No formulário de edição, a marca vai para a caixa de texto e o aviso só é
 * enviado quando o usuário publicar, como no FastButtons.
 */
function tasksFor( page, tagFn, warnCode, extraSpec, welcome ) {
	var inForm = ronda.inEditForm(),
		rcid = ronda.patrolRcid(),
		tasks = [ { critical: true, label: ronda.msg( 'paginas-marcando', page.title ), fn: tagFn } ];

	if ( rcid && ronda.can( 'patrol' ) && !inForm ) {
		tasks.push( { label: ronda.msg( 'patrulha-marcando-como-patrulhada' ), fn: function () {
			return ronda.api.postWithToken( 'patrol', ronda.params( { action: 'patrol', rcid: rcid } ) );
		} } );
	}

	if ( warnCode || extraSpec ) {
		tasks.push( { label: ronda.msg( 'paginas-aviso-ao-criador' ), fn: function () {
			if ( inForm ) {
				ronda.ui.onSave( 'aviso-criador', { title: page.title, code: warnCode, extra: extraSpec, welcome: !!welcome } );
				return ronda.msg( 'paginas-sera-enviado-ao-publicar-a-edicao' );
			}
			return ronda.warnCreator( page.title, warnCode, null, extraWarnFor( extraSpec ), { welcome: !!welcome } );
		} } );
	}
	return tasks;
}

ronda.pending.register( 'aviso-criador', function ( a ) {
	return ronda.warnCreator( a.title, a.code, null, extraWarnFor( a.extra ), { welcome: !!a.welcome } );
} );

function runTasks( $dlg, $progress, $log, tasks, doneText, draft ) {
	ronda.ui.runner( $dlg, $progress, $log, errorText )( tasks, function ( ok, logger, info ) {
		var inForm = ronda.inEditForm();

		if ( ok && draft ) {
			draft.clear();
		}
		ronda.ui.notifyFinish( ok, info, inForm ? ronda.msg( 'paginas-marca-inserida-no-texto-publique-a' ) : doneText,
			ronda.msg( 'paginas-a-marcacao-nao-foi-feita-veja' ) );
		ronda.ui.finishButtons( $dlg, ok );
	} );
}

/* ================================================================== *
 * Aviso a mais ao criador (junto da notificação de eliminação)
 * ================================================================== */

/** Avisos do catálogo que fazem sentido aqui: sem campos obrigatórios, fora dos grupos próprios */
function extraWarnings() {
	var skip = [ 'Boas-vindas', 'Eliminação', 'Notificação de bloqueio' ],
		fav = ronda.favorites;

	if ( !ronda.warnings || !ronda.catalog.warnings ) {
		return [];
	}
	return ronda.catalog.warnings.filter( function ( w ) {
		return skip.indexOf( w.group ) === -1 && !( w.fields || [] ).some( function ( f ) {
			return f.required;
		} );
	} ).sort( function ( a, b ) {
		return ( fav && fav.has( b.id ) ? 1 : 0 ) - ( fav && fav.has( a.id ) ? 1 : 0 );
	} );
}

/**
 * function( criador ) para ronda.warnCreator a partir do aviso a mais escolhido
 * ({ id, level: 'auto' | número, title }), ou null.
 */
function extraWarnFor( spec ) {
	var w = spec && extraWarnings().filter( function ( x ) {
			return x.id === spec.id;
		} )[ 0 ],
		choice = spec && spec.level;

	if ( !w ) {
		return null;
	}
	return function ( creator ) {
		var talk = mw.config.get( 'wgFormattedNamespaces' )[ 3 ] + ':' + creator,
			days = ( ronda.config.warnings && ronda.config.warnings.window ) || 30,
			getLevel = !w.levels ? $.Deferred().resolve( null ).promise()
				: choice !== 'auto' ? $.Deferred().resolve( Number( choice ) ).promise()
					: ronda.api.get( { action: 'query', titles: talk, prop: 'revisions',
						rvprop: 'timestamp|comment|content', rvslots: 'main', rvlimit: 1 } ).then( function ( d1 ) {
						return ronda.api.get( { action: 'query', titles: talk, prop: 'revisions',
							rvprop: 'timestamp|comment', rvlimit: 50 } ).then( function ( d2 ) {
							var cur = ( d1.query.pages[ 0 ].revisions || [] )[ 0 ],
								prev = ronda.warnings.previous( w, d2.query.pages[ 0 ].revisions || [],
									cur ? cur.slots.main.content : '', Date.now(), days );

							return ronda.warnings.suggest( prev ).level;
						} );
					}, function () {
						return 1;
					} );

		return getLevel.then( function ( level ) {
			return {
				text: ronda.warnings.build( w, level, { pagina: spec.title } ),
				summary: ronda.warnings.summaryFor( w, level )
			};
		} );
	};
}

/** Campos do aviso a mais: aviso e nível ("sugerido" = pelos avisos dos últimos dias) */
function extraWarnFields() {
	var items = extraWarnings(),
		fav = ronda.favorites,
		$item = $( '<select></select>' ).append( $( '<option value=""></option>' ).text( ronda.msg( 'paginas-nenhum' ) ) ),
		$level = $( '<select></select>' ).append(
			$( '<option value="auto"></option>' ).text( ronda.msg( 'paginas-nivel-sugerido' ) ),
			$( '<option value="1"></option>' ).text( ronda.msg( 'paginas-nivel-n', 1 ) ),
			$( '<option value="2"></option>' ).text( ronda.msg( 'paginas-nivel-n', 2 ) ),
			$( '<option value="3"></option>' ).text( ronda.msg( 'paginas-nivel-n', 3 ) )
		).hide(),
		groups = {};

	items.forEach( function ( w ) {
		var g = fav && fav.has( w.id ) ? ronda.msg( 'paginas-favoritos' ) : w.group;

		if ( !groups[ g ] ) {
			groups[ g ] = $( '<optgroup></optgroup>' ).attr( 'label', g ).appendTo( $item );
		}
		$( '<option></option>' ).val( w.id ).text( w.label ).attr( 'title', w.title || '' ).appendTo( groups[ g ] );
	} );

	function chosen() {
		var id = $item.val();

		return items.filter( function ( w ) {
			return w.id === id;
		} )[ 0 ] || null;
	}

	ronda.ui.onChange( $item, function () {
		var w = chosen();

		$level.toggle( !!( w && w.levels ) );
	} );

	return {
		$el: $( '<span></span>' ).append( $item, ' ', $level ),
		available: items.length > 0,
		/** Aviso a mais escolhido, só com dados (cabe na sessão, para depois de publicar): { id, level, title } ou null */
		spec: function ( title ) {
			var w = chosen();

			return w ? { id: w.id, level: $level.val(), title: title } : null;
		}
	};
}

/* ================================================================== *
 * Rápida
 * ================================================================== */

/**
 * Artigo antigo ou com interwikis: a ER raramente é o caminho (o caso comum é um
 * vandalismo recente sobre um artigo que existe há tempo). Limites em ronda.config.speedy;
 * 0 desliga o critério.
 * @param {Object} info { created: data ISO da primeira edição, interwikis: número }
 * @param {number} now
 * @param {Object} limits { oldDays, oldInterwikis }
 * @return {Object} { warn, days (null sem data), interwikis, byAge, byInterwikis }
 */
function oldPageCheck( info, now, limits ) {
	var created = info.created ? Date.parse( info.created ) : NaN,
		days = isNaN( created ) ? null : Math.floor( ( now - created ) / ( 24 * 60 * 60 * 1000 ) ),
		iw = info.interwikis || 0,
		byAge = limits.oldDays > 0 && days !== null && days >= limits.oldDays,
		byIw = limits.oldInterwikis > 0 && iw >= limits.oldInterwikis;

	return { warn: byAge || byIw, days: days, interwikis: iw, byAge: byAge, byInterwikis: byIw };
}

/** "há 3 anos", "há 5 meses", "há 12 dias" */
function ageText( days ) {
	if ( days >= 365 ) {
		return ronda.msg( 'paginas-ha-anos', Math.floor( days / 365 ) );
	}
	if ( days >= 60 ) {
		return ronda.msg( 'paginas-ha-meses', Math.floor( days / 30 ) );
	}
	if ( days < 1 ) {
		return ronda.msg( 'paginas-hoje' );
	}
	return ronda.msg( 'paginas-ha-dias', days );
}

/**
 * Consulta a criação e os interwikis do artigo e, se passarem dos limites, põe o alerta
 * no topo do diálogo da ER (que já está aberto: a consulta não atrasa a janela).
 */
function oldPageAlert( page, $content ) {
	var limits = ronda.config.speedy || {};

	if ( page.ns !== 0 || page.isRedirect || !( limits.oldDays > 0 || limits.oldInterwikis > 0 ) ) {
		return;
	}
	ronda.api.get( {
		action: 'query',
		titles: page.title,
		prop: 'revisions|langlinks',
		rvprop: 'timestamp',
		rvdir: 'newer',
		rvlimit: 1,
		lllimit: 'max'
	} ).then( function ( data ) {
		var p = ( data.query && data.query.pages && data.query.pages[ 0 ] ) || {},
			first = ( p.revisions || [] )[ 0 ],
			r = oldPageCheck( { created: first && first.timestamp, interwikis: ( p.langlinks || [] ).length }, Date.now(), limits ),
			facts = [];

		if ( !r.warn ) {
			return;
		}
		if ( r.days !== null ) {
			facts.push( ronda.msg( 'paginas-er-antiga-idade', new Date( first.timestamp ).toLocaleDateString( 'pt-BR' ), ageText( r.days ) ) );
		}
		if ( r.interwikis ) {
			facts.push( ronda.msg( 'paginas-er-antiga-iw', r.interwikis ) );
		}
		$content.prepend( ronda.ui.message( 'highlight', $( '<span></span>' ).append(
			document.createTextNode( ronda.msg( 'paginas-er-antiga', facts.join( ronda.msg( 'paginas-er-antiga-e' ) ) ) + ' ' ),
			$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( page.title, { action: 'history' } ) )
				.text( ronda.msg( 'paginas-er-antiga-historico' ) )
		) ).addClass( 'ronda-er-antiga' ) );
	}, function () {} );
}

function showSpeedy( ctx, page ) {
	var rules = rulesFor( page ),
		$rule = ruleSelect(),
		$rules = $( '<div class="ronda-er-regras"></div>' ).append( $rule ),
		// Mais regras: {{ER-múltipla}} (até ronda.speedy.MAX)
		$more = $( '<button type="button" class="ronda-er-mais"></button>' ).text( ronda.msg( 'paginas-er-mais-uma-regra' ) )
			.attr( 'title', ronda.msg( 'paginas-er-mais-uma-regra-dica' ) )
			.button( { icons: { primary: 'ui-icon-plus' } } ),
		$obs = ronda.ui.text( '', ronda.msg( 'paginas-observacao-para-quem-for-eliminar-opcional' ) ),
		$warn = $( '<select></select>' ).append(
			$( '<option value="er"></option>' ).text( ronda.msg( 'paginas-aviso-de-eliminacao-rapida-aviso-er' ) ),
			$( '<option value="naoremova"></option>' ).text( ronda.msg( 'paginas-nao-remova-a-marcacao-aviso-nao' ) ),
			$( '<option value=""></option>' ).text( ronda.msg( 'paginas-nao-avisar' ) )
		),
		$warnRow = ronda.ui.row( ronda.msg( 'paginas-aviso-ao-criador' ), $warn ),
		extra = extraWarnFields(),
		$extraRow = ronda.ui.row( ronda.msg( 'paginas-aviso-a-mais' ), extra.$el ).toggle( extra.available ),
		// Boas-vindas ao criador, se ele ainda não tiver discussão (aparece só nesse caso)
		welcomeOpt = ronda.welcomeUser.option( ronda.eligibleCreator( page.title ) ),
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		$content = $( '<div></div>' ),
		lastMode = null,
		$dlg;

	function ruleSelect() {
		var $s = $( '<select class="ronda-er-regra"></select>' )
			.append( $( '<option value=""></option>' ).text( ronda.msg( 'paginas-escolha-a-regra' ) ) );

		rules.forEach( function ( r ) {
			$( '<option></option>' ).val( r.rule ).text( r.rule + ' — ' + r.title ).appendTo( $s );
		} );
		ronda.ui.onChange( $s, refresh );
		return $s;
	}

	/** Regras escolhidas, na ordem e sem repetição */
	function selected() {
		var out = [];

		$rules.find( 'select.ronda-er-regra' ).each( function () {
			var v = $( this ).val(),
				r = v && rules.filter( function ( x ) {
					return x.rule === v;
				} )[ 0 ];

			if ( r && out.indexOf( r ) === -1 ) {
				out.push( r );
			}
		} );
		return out;
	}

	function codes( rs ) {
		return rs.map( function ( r ) {
			return r.rule;
		} );
	}

	/** Aviso ao criador conforme as regras: obrigatório (sem "Não avisar"), opcional ou nenhum */
	function warnMode( rs ) {
		return rs.length ? ronda.speedy.warnMode( codes( rs ) ) : 'none';
	}

	function addRule() {
		var $s = ruleSelect(),
			$line = $( '<div class="ronda-er-linha"></div>' ).append( $s, ' ',
				$( '<button type="button"></button>' ).text( ronda.msg( 'paginas-er-tirar-regra' ) )
					.button( { icons: { primary: 'ui-icon-close' }, text: false } )
					.on( 'click', function () {
						$line.remove();
						refresh();
					} ) );

		$rules.append( $line );
		refresh();
		$s.trigger( 'focus' );
	}

	/** Cada regra uma vez só; o aviso segue a mais exigente; até ronda.speedy.MAX regras */
	function refresh() {
		var $selects = $rules.find( 'select.ronda-er-regra' ),
			rs = selected(),
			mode = warnMode( rs );

		ronda.ui.require( $rule, true );
		$selects.each( function () {
			var $s = $( this ),
				mine = $s.val();

			$s.find( 'option' ).each( function () {
				var v = this.value;

				this.disabled = !!v && v !== mine && $selects.not( $s ).filter( function () {
					return $( this ).val() === v;
				} ).length > 0;
			} );
		} );
		$more.toggle( rules.length > 1 && $selects.length < Math.min( ronda.speedy.MAX, rules.length ) );

		$warnRow.toggle( mode !== 'none' );
		$warn.find( 'option[value=""]' ).prop( 'disabled', mode === 'required' ).toggle( mode !== 'required' );
		// Só reposiciona o aviso quando o modo muda (não desfaz a escolha a cada regra)
		if ( mode !== lastMode ) {
			$warn.val( mode === 'off' || mode === 'none' ? '' : 'er' ).trigger( 'change' );
			lastMode = mode;
		}
	}

	$more.on( 'click', addRule );

	if ( page.isRedirect && page.backlinks.length ) {
		$content.append( ronda.ui.message( 'highlight', $( '<span></span>' ).append(
			document.createTextNode( ronda.msg( 'paginas-o-redirecionamento-tem-afluente-s-confira', page.backlinks.length >= 50 ? '50+' : page.backlinks.length ) ),
			$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( 'Special:WhatLinksHere/' + page.title ) ).text( ronda.msg( 'paginas-ver-lista' ) )
		) ) );
	}

	$rule.attr( 'id', ronda.ui.id( 'er' ) );
	$content.append(
		$( '<div class="ronda-row"></div>' ).append(
			$( '<label>' ).attr( 'for', $rule.attr( 'id' ) ).text( ronda.msg( 'paginas-regra' ) ),
			$( '<div></div>' ).append( $rules, $more )
		),
		ronda.ui.row( ronda.msg( 'paginas-observacao' ), $obs ), $warnRow, $extraRow, welcomeOpt.$element, $progress, $log );
	oldPageAlert( page, $content );

	/** Marcação: {{ER}} com uma regra, {{ER-múltipla}} com mais */
	function code( rs ) {
		return rs.length > 1 ? buildMultiple( codes( rs ), $obs.val() ) : buildER( rs[ 0 ].rule, $obs.val() );
	}

	function submit() {
		var rs = selected(),
			obs = $obs.val(),
			warnType = $warn.val(),
			list = codes( rs ).join( ', ' ),
			tasks = [];

		if ( !ronda.ui.require( $rule, rs.length > 0 ) ) {
			return;
		}

		tasks = tasksFor( page, function () {
			return tagPage( page, code( rs ), speedySummary( codes( rs ) ), false, { kind: 'er', rule: list } );
		}, warnMode( rs ) !== 'none' && warnType ? ( warnType === 'er'
			? 'Aviso-ER|' + page.title + ronda.speedy.warnParams( codes( rs ), obs.trim() ? paramSafe( obs.trim() ) : '' )
			: 'Aviso-não remova|' + page.title + '|er' ) : null, extra.spec( page.title ), welcomeOpt.wanted() );
		tasks[ 0 ].label += ' (' + list + ')';

		runTasks( $dlg, $progress, $log, tasks, ronda.msg( 'paginas-pagina-proposta-para-eliminacao-rapida' ) );
	}

	/** Prévia da marcação na página (opcional, como a dos avisos) */
	function preview() {
		var rs = selected();

		if ( !ronda.ui.require( $rule, rs.length > 0 ) ) {
			return;
		}
		ronda.ui.previewEdit( page.title, place( page.content, code( rs ),
			{ noinclude: ronda.useNoinclude( page ), hatnotes: false } ) );
	}

	refresh();
	$warnRow.hide();
	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'paginas-eliminacao-rapida', page.title ),
		width: 620,
		content: $content,
		buttons: [ {
			text: ronda.msg( 'paginas-propor' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: submit
		}, {
			text: ronda.msg( 'core-previa-botao' ),
			click: preview
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );
}

/* ================================================================== *
 * Semirrápida
 * ================================================================== */

function showSemi( ctx, page ) {
	var subjects = ronda.catalog.esrSubjects,
		isFile = page.ns === 6,
		$subject = $( '<select></select>' ).append( $( '<option value=""></option>' ).text( ronda.msg( 'paginas-outro-sem-assunto' ) ) ),
		$text = ronda.ui.textarea( '', ronda.msg( 'paginas-justificativa-a-assinatura-e-acrescentada-automa' ) ).attr( 'rows', 6 ),
		cbMatrad = ronda.ui.checkbox( ronda.msg( 'paginas-ma-traducao-esr-matrad' ), false ),
		$lang = ronda.ui.text( '', ronda.msg( 'paginas-codigo-da-lingua-de-origem-ex' ) ).attr( 'maxlength', 3 ),
		$subjectRow = ronda.ui.row( ronda.msg( 'paginas-assunto' ), $subject ),
		$langRow = ronda.ui.row( ronda.msg( 'paginas-lingua-de-origem' ), $lang ).hide(),
		$textRow = ronda.ui.row( isFile ? ronda.msg( 'paginas-justificativa-esr-arquivo' ) : ronda.msg( 'paginas-justificativa' ), $text ),
		cbWarn = ronda.ui.checkbox( ronda.msg( 'paginas-avisar-o-criador-aviso-esr' ), true ),
		// Boas-vindas ao criador, se ele ainda não tiver discussão (aparece só nesse caso)
		welcomeOpt = ronda.welcomeUser.option( ronda.eligibleCreator( page.title ) ),
		draft,
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		$content = $( '<div></div>' ),
		lastDefault = '',
		$dlg;

	subjects.forEach( function ( s, i ) {
		$( '<option></option>' ).val( String( i ) )
			.text( s.label + ( s.template ? ' (' + s.template + ')' : '' ) )
			.appendTo( $subject );
	} );

	ronda.ui.onChange( $subject, function () {
		var s = subjects[ $subject.val() ],
			cur = $text.val().trim();

		// Só troca a justificativa se ela estiver vazia ou ainda for a padrão
		if ( !cur || cur === lastDefault ) {
			lastDefault = s ? s.text : '';
			$text.val( lastDefault );
		}
	} );

	cbMatrad.$input.on( 'change', function () {
		var on = cbMatrad.isChecked();

		$langRow.toggle( on );
		$subjectRow.toggle( !on );
		$textRow.children( 'label' ).text( on ? ronda.msg( 'paginas-comentario' ) : ronda.msg( 'paginas-justificativa' ) );
		if ( on && $text.val().trim() === lastDefault ) {
			$text.val( '' );
		}
	} );

	if ( isFile ) {
		$content.append( $textRow );
	} else {
		$content.append( cbMatrad.$element, $subjectRow, $langRow, $textRow );
	}
	$content.append( cbWarn.$element, welcomeOpt.$element, $progress, $log );
	cbWarn.$input.on( 'change', function () {
		welcomeOpt.$element.find( 'input' ).prop( 'disabled', !cbWarn.isChecked() );
	} );

	function submit() {
		var subject = subjects[ $subject.val() ] || null,
			matrad = !isFile && cbMatrad.isChecked(),
			text = $text.val().trim(),
			lang = $lang.val().trim(),
			ok = ronda.ui.require( $text, !!text || matrad ),
			tasks = [];

		if ( matrad ) {
			ok = ronda.ui.require( $lang, /^[a-z]{2,3}$/i.test( lang ) ) && ok;
		}
		if ( !ok ) {
			return;
		}

		tasks = tasksFor( page, function () {
			return tagPage( page, buildESR( {
				ns: page.ns,
				subject: matrad ? null : subject,
				text: text,
				matrad: matrad,
				language: lang
			} ), 'Eliminação semirrápida: página proposta', true, { kind: 'esr', rule: matrad ? 'matrad' : ( subject && subject.label ) || '' } );
		}, cbWarn.isChecked() ? 'Aviso-ESR|' + page.title : null, null, cbWarn.isChecked() && welcomeOpt.wanted() );

		runTasks( $dlg, $progress, $log, tasks, ronda.msg( 'paginas-pagina-proposta-para-eliminacao-semirrapida' ), draft );
	}

	/** Prévia da marcação na página (opcional, como a dos avisos) */
	function preview() {
		var matrad = !isFile && cbMatrad.isChecked();

		ronda.ui.previewEdit( page.title, place( page.content, buildESR( {
			ns: page.ns,
			subject: matrad ? null : subjects[ $subject.val() ] || null,
			text: $text.val().trim(),
			matrad: matrad,
			language: $lang.val().trim()
		} ), { noinclude: ronda.useNoinclude( page ), hatnotes: true } ) );
	}

	draft = ronda.ui.draft( 'esr:' + page.title, { justificativa: $text } );
	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'paginas-eliminacao-semirrapida', page.title ),
		width: 640,
		content: $content,
		buttons: [ {
			text: ronda.msg( 'paginas-propor' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: submit
		}, {
			text: ronda.msg( 'core-previa-botao' ),
			click: preview
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );
}

/* ================================================================== *
 * Registro
 * ================================================================== */

function opener( show ) {
	return function ( ctx ) {
		loadPage( ctx ).then( function ( page ) {
			if ( hasTag( page.content ) ) {
				ronda.notifyStale( ronda.msg( 'paginas-ja-tem-marcacao-aviso' ) );
				return;
			}
			show( ctx, page );
		}, ronda.fail );
	};
}

if ( !ronda.catalog.speedy || !ronda.catalog.esrSubjects ) {
	// eslint-disable-next-line no-console
	console.error( '[Ronda] Ronda-catalogo.js desatualizado: faltam as regras de ER/ESR. Os botões ER e ESR ficam ocultos.' );
}

ronda.registerModule( {
	id: 'rapida',
	hidden: true,
	label: ronda.msg( 'paginas-er' ),
	title: ronda.msg( 'paginas-propor-a-eliminacao-rapida-desta-pagina' ),
	order: 26,
	isAvailable: function ( ctx ) {
		return ronda.isTaggable( ctx )
			&& ctx.exists
			&& FORBIDDEN_NS.indexOf( ctx.ns ) === -1
			&& rulesFor( ctx ).length > 0
			&& ronda.can( 'edit' );
	},
	open: opener( showSpeedy )
} );

ronda.registerModule( {
	id: 'semirrapida',
	hidden: true,
	label: ronda.msg( 'paginas-esr' ),
	title: ronda.msg( 'paginas-propor-a-eliminacao-semirrapida-desta-pagina' ),
	order: 27,
	isAvailable: function ( ctx ) {
		return ronda.isTaggable( ctx )
			&& ctx.exists
			&& !ctx.isRedirect
			&& ( ctx.ns === 0 || ctx.ns === 6 )
			&& !!ronda.catalog.esrSubjects
			&& ronda.can( 'edit' );
	},
	open: opener( showSemi )
} );

}( window.ronda ) );

/**
 * Ronda — módulo Eliminação por consenso (PE), com propostas conjuntas
 *
 * Fluxo para uma página (como no FastButtons):
 *   1. arquiva a discussão anterior, se existir (move para /1, /2…);
 *   2. cria Wikipédia:Páginas para eliminar/<página> a partir de
 *      Predefinição:Página para eliminar, com a justificativa;
 *   3. marca a página com {{subst:apagar}} (gera {{Apagar4}});
 *   4. avisa o criador ({{subst:Aviso-PE|<página>}}), se pedido.
 *
 * Proposta conjunta (várias páginas numa só discussão):
 *   - a página atual é a mestra: a discussão dela é criada normalmente, com
 *     "+ N semelhantes" no cabeçalho de seção (o título da página não muda) e
 *     uma linha {{PE-ferramentas2|…}} para cada página;
 *   - para cada página adicional, Wikipédia:Páginas para eliminar/<página>
 *     vira um redirecionamento para a discussão mestra (arquivando antes a
 *     discussão anterior, se houver);
 *   - todas recebem {{subst:apagar}}: como a marca {{Apagar4}} aponta para a
 *     discussão de cada página, o redirecionamento leva todas à mestra;
 *   - os criadores de cada página são avisados, se pedido.
 */
/* jshint laxbreak: true */
/* global mw, $ */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

var FORBIDDEN_NS = [ -1, 8, 828 ];

function cfg() {
	return ronda.config.consensus;
}

function peTitle( title ) {
	return cfg().prefix + title;
}

/* ---------------- funções puras ---------------- */

function hasEliminationTag( text ) {
	return ronda.hasEliminationTag( text );
}

/** Fim (índice após "}}") da predefinição que começa em i, com chaves aninhadas */
function templateEnd( text, i ) {
	var depth = 0;

	while ( i < text.length - 1 ) {
		if ( text.substr( i, 2 ) === '{{' ) {
			depth++;
			i += 2;
		} else if ( text.substr( i, 2 ) === '}}' ) {
			depth--;
			i += 2;
			if ( !depth ) {
				return i;
			}
		} else {
			i++;
		}
	}

	return -1;
}

/**
 * Texto da discussão mestra a partir do modelo (mesma transformação do FastButtons).
 * Numa proposta conjunta, segue o formato usado na pt.wiki:
 *   === [[:Mestra]] + N semelhantes ===          ← só no conteúdo; o título da página não muda
 *   <div class="mw-notalk">
 *   {{PE-ferramentas2|Mestra}}                    ← linha que já vem do modelo
 *   {{PE-ferramentas2|Página 2}}                  ← uma linha por página adicional
 *   …
 * @param {string} template Wikitexto de Predefinição:Página para eliminar
 * @param {string} justification
 * @param {string[]} extras Páginas adicionais
 * @param {Object} opts { toolsTemplate, headerSuffix, headerSuffixSingular }
 * @return {string|null} null se o modelo não tiver o ponto de inserção da justificativa
 */
function buildMasterText( template, justification, extras, opts ) {
	var text, toolsRe, m, end,
		body = justification,
		toolLines = extras.map( function ( t ) {
			return '{{' + opts.toolsTemplate + '|' + t + '}}';
		} );

	if ( !/<!--[\s\S]+canceladas -->/.test( template ) ) {
		return null;
	}

	text = template
		.replace( /<\/?includeonly>/g, '' )
		.replace( /\n?<noinclude>[\s\S]*<\/noinclude>\n?/, '' );

	if ( extras.length ) {
		// Cabeçalho de seção: "=== … ===" → "=== … + N semelhantes ==="
		text = text.replace( /^(=+)([^\n]*?)\1[ \t]*$/m, function ( all, eq, inner ) {
			var suffix = extras.length === 1 && opts.headerSuffixSingular
				? opts.headerSuffixSingular
				: opts.headerSuffix.replace( '$1', function () {
					return String( extras.length );
				} );

			return eq + inner.replace( /\s+$/, '' ) + suffix + ' ' + eq;
		} );

		// Linhas de ferramentas: logo depois da linha da página mestra
		toolsRe = new RegExp( '\\{\\{\\s*' + opts.toolsTemplate.charAt( 0 ).replace( /[a-z]/i, function ( c ) {
			return '[' + c.toUpperCase() + c.toLowerCase() + ']';
		} ) + opts.toolsTemplate.slice( 1 ).replace( /[.*+?^${}()|[\]\\]/g, '\\$&' ).replace( /[ _]/g, '[ _]' ) + '\\s*\\|' );
		m = toolsRe.exec( text );
		end = m ? templateEnd( text, m.index ) : -1;

		if ( end !== -1 ) {
			text = text.slice( 0, end ) + '\n' + toolLines.join( '\n' ) + text.slice( end );
		} else {
			// Modelo sem a linha de ferramentas: as linhas vão antes da justificativa
			body = toolLines.join( '\n' ) + '\n\n' + body;
		}
	}

	// Função como substituto: "$" na justificativa não é interpretado
	return text.replace( /<!--[\s\S]+canceladas -->/, function () {
		return body;
	} );
}

function buildTaggedText( content, code, useNoinclude ) {
	return useNoinclude
		? '<noinclude>{{' + code + '}}</noinclude>' + content
		: '{{' + code + '}}\n' + content;
}

ronda.consensus = {
	hasEliminationTag: hasEliminationTag,
	buildMasterText: buildMasterText,
	buildTaggedText: buildTaggedText
};

/* ---------------- operações na wiki ---------------- */

/**
 * Arquiva a discussão existente em <título>/N (primeiro N livre).
 * @return {jQuery.Promise} resolve com o título de destino, ou null se não havia discussão
 */
/**
 * Discussão de eliminação existente: null se não existe; senão { title, created, closed }.
 * Encerrada = na categoria "!Propostas de eliminação encerradas em <ano>" ou com
 * {{Nomeação concluída}}; sem nenhuma das duas, é tratada como aberta.
 */
var PE_CLOSED_CAT = /^Categoria:!Propostas de eliminação encerradas em \d{4}$/,
	PE_CLOSED_TEMPLATE = 'Predefinição:Nomeação concluída';

function peInfo( title ) {
	return ronda.api.get( {
		action: 'query',
		titles: title,
		prop: 'revisions|categories|templates',
		rvprop: 'timestamp',
		rvdir: 'newer',
		rvlimit: 1,
		cllimit: 'max',
		tltemplates: PE_CLOSED_TEMPLATE,
		tllimit: 'max'
	} ).then( function ( data ) {
		var p = data.query.pages[ 0 ] || {},
			first = ( p.revisions || [] )[ 0 ];

		if ( p.missing || !first ) {
			return null;
		}
		return {
			title: p.title,
			created: Date.parse( first.timestamp ),
			closed: ( p.categories || [] ).some( function ( c ) {
				return PE_CLOSED_CAT.test( c.title );
			} ) || ( p.templates || [] ).some( function ( t ) {
				return t.title === PE_CLOSED_TEMPLATE;
			} )
		};
	} );
}

/**
 * Arquiva a discussão anterior em /1, /2…, mas só se quem propõe confirmou
 * (allow); sem confirmação, uma discussão existente interrompe a proposta.
 */
function archiveIfExists( title, allow ) {
	var i,
		titles = [ title ];

	for ( i = 1; i <= 30; i++ ) {
		titles.push( title + '/' + i );
	}

	return ronda.api.get( {
		action: 'query',
		titles: titles.join( '|' ),
		prop: 'info'
	} ).then( function ( data ) {
		var target = null,
			exists = {};

		data.query.pages.forEach( function ( p ) {
			exists[ p.title ] = !p.missing;
		} );

		if ( !exists[ title ] ) {
			return null;
		}
		if ( !allow ) {
			return $.Deferred().reject( 'ronda-pe-exists' ).promise();
		}

		for ( i = 1; i <= 30 && !target; i++ ) {
			if ( !exists[ title + '/' + i ] ) {
				target = title + '/' + i;
			}
		}

		if ( !target ) {
			return $.Deferred().reject( 'ronda-archive-full' ).promise();
		}

		return ronda.post( {
			action: 'move',
			from: title,
			to: target,
			reason: ronda.msg( 'paginas-arquivando-pedido-de-eliminacao' ),
			noredirect: ronda.can( 'suppressredirect' )
		} ).then( function () {
			return target;
		} );
	} );
}

function createMaster( master, justification, extras, archived ) {
	return ronda.api.get( {
		action: 'query',
		titles: cfg().template,
		prop: 'revisions',
		rvprop: 'content',
		rvslots: 'main'
	} ).then( function ( data ) {
		var page = data.query.pages[ 0 ],
			template = page.revisions && page.revisions[ 0 ].slots.main.content,
			text = template && buildMasterText( template, justification, extras, cfg() );

		if ( !text ) {
			return $.Deferred().reject( 'ronda-pe-template' ).promise();
		}

		return ronda.post( {
			action: 'edit',
			title: peTitle( master ),
			text: text,
			summary: 'Eliminação por consenso: discussão aberta para [[' + master + ']]'
				+ ( extras.length ? ' e mais ' + extras.length + ' página(s)' : '' ),
			createonly: !archived,
			watchlist: ronda.creationWatchlist(),
			watchlistexpiry: ronda.watchExpiry( 'deletion', ronda.creationWatchlist() )
		} );
	} );
}

function createRedirect( title, master, archived ) {
	return ronda.post( {
		action: 'edit',
		title: peTitle( title ),
		text: '#REDIRECIONAMENTO [[' + peTitle( master ) + ']]',
		summary: 'Eliminação por consenso: proposta conjunta, discussão em [[' + peTitle( master ) + ']]',
		createonly: !archived,
		watchlist: ronda.creationWatchlist(),
		watchlistexpiry: ronda.watchExpiry( 'deletion', ronda.creationWatchlist() )
	} );
}

function tagPage( page, master, isBundle ) {
	return ronda.api.get( {
		action: 'query',
		list: 'embeddedin',
		eititle: page.title,
		eilimit: 1
	} ).then( function ( data ) {
		var transcluded = !!( data.query.embeddedin && data.query.embeddedin.length ),
			useNoinclude = page.ns === 10 || page.title.indexOf( 'Wikipédia:Userbox/' ) === 0 || transcluded;

		return ronda.api.edit( page.title, function ( revision ) {
			if ( hasEliminationTag( revision.content ) ) {
				return $.Deferred().reject( 'ronda-already-tagged' ).promise();
			}

			return ronda.params( {
				text: buildTaggedText( revision.content, cfg().tagCode, useNoinclude ),
				summary: 'Eliminação por consenso: proposta, discussão em [[' + peTitle( master ) + ']]'
					+ ( isBundle ? ' (conjunta)' : '' ),
				nocreate: true,
				watchlist: ronda.config.watchlist,
				watchlistexpiry: ronda.watchExpiry( 'deletion' )
			} );
		} ).then( function ( res ) {
			if ( ronda.proposals ) {
				ronda.proposals.record( page.title, 'pe', isBundle ? 'conjunta' : '' );
			}
			return res;
		} );
	} );
}

/** Mesmos critérios do FastButtons para não avisar (ronda.warnCreator) */
function warnCreator( title, welcome ) {
	return ronda.warnCreator( title, cfg().warnTemplate + '|' + title, null, null, { welcome: !!welcome } );
}

/* ---------------- interface ---------------- */

function errorText( code, data ) {
	return ronda.errorText( code, data, {
		'ronda-pe-template': ronda.msg( 'paginas-o-modelo-da-discussao-nao-tem' ),
		'ronda-archive-full': ronda.msg( 'paginas-ha-mais-de-30-discussoes-arquivadas' ),
		'ronda-pe-exists': ronda.msg( 'paginas-pe-existe-interrompido' ),
		'ronda-etapa-anterior': ronda.msg( 'paginas-etapa-anterior-falhou' ),
		'ronda-already-tagged': ronda.msg( 'paginas-a-pagina-ja-tem-uma-marcacao' ),
		articleexists: ronda.msg( 'paginas-a-pagina-ja-existe' )
	} );
}

function showForm( ctx, masterPage, oldPE ) {
	var extras = [],
		cbArchive = oldPE ? ronda.ui.checkbox( ronda.msg( 'paginas-pe-anterior-arquivar', oldPE.title ), false ) : null,
		$justification = ronda.ui.textarea( '', ronda.msg( 'paginas-justificativa-da-eliminacao-nao-precisa-assinar' ) ).attr( 'rows', 5 ),
		draft,
		$add = ronda.ui.text( '', ronda.msg( 'paginas-titulo-de-outra-pagina-para-incluir' ) ),
		$addButton = $( '<button type="button"></button>' ).text( ronda.msg( 'paginas-incluir' ) ),
		$extras = $( '<ul class="ronda-bundle"></ul>' ),
		cbWarn = ronda.ui.checkbox( ronda.msg( 'paginas-avisar-os-criadores-das-paginas' ), true ),
		// Boas-vindas ao criador da página principal, se ele ainda não tiver discussão
		welcomeOpt = ronda.welcomeUser.option( ronda.eligibleCreator( masterPage.title ) ),
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		$content = $( '<div></div>' ),
		$dlg;

	function renderExtras() {
		$extras.empty();
		extras.forEach( function ( p, i ) {
			$( '<li></li>' ).append(
				$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( p.title ) ).text( p.title ),
				' ',
				$( '<button type="button"></button>' )
					.text( ronda.msg( 'paginas-retirar' ) )
					.button( { icons: { primary: 'ui-icon-close' }, text: false } )
					.on( 'click', function () {
						extras.splice( i, 1 );
						renderExtras();
					} )
			).appendTo( $extras );
		} );
	}

	function addPage() {
		var title = $add.val().trim();

		if ( !title ) {
			return;
		}

		$addButton.button( 'disable' );
		ronda.api.get( {
			action: 'query',
			titles: title,
			prop: 'info|revisions',
			rvprop: 'content',
			rvslots: 'main'
		} ).then( function ( data ) {
			var p = data.query.pages[ 0 ],
				content = p.revisions ? p.revisions[ 0 ].slots.main.content : '',
				problem = null;

			if ( p.invalid ) {
				problem = ronda.msg( 'paginas-titulo-invalido' );
			} else if ( p.missing ) {
				problem = ronda.msg( 'paginas-a-pagina-nao-existe' );
			} else if ( FORBIDDEN_NS.indexOf( p.ns ) !== -1 ) {
				problem = ronda.msg( 'paginas-dominio-nao-permitido' );
			} else if ( p.title === masterPage.title || extras.some( function ( e ) {
				return e.title === p.title;
			} ) ) {
				problem = ronda.msg( 'paginas-a-pagina-ja-esta-na-proposta' );
			} else if ( hasEliminationTag( content ) ) {
				problem = ronda.msg( 'paginas-a-pagina-ja-tem-uma-marcacao' );
			}

			if ( problem ) {
				ronda.ui.require( $add, false );
				mw.notify( p.title + ': ' + problem + '.', { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				return;
			}

			// Página com discussão de eliminação anterior não entra na proposta conjunta
			return peInfo( peTitle( p.title ) ).then( function ( pe ) {
				if ( pe ) {
					ronda.ui.require( $add, false );
					mw.notify( ronda.msg( 'paginas-pe-existe-extra', p.title, pe.title ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
					return;
				}
				ronda.ui.require( $add, true );
				extras.push( { title: p.title, ns: p.ns } );
				$add.val( '' );
				renderExtras();
			} );
		}, ronda.fail ).always( function () {
			$addButton.button( 'enable' );
		} );
	}

	$add.autocomplete( {
		minLength: 2,
		source: function ( request, response ) {
			ronda.api.get( {
				action: 'query',
				list: 'prefixsearch',
				pssearch: request.term,
				pslimit: 10
			} ).then( function ( data ) {
				response( data.query.prefixsearch.map( function ( r ) {
					return r.title;
				} ) );
			}, function () {
				response( [] );
			} );
		}
	} ).on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' && !$add.autocomplete( 'widget' ).is( ':visible' ) ) {
			e.preventDefault();
			addPage();
		}
	} );
	$addButton.button().on( 'click', addPage );

	$content.append(
		ronda.ui.message( 'highlight', $( '<span></span>' ).append(
			document.createTextNode( ronda.msg( 'paginas-sera-criada' ) ),
			$( '<b></b>' ).text( peTitle( masterPage.title ) ),
			document.createTextNode( '. Páginas incluídas abaixo terão a discussão redirecionada para ela e também receberão a marca de eliminação.' )
		) ),
		oldPE ? ronda.ui.message( 'error', $( '<span></span>' ).append(
			$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( oldPE.title ) ).text( oldPE.title ),
			document.createTextNode( ronda.msg( 'paginas-pe-anterior-existe', new Date( oldPE.created ).toLocaleDateString( 'pt-BR' ) ) )
		) ) : null,
		cbArchive ? cbArchive.$element : null,
		ronda.ui.row( ronda.msg( 'paginas-justificativa' ), $justification ),
		ronda.ui.row( ronda.msg( 'paginas-proposta-conjunta-opcional' ), $add ),
		$( '<div class="ronda-refresh"></div>' ).append( $addButton ),
		$extras,
		cbWarn.$element,
		welcomeOpt.$element,
		$progress,
		$log
	);
	cbWarn.$input.on( 'change', function () {
		welcomeOpt.$element.find( 'input' ).prop( 'disabled', !cbWarn.isChecked() );
	} );

	function run() {
		var tasks = [],
			archived = {},
			redirected = {},
			tagged = {},
			justification = $justification.val().trim(),
			master = masterPage.title,
			pages = [ masterPage ].concat( extras ),
			isBundle = extras.length > 0;

		if ( !ronda.ui.require( $justification, !!justification ) ) {
			return;
		}
		if ( cbArchive && !cbArchive.isChecked() ) {
			ronda.ui.require( cbArchive.$element, false );
			mw.notify( ronda.msg( 'paginas-pe-anterior-confirme' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}

		// Discussão mestra (críticas: se falharem, nada mais é feito)
		tasks.push( { critical: true, label: ronda.msg( 'paginas-discussao-anterior-de', master ), fn: function () {
			return archiveIfExists( peTitle( master ), !!( cbArchive && cbArchive.isChecked() ) ).then( function ( target ) {
				archived[ master ] = !!target;
				return target ? ronda.msg( 'paginas-arquivada-em', target ) : 'nenhuma';
			} );
		} } );
		tasks.push( { critical: true, label: ronda.msg( 'paginas-criando', peTitle( master ) ), fn: function () {
			return createMaster( master, justification, extras.map( function ( e ) {
				return e.title;
			} ), archived[ master ] );
		} } );

		// Redirecionamentos das demais páginas
		extras.forEach( function ( e ) {
			tasks.push( { label: ronda.msg( 'paginas-discussao-anterior-de', e.title ), fn: function () {
				return archiveIfExists( peTitle( e.title ), false ).then( function ( target ) {
					archived[ e.title ] = !!target;
					return target ? ronda.msg( 'paginas-arquivada-em', target ) : 'nenhuma';
				} );
			} } );
			tasks.push( { label: ronda.msg( 'paginas-redirecionando', peTitle( e.title ) ), fn: function () {
				return createRedirect( e.title, master, archived[ e.title ] ).then( function () {
					redirected[ e.title ] = true;
				} );
			} } );
		} );

		// Marcações e avisos, cada um só se a etapa anterior da mesma página deu certo: sem a
		// discussão, a marcação apontaria para nada; sem a marcação, o aviso seria falso
		function skipped() {
			return $.Deferred().reject( 'ronda-etapa-anterior' ).promise();
		}

		pages.forEach( function ( p ) {
			tasks.push( { label: ronda.msg( 'paginas-marcando', p.title ), fn: function () {
				return p.title !== master && !redirected[ p.title ] ? skipped() : tagPage( p, master, isBundle ).then( function () {
					tagged[ p.title ] = true;
				} );
			} } );
		} );
		if ( cbWarn.isChecked() ) {
			pages.forEach( function ( p ) {
				tasks.push( { label: ronda.msg( 'paginas-criador-de', p.title ), fn: function () {
					return tagged[ p.title ] ? warnCreator( p.title, p.title === master && welcomeOpt.wanted() ) : skipped();
				} } );
			} );
		}

		ronda.ui.runner( $dlg, $progress, $log, errorText, { abortText: ronda.msg( 'paginas-processo-interrompido-a-discussao-mestra-nao' ) } )( tasks, finish );
	}

	function finish( ok, logger, info ) {
		var retry = ronda.ui.retryButtons( $dlg );

		if ( ok ) {
			draft.clear();
		}
		ronda.ui.notifyFinish( ok, info, ronda.msg( 'paginas-proposta-de-eliminacao-criada' ), ronda.msg( 'paginas-a-proposta-nao-foi-concluida-veja' ) );

		$dlg.dialog( 'option', 'buttons', retry.concat( [ {
			text: ronda.msg( 'paginas-abrir-a-discussao' ),
			'class': retry.length ? '' : 'ui-priority-primary ui-button-blue',
			click: function () {
				location.href = mw.util.getUrl( peTitle( masterPage.title ) );
			}
		}, {
			text: ronda.msg( 'core-fechar' ),
			click: function () {
				ronda.ui.close( $dlg );
				location.reload();
			}
		} ] ) );
	}

	draft = ronda.ui.draft( 'consenso:' + masterPage.title, { justificativa: $justification } );
	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'paginas-eliminacao-por-consenso', masterPage.title ),
		width: 620,
		content: $content,
		buttons: [ {
			text: ronda.msg( 'paginas-propor-eliminacao' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: run
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );
}

function open( ctx ) {
	ronda.api.get( {
		action: 'query',
		titles: ctx.page,
		prop: 'revisions',
		rvprop: 'content',
		rvslots: 'main'
	} ).then( function ( data ) {
		var p = data.query.pages[ 0 ],
			content = p.revisions ? p.revisions[ 0 ].slots.main.content : '';

		if ( hasEliminationTag( content ) ) {
			ronda.notifyStale( ronda.msg( 'paginas-ja-tem-marcacao-aviso' ) );
			return;
		}

		// Discussão anterior não encerrada (ex.: marcação removida por vandalismo) → recusa
		return peInfo( peTitle( p.title ) ).then( function ( pe ) {
			if ( pe && !pe.closed ) {
				mw.notify( $( '<span></span>' ).append(
					document.createTextNode( ronda.msg( 'paginas-pe-aberta', new Date( pe.created ).toLocaleDateString( 'pt-BR' ) ) ),
					$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( pe.title ) ).text( pe.title )
				), { type: 'error', title: ronda.msg( 'core-nome' ), autoHide: false } );
				return;
			}
			showForm( ctx, { title: p.title, ns: p.ns }, pe );
		} );
	}, ronda.fail );
}

ronda.registerModule( {
	id: 'consenso',
	hidden: true,
	label: ronda.msg( 'paginas-consenso' ),
	title: ronda.msg( 'paginas-propor-a-eliminacao-por-consenso-desta' ),
	order: 28,
	isAvailable: function ( ctx ) {
		return ronda.isTaggable( ctx )
			&& ctx.exists
			&& FORBIDDEN_NS.indexOf( ctx.ns ) === -1
			&& ronda.can( 'edit' );
	},
	open: open
} );

}( window.ronda ) );

/**
 * Ronda — Propor eliminação
 *
 * Um botão só para as três propostas (rápida, semirrápida e por consenso):
 * o diálogo mostra as que valem para a página e abre o formulário de sempre
 * da escolhida. Tem também o atalho Detectar VDA.
 */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

var TYPES = [ 'rapida', 'semirrapida', 'consenso' ],
	NAMES = {
		rapida: [ ronda.msg( 'paginas-elim-rapida' ), ronda.msg( 'paginas-elim-rapida-desc' ) ],
		semirrapida: [ ronda.msg( 'paginas-elim-semirrapida' ), ronda.msg( 'paginas-elim-semirrapida-desc' ) ],
		consenso: [ ronda.msg( 'paginas-elim-consenso' ), ronda.msg( 'paginas-elim-consenso-desc' ) ]
	};

/** Detector de cópia (Earwig's Copyvio Detector), numa aba nova */
/** @param {boolean} [linksOnly] a mesma consulta do "verificar" (só os links da página) */
ronda.copyvioUrl = function ( title, linksOnly ) {
	return 'https://copyvios.toolforge.org/?' + $.param( {
		lang: mw.config.get( 'wgContentLanguage' ) || 'pt',
		project: 'wikipedia',
		title: title,
		use_engine: linksOnly ? 0 : 1,
		use_links: 1,
		turnitin: 0,
		action: 'search'
	} );
};

/*
 * Verificação de cópia pela API do Earwig's Copyvio Detector (api.json).
 * - Só com clique: a busca na web (use_engine) tem cota global de ~1000 por dia,
 *   dividida com todas as wikis. Primeiro só os links externos da página, que não gastam a cota.
 * - Uma verificação por vez (a ferramenta atende um pedido de cada vez) e resultado
 *   guardado na sessão por título; a própria ferramenta também guarda resultados.
 */
var VDA_API = 'https://copyvios.toolforge.org/api.json',
	VDA_SITE = 'https://copyvios.toolforge.org/',
	vdaQueue = $.Deferred().resolve().promise(),
	vdaMemo = {};

function vdaCheck( title, engine ) {
	var key = 'ronda-vda:' + ( engine ? 'web:' : 'links:' ) + title,
		store = mw.storage && mw.storage.session,
		saved = store && store.getObject( key ),
		run;

	if ( saved ) {
		return $.Deferred().resolve( saved ).promise();
	}
	if ( vdaMemo[ key ] ) {
		return vdaMemo[ key ];
	}
	run = vdaQueue.then( null, function () {
		return null;
	} ).then( function () {
		return $.ajax( { url: VDA_API, dataType: 'json', timeout: 180e3, data: {
			version: 1, action: 'search', project: 'wikipedia', lang: mw.config.get( 'wgContentLanguage' ) || 'pt',
			title: title, use_engine: engine ? 1 : 0, use_links: 1
		} } );
	} ).then( function ( d ) {
		if ( !d || d.status !== 'ok' ) {
			return $.Deferred().reject( ( d && d.error && d.error.info ) || '?' ).promise();
		}
		if ( store ) {
			store.setObject( key, d );
		}
		return d;
	}, function ( xhr, status ) {
		return $.Deferred().reject( status === 'timeout' ? ronda.msg( 'paginas-vda-demorou' ) : ronda.msg( 'paginas-vda-indisponivel' ) ).promise();
	} );
	vdaMemo[ key ] = run;
	run.then( null, function () {
		delete vdaMemo[ key ];
	} );
	vdaQueue = run;
	return run;
}

/** Texto do resultado: { level: 'suspected'|'possible'|'none', pct, url, cached } */
function vdaSummary( d ) {
	var best = d.best || {};

	return {
		level: best.violation || 'none',
		pct: Math.round( ( best.confidence || 0 ) * 100 ),
		url: best.url || null,
		cached: !!( d.meta && d.meta.cached ),
		sources: ( d.sources || [] ).filter( function ( x ) {
			return !x.skipped && !x.excluded;
		} ).length
	};
}

/**
 * Linha "Verificar cópia": botões, resultado e o relatório completo.
 * @param {Object} ctx
 * @param {Function} [onSuspect] chamado quando o resultado é suspeito ou possível
 */
function vdaWidget( ctx, onSuspect ) {
	var $box = $( '<span class="ronda-vda"></span>' ),
		$out = $( '<span class="ronda-vda-out"></span>' ),
		$links = $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'paginas-vda-verificar' ) ).attr( 'title', ronda.msg( 'paginas-vda-verificar-dica' ) ),
		$web = $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'paginas-vda-web' ) ).attr( 'title', ronda.msg( 'paginas-vda-web-dica' ) );

	function run( engine ) {
		$out.empty().append( $( '<span class="ronda-feed-muted"></span>' ).text( ronda.msg( engine ? 'paginas-vda-buscando' : 'paginas-vda-verificando' ) ) );
		vdaCheck( ctx.page, engine ).then( function ( d ) {
			var v = vdaSummary( d );

			// Nenhuma fonte foi de fato comparada: "0%" não quer dizer "sem cópia"
			if ( !v.sources && !v.url ) {
				$out.empty().append(
					$( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', ronda.copyvioUrl( ctx.page, !engine ) )
						.attr( 'title', ronda.msg( 'paginas-vda-abrir-consulta' ) ).addClass( 'ronda-vda-pct ronda-feed-muted' )
						.text( ronda.msg( engine ? 'paginas-vda-sem-fontes-web' : 'paginas-vda-sem-fontes' ) ),
					!engine ? [ document.createTextNode( ' — ' ), $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'paginas-vda-tente-web' ) ).on( 'click', function ( e ) {
						e.preventDefault();
						run( true );
					} ) ] : null,
					vdaCredit()
				);
				return;
			}

			$out.empty().append(
				// O resultado leva à mesma consulta no detector, com as partes iguais destacadas
				$( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', ronda.copyvioUrl( ctx.page, !engine ) )
					.attr( 'title', ronda.msg( 'paginas-vda-abrir-consulta' ) )
					.addClass( 'ronda-vda-pct ' + ( v.level === 'suspected' ? 'ronda-bad' : v.level === 'possible' ? 'ronda-up-hot' : 'ronda-ok' ) )
					.text( ronda.msg( 'paginas-vda-resultado', v.pct, ( v.level === 'suspected' ? ronda.msg( 'paginas-vda-suspeito' ) : v.level === 'possible' ? ronda.msg( 'paginas-vda-possivel' ) : ronda.msg( 'paginas-vda-nenhum' ) ) ) ),
				v.url ? [ document.createTextNode( ' — ' ), $( '<a target="_blank" rel="noopener nofollow"></a>' ).attr( 'href', v.url ).text( v.url.replace( /^https?:\/\/(www\.)?/, '' ).slice( 0, 60 ) ) ] : null,
				$( '<span class="ronda-feed-muted"></span>' ).text( ' (' + ronda.msg( engine ? 'paginas-vda-com-web' : 'paginas-vda-so-links', v.sources ) +
					( v.cached ? ronda.msg( 'paginas-vda-cache' ) : '' ) + ')' ),
				vdaCredit()
			);
			if ( engine ) {
				$web.remove();
			}
			if ( v.level !== 'none' && onSuspect ) {
				onSuspect( v, $out );
			}
		}, function ( err ) {
			$out.empty().append( $( '<span class="ronda-bad"></span>' ).text( ronda.msg( 'paginas-vda-erro', err ) ) );
		} );
	}

	$links.on( 'click', function ( e ) {
		e.preventDefault();
		run( false );
	} );
	$web.on( 'click', function ( e ) {
		e.preventDefault();
		run( true );
	} );

	return $box.append( $links, ' · ', $web, ' · ',
		$( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', ronda.copyvioUrl( ctx.page ) ).text( ronda.msg( 'paginas-vda-relatorio' ) ),
		' ', $out );
}

/** Atribuição: "via Earwig's Copyvio Detector, de The Earwig" */
function vdaCredit() {
	return $( '<span class="ronda-feed-muted ronda-vda-via"></span>' ).append( document.createTextNode( ' ' + ronda.msg( 'paginas-vda-via' ) + ' ' ),
		$( '<a target="_blank" rel="noopener"></a>' ).attr( 'href', VDA_SITE ).text( ronda.msg( 'paginas-vda-credito' ) ) );
}

ronda.copyvio = { check: vdaCheck, summary: vdaSummary, widget: vdaWidget };

function open( ctx ) {
	var available = TYPES.filter( function ( id ) {
			var m = ronda.getModule( id );

			return m && m.isAvailable( ctx );
		} ),
		name = 'ronda-elim-' + ( ++open.n ),
		$list = $( '<div class="ronda-elim-types"></div>' ),
		$content = $( '<div></div>' ),
		$dlg;

	available.forEach( function ( id ) {
		$list.append( $( '<label class="ronda-elim-type"></label>' ).attr( 'for', name + '-' + id ).append(
			$( '<input type="radio">' ).attr( { name: name, value: id, id: name + '-' + id } ),
			$( '<b></b>' ).text( ' ' + NAMES[ id ][ 0 ] ),
			$( '<span class="ronda-elim-desc"></span>' ).text( NAMES[ id ][ 1 ] )
		) );
	} );
	// Com um tipo só, ele já vem escolhido
	if ( available.length === 1 ) {
		$list.find( 'input' ).prop( 'checked', true );
	}
	$content.append( $list );
	if ( ctx.ns === 0 ) {
		$content.append( $( '<p class="ronda-elim-vda"></p>' ).append(
			document.createTextNode( ronda.msg( 'paginas-detectar-vda' ) + ': ' ), vdaWidget( ctx ) ) );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'paginas-elim-titulo', ctx.page ),
		width: 560,
		content: $content,
		buttons: [ {
			text: ronda.msg( 'paginas-elim-continuar' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: function () {
				var id = $list.find( 'input:checked' ).val();

				if ( !id ) {
					mw.notify( ronda.msg( 'paginas-elim-escolha' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
					return;
				}
				ronda.ui.close( $dlg );
				ronda.getModule( id ).open( ctx );
			}
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );
}
open.n = 0;

ronda.registerModule( {
	id: 'eliminacao',
	label: ronda.msg( 'paginas-elim-botao' ),
	title: ronda.msg( 'paginas-elim-dica' ),
	order: 26,
	isAvailable: function ( ctx ) {
		return TYPES.some( function ( id ) {
			var m = ronda.getModule( id );

			try {
				return m && m.isAvailable( ctx );
			} catch ( e ) {
				return false;
			}
		} );
	},
	open: open
} );

}( window.ronda ) );

/**
 * Ronda — módulo Mover
 *
 * Portado do "Mover" do FastButtons (domínio + novo título, motivo, mover a
 * discussão, criar redirecionamento). Além disso:
 * - Ao sair do campo de título (ou trocar o domínio) e de novo ao clicar em
 *   Mover, verifica se o destino já existe.
 * - Destino existente: quem pode eliminar elimina-o antes, com R2
 *   (config.move.deleteReason). A discussão do destino também, se a
 *   discussão for movida junto.
 * - Redirecionamento (suppressredirect): sem redirecionamento na página, a
 *   discussão também fica sem. Com redirecionamento na página, dá para
 *   suprimir só o da discussão ("Suprimir redirecionamento da página de
 *   discussão"); aí a página e a discussão são movidas em duas operações.
 */
/* jshint laxbreak: true */
/* global mw, $ */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

/* ================================================================== *
 * Funções puras
 * ================================================================== */

/** Título completo a partir do domínio e do título sem prefixo */
function fullTitle( ns, title, names ) {
	title = ( title || '' ).trim().replace( /_/g, ' ' );
	return Number( ns ) === 0 || !names[ ns ] ? title : names[ ns ] + ':' + title;
}

/** Discussão correspondente (só para domínios de conteúdo, que são pares) */
function talkOf( ns, title, names ) {
	ns = Number( ns );
	return ns % 2 === 0 && names[ ns + 1 ] ? names[ ns + 1 ] + ':' + ( title || '' ).trim().replace( /_/g, ' ' ) : null;
}

/** Destino do redirecionamento em #REDIRECIONAMENTO [[X]] (ou null) */
function redirectTarget( text ) {
	var m = /^\s*#\s*(?:REDIRECIONAMENTO|REDIRECT)\s*:?\s*\[\[([^\]|#]+)/i.exec( text || '' );

	return m ? m[ 1 ].trim().replace( /_/g, ' ' ) : null;
}

/**
 * Operações de moção.
 * @param {Object} o { from, to, reason, moveTalk, hasTalk, redirect, talkRedirect, canSuppress }
 * @return {Array} parâmetros de action=move, na ordem
 */
function movePlan( o ) {
	var page = { action: 'move', from: o.from, to: o.to, reason: o.reason },
		// Sem redirecionamento na página, a discussão também fica sem
		talkRedirect = o.redirect && o.talkRedirect,
		separate = o.moveTalk && o.hasTalk && o.canSuppress && o.redirect !== talkRedirect;

	if ( o.canSuppress && !o.redirect ) {
		page.noredirect = true;
	}
	if ( o.moveTalk && o.hasTalk && !separate ) {
		page.movetalk = true;
	}

	if ( !separate ) {
		return [ page ];
	}

	return [ page, $.extend( {
		action: 'move',
		from: o.fromTalk,
		to: o.toTalk,
		reason: o.reason
	}, talkRedirect ? {} : { noredirect: true } ) ];
}

ronda.move = {
	fullTitle: fullTitle,
	talkOf: talkOf,
	redirectTarget: redirectTarget,
	plan: movePlan
};

/* ================================================================== *
 * Leituras
 * ================================================================== */

/**
 * Situação do destino e da discussão do destino.
 * @return {jQuery.Promise} { title, exists, redirectTo, revisions, talk: { title, exists } | null }
 */
function checkTarget( title, talk ) {
	return ronda.api.get( {
		action: 'query',
		titles: [ title ].concat( talk ? [ talk ] : [] ).join( '|' ),
		prop: 'info'
	} ).then( function ( data ) {
		var q = data.query,
			norm = {},
			byTitle = {},
			main, talkPage, result;

		( q.normalized || [] ).forEach( function ( n ) {
			norm[ n.from ] = n.to;
		} );
		( q.pages || [] ).forEach( function ( p ) {
			byTitle[ p.title ] = p;
		} );

		main = byTitle[ norm[ title ] || title ] || {};
		talkPage = talk ? byTitle[ norm[ talk ] || talk ] || {} : null;

		if ( main.invalid ) {
			return $.Deferred().reject( 'ronda-invalid-title' ).promise();
		}

		result = {
			title: main.title || title,
			exists: !main.missing && !!main.pageid,
			isRedirect: !!main.redirect,
			redirectTo: null,
			revisions: 0,
			talk: talkPage ? { title: talkPage.title || talk, exists: !talkPage.missing && !!talkPage.pageid } : null
		};

		if ( !result.exists ) {
			return result;
		}

		return ronda.api.get( {
			action: 'query',
			titles: result.title,
			prop: 'revisions',
			rvprop: 'content',
			rvslots: 'main',
			rvlimit: 2
		} ).then( function ( d ) {
			var revs = d.query.pages[ 0 ].revisions || [];

			result.revisions = revs.length;
			result.redirectTo = revs[ 0 ] ? redirectTarget( revs[ 0 ].slots.main.content ) : null;
			return result;
		} );
	} );
}

/* ================================================================== *
 * Interface
 * ================================================================== */

function errorText( code, data ) {
	return ronda.errorText( code, data, {
		'ronda-invalid-title': ronda.msg( 'paginas-titulo-invalido' ),
		'ronda-target-exists': ronda.msg( 'paginas-o-destino-ja-existe-e-voce' ),
		articleexists: ronda.msg( 'paginas-o-destino-ja-existe' ),
		selfmove: ronda.msg( 'paginas-o-destino-e-igual-a-origem' ),
		protectedtitle: ronda.msg( 'paginas-o-titulo-de-destino-esta-protegido' ),
		'cantmove-titleprotected': ronda.msg( 'paginas-o-titulo-de-destino-esta-protegido' )
	} );
}

function showForm( ctx, page, groups ) {
	var names = mw.config.get( 'wgFormattedNamespaces' ),
		canDelete = ronda.can( 'delete' ),
		canSuppress = ronda.can( 'suppressredirect' ),
		isRootUser = ctx.ns === 2 && ctx.title.indexOf( '/' ) === -1,
		hasTalk = !!page.talkid && ctx.ns % 2 === 0 && !isRootUser,
		$ns = $( '<select class="ronda-level"></select>' ),
		$title = ronda.ui.text( ctx.title, ronda.msg( 'paginas-novo-titulo-sem-o-dominio' ) ).attr( 'id', ronda.ui.id( 'move' ) ),
		$target = $( '<div class="ronda-move-target"></div>' ),
		reasonFields = groups.length ? ronda.ui.reasonFields( 'movepage-reason-dropdown', null, groups ) : null,
		$reason = reasonFields ? reasonFields.$extra : ronda.ui.text( '', ronda.msg( 'core-motivo' ) ),
		cbTalk = hasTalk ? ronda.ui.checkbox( ronda.msg( 'paginas-mover-tambem-a-pagina-de-discussao' ), true ) : null,
		cbRedirect = canSuppress ? ronda.ui.checkbox( ronda.msg( 'paginas-criar-um-redirecionamento' ), true ) : null,
		cbTalkSuppress = canSuppress && hasTalk
			? ronda.ui.checkbox( ronda.msg( 'paginas-suprimir-redirecionamento-da-pagina-de-discussao' ), false ) : null,
		// Nunca marcadas por padrão: eliminar o destino é sempre uma escolha explícita
		cbDelete = ronda.ui.checkbox( ronda.msg( 'paginas-eliminar-o-destino-antes-de-mover' ), false ),
		cbDeleteTalk = ronda.ui.checkbox( ronda.msg( 'paginas-eliminar-tambem-a-discussao-do-destino' ), false ),
		// Destino com conteúdo (não um redirecionamento simples para cá): segunda caixa, com o título por extenso
		cbConfirm = ronda.ui.checkbox( '', false ),
		$confirmRow = cbConfirm.$element.addClass( 'ronda-move-confirm' ).hide(),
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		$content = $( '<div></div>' ),
		state = null,
		checking = null,
		$dlg;

	// MediaWiki (8) só para quem edita a interface; o domínio da própria página sempre aparece
	// (sem ele, a lista ficava sem seleção e o destino ia para outro domínio)
	Object.keys( names ).map( Number ).filter( function ( n ) {
		return n >= 0 && ( n !== 8 || ctx.ns === 8 || ronda.can( 'editinterface' ) );
	} ).sort( function ( a, b ) {
		return a - b;
	} ).forEach( function ( n ) {
		$( '<option></option>' ).val( n ).text( names[ n ] || ronda.msg( 'paginas-principal' ) ).appendTo( $ns );
	} );
	$ns.val( String( ctx.ns ) );

	cbDelete.$element.hide();
	cbDeleteTalk.$element.hide();

	function destination() {
		return {
			title: fullTitle( $ns.val(), $title.val(), names ),
			talk: talkOf( $ns.val(), $title.val(), names )
		};
	}

	/** Destino que pode ser eliminado sem confirmação extra: redirecionamento de uma edição para a origem */
	function trivial( s ) {
		return s.isRedirect && s.revisions === 1 && s.redirectTo === page.title;
	}

	function showState( s ) {
		var parts, moveTalk = cbTalk && cbTalk.isChecked();

		if ( !s || !state || s.title !== state.title ) {
			cbDelete.setChecked( false );
			cbDeleteTalk.setChecked( false );
			cbConfirm.setChecked( false );
		}
		state = s;
		$target.empty();
		cbDelete.$element.hide();
		cbDeleteTalk.$element.hide();
		$confirmRow.hide();

		if ( !s ) {
			return;
		}

		if ( !s.exists ) {
			$target.append( ronda.ui.message( 'highlight', $( '<span></span>' ).text( ronda.msg( 'paginas-esta-livre', s.title ) ) ) );
		} else {
			parts = s.isRedirect
				? ronda.msg( 'paginas-e-um-redirecionamento', s.redirectTo ? ' para ' + s.redirectTo : '' )
				: ronda.msg( 'paginas-e-uma-pagina-com-conteudo' );
			parts += s.revisions > 1 ? ronda.msg( 'paginas-com-mais-de-uma-edicao' ) : ronda.msg( 'paginas-com-uma-edicao' );

			$target.append( ronda.ui.message( canDelete ? 'highlight' : 'error', $( '<span></span>' ).append(
				$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( s.title, { redirect: 'no' } ) ).text( s.title ),
				document.createTextNode( ronda.msg( 'paginas-ja-existe', parts, canDelete ? '' : ronda.msg( 'paginas-so-quem-pode-eliminar-paginas-pode' ) ) )
			) ) );

			if ( canDelete ) {
				cbDelete.$element.show();
				if ( !trivial( s ) ) {
					$target.append( ronda.ui.message( 'error', $( '<span></span>' ).text(
						ronda.msg( 'paginas-o-destino-nao-e-um-redirecionamento' )
					) ) );
					cbConfirm.$element.find( 'label' ).text( ronda.msg( 'paginas-confirmo-eliminar-destino', s.title ) );
					$confirmRow.toggle( cbDelete.isChecked() );
				}
			}
		}

		if ( s.talk && s.talk.exists && moveTalk ) {
			$target.append( ronda.ui.message( canDelete ? 'highlight' : 'error', $( '<span></span>' ).append(
				$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( s.talk.title, { redirect: 'no' } ) ).text( s.talk.title ),
				document.createTextNode( ronda.msg( 'paginas-tambem-ja-existe', canDelete ? '' : ronda.msg( 'paginas-a-discussao-nao-sera-movida' ) ) )
			) ) );
			if ( canDelete ) {
				cbDeleteTalk.$element.show();
			}
		}
	}

	/** Verifica o destino; reaproveita a verificação em andamento para o mesmo título */
	function check() {
		var d = destination();

		if ( !$title.val().trim() ) {
			showState( null );
			return $.Deferred().reject( 'ronda-invalid-title' ).promise();
		}
		if ( checking && checking.key === d.title + '|' + d.talk ) {
			return checking.promise;
		}

		checking = { key: d.title + '|' + d.talk, promise: checkTarget( d.title, d.talk ) };
		checking.promise.then( showState, function ( code ) {
			showState( null );
			$target.append( ronda.ui.message( 'error', $( '<span></span>' ).text( ronda.msg( 'paginas-destino', errorText( code ) ) ) ) );
		} );
		return checking.promise;
	}

	$title.on( 'blur', check ).on( 'input', function () {
		checking = null;
		showState( null );
	} ).on( 'keydown', function ( e ) {
		// Enter só move direto se o destino estiver livre; se existir, mostra a situação e espera
		if ( e.key === 'Enter' ) {
			e.preventDefault();
			check().then( function ( s ) {
				if ( !s.exists ) {
					submit();
				}
			} );
		}
	} );
	cbDelete.$input.on( 'change', function () {
		$confirmRow.toggle( !!state && state.exists && !trivial( state ) && cbDelete.isChecked() );
	} );
	ronda.ui.onChange( $ns, function () {
		checking = null;
		check();
	} );
	/** "Suprimir da discussão" só faz sentido movendo a discussão e criando o redirecionamento da página */
	function syncTalkSuppress() {
		if ( cbTalkSuppress ) {
			cbTalkSuppress.$element.toggle( cbTalk.isChecked() && cbRedirect.isChecked() );
		}
	}
	if ( cbTalk ) {
		cbTalk.$input.on( 'change', function () {
			syncTalkSuppress();
			showState( state );
		} );
	}
	if ( cbRedirect ) {
		cbRedirect.$input.on( 'change', syncTalkSuppress );
	}

	$content.append( [
		$( '<div class="ronda-row"></div>' ).append(
			$( '<label>' ).attr( 'for', $title.attr( 'id' ) ).text( ronda.msg( 'paginas-novo-titulo' ) ),
			$( '<div class="ronda-move-title"></div>' ).append( $ns, ' ', $title )
		),
		$target,
		reasonFields ? reasonFields.$element : ronda.ui.row( ronda.msg( 'core-motivo' ), $reason ),
		isRootUser && page.talkid ? ronda.ui.message( 'highlight',
			$( '<span></span>' ).text( ronda.msg( 'paginas-a-pagina-de-discussao-do-usuario' ) ) ) : null,
		cbTalk ? cbTalk.$element : null,
		cbRedirect ? cbRedirect.$element : null,
		cbTalkSuppress ? cbTalkSuppress.$element : null,
		cbDelete.$element,
		$confirmRow,
		cbDeleteTalk.$element,
		$progress,
		$log
	].filter( Boolean ) );

	function log( type, text ) {
		$( '<li></li>' ).addClass( type ? 'ui-state-' + type : '' ).text( text ).appendTo( $log );
	}

	function submit() {
		var d = destination(),
			seen = state;

		if ( !ronda.ui.require( $title, !!$title.val().trim() && d.title !== page.title ) ) {
			return;
		}

		ronda.ui.setBusy( $dlg, true );

		// Sempre verifica de novo antes de mover
		checking = null;
		check().then( function ( s ) {
			var tasks = [],
				moveTalk = !!( cbTalk && cbTalk.isChecked() ),
				reason = reasonFields ? reasonFields.value() : $reason.val().trim(),
				talkBlocked = moveTalk && s.talk && s.talk.exists && !( canDelete && cbDeleteTalk.isChecked() ),
				plan, redirectKept;

			// O destino existe, mas a situação mostrada era outra (ou nenhuma): mostra e espera nova confirmação
			if ( s.exists && ( !seen || seen.title !== s.title || !seen.exists || seen.isRedirect !== s.isRedirect ||
				seen.revisions !== s.revisions || seen.redirectTo !== s.redirectTo ) ) {
				ronda.ui.setBusy( $dlg, false );
				mw.notify( ronda.msg( 'paginas-confira-o-destino' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				return;
			}
			if ( s.exists && canDelete && cbDelete.isChecked() && !trivial( s ) && !cbConfirm.isChecked() ) {
				ronda.ui.setBusy( $dlg, false );
				ronda.ui.require( cbConfirm.$element, false );
				mw.notify( ronda.msg( 'paginas-marque-a-confirmacao', s.title ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				return;
			}
			if ( s.exists && !( canDelete && cbDelete.isChecked() ) ) {
				ronda.ui.setBusy( $dlg, false );
				mw.notify( canDelete
					? ronda.msg( 'paginas-o-destino-ja-existe-marque-eliminar' )
					: ronda.msg( 'paginas-o-destino-ja-existe-sem-direito' ),
				{ type: 'warn', title: ronda.msg( 'core-nome' ) } );
				return;
			}

			if ( s.exists ) {
				tasks.push( { critical: true, deletes: true, label: ronda.msg( 'paginas-eliminando-r2', s.title ), fn: function () {
					var task = this;

					return ronda.post( {
						action: 'delete',
						title: s.title,
						reason: ronda.config.move.deleteReason.replace( /\$1/g, ronda.literal( page.title ) )
					} ).then( function () {
						task.done = true;
					} );
				} } );
			}
			if ( moveTalk && s.talk && s.talk.exists && canDelete && cbDeleteTalk.isChecked() ) {
				tasks.push( { critical: true, deletes: true, label: ronda.msg( 'paginas-eliminando-r2', s.talk.title ), fn: function () {
					var task = this;

					return ronda.post( {
						action: 'delete',
						title: s.talk.title,
						reason: ronda.config.move.deleteReason.replace( /\$1/g, ronda.literal( page.talkTitle ) )
					} ).then( function () {
						task.done = true;
					} );
				} } );
			}

			redirectKept = !cbRedirect || cbRedirect.isChecked();
			plan = movePlan( {
				from: page.title,
				to: s.title,
				fromTalk: page.talkTitle,
				toTalk: s.talk && s.talk.title,
				reason: reason,
				moveTalk: moveTalk && !talkBlocked,
				hasTalk: hasTalk,
				redirect: redirectKept,
				talkRedirect: !( cbTalkSuppress && cbTalkSuppress.isChecked() ),
				canSuppress: canSuppress
			} );

			plan.forEach( function ( params, i ) {
				tasks.push( { critical: i === 0, label: ronda.msg( 'paginas-movendo-para', params.from, params.to ), fn: function () {
					return ronda.post( $.extend( {}, params, { watchlist: ronda.config.watchlist, watchlistexpiry: ronda.watchExpiry( 'move' ) } ) );
				} } );
			} );

			if ( talkBlocked ) {
				log( 'highlight', ronda.msg( 'paginas-a-discussao-nao-sera-movida-ja', s.talk.title ) );
			}

			run( tasks, s.title, { from: page.title, to: s.title, ns: ctx.ns, title: ctx.title, redirectKept: redirectKept } );
		}, function () {
			ronda.ui.setBusy( $dlg, false );
		} );
	}

	function run( tasks, newTitle, relink ) {
		ronda.ui.runner( $dlg, $progress, $log, errorText )( tasks, finish );

		function finish( ok, logger, info ) {
			// Repetir a eliminação do destino pede nova conferência dele: aí, é preciso reabrir o Mover
			var retry = tasks.some( function ( t ) {
					return t.deletes && !t.done;
				} ) ? [] : ronda.ui.retryButtons( $dlg ),
				buttons = [ {
				text: ronda.msg( 'paginas-abrir-a-pagina-movida' ),
				'class': retry.length ? '' : 'ui-priority-primary ui-button-blue',
				click: function () {
					location.href = mw.util.getUrl( newTitle );
				}
			} ];

			ronda.ui.notifyFinish( ok, info, ronda.msg( 'paginas-pagina-movida' ), ronda.msg( 'paginas-a-mocao-nao-foi-concluida-veja' ) );
			// Ajustar as ligações para o título antigo (Religar); arquivos e categorias ficam de fora
			if ( ok && ronda.config.move.relink !== false && ronda.relink && relink.ns !== 6 && relink.ns !== 14 ) {
				buttons.push( {
					text: ronda.msg( 'paginas-ajustar-ligacoes' ),
					click: function () {
						ronda.relink.open( relink );
					}
				} );
			}
			$dlg.dialog( 'option', 'buttons', retry.concat( ok ? buttons.concat( [ {
				text: ronda.msg( 'core-fechar' ),
				click: function () {
					ronda.ui.close( $dlg );
				}
			} ] ) : [ {
				text: ronda.msg( 'core-fechar' ),
				click: function () {
					ronda.ui.close( $dlg );
				}
			} ] ) );
		}
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'paginas-mover-titulo', page.title ),
		width: 620,
		content: $content,
		buttons: [ {
			text: ronda.msg( 'paginas-mover-botao' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: submit
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );
}

function open( ctx ) {
	$.when(
		ronda.api.get( {
			action: 'query',
			titles: ctx.page,
			prop: 'info',
			inprop: 'talkid'
		} ),
		ronda.reasons( 'movepage-reason-dropdown', null ).then( null, function () {
			return $.Deferred().resolve( [] ).promise();
		} )
	).then( function ( res, groups ) {
		// mw.Api resolve com ( dados, jqXHR ); $.when junta os dois num array
		var data = res && res.query ? res : res[ 0 ],
			p = data.query.pages[ 0 ],
			names = mw.config.get( 'wgFormattedNamespaces' );

		showForm( ctx, {
			title: p.title,
			talkid: p.talkid,
			talkTitle: talkOf( ctx.ns, ctx.title, names )
		}, groups || [] );
	}, ronda.fail );
}

ronda.registerModule( {
	id: 'mover',
	label: ronda.msg( 'paginas-mover-botao' ),
	title: ronda.msg( 'paginas-mover-esta-pagina-para-outro-titulo' ),
	order: 20,
	isAvailable: function ( ctx ) {
		return ronda.isPageContext( ctx )
			&& ctx.exists
			&& ronda.can( 'move' )
			&& !( ctx.ns === 2 && ctx.title.indexOf( '/' ) === -1 && !ronda.can( 'move-rootuserpages' ) );
	},
	open: open
} );

}( window.ronda ) );

/* ================================================================== *
 * Ferramentas de página portadas do FastButtons:
 * #R, Esboço, Fusão, Busca, PetScan, Informações, Pedido e Não assinou
 * ================================================================== */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

var SIG = '~~' + '~~';

/* ---------------- Funções puras ---------------- */

/** Texto de um redirecionamento (categorias usam {{Redirecionamento de categoria}}) */
function redirectText( ns, target, reason ) {
	if ( ns === 14 ) {
		return '{{Redirecionamento de categoria|' + target.replace( /^(Categoria|Category):/i, '' ) + '|2=' + ( reason || '' ) + '}}';
	}
	return '#REDIRECIONAMENTO [[' + target + ']]';
}

/** Esboço antes das categorias, como no FastButtons */
function addStub( text, template ) {
	var tag = '{{' + template + '}}',
		idx = text.search( /\n+\[\[\s*(?:Categoria|Category)\s*:/i );

	if ( idx === -1 ) {
		return text.replace( /\s*$/, '' ) + '\n\n' + tag;
	}
	return text.slice( 0, idx ) + '\n\n' + tag + text.slice( idx );
}

function hasStub( text ) {
	return /\{\{\s*esboço/i.test( text || '' );
}

/**
 * Pedido a partir do modelo <página de pedidos>/Padrão.
 * @param {string} model Conteúdo do modelo (vazio para "Outro")
 * @param {Object} o { request, target, target2, text, hide }
 */
function buildRequest( model, o ) {
	var value = ( model || '' ).replace( /<\/?includeonly>/g, '' );

	if ( o.request.target === 'free' ) {
		return '== ' + o.target + ' ==\n' + o.text + ' ' + SIG;
	}
	if ( o.hide ) {
		value = value.replace( /\}\}/, '|ocultar=sim}}' );
	}
	if ( o.request.history ) {
		return value
			.replace( /Página 1/i, ronda.literal( o.target ) )
			.replace( /Página 2/i, ronda.literal( o.target2 ) )
			.replace( /Razão/i, ronda.literal( o.text ) );
	}
	return value
		.replace( /(Nome( ou IP)?|página|Exemplo)/i, ronda.literal( o.target ) )
		.replace( /Razão/i, ronda.literal( o.text ) );
}

/** Classe de qualidade a partir das categorias da discussão ("!Artigos de qualidade N sobre …") */
function qualityFromCategories( cats ) {
	var q = null;

	( cats || [] ).some( function ( c ) {
		var m = /!Artigos de qualidade (\w)/.exec( c.title || c );

		if ( m ) {
			q = m[ 1 ] === 'd' ? null : m[ 1 ];
			return true;
		}
		return false;
	} );
	return q;
}

ronda.pageTools = {
	redirectText: redirectText,
	addStub: addStub,
	hasStub: hasStub,
	buildRequest: buildRequest,
	qualityFromCategories: qualityFromCategories
};

/* ---------------- Comuns ---------------- */

function prefixSearch( $input, ns ) {
	$input.autocomplete( {
		minLength: 2,
		source: function ( request, response ) {
			ronda.api.get( {
				action: 'query',
				list: 'prefixsearch',
				pssearch: request.term,
				psnamespace: ns === undefined ? 0 : ns,
				pslimit: 10
			} ).then( function ( data ) {
				response( data.query.prefixsearch.map( function ( r ) {
					return r.title;
				} ) );
			}, function () {
				response( [] );
			} );
		}
	} );
	return $input;
}

function currentText( ctx ) {
	if ( ronda.inEditForm() ) {
		return $.Deferred().resolve( $( '#wpTextbox1' ).val() ).promise();
	}
	return ronda.api.get( {
		action: 'query',
		titles: ctx.page,
		prop: 'revisions',
		rvprop: 'content',
		rvslots: 'main'
	} ).then( function ( data ) {
		var p = data.query.pages[ 0 ];

		return p.revisions ? p.revisions[ 0 ].slots.main.content : '';
	} );
}

function patrolCurrent() {
	var rcid = ronda.patrolRcid();

	return rcid && ronda.can( 'patrol' ) && !ronda.inEditForm()
		? ronda.api.postWithToken( 'patrol', ronda.params( { action: 'patrol', rcid: rcid } ) ).then( null, function () {
			return $.Deferred().resolve().promise();
		} )
		: $.Deferred().resolve().promise();
}

function sep() {
	return ronda.util.sep();
}

/** @param {string[]} [failed] avisos que não saíram: a página não recarrega, para dar tempo de ler */
function done( $dlg, message, url, failed ) {
	mw.notify( message, { type: 'success', title: ronda.msg( 'core-nome' ) } );
	ronda.ui.close( $dlg );
	if ( notSent( failed ) ) {
		return;
	}
	if ( !ronda.inEditForm() ) {
		if ( url ) {
			location.href = url;
		} else {
			location.reload();
		}
	}
}

/* ---------------- #R ---------------- */

var REDIRECT_MODE_KEY = 'ronda-redirecionar-modo',
	REDIRECTS_MAX = 50;

/** Título como o MediaWiki guarda: espaços, sem [[ ]], primeira letra maiúscula */
function plainTitle( t ) {
	t = String( t || '' ).replace( /^\s*\[\[|\]\]\s*$/g, '' ).replace( /_/g, ' ' ).replace( /\s+/g, ' ' ).trim();
	return t.charAt( 0 ).toUpperCase() + t.slice( 1 );
}

/**
 * Títulos digitados (um por linha) para criar redirecionamentos para `page`: sem vazios,
 * sem repetidos e sem a própria página; no máximo REDIRECTS_MAX.
 */
function redirectTitles( raw, page ) {
	var seen = {};

	page = plainTitle( page );
	return String( raw || '' ).split( /\n/ ).map( plainTitle ).filter( function ( t ) {
		if ( !t || t === page || seen[ t ] ) {
			return false;
		}
		seen[ t ] = true;
		return true;
	} ).slice( 0, REDIRECTS_MAX );
}

/** O título sem acentos (para sugerir), ou null se for igual */
function withoutAccents( title ) {
	var t = title.normalize ? title.normalize( 'NFD' ).replace( /[\u0300-\u036f]/g, '' ) : title;

	return t !== title ? t : null;
}

/**
 * Situação de cada título antes de criar: { title, state, target }, com state 'criar',
 * 'ja-redireciona' (já é redirecionamento para a página), 'existe' (página ou outro
 * redirecionamento) ou 'invalido'.
 */
function redirectsPlan( titles, page ) {
	page = plainTitle( page );
	return ronda.api.get( { action: 'query', titles: titles.join( '|' ), prop: 'revisions', rvprop: 'content', rvslots: 'main' } )
		.then( function ( data ) {
			var q = data.query || {},
				byTitle = {},
				norm = {};

			( q.normalized || [] ).forEach( function ( n ) {
				norm[ n.from ] = n.to;
			} );
			( q.pages || [] ).forEach( function ( p ) {
				byTitle[ p.title ] = p;
			} );
			return titles.map( function ( t ) {
				var title = norm[ t ] || t,
					p = byTitle[ title ] || byTitle[ t ],
					target;

				if ( !p || p.invalid ) {
					return { title: t, state: 'invalido' };
				}
				if ( p.missing ) {
					return { title: title, state: 'criar' };
				}
				target = p.revisions ? ronda.move.redirectTarget( p.revisions[ 0 ].slots.main.content ) : null;
				return { title: title, state: target && plainTitle( target ) === page ? 'ja-redireciona' : 'existe', target: target };
			} );
		} );
}

/** Criar redirecionamentos para esta página (o caminho inverso do #R) */
function redirectsHere( ctx ) {
	var page = plainTitle( ctx.page ),
		suggestion = withoutAccents( page ),
		$titles = ronda.ui.textarea( '', ronda.msg( 'paginas-redir-aqui-titulos' ) ),
		$reason = ronda.ui.text( '', ronda.msg( 'paginas-motivo-opcional' ) ),
		$suggest = suggestion ? $( '<div class="ronda-redir-sugestao"></div>' ).append(
			document.createTextNode( ronda.msg( 'paginas-redir-aqui-sugestao' ) + ' ' ),
			$( '<a href="#" role="button"></a>' ).text( suggestion ).on( 'click', function ( e ) {
				var v = $titles.val().replace( /\s+$/, '' );

				e.preventDefault();
				if ( redirectTitles( v, page ).indexOf( suggestion ) === -1 ) {
					$titles.val( ( v ? v + '\n' : '' ) + suggestion ).trigger( 'input' );
				}
			} ) ) : null,
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		$el = $( '<div class="ronda-redir-aqui"></div>' ).append(
			ronda.ui.message( 'highlight', ronda.msg( 'paginas-redir-aqui-info', page, REDIRECTS_MAX ) ),
			ronda.ui.row( ronda.msg( 'paginas-redir-aqui-rotulo' ), $titles ),
			$suggest,
			ronda.ui.row( ronda.msg( 'core-motivo' ), $reason ),
			$progress,
			$log
		);

	function submit( $dlg ) {
		var titles = redirectTitles( $titles.val(), page ),
			reason = $reason.val().trim();

		if ( !ronda.ui.require( $titles, titles.length > 0 ) ) {
			return;
		}
		ronda.ui.setBusy( $dlg, true );
		$log.empty();
		redirectsPlan( titles, page ).then( function ( plan ) {
			var tasks = [];

			plan.forEach( function ( item ) {
				if ( item.state === 'criar' ) {
					tasks.push( { label: item.title, fn: function () {
						return ronda.post( {
							action: 'edit',
							title: item.title,
							text: redirectText( 0, page ),
							summary: 'Redirecionamento: para [[' + page + ']]' + ( reason ? ' — ' + reason : '' ),
							createonly: true,
							watchlist: ronda.creationWatchlist(),
							watchlistexpiry: ronda.watchExpiry( 'tag', ronda.creationWatchlist() )
						} ).then( function () {
							return ronda.msg( 'paginas-redir-aqui-criado' );
						} );
					} } );
					return;
				}
				$( '<li></li>' ).addClass( item.state === 'ja-redireciona' ? '' : 'ui-state-highlight' ).text( item.title + ': ' + (
					item.state === 'ja-redireciona' ? ronda.msg( 'paginas-redir-aqui-ja-redireciona' )
						: item.state === 'invalido' ? ronda.msg( 'paginas-redir-aqui-invalido' )
							: item.target ? ronda.msg( 'paginas-redir-aqui-redireciona-outra', item.target )
								: ronda.msg( 'paginas-redir-aqui-existe' ) ) ).appendTo( $log );
			} );
			if ( !tasks.length ) {
				ronda.ui.setBusy( $dlg, false );
				mw.notify( ronda.msg( 'paginas-redir-aqui-nada' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				return;
			}
			ronda.ui.runner( $dlg, $progress, $log, function ( code, data ) {
				return ronda.errorText( code, data, { articleexists: ronda.msg( 'paginas-a-pagina-ja-existe' ) } );
			} )( tasks, function ( ok, logger, info ) {
				ronda.ui.notifyFinish( ok, info, ronda.msg( 'paginas-redir-aqui-feito', tasks.length - info.failed ),
					ronda.msg( 'core-concluido-com-falhas', info.failed ) );
				ronda.ui.finishButtons( $dlg, ok, [ {
					text: ronda.msg( 'paginas-redir-aqui-ver' ),
					'class': info.failed ? '' : 'ui-priority-primary ui-button-blue',
					click: function () {
						window.open( mw.util.getUrl( 'Especial:Páginas afluentes/' + page, { hidelinks: 1, hidetrans: 1 } ), '_blank' );
					}
				} ] );
			} );
		}, function ( code, data ) {
			ronda.ui.setBusy( $dlg, false );
			ronda.fail( code, data );
		} );
	}

	return { $element: $el, submit: submit, $focus: $titles };
}

ronda.redirects = { titles: redirectTitles, plan: redirectsPlan, withoutAccents: withoutAccents };

function openRedirect( ctx ) {
	var isCat = ctx.ns === 14,
		// Página que existe e não é redirecionamento: dá para criar redirecionamentos para ela
		both = ctx.exists && !ctx.isRedirect && !isCat && !ronda.inEditForm(),
		mode = both ? ronda.ui.radios( [
			[ 'para', ronda.msg( 'paginas-redir-modo-para' ) ],
			[ 'aqui', ronda.msg( 'paginas-redir-modo-aqui', plainTitle( ctx.page ) ) ]
		], mw.storage.get( REDIRECT_MODE_KEY ) === 'aqui' && !ctx.prefill ? 'aqui' : 'para' ) : null,
		here = both ? redirectsHere( ctx ) : null,
		$target = prefixSearch( ronda.ui.text( ctx.prefill || '', ronda.msg( 'paginas-pagina-de-destino' ) ), ctx.ns ),
		$reason = ronda.ui.text( '', isCat ? ronda.msg( 'paginas-motivo-obrigatorio-em-categorias' ) : ronda.msg( 'paginas-motivo-opcional' ) ),
		$to = $( '<div class="ronda-redir-para"></div>' ).append(
			ctx.exists ? ronda.ui.message( 'highlight', ronda.msg( 'paginas-todo-o-conteudo-atual-da-pagina' ) ) : null,
			ronda.ui.row( ronda.msg( 'paginas-redirecionar-para' ), $target ),
			ronda.ui.row( ronda.msg( 'core-motivo' ), $reason )
		),
		$dlg;

	function submit() {
		var target = $target.val().trim(),
			reason = $reason.val().trim(),
			ok = ronda.ui.require( $target, !!target && target !== ctx.page );

		ok = ronda.ui.require( $reason, !isCat || !!reason ) && ok;
		if ( !ok ) {
			return;
		}

		var params = {
				text: redirectText( ctx.ns, target, reason ),
				summary: 'Redirecionamento: para [[' + target + ']]' + ( reason ? ' — ' + reason : '' ),
				watchlist: ronda.config.watchlist,
				watchlistexpiry: ronda.watchExpiry( 'tag' )
			},
			edit = ctx.exists || ronda.inEditForm()
				? ronda.editPage( ctx.page, function () {
					return ronda.params( params );
				} )
				: ronda.post( $.extend( {}, params, { action: 'edit', title: ctx.page, createonly: true,
					watchlist: ronda.creationWatchlist(),
					watchlistexpiry: ronda.watchExpiry( 'tag', ronda.creationWatchlist() ) } ) );

		ronda.ui.setBusy( $dlg, true );
		// Patrulha só depois que a edição deu certo
		edit.then( patrolCurrent ).then( function () {
			done( $dlg, ronda.msg( 'paginas-redirecionamento-feito' ), mw.util.getUrl( ctx.page, { redirect: 'no' } ) );
		}, function ( code, data ) {
			ronda.ui.setBusy( $dlg, false );
			ronda.fail( code, data );
		} );
	}

	function preview() {
		var target = $target.val().trim();

		if ( ronda.ui.require( $target, !!target && target !== ctx.page ) ) {
			ronda.ui.previewEdit( ctx.page, redirectText( ctx.ns, target, $reason.val().trim() ) );
		}
	}

	function cancel() {
		ronda.ui.close( $dlg );
	}

	/** Botões e campos conforme o modo: transformar esta página ou criar redirecionamentos para ela */
	function showMode() {
		var toHere = mode && mode.value() === 'aqui';

		$to.toggle( !toHere );
		if ( here ) {
			here.$element.toggle( toHere );
		}
		$dlg.dialog( 'option', 'title', toHere ? ronda.msg( 'paginas-redir-aqui-titulo', plainTitle( ctx.page ) ) : '#R — ' + ctx.page );
		$dlg.dialog( 'option', 'buttons', toHere ? [
			{ text: ronda.msg( 'paginas-redir-aqui-botao' ), 'class': 'ui-priority-primary ui-button-blue', click: function () {
				here.submit( $dlg );
			} },
			{ text: ronda.msg( 'core-cancelar' ), click: cancel }
		] : [
			{ text: ronda.msg( 'paginas-redirecionar' ), 'class': 'ui-priority-primary ui-button-blue', click: submit },
			{ text: ronda.msg( 'core-previa-botao' ), click: preview },
			{ text: ronda.msg( 'core-cancelar' ), click: cancel }
		] );
		ronda.ui.primaryHint( $dlg );
		( toHere ? here.$focus : $target ).trigger( 'focus' );
	}

	$dlg = ronda.ui.dialog( {
		title: '#R — ' + ctx.page,
		width: 520,
		content: $( '<div></div>' ).append(
			mode ? ronda.ui.row( ronda.msg( 'paginas-redir-modo' ), mode.$element ) : null,
			$to,
			here ? here.$element : null
		),
		buttons: [ { text: ronda.msg( 'paginas-redirecionar' ), 'class': 'ui-priority-primary ui-button-blue', click: submit },
			{ text: ronda.msg( 'core-previa-botao' ), click: preview },
			{ text: ronda.msg( 'core-cancelar' ), click: cancel } ]
	} );
	if ( mode ) {
		mode.onChange( function () {
			mw.storage.set( REDIRECT_MODE_KEY, mode.value() );
			showMode();
		} );
		showMode();
	}
}

/* ---------------- Esboço ---------------- */

function openStub( ctx ) {
	currentText( ctx ).then( function ( text ) {
		var $theme = ronda.ui.text( '', ronda.msg( 'paginas-tema-ex-biografia-geografia-vazio-esboco' ) ),
			$dlg;

		if ( hasStub( text ) ) {
			mw.notify( ronda.msg( 'paginas-ja-existe-um-esboco-nesta-pagina' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}

		$theme.autocomplete( {
			minLength: 1,
			source: function ( request, response ) {
				ronda.api.get( {
					action: 'query',
					list: 'allpages',
					apnamespace: 10,
					apprefix: 'Esboço-' + request.term,
					aplimit: 15
				} ).then( function ( data ) {
					response( data.query.allpages.map( function ( p ) {
						return p.title.replace( /^[^:]+:Esboço-/, '' );
					} ) );
				}, function () {
					response( [] );
				} );
			}
		} );

		function submit() {
			var theme = $theme.val().trim(),
				template = theme ? 'Esboço-' + theme : 'Esboço';

			ronda.ui.setBusy( $dlg, true );
			ronda.editPage( ctx.page, function ( rev ) {
				if ( hasStub( rev.content ) ) {
					return $.Deferred().reject( 'ronda-stub-exists' ).promise();
				}
				return ronda.params( {
					text: addStub( rev.content, template ),
					summary: 'Marcação: ' + ronda.tpl( template ),
					minor: true,
					nocreate: true,
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'tag' )
				} );
			} ).then( patrolCurrent ).then( function () {
				done( $dlg, ronda.msg( 'paginas-esboco-adicionado' ) );
			}, function ( code, data ) {
				ronda.ui.setBusy( $dlg, false );
				if ( code === 'ronda-stub-exists' ) {
					mw.notify( ronda.msg( 'paginas-ja-existe-um-esboco-nesta-pagina' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				} else {
					ronda.fail( code, data );
				}
			} );
		}

		$theme.on( 'keydown', function ( e ) {
			if ( e.key === 'Enter' && !$theme.autocomplete( 'widget' ).is( ':visible' ) ) {
				submit();
			}
		} );

		$dlg = ronda.ui.dialog( {
			title: ronda.msg( 'paginas-esboco-titulo', ctx.page ),
			width: 480,
			content: ronda.ui.row( 'Esboço-', $theme ),
			buttons: [ { text: ronda.msg( 'paginas-marcar' ), 'class': 'ui-priority-primary ui-button-blue', click: submit },
				{ text: ronda.msg( 'core-previa-botao' ), click: function () {
					var theme = $theme.val().trim();

					ronda.ui.previewEdit( ctx.page, addStub( text, theme ? 'Esboço-' + theme : 'Esboço' ) );
				} },
				{ text: ronda.msg( 'core-cancelar' ), click: function () {
					ronda.ui.close( $dlg );
				} } ]
		} );
	}, ronda.fail );
}

/* ---------------- Fusão ---------------- */

function openMerge( ctx ) {
	var $page1 = prefixSearch( ronda.ui.text( ctx.page, ronda.msg( 'paginas-pagina-que-permanecera' ) ), ctx.ns ),
		$page2 = prefixSearch( ronda.ui.text( ctx.prefill || '', ronda.msg( 'paginas-pagina-que-sera-fundida-com-a' ) ), ctx.ns ),
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		$dlg, run;

	function tag( title, code ) {
		return ronda.api.get( { action: 'query', titles: title, prop: 'info', list: 'embeddedin', eititle: title, eilimit: 1 } )
			.then( function ( data ) {
				var p = data.query.pages[ 0 ],
					page = { ns: p.ns, title: p.title, transcluded: !!( data.query.embeddedin || [] ).length },
					tpl = '{{subst:' + code + '}}';

				if ( p.missing ) {
					return $.Deferred().reject( 'missingtitle' ).promise();
				}
				return ronda.editPage( p.title, function ( rev ) {
					return ronda.params( {
						text: ( ronda.useNoinclude( page ) ? '<noinclude>' + tpl + '</noinclude>' : tpl ) + '\n' + rev.content,
						summary: 'Fusão: proposta com [[' + code.split( '|' )[ 1 ] + ']]',
						nocreate: true,
						watchlist: ronda.config.watchlist,
						watchlistexpiry: ronda.watchExpiry( 'tag' )
					} );
				} );
			} );
	}

	function submit() {
		var p1 = $page1.val().trim(),
			p2 = $page2.val().trim(),
			ok = ronda.ui.require( $page1, !!p1 );

		ok = ronda.ui.require( $page2, !!p2 && p2 !== p1 ) && ok;
		if ( !ok ) {
			return;
		}

		run( [
			{ critical: true, label: ronda.msg( 'paginas-marcando-f-de', p1 ), fn: function () {
				return tag( p1, 'f-de|' + p2 );
			} },
			{ label: ronda.msg( 'paginas-marcando-f-com', p2 ), fn: function () {
				return tag( p2, 'f-com|' + p1 );
			} }
		], function ( ok, logger, info ) {
			ronda.ui.notifyFinish( ok, info, ronda.msg( 'paginas-proposta-de-fusao-adicionada' ), ronda.msg( 'paginas-a-proposta-nao-foi-concluida-veja' ) );
			ronda.ui.finishButtons( $dlg, ok );
		} );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'paginas-fusao' ),
		width: 520,
		content: $( '<div></div>' ).append(
			ronda.ui.row( ronda.msg( 'paginas-pagina-que-permanecera' ), $page1 ),
			ronda.ui.row( ronda.msg( 'paginas-pagina-que-sera-fundida-com-a' ), $page2 ),
			$progress, $log
		),
		buttons: [ { text: ronda.msg( 'paginas-propor-fusao' ), 'class': 'ui-priority-primary ui-button-blue', click: submit },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
	run = ronda.ui.runner( $dlg, $progress, $log );
}

/* ---------------- Busca e PetScan ---------------- */

function linkList( $panel, label, items ) {
	var $line = $( '<div class="ronda-up-line"></div>' ).append( document.createTextNode( label + ': ' ) );

	items.forEach( function ( it, i ) {
		$line.append( i ? sep() : '', $( '<a target="_blank" rel="noopener"></a>' ).attr( { href: it.href, title: it.title } ).text( it.label ) );
	} );
	$panel.append( $line );
}

function openSearch( ctx ) {
	var term = encodeURIComponent( ctx.title.indexOf( ' ' ) !== -1 ? '"' + ctx.title + '"' : ctx.title );

	ronda.ui.togglePanel( 'busca', function ( $panel ) {
		linkList( $panel, ronda.msg( 'paginas-buscar-fontes' ), ronda.catalog.search.map( function ( s ) {
			return { label: s.label, title: s.title, href: s.url + term };
		} ) );
	} );
}

/**
 * Endereço de uma consulta do PetScan na categoria.
 * @param {Object} o { category, depth, ns: 'artigos' | 'anexos' | 'categorias' | 'todos', redirects, params }
 */
function petscanUrl( o ) {
	var q = {
			language: mw.config.get( 'wgContentLanguage' ),
			project: 'wikipedia',
			interface_language: mw.config.get( 'wgUserLanguage' ),
			categories: o.category,
			depth: o.depth,
			show_redirects: o.redirects ? 'both' : 'no',
			format: 'html',
			doit: 1
		},
		NS = { artigos: [ 0 ], anexos: [ 0, 102 ], categorias: [ 14 ], todos: [ 0, 1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15, 100, 101, 102, 103, 104, 105 ] };

	( NS[ o.ns ] || NS.artigos ).forEach( function ( n ) {
		q[ 'ns[' + n + ']' ] = 1;
	} );
	return 'https://petscan.wmcloud.org/?' + $.param( $.extend( q, o.params ) );
}

ronda.petscanUrl = petscanUrl;

function openPetScan( ctx ) {
	ronda.ui.togglePanel( 'petscan', function ( $panel ) {
		var $depth = $( '<select class="ronda-level"></select>' ),
			$ns = $( '<select class="ronda-level"></select>' ),
			cbRedirects = ronda.ui.checkbox( ronda.msg( 'paginas-petscan-redirecionamentos' ), false ),
			$links = $( '<div></div>' ),
			GROUPS = [ [ 'manutencao', ronda.msg( 'paginas-petscan-grupo-manutencao' ) ], [ 'tamanho', ronda.msg( 'paginas-petscan-grupo-tamanho' ) ],
				[ 'dados', ronda.msg( 'paginas-petscan-grupo-dados' ) ], [ 'tempo', ronda.msg( 'paginas-petscan-grupo-tempo' ) ] ];

		[ 0, 1, 2, 3, 4, 5 ].forEach( function ( d ) {
			$( '<option></option>' ).val( d ).text( d === 0 ? ronda.msg( 'paginas-petscan-so-esta' ) : ronda.msg( 'paginas-petscan-niveis', d ) ).appendTo( $depth );
		} );
		$depth.val( '1' );
		[ [ 'artigos', ronda.msg( 'paginas-petscan-ns-artigos' ) ], [ 'anexos', ronda.msg( 'paginas-petscan-ns-anexos' ) ],
			[ 'categorias', ronda.msg( 'paginas-petscan-ns-categorias' ) ], [ 'todos', ronda.msg( 'paginas-petscan-ns-todos' ) ] ].forEach( function ( o ) {
			$( '<option></option>' ).val( o[ 0 ] ).text( o[ 1 ] ).appendTo( $ns );
		} );

		/** Refaz os links com as escolhas atuais (subcategorias, domínios, redirecionamentos) */
		function render() {
			var now = Date.now();

			$links.empty();
			GROUPS.forEach( function ( g ) {
				var items = ronda.catalog.petscan.filter( function ( s ) {
					return ( s.group || 'manutencao' ) === g[ 0 ];
				} );

				if ( items.length ) {
					linkList( $links, g[ 1 ], items.map( function ( s ) {
						return { label: s.label, title: s.title, href: petscanUrl( {
							category: ctx.title, depth: Number( $depth.val() ), ns: $ns.val(), redirects: cbRedirects.isChecked(),
							params: typeof s.params === 'function' ? s.params( now ) : s.params
						} ) };
					} ) );
				}
			} );
		}

		$depth.add( $ns ).on( 'change', render );
		cbRedirects.$input.on( 'change', render );
		$panel.append( $( '<div class="ronda-up-line ronda-petscan-opcoes"></div>' ).append(
			document.createTextNode( ronda.msg( 'paginas-petscan-subcategorias' ) + ' ' ), $depth, ' ',
			document.createTextNode( ronda.msg( 'paginas-petscan-dominios' ) + ' ' ), $ns, ' ', cbRedirects.$element ), $links );
		render();
	} );
}

/* ---------------- Informações ---------------- */

function formatDateTime( ts ) {
	return new Date( ts ).toLocaleString( 'pt-BR', { dateStyle: 'short', timeStyle: 'short' } );
}

/* ---------------- Informações ---------------- */

var PROTECT_LEVELS = {
		autoconfirmed: 'autoconfirmados',
		extendedconfirmed: 'autoconfirmados estendidos',
		editautoreviewprotected: 'autorrevisores',
		sysop: 'administradores'
	},
	PROTECT_TYPES = { edit: 'edição', move: 'moção', create: 'criação', upload: 'carregamento' };

/** Proteções em texto: "edição: administradores (até 01/02/2027)" */
function protectionText( list ) {
	return ( list || [] ).map( function ( p ) {
		return ( PROTECT_TYPES[ p.type ] || p.type ) + ': ' + ( PROTECT_LEVELS[ p.level ] || p.level ) +
			( /^infinit/.test( p.expiry || '' ) ? ' (sem prazo)' : ' (até ' + new Date( p.expiry ).toLocaleDateString( 'pt-BR' ) + ')' ) +
			( p.source ? ' (cascata de ' + p.source + ')' : '' );
	} );
}

/** Visualizações dos últimos 30 dias (API REST de métricas); null se não der */
function pageviews( title ) {
	var end = new Date( Date.now() - 864e5 ),
		start = new Date( end.getTime() - 29 * 864e5 ),
		day = function ( d ) {
			return d.toISOString().slice( 0, 10 ).replace( /-/g, '' );
		};

	return $.ajax( {
		url: 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/pt.wikipedia.org/all-access/user/' +
			encodeURIComponent( title.replace( / /g, '_' ) ) + '/daily/' + day( start ) + '/' + day( end ),
		dataType: 'json'
	} ).then( function ( d ) {
		return ( d.items || [] ).reduce( function ( n, i ) {
			return n + ( i.views || 0 );
		}, 0 );
	}, function ( xhr ) {
		// 404 = nenhuma visualização registrada no período
		return $.Deferred().resolve( xhr && xhr.status === 404 ? 0 : null ).promise();
	} );
}

/* ---------------- Qualidade automática ----------------
 *
 * Incorporado do script Usuário:Little Sunshine/Scripts/AvalicaoAutomatica.js
 * (QualidadeFeedback): verifica os critérios do quadro "Parâmetros de qualidade"
 * (níveis 2 a 6) a partir do wikitexto, das predefinições transcluídas e, quando o
 * painel é aberto na própria página, das referências e imagens exibidas. As
 * contagens são estimativas; a avaliação oficial continua sendo dos editores.
 */
var QF = {
	categoriaAvisos: 'Categoria:!Avisos para artigos com problemas',
	profundidade: 3,
	cacheAvisos: 24 * 60 * 60,
	cacheResultado: 30 * 24 * 60 * 60,
	larguraMinImagem: 60,
	bytesMinParagrafo: 100,
	bytesMaxParagrafo: 2500,
	predQ2: [ 'Contexto', 'Reciclagem', 'Reciclar-sobre' ],
	predQ3Extra: [ 'Esboço', 'Wikificação', 'Revisão' ],
	predBom: [ 'Artigo bom' ],
	predDestacado: [ 'Artigo destacado' ],
	regexRef: /<ref[\s>\/]|\{\{\s*(?:sfn|sfnp|harvnb|harv|efn)\s*[|}]/i
};

function qfBytes( s ) {
	return unescape( encodeURIComponent( s ) ).length;
}

function qfFmt( n ) {
	return Number( n ).toLocaleString( 'pt-BR' );
}

function qfRemoverRepetido( texto, re ) {
	var anterior, i = 0;

	do {
		anterior = texto;
		texto = texto.replace( re, '' );
	} while ( texto !== anterior && ++i < 30 );
	return texto;
}

function qfProsa( texto ) {
	texto = qfRemoverRepetido( texto, /\{\{[^{}]*\}\}/g );
	texto = texto.replace( /^\{\|[\s\S]*?^\|\}/gm, '' );
	return texto.replace( /<ref[^>]*\/>/gi, '' ).replace( /<ref[^>]*>[\s\S]*?<\/ref>/gi, '' );
}

/** Seções, parágrafos (≥ 100 bytes), maior parágrafo e seções sem referência */
function qfTexto( wt ) {
	var limpo = wt.replace( /<!--[\s\S]*?-->/g, '' )
			.replace( /<(gallery|pre|syntaxhighlight|source|math|timeline|imagemap|score)\b[^>]*>[\s\S]*?<\/\1>/gi, '' ),
		secoes = [ { nivel: 0, titulo: 'introdução', linhas: [] } ],
		r = { n2: 0, n3: 0, paragrafos: 0, maxPar: 0, secaoMaiorPar: '', semRef: [] };

	limpo.split( '\n' ).forEach( function ( linha ) {
		var m = linha.match( /^(={1,6})\s*(.+?)\s*\1\s*$/ );

		if ( m ) {
			secoes.push( { nivel: m[ 1 ].length, titulo: m[ 2 ], linhas: [] } );
		} else {
			secoes[ secoes.length - 1 ].linhas.push( linha );
		}
	} );

	secoes.forEach( function ( sec ) {
		var bruto = sec.linhas.join( '\n' ),
			validos = 0;

		if ( sec.nivel === 2 ) {
			r.n2++;
		}
		if ( sec.nivel === 3 ) {
			r.n3++;
		}
		qfProsa( bruto ).split( /\n\s*\n/ ).map( function ( b ) {
			return b.trim();
		} ).filter( function ( b ) {
			return b && !/^[*#:;|!]/.test( b ) && !/^\{\|/.test( b ) &&
				!/^\[\[\s*(Categoria|Category|Ficheiro|File|Imagem|Image|Arquivo)\s*:[^\n]*\]\]$/i.test( b );
		} ).forEach( function ( b ) {
			var tam = qfBytes( b );

			if ( tam > r.maxPar ) {
				r.maxPar = tam;
				r.secaoMaiorPar = sec.titulo;
			}
			if ( tam >= QF.bytesMinParagrafo ) {
				validos++;
			}
		} );
		r.paragrafos += validos;
		if ( sec.nivel > 0 && validos > 1 && !QF.regexRef.test( bruto ) ) {
			r.semRef.push( sec.titulo );
		}
	} );
	r.secoes = r.n2 + Math.floor( r.n3 / 5 );
	return r;
}

/** Ligações internas do wikitexto, exceto ficheiros, categorias e interwikis */
function qfLigacoes( wt ) {
	var t = wt.replace( /<!--[\s\S]*?-->/g, '' ),
		re = /\[\[([^\[\]|\n]+)/g,
		ignorar = /^(Ficheiro|File|Imagem|Image|Arquivo|Categoria|Category)\s*:/i,
		interwiki = /^(?:[a-z]{2,3}|[a-z]{2,3}-[a-z]+|commons|wikt|wikisource|wikidata|d|w|c|s|b|q|v|n)\s*:/i,
		m, alvo, n = 0;

	while ( ( m = re.exec( t ) ) !== null ) {
		alvo = m[ 1 ].trim();
		if ( alvo && alvo.charAt( 0 ) !== '#' && !ignorar.test( alvo ) && !interwiki.test( alvo ) ) {
			n++;
		}
	}
	return n;
}

/** Referências e imagens no wikitexto, quando a página exibida não serve para contar */
function qfContagemTexto( wt ) {
	var t = wt.replace( /<!--[\s\S]*?-->/g, '' ),
		refs = ( t.match( /<ref(?:\s[^>]*[^\/])?>|\{\{\s*(?:sfn|sfnp|efn)\s*\|/gi ) || [] ).length,
		imgs = ( t.match( /\[\[\s*(?:Ficheiro|File|Imagem|Image|Arquivo)\s*:/gi ) || [] ).length +
			( t.match( /\|\s*(?:imagem|image|foto)\s*=\s*[^|\n{}]+\.(?:jpe?g|png|svg|gif|tiff?|webp)/gi ) || [] ).length;

	return { refs: refs, imagens: imgs };
}

/** Referências e imagens renderizadas no corpo do artigo (só na própria página, na versão atual) */
function qfContagemPagina() {
	var n = 0;

	$( '#mw-content-text .mw-parser-output img' ).each( function () {
		var $i = $( this );

		if ( !$i.closest( '.navbox,.navbar,.ambox,.metadata,.mbox-small,.noprint,.reference,.hatnote,.mw-editsection,.sistersitebox' ).length &&
			( parseInt( $i.attr( 'width' ), 10 ) || 0 ) >= QF.larguraMinImagem ) {
			n++;
		}
	} );
	return { refs: $( '#mw-content-text ol.references > li' ).length, imagens: n };
}

/**
 * Avalia os critérios.
 * @param {Object} art { content, size, templates: [ 'Predefinição:…' ] }
 * @param {Object} avisos Títulos das predefinições de aviso, como chaves
 * @param {Object} cont { refs, imagens, aproximado }
 * @return {Object} { estimado, alvo, niveis: [ { n, ok, itens: [ { nome, atual, meta, ok } ] } ], aproximado }
 */
function avaliarQualidade( art, avisos, cont ) {
	var P = ( mw.config.get( 'wgFormattedNamespaces' ) || {} )[ 10 ] + ':',
		tem = {},
		t = qfTexto( art.content ),
		links = qfLigacoes( art.content ),
		niveis, estimado, alvo, maior, secoes;

	art.templates.forEach( function ( x ) {
		tem[ x ] = true;
	} );

	function presentes( nomes ) {
		return nomes.filter( function ( n ) {
			return tem[ P + n ];
		} );
	}
	function item( nome, atual, meta, ok ) {
		return { nome: nome, atual: String( atual ), meta: meta, ok: !!ok };
	}
	function lista( l ) {
		return l.length ? 'presentes: ' + l.join( ', ' ) : 'nenhuma';
	}
	function todos( l ) {
		return l.every( function ( i ) {
			return i.ok;
		} );
	}

	var q2Tpl = presentes( QF.predQ2 ),
		q3Tpl = presentes( QF.predQ2.concat( QF.predQ3Extra ) ),
		avisoTpl = art.templates.filter( function ( x ) {
			return avisos[ x ];
		} ).map( function ( x ) {
			return x.slice( P.length );
		} ),
		bom = presentes( QF.predBom ).length > 0,
		dest = presentes( QF.predDestacado ).length > 0;

	maior = item( 'Parágrafo mais longo', qfFmt( t.maxPar ) + ' B' + ( t.maxPar > QF.bytesMaxParagrafo ? ' (em: ' + t.secaoMaiorPar + ')' : '' ),
		'≤ ' + qfFmt( QF.bytesMaxParagrafo ) + ' B', t.maxPar <= QF.bytesMaxParagrafo );
	secoes = t.secoes + ' (' + t.n2 + ' de nível 2, ' + t.n3 + ' de nível 3)';

	niveis = [
		{ n: 2, itens: [
			item( 'Tamanho e referências', qfFmt( art.size ) + ' B, ' + cont.refs + ' ref.', '≥ 2 000 B com ≥ 1 ref., ou ≥ 8 000 B',
				art.size >= 8000 || ( art.size >= 2000 && cont.refs >= 1 ) ),
			item( 'Ligações internas', qfFmt( links ), '≥ 10', links >= 10 ),
			item( 'Parágrafos (≥ 100 B)', t.paragrafos, '≥ 5', t.paragrafos >= 5 ),
			maior,
			item( 'Predefinições proibidas (contexto, reciclagem, reciclar-sobre)', lista( q2Tpl ), 'nenhuma', !q2Tpl.length )
		] },
		{ n: 3, itens: [
			item( 'Tamanho', qfFmt( art.size ) + ' B', '≥ 12 000 B', art.size >= 12000 ),
			item( 'Referências', cont.refs, '≥ 5', cont.refs >= 5 ),
			item( 'Ligações internas', qfFmt( links ), '≥ 30', links >= 30 ),
			item( 'Seções (nível 2 + 1 a cada 5 de nível 3)', secoes, '≥ 3', t.secoes >= 3 ),
			item( 'Imagens', cont.imagens, '≥ 1', cont.imagens >= 1 ),
			maior,
			item( 'Predefinições proibidas (nível 2 + esboço, wikificação, revisão)', lista( q3Tpl ), 'nenhuma', !q3Tpl.length )
		] },
		{ n: 4, itens: [
			item( 'Tamanho', qfFmt( art.size ) + ' B', '≥ 20 000 B', art.size >= 20000 ),
			item( 'Referências', cont.refs, '≥ 10', cont.refs >= 10 ),
			item( 'Ligações internas', qfFmt( links ), '≥ 50', links >= 50 ),
			item( 'Seções (nível 2 + 1 a cada 5 de nível 3)', secoes, '≥ 5', t.secoes >= 5 ),
			item( 'Imagens', cont.imagens, '≥ 2', cont.imagens >= 2 ),
			maior,
			item( 'Predefinições de aviso de "artigo com problemas"', lista( avisoTpl ), 'nenhuma', !avisoTpl.length ),
			item( 'Referências em todas as seções com mais de um parágrafo',
				t.semRef.length ? 'sem referência em: ' + t.semRef.join( '; ' ) : 'todas com referência', 'todas', !t.semRef.length )
		] },
		{ n: 5, itens: [ item( 'Predefinição "Artigo bom" (aprovado na EAD)', bom ? 'presente' : 'ausente', 'presente', bom ) ] },
		{ n: 6, itens: [ item( 'Predefinição "Artigo destacado" (aprovado na EAD)', dest ? 'presente' : 'ausente', 'presente', dest ) ] }
	];
	niveis.forEach( function ( nv ) {
		nv.ok = todos( nv.itens );
	} );

	estimado = 1;
	if ( dest ) {
		estimado = 6;
	} else if ( bom ) {
		estimado = 5;
	} else {
		[ 2, 3, 4 ].forEach( function ( n ) {
			if ( niveis[ n - 2 ].ok ) {
				estimado = n;
			}
		} );
	}
	alvo = estimado < 4 ? estimado + 1 : null;
	return { estimado: estimado, alvo: alvo, niveis: niveis, aproximado: !!cont.aproximado };
}

/** Itens que faltam para o próximo nível (vazio se já está no 4 ou acima) */
function qfFaltam( res ) {
	return res.alvo ? res.niveis[ res.alvo - 2 ].itens.filter( function ( i ) {
		return !i.ok;
	} ) : [];
}

ronda.quality = { avaliar: avaliarQualidade, texto: qfTexto, ligacoes: qfLigacoes, contagemTexto: qfContagemTexto, faltam: qfFaltam };

/** Predefinições de aviso (categoria e subcategorias), guardadas por um dia */
function qfAvisos() {
	var KEY = 'ronda-qualidade-avisos',
		cache = mw.storage.getObject( KEY ),
		titulos = {},
		visitadas = {};

	if ( cache && cache.length ) {
		cache.forEach( function ( x ) {
			titulos[ x ] = true;
		} );
		return $.Deferred().resolve( titulos ).promise();
	}

	function listar( cat, tipo, cont, out ) {
		return ronda.api.get( $.extend( { action: 'query', list: 'categorymembers', cmtitle: cat, cmtype: tipo, cmlimit: 'max' }, cont ) )
			.then( function ( r ) {
				( r.query.categorymembers || [] ).forEach( function ( x ) {
					out.push( x.title );
				} );
				return r[ 'continue' ] ? listar( cat, tipo, r[ 'continue' ], out ) : out;
			} );
	}
	function percorrer( cat, prof ) {
		if ( visitadas[ cat ] ) {
			return $.Deferred().resolve().promise();
		}
		visitadas[ cat ] = true;
		return listar( cat, 'page', {}, [] ).then( function ( pags ) {
			pags.forEach( function ( x ) {
				titulos[ x ] = true;
			} );
			return prof > 0 ? listar( cat, 'subcat', {}, [] ).then( function ( subs ) {
				return subs.reduce( function ( p, sub ) {
					return p.then( function () {
						return percorrer( sub, prof - 1 );
					} );
				}, $.Deferred().resolve().promise() );
			} ) : null;
		} );
	}

	return percorrer( QF.categoriaAvisos, QF.profundidade ).then( function () {
		mw.storage.setObject( KEY, Object.keys( titulos ), QF.cacheAvisos );
		return titulos;
	} );
}

/** Wikitexto, tamanho e todas as predefinições transcluídas da versão atual */
function qfArtigo( page, cont, out ) {
	out = out || { content: '', size: 0, templates: [] };
	return ronda.api.get( $.extend( { action: 'query', titles: page, prop: 'revisions|templates',
		rvprop: 'content|size', rvslots: 'main', tllimit: 'max' }, cont ) ).then( function ( r ) {
		var p = ( r.query.pages || [] )[ 0 ] || {};

		if ( p.revisions && p.revisions[ 0 ] ) {
			out.content = p.revisions[ 0 ].slots.main.content;
			out.size = p.revisions[ 0 ].size;
		}
		( p.templates || [] ).forEach( function ( t ) {
			out.templates.push( t.title );
		} );
		return r[ 'continue' ] ? qfArtigo( page, r[ 'continue' ], out ) : out;
	} );
}

/**
 * Qualidade automática de um artigo, por revisão (guardada por 30 dias).
 * Referências e imagens vêm da página exibida quando ela é a versão atual;
 * fora dela (diff, histórico, versão antiga), são estimadas pelo wikitexto.
 */
function autoQuality( ctx, revid ) {
	var key = 'ronda-qualidade:' + ctx.page,
		naPagina = ctx.type === 'view' && mw.config.get( 'wgRevisionId' ) === revid,
		cache = mw.storage.getObject( key );

	if ( cache && cache.rev === revid && cache.res && ( !cache.res.aproximado || !naPagina ) ) {
		return $.Deferred().resolve( cache.res ).promise();
	}
	return $.when( qfArtigo( ctx.page ), qfAvisos() ).then( function ( art, avisos ) {
		var cont = naPagina ? qfContagemPagina() : $.extend( { aproximado: true }, qfContagemTexto( art.content ) ),
			res = avaliarQualidade( art, avisos, cont );

		mw.storage.setObject( key, { rev: revid, res: res }, QF.cacheResultado );
		return res;
	} ).then( null, function () {
		return $.Deferred().resolve( null ).promise();
	} );
}

/** Janela com todos os critérios, nível a nível */
function showQuality( res ) {
	var $box = $( '<div class="ronda-qf"></div>' );

	$box.append( $( '<p></p>' ).append( ronda.msg( 'paginas-qualidade-estimada' ) + ': ', $( '<b class="ronda-qf-nivel"></b>' ).text( res.estimado ) ) );
	res.niveis.forEach( function ( nv ) {
		var $t = $( '<table></table>' ),
			$d = $( '<details></details>' ).append( $( '<summary></summary>' ).append(
				$( '<span></span>' ).addClass( nv.ok ? 'ronda-ok' : 'ronda-bad' ).text( nv.ok ? '✔ ' : '✖ ' ),
				ronda.msg( 'paginas-qualidade-nivel', nv.n ) ) );

		if ( nv.n === res.alvo ) {
			$d.attr( 'open', 'open' );
		}
		nv.itens.forEach( function ( i ) {
			$t.append( $( '<tr></tr>' ).append(
				$( '<td></td>' ).append( $( '<span></span>' ).addClass( i.ok ? 'ronda-ok' : 'ronda-bad' ).text( i.ok ? '✔' : '✖' ) ),
				$( '<td></td>' ).text( i.nome ),
				$( '<td></td>' ).text( i.atual ),
				$( '<td></td>' ).text( ronda.msg( 'paginas-qualidade-meta', i.meta ) )
			) );
		} );
		$box.append( $d.append( $t ) );
	} );
	$box.append( $( '<p class="ronda-qf-nota"></p>' ).append(
		document.createTextNode( ronda.msg( res.aproximado ? 'paginas-qualidade-nota-aproximada' : 'paginas-qualidade-nota' ) + ' ' ),
		$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Wikipédia:Avaliação automática' ) ).text( 'Wikipédia:Avaliação automática' ) ) );

	ronda.ui.dialog( { title: ronda.msg( 'paginas-qualidade-titulo' ), width: 760, content: $box } );
}

function soft( promise ) {
	return ronda.util.soft( promise );
}

/** Título sem o qualificador entre parênteses, em minúsculas e sem acentos */
function titleKey( t ) {
	return String( t ).replace( /\s*\([^)]*\)\s*$/, '' ).normalize( 'NFD' ).replace( /[\u0300-\u036f]/g, '' )
		.toLowerCase().replace( /[^a-z0-9]+/g, ' ' ).trim();
}

/** Semelhança de Dice entre os pares de letras de dois títulos (0 a 1) */
function titleSimilarity( a, b ) {
	var pa = {}, n = 0, hits = 0, i, k;

	a = titleKey( a );
	b = titleKey( b );
	if ( !a || !b ) {
		return 0;
	}
	if ( a === b ) {
		return 1;
	}
	for ( i = 0; i < a.length - 1; i++ ) {
		k = a.substr( i, 2 );
		pa[ k ] = ( pa[ k ] || 0 ) + 1;
		n++;
	}
	for ( i = 0; i < b.length - 1; i++ ) {
		k = b.substr( i, 2 );
		if ( pa[ k ] ) {
			pa[ k ]--;
			hits++;
		}
	}
	return ( 2 * hits ) / ( n + b.length - 1 );
}

/** Até 3 resultados da busca com título parecido (sem a própria página) */
function similarTitles( title, results ) {
	return results.map( function ( r ) {
		return { title: r.title, score: titleSimilarity( title, r.title ) };
	} ).filter( function ( r ) {
		return r.title !== title && r.score >= 0.72;
	} ).sort( function ( x, y ) {
		return y.score - x.score;
	} ).slice( 0, 3 ).map( function ( r ) {
		return r.title;
	} );
}

/** A página existe e já foi eliminada antes da criação atual? Devolve o registro ou null */
function recreation( data, title ) {
	var q = data.main.query,
		log = ( q.logevents || [] ).filter( function ( e ) {
			return e.action === 'delete';
		} )[ 0 ],
		first = data.first && ( ( ( data.first.query.pages || [] )[ 0 ] || {} ).revisions || [] )[ 0 ],
		page = ( q.pages || [] ).filter( function ( p ) {
			return p.title === title && !p.missing;
		} )[ 0 ];

	if ( !log || !page || !first ) {
		return null;
	}
	return Date.parse( log.timestamp ) <= Date.parse( first.timestamp ) ? log : null;
}

/**
 * Recriação que merece o alerta (!) no botão: a criação ainda não foi patrulhada.
 * Para quem não pode patrulhar (e não vê a patrulha), vale a criação nos últimos 30 dias.
 */
function recreationAlert( data, title ) {
	var rec = recreation( data, title ),
		first = data.first && ( ( ( data.first.query.pages || [] )[ 0 ] || {} ).revisions || [] )[ 0 ];

	if ( !rec ) {
		return null;
	}
	if ( data.patrol ) {
		return ( data.patrol.query.recentchanges || [] ).some( function ( r ) {
			return r.type === 'new';
		} ) ? rec : null;
	}
	return Date.now() - Date.parse( first.timestamp ) < 30 * 86400000 ? rec : null;
}

ronda.infoTools = { titleSimilarity: titleSimilarity, similarTitles: similarTitles, recreation: recreation, recreationAlert: recreationAlert };

/**
 * Dados do painel Informações, buscados uma vez por página (também em segundo plano).
 * @return {jQuery.Promise} { main, first, revisions, deleted, patrol, views, autoQuality }
 */
/**
 * Páginas de uma consulta por título, incluindo o título como foi pedido quando a API o
 * normalizou (primeira letra, sublinhados, nome do domínio): { título: página }
 */
function pagesByTitle( query ) {
	var by = {};

	( ( query && query.pages ) || [] ).forEach( function ( p ) {
		by[ p.title ] = p;
	} );
	( ( query && query.normalized ) || [] ).forEach( function ( n ) {
		if ( by[ n.to ] && !by[ n.from ] ) {
			by[ n.from ] = by[ n.to ];
		}
	} );
	return by;
}

function loadInfo( ctx ) {
	return ronda.memo( 'info:' + ctx.page, function () {
		var names = mw.config.get( 'wgFormattedNamespaces' ),
			talk = ctx.ns % 2 === 0 && names[ ctx.ns + 1 ] !== undefined ? names[ ctx.ns + 1 ] + ':' + ctx.title : null,
			pe = 'Wikipédia:Páginas para eliminar/' + ctx.page,
			templates = ( ronda.catalog.maintenance || [] ).map( function ( m ) {
				return names[ 10 ] + ':' + m.template;
			} ).slice( 0, 50 ),
			main = ronda.api.get( $.extend( {
				action: 'query',
				titles: [ ctx.page, pe ].concat( talk ? [ talk ] : [] ).join( '|' ),
				prop: 'info|revisions|categories|pageprops|langlinks|templates',
				inprop: 'watchers|protection',
				rvprop: 'timestamp|user|ids',
				cllimit: 'max',
				ppprop: 'wikibase_item',
				lllimit: 'max',
				tltemplates: templates.join( '|' ),
				tllimit: 'max',
				list: 'logevents',
				letype: 'delete',
				letitle: ctx.page,
				leprop: 'ids|title|type|user|timestamp|comment|parsedcomment|details',
				lelimit: 20
			}, ctx.ns === 0 ? {
				// Afluentes vindos do domínio principal (sem nenhum, a página é órfã)
				list: 'logevents|backlinks', bltitle: ctx.page, bllimit: 1, blnamespace: 0, blfilterredir: 'nonredirects'
			} : {} ) ).then( function ( d ) {
				return d;
			} );

		return $.when(
			main,
			// Criação e editores
			soft( ronda.api.get( { action: 'query', titles: ctx.page, prop: 'revisions|contributors',
				rvdir: 'newer', rvlimit: 1, rvprop: 'user|timestamp', pclimit: 'max' } ) ),
			// Total de edições (até 500)
			soft( ronda.api.get( { action: 'query', titles: ctx.page, prop: 'revisions', rvprop: 'ids', rvlimit: 'max' } ) ),
			ronda.can( 'deletedhistory' ) ? soft( ronda.api.get( { action: 'query', titles: ctx.page,
				prop: 'deletedrevisions', drvprop: 'ids|user|timestamp', drvlimit: 'max' } ) ) : null,
			// Patrulha: só quem pode patrulhar vê o que falta patrulhar
			ronda.can( 'patrol' ) ? soft( ronda.api.get( { action: 'query', list: 'recentchanges', rctitle: ctx.page,
				rcshow: '!patrolled', rcprop: 'ids|timestamp|user', rctype: 'new|edit', rclimit: 50 } ) ) : null,
			ctx.exists ? pageviews( ctx.page ) : null,
			main.then( function ( d ) {
				var p = pagesByTitle( d.query )[ ctx.page ];

				return ctx.ns === 0 && p && p.lastrevid && !ctx.isMainPage ? autoQuality( ctx, p.lastrevid ) : null;
			} ),
			// Títulos parecidos (artigos): uma busca pelo título
			ctx.ns === 0 && ctx.exists && !ctx.isMainPage ? soft( ronda.api.get( { action: 'query', list: 'search',
				srsearch: ctx.title, srnamespace: 0, srlimit: 10, srinfo: '', srprop: '' } ) ) : null,
			// Página eliminada: a criação mais recente, pelo registro
			!ctx.exists ? soft( ronda.api.get( { action: 'query', list: 'logevents', letype: 'create', letitle: ctx.page, lelimit: 1 } ) ) : null,
			// Reversões das últimas 24 h (guerra de edições)
			ctx.exists && ronda.editWar ? ronda.editWar.load( ctx.page ) : null
		).then( function ( m, first, revs, deleted, patrol, views, lw, search, created, recent ) {
			return { main: m, first: first, revisions: revs, deleted: deleted, patrol: patrol, views: views, autoQuality: lw, pe: pe, talk: talk,
				reverts: ronda.editWar ? ronda.editWar.counts( recent || [] ) : [],
				created: ( ( created && created.query ) || {} ).logevents || [],
				similar: similarTitles( ctx.title, ( ( search && search.query ) || {} ).search || [] ) };
		} );
	} );
}

function renderInfo( $panel, ctx, data ) {
	var q = data.main.query,
		byTitle = {},
		L = ronda.ui.panelLayout(),
		addTo = ronda.ui.addTo,
		page, peExists, talkPage, quality, firstRev, contributors, anon, total, unpatrolled, newRc,
		maintenance, wikidata, langs, refs, $catLinks = $( '#mw-normal-catlinks a' ).not( ':first' ),
		$status, $recreated, $similar, $protect, $creation, $edits, $reverts, $content, $maint, $links, $patrol, $audience, $actions, $view, rec, esrNow;

	/**
	 * Sem item nas propriedades da página: confere no próprio Wikidata, porque a página
	 * só registra o item depois de reprocessada (purgar). Se o Wikidata tiver o item
	 * ligado a ela, mostra o item e o link para purgar; se não, "sem item ligado" e
	 * um link para procurar um item que exista sem a ligação.
	 */
	function wikidataFallback( title ) {
		var $s = $( '<span></span>' ).append(
			$( '<span class="ronda-bad"></span>' ).text( ronda.msg( 'paginas-info-sem-wikidata' ) ), ' (',
			a( 'https://www.wikidata.org/w/index.php?' + $.param( { search: title } ), ronda.msg( 'paginas-info-procurar-wikidata' ), true ), ')' );

		ronda.wikidataItem( title ).then( function ( q ) {
			if ( q ) {
				$s.empty().append( a( 'https://www.wikidata.org/wiki/' + q, q, true ), ' (',
					$( '<span></span>' ).text( ronda.msg( 'paginas-info-wikidata-nao-registrado' ) ), ' ',
					a( mw.util.getUrl( title, { action: 'purge' } ), ronda.msg( 'paginas-info-purgar' ) ), ')' );
			}
		} );
		return $s;
	}

	function flag( ok, what, href ) {
		var $c = ok && href ? $( '<a></a>' ).attr( 'href', href ) : $( '<span></span>' );

		return $c.addClass( ok ? 'ronda-ok' : 'ronda-bad' ).text( ( ok ? 'com ' : 'sem ' ) + what );
	}

	function a( href, text, ext ) {
		return $( ext ? '<a target="_blank" rel="noopener"></a>' : '<a></a>' ).attr( 'href', href ).text( text );
	}

	// Pelo título como foi pedido também (a API devolve o normalizado: "fulano" → "Fulano")
	byTitle = pagesByTitle( q );

	/** Página inexistente: quem eliminou, por quê, quantas vezes, o que havia nela e o que ainda aponta para cá */
	function renderMissing() {
		var events = q.logevents || [],
			deletions = events.filter( function ( e ) {
				return e.action === 'delete';
			} ),
			restores = events.filter( function ( e ) {
				return e.action === 'restore';
			} ).length,
			more = events.length >= 20 ? '+' : '',
			last = deletions[ 0 ],
			drevs, newest, created, editors = {};

		if ( !last ) {
			$status.append( $( '<span></span>' ).text( ronda.msg( 'paginas-info-nao-existe' ) ) );
			return;
		}
		$status.append( $( '<span></span>' ).append( ronda.msg( 'paginas-eliminada-em' ), $( '<b></b>' ).text( formatDateTime( last.timestamp ) ),
			last.user ? [ document.createTextNode( ronda.msg( 'paginas-info-por' ) ), a( mw.util.getUrl( 'Special:Contributions/' + last.user ), last.user ) ] : null ) );
		// Motivo com as ligações clicáveis (parsedcomment já vem saneado pelo MediaWiki)
		if ( last.parsedcomment || last.comment ) {
			addTo( $status, last.parsedcomment
				? $( '<span class="ronda-feed-muted"></span>' ).html( last.parsedcomment )
				: $( '<span class="ronda-feed-muted"></span>' ).text( last.comment ) );
		}
		addTo( $status, a( mw.util.getUrl( 'Special:Log/delete', { page: ctx.page } ),
			ronda.msg( deletions.length === 1 && !more ? 'paginas-info-eliminacao' : 'paginas-info-eliminacoes', deletions.length + more ) +
			( restores ? ronda.msg( restores === 1 ? 'paginas-info-restauro' : 'paginas-info-restauros', restores + more ) : '' ) ) );
		if ( peExists ) {
			addTo( $status, a( mw.util.getUrl( data.pe ), ronda.msg( 'paginas-info-discussao-pe' ) ) );
		}

		// Quem criou a última versão, pelo registro de criação (visível a todos)
		created = ( data.created || [] )[ 0 ];
		if ( created && created.user && created.timestamp <= last.timestamp ) {
			$creation.append( document.createTextNode( ronda.msg( 'paginas-info-criada-por' ) ),
				a( mw.util.getUrl( 'Special:Contributions/' + created.user ), created.user ),
				document.createTextNode( ronda.msg( 'paginas-info-em', formatDateTime( created.timestamp ) ) ),
				document.createTextNode( ' · ' ), a( mw.util.getUrl( 'Special:Log/create', { page: ctx.page } ), ronda.msg( 'paginas-info-registro' ) ) );
		}

		// O que havia (quem pode ver edições eliminadas): a última edição antes da eliminação, edições e editores
		drevs = data.deleted && ( ( ( data.deleted.query.pages || [] )[ 0 ] || {} ).deletedrevisions || [] );
		if ( drevs && drevs.length ) {
			newest = drevs[ 0 ];
			drevs.forEach( function ( r ) {
				editors[ r.user || '' ] = true;
			} );
			if ( newest.user ) {
				addTo( $edits, [ document.createTextNode( ronda.msg( 'paginas-ultima-edicao' ) + ': ' ),
					a( mw.util.getUrl( 'Special:Contributions/' + newest.user ), newest.user ),
					document.createTextNode( ronda.msg( 'paginas-info-em', formatDateTime( newest.timestamp ) ) ) ] );
			}
			addTo( $edits, [ document.createTextNode( ronda.msg( 'paginas-edicoes-eliminadas' ) + ': ' ),
				a( mw.util.getUrl( 'Special:Undelete/' + ctx.page ), drevs.length + ( data.deleted[ 'continue' ] ? '+' : '' ) ) ] );
			addTo( $edits, document.createTextNode( ronda.msg( 'paginas-info-editores', Object.keys( editors ).length + ( data.deleted[ 'continue' ] ? '+' : '' ), '' ) ) );
		}

		// Ligações que ficaram vermelhas
		if ( ctx.ns === 0 ) {
			addTo( $links, ( q.backlinks || [] ).length
				? a( mw.util.getUrl( 'Special:WhatLinksHere/' + ctx.page, { namespace: 0 } ), ronda.msg( 'paginas-info-ainda-ligada' ) ).addClass( 'ronda-bad' )
				: $( '<span></span>' ).text( ronda.msg( 'paginas-info-sem-ligacoes' ) ) );
		}

		// Restaurar (administradores)
		if ( ronda.getModule( 'restaurar' ) && ronda.can( 'undelete' ) ) {
			addTo( $actions, $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'admin-restaurar-botao' ).toLowerCase() ).on( 'click', function ( e ) {
				e.preventDefault();
				ronda.getModule( 'restaurar' ).open( ctx );
			} ) );
		}
	}
	page = byTitle[ ctx.page ] || {};
	peExists = byTitle[ data.pe ] && !byTitle[ data.pe ].missing;
	talkPage = data.talk && byTitle[ data.talk ];

	$status = L.row( ronda.msg( 'paginas-info-situacao' ) );
	$recreated = L.row( ronda.msg( 'paginas-info-recriacao' ) );
	$similar = L.row( ronda.msg( 'paginas-info-parecidas' ) );
	$protect = L.row( ronda.msg( 'paginas-info-protecao' ) );
	$creation = L.row( ronda.msg( 'paginas-info-criacao' ) );
	$edits = L.row( ronda.msg( 'paginas-info-edicoes' ) );
	$reverts = L.row( ronda.msg( 'paginas-info-reversoes' ) );
	$content = L.row( ronda.msg( 'paginas-info-conteudo' ) );
	$maint = L.row( ronda.msg( 'paginas-info-manutencao' ) );
	$links = L.row( ronda.msg( 'paginas-info-ligacoes' ) );
	$patrol = L.row( ronda.msg( 'paginas-info-patrulha' ) );
	$audience = L.row( ronda.msg( 'paginas-info-publico' ) );
	$actions = L.group( ronda.msg( 'patrulha-up-acoes' ) );
	$view = L.group( ronda.msg( 'patrulha-up-ver' ) );

	$panel.empty();

	// Situação
	if ( page.missing ) {
		renderMissing();
	} else {
		addTo( $status, peExists
			? a( mw.util.getUrl( data.pe ), ronda.msg( 'paginas-ja-proposta-para-eliminacao' ) )
			: $( '<span></span>' ).text( ronda.msg( 'paginas-nunca-proposta-para-eliminacao' ) ) );
		// Em ESR (só a página atual, pelas categorias dela): o prazo
		esrNow = ctx.page === String( mw.config.get( 'wgPageName' ) || '' ).replace( /_/g, ' ' ) && ronda.esr.current();
		if ( esrNow ) {
			addTo( $status, $( '<span></span>' ).addClass( esrNow.daysLeft < 0 ? 'ronda-bad' : '' )
				.text( ronda.msg( 'paginas-info-esr', ronda.esr.label( esrNow ) ) ) );
		}
		if ( ( q.logevents || [] ).length ) {
			addTo( $status, $( '<span></span>' ).append( ronda.msg( 'paginas-ja-eliminada-em' ),
				a( mw.util.getUrl( 'Special:Log/delete', { page: ctx.page } ), formatDateTime( q.logevents[ 0 ].timestamp ) ) ) );
		}
	}

	// Recriação: já foi eliminada antes da criação atual
	rec = !page.missing && recreation( data, ctx.page );
	if ( rec && recreationAlert( data, ctx.page ) ) {
		// O mesmo selo do botão, para ligar um ao outro
		$recreated.append( $( '<span class="ronda-alert-badge" aria-hidden="true">!</span>' ),
			$( '<span class="ronda-bad"></span>' ).text( ronda.msg( 'paginas-info-recriada-alerta', formatDateTime( rec.timestamp ) ) ) );
	} else if ( rec ) {
		$recreated.append( $( '<span></span>' ).text( ronda.msg( 'paginas-info-recriada', formatDateTime( rec.timestamp ) ) ) );
	}
	if ( rec ) {
		// Motivo da eliminação com as ligações clicáveis (parsedcomment já vem saneado pelo MediaWiki)
		if ( rec.parsedcomment || rec.comment ) {
			addTo( $recreated, rec.parsedcomment
				? $( '<span class="ronda-feed-muted"></span>' ).html( rec.parsedcomment )
				: $( '<span class="ronda-feed-muted"></span>' ).text( rec.comment ) );
		}
		addTo( $recreated, a( mw.util.getUrl( 'Special:Log/delete', { page: ctx.page } ), ronda.msg( 'paginas-info-registro' ) ) );
		if ( ronda.can( 'protect' ) && recreationAlert( data, ctx.page ) ) {
			addTo( $recreated, $( '<span class="ronda-feed-muted"></span>' ).text( ronda.msg( 'paginas-info-recriada-proteger' ) ) );
		}
	}

	// Títulos parecidos: fusão ou redirecionamento
	( data.similar || [] ).forEach( function ( t ) {
		addTo( $similar, [ a( mw.util.getUrl( t ), t ), document.createTextNode( ' (' ),
			ronda.getModule( 'fusao' ) ? $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'paginas-info-fundir' ) ).on( 'click', function ( e ) {
				e.preventDefault();
				ronda.getModule( 'fusao' ).open( $.extend( {}, ctx, { prefill: t } ) );
			} ) : null,
			ronda.getModule( 'fusao' ) && ronda.getModule( 'redirecionar' ) ? document.createTextNode( ' · ' ) : null,
			ronda.getModule( 'redirecionar' ) ? $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'paginas-info-redirecionar-para' ) ).on( 'click', function ( e ) {
				e.preventDefault();
				ronda.getModule( 'redirecionar' ).open( $.extend( {}, ctx, { prefill: t } ) );
			} ) : null,
			document.createTextNode( ')' ) ] );
	} );

	// Proteção
	if ( !page.missing || ( page.protection || [] ).length ) {
		$protect.append( ( page.protection || [] ).length
			? $( '<span class="ronda-up-hot"></span>' ).text( protectionText( page.protection ).join( '; ' ) )
			: $( '<span></span>' ).text( ronda.msg( 'paginas-info-sem-protecao' ) ) );
		addTo( $protect, a( mw.util.getUrl( 'Special:Log/protect', { page: ctx.page } ), ronda.msg( 'paginas-info-registro' ) ) );
	}

	if ( !page.missing ) {
		// Criação
		firstRev = data.first && ( ( ( data.first.query.pages || [] )[ 0 ] || {} ).revisions || [] )[ 0 ];
		if ( firstRev ) {
			$creation.append( document.createTextNode( ronda.msg( 'paginas-info-criada-por' ) ),
				a( mw.util.getUrl( 'Special:Contributions/' + firstRev.user ), firstRev.user ),
				document.createTextNode( ronda.msg( 'paginas-info-em', formatDateTime( firstRev.timestamp ) ) ) );
		}

		// Edições e editores
		if ( data.revisions ) {
			total = ( ( ( data.revisions.query.pages || [] )[ 0 ] || {} ).revisions || [] ).length;
			addTo( $edits, [ document.createTextNode( ronda.msg( 'paginas-info-total' ) ),
				a( mw.util.getUrl( ctx.page, { action: 'history' } ), total + ( data.revisions[ 'continue' ] ? '+' : '' ) ) ] );
		}
		if ( data.first ) {
			contributors = ( ( data.first.query.pages || [] )[ 0 ] || {} ).contributors || [];
			anon = ( ( data.first.query.pages || [] )[ 0 ] || {} ).anoncontributors || 0;
			addTo( $edits, document.createTextNode( ronda.msg( 'paginas-info-editores', contributors.length + anon +
				( data.first[ 'continue' ] ? '+' : '' ), anon ? ronda.msg( 'paginas-info-ips', anon ) : '' ) ) );
		}
		if ( page.revisions ) {
			addTo( $edits, [ document.createTextNode( ronda.msg( 'paginas-ultima-edicao' ) + ': ' ),
				a( mw.util.getUrl( ctx.page, { diff: 'cur', oldid: 'prev' } ), formatDateTime( page.revisions[ 0 ].timestamp ) + ' (' + page.revisions[ 0 ].user + ')' ) ] );
		}
		if ( data.deleted ) {
			addTo( $edits, [ document.createTextNode( ronda.msg( 'paginas-edicoes-eliminadas' ) + ': ' ),
				a( mw.util.getUrl( 'Special:Undelete/' + ctx.page ), String( ( ( ( data.deleted.query.pages || [] )[ 0 ] || {} ).deletedrevisions || [] ).length || 'nenhuma' ) ) ] );
		}

		// Reversões nas últimas 24 h, por usuário; a partir de 3, destaque de guerra de edições
		( data.reverts || [] ).forEach( function ( x ) {
			var war = x.n >= ronda.editWar.LIMIT;

			addTo( $reverts, $( '<span></span>' ).toggleClass( 'ronda-bad', war ).append(
				a( mw.util.getUrl( 'Special:Contributions/' + x.user ), x.user ),
				document.createTextNode( ': ' + x.n + ( war ? ' — ' + ronda.msg( 'paginas-info-reversoes-guerra' ) : '' ) ) ) );
		} );

		// Conteúdo e qualidade
		addTo( $content, [ document.createTextNode( ronda.msg( 'paginas-tamanho' ) + ': ' ),
			$( '<b></b>' ).text( ( page.length || 0 ).toLocaleString( 'pt-BR' ) + ' bytes' ) ] );
		if ( ctx.ns === 0 || ctx.ns === 100 ) {
			quality = $( '#mw-indicator-featured-star' ).length ? 'destacado'
				: $( '#mw-indicator-good-star' ).length ? 'bom'
					: qualityFromCategories( talkPage && talkPage.categories );
			addTo( $content, [ document.createTextNode( ronda.msg( 'paginas-qualidade' ) + ': ' ), $( '<b></b>' ).text( quality || 'desconhecida' ) ] );
		}
		if ( data.autoQuality ) {
			addTo( $content, [
				$( '<span></span>' ).attr( 'title', ronda.msg( 'paginas-info-qualidade-auto-dica' ) )
					.text( ronda.msg( 'paginas-info-qualidade-auto', data.autoQuality.estimado ) ),
				document.createTextNode( ' ' ),
				$( '<a href="#" role="button"></a>' ).text( ronda.msg( 'paginas-info-qualidade-criterios' ) ).on( 'click', function ( e ) {
					e.preventDefault();
					showQuality( data.autoQuality );
				} )
			] );
			if ( qfFaltam( data.autoQuality ).length ) {
				addTo( $content, $( '<span class="ronda-feed-muted"></span>' ).text( ronda.msg( 'paginas-info-qualidade-falta',
					data.autoQuality.alvo, qfFaltam( data.autoQuality ).map( function ( i ) {
						return i.nome.replace( / \(.*\)$/, '' ).toLowerCase() + ' (' + i.atual + '; ' + i.meta + ')';
					} ).join( ', ' ) ) ) );
			}
		}
		// Referências: contadas no texto exibido (só quando o painel é aberto na própria página)
		if ( ctx.ns === 0 && ( ctx.type === 'view' || ctx.type === 'diff' ) ) {
			refs = $( '#mw-content-text .references li' ).length;
			addTo( $content, refs ? $( '<span></span>' ).text( ronda.msg( 'paginas-info-referencias', refs ) ) : flag( false, ronda.msg( 'paginas-referencias' ) ) );
		}

		// Manutenção: marcações do catálogo presentes (redirecionamentos já resolvidos pela API)
		maintenance = ( page.templates || [] ).map( function ( t ) {
			var name = t.title.replace( /^[^:]+:/, '' );

			return ( ronda.catalog.maintenance || [] ).filter( function ( m ) {
				return m.template === name;
			} ).map( function ( m ) {
				return m.label;
			} )[ 0 ] || name;
		} );
		$maint.append( maintenance.length
			? $( '<span></span>' ).text( ronda.msg( 'paginas-info-marcacoes', maintenance.length, maintenance.join( ', ' ) ) )
			: $( '<span></span>' ).text( ronda.msg( 'paginas-info-nenhuma-marcacao' ) ) );

		// Ligações: categorias, afluentes do principal, interwikis, Wikidata
		if ( ctx.ns % 2 === 0 && !ctx.isMainPage ) {
			addTo( $links, flag( $catLinks.length > 0 || ( page.categories || [] ).some( function ( c ) {
				return !/^Categoria:!/.test( c.title );
			} ), 'categorias' ) );
			// Órfã só faz sentido para artigos
			if ( ctx.ns === 0 ) {
				addTo( $links, ( q.backlinks || [] ).length
					? flag( true, ronda.msg( 'paginas-info-afluentes-principal' ), mw.util.getUrl( 'Special:WhatLinksHere/' + ctx.page, { namespace: 0 } ) )
					: $( '<span class="ronda-bad"></span>' ).text( ronda.msg( 'paginas-info-orfa' ) ) );
			}
		}
		langs = ( page.langlinks || [] ).length;
		wikidata = ( page.pageprops || {} ).wikibase_item;
		if ( ctx.ns === 0 || ctx.ns === 14 || ctx.ns === 10 ) {
			addTo( $links, langs ? $( '<span></span>' ).text( ronda.msg( 'paginas-info-linguas', langs ) ) : flag( false, ronda.msg( 'paginas-info-interwikis' ) ) );
			addTo( $links, wikidata
				? a( 'https://www.wikidata.org/wiki/' + wikidata, wikidata, true )
				: wikidataFallback( ctx.page ) );
		}

		// Patrulha
		if ( data.patrol ) {
			unpatrolled = data.patrol.query.recentchanges || [];
			newRc = unpatrolled.filter( function ( r ) {
				return r.type === 'new';
			} )[ 0 ];
			if ( newRc ) {
				addTo( $patrol, $( '<span class="ronda-up-hot"></span>' ).text( ronda.msg( 'paginas-info-nova-nao-patrulhada' ) ) );
				$actions.append( $( '<div></div>' ).append( $( '<a href="#" role="button" class="ronda-up-action"></a>' )
					.text( ronda.msg( 'paginas-info-marcar-patrulhada' ) )
					.on( 'click', function ( e ) {
						var $link = $( this );

						e.preventDefault();
						ronda.api.postWithToken( 'patrol', ronda.params( { action: 'patrol', rcid: newRc.rcid } ) ).then( function () {
							ronda.forget( 'info:' + ctx.page );
							$link.replaceWith( $( '<span></span>' ).text( ronda.msg( 'paginas-info-patrulhada' ) ) );
						}, ronda.fail );
					} ) ) );
			}
			if ( unpatrolled.length - ( newRc ? 1 : 0 ) > 0 ) {
				addTo( $patrol, a( mw.util.getUrl( 'Special:RecentChanges', { hidepatrolled: 1, days: 30, limit: 50, target: ctx.page, enhanced: 0 } ),
					ronda.msg( 'paginas-info-edicoes-nao-patrulhadas', unpatrolled.length - ( newRc ? 1 : 0 ) ) ) );
			}
			if ( !unpatrolled.length ) {
				$patrol.append( $( '<span class="ronda-ok"></span>' ).text( ronda.msg( 'paginas-info-tudo-patrulhado' ) ) );
			}
		}

		// Público
		if ( typeof data.views === 'number' ) {
			addTo( $audience, document.createTextNode( ronda.msg( 'paginas-info-visualizacoes', data.views.toLocaleString( 'pt-BR' ) ) ) );
		}
		addTo( $audience, document.createTextNode( ronda.msg( 'paginas-vigilantes' ) + ': ' +
			( page.watchers ? String( page.watchers ) : ronda.msg( 'paginas-poucos-ou-nenhum' ) ) ) );
	}

	// Detector de cópia (VDA), para artigos
	if ( ctx.ns === 0 && !page.missing ) {
		addTo( $actions, $( '<span></span>' ).append( document.createTextNode( ronda.msg( 'paginas-detectar-vda' ) + ': ' ),
			ronda.copyvio.widget( ctx, function ( v, $out ) {
				// Suspeito ou possível: atalho para propor a eliminação
				if ( ronda.getModule( 'eliminacao' ) && ronda.getModule( 'eliminacao' ).isAvailable( ctx ) ) {
					$out.append( ' · ', $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'paginas-vda-propor' ) ).on( 'click', function ( e ) {
						e.preventDefault();
						ronda.getModule( 'eliminacao' ).open( ctx );
					} ) );
				}
			} ) ) );
	}

	// Ver
	addTo( $view, a( mw.util.getUrl( ctx.page, { action: 'history' } ), ronda.msg( 'paginas-info-historico' ) ) );
	addTo( $view, a( mw.util.getUrl( 'Special:Log', { page: ctx.page } ), ronda.msg( 'paginas-registros' ).toLowerCase() ) );
	addTo( $view, a( 'https://pageviews.wmcloud.org/?' + $.param( { project: 'pt.wikipedia.org', platform: 'all-access', agent: 'user',
		range: 'latest-30', pages: ctx.page.replace( / /g, '_' ) } ), ronda.msg( 'paginas-visualizacoes' ).toLowerCase(), true ) );
	addTo( $view, a( mw.util.getUrl( ctx.page, { action: 'info' } ), ronda.msg( 'paginas-mais-informacoes' ).toLowerCase() ) );

	$panel.append( L.build() );
}

/*
 * Informações reúne, inteiros, os painéis da página e do usuário:
 * - contribuições: só o do usuário;
 * - páginas e discussões de usuário: os dois, o da página primeiro;
 * - demais páginas: só o da página.
 */
function infoParts( ctx ) {
	return {
		page: ronda.isPageContext( ctx ),
		user: !!( ronda.userPanel && ctx.targetUser && ronda.userPanel.isAvailable( ctx ) )
	};
}

function fillPageInfo( $el, ctx ) {
	$el.text( ronda.msg( 'patrulha-carregando' ) );
	loadInfo( ctx ).then( function ( data ) {
		renderInfo( $el, ctx, data );
	}, function () {
		$el.text( ronda.msg( 'paginas-nao-foi-possivel-obter-as-informacoes' ) );
	} );
}

function openInfo( ctx ) {
	var parts = infoParts( ctx ),
		both = parts.page && parts.user;

	ronda.ui.togglePanel( 'info', function ( $panel ) {
		if ( parts.user ) {
			if ( both ) {
				$( '<div class="ronda-info-heading"></div>' ).text( ronda.msg( 'paginas-info-usuario', ctx.targetUser ) ).appendTo( $panel );
			}
			ronda.userPanel.fill( $( '<div class="ronda-info-part"></div>' ).appendTo( $panel ), ctx );
		}
		if ( parts.page ) {
			if ( both ) {
				$( '<div class="ronda-info-heading"></div>' ).text( ronda.msg( 'paginas-info-pagina', ctx.page ) ).appendTo( $panel );
			}
			fillPageInfo( $( '<div class="ronda-info-part"></div>' ).appendTo( $panel ), ctx );
		}
	}, ( parts.page ? ctx.page : '' ) + '|' + ( parts.user ? ctx.targetUser : '' ) );
}

/** Selo de alerta no botão Informações quando a página é uma recriação */
function markRecreation( ctx ) {
	if ( !ronda.isPageContext( ctx ) || !ctx.exists ) {
		return null;
	}
	return loadInfo( ctx ).then( function ( data ) {
		var rec = recreationAlert( data, ctx.page ),
			$btn = $( '#ronda-toolbar .ronda-btn-info' ),
			mod = ronda.getModule( 'info' );

		// O motivo do selo também na dica do botão
		$btn.toggleClass( 'ronda-btn-alert', !!rec )
			.attr( 'data-alerta', rec ? ronda.msg( 'paginas-info-recriada-curto' ) : null )
			.attr( 'title', ( mod && mod.title || '' ) + ( rec ? ' — ! ' + ronda.msg( 'paginas-info-recriada-curto' ) : '' ) );
	} );
}

/**
 * Pré-carrega os dados do painel. Devolve uma promessa que se resolve quando as cargas
 * terminam, com ou sem falha (o núcleo não espera por ela; serve a quem precisa saber
 * que o pré-carregamento acabou, como os testes).
 */
function prefetchInfo( ctx ) {
	var parts = infoParts( ctx ),
		loads = [];

	if ( parts.page ) {
		loads.push( markRecreation( ctx ) );
	}
	if ( parts.user ) {
		loads.push( ronda.userPanel.load( ctx ) );
	}
	return $.when.apply( $, loads.filter( Boolean ).map( function ( p ) {
		return p.then( null, function () {
			return $.Deferred().resolve().promise();
		} );
	} ) ).then( function () {} );
}

/* ---------------- Pedido ---------------- */

/**
 * @param {Object} [options] { type: id do pedido já escolhido, target: alvo já preenchido }
 */
function openRequest( ctx, options ) {
	var reqs = ronda.catalog.requests,
		me = ronda.me,
		isUserCtx = ronda.isUserContext( ctx ) && ctx.targetUser !== me,
		$type = $( '<select></select>' ),
		$target = ronda.ui.text( '', '' ),
		$target2 = ronda.ui.text( '', ronda.msg( 'paginas-segunda-pagina' ) ),
		$text = ronda.ui.textarea( '', '' ).attr( 'rows', 4 ),
		cbHide = ronda.ui.checkbox( ronda.msg( 'paginas-ocultar-o-nome-no-pedido' ), false ),
		// Notificação de vandalismo: as edições revertidas do usuário (diffs) vão junto
		cbDiffs = ronda.ui.checkbox( ronda.msg( 'paginas-pedido-diffs' ), true ),
		$targetRow = ronda.ui.row( ronda.msg( 'patrulha-pagina' ), $target ),
		$target2Row = ronda.ui.row( ronda.msg( 'paginas-segunda-pagina' ), $target2 ),
		$textRow = ronda.ui.row( ronda.msg( 'paginas-argumentacao' ), $text ),
		draft,
		$dlg;

	reqs.forEach( function ( r ) {
		$( '<option></option>' ).val( r.id ).text( r.label ).attr( 'title', r.title ).appendTo( $type );
	} );

	function current() {
		return reqs.filter( function ( r ) {
			return r.id === $type.val();
		} )[ 0 ];
	}

	function refresh() {
		var r = current(),
			prefill = '';

		$targetRow.children( 'label' ).text( r.target === 'user' ? ronda.msg( 'patrulha-usuario-botao' ) : r.target === 'free' ? ronda.msg( 'paginas-assunto' ) : ronda.msg( 'patrulha-pagina' ) );
		$target2Row.toggle( !!r.history );
		$textRow.toggle( !r.noText );
		cbHide.$element.toggle( r.target === 'user' );
		cbDiffs.$element.toggle( r.id === 'vandalismo' && !!ronda.reverted );
		$text.attr( 'placeholder', ronda.msg( 'paginas-nao-precisa-assinar', r.placeholder || '' ) );

		// Mesmo preenchimento do FastButtons
		if ( options && options.target && r.target === 'user' ) {
			prefill = options.target;
		} else if ( r.target === 'user' && isUserCtx ) {
			prefill = ctx.targetUser;
		} else if ( r.target === 'page' && ctx.ns !== -1 && ctx.type !== 'contribs' ) {
			prefill = ctx.page;
		}
		$target.val( prefill );
	}

	ronda.ui.onChange( $type, refresh );
	if ( options && options.type && $type.find( 'option[value="' + options.type + '"]' ).length ) {
		$type.val( options.type );
	}
	refresh();

	function submit() {
		var r = current(),
			target = $target.val().trim(),
			target2 = $target2.val().trim(),
			text = $text.val().trim(),
			hide = r.target === 'user' && cbHide.isChecked(),
			ok = ronda.ui.require( $target, !!target );

		ok = ronda.ui.require( $target2, !r.history || !!target2 ) && ok;
		ok = ronda.ui.require( $text, r.noText || !!text ) && ok;
		if ( !ok ) {
			return;
		}

		ronda.ui.setBusy( $dlg, true );
		( r.id === 'vandalismo' && ronda.reverted && cbDiffs.isChecked() ? ronda.reverted.load( target ) : $.Deferred().resolve( [] ).promise() ).then( function ( diffs ) {
			if ( diffs.length ) {
				text = ( text + ' ' + ronda.reverted.text( diffs ) ).trim();
			}
		} ).then( function () {
			return r.target === 'free' ? '' : ronda.api.get( {
				action: 'query',
				titles: r.page + '/Padrão',
				prop: 'revisions',
				rvprop: 'content',
				rvslots: 'main'
			} ).then( function ( data ) {
				var p = data.query.pages[ 0 ];

				return p.revisions ? p.revisions[ 0 ].slots.main.content : '';
			} );
		} ).then( function ( model ) {
			return ronda.post( {
				action: 'edit',
				title: r.page,
				appendtext: '\n' + buildRequest( model, { request: r, target: target, target2: target2, text: text, hide: hide } ),
				summary: 'Pedido: ' + r.label.toLowerCase() + ( target ? ' — [[' + ( r.target === 'user' ? 'Special:Contributions/' + target + '|' + target : ':' + target ) + ']]' : '' ),
				watchlist: ronda.config.watchlist,
				watchlistexpiry: ronda.watchExpiry( 'request' )
			} );
		} ).then( function () {
			draft.clear();
			mw.notify( ronda.msg( 'paginas-pedido-enviado' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
			location.href = mw.util.getUrl( r.page ) + ( hide ? '' : '#' + mw.util.escapeIdForLink(
				target + ( r.history ? ' e ' + target2 : '' ) ) );
		}, function ( code, data ) {
			ronda.ui.setBusy( $dlg, false );
			ronda.fail( code, data );
		} );
	}

	draft = ronda.ui.draft( 'pedido:' + ( ctx.targetUser || ctx.page || '' ), { argumentacao: $text } );
	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'paginas-pedido' ),
		width: 560,
		content: $( '<div></div>' ).append( ronda.ui.row( ronda.msg( 'paginas-tipo-de-pedido' ), $type ), $targetRow, $target2Row, $textRow, cbHide.$element, cbDiffs.$element ),
		buttons: [ { text: ronda.msg( 'paginas-enviar-pedido' ), 'class': 'ui-priority-primary ui-button-blue', click: submit },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
}

/* ---------------- Não assinou (formulário de edição) ---------------- */

function openUnsigned() {
	var $user = ronda.ui.text( '', ronda.msg( 'paginas-quem-deixou-de-assinar' ) ),
		$date = ronda.ui.text( '', ronda.msg( 'paginas-data-do-comentario-opcional' ) ),
		$dlg;

	function submit() {
		var user = $user.val().trim(),
			date = $date.val().trim(),
			code = '{{subst:Não assinou|' + user + ( date ? '|' + date : '' ) + '}}',
			$box = $( '#wpTextbox1' ),
			el = $box[ 0 ],
			start, end;

		if ( !ronda.ui.require( $user, !!user ) ) {
			return;
		}

		if ( $.fn.textSelection ) {
			$box.textSelection( 'encapsulateSelection', { peri: code } );
		} else {
			start = el.selectionStart;
			end = el.selectionEnd;
			el.value = el.value.slice( 0, start ) + code + el.value.slice( end );
		}
		$( '#wpSummary' ).val( function ( i, v ) {
			return ( v ? v + '; ' : '' ) + 'Marcação: ' + ronda.tpl( 'Não assinou' );
		} );
		ronda.ui.close( $dlg );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'paginas-nao-assinou' ),
		width: 440,
		content: $( '<div></div>' ).append( ronda.ui.row( ronda.msg( 'patrulha-usuario-botao' ), $user ), ronda.ui.row( ronda.msg( 'paginas-data' ), $date ) ),
		buttons: [ { text: ronda.msg( 'paginas-inserir' ), 'class': 'ui-priority-primary ui-button-blue', click: submit },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
}

/** Avisa quais mensagens não foram enviadas (nomes das discussões); true se houve alguma */
function notSent( failed ) {
	if ( !failed || !failed.length ) {
		return false;
	}
	mw.notify( ronda.msg( 'paginas-avisos-nao-enviados', ronda.util.listText( failed ) ),
		{ type: 'warn', autoHide: false, title: ronda.msg( 'core-nome' ) } );
	return true;
}

/**
 * Envia as mensagens que vêm depois de impugnar ou recusar. Nunca rejeita (a edição principal
 * já foi feita): resolve com os destinos das que falharam.
 * @param {Array} list [ { to, promise } ]
 */
function sendAll( list ) {
	var failed = [];

	return $.when.apply( $, list.map( function ( m ) {
		return m.promise.then( null, function ( code ) {
			failed.push( m.to );
			// eslint-disable-next-line no-console
			console.warn( '[Ronda] mensagem não enviada: ' + m.to, code );
			return $.Deferred().resolve().promise();
		} );
	} ) ).then( function () {
		return failed;
	} );
}

/** Depois de publicar no formulário: com falha, o núcleo mostra que nem tudo foi feito */
function pendingResult( failed ) {
	return notSent( failed ) ? $.Deferred().reject( 'ronda-avisos' ).promise() : failed;
}

/* ---------------- Impugnar ER/ESR ---------------- */

/*
 * Impugnar (WP:ESR-IMP): tira a marcação de ER ou ESR com uma justificativa no resumo.
 * Opcional: avisar quem propôs (marcado) e abrir um tópico na discussão do artigo
 * (desmarcado). Quem propôs vê "Retirar". Detecção pelas categorias da página.
 */
var IMP = {
	er: { label: 'ER', name: 'eliminação rápida', re: /^(?:ER|ER-múltipla)$/i, cat: /^!Páginas para eliminação rápida(\/|$)/ },
	esr: { label: 'ESR', name: 'eliminação semirrápida', re: /^ESR(2|-.+)?$/i, cat: /^!Páginas para eliminação semirrápida(\/|$)/ }
};

/** 'er', 'esr' ou null, pelas categorias da página atual */
function deletionKind( ctx ) {
	var cats = ronda.pageCategories(),
		cur = String( mw.config.get( 'wgPageName' ) || '' ).replace( /_/g, ' ' );

	if ( !ctx || ctx.page !== cur ) {
		return null;
	}
	// No formulário de edição, pelo texto que está na caixa
	if ( ronda.inEditForm() ) {
		return deletionTemplates( $( '#wpTextbox1' ).val(), 'er' ).length ? 'er'
			: deletionTemplates( $( '#wpTextbox1' ).val(), 'esr' ).length ? 'esr' : null;
	}
	return cats.some( function ( c ) {
		return IMP.er.cat.test( c );
	} ) ? 'er' : cats.some( function ( c ) {
		return IMP.esr.cat.test( c );
	} ) ? 'esr' : null;
}

/** Predefinições de ER/ESR no texto: [ { start, end, name, params } ], com chaves equilibradas */
function deletionTemplates( text, kind ) {
	var found = [],
		re = /\{\{\s*(?:subst:\s*)?([^|{}]+?)\s*(?=[|}])/g,
		live, m, depth, i, inner;

	text = text || '';
	// Procura fora de comentários, <nowiki> etc. (mesmas posições do texto original)
	live = ronda.liveWikitext( text );
	while ( ( m = re.exec( live ) ) ) {
		if ( !IMP[ kind ].re.test( m[ 1 ] ) ) {
			continue;
		}
		depth = 0;
		for ( i = m.index; i < live.length - 1; i++ ) {
			if ( live.substr( i, 2 ) === '{{' ) {
				depth++;
				i++;
			} else if ( live.substr( i, 2 ) === '}}' ) {
				depth--;
				i++;
				if ( !depth ) {
					break;
				}
			}
		}
		if ( depth ) {
			continue;
		}
		inner = text.slice( m.index + 2, i - 1 );
		found.push( { start: m.index, end: i + 1, name: m[ 1 ], params: splitParams( inner ).slice( 1 ) } );
		re.lastIndex = i + 1;
	}
	return found;
}

/** Parâmetros de primeiro nível ("a|{{b|c}}|d" → [ 'a', '{{b|c}}', 'd' ]) */
function splitParams( s ) {
	var out = [ '' ],
		depth = 0,
		i, two;

	for ( i = 0; i < s.length; i++ ) {
		two = s.substr( i, 2 );
		if ( two === '{{' || two === '[[' ) {
			depth++;
			out[ out.length - 1 ] += two;
			i++;
		} else if ( ( two === '}}' || two === ']]' ) && depth ) {
			depth--;
			out[ out.length - 1 ] += two;
			i++;
		} else if ( s[ i ] === '|' && !depth ) {
			out.push( '' );
		} else {
			out[ out.length - 1 ] += s[ i ];
		}
	}
	return out.map( function ( p ) {
		return p.trim();
	} );
}

/**
 * Regra ou justificativa da marcação, para mostrar: o primeiro parâmetro que não seja
 * uma data (a ESR guarda a data do prazo, ex.: "1=3 de dezembro"), sem o "nome=".
 */
function reasonOf( tag ) {
	var er = /^ER-múltipla$/i.test( tag.name || '' ) && ronda.speedy.parse( '{{' + ronda.speedy.MULTI + '|' + ( tag.params || [] ).join( '|' ) + '}}' );

	// {{ER-múltipla}}: todas as regras ("G6, A4"), não só a primeira
	if ( er ) {
		return er.rules.join( ', ' );
	}
	return ( tag.params || [] ).map( function ( p ) {
		return p.replace( /^\s*[\w-]+\s*=\s*/, '' ).trim();
	} ).filter( function ( p ) {
		return p && !/^\d{1,2} de [a-zç]+( de \d{4})?$/i.test( p ) && !/^\{\{\s*subst:/i.test( p );
	} )[ 0 ] || '';
}

/** Texto sem as marcações de ER/ESR (e sem <noinclude> que ficarem vazios) */
function removeDeletionTags( text, kind ) {
	deletionTemplates( text, kind ).reverse().forEach( function ( t ) {
		var end = t.end;

		if ( text[ end ] === '\n' ) {
			end++;
		}
		text = text.slice( 0, t.start ) + text.slice( end );
	} );
	return text.replace( /<noinclude>\s*<\/noinclude>\n?/g, '' ).replace( /^\n+/, '' );
}

/**
 * Quem endossou: quem, depois da marcação, mudou o texto da própria predefinição
 * (acrescentou um endosso, uma assinatura, um argumento). revs: da mais nova até a que marcou.
 */
function endorsers( revs, kind, proposer ) {
	var out = [],
		i, before, after;

	function tagText( r ) {
		var c = r.slots && r.slots.main.content,
			t = c ? deletionTemplates( c, kind )[ 0 ] : null;

		return t ? c.slice( t.start, t.end ) : null;
	}

	for ( i = revs.length - 2; i >= 0; i-- ) {
		before = tagText( revs[ i + 1 ] );
		after = tagText( revs[ i ] );
		if ( before && after && before !== after && revs[ i ].user && revs[ i ].user !== proposer && out.indexOf( revs[ i ].user ) === -1 ) {
			out.push( revs[ i ].user );
		}
	}
	return out;
}

/** Quem marcou: a revisão mais antiga, entre as recentes, que já tem a marcação */
function findProposer( title, kind ) {
	return ronda.api.get( {
		action: 'query',
		titles: title,
		prop: 'revisions',
		rvprop: 'ids|user|timestamp|content',
		rvslots: 'main',
		rvlimit: 50
	} ).then( function ( data ) {
		var revs = ( data.query.pages[ 0 ] || {} ).revisions || [],
			me = ronda.me,
			tagged = null,
			mine = false,
			i;

		for ( i = 0; i < revs.length; i++ ) {
			if ( !revs[ i ].slots || revs[ i ].slots.main.content === undefined || !deletionTemplates( revs[ i ].slots.main.content, kind ).length ) {
				break;
			}
			tagged = revs[ i ];
		}
		// Só se achou a revisão sem marcação (i < revs.length); senão, a marcação é mais antiga
		if ( tagged && i < revs.length ) {
			mine = revs.slice( 0, revs.indexOf( tagged ) ).some( function ( r ) {
				return r.user === me;
			} );
			return { user: tagged.user, revid: tagged.revid, timestamp: tagged.timestamp, improved: mine,
				endorsers: endorsers( revs.slice( 0, revs.indexOf( tagged ) + 1 ), kind, tagged.user ),
				content: revs[ 0 ].slots.main.content };
		}
		return { content: revs[ 0 ] && revs[ 0 ].slots.main.content };
	} );
}

function openImpugn( ctx ) {
	var kind = deletionKind( ctx );

	if ( !kind ) {
		return;
	}
	findProposer( ctx.page, kind ).then( function ( info ) {
		var k = IMP[ kind ],
			me = ronda.me,
			own = info.user === me,
			inForm = ronda.inEditForm(),
			// No formulário, vale o texto da caixa (pode já ter outras mudanças)
			content = inForm ? $( '#wpTextbox1' ).val() : info.content,
			tags = deletionTemplates( content, kind ),
			cbEndorsers = ( info.endorsers || [] ).filter( function ( u ) {
				return u !== me;
			} ).map( function ( u ) {
				return { user: u, cb: ronda.ui.checkbox( ronda.msg( 'paginas-imp-avisar-endosso', u ), false ) };
			} ),
			names = mw.config.get( 'wgFormattedNamespaces' ),
			talk = ctx.ns % 2 === 0 && names[ ctx.ns + 1 ] ? names[ ctx.ns + 1 ] + ':' + String( ctx.title ).replace( /_/g, ' ' ) : null,
			$why = ronda.ui.textarea( '', ronda.msg( own ? 'paginas-imp-motivo-retirar' : 'paginas-imp-motivo-dica' ) ).attr( 'rows', 3 ),
			cbNotify = ronda.ui.checkbox( ronda.msg( 'paginas-imp-avisar', info.user || '' ), false ),
			cbTalk = ronda.ui.checkbox( ronda.msg( 'paginas-imp-discussao' ), false ),
			$head = $( '<div class="ronda-imp-marcacao"></div>' ),
			$help = $( '<div class="ronda-imp-ajuda"></div>' ),
			draft,
			$dlg;

		if ( !tags.length ) {
			mw.notify( ronda.msg( 'paginas-imp-nao-esta-no-texto', k.label ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}

		// Marcação atual: regra ou justificativa, quem marcou e quando
		$head.append( $( '<strong></strong>' ).text( k.label ), reasonOf( tags[ 0 ] ) ? ' — ' + reasonOf( tags[ 0 ] ).slice( 0, 300 ) : '' );
		if ( kind === 'esr' && ronda.esr.current() ) {
			$head.append( $( '<div class="ronda-imp-prazo"></div>' ).text( ronda.msg( 'paginas-info-esr', ronda.esr.label( ronda.esr.current() ) ) ) );
		}
		if ( info.user ) {
			$head.append( $( '<div></div>' ).append(
				ronda.msg( 'paginas-imp-marcada-por' ) + ' ',
				$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Contribs/' + info.user ) ).text( info.user ),
				' · ', $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Diff/' + info.revid ) ).text( ronda.util.formatDate( info.timestamp ) ) ) );
		}

		$help.append( ronda.msg( 'paginas-imp-politicas' ) + ' ',
			// ER: as regras de eliminação rápida; ESR: o que WP:ESR-IMP manda consultar
			( kind === 'er'
				? [ [ 'WP:ER', 'regras de eliminação rápida' ], [ 'Wikipédia:Política de eliminação', 'política de eliminação' ] ]
				: [ [ 'WP:ESR-IMP', 'como impugnar' ], [ 'Wikipédia:Política de eliminação', 'política de eliminação' ], [ 'WP:CDN', 'critérios de notoriedade' ],
					[ 'Wikipédia:Argumentos pertinentes em discussões de eliminação', 'argumentos pertinentes' ],
					[ 'Wikipédia:Argumentos a evitar em discussões de eliminação', 'argumentos a evitar' ] ] ).map( function ( l, i ) {
				return $( '<span></span>' ).append( i ? ' · ' : '', $( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( l[ 0 ] ) ).text( l[ 1 ] ) );
			} ) );
		// Só na ESR: sem melhorias desde a marcação, WP:ESR-IMP recomenda levar a consenso
		if ( kind === 'esr' && !own && !info.improved ) {
			$help.append( $( '<p class="ronda-imp-nota"></p>' ).append( ronda.msg( 'paginas-imp-sem-melhorias' ) + ' ',
				$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( 'WP:ESR-IMP' ) ).text( 'WP:ESR-IMP' ) ) );
		}

		function summary( why ) {
			return ( own ? ronda.msg( 'paginas-imp-resumo-retirar', k.label ) : ronda.msg( 'paginas-imp-resumo', k.label ) ) + ( why ? ': ' + why : '' );
		}

		function submit() {
			var why = $why.val().trim().replace( /\s*\n\s*/g, ' ' );

			if ( !ronda.ui.require( $why, own || !!why ) ) {
				return;
			}
			ronda.ui.setBusy( $dlg, true );
			ronda.editPage( ctx.page, function ( rev ) {
				if ( !deletionTemplates( rev.content, kind ).length ) {
					return $.Deferred().reject( 'ronda-imp-sem-marcacao' ).promise();
				}
				return ronda.params( {
					text: removeDeletionTags( rev.content, kind ),
					summary: summary( why ),
					nocreate: true,
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'deletion' )
				} );
			} ).then( function ( res ) {
				var follow = {
					page: ctx.page,
					kind: kind,
					why: why,
					talk: !own && why && talk && cbTalk.isChecked() ? talk : null,
					notify: own ? [] : ( info.user && cbNotify.isChecked() ? [ info.user ] : [] ).concat( cbEndorsers.filter( function ( e ) {
						return e.cb.isChecked();
					} ).map( function ( e ) {
						return e.user;
					} ) )
				};

				// No formulário: o aviso e o tópico só depois de a edição ser publicada
				if ( res && res.form ) {
					if ( follow.talk || follow.notify.length ) {
						ronda.ui.onSave( 'impugnar', follow );
					}
					return;
				}
				return impugnFollowUps( follow );
			} ).then( function ( failed ) {
				draft.clear();
				done( $dlg, inForm ? ronda.msg( 'paginas-imp-no-texto', k.label ) : ronda.msg( own ? 'paginas-imp-retirada' : 'paginas-imp-feita', k.label ), null, failed );
			}, function ( code, data ) {
				ronda.ui.setBusy( $dlg, false );
				if ( code === 'ronda-imp-sem-marcacao' ) {
					mw.notify( ronda.msg( 'paginas-imp-nao-esta-no-texto', k.label ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				} else {
					ronda.fail( code, data );
				}
			} );
		}

		draft = ronda.ui.draft( 'impugnar:' + ctx.page, { justificativa: $why } );
		$dlg = ronda.ui.dialog( {
			title: ronda.msg( own ? 'paginas-imp-titulo-retirar' : 'paginas-imp-titulo', k.label, ctx.page ),
			width: 560,
			content: $( '<div></div>' ).append( $head, ronda.ui.row( ronda.msg( own ? 'paginas-imp-motivo-opcional' : 'paginas-imp-motivo' ), $why ), $help,
				own || !info.user ? $() : cbNotify.$element, own ? $() : cbEndorsers.map( function ( e ) {
					return e.cb.$element;
				} ), own || !talk ? $() : cbTalk.$element ),
			buttons: [ { text: ronda.msg( own ? 'paginas-imp-botao-retirar' : 'paginas-imp-botao' ), 'class': 'ui-priority-primary ui-button-blue', click: submit },
				{ text: ronda.msg( 'core-previa-botao' ), click: function () {
					ronda.ui.previewEdit( ctx.page, removeDeletionTags( inForm ? $( '#wpTextbox1' ).val() : info.content, kind ) );
				} },
				{ text: ronda.msg( 'core-cancelar' ), click: function () {
					ronda.ui.close( $dlg );
				} } ]
		} );
		$why.trigger( 'focus' );
	}, ronda.fail );
}

/**
 * Depois da impugnação: o tópico na discussão da página e os avisos (a quem propôs e a
 * quem endossou). Só dados em `a` (vem também do sessionStorage, depois de publicar).
 * Falhas aqui não desfazem a impugnação.
 */
function impugnFollowUps( a ) {
	var k = IMP[ a.kind ],
		base = ronda.msg( 'paginas-imp-resumo', k.label ),
		after = [];

	if ( a.talk ) {
		after.push( { to: a.talk, promise: ronda.api.newSection( a.talk, ronda.msg( 'paginas-imp-titulo-discussao', k.name ),
			a.why + ' ~~' + '~~', ronda.params( { sectiontitle: ronda.msg( 'paginas-imp-titulo-discussao', k.name ),
				summary: base, watchlist: ronda.config.watchlist, watchlistexpiry: ronda.watchExpiry( 'deletion' ) } ) ) } );
	}
	( a.notify || [] ).forEach( function ( u ) {
		after.push( { to: u, promise: ronda.notifyUser( u, ronda.msg( 'paginas-imp-titulo-aviso', k.name, a.page ),
			ronda.msg( 'paginas-imp-texto-aviso', u, k.name, a.page ) + ( a.why ? ': ' + a.why : '' ) + '. ~~' + '~~',
			ronda.msg( 'paginas-imp-resumo-aviso', k.label, a.page ) ) } );
	} );
	return sendAll( after );
}

ronda.pending.register( 'impugnar', function ( a ) {
	return impugnFollowUps( a ).then( pendingResult );
} );

/*
 * Recusar ER (quem pode eliminar): retira a marcação de eliminação rápida, com o motivo,
 * avisa quem marcou (opcional) e, se for o caso, abre em seguida a ESR ou o consenso
 * para a mesma página.
 */
function openDecline( ctx ) {
	findProposer( ctx.page, 'er' ).then( function ( info ) {
		// Quem marcou é você: o caminho é retirar a própria proposta (o diálogo do Impugnar)
		if ( info.user && info.user === ronda.me ) {
			openImpugn( ctx );
			return;
		}
		declineDialog( ctx, info );
	}, ronda.fail );
}

function declineDialog( ctx, info ) {
	( function () {
		var me = ronda.me,
			inForm = ronda.inEditForm(),
			content = inForm ? $( '#wpTextbox1' ).val() : info.content,
			tags = deletionTemplates( content, 'er' ),
			rule = tags.length ? reasonOf( tags[ 0 ] ) : '',
			$why = ronda.ui.textarea( '', ronda.msg( 'paginas-rec-motivo-dica' ) ).attr( 'rows', 3 ),
			next = ronda.ui.radios( [
				[ '', ronda.msg( 'paginas-rec-so-recusar' ) ],
				[ 'semirrapida', ronda.msg( 'paginas-rec-esr' ) ],
				[ 'consenso', ronda.msg( 'paginas-rec-consenso' ) ]
			].filter( function ( o ) {
				var m = o[ 0 ] && ronda.getModule( o[ 0 ] );

				return !o[ 0 ] || ( m && !ronda.lockedFor( m, ctx ) );
			} ), '' ),
			cbNotify = ronda.ui.checkbox( ronda.msg( 'paginas-imp-avisar', info.user || '' ), true ),
			// Como no Impugnar: avisar também quem endossou e abrir um tópico na discussão
			cbEndorsers = ( info.endorsers || [] ).filter( function ( u ) {
				return u !== me && u !== info.user;
			} ).map( function ( u ) {
				return { user: u, cb: ronda.ui.checkbox( ronda.msg( 'paginas-imp-avisar-endosso', u ), false ) };
			} ),
			names = mw.config.get( 'wgFormattedNamespaces' ),
			talk = ctx.ns % 2 === 0 && names[ ctx.ns + 1 ] ? names[ ctx.ns + 1 ] + ':' + String( ctx.title ).replace( /_/g, ' ' ) : null,
			cbTalk = ronda.ui.checkbox( ronda.msg( 'paginas-imp-discussao' ), false ),
			$head = $( '<div class="ronda-imp-marcacao"></div>' ),
			$dlg;

		if ( !tags.length ) {
			mw.notify( ronda.msg( 'paginas-imp-nao-esta-no-texto', 'ER' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}

		$head.append( $( '<strong></strong>' ).text( 'ER' ), rule ? ' — ' + rule.slice( 0, 300 ) : '' );
		if ( info.user ) {
			$head.append( $( '<div></div>' ).append(
				ronda.msg( 'paginas-imp-marcada-por' ) + ' ',
				$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Contribs/' + info.user ) ).text( info.user ),
				' · ', $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Diff/' + info.revid ) ).text( ronda.util.formatDate( info.timestamp ) ) ) );
		}

		function submit() {
			var why = $why.val().trim().replace( /\s*\n\s*/g, ' ' ),
				then = next.value(),
				notify = ( info.user && info.user !== me && cbNotify.isChecked() ? [ info.user ] : [] ).concat( cbEndorsers.filter( function ( e ) {
					return e.cb.isChecked();
				} ).map( function ( e ) {
					return e.user;
				} ) ),
				talkPage = talk && cbTalk.isChecked() ? talk : null;

			if ( !ronda.ui.require( $why, !!why ) ) {
				return;
			}
			ronda.ui.setBusy( $dlg, true );
			ronda.editPage( ctx.page, function ( rev ) {
				if ( !deletionTemplates( rev.content, 'er' ).length ) {
					return $.Deferred().reject( 'ronda-imp-sem-marcacao' ).promise();
				}
				return ronda.params( {
					text: removeDeletionTags( rev.content, 'er' ),
					summary: ronda.msg( 'paginas-rec-resumo', rule ) + ': ' + why,
					nocreate: true,
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'deletion' )
				} );
			} ).then( function ( res ) {
				var follow = { page: ctx.page, rule: rule, why: why, notify: notify, talk: talkPage };

				if ( !notify.length && !talkPage ) {
					return;
				}
				if ( res && res.form ) {
					ronda.ui.onSave( 'recusar-er', follow );
					return;
				}
				return declineFollowUps( follow );
			} ).then( function ( failed ) {
				var mod = then && ronda.getModule( then ),
					warned = notSent( failed );

				mw.notify( inForm ? ronda.msg( 'paginas-imp-no-texto', 'ER' ) : ronda.msg( 'paginas-rec-feita' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
				ronda.ui.close( $dlg );
				// Em seguida, a proposta de ESR ou de consenso para a mesma página
				if ( mod ) {
					mod.open( ctx );
				} else if ( !inForm && !warned ) {
					location.reload();
				}
			}, function ( code, data ) {
				ronda.ui.setBusy( $dlg, false );
				if ( code === 'ronda-imp-sem-marcacao' ) {
					mw.notify( ronda.msg( 'paginas-imp-nao-esta-no-texto', 'ER' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				} else {
					ronda.fail( code, data );
				}
			} );
		}

		$dlg = ronda.ui.dialog( {
			title: ronda.msg( 'paginas-rec-titulo', ctx.page ),
			width: 560,
			content: $( '<div></div>' ).append( $head, ronda.ui.row( ronda.msg( 'paginas-imp-motivo' ), $why ),
				ronda.ui.row( ronda.msg( 'paginas-rec-depois' ), next.$element ),
				info.user && info.user !== me ? cbNotify.$element : $(), cbEndorsers.map( function ( e ) {
					return e.cb.$element;
				} ), talk ? cbTalk.$element : $() ),
			buttons: [ { text: ronda.msg( 'paginas-rec-botao' ), 'class': 'ui-priority-primary ui-button-red', click: submit },
				{ text: ronda.msg( 'core-previa-botao' ), click: function () {
					ronda.ui.previewEdit( ctx.page, removeDeletionTags( inForm ? $( '#wpTextbox1' ).val() : info.content, 'er' ) );
				} },
				{ text: ronda.msg( 'core-cancelar' ), click: function () {
					ronda.ui.close( $dlg );
				} } ]
		} );
		$why.trigger( 'focus' );
	}() );
}

/**
 * Depois da recusa: os avisos (a quem marcou e a quem endossou) e o tópico na discussão.
 * Também depois de publicar, pelo sessionStorage; `notify` antigo (um nome só) ainda vale.
 */
function declineFollowUps( a ) {
	var users = Array.isArray( a.notify ) ? a.notify : a.notify ? [ a.notify ] : [],
		after = users.map( function ( u ) {
			return { to: u, promise: ronda.notifyUser( u, ronda.msg( 'paginas-rec-titulo-aviso', a.page ),
				ronda.msg( 'paginas-rec-texto-aviso', u, a.page, a.rule || '—' ) + ': ' + a.why + '. ~~' + '~~',
				ronda.msg( 'paginas-rec-resumo-aviso', a.page ) ) };
		} );

	if ( a.talk ) {
		after.push( { to: a.talk, promise: ronda.api.newSection( a.talk, ronda.msg( 'paginas-rec-titulo-discussao' ),
			a.why + ' ~~' + '~~', ronda.params( { sectiontitle: ronda.msg( 'paginas-rec-titulo-discussao' ),
				summary: ronda.msg( 'paginas-rec-resumo', a.rule || '' ), watchlist: ronda.config.watchlist,
				watchlistexpiry: ronda.watchExpiry( 'deletion' ) } ) ) } );
	}
	return sendAll( after );
}

ronda.pending.register( 'recusar-er', function ( a ) {
	return declineFollowUps( a ).then( pendingResult );
} );

/**
 * Item do Wikidata ligado a uma página deste wiki, consultado no próprio Wikidata
 * (ligação do item para a página). Resolve com o Q ou null; falhas resolvem null.
 */
ronda.wikidataItem = function ( title ) {
	return $.ajax( {
		url: 'https://www.wikidata.org/w/api.php',
		dataType: 'json',
		data: { action: 'wbgetentities', sites: mw.config.get( 'wgDBname' ) || 'ptwiki', titles: title,
			props: 'info', format: 'json', formatversion: 2, origin: '*' }
	} ).then( function ( d ) {
		var ids = Object.keys( ( d && d.entities ) || {} ).filter( function ( k ) {
			return /^Q\d+$/.test( k ) && !d.entities[ k ].missing;
		} );

		return ids[ 0 ] || null;
	}, function () {
		return $.Deferred().resolve( null ).promise();
	} );
};

ronda.impugn = { kind: deletionKind, templates: deletionTemplates, remove: removeDeletionTags, reasonOf: reasonOf, endorsers: endorsers };

/* ---------------- Registro ---------------- */

function isPage( ctx ) {
	return ronda.isTaggable( ctx );
}

ronda.registerModule( {
	id: 'redirecionar',
	label: ronda.msg( 'paginas-redirecionar-botao' ),
	title: ronda.msg( 'paginas-redirecionar-para-outro-titulo' ),
	order: 14,
	isAvailable: function ( ctx ) {
		return isPage( ctx ) && ctx.ns % 2 === 0 && [ 6, 8, 828 ].indexOf( ctx.ns ) === -1
			&& ronda.can( 'edit' );
	},
	open: openRedirect
} );

ronda.registerModule( {
	id: 'impugnar',
	// Rótulo conforme a marcação da página atual: "Impugnar ER" ou "Impugnar ESR"
	get label() {
		var kind = deletionKind( ronda.ctx );

		return ronda.msg( 'paginas-imp-rotulo', kind ? IMP[ kind ].label : 'ER/ESR' );
	},
	title: ronda.msg( 'paginas-imp-dica' ),
	order: 27,
	isAvailable: function ( ctx ) {
		var kind = deletionKind( ctx );

		// Numa ER, quem pode eliminar usa o Recusar ER, que faz o mesmo e mais (um botão só)
		return ( ctx.type === 'view' || ctx.type === 'diff' || ( ctx.type === 'edit' && ronda.inEditForm() ) ) &&
			ctx.exists && !!kind && ronda.can( 'edit' ) && !( kind === 'er' && ronda.can( 'delete' ) );
	},
	open: openImpugn
} );

ronda.registerModule( {
	id: 'recusar-er',
	admin: true,
	rights: [ 'delete' ],
	label: ronda.msg( 'paginas-rec-rotulo' ),
	title: ronda.msg( 'paginas-rec-dica' ),
	order: 28,
	isAvailable: function ( ctx ) {
		return ( ctx.type === 'view' || ctx.type === 'diff' || ( ctx.type === 'edit' && ronda.inEditForm() ) ) &&
			ctx.exists && deletionKind( ctx ) === 'er' && ronda.can( 'delete' ) && ronda.can( 'edit' );
	},
	open: openDecline
} );

ronda.registerModule( {
	id: 'esboco',
	label: 'Esboço',
	title: ronda.msg( 'paginas-marcar-o-artigo-como-esboco' ),
	order: 12,
	isAvailable: function ( ctx ) {
		return isPage( ctx ) && ctx.ns === 0 && ctx.exists && !ctx.isRedirect && ronda.can( 'edit' );
	},
	open: openStub
} );

ronda.registerModule( {
	id: 'fusao',
	label: ronda.msg( 'paginas-fusao' ),
	title: ronda.msg( 'paginas-propor-a-fusao-desta-pagina-com' ),
	order: 16,
	isAvailable: function ( ctx ) {
		return isPage( ctx ) && ctx.exists && !ctx.isRedirect && ( ctx.ns === 0 || ctx.ns === 10 ) && ronda.can( 'edit' );
	},
	open: openMerge
} );

ronda.registerModule( {
	id: 'busca',
	label: ronda.msg( 'paginas-busca' ),
	title: ronda.msg( 'paginas-opcoes-para-a-busca-de-fontes' ),
	order: 40,
	isAvailable: function ( ctx ) {
		return isPage( ctx ) && ctx.ns === 0;
	},
	open: openSearch
} );

ronda.registerModule( {
	id: 'petscan',
	label: ronda.msg( 'paginas-petscan' ),
	title: ronda.msg( 'paginas-procurar-paginas-nesta-categoria-com-o' ),
	order: 40,
	isAvailable: function ( ctx ) {
		return isPage( ctx ) && ctx.ns === 14 && ctx.exists;
	},
	open: openPetScan
} );

ronda.registerModule( {
	id: 'info',
	label: ronda.msg( 'paginas-informacoes' ),
	title: ronda.msg( 'paginas-informacoes-sobre-a-pagina-ou-usuario' ),
	order: 1,
	isAvailable: function ( ctx ) {
		var parts = infoParts( ctx );

		return parts.user || parts.page;
	},
	open: openInfo,
	prefetch: prefetchInfo
} );

ronda.registerModule( {
	id: 'pedido',
	label: ronda.msg( 'paginas-pedido' ),
	title: ronda.msg( 'paginas-fazer-um-pedido-sobre-uma-pagina' ),
	order: 44,
	isAvailable: function ( ctx ) {
		return ronda.can( 'edit' );
	},
	open: openRequest
} );

ronda.registerModule( {
	id: 'naoassinou',
	label: ronda.msg( 'paginas-nao-assinou' ),
	title: 'Inserir {{Não assinou}} no texto',
	order: 46,
	isAvailable: function ( ctx ) {
		return ctx.type === 'edit' && ( ctx.ns % 2 === 1 || ctx.ns === 4 ) && $( '#wpTextbox1' ).length > 0;
	},
	open: openUnsigned
} );

}( window.ronda ) );

/* ===== Ronda-admin.js ===== */
/**
 * Ronda — administração
 *
 * Reúne os módulos que exigem direitos administrativos:
 * Eliminar, Desligar, Proteger, Bloquear, Restaurar e Lote.
 * Cada módulo continua no seu próprio bloco (escopo isolado).
 */

/**
 * Ronda — módulo de eliminação
 *
 * Para quem tem o direito "delete" (administradores e eliminadores).
 * Inspirado no FastButtonsEliminar:
 * - Motivos de MediaWiki:Deletereason-dropdown expandidos para o domínio da
 *   página (o menu da pt.wiki varia por domínio), com cache de 1 semana e
 *   botão para atualizar a lista. Em ficheiros, os de
 *   MediaWiki:Filedelete-reason-dropdown vêm primeiro. O catálogo
 *   ronda.catalog.deletionReasons prevalece sobre o menu (withCatalogRules).
 * - Motivo sugerido no topo do menu: regra da marcação {{ER|…}}; em páginas
 *   de discussão, D1 (discussão sem página principal) ou D2 (discussão de
 *   página existente).
 * Além disso:
 * - Avisa sobre afluentes, transclusões e usos de ficheiro.
 * - Elimina a discussão e os redirecionamentos para a página (prop=redirects,
 *   não os afluentes), se pedido.
 * - Pode abrir o módulo Desligar logo depois.
 *
 * As propostas (ER/ESR) e a eliminação por consenso ficam em Ronda-paginas.js.
 */
/* jshint laxbreak: true */
/* global mw, $ */
/* Arquivo de origem dos módulos registrados a seguir (no gadget, a barra os ordena por ele) */
window.ronda.currentFile = 'Ronda-admin.js';

( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

function countLabel( list ) {
	return list.length >= 500 ? '500+' : String( list.length );
}

function ruleRegExp( rule ) {
	// "A4" casa com "A4 - …" e com âncoras como "ERa4"
	return new RegExp( '(^|[^A-Za-z0-9])' + rule + '($|[^0-9])|ER' + rule.toLowerCase() + '(?![0-9])', 'i' );
}

/** Menus de motivos de eliminação: em ficheiros, o de ficheiros primeiro (como em Especial:Eliminar ficheiro) */
function deleteMessages( ctx ) {
	return ctx.ns === 6 ? [ 'filedelete-reason-dropdown', 'deletereason-dropdown' ] : 'deletereason-dropdown';
}

/** Código da regra no rótulo (ex.: "D2 - …" → "D2") */
function ruleCode( option ) {
	var m = /^([A-Z]\d+)\s*-/.exec( option.label || '' );

	return m ? m[ 1 ] : null;
}

/** Grupos de ronda.catalog.deletionReasons que valem para os domínios dados */
function catalogGroupsFor( nsList ) {
	return ( ronda.catalog.deletionReasons || [] ).filter( function ( g ) {
		return !g.ns || nsList.some( function ( ns ) {
			return g.ns === 'talk' ? ns % 2 === 1 : g.ns.indexOf( ns ) !== -1;
		} );
	} );
}

/**
 * Aplica o catálogo (ronda.catalog.deletionReasons) ao menu nativo; o catálogo
 * prevalece. Para os domínios dados:
 * - uma regra de ER do catálogo substitui a do menu com o mesmo código, no mesmo
 *   lugar, ou entra junto das regras irmãs se faltar (ex.: D2 depois da D1);
 * - opções sem código marcadas com add: true entram sempre, depois das regras
 *   do grupo.
 */
function withCatalogRules( nsList, groups ) {
	groups = groups.map( function ( g ) {
		return { label: g.label, options: g.options.slice() };
	} );

	function groupOf( option ) {
		return groups.filter( function ( g ) {
			return g.options.indexOf( option ) !== -1;
		} )[ 0 ];
	}

	function hasValue( value ) {
		return groups.some( function ( g ) {
			return g.options.some( function ( o ) {
				return o.value === value;
			} );
		} );
	}

	catalogGroupsFor( nsList ).forEach( function ( cg ) {
		var last = null;

		function insert( o ) {
			var target = last ? groupOf( last ) : null;

			if ( !target ) {
				target = groups.filter( function ( g ) {
					return g.label === cg.label;
				} )[ 0 ];
			}
			if ( !target ) {
				target = { label: cg.label, options: [] };
				groups.push( target );
			}
			target.options.splice( last && target.options.indexOf( last ) !== -1
				? target.options.indexOf( last ) + 1 : target.options.length, 0, o );
			last = o;
		}

		cg.options.forEach( function ( o ) {
			var code = ruleCode( o ),
				found, g;

			if ( !code ) {
				if ( o.add && !hasValue( o.value ) ) {
					insert( o );
				}
				return;
			}

			found = ronda.findReason( groups, ruleRegExp( code ) );
			if ( found ) {
				g = groupOf( found );
				g.options[ g.options.indexOf( found ) ] = o;
				last = o;
			} else {
				insert( o );
			}
		} );
	} );

	return groups;
}

ronda.withCatalogRules = withCatalogRules;

/** Motivos de eliminação da página (com as regras de discussão completas) */
function deleteReasons( ctx, refresh ) {
	return ronda.reasons( deleteMessages( ctx ), ctx, refresh ).then( function ( groups ) {
		return withCatalogRules( [ ctx.ns ], groups );
	} );
}

function suggestReason( ctx, page, text, groups ) {
	var er = ronda.speedy.parse( text ),
		rules = er ? er.rules.filter( function ( r ) {
			return r !== '0';
		} ) : [],
		isTalk = ctx.ns % 2 === 1;

	// {{ER-múltipla}}: o motivo é a lista de regras, como no resumo que a própria caixa sugere
	if ( rules.length > 1 ) {
		return { rule: rules.join( ', ' ), rules: rules, option: null };
	}
	if ( rules.length ) {
		return {
			rule: rules[ 0 ],
			rules: rules,
			option: ronda.findReason( groups, ruleRegExp( rules[ 0 ] ) )
		};
	}

	if ( isTalk && !page.subjectid ) {
		return { rule: 'D1', option: ronda.findReason( groups, ruleRegExp( 'D1' ) ) };
	}

	if ( isTalk ) {
		return { rule: 'D2', option: ronda.findReason( groups, ruleRegExp( 'D2' ) ) };
	}

	return null;
}

function showForm( ctx, page, groups ) {
	var text = ( page.revisions && page.revisions[ 0 ] && page.revisions[ 0 ].slots.main.content ) || '',
		erTag = ronda.speedy.parse( text ),
		erNote = erTag ? erTag.obs : '',
		otherProcess = /\{\{\s*(?:subst:)?(?:ESR[\w\-]*|apagar\d*|Página para eliminar)\s*[|}]/i.test( ronda.liveWikitext( text ) ),
		// Redirecionamentos para a página vêm da tabela de redirecionamentos (prop=redirects):
		// um afluente marcado como redirecionamento pode apontar para outra página e só
		// ligar a esta (ex.: módulo que redireciona para outro e liga à própria /doc)
		redirects = page.redirects || [],
		redirectTitles = redirects.map( function ( r ) {
			return r.title;
		} ),
		links = ( page.backlinks || [] ).filter( function ( b ) {
			return redirectTitles.indexOf( b.title ) === -1;
		} ),
		embedded = page.embeddedin || [],
		fileUsage = page.imageusage || [],
		suggestion = suggestReason( ctx, page, text, groups ),
		reasonFields = ronda.ui.reasonFields(
			function ( refresh ) {
				return deleteReasons( ctx, refresh );
			}, ctx, groups, suggestion && suggestion.option
		),
		// Discussão: só em domínios de conteúdo e nunca a discussão de uma página raiz de usuário
		canDeleteTalk = !!page.talkid && ctx.ns % 2 === 0 && !( ctx.ns === 2 && ctx.title.indexOf( '/' ) === -1 ),
		$content = $( '<div></div>' ),
		cbTalk, cbRedirects, cbUnlink, $dlg;

	if ( suggestion && suggestion.rules && suggestion.rules.length > 1 ) {
		$content.append( ronda.ui.message( 'highlight', $( '<span></span>' ).text(
			ronda.msg( 'admin-marcada-para-eliminacao-rapida-pelas-regras', suggestion.rule )
		) ) );
	} else if ( suggestion && suggestion.rule.charAt( 0 ) !== 'D' ) {
		$content.append( ronda.ui.message( 'highlight', $( '<span></span>' ).text(
			ronda.msg( 'admin-marcada-para-eliminacao-rapida-pela-regra', suggestion.rule, suggestion.option ? '' : ronda.msg( 'admin-a-regra-nao-foi-encontrada-no' ) )
		) ) );
	}

	if ( suggestion && suggestion.rules && suggestion.rules.length > 1 ) {
		reasonFields.$extra.val( suggestion.rules.map( function ( r ) {
			return '[[WP:ER|' + r + ']]';
		} ).join( ', ' ) );
	} else if ( suggestion && !suggestion.option ) {
		reasonFields.$extra.val( '[[WP:ER|ER]] ' + suggestion.rule );
	}

	if ( erNote ) {
		reasonFields.$extra.val(
			( reasonFields.$extra.val() ? reasonFields.$extra.val() + ' — ' : '' ) + erNote
		);
	}

	if ( otherProcess ) {
		$content.append( ronda.ui.message( 'error', $( '<span></span>' ).text(
			ronda.msg( 'admin-a-pagina-esta-em-eliminacao-semirrapida' )
		) ) );
	}

	if ( links.length || embedded.length || fileUsage.length ) {
		$content.append( ronda.ui.message( 'highlight', $( '<span></span>' ).append(
			document.createTextNode(
				ronda.msg( 'admin-afluentes-transclusoes', countLabel( links ), countLabel( embedded ), ctx.ns === 6 ? ronda.msg( 'admin-usos-do-ficheiro', countLabel( fileUsage ) ) : '' )
			),
			$( '<a target="_blank"></a>' )
				.attr( 'href', mw.util.getUrl( 'Special:WhatLinksHere/' + ctx.page ) )
				.text( ronda.msg( 'paginas-ver-lista' ) )
		) ) );
	}

	$content.append( reasonFields.$element );

	if ( canDeleteTalk ) {
		// A discussão de usuário (PDU) só sai junto da página de usuário se for pedido explicitamente
		cbTalk = ctx.ns === 2
			? ronda.ui.checkbox( ronda.msg( 'admin-eliminar-tambem-a-pdu' ), false )
			: ronda.ui.checkbox( ronda.msg( 'admin-eliminar-tambem-a-pagina-de-discussao' ), true );
		$content.append( cbTalk.$element );
	}

	if ( redirects.length ) {
		cbRedirects = ronda.ui.checkbox(
			ronda.msg( 'admin-eliminar-tambem-redirecionamento-s-para-esta', redirects.length, redirects.length <= 5 ? ': ' + redirectTitles.join( ', ' ) : '' ),
			true
		);
		$content.append( cbRedirects.$element );
	}

	if ( ( links.length || fileUsage.length ) && ronda.getModule( 'desligar' ) ) {
		cbUnlink = ronda.ui.checkbox( ronda.msg( 'admin-remover-as-ligacoes-afluentes-depois-abre' ), false );
		$content.append( cbUnlink.$element );
	}

	function submit() {
		var reason = reasonFields.value(),
			current = [];

		if ( !ronda.ui.require( reasonFields.$extra, !!reason ) ) {
			return;
		}

		ronda.ui.setBusy( $dlg, true );

		// A página mudou desde que o diálogo abriu (ex.: marcação removida, texto reescrito)? Pergunta antes
		// Os redirecionamentos também são lidos de novo: um deles pode ter virado artigo ou mudado de destino
		ronda.api.get( { action: 'query', titles: ctx.page, prop: 'info|redirects', rdprop: 'title', rdlimit: 'max' } ).then( function ( d ) {
			var now = ( d.query.pages || [] )[ 0 ] || {},
				still = ( now.redirects || [] ).map( function ( r ) {
					return r.title;
				} );

			current = redirects.filter( function ( r ) {
				return still.indexOf( r.title ) !== -1;
			} );

			var go = function () {
				return ronda.post( {
					action: 'delete',
					title: ctx.page,
					reason: reason,
					deletetalk: !!( cbTalk && cbTalk.isChecked() )
				} );
			};

			if ( page.lastrevid && now.lastrevid && now.lastrevid !== page.lastrevid ) {
				return ronda.ui.confirm( ronda.msg( 'admin-pagina-mudou-confirmar' ), ronda.msg( 'admin-eliminar-botao' ) ).then( go );
			}
			return go();
		} ).then( function () {
			mw.notify( ronda.msg( 'admin-pagina-eliminada' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );

			if ( !cbRedirects || !cbRedirects.isChecked() ) {
				return;
			}

			return ronda.sequence( current, function ( r ) {
				return ronda.post( {
					action: 'delete',
					title: r.title,
					reason: ronda.config.deletion.redirectReason
				} );
			} ).then( function ( results ) {
				var failed = results.filter( function ( r ) {
					return !r.ok;
				} );

				mw.notify(
					ronda.msg( 'admin-redirecionamento-s-eliminado-s', results.length - failed.length, failed.length ? ronda.msg( 'admin-falharam', failed.map( function ( r ) {
							return r.item.title;
						} ).join( ', ' ) ) : '.' ),
					{ type: failed.length ? 'warn' : 'success', title: ronda.msg( 'core-nome' ) }
				);
			} );
		} ).then( function () {
			ronda.ui.close( $dlg );

			if ( cbUnlink && cbUnlink.isChecked() ) {
				ronda.getModule( 'desligar' ).open( ctx, { reason: reason } );
			} else {
				location.reload();
			}
		}, function ( code, data ) {
			ronda.ui.setBusy( $dlg, false );
			if ( code !== 'ronda-cancelled' ) {
				ronda.fail( code, data );
			}
		} );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'admin-eliminar-titulo', ctx.page ),
		content: $content,
		buttons: [ {
			text: ronda.msg( 'admin-eliminar-botao' ),
			'class': 'ui-priority-primary ui-button-red',
			click: submit
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );
}

function open( ctx ) {
	var lists = [ 'backlinks', 'embeddedin' ],
		query = {
			action: 'query',
			titles: ctx.page,
			prop: 'revisions|info|redirects',
			rvprop: 'content',
			rvslots: 'main',
			inprop: 'talkid|subjectid',
			rdprop: 'title',
			rdlimit: 'max',
			bltitle: ctx.page,
			bllimit: 'max',
			eititle: ctx.page,
			eilimit: 'max'
		};

	if ( ctx.ns === 6 ) {
		lists.push( 'imageusage' );
		query.iutitle = ctx.page;
		query.iulimit = 'max';
	}
	query.list = lists.join( '|' );

	$.when(
		ronda.api.get( query ),
		deleteReasons( ctx )
	).then( function ( res, groups ) {
		var data = res[ 0 ],
			page = data.query.pages[ 0 ];

		if ( page.missing ) {
			ronda.notifyStale( ronda.msg( 'admin-a-pagina-nao-existe-talvez-ja' ) );
			return;
		}

		page.backlinks = data.query.backlinks;
		page.embeddedin = data.query.embeddedin;
		page.imageusage = data.query.imageusage;

		if ( !groups.length ) {
			mw.notify( ronda.msg( 'admin-nao-foi-possivel-carregar-os-motivos' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
		}

		showForm( ctx, page, groups );
	}, ronda.fail );
}

ronda.registerModule( {
	id: 'eliminar',
	admin: true,
	rights: [ 'delete' ],
	label: ronda.msg( 'admin-eliminar-botao' ),
	title: ronda.msg( 'admin-eliminar-esta-pagina' ),
	order: 30,
	isAvailable: function ( ctx ) {
		// Discussões de usuário: só subpáginas e as de usuários que não existem (ronda.lockedFor)
		return ctx.ns >= 0
			&& ctx.exists
			&& ronda.isPageContext( ctx )
			&& ronda.can( 'delete' );
	},
	open: open
} );

}( window.ronda ) );

/**
 * Ronda — módulo Desligar (remoção de ligações afluentes)
 *
 * - Páginas: [[Alvo]] → Alvo; [[Alvo|texto]] → texto; [[Alvo#seção|texto]] → texto.
 * - Ficheiros: remove [[Ficheiro:X|…]] (com colchetes aninhados), linhas de
 *   <gallery> e comenta parâmetros de infocaixa (| imagem = X.jpg).
 *   [[:Ficheiro:X|texto]] vira texto.
 * - Edições em sequência, com barra de progresso (jQuery UI progressbar),
 *   usando mw.Api#edit (detecção de conflito nativa).
 * - Domínios: unlink.namespaces e, com unlink.currentNamespace, o da própria página.
 * Ligações vindas de predefinições não aparecem no texto e são relatadas.
 */
/* jshint laxbreak: true */
/* global mw, $ */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

/* ---------------- texto (funções puras) ---------------- */

/** Padrão que ignora maiúsculas/minúsculas e trata espaço = sublinhado */
function caseInsensitive( s ) {
	return s.split( '' ).map( function ( c ) {
		var u = c.toUpperCase(),
			l = c.toLowerCase();

		if ( c === '_' || c === ' ' ) {
			return '[ _]+';
		}
		return ( u !== l && u.length === 1 && l.length === 1 )
			? '[' + u + l + ']'
			: mw.util.escapeRegExp( c );
	} ).join( '' );
}

/** Título sem domínio; só a primeira letra é insensível a maiúsculas */
function titlePattern( title ) {
	var first = title.charAt( 0 ),
		rest = title.slice( 1 );

	return caseInsensitive( first ) + mw.util.escapeRegExp( rest ).replace( /[ _]+/g, '[ _]+' );
}

/** Todos os nomes e aliases do domínio (ex.: Ficheiro|Arquivo|Imagem|File|Image) */
function nsPattern( ns ) {
	var ids = mw.config.get( 'wgNamespaceIds' ),
		names = Object.keys( ids ).filter( function ( k ) {
			return ids[ k ] === ns && k !== '';
		} ).sort( function ( a, b ) {
			return b.length - a.length;
		} );

	return names.length ? '(?:' + names.map( caseInsensitive ).join( '|' ) + ')' : '';
}

/** Índice logo após o "]]" que fecha o "[[" em i, contando aninhamento */
function findClose( text, i ) {
	var depth = 0;

	while ( i < text.length ) {
		if ( text.substr( i, 2 ) === '[[' ) {
			depth++;
			i += 2;
		} else if ( text.substr( i, 2 ) === ']]' ) {
			depth--;
			i += 2;
			if ( depth === 0 ) {
				return i;
			}
		} else {
			i++;
		}
	}

	return -1;
}

function unlinkPage( text, ns, title ) {
	var prefix = ns === 0 ? '' : nsPattern( ns ) + '\\s*:\\s*',
		re = new RegExp(
			'\\[\\[\\s*:?\\s*(' + prefix + titlePattern( title ) + ')\\s*(?:#[^\\]|]*)?(?:\\|([^\\]]*))?\\]\\]',
			'g'
		);

	return text.replace( re, function ( m, target, label ) {
		return label ? label : target;
	} );
}

function unlinkFile( text, title ) {
	var m, end, out = '', last = 0,
		prefix = nsPattern( 6 ),
		name = titlePattern( title ),
		colonLink = new RegExp( '\\[\\[\\s*:\\s*(' + prefix + '\\s*:\\s*' + name + ')\\s*(?:\\|([^\\]]*))?\\]\\]', 'g' ),
		embed = new RegExp( '\\[\\[\\s*' + prefix + '\\s*:\\s*' + name + '\\s*(?=[|\\]])', 'g' ),
		galleryLine = new RegExp( '^\\s*(?:' + prefix + '\\s*:\\s*)?' + name + '\\s*(?:\\|.*)?$' ),
		param = new RegExp( '(\\|\\s*[^=|{}\\n]+?=\\s*)((?:' + prefix + '\\s*:\\s*)?' + name + ')(?=\\s*(?:\\||\\}\\}|\\n))', 'g' );

	// [[:Ficheiro:X|texto]] → texto
	text = text.replace( colonLink, function ( all, target, label ) {
		return label ? label : target;
	} );

	// [[Ficheiro:X|miniaturadaimagem|legenda com [[ligação]]]] → removido
	while ( ( m = embed.exec( text ) ) ) {
		end = findClose( text, m.index );
		if ( end === -1 ) {
			continue;
		}
		// Se a imagem ocupava a linha inteira, remove a quebra de linha também
		if ( ( m.index === 0 || text.charAt( m.index - 1 ) === '\n' ) && text.charAt( end ) === '\n' ) {
			end++;
		}
		out += text.slice( last, m.index );
		last = end;
		embed.lastIndex = end;
	}
	text = out + text.slice( last );

	// Linhas de <gallery>
	text = text.replace( /(<gallery[^>]*>)([\s\S]*?)(<\/gallery>)/gi, function ( all, open, body, close ) {
		return open + body.split( '\n' ).filter( function ( line ) {
			return !galleryLine.test( line );
		} ).join( '\n' ) + close;
	} );

	// | imagem = X.jpg → | imagem = <!-- X.jpg -->
	text = text.replace( param, '$1<!-- $2 -->' );

	return text;
}

function unlinkText( text, ns, title ) {
	return ns === 6 ? unlinkFile( text, title ) : unlinkPage( text, ns, title );
}

ronda.unlinkText = unlinkText; // exposto para testes e outros scripts

/**
 * Religar: troca as ligações para o título antigo pelo novo.
 * - [[Antigo]] → [[Novo|Antigo]] (mantendo o texto exibido) ou [[Novo]];
 * - [[Antigo|texto]] → [[Novo|texto]]; a âncora (#seção) e o ":" inicial são mantidos;
 * - se o texto já for o título novo ([[Antigo|Novo]]), só [[Novo]];
 * - num redirecionamento, sempre [[Novo]] (com a âncora).
 * @param {string} text
 * @param {number} ns Domínio do título antigo
 * @param {string} title Título antigo, sem o domínio
 * @param {string} target Título novo, completo
 * @param {Object} [o] { keepText: manter o texto exibido (padrão: sim), redirect: a página é um redirecionamento }
 * @return {string}
 */
function relinkText( text, ns, title, target, o ) {
	var prefix = ns === 0 ? '' : nsPattern( ns ) + '\\s*:\\s*',
		keep = !o || o.keepText !== false,
		re = new RegExp(
			'\\[\\[(\\s*:?\\s*)(' + prefix + titlePattern( title ) + ')\\s*(#[^\\]|]*)?(?:\\|([^\\]]*))?\\]\\]',
			'g'
		);

	return text.replace( re, function ( m, colon, old, anchor, label ) {
		var link = ( colon.indexOf( ':' ) !== -1 ? ':' : '' ) + target + ( anchor || '' ),
			shown = old.replace( /_/g, ' ' ) + ( anchor || '' );

		if ( label ) {
			// Texto igual ao destino: [[Novo]] mostra o mesmo, sem repetir (o ":" inicial fica em link)
			return '[[' + link + ( label === target + ( anchor || '' ) ? '' : '|' + label ) + ']]';
		}
		if ( !keep || ( o && o.redirect ) || shown === target + ( anchor || '' ) ) {
			return '[[' + link + ']]';
		}
		return '[[' + link + '|' + shown + ']]';
	} );
}

ronda.relinkText = relinkText;

/**
 * Domínios do Desligar: os da configuração (texto "0|14" ou lista) e, com
 * unlink.currentNamespace, o da página desligada (ex.: predefinição → predefinições).
 */
function unlinkNamespaces( ctx ) {
	var cfg = ronda.config.unlink,
		list = ( Array.isArray( cfg.namespaces ) ? cfg.namespaces : String( cfg.namespaces ).split( /[|,\s]+/ ) )
			.map( function ( n ) {
				return String( n ).trim();
			} ).filter( function ( n ) {
				return /^\d+$/.test( n );
			} );

	if ( cfg.currentNamespace && ctx.ns >= 0 ) {
		list.push( String( ctx.ns ) );
	}
	return list.filter( function ( n, i ) {
		return list.indexOf( n ) === i;
	} ).join( '|' );
}

ronda.unlinkNamespaces = unlinkNamespaces;

/** Nomes dos domínios ("0|14" → "(Principal), Categoria") */
function namespaceNames( list ) {
	var names = mw.config.get( 'wgFormattedNamespaces' ) || {};

	return String( list ).split( '|' ).filter( Boolean ).map( function ( n ) {
		return names[ n ] || ( n === '0' ? ronda.msg( 'paginas-principal' ) : n );
	} ).join( ', ' );
}

function chunks( list, size ) {
	var out = [],
		i;

	for ( i = 0; i < list.length; i += size ) {
		out.push( list.slice( i, i + size ) );
	}
	return out;
}

/**
 * Separa as páginas que têm a ligação no próprio texto das que só a recebem por
 * predefinição: nessas, desligar ou religar não muda nada no texto, e a edição
 * falharia. Também tenta dizer de quais predefinições a ligação vem.
 * @param {string[]} titles Páginas que ligam ao alvo (backlinks)
 * @param {Function} changes ( texto ) → true se a página tem a ligação no texto
 * @param {string} target Título ligado
 * @return {jQuery.Promise} → { direct: { título: true }, via: { título: [ predefinições ] } }
 */
function classifyLinks( titles, changes, target ) {
	var direct = {},
		via = {};

	return $.when.apply( $, chunks( titles, 50 ).map( function ( batch ) {
		return ronda.api.get( {
			action: 'query',
			titles: batch.join( '|' ),
			prop: 'revisions',
			rvprop: 'content',
			rvslots: 'main'
		} ).then( function ( d ) {
			( ( d.query && d.query.pages ) || [] ).forEach( function ( p ) {
				var rev = p.revisions && p.revisions[ 0 ],
					text = rev && rev.slots && rev.slots.main && rev.slots.main.content;

				// Sem texto para conferir, a página fica como estava (marcada)
				if ( typeof text !== 'string' || changes( text ) ) {
					direct[ p.title ] = true;
				} else {
					via[ p.title ] = [];
				}
			} );
		}, function () {
			batch.forEach( function ( t ) {
				direct[ t ] = true;
			} );
			return $.Deferred().resolve().promise();
		} );
	} ) ).then( function () {
		var indirect = Object.keys( via );

		if ( !indirect.length ) {
			return;
		}
		// Predefinições que ligam ao alvo e que essas páginas usam
		return ronda.api.get( {
			action: 'query',
			list: 'backlinks',
			bltitle: target,
			blnamespace: '10',
			bllimit: 'max'
		} ).then( function ( d ) {
			var templates = ( ( d.query && d.query.backlinks ) || [] ).map( function ( p ) {
				return p.title;
			} ).slice( 0, 50 );

			if ( !templates.length ) {
				return;
			}
			return $.when.apply( $, chunks( indirect, 50 ).map( function ( batch ) {
				return ronda.api.get( {
					action: 'query',
					titles: batch.join( '|' ),
					prop: 'templates',
					tltemplates: templates.join( '|' ),
					tllimit: 'max'
				} ).then( function ( d2 ) {
					( ( d2.query && d2.query.pages ) || [] ).forEach( function ( p ) {
						if ( via[ p.title ] ) {
							via[ p.title ] = ( p.templates || [] ).map( function ( t ) {
								return t.title;
							} );
						}
					} );
				}, function () {
					return $.Deferred().resolve().promise();
				} );
			} ) );
		}, function () {
			return $.Deferred().resolve().promise();
		} );
	} ).then( function () {
		return { direct: direct, via: via };
	} );
}

ronda.classifyLinks = classifyLinks;

/** Aviso com as páginas que só ligam por predefinição e as predefinições a corrigir */
function viaNotice( via, total ) {
	var titles = Object.keys( via ),
		templates = [],
		$text;

	if ( !titles.length ) {
		return $();
	}
	titles.forEach( function ( t ) {
		via[ t ].forEach( function ( tpl ) {
			if ( templates.indexOf( tpl ) === -1 ) {
				templates.push( tpl );
			}
		} );
	} );
	$text = $( '<span></span>' ).text( titles.length === total
		? ronda.msg( 'admin-via-nenhuma' )
		: ronda.msg( 'admin-via-aviso', titles.length ) );
	if ( templates.length ) {
		$text.append( ' ', ronda.msg( 'admin-via-corrija' ), ' ' );
		templates.forEach( function ( tpl, i ) {
			$text.append( i ? ', ' : '', $( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( tpl ) ).text( tpl ) );
		} );
		$text.append( '.' );
	}
	return ronda.ui.message( 'error', $text );
}

/** Sufixo do item: " — vem de Predefinição:X" */
function viaSuffix( list ) {
	var $s = $( '<span class="ronda-via"></span>' );

	if ( !list || !list.length ) {
		return $s.text( ronda.msg( 'admin-via-predefinicao' ) );
	}
	$s.text( ronda.msg( 'admin-via-de' ) + ' ' );
	list.forEach( function ( tpl, i ) {
		$s.append( i ? ', ' : '', $( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( tpl ) ).text( tpl ) );
	} );
	return $s;
}

/* ---------------- interface ---------------- */

function showDialog( ctx, titles, truncated, options, via ) {
	var $reason = ronda.ui.text( ( options && options.reason ) || '', ronda.msg( 'admin-motivo-opcional-vai-no-sumario' ) ),
		$list = $( '<div class="ronda-list ui-widget-content ui-corner-all"></div>' ),
		$all = $( '<input type="checkbox" class="ronda-native" checked>' ),
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		$content = $( '<div></div>' ),
		$dlg;

	via = via || {};

	titles.forEach( function ( t ) {
		var indirect = !!via[ t ];

		$( '<label></label>' ).toggleClass( 'ronda-disabled', indirect ).append(
			$( '<input type="checkbox" class="ronda-native ronda-item">' ).val( t )
				.prop( { checked: !indirect, disabled: indirect } ),
			' ',
			$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( t ) ).text( t ),
			indirect ? viaSuffix( via[ t ] ) : ''
		).appendTo( $list );
	} );

	$all.on( 'change', function () {
		$list.find( '.ronda-item:not(:disabled)' ).prop( 'checked', $all.prop( 'checked' ) );
	} );

	$content.append(
		ronda.ui.message( 'highlight', $( '<span></span>' ).text(
			titles.length + ( truncated ? '+' : '' ) + ronda.msg( 'admin-pagina-s-ligam-a' ) + ctx.page + '"'
			+ ronda.msg( 'admin-dominios' ) + namespaceNames( unlinkNamespaces( ctx ) ) + ronda.msg( 'admin-revise-antes-de-continuar' )
		) ),
		viaNotice( via, titles.length ),
		ronda.ui.row( ronda.msg( 'core-motivo' ), $reason ),
		$( '<label></label>' ).append( $all, ronda.msg( 'admin-selecionar-todas' ) ),
		$list,
		$progress,
		$log
	);

	function log( type, html ) {
		$( '<li></li>' ).addClass( type ? 'ui-state-' + type : '' ).append( html ).appendTo( $log );
	}

	function run() {
		var selected = $list.find( '.ronda-item:checked' ).map( function () {
				return this.value;
			} ).get(),
			reason = $reason.val().trim(),
			summary = 'Desligar: ' + ( ctx.ns === 6 ? 'usos de [[:' : 'ligações para [[:' )
				+ ctx.page + ']] retirados' + ( reason ? ' — ' + reason : '' );

		if ( !selected.length ) {
			return;
		}
		ronda.batchGuard( selected, function ( n ) {
			return ronda.msg( 'admin-desligar-confirmar', n );
		}, ronda.msg( 'admin-remover-ligacoes' ) ).then( function ( g ) {
			execute( g.items, summary, g.rest );
		}, function () {} );
	}

	function execute( selected, summary, rest ) {
		ronda.ui.setBusy( $dlg, true );
		$list.find( 'input' ).prop( 'disabled', true );
		$progress.show().progressbar( { value: 0 } );

		ronda.sequence( selected, function ( title ) {
			return ronda.api.edit( title, function ( revision ) {
				var newText = unlinkText( revision.content, ctx.ns, ctx.title );

				if ( newText === revision.content ) {
					return $.Deferred().reject( 'ronda-nochange' ).promise();
				}

				return ronda.params( {
					text: newText,
					summary: summary,
					minor: true,
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'move' )
				} );
			} );
		}, function ( done, total, result ) {
			var $link = $( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( result.item ) ).text( result.item );

			$progress.progressbar( 'value', Math.round( done / total * 100 ) );

			if ( result.ok ) {
				log( '', $link );
			} else if ( result.code === 'ronda-nochange' ) {
				log( 'highlight', [ $link, ronda.msg( 'admin-ligacao-nao-encontrada-no-texto-provavelmente' ) ] );
			} else {
				log( 'error', [ $link, ronda.msg( 'admin-erro', ronda.errorText( result.code, result.data ) ) ] );
			}
		} ).then( function ( results ) {
			var ok = results.filter( function ( r ) {
				return r.ok;
			} ).length;

			mw.notify( ronda.msg( 'admin-de-pagina-s-editada-s', ok, results.length ), {
				type: ok === results.length ? 'success' : 'warn',
				title: ronda.msg( 'core-nome' )
			} );
			ronda.batchRest( rest || [] );

			// Troca o botão principal por "Fechar"
			$dlg.dialog( 'option', 'buttons', [ {
				text: ronda.msg( 'core-fechar' ),
				click: function () {
					ronda.ui.close( $dlg );
				}
			} ] );
		} );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'admin-desligar-titulo', ctx.page ),
		width: 620,
		content: $content,
		buttons: [ {
			text: ronda.msg( 'admin-remover-ligacoes' ),
			'class': 'ui-priority-primary ui-button-red',
			click: run
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );
	// Nenhuma página tem a ligação no texto: não há o que remover aqui
	if ( Object.keys( via ).length === titles.length ) {
		$dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button.ui-priority-primary' ).button( 'disable' );
	}
}

function open( ctx, options ) {
	var query = {
		action: 'query',
		list: 'backlinks',
		bltitle: ctx.page,
		blnamespace: unlinkNamespaces( ctx ),
		blfilterredir: 'nonredirects',
		bllimit: 'max'
	};

	if ( ctx.ns === 6 ) {
		query.list += '|imageusage';
		query.iutitle = ctx.page;
		query.iunamespace = unlinkNamespaces( ctx );
		query.iufilterredir = 'nonredirects';
		query.iulimit = 'max';
	}

	ronda.api.get( query ).then( function ( data ) {
		var seen = {},
			titles = [];

		( data.query.backlinks || [] ).concat( data.query.imageusage || [] ).forEach( function ( p ) {
			if ( !seen[ p.title ] && p.title !== ctx.page ) {
				seen[ p.title ] = true;
				titles.push( p.title );
			}
		} );

		if ( !titles.length ) {
			mw.notify( ronda.msg( 'admin-nenhuma-pagina-liga-a-esta-nos' ), { title: ronda.msg( 'core-nome' ) } );
			return;
		}

		classifyLinks( titles, function ( text ) {
			return unlinkText( text, ctx.ns, ctx.title ) !== text;
		}, ctx.page ).then( function ( c ) {
			showDialog( ctx, titles, !!data[ 'continue' ], options, c.via );
		} );
	}, ronda.fail );
}

/* ---------------- Religar (depois de mover) ---------------- */

/**
 * Marcação inicial de cada página do Religar: redirecionamentos sempre; o resto só
 * se a moção não deixou redirecionamento, ou se é uma predefinição (navboxes
 * só põem em negrito a ligação direta).
 */
function relinkDefault( p, redirectKept ) {
	return !!p.redirect || !redirectKept || p.ns === 10;
}

ronda.relinkDefault = relinkDefault;

/**
 * Janela do Religar.
 * @param {Object} o { from, to: títulos completos; ns, title: domínio e título (sem domínio) antigos; redirectKept }
 */
function openRelink( o ) {
	ronda.api.get( {
		action: 'query',
		list: 'backlinks',
		bltitle: o.from,
		blfilterredir: 'all',
		bllimit: 'max'
	} ).then( function ( data ) {
		var pages = ( data.query.backlinks || [] ).filter( function ( p ) {
				return p.title !== o.from;
			} ).map( function ( p ) {
				return { title: p.title, ns: p.ns, redirect: !!p.redirect, checked: relinkDefault( p, o.redirectKept ) };
			} ),
			truncated = !!data[ 'continue' ],
			max = Number( ( ronda.config.batch || {} ).max ) || 50,
			offTalk = {},
			filters = filtersOrNull(),
			cbKeep = ronda.ui.checkbox( ronda.msg( 'admin-religar-manter-texto' ), true ),
			$reason = ronda.ui.text( '', ronda.msg( 'admin-motivo-opcional-vai-no-sumario' ) ),
			$list = $( '<div class="ronda-list ui-widget-content ui-corner-all"></div>' ),
			$progress = $( '<div class="ronda-progress"></div>' ).hide(),
			$log = $( '<ul class="ronda-log"></ul>' ),
			$dlg;

		if ( !pages.length ) {
			mw.notify( ronda.msg( 'admin-religar-nada', o.from ), { title: ronda.msg( 'core-nome' ) } );
			return;
		}

		classifyLinks( pages.map( function ( p ) {
			return p.title;
		} ), function ( text ) {
			return relinkText( text, o.ns, o.title, o.to ) !== text;
		}, o.from ).then( function ( c ) {
			pages.forEach( function ( p ) {
				if ( c.via[ p.title ] ) {
					p.via = c.via[ p.title ];
					p.checked = false;
				}
			} );
			show();
		} );

		function filtersOrNull() {
			return ronda.batch && ronda.batch.filtersPanel ? ronda.batch.filtersPanel( function () {
				renderList();
			} ) : null;
		}

		function renderList() {
			var shown = filters ? filters.apply() : pages;

			pages.forEach( function ( p ) {
				p.cb = null;
			} );
			$list.empty();
			if ( !shown.length ) {
				$list.append( $( '<i></i>' ).text( ronda.msg( 'admin-nenhuma-pagina-encontrada' ) ) );
				return;
			}
			shown.forEach( function ( p ) {
				var cb = ronda.ui.checkbox( p.title + ( p.redirect ? ronda.msg( 'admin-religar-redirecionamento' ) : '' ), p.checked );

				// Só por predefinição: o texto não tem a ligação, não há o que trocar
				if ( p.via ) {
					cb.$input.prop( 'disabled', true );
					cb.$element.addClass( 'ronda-disabled' ).append( ' ', viaSuffix( p.via ) );
				}
				cb.$input.on( 'change', function () {
					p.checked = cb.isChecked();
				} );
				p.cb = cb;
				$list.append( cb.$element );
			} );
		}

		function log( type, html ) {
			$( '<li></li>' ).addClass( type ? 'ui-state-' + type : '' ).append( html ).appendTo( $log );
		}

		function run() {
			var chosen = pages.filter( function ( p ) {
					return p.cb && p.cb.isChecked();
				} ),
				reason = $reason.val().trim(),
				keepText = cbKeep.isChecked(),
				summary = ronda.msg( 'admin-religar-sumario', o.from, o.to ) + ( reason ? ' — ' + reason : '' );

			if ( !chosen.length ) {
				return;
			}
			ronda.batchGuard( chosen, function ( n ) {
				return ronda.msg( 'admin-religar-confirmar', n );
			}, ronda.msg( 'admin-religar-botao' ) ).then( function ( g ) {
				execute( g.items, summary, keepText, g.rest );
			}, function () {} );
		}

		function execute( chosen, summary, keepText, rest ) {
			ronda.ui.setBusy( $dlg, true );
			$list.find( 'input' ).prop( 'disabled', true );
			$progress.show().progressbar( { value: 0 } );

			ronda.sequence( chosen, function ( p ) {
				return ronda.api.edit( p.title, function ( revision ) {
					var newText = relinkText( revision.content, o.ns, o.title, o.to, { keepText: keepText, redirect: p.redirect } );

					if ( newText === revision.content ) {
						return $.Deferred().reject( 'ronda-nochange' ).promise();
					}
					return ronda.params( {
						text: newText,
						summary: summary,
						minor: true,
						watchlist: ronda.config.watchlist,
						watchlistexpiry: ronda.watchExpiry( 'move' )
					} );
				} );
			}, function ( done, total, result ) {
				var $link = $( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( result.item.title ) ).text( result.item.title );

				$progress.progressbar( 'value', Math.round( done / total * 100 ) );
				if ( result.ok ) {
					log( '', $link );
				} else if ( result.code === 'ronda-nochange' ) {
					log( 'highlight', [ $link, ronda.msg( 'admin-ligacao-nao-encontrada-no-texto-provavelmente' ) ] );
				} else {
					log( 'error', [ $link, ronda.msg( 'admin-erro', ronda.errorText( result.code, result.data ) ) ] );
				}
			} ).then( function ( results ) {
				var ok = results.filter( function ( r ) {
					return r.ok;
				} ).length;

				mw.notify( ronda.msg( 'admin-de-pagina-s-editada-s', ok, results.length ), {
					type: ok === results.length ? 'success' : 'warn',
					title: ronda.msg( 'core-nome' )
				} );
				ronda.batchRest( ( rest || [] ).map( function ( p ) {
					return p.title;
				} ) );
				$dlg.dialog( 'option', 'buttons', [ {
					text: ronda.msg( 'core-fechar' ),
					click: function () {
						ronda.ui.close( $dlg );
					}
				} ] );
			} );
		}

		function show() {
			// Discussões começam desmarcadas: não se mexe em comentários alheios por padrão
			pages.forEach( function ( p ) {
				if ( p.ns % 2 === 1 ) {
					offTalk[ p.ns ] = true;
				}
			} );
			if ( filters ) {
				filters.setPages( pages, offTalk );
			}

			$dlg = ronda.ui.dialog( {
				title: ronda.msg( 'admin-religar-titulo', o.from, o.to ),
				width: 640,
				content: $( '<div></div>' ).append(
					ronda.ui.message( 'highlight', $( '<span></span>' ).text(
						ronda.msg( o.redirectKept ? 'admin-religar-info-com-redirecionamento' : 'admin-religar-info-sem-redirecionamento',
							pages.length + ( truncated ? '+' : '' ), o.from, max ) ) ),
					viaNotice( pages.reduce( function ( v, p ) {
						if ( p.via ) {
							v[ p.title ] = p.via;
						}
						return v;
					}, {} ), pages.length ),
					cbKeep.$element,
					ronda.ui.row( ronda.msg( 'core-motivo' ), $reason ),
					filters ? filters.$element : $(),
					$list,
					$progress,
					$log
				),
				buttons: [ {
					text: ronda.msg( 'admin-religar-botao' ),
					'class': 'ui-priority-primary ui-button-blue',
					click: run
				}, {
					text: ronda.msg( 'core-cancelar' ),
					click: function () {
						ronda.ui.close( $dlg );
					}
				} ]
			} );
			if ( pages.every( function ( p ) {
				return p.via;
			} ) ) {
				$dlg.closest( '.ui-dialog' ).find( '.ui-dialog-buttonpane button.ui-priority-primary' ).button( 'disable' );
			}
			renderList();
		}
	}, ronda.fail );
}

ronda.relink = { open: openRelink };

ronda.registerModule( {
	id: 'desligar',
	admin: true,
	rights: [ ronda.config.unlink.right ],
	label: ronda.msg( 'admin-desligar-botao' ),
	title: ronda.msg( 'admin-remover-as-ligacoes-de-outras-paginas' ),
	order: 35,
	isAvailable: function ( ctx ) {
		return ctx.ns >= 0
			&& ctx.ns !== 14 // categorias: categorização não é ligação
			&& ronda.isPageContext( ctx )
			&& ronda.can( ronda.config.unlink.right );
	},
	open: open
} );

}( window.ronda ) );

/**
 * Ronda — módulo de proteção
 *
 * Para quem tem o direito "protect". Tipos e níveis vêm do próprio wiki
 * (meta=siteinfo&siprop=restrictions e prop=info&inprop=protection), e os
 * rótulos das mensagens nativas (restriction-*, protect-level-*, protect-default).
 * Motivos e durações: MediaWiki:Protect-dropdown e MediaWiki:Protect-expiry-options.
 */
/* jshint laxbreak: true */
/* global mw, $ */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

function msgOr( key, fallback ) {
	return ronda.util.msgOr( key, fallback );
}

function levelLabel( level ) {
	return level ? msgOr( 'protect-level-' + level, level ) : msgOr( 'protect-default', ronda.msg( 'admin-todos-os-usuarios' ) );
}

/* Ícones de corrente (fechada = ligadas, aberta = separadas), na cor do texto */
var CHAIN = {
	on: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">'
		+ '<path d="M6.5 9.5l3-3"/><path d="M7 4.5l1.2-1.2a2.6 2.6 0 0 1 3.7 3.7L10.7 8.2"/>'
		+ '<path d="M9 11.5l-1.2 1.2a2.6 2.6 0 0 1-3.7-3.7L5.3 7.8"/></svg>',
	off: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">'
		+ '<path d="M7 4.5l1.2-1.2a2.6 2.6 0 0 1 3.7 3.7L10.7 8.2"/>'
		+ '<path d="M9 11.5l-1.2 1.2a2.6 2.6 0 0 1-3.7-3.7L5.3 7.8"/>'
		+ '<path d="M3 3l1.4 1.4M13 13l-1.4-1.4M6 1.8v1.4M10 14.2v-1.4"/></svg>'
};

/**
 * Liga as linhas de edição e de moção da tabela de proteção: com a corrente
 * fechada (padrão), mudar o nível ou a duração de uma muda a outra.
 */
function linkRows( a, b ) {
	var linked = true,
		$btn = $( '<button type="button" class="ronda-chain"></button>' );

	function copy( from, to ) {
		var v = from.$expiry.val();

		to.$level.val( from.$level.val() );
		if ( to.$expiry.find( 'option' ).filter( function () {
			return this.value === v;
		} ).length ) {
			to.$expiry.val( v );
		}
		to.$other.val( from.$other.val() ).toggle( to.$expiry.val() === 'other' );
	}

	function refresh() {
		$btn.button( 'option', 'label', linked ? CHAIN.on : CHAIN.off )
			.attr( 'title', linked
				? ronda.msg( 'admin-edicao-e-mocao-ligadas-mudar-uma' )
				: ronda.msg( 'admin-edicao-e-mocao-separadas-clique-para' ) )
			.attr( 'aria-pressed', String( linked ) );
	}

	[ [ a, b ], [ b, a ] ].forEach( function ( pair ) {
		pair[ 0 ].$level.add( pair[ 0 ].$expiry ).on( 'change', function () {
			if ( linked ) {
				copy( pair[ 0 ], pair[ 1 ] );
			}
		} );
		pair[ 0 ].$other.on( 'input', function () {
			if ( linked ) {
				pair[ 1 ].$other.val( pair[ 0 ].$other.val() );
			}
		} );
	} );

	$btn.button().on( 'click', function () {
		linked = !linked;
		if ( linked ) {
			copy( a, b );
		}
		refresh();
	} );
	refresh();
	return $btn;
}

/**
 * Proteção sugerida pelas proteções anteriores (registro de proteção): o último nível de
 * edição usado (ou o primeiro nível acima de "todos") e a duração pela escada
 * ronda.catalog.protectLadder (1.ª proteção no primeiro degrau, e assim por diante).
 * @param {Array} events logevents (type protect), do mais novo para o mais antigo
 * @param {Array} levels níveis da wiki, sem o vazio
 * @return {Object} { level, expiry, previous }
 */
function suggestProtection( events, levels, ladder ) {
	var protects = ( events || [] ).filter( function ( e ) {
			return e.action === 'protect' || e.action === 'modify';
		} ),
		last = null;

	ladder = ladder && ladder.length ? ladder : [ '1 week' ];
	protects.some( function ( e ) {
		var d = ( ( e.params || {} ).details || [] ).filter( function ( x ) {
			return x.type === 'edit' && x.level && levels.indexOf( x.level ) !== -1;
		} )[ 0 ];

		last = d ? d.level : null;
		return !!last;
	} );
	return { level: last || levels[ 0 ] || '', expiry: ladder[ Math.min( protects.length, ladder.length - 1 ) ], previous: protects.length };
}

ronda.protectSuggest = suggestProtection;

function showForm( ctx, page, restrictions, reasonGroups, protectLog ) {
	var types = page.restrictiontypes || ( ctx.exists ? [ 'edit', 'move' ] : [ 'create' ] ),
		levels = [ '' ].concat( restrictions.levels.filter( function ( l ) {
			return l !== '';
		} ) ),
		current = {},
		rows = {},
		$table = $( '<table class="wikitable"></table>' ).append(
			$( '<tr></tr>' ).append(
				$( '<th></th>' ).text( ronda.msg( 'admin-acao' ) ),
				$( '<th></th>' ).text( ronda.msg( 'admin-nivel' ) ),
				$( '<th></th>' ).text( ronda.msg( 'admin-duracao' ) )
			)
		),
		reasonFields = ronda.ui.reasonFields( 'protect-dropdown', ctx, reasonGroups ),
		$content = $( '<div></div>' ),
		cbCascade, $dlg;

	( page.protection || [] ).forEach( function ( p ) {
		if ( !p.source ) { // ignora proteção herdada em cascata
			current[ p.type ] = p;
		}
	} );

	if ( Object.keys( current ).length ) {
		$content.append( ronda.ui.message( 'highlight', $( '<span></span>' ).text(
			ronda.msg( 'admin-protecao-atual', Object.keys( current ).map( function ( t ) {
				return msgOr( 'restriction-' + t, t ) + ' = ' + levelLabel( current[ t ].level )
					+ ' (expira: ' + current[ t ].expiry + ')';
			} ).join( '; ' ) )
		) ) );
	}

	types.forEach( function ( type ) {
		var cur = current[ type ],
			$level = $( '<select></select>' ),
			$expiry = ronda.ui.expirySelect(
				'protect-expiry-options',
				cur ? [ { value: 'existing', label: ronda.msg( 'admin-manter', cur.expiry ) } ] : []
			),
			$other = ronda.ui.text( '', ronda.msg( 'admin-ex-2-weeks' ) ).hide();

		levels.forEach( function ( l ) {
			$( '<option></option>' ).val( l ).text( levelLabel( l ) ).appendTo( $level );
		} );
		$level.val( cur ? cur.level : '' );

		ronda.ui.onChange( $expiry, function () {
			$other.toggle( $expiry.val() === 'other' );
		} );

		rows[ type ] = { $level: $level, $expiry: $expiry, $other: $other, current: cur };

		rows[ type ].$tr = $( '<tr></tr>' ).append(
			$( '<td></td>' ).text( msgOr( 'restriction-' + type, type ) ),
			$( '<td></td>' ).append( $level ),
			$( '<td></td>' ).append( $expiry, $other )
		).appendTo( $table );
	} );

	// Corrente entre edição e moção (linhas vizinhas), já ligada
	if ( rows.edit && rows.move && rows.edit.$tr.next()[ 0 ] === rows.move.$tr[ 0 ] ) {
		$table.find( 'tr' ).first().append( $( '<th></th>' ) );
		$.each( rows, function ( type, row ) {
			if ( type === 'edit' ) {
				row.$tr.append( $( '<td class="ronda-chain-cell" rowspan="2"></td>' ).append( linkRows( rows.edit, rows.move ) ) );
			} else if ( type !== 'move' ) {
				row.$tr.append( $( '<td></td>' ) );
			}
		} );
	}

	$content.append(
		$table,
		reasonFields.$element
	);

	// Sem proteção de edição agora: nível e duração sugeridos pelas proteções anteriores
	if ( rows.edit && !current.edit && protectLog ) {
		( function () {
			var sug = suggestProtection( protectLog, levels.filter( Boolean ), ronda.catalog.protectLadder ),
				opt = ronda.blockSuggest ? ronda.blockSuggest.closest( rows.edit.$expiry.children( 'option' ).map( function () {
					return this.value;
				} ).get().filter( function ( v ) {
					return v !== 'other' && v !== 'existing';
				} ), sug.expiry ) : null;

			if ( !sug.level ) {
				return;
			}
			rows.edit.$level.val( sug.level );
			if ( opt ) {
				rows.edit.$expiry.val( opt );
			}
			// "change" leva a sugestão também à moção, se as linhas estiverem ligadas
			rows.edit.$level.trigger( 'change' );
			ronda.ui.refreshSelect( rows.edit.$expiry );
			$table.after( $( '<div class="ronda-protect-sugestao"></div>' ).text( ronda.msg( 'admin-protecao-sugerida',
				levelLabel( sug.level ), rows.edit.$expiry.find( 'option:selected' ).text(), sug.previous ) ) );
		}() );
	}

	if ( rows.edit ) {
		cbCascade = ronda.ui.checkbox(
			ronda.msg( 'admin-protecao-em-cascata-protege-as-paginas' ),
			!!( current.edit && page.protection.some( function ( p ) {
				return p.type === 'edit' && p.cascade;
			} ) )
		);
		$content.append( cbCascade.$element );
	}

	function submit() {
		var protections = [],
			expiries = [],
			ok = true,
			reason = reasonFields.value(),
			cascade = false;

		$.each( rows, function ( type, row ) {
			var level = row.$level.val(),
				expiry = row.$expiry.val() === 'existing'
					? row.current.expiry
					: ronda.ui.expiryValue( row.$expiry, row.$other );

			if ( level ) {
				ok = ronda.ui.require( row.$other, !!expiry ) && ok;
			}

			protections.push( type + '=' + ( level || 'all' ) );
			expiries.push( level ? expiry : 'infinite' );
		} );

		ok = ronda.ui.require( reasonFields.$extra, !!reason ) && ok;
		if ( !ok ) {
			return;
		}

		if ( cbCascade && cbCascade.isChecked() ) {
			cascade = restrictions.cascadinglevels.indexOf( rows.edit.$level.val() ) !== -1;
			if ( !cascade ) {
				mw.notify(
					ronda.msg( 'admin-a-cascata-exige-um-destes-niveis', restrictions.cascadinglevels.map( levelLabel ).join( ', ' ) ),
					{ type: 'warn', title: ronda.msg( 'core-nome' ) }
				);
				return;
			}
		}

		ronda.ui.setBusy( $dlg, true );
		ronda.post( {
			action: 'protect',
			title: ctx.page,
			protections: protections.join( '|' ),
			expiry: expiries.join( '|' ),
			reason: reason,
			cascade: cascade
		} ).then( function () {
			mw.notify( ronda.msg( 'admin-protecao-aplicada' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
			ronda.ui.close( $dlg );
			location.reload();
		}, function ( code, data ) {
			ronda.ui.setBusy( $dlg, false );
			ronda.fail( code, data );
		} );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'admin-proteger-titulo', ctx.page ),
		width: 600,
		content: $content,
		buttons: [ {
			text: ronda.msg( 'admin-proteger-botao' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: submit
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );
}

function open( ctx ) {
	ronda.api.get( {
		action: 'query',
		meta: 'siteinfo',
		siprop: 'restrictions',
		titles: ctx.page,
		prop: 'info',
		inprop: 'protection',
		// Proteções anteriores, para sugerir nível e duração
		list: 'logevents',
		letype: 'protect',
		letitle: ctx.page,
		leprop: 'type|timestamp|details',
		lelimit: 50
	} ).then( function ( data ) {
		var restrictions = data.query.restrictions,
			page = data.query.pages[ 0 ],
			keys = [ 'protect-expiry-options', 'protect-default' ];

		restrictions.types.forEach( function ( t ) {
			keys.push( 'restriction-' + t );
		} );
		restrictions.levels.forEach( function ( l ) {
			if ( l ) {
				keys.push( 'protect-level-' + l );
			}
		} );

		return $.when(
			ronda.reasons( 'protect-dropdown', ctx ),
			ronda.loadMessages( keys )
		).then( function ( reasonGroups ) {
			showForm( ctx, page, restrictions, reasonGroups, data.query.logevents || null );
		} );
	} ).then( null, ronda.fail );
}

ronda.registerModule( {
	id: 'protecao',
	admin: true,
	rights: [ 'protect' ],
	label: ronda.msg( 'admin-proteger-botao' ),
	title: ronda.msg( 'admin-alterar-a-protecao-desta-pagina' ),
	order: 45,
	isAvailable: function ( ctx ) {
		return ctx.ns >= 0
			&& ronda.isPageContext( ctx )
			&& ronda.can( 'protect' );
	},
	open: open
} );

}( window.ronda ) );

/**
 * Ronda — módulo de bloqueio
 *
 * Disponível onde há um usuário-alvo (diff, reversão, página/discussão de
 * usuário, contribuições) para quem tem o direito "block".
 * Motivos e durações: MediaWiki:Ipbreason-dropdown e MediaWiki:Ipboptions.
 * Notificação: {{Bloqueado}}, {{Bloqueado-disc}} e {{Bloqueado parcial}} pelo módulo
 * mw.libs.blockNotificationButton (config.blockNotification); CPV e proxy pelo Ronda.
 */
/* jshint laxbreak: true */
/* global mw, $ */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

var TEMPLATES = [
	{ id: '', label: ronda.msg( 'admin-nao-notificar' ) },
	{ id: 'bloqueado', label: ronda.msg( 'admin-bloqueado-sem-acesso-a-discussao' ) },
	{ id: 'bloqueado-disc', label: ronda.msg( 'admin-bloqueado-disc-com-acesso-a-discussao' ) },
	{ id: 'bloqueado-CPV', label: ronda.msg( 'admin-bloqueado-cpv-conta-para-vandalismo' ), noParams: true },
	{ id: 'proxy', label: ronda.msg( 'admin-proxy' ), noParams: true }
];

function sameTarget( a, b ) {
	return String( a ).toUpperCase() === String( b ).toUpperCase();
}

/* ---------------- Reversores ---------------- */
/*
 * Na pt.wiki, reversores podem bloquear, com limites (os mesmos do gadget
 * validateBlockRollbackers): só contas não confirmadas e IPs, por no máximo
 * 24 horas, por vandalismo, sem bloqueio parcial e sem impedir a criação de contas.
 * Fora disso, o bloqueio é considerado abuso da ferramenta.
 */
var MAX_ROLLBACKER_SECONDS = 24 * 60 * 60,
	UNIT_SECONDS = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2592000, year: 31536000 };

/** O usuário atual bloqueia com os limites de reversor (pode bloquear, mas não é administrador) */
function isLimitedBlocker() {
	return ronda.can( 'block' ) && ( mw.config.get( 'wgUserGroups' ) || [] ).indexOf( 'sysop' ) === -1;
}

/** Duração em segundos de um valor de ipboptions ("2 hours", "1 day"); Infinity se não for uma duração fixa */
function expirySeconds( value ) {
	var m = /^(\d+(?:\.\d+)?)\s*(second|minute|hour|day|week|month|year)s?$/i.exec( String( value || '' ).trim() );

	return m ? Number( m[ 1 ] ) * UNIT_SECONDS[ m[ 2 ].toLowerCase() ] : Infinity;
}

/** Motivos permitidos a reversores: os de vandalismo (ou, se não houver, o primeiro grupo do menu) */
function rollbackerReasons( groups ) {
	var out = ( groups || [] ).map( function ( g ) {
		return $.extend( {}, g, { options: ( g.options || [] ).filter( function ( o ) {
			return /vandal/i.test( o.label + ' ' + o.value );
		} ) } );
	} ).filter( function ( g ) {
		return g.options.length;
	} );

	return out.length ? out : ( groups || [] ).slice( 0, 1 );
}

ronda.blockLimits = { isLimitedBlocker: isLimitedBlocker, expirySeconds: expirySeconds, rollbackerReasons: rollbackerReasons };

/* ---------------- Duração sugerida ---------------- */

/**
 * Duração sugerida pelo número de bloqueios anteriores (registro de bloqueio), numa escada
 * por tipo de conta (ronda.catalog.blockLadder): o 1.º bloqueio usa o primeiro degrau, e assim por diante.
 * @param {Array} events Registro de bloqueio (logevents) do alvo
 * @param {string} kind 'ip' | 'temp' | 'user'
 * @return {Object} { value, previous }
 */
function suggestBlock( events, kind, ladders ) {
	var ladder = ( ladders || {} )[ kind ] || [ '1 day' ],
		previous = ( events || [] ).filter( function ( e ) {
			return e.action === 'block' || e.action === 'reblock';
		} ).length;

	return { value: ladder[ Math.min( previous, ladder.length - 1 ) ], previous: previous };
}

/** Opção do menu mais próxima de uma duração ('infinite' = Infinity), ou null */
function closestOption( values, value ) {
	var target = /^infinit/.test( value ) ? Infinity : expirySeconds( value ),
		best = null,
		bestDiff = Infinity;

	( values || [] ).forEach( function ( v ) {
		var sec = /^infinit|^never$/.test( v ) ? Infinity : expirySeconds( v ),
			diff = sec === Infinity && target === Infinity ? 0
				: sec === Infinity || target === Infinity ? Infinity : Math.abs( Math.log( sec / target ) );

		if ( sec !== Infinity || target === Infinity ) {
			if ( diff < bestDiff ) {
				best = v;
				bestDiff = diff;
			}
		}
	} );
	return best;
}

ronda.blockSuggest = { suggest: suggestBlock, closest: closestOption };

/**
 * API do módulo de notificação de bloqueio (mw.libs.blockNotificationButton),
 * carregada do gadget ou, se ele não existir, da página do módulo.
 * @return {jQuery.Promise} resolve com a API ou rejeita
 */
function blockNotificationApi() {
	var cfg = ronda.config.blockNotification || {};

	function current() {
		return mw.libs && mw.libs.blockNotificationButton && mw.libs.blockNotificationButton.api;
	}

	if ( current() ) {
		return $.Deferred().resolve( current() ).promise();
	}
	return ( cfg.gadget && mw.loader.getState( cfg.gadget ) ? mw.loader.using( cfg.gadget )
		: $.Deferred().reject().promise() ).then( null, function () {
		return cfg.page ? mw.loader.getScript( mw.util.getUrl( cfg.page, { action: 'raw', ctype: 'text/javascript' } ) )
			: $.Deferred().reject().promise();
	} ).then( function () {
		return current() || $.Deferred().reject( 'ronda-bnb' ).promise();
	} );
}

/**
 * Notificação de bloqueio na discussão do usuário. {{Bloqueado}}, {{Bloqueado-disc}} e
 * {{Bloqueado parcial}} vão pelo módulo da comunidade; os demais modelos (CPV, proxy),
 * ou se o módulo não carregar, numa seção nova feita pelo próprio Ronda.
 */
function notifyBlock( user, tpl, expiryLabel, reason, partial ) {
	var data = {
		user: user,
		reason: reason,
		duration: expiryLabel,
		partial: partial,
		allowusertalk: tpl.id === 'bloqueado-disc',
		watchlist: ronda.config.watchlist
	};

	function own() {
		return ronda.notifyUser(
			user,
			'Notificação de bloqueio',
			'{{subst:' + tpl.id + ( tpl.noParams
				? ''
				: '|1=' + ronda.templateSafe( expiryLabel ) + '|2=' + ronda.templateSafe( reason )
			) + '}} ~~' + '~~',
			'Notificação de bloqueio'
		);
	}

	if ( tpl.noParams ) {
		return own();
	}
	if ( ronda.config.dryRun ) {
		// eslint-disable-next-line no-console
		console.log( '[Ronda] SIMULAÇÃO — notificação de bloqueio pelo módulo blockNotificationButton', data );
		mw.notify( ronda.msg( 'admin-simulacao-notificacao-de-bloqueio-de-nada', user ), { title: ronda.msg( 'core-nome' ), type: 'warn' } );
		return $.Deferred().resolve().promise();
	}
	return blockNotificationApi().then( function ( bnb ) {
		return $.Deferred( function ( d ) {
			bnb.send( data ).then( d.resolve, function ( err ) {
				d.reject( err && err.message ? err.message : 'ronda-bnb' );
			} );
		} ).promise();
	}, function () {
		// eslint-disable-next-line no-console
		console.warn( '[Ronda] Módulo blockNotificationButton indisponível; notificação feita pelo Ronda.' );
		return own();
	} );
}

function showForm( ctx, user, isIP, blocks, reasonGroups, blockLog ) {
	var limited = isLimitedBlocker(),
		// Bloqueios do próprio alvo (com multibloqueios, pode haver mais de um)
		own = blocks.filter( function ( b ) {
			return sameTarget( b.user, user );
		} ),
		me = ronda.me,
		// Reversores só alteram os próprios bloqueios: sem um deles, o formulário começa como bloqueio novo
		current = limited ? own.filter( function ( b ) {
			return b.by === me;
		} )[ 0 ] || null : own[ 0 ],
		removing = null,
		$mode = $( '<select></select>' ),
		$editArea = $( '<div></div>' ),
		$unblockReason = ronda.ui.text( '', ronda.msg( 'admin-desbloqueio-motivo-exemplo' ) ),
		$unblockArea = $( '<div></div>' ).append( ronda.ui.row( ronda.msg( 'admin-desbloqueio-motivo' ), $unblockReason ) ).hide(),
		covering = blocks.filter( function ( b ) {
			return !sameTarget( b.user, user );
		} ),
		restr = restrictionsOf( current ),
		$expiry = ronda.ui.expirySelect( 'ipboptions' ),
		$expiryOther = ronda.ui.text( '', ronda.msg( 'admin-ex-3-days-2027-01-01' ) ),
		// Prazo indeterminado sem passar pelo menu (não para reversores, limitados a 24 h)
		term = ronda.ui.radios( [ [ 'fixed', ronda.msg( 'admin-prazo-definido' ) ], [ 'infinite', ronda.msg( 'admin-prazo-indeterminado' ) ] ], 'fixed' ),
		$suggest = $( '<div class="ronda-block-sugestao"></div>' ),
		reasonFields = limited
			? ronda.ui.reasonFields( function ( refresh ) {
				return ronda.reasons( 'ipbreason-dropdown', null, refresh ).then( rollbackerReasons );
			}, null, rollbackerReasons( reasonGroups ) )
			: ronda.ui.reasonFields( 'ipbreason-dropdown', null, reasonGroups ),
		$pages = ronda.ui.text(
			( restr.pages || [] ).map( function ( p ) {
				return p.title;
			} ).join( '|' ),
			ronda.msg( 'admin-pagina-1-pagina-2-ate-10' )
		),
		$namespaces = ronda.ui.text( ( restr.namespaces || [] ).join( '|' ), ronda.msg( 'admin-numeros-dos-dominios-ex-0-10' ) ),
		$template = $( '<select></select>' ),
		flags = {},
		// Todas as opções são restrições ("Impedir…"); aqui, o parâmetro da API é o contrário
		INVERTED = { anononly: true, allowusertalk: true },
		$partialBox, $otherRow, $content, $dlg;

	function restrictionsOf( b ) {
		return ( b && b.restrictions && !Array.isArray( b.restrictions ) ) ? b.restrictions : {};
	}

	function val( flag, def ) {
		return current ? !!current[ flag ] : def;
	}

	/** Preenche as opções com as do bloqueio escolhido (ou os padrões, para um bloqueio novo) */
	function fill() {
		var r = restrictionsOf( current );

		if ( flags.nocreate ) {
			flags.nocreate.setChecked( val( 'nocreate', true ) );
		}
		if ( flags.anononly ) {
			flags.anononly.setChecked( !val( 'anononly', true ) );
		}
		if ( flags.autoblock ) {
			flags.autoblock.setChecked( val( 'autoblock', true ) );
		}
		flags.noemail.setChecked( val( 'noemail', false ) );
		flags.allowusertalk.setChecked( !val( 'allowusertalk', true ) );
		if ( flags.hidename ) {
			flags.hidename.setChecked( val( 'hidden', false ) );
		}
		flags.partial.setChecked( !limited && val( 'partial', false ) );
		$pages.val( ( r.pages || [] ).map( function ( p ) {
			return p.title;
		} ).join( '|' ) );
		$namespaces.val( ( r.namespaces || [] ).join( '|' ) );
		$partialBox.toggle( flags.partial.isChecked() );
		flags.allowusertalk.$input.trigger( 'change' );
	}

	/** Título e botão conforme a escolha: alterar um bloqueio ou criar outro */
	/** Escolha do menu "O que fazer": "edit:<id>", "unblock:<id>" ou "new" */
	function refreshMode() {
		var parts = String( $mode.val() || 'new' ).split( ':' ),
			block = parts[ 1 ] ? own.filter( function ( b ) {
				return String( b.id ) === parts[ 1 ];
			} )[ 0 ] : null,
			label;

		current = parts[ 0 ] === 'edit' ? block : null;
		removing = parts[ 0 ] === 'unblock' ? block : null;
		$editArea.toggle( !removing );
		$unblockArea.toggle( !!removing );
		if ( !removing ) {
			fill();
		}
		label = removing ? ronda.msg( 'admin-desbloquear' )
			: current ? ronda.msg( 'admin-alterar-bloqueio' )
				: own.length ? ronda.msg( 'admin-multibloqueio-adicionar' ) : ronda.msg( 'admin-bloquear-botao' );
		if ( $dlg ) {
			$dlg.dialog( 'option', 'title', ( removing ? ronda.msg( 'admin-desbloquear-titulo' )
				: current ? ronda.msg( 'admin-alterar-bloqueio-de' ) : ronda.msg( 'admin-bloquear-titulo' ) ) + user );
			$dlg.dialog( 'widget' ).find( '.ui-dialog-buttonpane button' ).first().button( 'option', 'label', label );
		}
	}

	function blockLine( b ) {
		return ronda.msg( 'admin-multibloqueio-descricao',
			'#' + b.id,
			b.partial ? ronda.msg( 'admin-multibloqueio-parcial' ) : ronda.msg( 'admin-multibloqueio-total' ),
			b.by, /^infinit/.test( b.expiry ) ? ronda.msg( 'admin-multibloqueio-sem-prazo' )
				: new Date( b.expiry ).toLocaleString( 'pt-BR', { dateStyle: 'short', timeStyle: 'short' } ),
			b.reason || '—' );
	}

	if ( !limited ) {
		flags.nocreate = ronda.ui.checkbox( ronda.msg( 'admin-impedir-a-criacao-de-contas' ), val( 'nocreate', true ) );
	}
	if ( isIP ) {
		flags.anononly = ronda.ui.checkbox( ronda.msg( 'admin-impedir-tambem-as-contas-registradas-que' ), !val( 'anononly', true ) );
	} else {
		flags.autoblock = ronda.ui.checkbox( ronda.msg( 'admin-impedir-a-edicao-pelos-ips-usados' ), val( 'autoblock', true ) );
	}
	flags.noemail = ronda.ui.checkbox( ronda.msg( 'admin-impedir-o-envio-de-e-mail' ), val( 'noemail', false ) );
	flags.allowusertalk = ronda.ui.checkbox( ronda.msg( 'admin-impedir-a-edicao-da-propria-pagina' ), !val( 'allowusertalk', true ) );
	if ( !isIP && ronda.can( 'hideuser' ) ) {
		flags.hidename = ronda.ui.checkbox( ronda.msg( 'admin-ocultar-o-nome-de-usuario' ), val( 'hidden', false ) );
	}
	flags.partial = ronda.ui.checkbox( ronda.msg( 'patrulha-bloqueio-parcial' ), !limited && val( 'partial', false ) );

	if ( limited ) {
		// Só durações de até 24 horas; sem "indefinido", sem duração livre, sem bloqueio parcial
		$expiry.children( 'option' ).filter( function () {
			return expirySeconds( this.value ) > MAX_ROLLBACKER_SECONDS;
		} ).remove();
		flags.partial.$element.hide();
		// Só os motivos do menu: sem "Outro motivo" nem texto livre
		reasonFields.$select.children( 'option[value=""]' ).remove();
		reasonFields.$extra.val( '' ).closest( '.ronda-row' ).hide();
	}

	TEMPLATES.forEach( function ( t ) {
		$( '<option></option>' ).val( t.id ).text( t.label ).appendTo( $template );
	} );
	$template.val( flags.allowusertalk.isChecked() ? 'bloqueado' : 'bloqueado-disc' );

	$otherRow = ronda.ui.row( ronda.msg( 'admin-outra-duracao' ), $expiryOther ).hide();
	$partialBox = $( '<div></div>' ).append(
		ronda.ui.row( ronda.msg( 'admin-paginas' ), $pages ),
		ronda.ui.row( ronda.msg( 'admin-dominios-rotulo' ), $namespaces )
	).toggle( flags.partial.isChecked() );

	$content = $( '<div></div>' );

	if ( limited ) {
		$content.append( ronda.ui.message( 'highlight', ronda.msg( 'admin-reversor-limites' ) ) );
	}

	// Já bloqueado: alterar ou remover um dos bloqueios atuais, ou acrescentar outro (multibloqueio).
	// Reversores só alteram e removem bloqueios feitos por eles mesmos; nos demais, só acrescentam.
	if ( own.length ) {
		$( '<optgroup></optgroup>' ).attr( 'label', ronda.msg( 'admin-multibloqueio-grupo-alterar' ) ).append( own.filter( function ( b ) {
			return !limited || b.by === me;
		} ).map( function ( b ) {
			return $( '<option></option>' ).val( 'edit:' + b.id ).text( ronda.msg( 'admin-multibloqueio-alterar', blockLine( b ) ) );
		} ) ).appendTo( $mode );
		$( '<option value="new"></option>' ).text( ronda.msg( 'admin-multibloqueio-novo', own.length ) ).appendTo( $mode );
		$( '<optgroup></optgroup>' ).attr( 'label', ronda.msg( 'admin-multibloqueio-grupo-remover' ) ).append( own.filter( function ( b ) {
			return !limited || b.by === me;
		} ).map( function ( b ) {
			return $( '<option></option>' ).val( 'unblock:' + b.id ).text( ronda.msg( 'admin-multibloqueio-remover', blockLine( b ) ) );
		} ) ).appendTo( $mode );
		$mode.children( 'optgroup:empty' ).remove();
		$content.append(
			ronda.ui.message( 'highlight', ronda.msg( 'admin-multibloqueio-info', own.length ) ),
			ronda.ui.row( ronda.msg( 'admin-multibloqueio-escolha' ), $mode )
		);
	}

	if ( covering.length ) {
		$content.append( ronda.ui.message( 'highlight', $( '<span></span>' ).text(
			ronda.msg( 'admin-ja-coberto-por-bloqueio-de-intervalo', covering.map( function ( b ) {
				return b.user + ' (expira: ' + b.expiry + ')';
			} ).join( ', ' ) )
		) ) );
	}

	$content.append(
		ronda.ui.row( ronda.msg( 'admin-alvo' ), $( '<span></span>' ).text( user ) ),
		$unblockArea,
		$editArea
	);
	$editArea.append(
		ronda.ui.row( ronda.msg( 'admin-duracao' ), limited ? $expiry : $( '<div></div>' ).append( term.$element, $expiry, $suggest ) ),
		$otherRow,
		reasonFields.$element,
		$( '<fieldset class="ui-widget-content ui-corner-all"></fieldset>' ).append(
			$( '<legend></legend>' ).text( ronda.msg( 'admin-opcoes' ) ),
			$.map( flags, function ( cb ) {
				return cb.$element;
			} ),
			$partialBox
		),
		ronda.ui.row( ronda.msg( 'admin-notificar-o-usuario' ), $template )
	);

	function unblock() {
		ronda.ui.setBusy( $dlg, true );
		ronda.post( { action: 'unblock', id: removing.id, reason: $unblockReason.val().trim() } ).then( function () {
			mw.notify( $( '<span></span>' ).append(
				document.createTextNode( ronda.msg( 'admin-desbloqueado', removing.id, user ) ),
				$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Log/block', { page: 'User:' + user } ) ).text( ronda.msg( 'admin-ver-registro' ) )
			), { type: 'success', title: ronda.msg( 'core-nome' ) } );
			ronda.ui.close( $dlg );
		}, function ( code, data ) {
			ronda.ui.setBusy( $dlg, false );
			ronda.fail( code, data );
		} );
	}

	function submit() {
		var params, expiry, expiryLabel, reason, tpl, ok;

		if ( removing ) {
			unblock();
			return;
		}

		if ( !limited && term.value() === 'infinite' ) {
			expiry = 'infinite';
			expiryLabel = ronda.msg( 'admin-prazo-indeterminado-rotulo' );
		} else {
			expiry = ronda.ui.expiryValue( $expiry, $expiryOther );
			expiryLabel = ronda.ui.expiryLabel( $expiry, $expiryOther );
		}
		reason = reasonFields.value();

		ok = ronda.ui.require( $expiryOther, !!expiry );
		ok = ronda.ui.require( limited ? reasonFields.$select : reasonFields.$extra, !!reason ) && ok;
		if ( limited && expirySeconds( expiry ) > MAX_ROLLBACKER_SECONDS ) {
			ok = false;
		}
		if ( flags.partial.isChecked() ) {
			ok = ronda.ui.require( $pages, !!( $pages.val().trim() || $namespaces.val().trim() ) ) && ok;
		}
		if ( !ok ) {
			return;
		}

		params = {
			action: 'block',
			expiry: expiry,
			reason: reason
		};
		if ( current && limited && current.by !== me ) {
			// Salvaguarda: o menu já não oferece isso
			mw.notify( ronda.msg( 'admin-reversor-so-altera-os-proprios' ), { type: 'error', title: ronda.msg( 'core-nome' ) } );
			return;
		}
		if ( current ) {
			// Altera exatamente o bloqueio escolhido (id não combina com user, reblock nem newblock)
			params.id = current.id;
		} else {
			params.user = user;
			if ( own.length ) {
				params.newblock = true;
			}
		}

		$.each( flags, function ( name, cb ) {
			if ( name !== 'partial' ) {
				params[ name ] = INVERTED[ name ] ? !cb.isChecked() : cb.isChecked();
			}
		} );

		if ( flags.partial.isChecked() ) {
			params.partial = true;
			params.pagerestrictions = $pages.val().trim();
			params.namespacerestrictions = $namespaces.val().trim();
		}

		tpl = TEMPLATES.filter( function ( t ) {
			return t.id === $template.val();
		} )[ 0 ];

		ronda.ui.setBusy( $dlg, true );
		ronda.post( params ).then( function () {
			mw.notify( $( '<span></span>' ).append(
				document.createTextNode( ronda.msg( 'admin-foi-bloqueado', user ) ),
				$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Log/block', { page: 'User:' + user } ) ).text( ronda.msg( 'admin-ver-registro' ) )
			), { type: 'success', title: ronda.msg( 'core-nome' ) } );

			if ( !tpl || !tpl.id ) {
				return;
			}

			return notifyBlock( user, tpl, expiryLabel, reason, !!params.partial ).then( function () {
				mw.notify( ronda.msg( 'admin-usuario-notificado' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
			}, function ( code, data ) {
				// O bloqueio já foi feito: o diálogo fecha (repetir criaria outro bloqueio)
				mw.notify( ronda.msg( 'admin-bloqueado-sem-notificacao', user, ronda.errorText( code, data ) ),
					{ type: 'warn', autoHide: false, title: ronda.msg( 'core-nome' ) } );
				return $.Deferred().resolve().promise();
			} );
		} ).then( function () {
			ronda.ui.close( $dlg );
		}, function ( code, data ) {
			ronda.ui.setBusy( $dlg, false );
			ronda.fail( code, data );
		} );
	}

	$dlg = ronda.ui.dialog( {
		title: ( current ? ronda.msg( 'admin-alterar-bloqueio-de' ) : ronda.msg( 'admin-bloquear-titulo' ) ) + user,
		content: $content,
		buttons: [ {
			text: current ? ronda.msg( 'admin-alterar-bloqueio' ) : ronda.msg( 'admin-bloquear-botao' ),
			'class': 'ui-priority-primary ui-button-red',
			click: submit
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );

	ronda.ui.onChange( $expiry, function () {
		$otherRow.toggle( $expiry.val() === 'other' && term.value() !== 'infinite' );
	} );

	/** Prazo indeterminado: o menu e a duração livre saem de cena */
	function refreshTerm() {
		var inf = !limited && term.value() === 'infinite';

		$expiry.prop( 'disabled', inf );
		ronda.ui.refreshSelect( $expiry );
		$otherRow.toggle( !inf && $expiry.val() === 'other' );
	}
	term.onChange( refreshTerm );

	// Duração sugerida para um bloqueio novo, pelos bloqueios anteriores
	if ( !current && !limited && blockLog ) {
		( function () {
			var kind = isIP ? 'ip' : mw.util.isTemporaryUser && mw.util.isTemporaryUser( user ) ? 'temp' : 'user',
				sug = suggestBlock( blockLog, kind, ronda.catalog.blockLadder ),
				opt = closestOption( $expiry.children( 'option' ).map( function () {
					return this.value;
				} ).get().filter( function ( v ) {
					return v !== 'other';
				} ), sug.value );

			if ( /^infinit/.test( sug.value ) ) {
				term.set( 'infinite' );
			} else if ( opt ) {
				$expiry.val( opt );
				ronda.ui.refreshSelect( $expiry );
			}
			$suggest.text( ronda.msg( 'admin-duracao-sugerida', /^infinit/.test( sug.value ) ? ronda.msg( 'admin-prazo-indeterminado-rotulo' )
				: $expiry.find( 'option:selected' ).text(), sug.previous ) );
			refreshTerm();
		}() );
	}

	ronda.ui.onChange( $mode, refreshMode );

	flags.partial.$input.on( 'change', function () {
		$partialBox.toggle( flags.partial.isChecked() );
	} );

	flags.allowusertalk.$input.on( 'change', function () {
		if ( $template.val() === 'bloqueado' || $template.val() === 'bloqueado-disc' ) {
			$template.val( flags.allowusertalk.isChecked() ? 'bloqueado' : 'bloqueado-disc' );
			ronda.ui.refreshSelect( $template );
		}
	} );
}

/** Reversor diante de uma conta confirmada: explica e oferece notificar vandalismo ou incidente */
function refuseConfirmed( ctx, user ) {
	var pedido = ronda.getModule( 'pedido' ),
		$dlg;

	function request( type ) {
		ronda.ui.close( $dlg );
		pedido.open( ctx, { type: type, target: user } );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'admin-bloquear-titulo' ) + user,
		content: $( '<div></div>' ).append( ronda.ui.message( 'error', ronda.msg( 'admin-reversor-confirmado', user ) ) ),
		buttons: ( pedido && ronda.can( 'edit' ) ? [ {
			text: ronda.msg( 'admin-reversor-notificar-vandalismo' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: function () {
				request( 'vandalismo' );
			}
		}, {
			text: ronda.msg( 'admin-reversor-notificar-incidente' ),
			click: function () {
				request( 'incidente' );
			}
		} ] : [] ).concat( [ {
			text: ronda.msg( 'core-fechar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ] )
	} );
}

function open( ctx ) {
	var user = ctx.targetUser,
		isIP = mw.util.isIPAddress( user, true ),
		query = {
			action: 'query',
			list: 'blocks',
			bkprop: 'id|user|by|expiry|reason|flags|restrictions'
		};

	query[ isIP ? 'bkip' : 'bkusers' ] = user;

	// Bloqueios anteriores, para sugerir a duração
	query.list += '|logevents';
	query.letype = 'block';
	query.letitle = mw.config.get( 'wgFormattedNamespaces' )[ 2 ] + ':' + user;
	query.leprop = 'type|timestamp';
	query.lelimit = 50;

	// Reversores não bloqueiam contas confirmadas (autoconfirmadas ou confirmadas manualmente)
	if ( isLimitedBlocker() && !isIP ) {
		query.list += '|users';
		query.ususers = user;
		query.usprop = 'groups';
	}

	$.when(
		ronda.api.get( query ),
		ronda.reasons( 'ipbreason-dropdown', null ),
		ronda.loadMessages( [ 'ipboptions' ] )
	).then( function ( res, reasonGroups ) {
		var q = res[ 0 ].query || {},
			groups = ( ( q.users || [] )[ 0 ] || {} ).groups || [];

		if ( groups.indexOf( 'autoconfirmed' ) !== -1 || groups.indexOf( 'confirmed' ) !== -1 ) {
			refuseConfirmed( ctx, user );
			return;
		}
		showForm( ctx, user, isIP, q.blocks || [], reasonGroups, q.logevents || null );
	}, ronda.fail );
}

ronda.registerModule( {
	id: 'bloqueio',
	admin: true,
	rights: [ 'block' ],
	label: ronda.msg( 'admin-bloquear-botao' ),
	title: ronda.msg( 'admin-bloquear-este-usuario-ou-ip' ),
	order: 40,
	isAvailable: function ( ctx ) {
		return !!ctx.targetUser
			&& ronda.can( 'block' )
			&& ctx.targetUser !== ronda.me;
	},
	open: open
} );

}( window.ronda ) );

/* ================================================================== *
 * Restaurar (página eliminada) e Lote (eliminar, restaurar ou proteger
 * várias páginas de uma vez), como os módulos do Twinkle. No Lote, cada ação
 * usa o seu menu de motivos; o de eliminação junta os de todos os domínios.
 * ================================================================== */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

function msgOr( key, fallback ) {
	return ronda.util.msgOr( key, fallback );
}

function apiError( code, data ) {
	return ronda.errorText( code, data );
}

/* ---------------- Funções puras ---------------- */

/** Títulos de uma lista digitada: um por linha, sem [[ ]], sem repetições */
function parseTitles( text ) {
	var seen = {};

	return String( text || '' ).split( '\n' ).map( function ( l ) {
		return l.replace( /^\s*\*?\s*\[\[:?/, '' ).replace( /(\|[^\]]*)?\]\]\s*$/, '' ).replace( /_/g, ' ' ).trim();
	} ).filter( function ( t ) {
		if ( !t || seen[ t ] ) {
			return false;
		}
		seen[ t ] = true;
		return true;
	} );
}

ronda.batch = { parseTitles: parseTitles };

/* ---------------- Restaurar ---------------- */

function openUndelete( ctx ) {
	$.when(
		ronda.api.get( {
			action: 'query',
			titles: ctx.page,
			prop: 'deletedrevisions',
			drvprop: 'ids|timestamp|user',
			drvlimit: 'max',
			list: 'logevents',
			letype: 'delete',
			letitle: ctx.page,
			lelimit: 1
		} ).then( function ( d ) {
			return d;
		} ),
		ronda.reasons( 'undelete-comment-dropdown', null ).then( null, function () {
			return $.Deferred().resolve( [] ).promise();
		} )
	).then( function ( data, groups ) {
		var page = ( data.query.pages || [] )[ 0 ] || {},
			revs = page.deletedrevisions || [],
			log = ( data.query.logevents || [] )[ 0 ],
			names = mw.config.get( 'wgFormattedNamespaces' ),
			hasTalk = ctx.ns % 2 === 0 && names[ ctx.ns + 1 ] !== undefined,
			reasonFields = groups.length ? ronda.ui.reasonFields( 'undelete-comment-dropdown', null, groups ) : null,
			$reason = reasonFields ? reasonFields.$extra : ronda.ui.text( '', ronda.msg( 'core-motivo' ) ),
			cbTalk = hasTalk ? ronda.ui.checkbox( ronda.msg( 'admin-restaurar-tambem-a-pagina-de-discussao' ), ctx.ns !== 2 ) : null,
			$dlg;

		if ( !revs.length ) {
			mw.notify( ronda.msg( 'admin-nao-ha-edicoes-eliminadas-desta-pagina' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}

		function submit() {
			var reason = reasonFields ? reasonFields.value() : $reason.val().trim();

			ronda.ui.setBusy( $dlg, true );
			ronda.post( $.extend( {
				action: 'undelete',
				title: ctx.page,
				reason: reason,
				watchlist: ronda.config.watchlist,
				watchlistexpiry: ronda.watchExpiry( 'move' )
			}, cbTalk && cbTalk.isChecked() ? { undeletetalk: true } : {} ) ).then( function () {
				mw.notify( ronda.msg( 'admin-pagina-restaurada' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
				location.href = mw.util.getUrl( ctx.page );
			}, function ( code, info ) {
				ronda.ui.setBusy( $dlg, false );
				ronda.fail( code, info );
			} );
		}

		$dlg = ronda.ui.dialog( {
			title: ronda.msg( 'admin-restaurar-titulo', ctx.page ),
			width: 560,
			content: $( '<div></div>' ).append(
				ronda.ui.message( 'highlight', $( '<span></span>' ).append(
					document.createTextNode( revs.length + ( revs.length >= 500 ? '+' : '' ) + ronda.msg( 'admin-edicao-oes-eliminada-s' ) ),
					log ? document.createTextNode( ronda.msg( 'admin-eliminada-em-por', new Date( log.timestamp ).toLocaleString( 'pt-BR' ), log.user, log.comment ? ' — ' + log.comment : '' ) ) : '',
					document.createTextNode( '. ' ),
					$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( 'Special:Undelete/' + ctx.page ) ).text( ronda.msg( 'admin-escolher-edicoes' ) )
				) ),
				reasonFields ? reasonFields.$element : ronda.ui.row( ronda.msg( 'core-motivo' ), $reason ),
				cbTalk ? cbTalk.$element : null
			),
			buttons: [ { text: ronda.msg( 'admin-restaurar-botao' ), 'class': 'ui-priority-primary ui-button-blue', click: submit },
				{ text: ronda.msg( 'core-cancelar' ), click: function () {
					ronda.ui.close( $dlg );
				} } ]
		} );
	}, ronda.fail );
}

/* ---------------- Lote ---------------- */

/** Menu de motivos nativo de cada ação do lote */
var REASON_MESSAGES = {
	'delete': 'deletereason-dropdown',
	undelete: 'undelete-comment-dropdown',
	protect: 'protect-dropdown'
};

/** Junta grupos de vários menus: grupos de mesmo nome se fundem e opções repetidas saem */
function mergeGroups( lists ) {
	var out = [],
		byLabel = {};

	lists.forEach( function ( groups ) {
		( groups || [] ).forEach( function ( g ) {
			var target = byLabel[ g.label ];

			if ( !target ) {
				target = byLabel[ g.label ] = { label: g.label, options: [], seen: {} };
				out.push( target );
			}
			g.options.forEach( function ( o ) {
				if ( !target.seen[ o.value ] ) {
					target.seen[ o.value ] = true;
					target.options.push( o );
				}
			} );
		} );
	} );

	return out.map( function ( g ) {
		return { label: g.label, options: g.options };
	} );
}

ronda.batch = ronda.batch || {};
ronda.batch.mergeGroups = mergeGroups;

/**
 * Motivos de eliminação para as páginas do lote: o menu da pt.wiki muda conforme
 * o domínio, então é expandido para cada domínio presente (com uma página dele)
 * e os resultados são juntados; com ficheiros, entra também o menu de ficheiros.
 */
function deleteReasons( ctx, pages, refresh ) {
	var byNs = {},
		calls = [];

	( pages.length ? pages : [ { ns: ctx.ns, title: ctx.page } ] ).forEach( function ( p ) {
		if ( p.ns !== undefined && p.ns >= 0 && !byNs[ p.ns ] ) {
			byNs[ p.ns ] = p.title;
		}
	} );

	if ( byNs[ 6 ] ) {
		calls.push( ronda.reasons( 'filedelete-reason-dropdown', null, refresh ) );
	}
	Object.keys( byNs ).forEach( function ( ns ) {
		calls.push( ronda.reasons( 'deletereason-dropdown', { ns: Number( ns ), page: byNs[ ns ] }, refresh ) );
	} );

	return $.when.apply( $, calls.map( function ( c ) {
		return c.then( null, function () {
			return $.Deferred().resolve( [] ).promise();
		} );
	} ) ).then( function () {
		var merged = mergeGroups( [].slice.call( arguments ) );

		return ronda.withCatalogRules ? ronda.withCatalogRules( Object.keys( byNs ).map( Number ), merged ) : merged;
	} );
}

/** Fontes de páginas disponíveis no contexto */
function sources( ctx ) {
	var list = [];

	if ( ronda.isPageContext( ctx ) && ctx.exists ) {
		list.push( { id: 'links', label: ronda.msg( 'admin-ligacoes-desta-pagina' ) } );
	}
	if ( ctx.ns === 14 && ctx.exists ) {
		list.push( { id: 'category', label: ronda.msg( 'admin-paginas-desta-categoria' ) } );
	}
	if ( ronda.isUserContext( ctx ) ) {
		list.push( { id: 'created', label: ronda.msg( 'admin-paginas-criadas-por', ctx.targetUser ) } );
	}
	list.push( { id: 'prefix', label: ronda.msg( 'admin-paginas-com-um-prefixo' ) }, { id: 'manual', label: ronda.msg( 'admin-lista-digitada' ) } );
	return list;
}

// Máximo de páginas de uma lista de títulos (criadas por um usuário ou digitada): dez consultas
var LOAD_MAX = 500;

/** Carrega { title, exists } de uma fonte; a lista vem com partial: true se há mais páginas */
function loadPages( ctx, source, extra ) {
	var gen;

	function info( params ) {
		return ronda.api.get( $.extend( { action: 'query', prop: 'info' }, params ) ).then( function ( d ) {
			return sorted( ( d.query && d.query.pages || [] ).filter( function ( p ) {
				return !p.invalid;
			} ).map( function ( p ) {
				return { title: p.title, ns: p.ns, exists: !p.missing };
			} ), !!d[ 'continue' ] );
		} );
	}

	/** Em ordem alfabética; list.partial = há mais páginas do que as da lista */
	function sorted( list, partial ) {
		list.sort( function ( a, b ) {
			return a.title.localeCompare( b.title, 'pt' );
		} );
		list.partial = partial;
		return list;
	}

	/** Uma lista de títulos, em consultas de 50, até LOAD_MAX */
	function byTitles( titles, more ) {
		var out = [],
			seen = {},
			take;

		titles = titles.filter( function ( t ) {
			return seen[ t ] ? false : ( seen[ t ] = true );
		} );
		take = titles.slice( 0, LOAD_MAX );

		function step( i ) {
			if ( i >= take.length ) {
				return $.Deferred().resolve( sorted( out, more || titles.length > take.length ) ).promise();
			}
			return info( { titles: take.slice( i, i + 50 ).join( '|' ) } ).then( function ( list ) {
				// "wikipédia:X" e "Wikipédia:X" são a mesma página
				out = out.concat( list.filter( function ( p ) {
					return !out.some( function ( o ) {
						return o.title === p.title;
					} );
				} ) );
				return step( i + 50 );
			} );
		}
		return step( 0 );
	}

	if ( source === 'manual' ) {
		gen = parseTitles( extra );
		return byTitles( gen );
	}
	if ( source === 'links' ) {
		return info( { generator: 'links', titles: ctx.page, gpllimit: 'max' } );
	}
	if ( source === 'category' ) {
		return info( { generator: 'categorymembers', gcmtitle: ctx.page, gcmlimit: 'max' } );
	}
	if ( source === 'prefix' ) {
		gen = String( extra || '' ).trim();
		return gen ? info( {
			generator: 'allpages',
			// Sem domínio reconhecido, o ":" é do próprio título ("Star Wars: …")
			gapprefix: ronda.quick && ronda.quick.nsOf( gen ) ? gen.replace( /^[^:]+:\s*/, '' ) : gen,
			gapnamespace: ronda.quick ? ronda.quick.nsOf( gen ) : 0,
			gaplimit: 'max'
		} ) : $.Deferred().resolve( [] ).promise();
	}
	// created: páginas criadas pelo usuário (contribuições que criaram a página)
	return ronda.api.get( { action: 'query', list: 'usercontribs', ucuser: ctx.targetUser, ucshow: 'new', uclimit: 'max', ucprop: 'title' } )
		.then( function ( d ) {
			var titles = ( d.query.usercontribs || [] ).map( function ( c ) {
				return c.title;
			} );

			return byTitles( titles, !!d[ 'continue' ] );
		} );
}

/** Chave de comparação de títulos: sem sublinhados e com a primeira letra maiúscula, como o MediaWiki */
function titleKey( t ) {
	t = String( t || '' ).replace( /_/g, ' ' ).trim();
	return t.charAt( 0 ).toUpperCase() + t.slice( 1 );
}

/**
 * Filtros do Lote (como o filtro de listas do AWB): domínios, títulos que contêm
 * ou não um texto (ou expressão regular) e comparação com outra lista.
 * @param {Array} pages [ { title, ns } ]
 * @param {Object} f { ns: { <ns>: false }, keep, remove, regex, other: [ títulos ], otherMode: 'and' | 'not' }
 * @return {Object} { pages: [], badKeep: boolean, badRemove: boolean }
 */
function filterPages( pages, f ) {
	var res = { pages: [], badKeep: false, badRemove: false },
		other = {},
		keep, remove;

	function matcher( text, bad ) {
		if ( !text ) {
			return null;
		}
		if ( f.regex ) {
			try {
				return new RegExp( text, 'i' );
			} catch ( e ) {
				res[ bad ] = true;
				return null;
			}
		}
		return { test: function ( t ) {
			return t.toLowerCase().indexOf( text.toLowerCase() ) !== -1;
		} };
	}

	keep = matcher( f.keep, 'badKeep' );
	remove = matcher( f.remove, 'badRemove' );
	( f.other || [] ).forEach( function ( t ) {
		other[ titleKey( t ) ] = true;
	} );

	res.pages = pages.filter( function ( p ) {
		var inOther = !!other[ titleKey( p.title ) ];

		if ( f.ns && f.ns[ p.ns ] === false ) {
			return false;
		}
		if ( keep && !keep.test( p.title ) ) {
			return false;
		}
		if ( remove && remove.test( p.title ) ) {
			return false;
		}
		if ( ( f.other || [] ).length ) {
			return f.otherMode === 'not' ? !inOther : inOther;
		}
		return true;
	} );
	return res;
}

ronda.batch.filterPages = filterPages;
ronda.batch.titleKey = titleKey;

/**
 * Painel com os filtros do Lote (domínios, manter, tirar, regex, outra lista),
 * reaproveitado por outras janelas com listas de páginas (ex.: Religar).
 * @param {Function} onChange Chamado quando algum filtro muda
 * @return {Object} { $element, setPages( pages, nsOff ), apply() → páginas que passam }
 */
function filtersPanel( onChange ) {
	var $element = $( '<fieldset class="ui-widget-content ui-corner-all ronda-batch-filters"></fieldset>' )
			.append( $( '<legend></legend>' ).text( ronda.msg( 'admin-lote-filtros' ) ) ).hide(),
		$nsBox = $( '<div class="ronda-batch-ns"></div>' ),
		$keep = ronda.ui.text( '', ronda.msg( 'admin-lote-filtro-manter-exemplo' ) ),
		$remove = ronda.ui.text( '', ronda.msg( 'admin-lote-filtro-remover-exemplo' ) ),
		cbRegex = ronda.ui.checkbox( ronda.msg( 'admin-lote-filtro-regex' ), false ),
		$other = ronda.ui.textarea( '', ronda.msg( 'admin-lote-filtro-outra-lista-exemplo' ) ).attr( 'rows', 3 ),
		$otherMode = $( '<select></select>' )
			.append( $( '<option value="not"></option>' ).text( ronda.msg( 'admin-lote-filtro-outra-tirar' ) ) )
			.append( $( '<option value="and"></option>' ).text( ronda.msg( 'admin-lote-filtro-outra-manter' ) ) ),
		$count = $( '<div class="ronda-batch-count"></div>' ),
		nsOff = {},
		all = [];

	/** Uma caixa por domínio presente nas páginas, com a contagem */
	function renderNamespaces() {
		var names = mw.config.get( 'wgFormattedNamespaces' ) || {},
			counts = {};

		all.forEach( function ( p ) {
			counts[ p.ns ] = ( counts[ p.ns ] || 0 ) + 1;
		} );
		$nsBox.empty();
		Object.keys( counts ).map( Number ).sort( function ( a, b ) {
			return a - b;
		} ).forEach( function ( n ) {
			var cb = ronda.ui.checkbox( ( names[ n ] || ronda.msg( 'paginas-principal' ) ) + ' (' + counts[ n ] + ')', nsOff[ n ] !== true );

			cb.$element.addClass( 'ronda-tag' );
			cb.$input.on( 'change', function () {
				nsOff[ n ] = !cb.isChecked();
				onChange();
			} );
			$nsBox.append( cb.$element );
		} );
	}

	$element.append(
		ronda.ui.row( ronda.msg( 'admin-lote-filtro-dominios' ), $nsBox ),
		ronda.ui.row( ronda.msg( 'admin-lote-filtro-manter' ), $keep ),
		ronda.ui.row( ronda.msg( 'admin-lote-filtro-remover' ), $remove ),
		cbRegex.$element,
		ronda.ui.row( ronda.msg( 'admin-lote-filtro-outra-lista' ), $otherMode ),
		$other,
		$count
	);
	$keep.add( $remove ).add( $other ).on( 'input', function () {
		onChange();
	} );
	cbRegex.$input.on( 'change', function () {
		onChange();
	} );
	ronda.ui.onChange( $otherMode, function () {
		onChange();
	} );

	return {
		$element: $element,
		/** Nova lista; nsOff = domínios que já começam desmarcados ({ 1: true }) */
		setPages: function ( pages, off ) {
			all = pages;
			nsOff = $.extend( {}, off || {} );
			renderNamespaces();
		},
		apply: function () {
			var f = filterPages( all, {
				ns: Object.keys( nsOff ).reduce( function ( o, n ) {
					o[ n ] = !nsOff[ n ];
					return o;
				}, {} ),
				keep: $keep.val().trim(),
				remove: $remove.val().trim(),
				regex: cbRegex.isChecked(),
				other: parseTitles( $other.val() ),
				otherMode: $otherMode.val()
			} );

			$keep.toggleClass( 'ui-state-error', f.badKeep );
			$remove.toggleClass( 'ui-state-error', f.badRemove );
			$element.toggle( all.length > 0 );
			$count.text( all.length ? ronda.msg( 'admin-lote-filtro-contagem', f.pages.length, all.length ) : '' );
			return f.pages;
		}
	};
}

ronda.batch.filtersPanel = filtersPanel;

/**
 * @param {Object} [options] { source: fonte já escolhida e carregada (ex.: 'created'), action }
 */
function openBatch( ctx, options ) {
	ronda.api.get( { action: 'query', meta: 'siteinfo', siprop: 'restrictions' } ).then( function ( si ) {
		var levels = si.query.restrictions.levels;

		return $.when( ronda.loadMessages( [ 'protect-expiry-options', 'protect-default' ].concat( levels.filter( Boolean ).map( function ( l ) {
			return 'protect-level-' + l;
		} ) ) ) ).then( function () {
			return si;
		}, function () {
			return si;
		} );
	} ).then( function ( si ) {
		var restr = si.query.restrictions,
			srcs = sources( ctx ),
			$source = $( '<select></select>' ),
			$extra = ronda.ui.textarea( '', '' ).attr( 'rows', 4 ),
			$extraRow = ronda.ui.row( ronda.msg( 'admin-paginas' ), $extra ),
			$load = $( '<button type="button"></button>' ).text( ronda.msg( 'admin-carregar-paginas' ) ),
			$list = $( '<div class="ui-widget-content ui-corner-all ronda-list"></div>' ).hide(),
			$partial = $( '<div class="ronda-lote-parcial"></div>' ),
			// Filtros: aparecem depois de carregar as páginas
			filters = filtersPanel( function () {
				renderList();
			} ),
			$filters = filters.$element,
			$action = $( '<select></select>' ),
			$reasonBox = $( '<div></div>' ),
			reasonFields = null,
			reasonToken = 0,
			cbTalk = ronda.ui.checkbox( ronda.msg( 'admin-eliminar-tambem-as-paginas-de-discussao' ), true ),
			// Discussões de usuário (PDU): opção separada, desmarcada; nunca saem junto por padrão
			cbUserTalk = ronda.ui.checkbox( ronda.msg( 'admin-eliminar-tambem-as-pdus' ), false ),
			$editLevel = $( '<select class="ronda-level"></select>' ),
			$moveLevel = $( '<select class="ronda-level"></select>' ),
			$expiry = ronda.ui.expirySelect( 'protect-expiry-options', [ { value: 'infinite', label: ronda.msg( 'admin-indefinida' ) } ] ),
			$protectBox = $( '<div></div>' ),
			$progress = $( '<div class="ronda-progress"></div>' ).hide(),
			$log = $( '<ul class="ronda-log"></ul>' ),
			pages = [],
			$dlg;

		srcs.forEach( function ( s ) {
			$( '<option></option>' ).val( s.id ).text( s.label ).appendTo( $source );
		} );
		[ [ 'delete', ronda.msg( 'admin-eliminar-botao' ), 'delete' ], [ 'undelete', ronda.msg( 'admin-restaurar-botao' ), 'undelete' ], [ 'protect', ronda.msg( 'admin-proteger-botao' ), 'protect' ] ]
			.forEach( function ( a ) {
				if ( ronda.can( a[ 2 ] ) ) {
					$( '<option></option>' ).val( a[ 0 ] ).text( a[ 1 ] ).appendTo( $action );
				}
			} );
		// Sem nível pré-escolhido: o primeiro item é só um aviso, e remover a proteção é uma opção explícita
		[ $editLevel, $moveLevel ].forEach( function ( $sel ) {
			$( '<option value=""></option>' ).text( ronda.msg( 'admin-lote-escolha-o-nivel' ) ).appendTo( $sel );
			restr.levels.filter( Boolean ).forEach( function ( l ) {
				$( '<option></option>' ).val( l ).text( msgOr( 'protect-level-' + l, l ) ).appendTo( $sel );
			} );
			$( '<option value="all"></option>' ).text( ronda.msg( 'admin-lote-remover-protecao' ) ).appendTo( $sel );
		} );
		$expiry.find( 'option[value="other"]' ).remove();
		$protectBox.append(
			ronda.ui.row( ronda.msg( 'admin-edicao-ou-criacao-se-nao-existir' ), $editLevel ),
			ronda.ui.row( ronda.msg( 'admin-mocao' ), $moveLevel ),
			ronda.ui.row( ronda.msg( 'admin-duracao' ), $expiry )
		);

		function refreshSource() {
			var id = $source.val();

			$extraRow.toggle( id === 'manual' || id === 'prefix' );
			$extraRow.children( 'label' ).text( id === 'prefix' ? ronda.msg( 'admin-prefixo-com-o-dominio-ex-predefinicao' ) : ronda.msg( 'admin-um-titulo-por-linha-ate-50' ) );
			$extra.attr( 'rows', id === 'prefix' ? 1 : 4 );
		}

		function refreshReasons() {
			var a = $action.val(),
				token = ++reasonToken,
				keep = reasonFields ? reasonFields.$extra.val() : '';

			function load( refresh ) {
				return a === 'delete'
					? deleteReasons( ctx, pages, refresh )
					: ronda.reasons( REASON_MESSAGES[ a ], null, refresh ).then( null, function () {
						return $.Deferred().resolve( [] ).promise();
					} );
			}

			load( false ).then( function ( groups ) {
				if ( token !== reasonToken ) {
					return;
				}
				reasonFields = ronda.ui.reasonFields( load, null, groups );
				reasonFields.$extra.val( keep );
				$reasonBox.empty().append( reasonFields.$element );
			} );
		}

		/** A opção das PDUs só aparece ao eliminar e quando há páginas de usuário na lista */
		function refreshUserTalk() {
			cbUserTalk.$element.toggle( $action.val() === 'delete' && pages.some( function ( p ) {
				return p.ns === 2;
			} ) );
		}

		function refreshAction() {
			var a = $action.val();

			cbTalk.$element.toggle( a === 'delete' );
			refreshUserTalk();
			$protectBox.toggle( a === 'protect' );
			refreshReasons();
			renderList();
		}

		function renderList() {
			var a = $action.val(),
				f = { pages: filters.apply() };

			// Só as páginas que passam pelos filtros podem ser executadas
			pages.forEach( function ( p ) {
				p.cb = null;
			} );
			$list.empty().show();
			if ( !f.pages.length ) {
				$list.append( $( '<i></i>' ).text( ronda.msg( 'admin-nenhuma-pagina-encontrada' ) ) );
				return;
			}
			f.pages.forEach( function ( p ) {
				// Eliminar só páginas existentes; restaurar só as eliminadas
				var usable = a === 'protect' || ( a === 'delete' ? p.exists : !p.exists ),
					cb = ronda.ui.checkbox( p.title + ( p.exists ? '' : ronda.msg( 'admin-nao-existe' ) ), usable && p.checked !== false );

				cb.$input.prop( 'disabled', !usable ).on( 'change', function () {
					p.checked = cb.isChecked();
				} );
				p.cb = cb;
				$list.append( cb.$element );
			} );
		}

		$load.button().on( 'click', function () {
			$load.button( 'disable' );
			loadPages( ctx, $source.val(), $extra.val() ).then( function ( list ) {
				pages = list;
				$partial.empty().append( list.partial ? ronda.ui.message( 'highlight', ronda.msg( 'admin-lote-lista-parcial', list.length ) ) : null );
				filters.setPages( pages );
				refreshUserTalk();
				renderList();
				if ( $action.val() === 'delete' ) {
					refreshReasons();
				}
			}, ronda.fail ).always( function () {
				$load.button( 'enable' );
			} );
		} );
		ronda.ui.onChange( $source, refreshSource );
		ronda.ui.onChange( $action, refreshAction );

		function submit() {
			var a = $action.val(),
				reason = reasonFields ? reasonFields.value() : '',
				chosen = pages.filter( function ( p ) {
					return p.cb && p.cb.isChecked() && !p.cb.$input.prop( 'disabled' );
				} ),
				expiry = ronda.ui.expiryValue( $expiry, $() ),
				locked,
				ok = !!reasonFields && ronda.ui.require( reasonFields.$extra, !!reason );

			if ( a === 'protect' ) {
				ok = ronda.ui.require( $editLevel, !!$editLevel.val() ) && ok;
				if ( chosen.some( function ( p ) {
					return p.exists;
				} ) ) {
					ok = ronda.ui.require( $moveLevel, !!$moveLevel.val() ) && ok;
				}
			}
			if ( !ok ) {
				return;
			}
			// Páginas blindadas ficam fora de eliminar (a API também as recusaria)
			if ( a === 'delete' ) {
				locked = chosen.filter( function ( p ) {
					return ronda.isLocked( p.title );
				} );
				if ( locked.length ) {
					chosen = chosen.filter( function ( p ) {
						return locked.indexOf( p ) === -1;
					} );
					mw.notify( ronda.msg( 'admin-lote-blindadas', ronda.util.listText( locked.map( function ( p ) {
						return p.title;
					} ) ) ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				}
			}
			if ( !chosen.length ) {
				mw.notify( ronda.msg( 'admin-escolha-ao-menos-uma-pagina' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				return;
			}
			// Discussões de usuário: as principais de contas existentes (ou de IPs) ficam fora
			( a === 'delete' ? keptUserTalks( chosen ) : $.Deferred().resolve( [] ).promise() ).then( function ( kept ) {
				if ( kept.length ) {
					chosen = chosen.filter( function ( p ) {
						return kept.indexOf( p ) === -1;
					} );
					mw.notify( ronda.msg( 'admin-lote-pdu', ronda.util.listText( kept.map( function ( p ) {
						return p.title;
					} ) ) ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				}
				if ( !chosen.length ) {
					mw.notify( ronda.msg( 'admin-escolha-ao-menos-uma-pagina' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
					return;
				}
				confirmRun( a, chosen, reason, expiry );
			} );
		}

		/** Das páginas escolhidas, as PDUs principais de contas existentes ou de IPs */
		// As páginas de usuário principais (domínio 2) dessas contas ficam com keepTalk: saem
		// sem levar a discussão junto (deletetalk), que seria a mesma PDU por outro caminho.
		// Pelo número do domínio, não pelo nome: a API devolve "Usuária Discussão:…"
		function keptUserTalks( list ) {
			var exists = {},
				roots = list.filter( function ( p ) {
					return ( p.ns === 2 || p.ns === 3 ) && p.title.indexOf( '/' ) === -1;
				} ),
				names = [],
				reqs = [];

			function owner( p ) {
				return p.title.slice( p.title.indexOf( ':' ) + 1 );
			}

			roots.forEach( function ( p ) {
				var n = owner( p );

				p.keepTalk = false;
				if ( mw.util.isIPAddress( n, true ) ) {
					exists[ n ] = true;
				} else if ( names.indexOf( n ) === -1 ) {
					names.push( n );
				}
			} );
			while ( names.length ) {
				reqs.push( names.splice( 0, 50 ) );
			}
			return $.when.apply( $, reqs.map( function ( group ) {
				return ronda.api.get( { action: 'query', list: 'users', ususers: group.join( '|' ) } ).then( function ( d ) {
					var known = {};

					( ( d.query || {} ).users || [] ).forEach( function ( u ) {
						known[ u.name ] = u;
					} );
					// Só conta como inexistente quem a API disse que não existe
					group.forEach( function ( n ) {
						exists[ n ] = !( known[ n ] && ( known[ n ].missing || known[ n ].invalid ) );
					} );
				}, function () {
					// Sem a consulta, por segurança, nenhuma PDU principal é eliminada
					group.forEach( function ( n ) {
						exists[ n ] = true;
					} );
					return $.Deferred().resolve().promise();
				} );
			} ) ).then( function () {
				roots.forEach( function ( p ) {
					p.keepTalk = p.ns === 2 && exists[ owner( p ) ];
				} );
				return roots.filter( function ( p ) {
					return p.ns === 3 && exists[ owner( p ) ];
				} );
			} );
		}

		function confirmRun( a, chosen, reason, expiry ) {
			// Confirmação com a contagem, antes de qualquer escrita (diálogo, como as demais)
			// O Lote confirma com qualquer número de páginas; acima de batch.max, a pessoa
			// escolhe processar as primeiras ou voltar
			ronda.batchGuard( chosen, function ( n ) {
				return ronda.msg( a === 'delete' ? 'admin-lote-confirmar-eliminar'
					: a === 'undelete' ? 'admin-lote-confirmar-restaurar' : 'admin-lote-confirmar-proteger', n );
			}, ronda.msg( 'admin-executar' ), { always: true } ).then( function ( g ) {
				runBatch( a, g.items, reason, expiry, g.rest );
			}, function () {} );
		}

		/**
		 * A API remove toda proteção que não vier no pedido (ex.: carregamento de um ficheiro) e
		 * a cascata. Lê as atuais e acrescenta as que esta janela não altera, com o prazo delas.
		 * Se a leitura falhar, a página não é protegida e aparece como falha.
		 */
		function keepOthers( title, list ) {
			return ronda.api.get( { action: 'query', titles: title, prop: 'info', inprop: 'protection' } ).then( function ( d ) {
				var cascade = false,
					types = list.map( function ( x ) {
						return x[ 0 ];
					} );

				list = list.slice();
				( ( ( d.query.pages || [] )[ 0 ] || {} ).protection || [] ).forEach( function ( x ) {
					if ( x.source ) {
						return; // herdada em cascata de outra página
					}
					cascade = cascade || !!x.cascade;
					if ( types.indexOf( x.type ) === -1 ) {
						list.push( [ x.type, x.level, x.expiry ] );
					}
				} );
				return { list: list, cascade: cascade };
			} );
		}

		function runBatch( a, chosen, reason, expiry, rest ) {
			ronda.ui.runner( $dlg, $progress, $log, apiError )( chosen.map( function ( p ) {
				return { label: ( a === 'delete' ? ronda.msg( 'admin-eliminando' ) : a === 'undelete' ? ronda.msg( 'admin-restaurando' ) : ronda.msg( 'admin-protegendo' ) ) + p.title, fn: function () {
					var protections;

					if ( a === 'delete' ) {
						return ronda.post( { action: 'delete', title: p.title, reason: reason,
							deletetalk: p.ns === 2 ? cbUserTalk.isChecked() && !p.keepTalk : cbTalk.isChecked() } );
					}
					if ( a === 'undelete' ) {
						return ronda.post( { action: 'undelete', title: p.title, reason: reason } );
					}
					protections = p.exists
						? [ [ 'edit', $editLevel.val(), expiry ], [ 'move', $moveLevel.val(), expiry ] ]
						: [ [ 'create', $editLevel.val(), expiry ] ];
					return keepOthers( p.title, protections ).then( function ( all ) {
						return ronda.post( { action: 'protect', title: p.title,
							protections: all.list.map( function ( x ) {
								return x[ 0 ] + '=' + x[ 1 ];
							} ).join( '|' ),
							expiry: all.list.map( function ( x ) {
								return x[ 2 ];
							} ).join( '|' ),
							cascade: all.cascade, reason: reason } );
					} );
				} };
			} ), function ( done, logger, info ) {
				ronda.ui.notifyFinish( done, info, ronda.msg( 'admin-lote-concluido' ), ronda.msg( 'admin-lote-interrompido-veja-o-registro' ) );
				ronda.batchRest( ( rest || [] ).map( function ( p ) {
					return p.title;
				} ) );
				ronda.ui.finishButtons( $dlg, false );
			} );
		}

		$dlg = ronda.ui.dialog( {
			title: ronda.msg( 'admin-lote' ),
			width: 640,
			content: $( '<div></div>' ).append(
				ronda.ui.row( ronda.msg( 'admin-origem' ), $source ), $extraRow,
				$( '<div class="ronda-refresh"></div>' ).append( $load ),
				$partial,
				$filters,
				$list,
				ronda.ui.row( ronda.msg( 'admin-acao' ), $action ), cbTalk.$element, cbUserTalk.$element, $protectBox,
				$reasonBox,
				$progress, $log
			),
			buttons: [ { text: ronda.msg( 'admin-executar' ), 'class': 'ui-priority-primary ui-button-red', click: submit },
				{ text: ronda.msg( 'core-cancelar' ), click: function () {
					ronda.ui.close( $dlg );
				} } ]
		} );
		refreshSource();
		if ( options && options.action && $action.find( 'option[value="' + options.action + '"]' ).length ) {
			$action.val( options.action );
		}
		refreshAction();
		$list.hide();
		if ( options && options.source && $source.find( 'option[value="' + options.source + '"]' ).length ) {
			$source.val( options.source );
			refreshSource();
			$load.trigger( 'click' );
		}
	}, ronda.fail );
}

ronda.registerModule( {
	id: 'restaurar',
	admin: true,
	rights: [ 'undelete' ],
	label: ronda.msg( 'admin-restaurar-botao' ),
	title: ronda.msg( 'admin-restaurar-esta-pagina-eliminada' ),
	order: 31,
	isAvailable: function ( ctx ) {
		return ctx.type === 'view' && !ctx.exists && ctx.ns >= 0 && ronda.can( 'undelete' );
	},
	open: openUndelete
} );

ronda.registerModule( {
	id: 'lote',
	admin: true,
	rights: [ 'delete', 'protect', 'undelete' ],
	label: ronda.msg( 'admin-lote' ),
	title: ronda.msg( 'admin-eliminar-restaurar-ou-proteger-varias-paginas' ),
	order: 60,
	isAvailable: function ( ctx ) {
		return ( ctx.type === 'view' || ctx.type === 'history' || ronda.isUserContext( ctx ) || ( ctx.type === 'special' && ctx.special === 'Prefixindex' ) )
			&& ( ronda.can( 'delete' ) || ronda.can( 'protect' ) || ronda.can( 'undelete' ) );
	},
	open: openBatch
} );

}( window.ronda ) );

/* ================================================================== *
 * Ocultar revisão (e suprimir, para supressores) direto no diff, e
 * estatutos de usuário pelo painel Informações (como o AssistenteDeEstatutos:
 * só os grupos que a conta pode atribuir ou remover, conferência antes de
 * gravar e a mensagem de boas-vindas ao estatuto na discussão).
 * ================================================================== */
( function ( ronda ) {
'use strict';

// Ronda já carregado (ex.: script de usuário e gadget juntos): esta cópia não faz nada
if ( ronda.duplicate ) {
	return;
}

/* ---------------- Ocultar revisão ---------------- */

/**
 * Parâmetros de action=revisiondelete (puro).
 * @param {Object} o { title, revid, content, comment, user, suppress, reason }
 */
function revdelParams( o ) {
	var hide = [ 'content', 'comment', 'user' ].filter( function ( k ) {
		return o[ k ];
	} );

	return hide.length ? {
		action: 'revisiondelete',
		type: 'revision',
		target: o.title,
		ids: String( o.revid ),
		hide: hide.join( '|' ),
		suppress: o.suppress ? 'yes' : 'nochange',
		reason: o.reason
	} : null;
}

/**
 * action=revisiondelete não devolve erro quando não consegue ocultar: a resposta traz
 * status "Fail", no todo ou por item. Rejeita com 'ronda-revdel' e os motivos.
 */
function revdelResult( res ) {
	var r = ( res && res.revisiondelete ) || {},
		all = [ r ].concat( r.items || [] ),
		why = [];

	if ( !all.some( function ( x ) {
		return x.status === 'Fail';
	} ) ) {
		return res;
	}
	all.forEach( function ( x ) {
		( x.errors || [] ).forEach( function ( e ) {
			var text = e.text || e.html || e.code || e.message;

			if ( text && why.indexOf( text ) === -1 ) {
				why.push( text );
			}
		} );
	} );
	return $.Deferred().reject( 'ronda-revdel', why.join( ', ' ) || '?' ).promise();
}

function openRevdel( ctx ) {
	var canSuppress = ronda.can( 'suppressrevision' ),
		cbContent = ronda.ui.checkbox( ronda.msg( 'admin-ocultar-conteudo' ), true ),
		cbComment = ronda.ui.checkbox( ronda.msg( 'admin-ocultar-resumo' ), false ),
		cbUser = ronda.ui.checkbox( ronda.msg( 'admin-ocultar-usuario' ), false ),
		cbSuppress = ronda.ui.checkbox( ronda.msg( 'admin-ocultar-suprimir' ), false ),
		$dlg;

	ronda.reasons( 'revdelete-reason-dropdown', ctx ).then( function ( groups ) {
		var reasonFields = ronda.ui.reasonFields( 'revdelete-reason-dropdown', ctx, groups ),
			$content = $( '<div></div>' ).append(
				ronda.ui.message( 'highlight', ronda.msg( 'admin-ocultar-revisao-info', ctx.newId, ctx.targetUser || '?' ) ),
				$( '<fieldset class="ui-widget-content ui-corner-all"></fieldset>' ).append(
					$( '<legend></legend>' ).text( ronda.msg( 'admin-ocultar-o-que' ) ),
					cbContent.$element, cbComment.$element, cbUser.$element, canSuppress ? cbSuppress.$element : $() ),
				reasonFields.$element );

		function submit() {
			var reason = reasonFields.value(),
				params = revdelParams( { title: ctx.page, revid: ctx.newId, content: cbContent.isChecked(), comment: cbComment.isChecked(),
					user: cbUser.isChecked(), suppress: canSuppress && cbSuppress.isChecked(), reason: reason } );

			if ( !params ) {
				mw.notify( ronda.msg( 'admin-ocultar-nada' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				return;
			}
			if ( !ronda.ui.require( reasonFields.$extra, !!reason ) ) {
				return;
			}
			ronda.ui.setBusy( $dlg, true );
			ronda.post( params ).then( revdelResult ).then( function () {
				mw.notify( ronda.msg( params.suppress === 'yes' ? 'admin-ocultar-suprimida' : 'admin-ocultar-feito', ctx.newId ),
					{ type: 'success', title: ronda.msg( 'core-nome' ) } );
				ronda.ui.close( $dlg );
				location.reload();
			}, function ( code, data ) {
				ronda.ui.setBusy( $dlg, false );
				if ( code === 'ronda-revdel' ) {
					mw.notify( ronda.msg( 'admin-ocultar-falhou', ctx.newId, data ), { type: 'error', autoHide: false, title: ronda.msg( 'core-nome' ) } );
				} else {
					ronda.fail( code, data );
				}
			} );
		}

		$dlg = ronda.ui.dialog( {
			title: ronda.msg( 'admin-ocultar-titulo', ctx.newId ),
			width: 560,
			content: $content,
			buttons: [ { text: ronda.msg( 'admin-ocultar-botao' ), 'class': 'ui-priority-primary ui-button-red', click: submit },
				{ text: ronda.msg( 'core-cancelar' ), click: function () {
					ronda.ui.close( $dlg );
				} } ]
		} );
	}, ronda.fail );
}

ronda.registerModule( {
	id: 'ocultar',
	admin: true,
	rights: [ 'deleterevision' ],
	label: ronda.msg( 'admin-ocultar-rotulo' ),
	title: ronda.msg( 'admin-ocultar-dica' ),
	order: 47,
	isAvailable: function ( ctx ) {
		return ctx.type === 'diff' && !!ctx.newId && ronda.can( 'deleterevision' );
	},
	open: openRevdel
} );

/* ---------------- Estatutos ---------------- */

var changeable = null;

/** Grupos que a conta pode atribuir e remover (uma consulta por página) */
function changeableGroups() {
	var mine = mw.config.get( 'wgUserGroups' ) || [];

	// Só quem pode alterar algum estatuto (administradores, burocratas, quem tem userrights) consulta
	if ( !ronda.can( 'userrights' ) && !mine.some( function ( g ) {
		return [ 'sysop', 'bureaucrat', 'steward' ].indexOf( g ) !== -1;
	} ) ) {
		return $.Deferred().resolve( { add: [], remove: [], all: [] } ).promise();
	}
	if ( !changeable ) {
		changeable = ronda.api.get( { action: 'query', meta: 'userinfo', uiprop: 'changeablegroups' } ).then( function ( d ) {
			var cg = ( ( d.query || {} ).userinfo || {} ).changeablegroups || {},
				add = ( cg.add || [] ).slice().sort(),
				remove = ( cg.remove || [] ).slice().sort();

			return { add: add, remove: remove, all: add.concat( remove.filter( function ( g ) {
				return add.indexOf( g ) === -1;
			} ) ).sort() };
		}, function () {
			return $.Deferred().resolve( { add: [], remove: [], all: [] } ).promise();
		} );
	}
	return changeable;
}

/**
 * O que mudar (puro): marcados que a pessoa ainda não tem entram; desmarcados que ela tem saem.
 * @return {Object} { add: [], remove: [] }
 */
function rightsChange( current, checked, cg ) {
	return {
		add: checked.filter( function ( g ) {
			return current.indexOf( g ) === -1 && cg.add.indexOf( g ) !== -1;
		} ),
		remove: cg.all.filter( function ( g ) {
			return current.indexOf( g ) !== -1 && checked.indexOf( g ) === -1 && cg.remove.indexOf( g ) !== -1;
		} )
	};
}

/** Mensagens de boas-vindas aos estatutos recebidos (ronda.catalog.groupMessages), ou '' */
function welcomeText( added ) {
	var map = ronda.catalog.groupMessages || {};

	return added.filter( function ( g ) {
		return !!map[ g ];
	} ).map( function ( g ) {
		return map[ g ];
	} ).join( '\n\n' );
}

function groupLabel( g ) {
	var key = 'group-' + g + '-member';

	return mw.message( key ).exists() ? mw.message( key ).text() : g;
}

function userGroups( user ) {
	return ronda.api.get( { action: 'query', list: 'users', ususers: user, usprop: 'groups' } ).then( function ( d ) {
		var u = ( ( d.query || {} ).users || [] )[ 0 ];

		if ( !u || u.missing || u.invalid ) {
			return $.Deferred().reject( 'nosuchuser' ).promise();
		}
		return u.groups || [];
	} );
}

function openRights( ctx ) {
	var user = ctx.targetUser;

	$.when( changeableGroups(), userGroups( user ) ).then( function ( cg, groups ) {
		return ronda.loadMessages( cg.all.map( function ( g ) {
			return 'group-' + g + '-member';
		} ) ).then( function () {
			return [ cg, groups ];
		}, function () {
			return [ cg, groups ];
		} );
	} ).then( function ( r ) {
		var cg = r[ 0 ],
			current = cg.all.filter( function ( g ) {
				return r[ 1 ].indexOf( g ) !== -1;
			} ),
			boxes = {},
			$reason = ronda.ui.text( '', ronda.msg( 'admin-estatutos-motivo-dica' ) ),
			cbWelcome = ronda.ui.checkbox( ronda.msg( 'admin-estatutos-mensagem' ), user !== ronda.me ),
			$list = $( '<fieldset class="ui-widget-content ui-corner-all ronda-estatutos"></fieldset>' )
				.append( $( '<legend></legend>' ).text( ronda.msg( 'admin-estatutos-grupos' ) ) ),
			$dlg;

		if ( !cg.all.length ) {
			mw.notify( ronda.msg( 'admin-estatutos-nenhum' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}

		cg.all.forEach( function ( g ) {
			var has = current.indexOf( g ) !== -1,
				locked = has ? cg.remove.indexOf( g ) === -1 : cg.add.indexOf( g ) === -1,
				cb = ronda.ui.checkbox( groupLabel( g ) + ( has ? ' ' + ronda.msg( 'admin-estatutos-atual' ) : '' ), has );

			cb.$input.prop( 'disabled', locked );
			if ( locked ) {
				cb.$element.addClass( 'ronda-estatuto-travado' ).attr( 'title', ronda.msg( has ? 'admin-estatutos-nao-remove' : 'admin-estatutos-nao-atribui' ) );
			}
			boxes[ g ] = cb;
			$list.append( cb.$element );
		} );

		function submit() {
			var checked = cg.all.filter( function ( g ) {
					return boxes[ g ].isChecked();
				} ),
				change = rightsChange( current, checked, cg ),
				reason = $reason.val().trim();

			if ( !change.add.length && !change.remove.length ) {
				mw.notify( ronda.msg( 'admin-estatutos-sem-mudanca' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
				return;
			}
			if ( !ronda.ui.require( $reason, !!reason ) ) {
				return;
			}
			ronda.ui.setBusy( $dlg, true );
			// Os estatutos mudaram desde que o diálogo abriu? Então não grava nada
			userGroups( user ).then( function ( now ) {
				var nowMine = cg.all.filter( function ( g ) {
					return now.indexOf( g ) !== -1;
				} );

				if ( nowMine.slice().sort().join( '|' ) !== current.slice().sort().join( '|' ) ) {
					return $.Deferred().reject( 'ronda-estatutos-mudaram' ).promise();
				}
				return ronda.api.postWithToken( 'userrights', ronda.params( $.extend( {
					action: 'userrights',
					user: user,
					reason: reason
				}, change.add.length ? { add: change.add.join( '|' ) } : {}, change.remove.length ? { remove: change.remove.join( '|' ) } : {} ) ) );
			} ).then( function ( d ) {
				var ur = d && d.userrights,
					added = ur ? ( ur.added || [] ).map( function ( a ) {
						return typeof a === 'string' ? a : a.group;
					} ) : change.add,
					text = welcomeText( added );

				mw.notify( ronda.msg( 'admin-estatutos-feito', user ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
				if ( !text || !cbWelcome.isChecked() ) {
					return;
				}
				// Falha só na mensagem não desfaz os estatutos: vira aviso
				return ronda.post( {
					action: 'edit',
					title: mw.config.get( 'wgFormattedNamespaces' )[ 3 ] + ':' + user,
					appendtext: '\n' + text,
					summary: ronda.msg( 'admin-estatutos-resumo-mensagem' ),
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'warn' )
				} ).then( null, function () {
					mw.notify( ronda.msg( 'admin-estatutos-mensagem-falhou' ), { type: 'warn', autoHide: false, title: ronda.msg( 'core-nome' ) } );
					return $.Deferred().resolve().promise();
				} );
			} ).then( function () {
				ronda.ui.close( $dlg );
			}, function ( code, data ) {
				ronda.ui.setBusy( $dlg, false );
				if ( code === 'ronda-estatutos-mudaram' ) {
					mw.notify( ronda.msg( 'admin-estatutos-mudaram', user ), { type: 'error', title: ronda.msg( 'core-nome' ) } );
				} else {
					ronda.fail( code, data );
				}
			} );
		}

		$dlg = ronda.ui.dialog( {
			title: ronda.msg( 'admin-estatutos-titulo', user ),
			width: 520,
			content: $( '<div></div>' ).append( $list, ronda.ui.row( ronda.msg( 'admin-estatutos-motivo' ), $reason ),
				welcomeText( cg.add ) ? cbWelcome.$element : $(),
				$( '<p class="ronda-estatutos-log"></p>' ).append( $( '<a target="_blank"></a>' )
					.attr( 'href', mw.util.getUrl( 'Special:UserRights/' + user ) ).text( ronda.msg( 'admin-estatutos-especial' ) ) ) ),
			buttons: [ { text: ronda.msg( 'admin-estatutos-botao' ), 'class': 'ui-priority-primary ui-button-blue', click: submit },
				{ text: ronda.msg( 'core-cancelar' ), click: function () {
					ronda.ui.close( $dlg );
				} } ]
		} );
	}, ronda.fail );
}

ronda.rights = { changeable: changeableGroups, change: rightsChange, welcome: welcomeText, open: openRights, revdelParams: revdelParams };

}( window.ronda ) );

console.log( '[Ronda] carregado', window.ronda );
} );
