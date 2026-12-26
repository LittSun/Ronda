# Ronda — referência técnica

Como o Ronda funciona por dentro: princípios, módulos, mensagens, configuração e a API interna para quem quer criar ou alterar módulos. Para gerar, testar e publicar, veja [desenvolvimento.md](desenvolvimento.md).

## Princípios

- **Interface nativa.** Só o módulo `jquery.ui` do MediaWiki, que é o **jQuery UI 1.9.2** (`dialog`, `button`, `buttonset`, `autocomplete`, `progressbar`, `tooltip`), controles nativos do HTML (`<select>`, caixas de seleção) e classes nativas (`ui-widget`, `ui-state-highlight`, `ui-state-error`, `wikitable`). APIs do jQuery UI 1.10+ (`controlgroup`, `checkboxradio`, `selectmenu`, opção `classes`) não existem no MediaWiki e não devem ser usadas.
- **Visual nativo.** Os diálogos usam o tema do jQuery UI do próprio skin; os botões principais usam as classes nativas do Vector (`ui-button-blue`, `ui-button-red`). A barra de botões da página tem um estilo leve, com as variáveis de cor do MediaWiki. No **modo escuro** nativo, a barra, os diálogos, campos, menus e dicas passam a usar as variáveis do Codex (o tema do jQuery UI só tem cores claras).
- **Sem reinventar a roda.** Motivos e durações vêm das mesmas mensagens que os formulários especiais usam (`MediaWiki:Ipbreason-dropdown`, `Ipboptions`, `Deletereason-dropdown`, `Protect-dropdown`, `Protect-expiry-options`). Os níveis de proteção vêm do `siteinfo` do próprio wiki.
- **Edição segura.** As alterações de texto usam `mw.Api#edit`, que recalcula o conteúdo sobre a versão atual e detecta conflitos de edição. Todo pedido à API leva `assert: 'user'`: se a sessão expirar, a API recusa o pedido (`assertuserfailed`) em vez de gravar a ação deslogada, e o Ronda mostra um aviso para entrar de novo.
- **Catálogos separados da lógica.** Avisos, marcações, regras e motivos ficam em `src/Ronda-catalogo.js`; as opções pessoais, nas preferências. O catálogo de motivos de eliminação prevalece sobre o menu nativo.
- **Rastreável.** Toda edição ou ação leva a [etiqueta](https://pt.wikipedia.org/wiki/Especial:Etiquetas) `Ronda`, que as preferências não alteram. Até a 0.17.2, o resumo terminava com `(via [[Wikipédia:Scripts/Ronda|script]] #Ronda)`; desde a 0.17.3, sem sufixo.


## Módulos

A regra geral segue o FastButtons: o que marca o texto da página aparece na leitura, na edição e em diffs (nunca na página principal); o que age sobre a página como um todo aparece em qualquer ação dela, inclusive no histórico; o que age sobre um usuário aparece em Especial:Contribuições e em qualquer ação da página ou da discussão dele. As regras ficam em `ronda.isTaggable`, `ronda.isPageContext` e `ronda.isUserContext` (`src/Ronda-core.js`).

| Módulo | Botão | Onde aparece | Direito exigido |
|---|---|---|---|
| Reverter | Reverter | Diff | `edit` (`rollback` para a reversão rápida) |
| Avisar | Avisar | **Sempre** em diff, reversão e versão antiga (pergunta o usuário se não for identificado); contribuições e página/discussão de usuário (qualquer ação, inclusive histórico) | `edit` |
| Usuário | Usuário | Contribuições e página/discussão de usuário (qualquer ação, inclusive histórico) | — |
| Listar | Listar | Todas as páginas | — (`patrol` para páginas novas e edições a revisar) |
| Manutenção | Manutenção | Artigos (por padrão, domínio 0), na leitura, na edição e em diffs | `edit` |
| Esboço | Esboço | Artigos, também no formulário de edição | `edit` |
| #R | #R | Domínios pares, exceto Ficheiro, MediaWiki e Módulo (inclusive páginas inexistentes) | `edit` |
| Fusão | Fusão | Artigos e predefinições | `edit` |
| Mover | Mover | Páginas existentes, em qualquer ação (inclusive histórico; página raiz de usuário só com `move-rootuserpages`) | `move` (`delete` para eliminar o destino, `suppressredirect` para não criar redirecionamentos) |
| Eliminação rápida | ER | Páginas existentes com alguma regra aplicável ao domínio, também no formulário de edição | `edit` |
| Eliminação semirrápida | ESR | Artigos e ficheiros (não redirecionamentos), também no formulário de edição | `edit` |
| Eliminação por consenso | Consenso | Páginas existentes, exceto MediaWiki e Módulo | `edit` (`move` para arquivar discussões anteriores) |
| Busca | Busca | Artigos | — |
| PetScan | PetScan | Categorias | — |
| Informações | Informações | Todas as páginas (inclusive inexistentes), em qualquer ação, inclusive histórico | — (`deletedhistory` para contar edições eliminadas) |
| Pedido | Pedido | Todas as páginas | `edit` |
| Não assinou | Não assinou | Formulário de edição de discussões e do domínio Wikipédia | `edit` |
| Eliminação | Eliminar | Páginas existentes em qualquer ação; discussões de usuário só se forem subpáginas ou o usuário não existir (`ronda.keptUserTalk`; o mesmo vale para propor eliminação e para o Lote) | `delete` |
| Restaurar | Restaurar | Páginas eliminadas (inexistentes com edições eliminadas) | `undelete` |
| Lote | Lote | Páginas (leitura e histórico), categorias, contribuições, página/discussão de usuário | `delete`, `undelete` ou `protect` (as ações aparecem conforme o direito) |
| Reversão rápida | links `[reverter \| +comentário \| reverter todas]` e `[restaurar]` | Diff, versão antiga, histórico, contribuições, mudanças recentes, páginas vigiadas | `edit` (`rollback` para a reversão rápida da API, só no modo vandalismo) |
| Desligar | Desligar | Páginas, exceto categorias, em qualquer ação | `delete` (configurável) |
| Bloqueio | Bloquear | Diff, reversão, página/discussão de usuário, contribuições | `block` (reversores com limites: só não confirmados, até 24 h, por vandalismo) |
| Proteção | Proteger | Páginas (inclusive inexistentes, para proteção contra criação), em qualquer ação | `protect` |

**Modo móvel (Minerva)**: a barra vai para o topo do conteúdo, com botões maiores; os diálogos ocupam a largura da tela; sem o menu de ações, tocar no nome "Ronda" recolhe/expande a barra e o link "Preferências" fica na própria barra. Reverter e Avisar funcionam no diff do celular (Especial:MobileDiff). Para carregar no celular, veja [Como script de usuário](desenvolvimento.md#como-script-de-usuário).

**Modo escuro**: com o tema escuro da Wikipédia (ou o automático, com o sistema escuro), o Ronda usa as cores do tema. Os botões azul e vermelho mantêm o estilo nativo.

**Formulário de edição** (como no FastButtons): Manutenção, Esboço, #R, ER e ESR aplicam a alteração na caixa de texto e acrescentam o resumo, sem salvar. Os avisos ao criador e os registros posteriores são enviados quando você clica em "Publicar alterações".

### Reverter
Substitui o "Reverter" e o "+comentário" do Reversão e Avisos.
- Volta à versão da esquerda do diff com `undo`/`undoafter`, a partir da versão atual. O Reversão e Avisos gravava o texto antigo por cima, o que apagava sem aviso edições de outras pessoas feitas depois.
- Antes de reverter, lista quem editou depois da versão da esquerda. Se houver outras pessoas além do usuário revertido, mostra os nomes e só prossegue com a confirmação "Reverter mesmo assim".
- Com o direito `rollback`, oferece a reversão rápida quando ela tem exatamente o mesmo efeito (todas as edições posteriores são do usuário revertido e a versão restaurada é de outra pessoa).
- Comentário opcional acrescentado ao resumo. As edições desfeitas são sempre marcadas como patrulhadas (`ronda.patrolRevisions`, com `action=patrol` por `revid`), para quem pode patrulhar; o mesmo vale para os links rápidos, Reverter várias e restaurar.
- Os avisos escolhidos no mesmo diálogo só são enviados se a reversão der certo.

### Avisar (múltipla escolha)
Substitui os avisos do Reversão e Avisos e o menu "Aviso" do FastButtons, com um catálogo único (`ronda.catalog.warnings`, 60 avisos em 7 grupos).
- Vários avisos de uma vez, numa única edição da discussão do usuário. Campos extras (regra da ER, URL copiada etc.) aparecem ao marcar o aviso.
- **Nível sugerido** para os avisos em série. O Ronda olha a discussão do usuário dos últimos 30 dias (configurável):
  - a marca que as predefinições padronizadas deixam no fim do texto (`<!-- Substituído da Predefinição:Aviso-vandalismo2 -->`), com a data da assinatura que vem logo depois;
  - as marcas ocultas que as versões anteriores do Ronda deixavam (`<!-- ronda-aviso:vandalismo:2:2026-11-09 -->`);
  - resumos de edição do Reversão e Avisos ("Aviso sobre…", "Segundo aviso sobre…", "Bem vindo + Aviso sobre…") e, quando possível, do FastButtons.
  
  A ficha mostra o último nível recebido (ex.: "Vandalismo · 2") e o menu já vem no nível seguinte. Depois do terceiro aviso, o Ronda sugere o bloqueio: abre o módulo Bloquear para quem pode bloquear ou leva aos pedidos de notificação de vandalismo.
- Os resumos seguem o padrão do Reversão e Avisos ("Segundo aviso sobre vandalismo"), para que o histórico continue legível pelas duas ferramentas durante a transição.
- Boas-vindas opcionais junto do aviso (o "bv+1" do Reversão e Avisos), no topo da discussão; a opção vem marcada quando a discussão ainda não existe. Ao terminar, na própria discussão do usuário, o botão é "Recarregar a página".
- Avisos só para IPs ou só para contas aparecem conforme o caso.
- **Favoritos**: a estrela ao lado de cada aviso o põe no grupo **Favoritos**, no topo da lista, no Avisar e no Reverter. A lista fica salva na conta (opção `userjs-ronda-favoritos`, separada das preferências) e vale em qualquer navegador.
- **Nome impróprio**: aviso, com observação opcional (parâmetro 1 da predefinição, como no FastButtons), e, opcionalmente, pedido em WP:Pedidos/Revisão de nomes de usuário (marcado por padrão no caso ofensivo/difamatório).
- **Situação do usuário** (`loadStanding`, uma consulta junto da discussão): para contas, `list=users` com `editcount|blockinfo`; para IPs, `list=blocks` com `bkip` (inclui bloqueios de intervalo). Se falhar, o diálogo abre sem ela.
  - **Bloqueado**: o topo do diálogo mostra o bloqueio ativo (`ronda.warnings.blockOf`: o total antes do parcial e, entre eles, o que termina por último), com o prazo, quem bloqueou, o motivo sem a marcação de ligações e, para IPs, o intervalo. Ao enviar, a confirmação mostra o prazo (`blockText`) e pede **Enviar mesmo assim**; ela não depende de `warnings.confirm` e não aparece quando só há avisos com `blocked: true` (notificações de bloqueio e Vandalismo repetido).
  - **Conta experiente**: com mais de `warnings.experienced` edições (padrão 5000; 0 desliga), uma nota diz que um aviso padronizado provavelmente não surtirá efeito (`ronda.warnings.experienced`).

### Manutenção (múltipla escolha)
- Lista todas as marcações do catálogo, agrupadas por tema (fontes e referências, formatação e estilo, categorias, conteúdo, perspectiva global, estado da página), um quadro por grupo. As que já estão na página aparecem marcadas no topo, e desmarcar remove.
- O filtro procura pelo nome da marcação ou da predefinição e esconde os grupos sem resultado.
- Detecta marcações soltas e dentro de `{{Múltiplos problemas}}`, reconhecendo os redirecionamentos de cada predefinição.
- Agrupa ou desagrupa em `{{Múltiplos problemas}}`.
- Os campos de parâmetro aparecem no próprio diálogo.
- Só a introdução é reorganizada; marcações dentro de seções não são alteradas. `{{Sem sinopse}}` fica antes das categorias.
- Ações posteriores:
  - aviso ao criador ("Sem fontes", "Sem categoria"), com os mesmos critérios do FastButtons;
  - registro em WP:Páginas precisando de manutenção, para "Em manutenção".

### Mover
Portado do "Mover" do FastButtons: domínio e novo título, motivo (do `MediaWiki:Movepage-reason-dropdown`, se existir), mover a discussão e criar redirecionamento.
- O destino é verificado ao sair do campo de título ou trocar o domínio, e de novo ao clicar em Mover. O diálogo mostra se ele está livre, se é um redirecionamento (e para onde) e se a discussão do destino existe.
- Destino existente: quem pode eliminar elimina-o antes, com R2 (`move.deleteReason`), e também a discussão do destino, se a discussão for movida junto. Há um alerta se o destino não for um redirecionamento simples para a página. Quem não pode eliminar é avisado e a moção não é feita.
- **Suprimir redirecionamento da página de discussão** (com `suppressredirect`): sem o redirecionamento da página, a discussão também fica sem, numa operação só, e esta opção some. Com o redirecionamento da página marcado, ela aparece para suprimir só o da discussão; aí a página e a discussão são movidas em duas operações.
- Se a discussão do destino existir e não for eliminada, só a página principal é movida.
- Numa página de usuário raiz, a discussão do usuário nunca é movida junto, e as opções sobre a discussão não aparecem.
- **Ajustar ligações… (Religar)**: depois de uma moção bem-sucedida (exceto de ficheiros e categorias), o botão abre a lista das páginas que ligam ao título antigo (`list=backlinks`, com os redirecionamentos), com os mesmos filtros do Lote, e troca as ligações pelo título novo, uma edição por página.
  - Vêm marcados: os redirecionamentos para o título antigo, que viraram redirecionamentos duplos, e as predefinições, porque as navboxes só põem em negrito a ligação direta. Se a moção não deixou redirecionamento, todas as páginas vêm marcadas. As discussões começam filtradas, para não mexer em comentários alheios.
  - [[Antigo]] vira [[Novo|Antigo]] (opção "Manter o texto exibido", padrão) ou [[Novo]]; [[Antigo|texto]] vira [[Novo|texto]]; a âncora e o ":" inicial são mantidos; num redirecionamento, sempre [[Novo]].
  - Segue os limites das ações em lote (`batch`): no máximo 50 páginas por vez e confirmação a partir de 15; acima do máximo, o Ronda pergunta se processa as primeiras (na ordem da lista) ou volta para ajustar a seleção, e lista as restantes no fim (`ronda.batchRest`). Páginas que só recebem a ligação por predefinição vêm bloqueadas, como no Desligar, com a predefinição a corrigir.
  - Desligue o botão com `move.relink: false`.

### Eliminação por consenso (inclusive conjunta)
Faz o que o FastButtons já fazia, com as páginas opcionais de uma proposta conjunta.

1. Arquiva a discussão anterior da página, se houver (move para `/1`, `/2`…).
2. Cria `Wikipédia:Páginas para eliminar/<página>` a partir de `Predefinição:Página para eliminar`, com a justificativa. Esta é a **discussão mestra**.
3. Para cada **página adicional** incluída na proposta:
   - arquiva a discussão anterior dela, se houver;
   - cria `Wikipédia:Páginas para eliminar/<página adicional>` como **redirecionamento** para a discussão mestra.
4. Marca todas as páginas com `{{subst:apagar}}`. Como a marca `{{Apagar4}}` aponta para a discussão de cada página, o redirecionamento leva todas à mestra.
5. Avisa o criador de cada página com `{{subst:Aviso-PE|<página>}}`, com os critérios do FastButtons (não avisa a si mesmo, nem IP que criou há mais de 24 h, nem páginas criadas por moção).

Formato da discussão mestra numa proposta conjunta (o título da página continua sendo o da página mestra; o "+ N semelhantes" vai só no cabeçalho de seção):

```
=== [[:Página mestra]] + 2 semelhantes ===
<div class="mw-notalk">
{{PE-ferramentas2|Página mestra}}
{{PE-ferramentas2|Página 2}}
{{PE-ferramentas2|Página 3}}
Justificativa…
```

Detalhes:
- Com uma só página adicional, o cabeçalho fica "+ 1 semelhante".
- As páginas adicionais são validadas ao serem incluídas: precisam existir, estar num domínio permitido e não ter outra marcação de eliminação (ER, ESR ou Apagar). O campo de título sugere páginas enquanto se digita.
- As etapas rodam em sequência, com barra de progresso e registro. Se a discussão mestra não puder ser criada, nada mais é feito. Falhas nas demais etapas ficam no registro, sem interromper o processo.

### Eliminação rápida (ER)

- Só aparecem as regras do domínio da página: artigos veem A2–A6, G3, G4 e G6; categorias, C1; discussões, D1 e D2; predefinições, P1 e P2; ficheiros, F1; usuário, U1 e U2. Num redirecionamento só aparecem R1 e R2, com aviso se houver afluentes. G1, G2, G5 e G7 valem em qualquer domínio.
- Gera `{{ER|<regra>|3=<observação>|2=~~~~}}` no topo, dentro de `<noinclude>` em predefinições, userboxes e páginas transcluídas.
- **Várias regras**: "+ Outra regra" acrescenta uma linha de regra (até `ronda.speedy.MAX`, 10; uma regra já escolhida fica desabilitada nas outras linhas; o × tira a linha). Com duas ou mais, gera `{{ER-múltipla|<regra>|<regra>|proponente=~~~~|obs=<observação>}}` (`ronda.proposal.buildMultiple`), com assinatura e observação sempre nomeadas, e o resumo "pelas regras [[WP:G6|G6]] e [[WP:A4|A4]]" (`ronda.proposal.speedySummary`). O aviso ao criador segue a regra mais exigente (`ronda.speedy.warnMode`), e o `Aviso-ER` recebe as regras como o FastButtons: a 1ª no parâmetro 2, a observação no 3 e as demais do 4 ao 12 (`{{Aviso-ER|página|2=G6|4=A4|3=obs}}`, `ronda.speedy.warnParams`).
- Leitura: `ronda.speedy.parse( texto )` lê a primeira `{{ER}}` ou `{{ER-múltipla}}` e devolve `{ multiple, rules, invalid, obs, proposer }`; as regras vêm como código canônico (`ronda.speedy.code`, com os atalhos de `ronda.catalog.speedyAliases`, como a `{{Er/código}}`), sem repetição; valores que não são regra (ex.: uma assinatura posta como parâmetro posicional) ficam em `invalid`. Usada pela fila ER, pelo Eliminar e pelo Recusar ER/Impugnar. Como `ronda.templateParams` e `ronda.hasEliminationTag`, procura só no que é transcluído: `ronda.liveWikitext( texto )` troca por espaços (mesmo tamanho) comentários, `<nowiki>`, `<pre>`, `<syntaxhighlight>`/`<source>`, `<math>`, `<chem>`, `<score>` e `<includeonly>`.
- Aviso ao criador: `Aviso-ER` (com a regra e a observação), `Aviso-não remova` ou nenhum. Nas regras técnicas (C1, D1, D2, P1, R1, R2 e G1) não há aviso, como no FastButtons.
- O criador não é avisado se for você, se a página veio de uma moção ou se for um IP que criou a página há mais de 24 horas.
- **Artigo antigo ou com interwikis**: ao abrir o formulário, uma consulta à parte (`prop=revisions|langlinks`, primeira edição) busca a data de criação e os interwikis. Se o artigo tiver pelo menos `speedy.oldDays` dias ou `speedy.oldInterwikis` interwikis (padrão: 365 e 3; 0 desliga o critério), aparece no topo um alerta com a data, a idade, o número de interwikis e o link para o histórico. Não vale para redirecionamentos nem fora do domínio principal. A função pura é `ronda.proposal.oldPageCheck`.

### Eliminação semirrápida (ESR)

- Artigos: assunto com justificativa-padrão (o texto do FastButtons, que pode ser editado antes de enviar). Banda e Pessoas usam `ESR-banda` e `ESR-bio`; os demais, `ESR|assunto=…`. A opção "Má tradução" usa `ESR-matrad` com o código da língua.
- Ficheiros: `ESR-arquivo` com a justificativa.
- A marca entra depois das notas de topo (desambiguação etc.). Aviso opcional com `Aviso-ESR`.

Nos dois módulos, a página não pode ter outra marcação de eliminação, as etapas rodam com registro e a página é marcada como patrulhada se houver o link de patrulha.

### Impugnar ER/ESR
Módulo `impugnar` (em `Ronda-paginas.js`). Numa ER, não aparece para quem pode eliminar: o `recusar-er` faz o mesmo e mais, avisa quem marcou e quem endossou, pode abrir o tópico na discussão (`paginas-rec-titulo-discussao`) e, se quem marcou for o próprio usuário, abre o diálogo de retirar do Impugnar. Aparece na página atual (visualização ou diff) quando `wgCategories` tem `!Páginas para eliminação rápida` (ER) ou uma subcategoria de `!Páginas para eliminação semirrápida` (ESR, datadas); o rótulo é `Impugnar ER` ou `Impugnar ESR`. `ronda.impugn.templates( texto, 'er'|'esr' )` acha as predefinições (ER e ER-múltipla; ESR, ESR2, ESR-*) com chaves equilibradas e os parâmetros de primeiro nível; `ronda.impugn.remove` tira só elas (e `<noinclude>` que ficarem vazios). Quem marcou: a revisão mais antiga, entre as 50 últimas, que já tem a marcação. Ligações de ajuda e o lembrete de consenso (WP:ESR-IMP) só na ESR; na ER, as regras de eliminação rápida. Escritas: a edição (resumo `Impugnação de ESR: <justificativa>`), depois, se marcados (os dois vêm desmarcados), o aviso a quem propôs (`ronda.notifyUser`) e o tópico na discussão; falhas nestes dois não desfazem a impugnação. Quem marcou vê "Retirar" (resumo `Proposta de ESR retirada por quem a fez`). No formulário de edição, a detecção e a remoção usam o texto da caixa (`#wpTextbox1`); o aviso e o tópico vão para `ronda.pending` (tipo `impugnar`) e rodam depois de publicar. Endossantes: `ronda.impugn.endorsers` (quem mudou o texto da predefinição depois da marcação).

### Eliminação
- Motivos de `MediaWiki:Deletereason-dropdown`, expandidos para o domínio da página, porque o menu da pt.wiki varia por domínio. Em ficheiros, os de `MediaWiki:Filedelete-reason-dropdown` vêm primeiro. Ficam em cache por uma semana e há um botão para atualizar a lista.
- O catálogo `ronda.catalog.deletionReasons` prevalece: uma regra de ER do catálogo substitui a do menu com o mesmo código, ou entra se faltar (como a D2 em discussões); opções sem código marcadas com `add: true` entram sempre (ex.: "Discussão de página de redirecionamento").
- Motivo sugerido no topo do menu:
  - a regra da marcação `{{ER|…}}`; com `{{ER-múltipla}}`, todas as regras no campo de detalhes (`[[WP:ER|G6]], [[WP:ER|A4]]`), sem opção do menu, com um aviso de que basta uma valer;
  - D1 para discussões sem página principal;
  - D2 para discussões de páginas existentes.
- Alertas de ESR/PE em andamento e contagem de afluentes, transclusões e usos de ficheiro.
- Pode eliminar também a discussão e os redirecionamentos **para** a página (da tabela de redirecionamentos; um afluente que é redirecionamento para outra página não entra), e abrir o Desligar em seguida.

### Desligar
- Domínios: os de `unlink.namespaces` e, com `unlink.currentNamespace` (padrão), também o da própria página (ex.: ao desligar uma predefinição, as predefinições que ligam a ela).
- `[[Alvo|texto]]` → `texto`. Reconhece os nomes alternativos do domínio e trata a primeira letra como maiúscula ou minúscula.
- Ficheiros:
  - remove `[[Ficheiro:…]]`, mesmo com ligações na legenda;
  - remove as linhas de `<gallery>`;
  - comenta os parâmetros de infocaixa (`| imagem = X.jpg`).
- Edita as páginas uma a uma, com barra de progresso e registro do resultado de cada uma. Antes de abrir a lista, o Ronda lê o texto de cada página: as que só recebem a ligação por predefinição vêm desmarcadas e bloqueadas, com a predefinição de onde ela vem ("vem de Predefinição:X") e um aviso para corrigir a predefinição. Se nenhuma página tem a ligação no texto, o botão de remover fica desativado.
- Segue os limites das ações em lote (`batch`): no máximo 50 páginas por vez (acima disso, a parcial é uma escolha, como no Religar) e confirmação a partir de 15.

### Bloqueio
- Detecta bloqueios de intervalo que já cobrem o IP e os bloqueios do próprio alvo. **Multibloqueio**: se o alvo já está bloqueado, um menu "O que fazer" lista cada bloqueio (número, total/parcial, autor, prazo, motivo) e deixa escolher entre alterar um deles (`id`, com as opções preenchidas a partir dele), acrescentar outro bloqueio (`newblock`) ou remover um deles (`action=unblock` com `id`, motivo opcional; reversores só removem bloqueios feitos por eles).
- Opções adequadas a IP ou conta, todas como restrições ("Impedir…": marcar sempre bloqueia mais), bloqueio parcial (páginas/domínios) e ocultação de nome para quem tem `hideuser`.
- Notificação opcional. `{{Bloqueado}}`, `{{Bloqueado-disc}}` e `{{Bloqueado parcial}}` vão pelo módulo da comunidade `mw.libs.blockNotificationButton` (gadget `blockNotificationButton-api`); `{{bloqueado-CPV}}` e `{{proxy}}`, ou se o módulo não carregar, numa seção nova feita pelo Ronda.
- **Reversores** (quem tem `block` sem ser `sysop`): os mesmos limites do gadget validateBlockRollbackers e da política — só IPs e contas não confirmadas (conta com `autoconfirmed` ou `confirmed` é recusada antes de abrir o diálogo, que então oferece notificar vandalismo ou incidente pelo Pedido), durações de até 24 horas do `ipboptions` (sem indefinido nem duração livre), só os motivos de vandalismo do `ipbreason-dropdown` (ou o primeiro grupo, se nenhum mencionar vandalismo), sem texto livre, sem bloqueio parcial e sem `nocreate`. As regras ficam em `ronda.blockLimits`.

### Proteção
- Tabela por tipo de ação (editar, mover, criar, carregar), com nível e duração; permite manter a duração atual.
- Corrente entre edição e moção, ligada por padrão: mudar uma muda a outra; clicar separa (corrente aberta) e, ao religar, a moção passa a seguir a edição.
- Proteção em cascata validada contra os níveis permitidos pelo wiki.

### Painel do usuário
Substitui o botão "Usuário" do FastButtons. Em páginas e discussões de usuário e em Especial:Contribuições, o botão **Usuário** abre e fecha uma faixa dentro da barra (os dados são buscados no primeiro clique):
- **situação**: bloqueado (parcial ou total, até quando, por quem e o motivo; para IPs, inclusive bloqueio de intervalo), bloqueio global, travado globalmente ou inexistente;
- **dados**: registro (ou primeira edição), número de edições, grupos locais e globais no gênero do usuário, com a data em que cada grupo local foi atribuído (ligação para o registro de permissões);
- **histórico**: bloqueios anteriores (quantos e o último), edições revertidas entre as 100 mais recentes, páginas criadas e quantas não existem mais, contribuições eliminadas (com `deletedhistory`);
- **atividade**: última edição, edições em 24 h e 7 dias e os domínios mais editados;
- **avisos** em série recebidos na janela de `warnings.window` dias (nível 3 em destaque);
- **ligações**: contribuições, registros, bloqueios e conta global; contador de edições e páginas criadas (XTools); direito ao voto (contas, na pt.wiki); CheckUser (verificar, investigar, registro de verificações) para quem tem o direito;
- **IPs**: faixa /24 ou /64 (contribuições, bloqueios locais e globais), WHOIS, localização, proxy, Spur, contribuições globais e, com o direito `ipinfo`, as informações de IP da wiki (só ao clicar, porque o acesso fica registrado);
- **atalhos**: enviar aviso, bloquear/alterar bloqueio, **reverter todas no topo** (reversão rápida, com lista para conferir) e **eliminar as criadas** (abre o Lote já carregado).

As faixas (Usuário, Busca, PetScan, Informações, Listar) ficam dentro da barra, como o submenu do FastButtons: abrir uma fecha as outras, e clicar de novo no botão esconde a faixa.

### Reversão rápida (como no Twinkle)
Ao lado da edição atual, em diffs, no histórico, nas contribuições, nas mudanças recentes e nas páginas vigiadas:
- **reverter**: reverte direto (`revert.summary`);
- **+comentário**: pede um comentário (obrigatório) e desfaz o que está na tela: num diff, volta à versão da esquerda; nas listas, só a edição da linha (`ronda.quick.scopedPlan`; com edições de outras pessoas no intervalo do diff, ou feitas depois do que está na tela, pergunta antes). Com **Edição de boa-fé** marcado (o padrão; a escolha fica em `mw.storage`, chave `ronda-comentario-bf`), usa `revert.agfSummary`, com o comentário no `$4`; desmarcado, usa `revert.summary` com o comentário entre parênteses;
- **reverter todas** (em vermelho; antes "vandalismo"): reverte todas as edições seguidas do autor e abre o Avisar com "Vandalismo" marcado, a página preenchida e o nível sugerido. O resumo é neutro (`revert.allSummary`, com `$5` = número de edições e `{{PLURAL:$5|…|…}}`); o juízo fica no aviso. Com as revisões pré-carregadas (ao passar o mouse; no diff da versão atual, ao abrir), o rótulo mostra a contagem — **reverter todas (3)** — e a dica, o efeito em bytes. Em tela de toque, sem passar o mouse, o alcance aparece numa confirmação curta antes de gravar.

Numa edição sua, os links são `[desfazer | +comentário]`: desfazem na hora, num diff, o que o diff mostra (`undo` = versão nova, `undoafter` = a da esquerda) e, nas listas, só a edição da linha (`ronda.quick.scopedPlan`); com edições de outras pessoas no intervalo do diff, pergunta antes (`revert.selfSummary`; o comentário, obrigatório no **+comentário**, vai entre parênteses ou no `$4`), sem a confirmação de conta experiente, sem `revert.confirm` e sem abrir o Avisar. Depois, a notificação traz **Refazer** por 10 segundos, que desfaz o desfazimento (`revert.redoSummary`).

Só **reverter todas** pega todas as edições seguidas do autor, até a última versão de outra pessoa: pela reversão rápida da API para quem tem o direito `rollback`, pelo desfazimento comum para os demais. **reverter**, **+comentário** e **desfazer** desfazem o que está na tela (`ronda.quick.scopedPlan`): num diff, voltam à versão da esquerda; nas listas, só a edição da linha. Se a última edição não for do usuário (outra pessoa editou depois), não reverte. A confirmação antes de reverter é opcional (`revert.confirm`). As mudanças recentes e as páginas vigiadas recarregam a lista sozinhas; os links são acrescentados de novo a cada atualização.

**Restaurar esta versão**: `[restaurar]` na versão da esquerda do diff, na página de uma versão antiga e em cada linha do histórico. Pede um motivo opcional e grava o texto daquela versão (`revert.restoreSummary`), com detecção de conflito. Se houve edições depois de a página abrir, pergunta antes.

**O contexto num módulo:** `open( ctx )` recebe uma cópia de `ronda.ctx`. O diff da tela pode mudar com um diálogo aberto; o diálogo continua no alvo que mostrou.

**Resultado das edições:** `ronda.post` e `ronda.api.edit` rejeitam com `captcha` ou `ronda-edicao-recusada` se a API não gravou, e com `ronda-resultado-desconhecido` se a resposta se perdeu e não deu para conferir o histórico. Repetir a mesma edição confere antes de gravar.

### Confirmações e prévia no Avisar
- Antes de enviar, como no Twinkle, o Ronda pede confirmação se o mesmo aviso já foi deixado nas últimas 24 horas ou se a discussão foi editada há menos de um minuto (`warnings.confirm`).
- O botão **Prévia** mostra os avisos escolhidos já renderizados, como vão aparecer na discussão.
- Depois do terceiro aviso de uma série, além da sugestão de bloqueio, aparece **Notificar em WP:Pedidos/Notificações de vandalismo (pedido preenchido)**, marcado por padrão para quem não pode bloquear. O pedido usa o modelo `/Padrão` da página, com o usuário e a página do aviso.

### Restaurar e Lote
- **Restaurar**: numa página eliminada, mostra quantas edições existem e o último registro de eliminação e restaura a página (e, se quiser, a discussão).
- **Lote**: carrega páginas de uma origem — ligações da página atual, membros da categoria, páginas criadas pelo usuário (nas contribuições e na página/discussão de usuário), um prefixo ou uma lista digitada (até 50) — e elimina (com as discussões, se quiser), restaura ou protege as marcadas, uma a uma, com registro. Eliminar só oferece páginas existentes; restaurar, só as eliminadas; proteger usa criação para as inexistentes. Depois de carregar, a seção **Filtros** (como o filtro de listas do AWB) restringe a lista: domínios presentes, com a contagem; manter só os títulos que contêm um texto; tirar os que contêm outro; expressões regulares (opcional); e comparação com outra lista (tirar as que estão nela ou manter só as que também estão). Só as páginas que passam pelos filtros são executadas. Toda execução pede confirmação, com o número de páginas, e cada operação tem no máximo `batch.max` páginas (50); acima disso, o Ronda pergunta se processa as primeiras ou volta para ajustar a seleção, e lista as restantes no fim.
- Cada ação usa o menu de motivos oficial (eliminação, restauro, proteção). Na eliminação, o menu é expandido para cada domínio das páginas carregadas e os motivos são juntados (com os de ficheiros e as regras do catálogo, se for o caso).

### Configuração inicial
`ronda.setup.open()` abre a janela de configuração inicial (faixa de boas-vindas, meta-painel e paleta): tema, links rápidos e confirmações da reversão (com `edit`), vigilância, filas administrativas (`ronda.SETUP_QUEUES`: cada uma só com a permissão da fila) e simulação. Rótulos e escolhas vêm de `ronda.PREFS`; os valores iniciais, de `ronda.defaults` mais as preferências salvas. **Salvar** grava tudo pelo mesmo caminho das preferências (`userjs-ronda`) e marca as boas-vindas como vistas; **Usar os padrões** só marca as boas-vindas. A promessa resolve com as mudanças (ou `null`) e é rejeitada se a janela for fechada. Quem já usava o Ronda (viu novidades de uma versão anterior a `ronda.SETUP_SINCE`) ganha a opção `userjs-ronda-configuracao` = `pendente` quando as novidades chegam; enquanto ela existe, a faixa de novidades traz **Revisar a configuração** e o meta-painel destaca o item. Salvar ou **Usar os padrões** apagam a opção da conta (fechar a janela, não). Quem é novo passa pelas boas-vindas e nunca a recebe.

### Preferências
O link **Preferências do Ronda** no menu de ações abre um diálogo com as opções principais (vigilância, ícone, simulação, reversão, links rápidos, avisos, Desligar e Manutenção). Elas ficam salvas na sua conta (opção `userjs-ronda`) e valem em qualquer navegador. O `window.rondaConfig` do common.js, se existir, continua valendo por cima. O sufixo do resumo e a etiqueta (`summarySuffix`, `tag`) são fixos: não aparecem no diálogo e valores salvos por versões antigas são ignorados. Páginas criadas de propósito pelo Ronda (discussão de PE, redirecionamentos da proposta conjunta, #R numa página nova) são vigiadas por padrão, a menos que a opção escolhida seja "Deixar de vigiar".

**Vigilância com prazo** (`watchExpiry`): cada escrita informa o seu tipo de ação com `watchlistexpiry: ronda.watchExpiry( 'tipo' )`, que devolve o prazo escolhido ou `undefined` (sem prazo, ou `watchlist` em `nochange`/`unwatch`); `ronda.params` tira o parâmetro quando ele é `undefined`. Antes de uma escrita com prazo, o núcleo consulta `prop=info&inprop=watched`: se a página já é vigiada sem prazo, ou com prazo que termina depois, o prazo sai do pedido (`ronda.keepWatch`), porque a API trocaria a vigilância atual pela nova, mais curta.

**Barra personalizada** (`toolbar`): em *Preferências › Barra*, cada botão tem ▲ ▼ e um menu (na barra, no menu "Mais" ou escondido), numa lista para patrulha e edição e noutra para as ações administrativas, que continuam no grupo da direita. A lista mostra os módulos não ocultos que a conta pode usar: os que têm `rights` só aparecem com pelo menos um desses direitos. A chave de cada botão é `ronda.moduleKey( mod )` (o `id`, ou `mod.key` quando o id se repete: o Eliminar usa `eliminar`, porque o Propor eliminação também tem o id `eliminacao`). `ronda.toolbarSort( mods, order )` aplica a ordem; com a ordem padrão, o diálogo grava `order: []`, para que mudanças futuras na ordem padrão continuem valendo. Os guardados no "Mais" vão para o fim do grupo deles, escondidos, e o botão **Mais ▾** (antes deles, no grupo de patrulha) mostra ou esconde todos de uma vez. No modo de teste, os escondidos também aparecem.

**Páginas blindadas** (`ronda.LOCKED`, em `src/Ronda-core.js`): configuração da ferramenta, congelada e fora de `ronda.config`, então nem as preferências nem o `window.rondaConfig` a alteram. `LOCKED.pages` (hoje só "Wikipédia:Página principal") mais `wgMainPageTitle`; uma entrada terminada em `*` vale como prefixo. O `ronda.registerModule` envolve `isAvailable` e `open` dos módulos de `LOCKED.modules` ( `eliminar`, `eliminacao`, `rapida`, `semirrapida`, `consenso`, `mover`, `redirecionar`, `desligar`): o módulo some da barra e da paleta, e, aberto por outro módulo, avisa e não abre. Por último, o `ronda.api.postWithToken` recusa `action=delete` de uma página blindada e `action=move` de ou para uma (código `ronda-blindada`), inclusive na simulação; o Lote tira as blindadas antes de eliminar e avisa quais foram. Funções: `ronda.isLocked( title )`, `ronda.lockedFor( mod, ctx )`, `ronda.lockedPages()`.

### Avisar fora do contexto de usuário
Em diffs, reversões e versões antigas o Avisar sempre aparece. Se o diff não identifica o usuário (nome oculto, edição sua), o Ronda pergunta quem avisar antes de abrir o diálogo. O catálogo também tem as notificações de bloqueio do FastButtons (`bloqueado`, `bloqueado-disc`, `bloqueado-CPV`, `proxy`), que entram sob o título "Notificação de bloqueio", e o "Vandalismo repetido" vai para o topo da discussão.

### Listar
Portado do "Listar" do FastButtons. Mostra até 10 páginas de cada lista, uma por linha, com a diferença de tamanho (verde ou vermelha, em negrito a partir de 500 bytes), o autor e o resumo; em Edições a revisar, também as pontuações de dano e de boa-fé. A lista aberta fica destacada:
- **Páginas vigiadas**: edições recentes nas suas páginas vigiadas (sem robôs e sem as suas);
- **Mudanças recentes**: edições não autopatrulhadas no domínio principal;
- **Páginas novas**: páginas novas não patrulhadas (sem redirecionamentos), abrindo com o link de patrulha;
- **Edições a revisar**: uma consulta a `list=recentchanges` com `rcshow=!patrolled|oresreview` e `rcprop=oresscores` (extensão ORES da wiki, mesmo limite dos filtros de Mudanças recentes); as de provável má-fé (*goodfaith* < 50%) vêm primeiro e, em cada grupo, da mais danosa para a menos;
- **Grandes remoções**: até 500 mudanças recentes no domínio principal (sem robôs; com o direito `patrol`, só as não autopatrulhadas), filtradas no navegador (`ronda.lists.bigRemovals`): as que tiraram pelo menos `removals.bytes` bytes (padrão 2000), sem reversões (`mw-rollback`, `mw-undo`, `mw-manual-revert`) e sem as já desfeitas (`mw-reverted`). Cada linha mostra a porcentagem da página que saiu.
- **Filtro de abusos** (direito `abusefilter-log`): até 200 ocorrências de `list=abuselog` (com `aflfilter` quando `abuseLog.filters` tem números), das quais ficam só as que têm `revid`, ou seja, edições gravadas (`ronda.lists.savedAbuseHits`): as impedidas e as que só avisaram, sem salvar, ficam de fora. Uma linha por edição, com cada filtro ligado à ocorrência (Especial:Registro de abusos/N).
- **Páginas novas pequenas**: até 500 páginas novas no domínio principal, sem redirecionamentos (com o direito `patrol`, só as não patrulhadas). Das criadas com menos de `smallPages.bytes` bytes (padrão 1000), uma consulta `prop=info|pageprops&ppprop=disambiguation` (de 50 em 50 títulos, até juntar 10 ou chegar a 200) traz o estado atual, e ficam só as que **continuam** com menos de `smallPages.bytes` bytes: as ampliadas depois de criadas, as que viraram redirecionamento ou desambiguação e as eliminadas saem (`ronda.lists.smallNewPages( lista, bytes, atual )`). Quando o tamanho mudou, a linha mostra o de agora. Abrem com o link de patrulha.
- **Páginas novas de contas novas**: até 100 páginas novas no domínio principal, sem redirecionamentos (com o direito `patrol`, só as não patrulhadas), e uma consulta `list=users` (`registration|editcount`) para até 50 autores. Ficam as de contas registradas há até `newAccounts.days` dias e com até `newAccounts.edits` edições (padrão 30 e 100) e as de IPs; contas sem data de registro (muito antigas) ficam de fora (`ronda.lists.newAccountPages`). Cada linha mostra a idade da conta e as edições.
- **Páginas novas sem `<ref>`**: até 50 páginas novas no domínio principal, sem redirecionamentos (com o direito `patrol`, só as não patrulhadas), e uma consulta com o texto atual de todas (`prop=revisions`, `rvprop=content`). Ficam as que não têm nenhuma tag `<ref>` fora de comentários (`ronda.lists.hasRefTag` e `withoutRefs`), sem as eliminadas, as que viraram redirecionamento e as marcadas para eliminação.
- **Eliminação rápida**: páginas em Categoria:!Páginas para eliminação rápida.
- **Marcações removidas** (coluna ao lado da fila de ER, `def.side`): das mudanças recentes da categoria de ER (`rctype=categorize`, 30 dias), a última mudança de cada página; ficam as que existem e estão fora da categoria (`prop=categories&clcategories`), até 50. Para cada uma: quem tirou, quando, o resumo (`revids`), o autor da página (primeira revisão) e a conta (`list=users`), com sinais de autor, conta nova (`newAccounts`), IP/temporária e remoção por edição em outra página. Funções em `ronda.lists`: `categorizedPage`, `latestByPage`, `removerFlags`, `removedSpeedy`, `renderRemoved` (borda `ronda-er-removida-normal|aviso|perigo` por 0, 1 ou 2+ sinais). Uma fila com `side: { title, hint, load(), render( $out, lista ), empty }` mostra duas colunas (`.ronda-fila-colunas`), uma embaixo da outra em telas estreitas; cada coluna rola sozinha (`max-height` 60vh, 45vh em telas estreitas).

### #R, Esboço e Fusão
- **#R**: substitui o conteúdo por `#REDIRECIONAMENTO [[Destino]]` (em categorias, `{{Redirecionamento de categoria|Destino|2=motivo}}`, com motivo obrigatório). Funciona em páginas inexistentes, criando o redirecionamento.
- **Esboço**: `{{Esboço}}` ou `{{Esboço-<tema>}}`, com sugestões das predefinições existentes, antes das categorias. Recusa se já houver um esboço.
- **Fusão**: `{{subst:f-de|B}}` na página que permanece e `{{subst:f-com|A}}` na outra, em `<noinclude>` quando for predefinição, userbox ou página transcluída.

### Busca, PetScan e Informações
- **Busca**: o título (entre aspas, se tiver espaços) no Google, Google Notícias, Livros, Acadêmico, Brasil e Portugal e no Bing.
- **PetScan**: páginas da categoria que precisam de fontes, revisão ou wikificação, ou com menos de 1 000/500 bytes.
- **Informações**, em três linhas, como o painel Usuário: o estado da página por extenso (com/sem referências, categorias e afluentes, em verde ou vermelho, e se já foi proposta para eliminação); os dados (tamanho, qualidade pela estrela de destaque/bom ou pelas categorias da discussão, qualidade estimada automaticamente pelos critérios do quadro "Parâmetros de qualidade", com o detalhe em janela, última edição, vigilantes, edições eliminadas); e as ligações (registros, visualizações, "Mais informações"). Para páginas inexistentes, a data da eliminação.

### Pedido
Os dez pedidos do FastButtons (vandalismo, desproteção, edição, histórico, proteção, restauro, ocultação, nome impróprio, incidente e outro), com o modelo de `<página de pedidos>/Padrão`. O alvo vem preenchido com o usuário (em páginas de usuário e contribuições) ou com a página atual; pedidos sobre usuários podem ocultar o nome. Depois de enviar, abre a página de pedidos na seção criada.

### Não assinou
No formulário de edição de discussões e do domínio Wikipédia, insere `{{subst:Não assinou|usuário|data}}` no cursor e acrescenta o resumo.


## Mensagens de interface

Os textos da interface ficam em `src/Ronda-mensagens.js`, num objeto `chave: texto` agrupado pelo arquivo que os usa (prefixos `core-`, `patrulha-`, `paginas-`, `admin-`). O código nunca escreve um texto de interface direto: chama `ronda.msg( 'chave', parâmetros… )`. **Mensagens novas entram nesse arquivo.**

- `$1`, `$2`… são os parâmetros, na ordem passada a `ronda.msg`.
- `{{PLURAL:$1|singular|plural}}` escolhe a forma pelo número (singular para 0 e 1).
- Uma chave que não existe aparece como `⧼chave⧽`, com um aviso no console.
- Não ficam lá o conteúdo gravado na wiki (resumos, predefinições, textos de avisos e pedidos) nem os catálogos (`src/Ronda-catalogo.js`).
- Para mudar um texto só para você: `window.rondaConfig = { messages: { 'core-fechar': 'Fechar janela' } };`

## Configuração

Todos os valores são opcionais. As principais opções podem ser mudadas pelo diálogo **Preferências do Ronda** (salvas na conta). Também é possível defini-las no próprio `common.js`, antes de o gadget carregar; o `common.js` vale por cima das preferências:

```js
window.rondaConfig = {
	dryRun: false,                      // true = simulação: nenhuma escrita é enviada à wiki
	// summarySuffix e tag são fixos (não vêm das preferências):
	// tag: 'Ronda' (precisa existir em Especial:Etiquetas), summarySuffix: ''
	icon: 'UserScript Ronda Icon.svg',  // ícone do Commons ao lado do nome na barra; null = sem ícone
	toolbar: {                          // barra personalizada, com as chaves de ronda.moduleKey (o id, ou mod.key)
		order: [],                      // ordem escolhida; vazio = ordem padrão (mod.order). Os botões fora da lista vêm depois
		more: [],                       // guardados no menu "Mais", no fim do grupo deles
		hidden: []                      // escondidos
	},
	watchlist: 'preferences',           // vigilância das páginas editadas: 'preferences' (segue as preferências do MediaWiki), 'watch', 'nochange' ou 'unwatch'
	watchExpiry: {                      // prazo da vigilância por tipo de ação: '' (sem prazo), '1 week', '2 weeks', '1 month', '3 months', '6 months'
		revert: '',                     // reversões, links rápidos, reverter todas no topo, restaurar versão
		warn: '',                       // avisos e notificações em discussões de usuários
		tag: '',                        // Manutenção, Esboço, Fusão, Redirecionar
		deletion: '',                   // ER, ESR, consenso (a página e a discussão criada)
		request: '',                    // pedidos e registros em páginas do domínio Wikipédia
		move: ''                        // Mover, Restaurar e as edições do Desligar
	},
	unlink: {
		right: 'delete',                // direito exigido para ver o Desligar
		namespaces: '0',                // domínios onde as ligações são removidas, ex.: '0|14' ou [ 0, 14 ]
		currentNamespace: true          // incluir também o domínio da página desligada
	},
	maintenance: {
		namespaces: [ 0 ]               // domínios onde o módulo Manutenção aparece
	},
	consensus: {
		template: 'Predefinição:Página para eliminar',  // modelo da discussão
		prefix: 'Wikipédia:Páginas para eliminar/',
		tagCode: 'subst:apagar',                         // gera {{Apagar4}}
		warnTemplate: 'Aviso-PE',
		toolsTemplate: 'PE-ferramentas2',                // uma linha por página na proposta conjunta
		headerSuffix: ' + $1 semelhantes',               // acrescentado ao cabeçalho de seção
		headerSuffixSingular: ' + 1 semelhante'
	},
	blockNotification: {
		gadget: 'ext.gadget.blockNotificationButton-api',   // módulo das notificações de bloqueio
		page: 'MediaWiki:Gadget-blockNotificationButton-api.js'
	},
	deletion: {
		redirectReason: '[[WP:ER|ER]] R1: redirecionamento para página eliminada'
	},
	speedy: {
		oldDays: 365,                   // alerta na ER: artigo criado há pelo menos N dias (0 = não considerar)
		oldInterwikis: 3                // alerta na ER: artigo com pelo menos N interwikis (0 = não considerar)
	},
	move: {
		deleteReason: '[[WP:ER|ER]] R2: eliminado para permitir a moção de [[$1]]',  // $1 = página movida
		relink: true                    // botão "Ajustar ligações…" depois de mover
	},
	batch: {                            // Lote, Desligar e Religar
		max: 50,                        // máximo de páginas por operação
		confirmFrom: 15                 // confirmação a partir deste número (o Lote confirma sempre)
	},
	removals: {
		bytes: 2000                     // Filas › Grandes remoções: tiraram pelo menos N bytes
	},
	abuseLog: {
		filters: []                     // Filas › Filtro de abusos: números dos filtros mostrados ([] = todos)
	},
	smallPages: {
		bytes: 1000                     // Filas › Páginas novas pequenas: menos de N bytes
	},
	newAccounts: {
		days: 30,                       // Filas › Páginas novas de contas novas: conta criada há até N dias
		edits: 100                      // … e com até N edições
	},
	revert: {
		// $1 = autor da versão restaurada, $2 = usuário revertido, $3 = versão, $4 = motivo
		summary: 'Desfeita(s) uma ou mais edições de [[Special:Contribs/$2|$2]]',
		rollbackSummary: 'Revertida(s) uma ou mais edições de [[Special:Contribs/$2|$2]]', // quando usa a reversão rápida (rollback)
		agfSummary: 'Revertidas edições de boa-fé de [[Special:Contribs/$2|$2]]: $4',
		allSummary: 'Revertidas {{PLURAL:$5|1 edição|$5 edições}} de [[Special:Contribs/$2|$2]], de volta à versão $3 de [[Special:Contribs/$1|$1]]', // reverter todas; $5 = edições
		vandalSummary: 'Revertidas edições de [[Special:Contribs/$2|$2]] identificadas como vandalismo', // Reverter várias, tipo Vandalismo
		selfSummary: 'Desfeita(s) uma ou mais edições minhas', // links rápidos numa edição sua
		redoSummary: 'Refeita(s) a(s) edição(ões) desfeita(s) por engano', // "Refazer" na notificação
		restoreSummary: 'Restaurada a versão $3 de [[Special:Contribs/$1|$1]]',
		confirm: false,                 // confirmar antes de reverter pelos links rápidos
		vandalWarn: true,               // abrir o Avisar depois de reverter vandalismo
		links: { diff: true, history: true, contribs: true, recentchanges: true, watchlist: true }
	},
	warnings: {
		window: 30,                     // dias considerados para sugerir o nível do próximo aviso
		reportPage: 'Wikipédia:Pedidos/Revisão de nomes de usuário',
		vandalismPage: 'Wikipédia:Pedidos/Notificações de vandalismo',
		confirm: true,                  // confirmar aviso repetido (24 h) ou discussão editada há < 1 min
		experienced: 5000               // indicar conta experiente com mais de N edições (0 = não indicar)
	}
};
```

### Catálogo de marcações

Cada item de `ronda.catalog.maintenance` (em `src/Ronda-catalogo.js`) aceita:

| Campo | Descrição |
|---|---|
| `id` | Identificador interno |
| `label` / `title` | Texto da opção e dica |
| `template` | Nome real da predefinição depois de salva (usado para detectar; os redirecionamentos são resolvidos pela API) |
| `action` | Código inserido, podendo usar `subst:` |
| `extra` | Texto fixo antes de `}}` (ex.: `\|{{subst:DATA}}`) |
| `params` | `[ { name, label, required, external } ]`. `external` não vai para a predefinição |
| `groupable` | `false` impede o agrupamento em `{{Múltiplos problemas}}` |
| `placement` | `'fim'` insere antes das categorias |
| `warn` / `sameEditor` | Aviso `Aviso-<warn>` ao criador / só se ele for o único editor |
| `listing` | Abre seção em WP:Páginas precisando de manutenção |

### Catálogos de eliminação

- `ronda.catalog.speedy`: regras de ER. Campos: `rule`, `title`, `ns` (lista de domínios; sem ela, todos), `talk` (só discussões), `redirect` (só redirecionamentos), `warn` (aviso ao criador: `'required'`, o padrão, sempre envia e só deixa escolher o modelo; `'on'`/`'off'`, opcional, marcado ou desmarcado; `'none'`, sem aviso).
- `ronda.catalog.deletionReasons`: motivos de eliminação que prevalecem sobre o menu nativo (mesma base da ferramenta de eliminação em massa de en:User:Animum/massdelete.js). Grupos `{ label, ns, options }`, em que `ns` é uma lista de domínios, `'talk'` (discussões) ou ausente (todos). Cada opção `{ label, value, add }`: rótulos com código de regra ("D2 - …") substituem ou completam a regra do menu; `add: true` faz uma opção sem código entrar sempre.
- `ronda.catalog.esrSubjects`: assuntos da ESR. Campos: `label`, `text` (justificativa-padrão), `template` (predefinição própria, opcional).

### Catálogo de avisos

Cada item de `ronda.catalog.warnings` aceita:

| Campo | Descrição |
|---|---|
| `id` | Identificador interno (vai também na marca oculta) |
| `group` / `label` / `title` | Grupo no diálogo, texto da ficha e dica |
| `code` | Conteúdo do `{{subst:…}}`, com as variáveis `$pagina` e `$<campo>` |
| `levels` | `{ 1: código, 2: código, 3: código }` para avisos em série (`$nivel` também vale) |
| `summary` | Resumo do nível 1; os níveis 2 e 3 viram "Segundo/Terceiro aviso…" |
| `match` | Outros textos que identificam o aviso em resumos antigos (ex.: nome da predefinição no FastButtons) |
| `fields` | `[ { key, label, required, options } ]`; `options` vira um menu |
| `ip` | `true` só para IPs, `false` só para contas |
| `welcome` / `subst` / `sign` | `false` desliga as boas-vindas junto, o `subst:` ou a assinatura |
| `report` | `'default'` ou `'optional'`: oferece o pedido de revisão de nome de usuário |
| `blocked` | `true` para avisos feitos para quem já está bloqueado (notificações de bloqueio): não pedem a confirmação de usuário bloqueado |

As predefinições de boas-vindas que o Ronda põe sozinho (nos painéis de ER, ESR e Consenso) ficam em `ronda.catalog.welcome`. No Avisar, as boas-vindas são avisos do catálogo (`bv` e `bv-ip`, com `newTalk: true`), sugeridos e já marcados quando a discussão ainda não existe.

## Cache

O cache usa `mw.storage` e expira em uma semana:

| Chave | Conteúdo |
|---|---|
| `ronda-reasons-v2-<mensagem>-<domínio>` | Menus de motivos (só o de eliminação é expandido, por domínio; os demais vêm como texto cru da mensagem) |
| `ronda-tag-aliases-v1` | Nomes alternativos das predefinições de manutenção |
| `ronda-hidden` | Estado da barra (escondida ou visível) |

As preferências do diálogo ficam na conta (opção de usuário `userjs-ronda`), não no navegador.

Para atualizar os motivos, use o botão ⟳ ao lado do menu. Para atualizar os nomes alternativos, use o botão "Atualizar nomes alternativos" no diálogo de Manutenção.


## Para desenvolvedores

O gadget expõe `window.ronda` e dispara o hook `ronda.ready` com ele, e `ronda.saved` a cada edição ou reversão gravada (veja [Integração com outras ferramentas](#integração-com-outras-ferramentas-atalaia)).

### Complementos

Outra ferramenta (script de usuário ou gadget) acrescenta botões ao menu **Complementos** da barra pelo hook `ronda.ready`. O menu só aparece quando algum complemento vale para a página; os botões ficam escondidos até ele ser aberto.

```js
mw.hook( 'ronda.ready' ).add( function ( ronda ) {
	if ( !ronda.addons ) {
		return; // Ronda anterior à 0.17.8
	}
	ronda.addons.add( {
		id: 'minha-ferramenta',          // letras, números e hífen; não pode repetir um módulo
		label: 'Minha ferramenta',
		title: 'Dica do botão',
		source: 'Usuário:Fulano/Minha.js', // aparece no Diagnóstico
		order: 100,                        // ordem dentro do menu
		isAvailable: function ( ctx ) { return ctx.ns === 0; }, // opcional (padrão: sempre)
		open: function ( ctx ) { /* … */ }
	} );
} );
```

- O hook é disparado uma vez, com a barra pronta; um script que se registra depois recebe na hora (`mw.hook` guarda o disparo). Um complemento acrescentado com a barra já montada aparece sem recarregar.
- Erro isolado: se `isAvailable` lançar uma exceção, o botão some; se `open` lançar, aparece uma notificação. O resto da barra não é afetado.
- Os complementos entram na paleta (Ctrl+K, grupo Complementos), no Diagnóstico (com a origem) e em **Preferências › Barra**, onde podem ser escondidos.
- `ronda.addons.list()` devolve os registrados; `ronda.API_VERSION` (hoje 1) só muda quando algo desta seção ou da de integração deixar de ser compatível.

### Integração com outras ferramentas (Atalaia)

O [Atalaia](https://github.com/eduardogott/Atalaia) (patrulha de mudanças recentes em tempo real) usa o Ronda quando ele está instalado; nenhum dos dois depende do outro. O botão **Atalaia** é um complemento (veja acima); com um Atalaia mais antigo, ele é registrado direto com `registerModule`.

| API | Para quê |
|---|---|
| `ronda.contextFor( { page, ns, oldId, newId, user } )` | Contexto de diff para uma edição de qualquer página. Vem com `hosted: true`: não acompanha o diff da página aberta |
| `ronda.mountToolbar( $container, ctx )` | Monta a barra dentro de outra ferramenta, para esse contexto. Só existe uma barra por página: montar de novo substitui a anterior (e fecha os painéis) |
| `ronda.useContext( ctx )` | Troca o contexto usado pelos módulos (mantém os direitos) |
| `ronda.refreshToolbar()` | Remonta os botões, sem tocar no nome, nos selos e nos painéis. `registerModule` chama sozinho quando a barra já está pronta (`ronda.barReady`), como no botão **Atalaia**, registrado pelo carregador do Atalaia no hook `ronda.ready` |
| `ronda.HOST_PAGES`, `ronda.isHostPage()` | Subpáginas de Especial:Página em branco em que a barra não vai para o topo, porque a ferramenta a monta (hoje, `Atalaia`) |
| `ronda.renderToolbar( place )` | `place( $bar )` diz onde pôr a barra (padrão: acima do título) |
| `mw.hook( 'ronda.saved' )` | Cada edição ou reversão gravada pela API do Ronda: `{ action: 'edit' \| 'rollback', title, newrevid, oldrevid, summary, undo, user, created, undoing }` (`undoing`: gravada pelo Desfazer do próprio Ronda) |

Na tela do Atalaia, os módulos viram ícones da barra dele (abertos com `ronda.useContext` + `mod.open( ctx )`), ou a barra do Ronda é montada no lugar dos ícones. O Atalaia tem um catálogo de avisos menor, com os mesmos ids, resumos e marcas ocultas (`<!-- ronda-aviso:… -->`), e pode abrir o Avisar do Ronda (`ctx.preselect`) no lugar do diálogo dele.

### Criar um módulo

```js
( function ( ronda ) {
	ronda.registerModule( {
		id: 'exemplo',
		label: 'Exemplo',
		title: 'Dica do botão',
		order: 50,                      // posição na barra (padrão; o usuário pode mudar em Preferências › Barra)
		// key: 'exemplo',              // chave nas preferências da barra, se o id se repetir (padrão: id)
		// rights: [ 'rollback' ],      // basta um destes direitos para o botão aparecer em Preferências › Barra
		isAvailable: function ( ctx ) {
			return ctx.type === 'diff' && ronda.can( 'rollback' );
		},
		open: function ( ctx ) {
			var $dlg = ronda.ui.dialog( {
				title: 'Exemplo',
				content: ronda.ui.message( 'highlight', 'Olá, ' + ctx.targetUser )
			} );
		}
	} );
}( window.ronda ) );
```

`label` e `title` podem ser getters (como no Próxima). Fora do próprio módulo, leia-os com `ronda.moduleProp( m, 'label' | 'title' )` e chame `isAvailable` por `ronda.moduleAvailable( m, ctx )`: um getter ou um `isAvailable` com erro não derruba a barra, a paleta, o diagnóstico nem as Preferências, e o console diz qual módulo e qual campo falharam. Um getter deve funcionar também quando o módulo está indisponível (as Preferências leem todos). `prefetch( ctx )`, opcional, pode devolver uma promessa; o núcleo não espera por ela.

### Contexto (`ctx`)

`type` (`view` · `edit` · `diff` · `rollback` · `contribs` · `special` · `other`), `isRevision` (versão antiga, `?oldid=`), `ns`, `page`, `title`, `exists`, `isRedirect`, `oldId`, `newId`, `targetUser`, `rights`.

### Utilitários principais

| Função | Uso |
|---|---|
| `ronda.can( direito )` | Verifica um direito do usuário |
| `ronda.post( params )` | POST com token CSRF e a etiqueta configurada |
| `ronda.api` | Instância de `mw.Api` (`formatversion=2`) |
| `ronda.me` | Nome de quem está usando o Ronda (`wgUserName`; `null` deslogado). Use-o em vez de ler `mw.config` |
| `ronda.source` | De onde o Ronda veio: `carregador` (script de usuário), `gadget` ou `outro` (console, testes) |
| `ronda.applyUserConfig()`, `ronda.userConfigReady()` | Aplicam o `window.rondaConfig` do `common.js`; no gadget, depois de o `common.js` rodar |
| `ronda.bootGadget( módulos )` | Partida do gadget: carrega os assistentes (gadgets ocultos), cada um à parte, e monta a barra |
| `ronda.applyTheme( id, [folha], [base] )` | Aplica um tema: `''`, um embutido (`auto`, `claro`, `escuro`, `personalizado`) ou um da lista; põe `ronda-tema-<id>` em `<html>` e carrega a folha |
| `ronda.themes()`, `ronda.loadThemeList()` | Temas oferecidos: os embutidos e os da lista publicada (`Ronda-temas.json`) |
| `ronda.themeSheetUrl( folha )` | Endereço `action=raw` de uma página desta wiki ou de um site da Wikimedia; outro site: `null` |
| `ronda.autoTheme` | Tema Automático: `detect()` (fundo, texto, escuro?) e `palette()` (as variáveis do Codex) |
| `ronda.reasons( mensagem, ctx, [atualizar] )` | Grupos de motivos expandidos e em cache |
| `ronda.notifyUser( usuário, título, texto, sumário )` | Nova seção na discussão do usuário |
| `ronda.sequence( itens, fn, [aoAvançar] )` | Executa operações uma a uma, sem parar nos erros |
| `ronda.ui.dialog`, `row`, `text`, `checkbox`, `message`, `reasonFields`, `expirySelect` | Componentes de interface em jQuery UI. Todo diálogo: Ctrl+Enter (Cmd+Enter) aciona o botão `ui-priority-primary` visível e habilitado; com texto digitado num campo livre, Esc ou o × pedem confirmação antes de descartar (os botões do diálogo e o fechamento depois de enviar, `setBusy`, não perguntam). `ronda.ui.confirm` de perigo começa com o foco em Cancelar |
| `ronda.unlinkText( texto, ns, título )` | Função pura do Desligar |
| `ronda.relinkText( texto, ns, título antigo, título novo, { keepText, redirect } )`, `ronda.relinkDefault( página, ficouRedirecionamento )` | Funções puras do Religar |
| `ronda.relink.open( { from, to, ns, title, redirectKept } )` | Abre o Religar (ajustar ligações para um título movido) |
| `ronda.tags.apply / analyze` | Funções puras do módulo Manutenção |
| `ronda.consensus.buildMasterText / buildTaggedText / hasEliminationTag` | Funções puras do módulo de consenso |
| `ronda.warnings.build / previous / suggest / summaryFor` | Funções puras do Avisar (montagem, nível anterior, sugestão) |
| `ronda.revert.analyze / summary` | Funções puras do Reverter (plano e resumo) |
| `ronda.editPage( título, transform )` | Edita via `mw.Api#edit`; na página atual em modo de edição, altera a caixa de texto e o resumo |
| `ronda.warnCreator( título, código, [resumo], [extra], [{ welcome }] )` / `ronda.eligibleCreator( título )` | Aviso ao criador com os critérios do FastButtons; com `welcome`, boas-vindas no topo se a discussão dele não existir |
| `ronda.welcomeUser.option( destinatário )`, `.prepend( parâmetros, usuário )`, `.talkMissing( usuário )` | Caixa "Mandar mensagem de boas-vindas" (só aparece se a discussão de quem recebe o aviso não existir) e as boas-vindas no topo da edição |
| `ronda.hasEliminationTag`, `ronda.useNoinclude`, `ronda.patrolRcid` | Ajudantes comuns de marcação |
| `ronda.ui.runner`, `ronda.ui.finishButtons`, `ronda.ui.togglePanel`, `ronda.ui.onSave` | Etapas com registro, faixas da barra e ações ao publicar. O `runner` guarda as etapas que falharam (e, depois de uma crítica, as que não rodaram) em `$dlg.data( 'ronda-retry' )`; o `onFinish` recebe `( ok, log, { failed } )`. O `finishButtons` oferece "Tentar de novo (n)", que roda só essas etapas com o mesmo `onFinish`; sem falhas e sem botões extras, fecha o diálogo e chama `ronda.ui.afterSuccess` |
| `ronda.ui.afterSuccess()` | Depois de uma ação sem falhas: com fila em curso (`ronda.trail`), notifica com "Próxima da fila" e não recarrega; fora dela, recarrega; no formulário de edição, nada |
| `ronda.ui.copyButton( texto, oQue )`, `ronda.copyText( texto )` | Botão de copiar (com `navigator.clipboard` ou, sem ele, o comando do navegador) e aviso de copiado |
| `ronda.applyQuick( mudanças )` | Grava opções e aplica na hora, sem recarregar: `dryRun` (selo e escritas), `revert.links.*` (refaz os links rápidos) e `prefetch` |
| `ronda.pageTools`, `ronda.lists`, `ronda.proposal`, `ronda.move` | Funções puras de #R/Esboço/Pedido/Informações, Listar, ER/ESR e Mover |
| `ronda.userInfo` | Funções puras do painel do usuário (grupos, atividade, bloqueios anteriores, datas dos grupos, faixa de IP) |
| `ronda.withCatalogRules( domínios, grupos )` | Aplica `ronda.catalog.deletionReasons` a um menu de motivos |
| `ronda.unlinkNamespaces( ctx )` | Domínios do Desligar para a página |
| `ronda.batchGuard( itens, pergunta( n ), botão, { always } )` | Limites das ações em lote. Acima de `batch.max`, pergunta: processar as primeiras (na ordem dos itens) ou voltar (rejeita); para administradores (`ronda.isAdmin()`, grupo `sysop`), também processar todas. Confirma a partir de `batch.confirmFrom` (ou sempre), já com o número final. Resolve com `{ items, rest }` |
| `ronda.batchRest( títulos )` | Depois de um lote parcial, mostra as páginas que ficaram de fora num bloco para copiar |
| `ronda.batch` | Funções puras do Lote (lista de títulos, junção de menus de motivos, filtros) e `ronda.batch.filtersPanel( aoMudar )`, o painel de filtros reaproveitado pelo Religar |


## Adições da 0.15.0

- **Próxima** (`ronda.trail`, módulo `proxima`): `render` das Filas guarda `{ label, items: [ { href, title } ], index, pending }` em `sessionStorage['ronda-fila-atual']` ao clicar num item (sem Ctrl/Cmd/Shift). Na página seguinte, `trail.current()` consome `pending` e grava `wgPageName` como página do item; o botão só aparece nela e se houver próximo item. TTL 2 h.
- **Reverter várias** (módulo `reverter-varias`; `ronda.quick.revertMany( ctx, lista? )`): sem lista, lê as linhas `li.mw-contributions-current` (título e `data-mw-revid`). Cada página passa por `ronda.quick.revert` (o mesmo caminho dos links rápidos) no `ronda.ui.runner`. O "reverter todas no topo" do Informações chama este diálogo com `act.top`.
- **Conta experiente** (`revert.experienced`, padrão 1000; `ronda.quick.experienced( user )`): `list=users` com `editcount|rights`; confirma se `editcount >= N` ou se há o direito `rollback`. IPs não são consultados.
- **Escalonamento** (Avisar): `escalation( ctx, itens )` com as séries em que `suggest( previous(…) ).block` é verdadeiro, se não houver bloqueio ativo.
- **ESR** (`ronda.esr`): `DAYS` 7, `dateOf( categoria )` (a data da subcategoria é a do fim do prazo; ano inferido), `status()` → `{ tagged, deadline, daysLeft, expired }`, com `tagged = deadline − DAYS` e `expired` a partir da 00:00 UTC do dia do prazo (`daysLeft <= 0`), `current()` (por `wgCategories`), `label()`. Fila `ESRV` (direito `delete`, `adminQueues.esr`): subcategorias diárias vencidas e não vazias (até 10), consultadas pelos títulos de hoje e dos 30 dias anteriores (`ronda.esr.dailyTitles`), pois ficam nas categorias mensais e não na raiz, com as páginas de cada uma (`ronda.lists.expiredEsr`).
- **Rascunho** (`ronda.ui.draft( chave, { nome: $campo } )`): `mw.storage` em `ronda-rascunho:<chave>`, 7 dias; restaura só se os campos estiverem vazios; `clear()` ao concluir.
- **Contribuições de IP e globais**: `decorate` trata `IPContributions` e `GlobalContributions`, com o autor de cada linha (`userOf`) e só links locais (`isLocalLink`).
- **Diagnóstico** (`ronda.openDiagnostics`, `ronda.publishedVersion`): o carregador registra `window.rondaLoader.loaded` e `.failed` (arquivo → erro). A versão publicada vem do resumo da última edição de `Ronda-core.js` ("Atualização do Ronda X.Y.Z"). `environment()` (Informar erro) inclui o estado do carregamento.
- **Novidades** (`ronda.news`: `[ versão, texto ]`; `ronda.newsGroups( desde )`, `ronda.compareVersions`).
