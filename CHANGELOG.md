# Histórico de versões

O número da versão fica em `ronda.version` (em `src/Ronda-core.js`) e no `package.json`, e aparece na dica do nome "Ronda" na barra.
Esquema: `MAIOR.MENOR.CORREÇÃO` desde a 1.0, a primeira publicada como gadget (antes, `0.MENOR.CORREÇÃO`). Veja como subir a versão em [docs/desenvolvimento.md](docs/desenvolvimento.md#versões).

## 1.1.0-beta.4 — 27/12/2026
- **Versão de teste à vista**: numa versão de teste (número com sufixo, ex.: `1.1.0-beta.4`), o nome **Ronda** na barra ganha o selo **beta**, e o meta-painel, abaixo da versão, um aviso com o caminho de volta para a estável. Pelo gadget com **Usar a versão de teste (beta)**: desmarcar a opção (com um atalho para as preferências). Pelo script de usuário: ativar o gadget e tirar o Ronda da common.js (com as ligações para as duas páginas). Numa versão fechada, nada disso aparece.

## 1.1.0-beta.3 — 27/12/2026
- **Gadget: versão de teste pelas preferências.** Em **Preferências › Geral**, quem usa o gadget pode marcar **Usar a versão de teste (beta)**: na próxima carga, a partida do gadget (`MediaWiki:Gadget-Ronda.js`) carrega o canal de testes (o mesmo `Ronda-loader.js` do script de usuário) no lugar do núcleo do gadget, sem mexer na common.js. Se o canal de testes não baixar, volta para a versão do gadget. Opção à parte, `userjs-ronda-canal` = `beta`; a dica do nome "Ronda" e o Diagnóstico dizem "versão de teste". Com o script de usuário na common.js, nada muda.
- **Definição do gadget**: o gadget "Ronda" deixa de depender de `Ronda-core` (agora `dependencies=mediawiki.user`): a partida decide o que carregar. Ao publicar a 1.1.0 no gadget, atualize também `MediaWiki:Gadgets-definition`.

## 1.1.0-beta.2 — 27/12/2026
- **Redirecionar**: numa página que existe e não é redirecionamento, o diálogo ganha a escolha **O que fazer**: *Transformar esta página num redirecionamento para outra* (o de sempre, que continua sendo o padrão) ou **Criar redirecionamentos para "Página"**. No segundo, cada título digitado (um por linha, até 50) vira `#REDIRECIONAMENTO [[Página]]`, criado com `createonly`: títulos que já existem não são tocados, e o registro diz se já redirecionam para cá ou para outro lugar. Sugere o título sem acentos, quando diferente. O modo usado fica lembrado neste navegador. Pedido de quem cria verbetes e depois faz os redirecionamentos à mão.

## 1.1.0-beta.1 — 27/12/2026
- **Manutenção**: nova marcação **Expandir por tradução** (grupo Conteúdo), com os campos idioma (obrigatório), página e uma segunda origem (idioma2, página2). A data entra sozinha (`data={{subst:DATA}}`). Por ser um convite a ampliar, e não um problema, fica fora de {{Múltiplos problemas}}.

## 1.0.5 — 27/12/2026
- **Filas**: os links das páginas listadas levam `redirect=no`. Uma página que virou redirecionamento abre ela mesma, e não o alvo. Vale para todos os tipos de link (página, diff, rcid).

## 1.0.4 — 26/12/2026
- **Avisar**: sai a opção **Incluir boas-vindas**. Quando a discussão do usuário ainda não existe, o aviso **Boas-vindas** (ou **Boas-vindas (IP)**) aparece em destaque como "sugerido (discussão ainda não criada)" e já vem marcado, como vinha a opção antiga; dá para desmarcá-lo. Marcado, ele entra no topo da discussão. Antes, com um aviso de boas-vindas marcado numa discussão nova, as boas-vindas saíam duas vezes. Campo novo no catálogo: `newTalk`; o `welcome: false` deixa de ter efeito.

## 1.0.3 — 26/12/2026
- **Dados de diagnóstico**: removido o compartilhamento de agente de usuários como parte dos dados de diagnóstico.

## 1.0.2 — 25/12/2026
- **Documentação em `Wikipédia:Scripts/Ronda`**, como aprovado na Esplanada: as ligações do Ronda (documentação, histórico de versões, Informar erro) apontam para `Wikipédia:Scripts/Ronda`, `Wikipédia:Scripts/Ronda/Changelog` e `Wikipédia Discussão:Scripts/Ronda`. As páginas antigas, em `Usuário:Little Sunshine/Ronda`, viram redirecionamentos.

## 1.0.1 — 25/12/2026
- **Gadget:** a partida passa a ser `MediaWiki:Gadget-Ronda.js` (era `Gadget-Ronda-gadget.js`), ao lado do `Gadget-Ronda.css`. Na wiki, a linha do gadget "Ronda" em `MediaWiki:Gadgets-definition` termina em `|Ronda.js`.

## 1.0.0 — 25/12/2026
Primeira versão estável, oferecida como **gadget** (Preferências › Gadgets › Ronda), desligado por padrão.
- **Gadget:** só o gadget "Ronda" aparece nas preferências; o núcleo e os módulos vêm em gadgets ocultos, carregados juntos. Um módulo com erro fica de fora e aparece no diagnóstico, como no script.
- **Gadget e script juntos:** o que carregar depois não faz nada; o diagnóstico diz de onde o Ronda veio (`ronda.source`).
- **Sem "Atualizar" no gadget:** as versões chegam pelo próprio MediaWiki.
- **Compatibilidade:** o código do gadget é conferido para navegadores antigos (ES5) a cada construção.
- O **script de usuário** continua como canal de testes: as versões novas chegam a ele antes do gadget, que recebe as versões fechadas (1.1, 1.2…) e as correções urgentes (1.0.1).

## 0.22.1 — 25/12/2026
- **Mover numa página do domínio MediaWiki:** o domínio não aparecia na lista, que ficava sem seleção, e o destino ia para o domínio principal. Agora o domínio da própria página sempre aparece, e o MediaWiki fica disponível para quem edita a interface.

## 0.22.0 — 24/12/2026
- **Configuração inicial:** uma janela com as escolhas que mudam o que se vê logo de saída: tema (com prévia), onde aparecem os links rápidos de reversão e as confirmações, vigilância das páginas editadas, filas administrativas e modo de simulação. Monta-se pelas permissões da conta: quem não edita não vê a reversão, e as filas são só as que a conta pode usar. Abre pela faixa de boas-vindas (**Configurar em 1 minuto**, no lugar de "Abrir preferências"), pelo meta-painel e pela paleta. Sempre com a configuração atual. Quem já usava o Ronda recebe a oferta na faixa de novidades (**Revisar a configuração**) e no meta-painel, em destaque, até salvar ou dispensar com **Usar os padrões**; aí a marca sai da conta.

## 0.21.3 — 23/12/2026
- **Painel do usuário:** ligações que o FastButtons tinha e o Ronda não: **contador de edições** e **páginas criadas** no XTools e, para contas, **direito ao voto**.

## 0.21.2 — 22/12/2026
Correções dos achados P2 da auditoria estrutural ([AUDITORIA.md](AUDITORIA.md)).
- **"Concluído" só quando tudo deu certo:** se uma etapa falhar, a notificação diz quantas. Avisar, Consenso e Mover oferecem **Tentar de novo**, como a ER e a ESR. No Mover, não se a eliminação do destino falhou: é preciso conferi-lo de novo (B-01).
- **Lote:** carrega até 500 páginas criadas por um usuário ou digitadas (eram 50, sem dizer) e avisa quando a lista é parcial (B-02).
- **Reversão enviada uma vez só:** "Reverter agora" desativa o botão principal enquanto reverte, e a tecla mantida ou o clique repetido em "reverter todas" não enviam outros pedidos (B-03, B-04).
- **Aviso só para "único editor":** com o histórico longo demais para ler inteiro, o Ronda não supõe mais que só o criador editou (B-05).
- **Impugnar e Recusar ER** dizem quais mensagens não foram enviadas (B-06).
- **Filas ESR vencidas e Desbloqueio** dizem quando a lista está incompleta (B-07).
- **Eliminar:** relê os redirecionamentos antes de eliminá-los; os que mudaram ficam (B-08).
- **Lote › Proteger:** mantém as proteções que a janela não altera (ex.: carregamento) e a cascata; a API removia as que não vinham no pedido (B-09).
- **Investigação e histórico de ações** são separados por conta. A lista de investigação some 7 dias depois da última mudança, e a guardada até a 0.21.1 é apagada, porque não dizia de que conta era. O histórico continua sem prazo, e o atual passa para a conta que abrir o Ronda primeiro (B-10).
- **Carregador:** percebe arquivos de versões diferentes (publicação em andamento ou cache), baixa de novo os que não batem e, se continuar, avisa e mostra no diagnóstico (B-11).

## 0.21.1 — 22/12/2026
Correções da auditoria estrutural (detalhes em [AUDITORIA.md](AUDITORIA.md)). Sem funções novas.
- **Diálogo aberto age no que mostrou:** se o diff da tela mudasse com um diálogo aberto, Ocultar e Reverter agiam no diff novo, não no mostrado. Cada módulo abre agora com uma cópia do contexto (A-01). Num diff novo com o autor oculto, o alvo não é mais o autor do diff anterior (A-02).
- **Links rápidos:** se houver edições mais novas que a da tela, "reverter", "+comentário" e "desfazer" perguntam antes; antes desfaziam a mais nova, que a pessoa não tinha visto, e deixavam a da linha (A-03).
- **Restaurar versão:** pergunta antes, com os nomes, se houve edições depois de a página abrir; numa página movida, grava no título atual, não no redirecionamento (A-04).
- **Desfazer a criação de uma página:** só elimina se ninguém mais editou (A-05).
- **Lote:** a discussão principal de uma conta existente fica protegida também com o domínio no gênero ("Usuária Discussão:"), acima de 50 discussões e ao eliminar a página de usuário com a discussão. O prefixo aceita esses nomes e os atalhos de domínio (A-06).
- **Ocultar:** quando a API recusa a ocultação, o Ronda mostra a falha; antes dizia "ocultada" (A-07).
- **Edições recusadas sem erro** (captcha) contam como falha, e as etapas seguintes não rodam como se a edição existisse (A-08).
- **Resposta perdida** (tempo esgotado, conexão): confere no histórico se a edição foi gravada, também ao tentar de novo, para não duplicar avisos e pedidos (A-09).
- **Bloquear:** se só a notificação falhar, o diálogo fecha e avisa; antes ficava pronto para bloquear de novo (A-10).
- **Avisos guardados para depois de publicar:** descartados se a edição não foi publicada; não se perdem mais ao passar pela prévia (A-11).
- **Consenso conjunto:** sem a discussão, a página não é marcada; sem a marcação, o criador não é avisado (A-12).
- **Tema com endereço inválido** não impede mais a barra de aparecer (A-13).

## 0.21.0 — 22/12/2026
Temas sem lista fixa no código, e para qualquer estilo de página.
- **Automático (pelas cores da página):** lê o fundo e a cor do texto que a página mostra e pinta o Ronda com eles, claro ou escuro como a página. Resolve quem usa um CSS próprio ou um gadget de modo escuro que não usam as cores do Codex: com o Padrão, o Ronda ficava claro numa página escura (e, nos painéis, com texto branco sobre branco). Lê de novo quando o skin troca de modo; numa página invertida por filtro, fica como o Padrão.
- **Padrão claro e Padrão escuro:** o tema padrão com o modo fixo, qualquer que seja o da wiki.
- **Outra folha de estilo:** qualquer folha, pelo nome de uma página desta wiki ou pelo endereço de uma página de qualquer site da Wikimedia (outros sites não são carregados, por privacidade). Por padrão vem por cima do estilo do Ronda; desmarcando a opção, fica só a folha. Classe `ronda-tema-personalizado` em `<html>`.
- **A lista de temas vem da wiki** (`Ronda-temas.json`, gerado de `temas/temas.json`): um tema novo entra sem versão nova do Ronda, e pode morar em qualquer página.
- O Padrão continua seguindo o modo do skin (as cores do Codex). Os embutidos não carregam arquivo.

## 0.20.1 — 22/12/2026
- **Mudanças recentes e páginas vigiadas agrupadas por página:** os links rápidos (reverter, +comentário, reverter todas, desfazer) apareciam numa linha à parte, embaixo e à esquerda de cada edição: com o agrupamento, cada linha é uma tabela, e os links eram postos soltos nela. Agora vão na célula do conteúdo da linha (num grupo, na do resumo).

## 0.20.0 — 22/12/2026
- **Avisar: boas-vindas no topo da discussão**, como no FastButtons e no Reversão e Avisos. Antes, entravam no fim, junto com o aviso. Os avisos continuam no fim.
- **Boas-vindas nos avisos dos painéis** (Eliminação rápida, semirrápida, Consenso e Manutenção): quando a página de discussão de quem vai receber o aviso ainda não existe, o painel oferece "Mandar mensagem de boas-vindas" (já marcada). As boas-vindas entram no topo, antes do aviso; se a discussão for criada nesse meio-tempo, vai só o aviso.
- **Avisar na própria discussão do usuário:** ao terminar, o botão é "Recarregar a página" (para ver o aviso), no lugar de "Abrir a discussão do usuário". Numa subpágina da discussão, continua abrindo a discussão.

## 0.19.4 — 22/12/2026
- **Diff trocado sem recarregar a página** (linha do tempo do histórico e outras navegações): o Ronda guardava o diff de quando a página carregou, e "reverter", "desfazer" e "+comentário" voltavam à versão da esquerda antiga (em vez da que estava na tela), ou recusavam por ela estar longe demais. Agora o contexto acompanha o diff (`wikipage.diff`), os links do cabeçalho e a barra são refeitos, e um link que ficou do diff anterior não age: avisa e se atualiza.

## 0.19.3 — 22/12/2026
- **Diff longo:** os links do diff (reverter, desfazer, +comentário) e o Reverter buscavam só as últimas 50 edições; com a versão da esquerda antes delas, não revertiam ("use o Reverter", que tinha o mesmo limite). Agora buscam as revisões até a versão da esquerda, seguindo a continuação da API (até 5000 edições, ou 50 000 com limites altos). A restauração de versão também marca como patrulhadas todas as edições que desfaz, não só as 50 últimas.
- Se a versão da esquerda estiver além disso, a mensagem sugere "restaurar" na versão da esquerda.

## 0.19.2 — 22/12/2026
- **Religar**: uma ligação cujo texto já era o título novo, como `[[Antigo|Novo]]`, virava `[[Novo|Novo]]`. Agora vira `[[Novo]]`, que mostra o mesmo texto, também com âncora (`[[Novo#Seção]]`) e com o ":" inicial (`[[:Novo]]`). Um texto diferente, mesmo só na maiúscula ou num sublinhado, é mantido.
- **Faixa de novidades** (a que se abre depois de uma atualização): os links "histórico de versões", "fechar" e "não mostrar mais" estavam quase pretos, pela cor que o jQuery UI dá aos links de `.ui-state-highlight` (#777620). Agora são azuis como os links da wiki, também no modo escuro.

## 0.19.1 — 21/12/2026
- **Painel de informações:** Usuários que podem alterar estatutos agora poderão editar seus próprios grupos de usuários dentro dos limites estabelecidos pelos grupos em que o usuário já se encontra.

## 0.19.0 — 21/12/2026
- **Botão Recarregar** nos avisos de que a página mudou desde que foi aberta: ao propor eliminação (rápida, semirrápida ou por consenso) de uma página que já tem marcação, e ao tentar eliminar uma página que já não existe. Como o Desfazer, o botão fica no próprio aviso, que agora demora mais para sumir. No formulário de edição, o aviso vem sem o botão, porque recarregar perderia o texto da caixa.

## 0.18.8 — 21/12/2026
- **Botões dentro dos formulários no estilo do Ronda.** Antes, o estilo plano (borda cinza fina, sem degradê) valia só para os botões do rodapé dos diálogos. Agora vale também para os botões dentro do formulário, como "Outra regra" e o × de tirar regra na Eliminação rápida, os de adicionar do Lote e os das Preferências. No tema original, nada muda.
- **Eliminação rápida: "Outra regra"** ganhou o estilo dos demais botões, com ícone de "+" (antes aparecia com o visual padrão do navegador).
- **Alerta de artigo antigo na Eliminação rápida:** um artigo criado no mesmo dia aparecia como "há 0 dia"; agora aparece "hoje" (por exemplo, uma página recém-criada).

## 0.18.7 — 20/12/2026
Auditoria das camadas de infraestrutura (ambiente do MediaWiki, contrato dos módulos, isolamento de falhas, consultas, filas e testes).
- **Fila ESR vencidas: falha não vira "nenhuma vencida".** Quando a listagem de todas as subcategorias vencidas falhava, a fila dizia "Nenhuma eliminação semirrápida vencida."; agora mostra "Não foi possível obter a lista". Se só algumas falham, as outras aparecem e o console diz qual subcategoria faltou. Nas filas com subcategorias, a subcategoria que falha também fica registrada no console.
- **Um módulo com erro não derruba a barra nem a paleta.** A proteção da 0.18.4 valia só no editor da barra; a barra e a paleta (Ctrl+K) ainda liam rótulo e dica dos módulos sem proteção, e um getter com erro desfazia a barra inteira. Agora tudo passa por `ronda.moduleProp` e `ronda.moduleAvailable`, que isolam o erro e dizem no console qual módulo e qual campo falharam.
- **Próxima com fila guardada inválida** (sessão antiga ou corrompida): ignorada, em vez de erro ao ler o rótulo ou a dica. Um item sem endereço não leva mais a ".../undefined".
- **Categorias pela API (celular):** a falha da consulta fica registrada no console.
- O pré-carregamento das Informações devolve uma promessa (o núcleo não espera por ela).
- **Testes:** os três que falhavam às vezes (pré-carregamento das Informações e dois do limite de lote) e dois da Manutenção esperavam um tempo fixo; agora esperam a condição. `a.ate` falha, com a condição na mensagem, quando o prazo acaba (antes voltava calada).

## 0.18.6 — 20/12/2026
- **Links rápidos nas mudanças recentes e nas páginas vigiadas fora do lugar.** Com os filtros ativos, cada linha da lista é uma tabela, com o marcador e o conteúdo como células; o `[reverter | +comentário | reverter todas]` ia direto no `li`, fora das células, e virava uma linha nova, embaixo da edição e à esquerda. Agora vai dentro do conteúdo (`.mw-changeslist-line-inner`), no fim da própria linha.
## 0.18.5 — 19/12/2026
- **Celular com sessão iniciada**: **Recusar ER** e **Impugnar ER/ESR** não apareciam, e o prazo da ESR sumia do Informações e do Impugnar. Nessa versão do site (Minerva, com sessão iniciada), o MediaWiki não entrega as categorias da página (`wgCategories` chega `null`), e o Ronda achava que a página não tinha marcação. Agora, sem elas, o Ronda busca as categorias pela API ao montar a barra e acrescenta esses botões quando chegam (`ronda.pageCategories`, `ronda.loadPageCategories`).

## 0.18.4 — 19/12/2026
- **Preferências não abriam** no último item de uma fila aberta pelas Filas. O editor da barra lê a dica de todos os botões, e a dica do **Próxima** pedia o título do item seguinte, que no último item não existe (`TypeError`). Agora a dica fica vazia quando não há próxima, e o rótulo nas Preferências não mostra mais uma posição além do fim ("Próxima (2/1)"). Além disso, um botão com erro no rótulo ou na dica não derruba mais a lista inteira do editor: o erro vai para o console e o botão aparece com o nome interno.

## 0.18.3 — 15/12/2026
- **Investigações de conta (CheckUser):** o botão "Abrir" limpa automaticamente a lista de contas ao iniciar a investigação.

## 0.18.2 — 12/12/2026
- **Informações pela paleta (Ctrl+K): página existente dada como inexistente.** A paleta monta o título como "Usuário(a):Fulano", mas a API devolve o título normalizado: "Usuário:Fulano" (o domínio pelo gênero definido nas preferências) ou com a primeira letra maiúscula, se o nome foi digitado em minúscula. O painel não achava a página pelo título pedido: usava a primeira da resposta, que podia ser a da PE, inexistente. Agora o painel acha a página também pelo título como foi pedido (`normalized` da API), e a paleta já monta o nome como o MediaWiki grava (primeira letra maiúscula, espaços no lugar de sublinhados).

## 0.18.1 — 11/12/2026
- **Páginas novas pequenas sem desambiguações.** A fila já tirava os redirecionamentos; agora tira também as desambiguações (pela propriedade de página `disambiguation`), como uma página criada como redirecionamento que depois virou desambiguação.

## 0.18.0 — 11/12/2026
- **Marcações removidas**, numa coluna ao lado da fila de eliminação rápida: páginas que saíram da categoria de ER nos últimos 30 dias sem ser eliminadas (as marcadas de novo ficam de fora), as mais recentes primeiro.
  - Em cada uma: a página e o resumo da edição; embaixo, quem tirou a marca, há quanto tempo e o diff.
  - Sinais entre parênteses, depois do nome: **autor** da página, **conta nova** (pelos limites da fila de contas novas), **IP** ou **conta temporária**. A borda fica laranja com um sinal e vermelha com dois ou mais.
  - Quando a marca saiu por uma edição em outra página (por exemplo, uma predefinição que a trazia), a coluna diz qual.
  - Cada coluna rola sozinha, para listas longas não empurrarem a página; em telas estreitas, as duas ficam uma embaixo da outra. Até 50 marcações removidas.

## 0.17.24 — 10/12/2026
- **Links rápidos consistentes.** Antes, "reverter", "+comentário" e "desfazer" desfaziam todas as edições seguidas do autor até a última versão de outra pessoa, mesmo que fossem de dias ou meses antes. Agora cada link faz uma coisa só, em qualquer lugar:
  - **reverter**, **+comentário** e, numa edição sua, **desfazer**: desfazem o que está na tela. Num diff, voltam à versão da esquerda (num diff de uma edição só, só ela); no histórico, nas contribuições e nas mudanças recentes, só a edição da linha.
  - **reverter todas** (o antigo "vandalismo", ainda em vermelho): desfaz todas as edições seguidas do autor, com o resumo de vandalismo e o Avisar em seguida, como antes.
  - Se o intervalo do diff tiver edições de outras pessoas, o Ronda lista os nomes e pergunta antes ("Desfazer mesmo assim").
  - Na primeira edição da página, explica que não há o que desfazer.
- **"reverter todas" sem juízo no histórico.** O resumo passa a ser neutro ("Revertidas 3 edições de X, de volta à versão… de Y", `revert.allSummary`); o juízo (vandalismo, teste…) fica no aviso, escolhido no Avisar. O resumo de vandalismo continua no Reverter várias com o tipo Vandalismo.
- **Alcance antes do clique.** Com as revisões pré-carregadas, o link mostra a contagem, **reverter todas (3)**, e a dica mostra o efeito em bytes. Em tela de toque, isso aparece numa confirmação curta antes de gravar.
- **"Refazer" depois de desfazer uma edição sua.** A notificação traz **Refazer** por 10 segundos, para o clique por engano.
- **Lote acima de 50: parcial só com consentimento.** No Lote, no Desligar e no Religar, acima do limite o Ronda pergunta: **Processar as 50 primeiras** (na ordem da lista) ou **Voltar e ajustar a seleção** (a seleção fica como estava). Com a parcial, a confirmação já vem com o número final, e as restantes aparecem no fim numa lista para copiar. Antes, a operação era recusada inteira.
  - **Administradores podem passar do limite:** para eles, a pergunta tem também **Processar todas as N**; em seguida vem a confirmação com o número final. O foco fica em "Voltar", para um Enter por hábito não passar do limite.

## 0.17.23 — 10/12/2026
- **"{{ER" que não é marcação:** um `{{ER|…}}` (ou ESR, Apagar, ER-múltipla) dentro de comentário `<!-- -->`, `<nowiki>`, `<pre>`, `<syntaxhighlight>`/`<source>`, `<math>`, `<chem>`, `<score>` ou `<includeonly>` deixa de contar como marcação de eliminação: nem "já marcada" nas propostas, nem regra lida no Eliminar, no Impugnar ou no Recusar ER (`ronda.liveWikitext`). Antes, uma página que só citava a predefinição era tratada como marcada.

## 0.17.22 — 10/12/2026
- **Reversão rápida mais rápida** (os links [reverter | +comentário | vandalismo]). Antes, cada clique fazia de 6 a 8 pedidos à API, um esperando o outro (1–2 s).
  - **Pré-carregamento:** no diff da versão atual, as revisões da página, a checagem de conta experiente e a chave de reversão são buscadas ao abrir; nas listas (mudanças recentes, histórico, contribuições), quando o mouse ou o foco chega aos links. Valem por um minuto.
  - O rollback (vandalismo) usa as revisões pré-carregadas: o servidor confere se a última edição ainda é do autor. Se a página mudou, o Ronda consulta de novo e explica (ex.: "já revertido por X"). O desfazer só as usa se forem de poucos segundos atrás; senão, consulta de novo.
  - Sem pré-carregamento, as consultas saem juntas, não uma depois da outra.
  - **Sem patrulha redundante:** a reversão rápida de quem tem autopatrol já marca as edições revertidas como patrulhadas; o Ronda não pede de novo. Nos demais casos, as marcações saem em paralelo.
- **Auditoria de QoL:**
  - **Foco inicial nas janelas:** abrem com o foco no primeiro campo de texto (antes, no primeiro link, como o nome do usuário no topo). Em telas de toque, nenhum campo recebe o foco, para o teclado virtual não abrir sozinho. Um campo pode pedir o foco com `autofocus`.
  - **Avisar pelo teclado:** o foco começa no **Filtrar**; Enter marca o primeiro aviso visível e deixa o texto do filtro selecionado, para procurar o próximo.
  - **Esc nos filtros:** com texto num campo de filtro (Avisar, marcações), Esc limpa o filtro em vez de fechar a janela.
  - **"avisar" depois de reverter:** pelos links [reverter | +comentário] (e por vandalismo com o Avisar automático desligado), "avisar" aparece ao lado de "revertido" e abre o Avisar com a página já preenchida.
  - Os textos "reverter", "restaurar", "revertendo…" e "restaurando…" dos links rápidos passam para as mensagens.
- **"Fechar e descartar o texto digitado?" sem nada digitado.** No Avisar, fechar pelo × ou com Esc pedia confirmação mesmo sem texto: o filtro de avisos, atualizado pelo próprio Ronda ao abrir, contava como digitação. Agora só conta o que a pessoa digita, e só se o campo ficou diferente do que era (digitar e apagar não pede confirmação).
  - Os campos de filtro (Avisar e marcações de página) não contam como texto a descartar.

## 0.17.21 — 09/12/2026
- **Desligar e Religar: ligações que vêm de predefinição.** Antes de abrir a lista, o Ronda lê o texto das páginas. As que só recebem a ligação por predefinição (ex.: uma caixa de navegação) vêm desmarcadas e bloqueadas, com "vem de Predefinição:X", e um aviso aponta a predefinição a corrigir. Antes, elas vinham marcadas e a edição falhava com "ligação não encontrada".
  - Se nenhuma página tem a ligação no texto, o botão de remover (ou trocar) fica desativado.
  - "Selecionar todas" não marca as páginas bloqueadas.
- Desligar: o aviso mostra o nome dos domínios ("(Principal)") em vez do número.

## 0.17.20 — 09/12/2026
- **Modo escuro** (noturno ou automático) nos diálogos:
  - o texto dentro de abas, painéis e grupos (como nas Preferências) seguia o cinza-escuro fixo do tema do jQuery UI e quase sumia; agora usa as cores do diálogo;
  - as abas usam as cores do Codex, com a ativa sublinhada;
  - o fundo atrás de um diálogo do Ronda escurece a página, em vez de clareá-la com o cinza do tema;
  - a frase de ajuda de cada aba das Preferências usa a cor secundária do tema.
- Espaço entre a caixa de marcar e o texto nas opções.

## 0.17.19 — 09/12/2026
- **Limites das ações em lote** (`batch`), para o Lote, o Desligar e o Religar:
  - no máximo **50 páginas por operação** (`batch.max`); acima disso, nada é feito e o Ronda sugere dividir a lista ou pedir a um robô;
  - **confirmação a partir de 15 páginas** (`batch.confirmFrom`) no Desligar e no Religar, com o número de páginas. O Lote continua confirmando qualquer execução.
  - `move.relinkMax` deixa de existir: o Religar usa `batch.max`.

## 0.17.18 — 09/12/2026
- **Ajustar ligações depois de mover (Religar)**: ao terminar uma moção, o Mover oferece **Ajustar ligações…**, que lista as páginas que ligam ao título antigo (inclusive redirecionamentos) e troca as ligações pelo título novo.
  - Vêm marcados os redirecionamentos (que viraram duplos) e as predefinições; se a moção não deixou redirecionamento, todas as páginas. Discussões começam de fora.
  - `[[Antigo]]` vira `[[Novo|Antigo]]` (ou `[[Novo]]`, desmarcando "Manter o texto exibido"); texto, âncora e ":" são mantidos; redirecionamentos ficam `[[Novo]]`.
  - Os mesmos filtros do Lote (domínios, manter, tirar, regex, outra lista), agora num componente comum (`ronda.batch.filtersPanel`).
  - No máximo 50 páginas por vez (`move.relinkMax`); `move.relink: false` tira o botão. Ficheiros e categorias ficam de fora.

## 0.17.17 — 08/12/2026
- **Sem a marca oculta do Ronda**: os avisos deixam de levar `<!-- ronda-aviso:… -->` depois da assinatura, porque as predefinições padronizadas já deixam a própria marca. A opção "Deixar marca oculta depois de cada aviso" sai das preferências. As marcas antigas que já estão nas discussões continuam sendo lidas para sugerir o nível.

## 0.17.16 — 08/12/2026
- **Avisos em série no padrão novo**: as 13 séries do Avisar (e do Reverter) passam a usar as predefinições numeradas da [[WP:AU]], no formato `Aviso-<tema><nível>`: `Aviso-genérico`, `Aviso-vandalismo`, `Aviso-teste`, `Aviso-remoção`, `Aviso-tag`, `Aviso-spam`, `Aviso-publicidade`, `Aviso-cite fonte`, `Aviso-bpv`, `Aviso-IA`, `Aviso-moção`, `Aviso-ataque` e `Aviso-fórum`, níveis 1 a 3. Parâmetro 1 = página; 2 = texto adicional.
- **Diff da edição**: avisando a partir de um diff ou de uma reversão, o aviso leva `dif=` com o endereço da edição em questão.
- **Genérico**: campo opcional "Descrição do erro", que vai como parâmetro 2 (`{{Aviso-genérico1|página|descrição}}`).
- **Nível anterior pela marca da predefinição**: o Avisar lê a marca `<!-- Substituído da Predefinição:Aviso-x<n> -->` que as predefinições deixam no texto, com a data da assinatura que vem logo depois, e a nota do nível diz "(marca da predefinição)". A marca oculta do Ronda e os resumos de edição continuam valendo para os avisos dados antes da mudança.

## 0.17.15 — 08/12/2026
- **Aviso de ER com várias regras**: o aviso ao criador passa a seguir o formato atual da `{{Aviso-ER}}` (o mesmo do FastButtons): a 1ª regra no parâmetro 2, a observação no 3 e as demais do 4 ao 12 — `{{Aviso-ER|página|2=G6|4=A4|3=obs}}`. Antes as regras iam juntas no 2 (`G6, A4`). Com uma regra só, nada muda (`{{Aviso-ER|página|A4|3=obs}}`).

## 0.17.14 — 08/12/2026
Melhorias de uso diário, da auditoria de QoL.
- **Fim de ação**: quando todas as etapas dão certo, a janela fecha sozinha, sem o clique em Fechar. Com uma fila em curso, a notificação oferece **Próxima da fila (n/N) ›** e a página não recarrega; fora de uma fila, recarrega como antes (`ronda.ui.finishButtons` → `ronda.ui.afterSuccess`).
- **Tentar de novo**: se alguma etapa falhar, a janela fica com o registro e **Tentar de novo (n)**, que repete só as etapas que falharam (e, depois de uma etapa crítica, as que nem rodaram), sem refazer as que deram certo. Vale para todas as janelas com etapas, inclusive o Lote (`ronda.ui.runner`).
- **Esc não apaga texto**: com texto digitado num campo livre, Esc e o × pedem confirmação antes de fechar. Os botões da própria janela fecham direto.
- **Ctrl+Enter** (Cmd+Enter no Mac) aciona o botão principal de qualquer janela do Ronda; a dica do botão mostra o atalho.
- **Confirmações de risco** começam com o foco em Cancelar: um Enter por hábito não confirma mais a reversão de conta experiente, o lote, etc.
- **Sessão expirada**: o aviso traz o link **Entrar**, numa aba nova, sem fechar o que está aberto.
- **Diff da reversão rápida**: depois de reverter pelos links, "revertido" vira link para o diff da reversão.
- **Copiar**: no painel do usuário, o nome (ou IP) e a faixa /24 ou /64 têm um botão ⧉ de copiar.
- **Opções rápidas na hora**: no meta-painel, simulação, links rápidos e carregamento do painel valem sem recarregar a página; a simulação liga e desliga também pela paleta, na hora.
- **Recusar ER no lugar do Impugnar**: numa ER, quem pode eliminar vê só **Recusar ER**, que ganhou as opções do Impugnar (avisar quem endossou e publicar o motivo na discussão). Se quem marcou foi o próprio usuário, abre a retirada da proposta. Quem não elimina continua com o Impugnar.

## 0.17.13 — 08/12/2026
- **Desfazer uma edição sua pelos links rápidos**: nas diferenças, históricos, contribuições, mudanças recentes e páginas vigiadas, uma edição sua que ainda é a versão atual ganha `[desfazer | +comentário]` (antes, nenhum link). Desfaz as suas edições seguidas até a última versão de outra pessoa, na hora, sem a confirmação de conta experiente nem a de `revert.confirm`, sem abrir o Avisar. Resumo `revert.selfSummary` ("Desfeita(s) uma ou mais edições minhas"); no **+comentário**, o comentário (obrigatório) vai entre parênteses.

## 0.17.12 — 08/12/2026
- **Painéis cortados à direita**: com uma fila aberta, os resultados (uma linha por item, sem quebra) alargavam o painel além da barra, e a barra cortava o excesso. Ficavam fora de alcance os últimos nomes da linha de filas (ex.: "Eliminação rápida") e o fim de cada linha de resultado. O painel agora respeita a largura da barra (`min-width: 0`), as linhas de resultado terminam em reticências e, se algo ainda for mais largo (uma tabela), o painel rola na horizontal.

## 0.17.11 — 07/12/2026
- **{{ER-múltipla}}**: a predefinição de várias regras passa a ser chamada como `{{ER-múltipla}}` (antes, `{{Er-múltipla}}`), na marcação gerada e nas mensagens. A leitura continua reconhecendo marcações antigas com "r" minúsculo.

## 0.17.10 — 07/12/2026
- **ER com várias regras ({{ER-múltipla}})**: no diálogo da ER, **+ Outra regra** acrescenta mais uma regra (até 10, sem repetir; o × tira). Com duas ou mais, a marcação é `{{ER-múltipla|G6|A4|proponente=~~~~|obs=…}}` (assinatura e observação sempre nomeadas) e o resumo diz "pelas regras [[WP:G6|G6]] e [[WP:A4|A4]]". O aviso ao criador segue a regra mais exigente: se alguma exige aviso, "Não avisar" some; o `{{Aviso-ER}}` recebe a lista ("G6, A4").
- **Leitura da {{ER-múltipla}}** (regras por código ou atalho, como a `{{Er/código}}`; atalhos em `ronda.catalog.speedyAliases`): a fila ER mostra todas as regras e só aponta "sem aviso ao criador" se alguma delas exigir aviso; o Eliminar põe no motivo todas as regras e a observação; Recusar ER e Impugnar reconhecem a marcação e mostram todas as regras; a marcação conta como "já marcada" para as outras propostas. Leitura em `ronda.speedy.parse`; aviso por conjunto de regras em `ronda.speedy.warnMode`.

## 0.17.9 — 07/12/2026
- **Mover e o redirecionamento da discussão**: desmarcar "Criar um redirecionamento" agora vale também para a página de discussão movida junto, numa operação só. Antes, sem marcar também "Suprimir redirecionamento da página de discussão", a discussão ficava com redirecionamento. Essa segunda opção só aparece com o redirecionamento da página marcado (e com a discussão sendo movida), para suprimir só o da discussão; nesse caso, a página e a discussão são movidas em duas operações. Regra em `ronda.move.plan`.

## 0.17.8 — 05/12/2026
- **Complementos**: outras ferramentas acrescentam botões à barra com `ronda.addons.add( { id, label, title, source, order, isAvailable, open } )`, no hook `ronda.ready`. Os botões ficam no menu **Complementos**, que só aparece quando algum complemento vale para a página, escondidos até o menu ser aberto. Um complemento com erro é isolado: se `isAvailable` falhar, o botão some; se `open` falhar, aparece uma notificação. Os complementos entram na paleta (grupo Complementos), no Diagnóstico (com a origem) e em Preferências › Barra, onde podem ser escondidos (sem a opção "Mais"). `ronda.addons.list()` e `ronda.API_VERSION` (1) completam a parte estável para integrações, descrita na referência para desenvolvedores.
- O Atalaia passa a usar o menu Complementos para o botão dele (PR no repositório do Atalaia). Com um Atalaia anterior, o botão continua na barra, como antes.

## 0.17.7 — 04/12/2026
- **Eliminação de discussões de usuário**: eliminar ou propor a eliminação de uma discussão de usuário só é possível quando ela é uma subpágina ("Usuário(a) Discussão:Fulano/ArquivoErrado") ou quando o usuário não existe. Na discussão principal de uma conta existente ou de um IP, Eliminar e Propor eliminação (rápida, semirrápida e consenso) somem; abertos por outro caminho, avisam e não abrem. Antes, Eliminar ficava fora de todas as discussões de usuário, e propor valia em todas. O dono é o da página (`wgRelevantUserName`), não o autor de um diff. No Lote, as discussões principais de contas existentes (consultadas na API) ou de IPs saem da lista de eliminação, com aviso; se a consulta falhar, nenhuma discussão principal é eliminada. Regra em `ronda.isKeptUserTalk` / `ronda.keptUserTalk`, aplicada por `ronda.lockedFor` aos módulos de `ronda.DELETION_MODULES`.
- **Fila ER**: o sinal "sem aviso ao criador" só aparece nas regras em que o aviso é obrigatório (sem `warn` no catálogo). Nas opcionais (C1, D1, D2, P1, R1, R2, G1, G4) e na G7, que não tem aviso, a falta não é apontada; quando há aviso, "aviso numa discussão de usuário" continua aparecendo em qualquer regra.

## 0.17.6 — 04/12/2026
- **Botão de fechar das janelas**: o ✕ saía pela borda direita da barra de título. O botão usa `font-size: 0` para esconder o texto "Close" do jQuery UI, e a largura estava em `em` (`flex: 0 0 2.8em`), o que dava 0. A largura agora é em px (38 px). O mesmo acontecia nos temas Listrado e Relevo, cujos botões próprios também mediam em `em`; passaram a px.

## 0.17.5 — 04/12/2026
- **Reverter é patrulhar**: toda reversão ou desfazimento do Ronda marca como patrulhadas as edições desfeitas, para quem pode patrulhar. Vale para o diálogo Reverter (todas as edições entre a versão restaurada e a atual), os links rápidos e o Reverter várias (as edições seguidas do usuário revertido) e o link restaurar (as edições depois da versão restaurada). A marcação é feita por `revid` (`ronda.patrolRevisions`), com a etiqueta; edição já patrulhada ou fora das mudanças recentes não é erro.
- Sai a caixa "Marcar a edição como patrulhada" do Reverter, que só aparecia quando o diff tinha o link de patrulha e marcava só a edição dele, e com ela a opção `revert.patrol` das preferências.

## 0.17.4 — 04/12/2026
- **Etiqueta também nas patrulhas**: marcar como patrulhada (ao reverter, ao marcar uma página nova e no Informações) não passava por `ronda.params` e saía sem a etiqueta `Ronda`. Agora sai com ela, como as demais ações.
- Documentação alinhada com a etiqueta: a referência para desenvolvedores (Rastreável e a configuração) e o roteiro (etiqueta criada, decisão de rastreio, itens já feitos: Próxima e Minhas propostas); na página principal, o texto do sufixo antigo no passado.

## 0.17.3 — 04/12/2026
- **Etiqueta "Ronda"**: as edições e ações do Ronda passam a levar a [etiqueta](https://pt.wikipedia.org/wiki/Especial:Etiquetas) `Ronda` (`ronda.config.tag`), e o sufixo `(via [[User:Little Sunshine/Ronda|script]] #Ronda)` sai dos resumos (`summarySuffix: ''`). Os dois continuam fixos, fora das preferências. As ações podem ser acompanhadas nas mudanças recentes e nos registros, com o filtro de etiqueta.
- **Documentação**: a seção Transparência mostra as ligações para as mudanças recentes e os registros com a etiqueta, uma lista das alterações dos últimos 30 dias e as [estatísticas de uso no lsbunkr](https://home.lsbunkr.org/ronda/); a navegação ganha a ligação para as estatísticas, e o logotipo leva à página principal.

## 0.17.2 — 03/12/2026
- **Informações do usuário › Verificação**: linha nova com o caso em Wikipédia:Pedidos a verificadores/Caso/<nome>, se houver, marcado como "caso aberto (desde 29 de novembro de 2026)" ou "caso encerrado". Aberto é o caso listado em "Investigações em andamento" na página principal dos pedidos, porque a página do caso não marca a situação. A linha também mostra quantas páginas estão em "!Fantoches de <nome>" e "!Fantoches suspeitos de <nome>", com ligação para cada categoria. Faixas de IP ficam de fora.
- **Informações pela paleta de comandos**: com o painel de um usuário aberto, pedir pela paleta (Ctrl+K) as Informações de outro só fechava o painel. Ele era guardado só pelo nome ("info") e, já montado, apenas alternava. Agora cada painel guarda o alvo (página e usuário), e um alvo diferente refaz o painel e o mostra. O mesmo alvo continua abrindo e fechando.

## 0.17.1 — 03/12/2026
- **Filas de pedidos**: a detecção de pedido aberto ou respondido passa a ser a do AssistenteEncerramentos. Cada pedido é uma seção de nível 2; está respondido quando, logo depois do título (sem contar comentários), começa por {{Respondido|…}} ou {{Respondido2|…}}. Títulos dentro de comentários, `<nowiki>`, `<pre>` e `<syntaxhighlight>` não contam, e subseções (===) ficam dentro do pedido. A lista de predefinições de resposta (`ronda.catalog.requestClosed`) sai. Pedidos sem assinatura também entram, no fim da fila. A data vem da primeira assinatura, nos dois formatos da pt.wiki ("10h00min de 2 de março de 2026 (UTC)" e "10:00, 2 mar. 2026 (UTC)"), e títulos com {{u|Fulano}} aparecem como "Fulano".
- **Nova fila Notificações de incidentes** (quem pode bloquear), desligável em Preferências › Filas. A caixa das preferências gravava `adminQueues.incidents`, que a fila não lê; agora grava `adminQueues.incident`.

## 0.17.0 — 03/12/2026
Nova série, a partir do mapa de histórias por cargo.

**Patrulha e reversão**
- **Já revertido**: antes de reverter, o Ronda confere se a edição mais recente é uma reversão de outra pessoa (etiquetas do MediaWiki) feita depois das edições do usuário. No Reverter, o diálogo mostra "Já revertido por X (há N)"; nos links rápidos, a reversão não acontece e o motivo aparece no lugar dos links.
- **Atalhos no diff**, com Alt+Shift como os do MediaWiki: 1 Reverter, 2 reverter como vandalismo (link rápido), A Avisar, B Bloquear, 3 Informações, 4 Próxima da fila. As teclas A, B e os números não colidem com os atalhos do MediaWiki. Mudam (ou se desligam) em Preferências › Barra, e a dica de cada botão mostra o seu atalho. Não valem dentro de campos de texto nem com uma janela aberta.
- **Notificação de vandalismo com os diffs**: a notificação feita pelo Avisar (depois do terceiro aviso) e a do Pedido › Vandalismo levam as edições do usuário revertidas nos últimos 7 dias (etiqueta "revertida"), até 10, como "Edições revertidas: [[Especial:Diff/…|1]], …". No Pedido, dá para desmarcar.

**Eliminação**
- **Filas › Minhas propostas**: as páginas que você propôs pelo Ronda para ER, ESR ou consenso, com a regra, a data e o desfecho (eliminada, em análise, mantida), com filtro por desfecho. O registro fica na conta (opção `userjs-ronda-propostas`), não no navegador; guarda até 100 propostas dos últimos 180 dias. Nada é registrado no modo de simulação.
- **Fila Eliminação rápida com sinais**: em cada página, se já foi eliminada antes (com o registro), se há aviso numa discussão de usuário (ligação para a página) ou não, e se a discussão da página fala em impugnação.
- **Recusar ER** (para quem pode eliminar, em páginas com ER): retira a marcação com o motivo no resumo, avisa quem marcou (marcado por padrão) e, se escolhido, abre em seguida a proposta de ESR ou de consenso para a mesma página. Funciona também no formulário de edição.

**Administração**
- **Filas de pedidos sem resposta**: Pedidos de proteção (quem protege), Pedidos de restauro (quem restaura) e Notificações de vandalismo (quem bloqueia). Cada item é uma seção com assinatura e sem predefinição de resposta ({{Feito}}, {{Não feito}}, {{Respondido}}…, lista em `ronda.catalog.requestClosed`), dos mais antigos para os mais novos, com o link para a seção. Desligáveis em Preferências › Filas.
- **Bloquear**: para um bloqueio novo, a duração vem sugerida e já escolhida pelo número de bloqueios anteriores, numa escada por tipo de conta (IP: 31 h, 1 semana, 1 mês…; conta: 1 dia, 1 semana, 1 mês, indefinido). Um botão **Prazo indeterminado** dispensa procurar "indefinido" no menu. Reversores continuam limitados a 24 h, sem o botão.
- **Proteger**: sem proteção de edição em vigor, o nível (o último usado, ou o primeiro acima de "todos") e a duração (pela escada de proteções anteriores) vêm sugeridos.
- **Ocultar** (quem pode ocultar revisões, no diff): oculta o conteúdo, o resumo ou o nome da versão nova; supressores também podem suprimir. Motivos de MediaWiki:Revdelete-reason-dropdown.

**Estatutos e investigação** (painel Informações do usuário)
- **Estatutos**: quem pode atribuir ou remover algum grupo vê "estatutos" nas ações. O diálogo mostra só os grupos que a sua conta pode alterar (os outros, travados), confere antes de gravar se os estatutos mudaram desde que abriu e deixa a mensagem de boas-vindas ao estatuto na discussão ({{Novo reversor}}, {{Novo autorrevisor}}…). Se só a mensagem falhar, os estatutos ficam e aparece um aviso. Mesmo modelo do AssistenteDeEstatutos.
- **Investigação** (verificadores): "adicionar à investigação" guarda a conta neste navegador (até 10). Com contas guardadas, **abrir** leva à Especial:Investigate já com elas, sem justificativa.

**Para desenvolvedores**: `ronda.shortcuts`, `ronda.proposals`, `ronda.reverted`, `ronda.revert.alreadyReverted`, `ronda.blockSuggest`, `ronda.protectSuggest`, `ronda.rights`, `ronda.investigation`, `ronda.ui.radios` e `ronda.saveOption`; catálogo: `requestQueues`, `requestClosed`, `groupMessages`, `blockLadder`, `protectLadder`.

## 0.16.3 — 03/12/2026
- **Botão Mais**: ficava cerca de 1 px mais alto que os outros botões da barra. A seta ▾ vem de outra fonte, mais alta, e aumentava a linha do texto. Agora a seta fica num elemento próprio, com altura de linha zero, e o botão tem a mesma altura dos demais. Ao abrir e fechar, só o texto muda ("Mais ▾" / "Menos ▴").

## 0.16.2 — 03/12/2026
- **Aviso ao criador na ER**, por regra:
  - **obrigatório** nas regras que já avisavam (A2–A6, U1, U2, P2, F1, G2, G3, G5 e G6): só se escolhe o modelo ({{Aviso-ER}} ou {{Aviso-não remova}}), sem "Não avisar";
  - **opcional e marcado** em C1, D1, D2, P1 e R1, e **opcional e desmarcado** em R2 e G1 (antes, essas regras técnicas não avisavam);
  - **opcional e desmarcado** em G4 (o criador está bloqueado ou banido);
  - **sem aviso** em G7 (a eliminação foi pedida pelo próprio autor).
  Os critérios do criador continuam valendo: não avisa você mesmo, páginas vindas de moção nem IPs que criaram a página há mais de 24 horas.

## 0.16.1 — 03/12/2026
- **Informações › Recriação**: o motivo da eliminação anterior aparecia em wikitexto cru (com `[[WP:ESR|…]]` e os colchetes). Agora vem como na Situação: com as ligações clicáveis, como o MediaWiki mostra no registro.

## 0.16.0 — 02/12/2026
- **Integração com o [Atalaia](https://github.com/eduardogott/Atalaia)**, a patrulha de mudanças recentes em tempo real (no estilo do Huggle e do RTRC). Cada ferramenta continua funcionando sozinha; com as duas instaladas:
  - a barra do Ronda ganha o botão **Atalaia**, que abre a fila de edições numa faixa logo abaixo da barra, em qualquer página;
  - na tela do Atalaia (Especial:Página em branco/Atalaia), os botões do Ronda valem para a edição em análise (página, versões e usuário, como num diff): como ícones na barra do Atalaia, escolhidos e ordenados lá, ou com a própria barra do Ronda;
  - o Avisar do Ronda pode substituir o diálogo de avisos do Atalaia. Os níveis de aviso são reconhecidos entre as duas ferramentas, que usam os mesmos resumos e a mesma marca oculta;
  - o que é revertido ou avisado pelos botões do Ronda na tela do Atalaia entra na sessão, nas estatísticas e na sugestão de proteção do Atalaia.
- Para desenvolvedores: `ronda.mountToolbar( $container, ctx )` monta a barra dentro de outra ferramenta, para o contexto de `ronda.contextFor( { page, ns, oldId, newId, user } )`; `ronda.useContext( ctx )` troca o contexto dos módulos; um módulo registrado depois que a barra ficou pronta aparece sem recarregar a página (`ronda.refreshToolbar()`, chamado por `registerModule`); em `ronda.HOST_PAGES` (hoje, Especial:Página em branco/Atalaia) a barra não vai para o topo; toda edição ou reversão gravada dispara o hook `ronda.saved`. `ronda.renderToolbar( place )` aceita onde pôr a barra; nas demais páginas, nada muda.

## 0.15.4 — 03/12/2026
- **ESR vencidas**: a fila deixava de fora a subcategoria do dia. Com "3 de dezembro", as páginas só entravam no dia 4, como se ainda fosse dia 2. O prazo se esgota à 00:00 UTC do dia da subcategoria, e a partir daí as páginas entram na fila. No Brasil, isso acontece às 21h (horário de Brasília) do dia anterior. No Informações e no Impugnar, esse dia aparece como "vencida hoje (03/12)".

## 0.15.3 — 02/12/2026
- **Informações › Ligações**: o painel dizia "sem item no Wikidata" para páginas que têm item. Ele lia só as propriedades da página na wiki, que só registram o item quando a página é reprocessada. Agora, sem o item ali, o Ronda confere no próprio Wikidata qual item está ligado à página. Se houver, mostra o item com "a página ainda não registrou o item; purgar". Se não houver, mostra "sem item ligado no Wikidata (procurar)", com uma busca no Wikidata para achar um item que exista sem a ligação.

## 0.15.2 — 02/12/2026
- **Novidades no meta-painel**: só as da série atual (hoje, 0.15.x), com um link para o histórico de versões quando há séries anteriores. Ao sair a 0.16.0, as da 0.15 saem do meta-painel sozinhas. A faixa automática continua mostrando todas as versões ainda não vistas.

## 0.15.1 — 02/12/2026
- **Prazo da ESR**: a data da subcategoria (como "!Páginas para eliminação semirrápida/3 de dezembro") é o dia em que o prazo vence, não o da marcação. O Ronda somava mais 7 dias: uma ESR marcada em 26/11 aparecia como "vence em 10/12" em vez de 03/12. A fila **ESR vencidas** usa a data corrigida.
- **Impugnar ESR**: o topo do diálogo não mostra mais a data do prazo (o parâmetro `1=3 de dezembro` da predefinição) como se fosse a justificativa.

## 0.15.0 — 02/12/2026
- **Próxima**: ao abrir um item das Filas, a fila fica guardada na aba; na página do item, o botão **Próxima (3/10) ›** leva ao seguinte. Em outra página o botão some, e ele vale por 2 horas.
- **Reverter várias**: nas contribuições de um usuário, um botão lista as edições dele que ainda são a versão atual, todas marcadas, para escolher e reverter de uma vez (tipo "reverter" ou "vandalismo", comentário opcional), com progresso. O **reverter todas no topo** do Informações passou a abrir este mesmo diálogo e agora vale para qualquer um que possa editar; antes era só reversão rápida, para reversores.
- **Conta experiente**: os links rápidos pedem confirmação antes de reverter quem tem 1000 edições ou mais, ou o direito de reverter (*Preferências › Patrulha*; 0 desliga).
- **Escalonamento**: se o usuário já recebeu o terceiro aviso de alguma série na janela, o Avisar mostra no topo uma faixa com **Bloquear** (quem pode) ou a ligação para notificar o vandalismo.
- **Prazo da ESR**: no Informações (Situação) e no Impugnar, "vence em 08/12 (faltam 3 dias)" ou "vencida há 2 dias", pela subcategoria datada e um prazo de 7 dias. Para quem pode eliminar, a fila **ESR vencidas** traz as páginas das subcategorias com o prazo esgotado, as mais antigas primeiro, com filtro por data (desligável em *Preferências › Filas*).
- **Rascunho automático** em Consenso, ESR, Pedido, Impugnar e Informar erro: o texto fica guardado no navegador por 7 dias enquanto você digita e volta se a janela fechar ou a página recarregar. Some ao concluir; há **Descartar** na notificação.
- **Impugnar ER/ESR**:
  - funciona também no formulário de edição: tira a marcação da caixa de texto, junta o resumo, e o aviso e o tópico só saem depois de publicar;
  - quem mudou o texto da marcação depois dela (por exemplo, para endossá-la) aparece com a opção de ser avisado (desmarcada).
- **Links rápidos** também em *Especial:Contribuições de IP* (contas temporárias de um IP, com o autor de cada linha) e em *Especial:Contribuições globais* (só as linhas deste wiki).
- **Diagnóstico** (meta-painel e Ctrl+K): como o Ronda foi carregado, os arquivos executados e os que falharam (com o erro), módulos registrados e disponíveis, erros recentes, simulação e a versão publicada (pelo resumo da última edição de Ronda-core.js), com **Forçar atualização** quando a sua estiver atrás. O **Informar erro** passa a levar o estado do carregamento e a versão publicada.
- **Novidades por versão**: cada novidade tem a versão; o meta-painel as agrupa, com as não lidas destacadas, e a faixa automática mostra só as versões que você ainda não viu.
- Temas atualizados para os novos elementos.

## 0.14.2 — 02/12/2026
- **Atualizar o Ronda**, no meta-painel e na paleta (Ctrl+K): baixa de novo todos os arquivos do Ronda, sem o cache do navegador e nos mesmos endereços que o carregador usa, e recarrega a página. Depois avisa se a versão mudou (por exemplo "0.14.1 → 0.14.2") ou se continua a mesma, lembrando que uma versão recém-publicada pode levar alguns minutos para passar pelos servidores de cache da Wikimedia.

## 0.14.1 — 02/12/2026
- **Impugnar ER/ESR**: na ER, o diálogo não mostra mais a orientação da ESR (WP:ESR-IMP e a recomendação de levar a consenso) e liga para as regras de eliminação rápida. **Avisar quem propôs** passa a vir desmarcado. "Discussão do artigo" virou "discussão da página", porque o botão também aparece fora dos artigos.
- **Reversão rápida nas contribuições**: os links [reverter | +comentário | vandalismo] em *Especial:Contribuições* (relatado com uma conta temporária) podiam falhar com "a página não tem revisões", enquanto pelo diff funcionava. Agora a página é identificada pelo número da revisão da linha (`data-mw-revid`), com o título do link só como plano B. Quando a página não é encontrada, a mensagem diz qual título foi procurado.

## 0.14.0 — 01/12/2026
- **Impugnar ER/ESR** ([WP:ESR-IMP](https://pt.wikipedia.org/wiki/WP:ESR-IMP)): em páginas marcadas para eliminação rápida ou semirrápida, o botão **Impugnar ER** ou **Impugnar ESR** mostra a marcação (regra ou justificativa, quem marcou e quando) e tira a predefinição, com a justificativa (obrigatória) no resumo. Opções: **avisar quem propôs** (marcada) e **publicar a justificativa na discussão do artigo** (desmarcada). Se você não editou a página desde a marcação, o diálogo lembra que a política recomenda considerar a eliminação por consenso. Quem fez a proposta vê **Retirar**, com motivo opcional. Tem **Prévia**, e a remoção mexe só na marcação, inclusive dentro de `<noinclude>` e com predefinições nos parâmetros.
- As novidades do meta-painel recomeçam nesta versão.
## 0.13.2 — 01/12/2026
- **Páginas blindadas**: na página principal da Wikipédia não aparecem Eliminar, Propor eliminação, ER, ESR, Consenso, Mover, #R e Desligar. A lista é da própria ferramenta (`ronda.LOCKED`) e não pode ser alterada nas preferências nem pelo common.js. Mesmo por outro caminho, o Ronda não elimina nem move uma página blindada: o Lote as tira da eliminação e avisa quais foram.

## 0.13.1 — 30/11/2026
- **Reversão rápida**: os links agora são **[reverter | +comentário | vandalismo]**, como o [Reverter] [+Comentário] do DiffTools. O **+comentário** pede um comentário (obrigatório), que vai no resumo, e absorve o antigo "reverter (BF)": **Edição de boa-fé** virou uma opção do diálogo, marcada por padrão e lembrada no navegador. Sem ela, vai o resumo padrão com o comentário entre parênteses. "reverter (vandalismo)" passou a se chamar só **vandalismo**.
- **PetScan**: além das consultas de manutenção e tamanho, sem item no Wikidata, sem imagem, criadas nos últimos 7 ou 30 dias e sem edição há mais de 1 ou 5 anos, em grupos. No alto do painel, a profundidade das subcategorias (de só esta a 5 níveis), os domínios (artigos, artigos e anexos, categorias ou todos) e os redirecionamentos, valendo para todas as consultas. Os links passam a usar o endereço atual da ferramenta (`petscan.wmcloud.org`).
- A 0.13.0 saiu com a versão do núcleo ainda em 0.12.4, e a construção a recusou (nada foi publicado na wiki); com esta, o tema Codex chega à wiki.

## 0.13.0 — 30/11/2026
- Tema **Codex (wiki moderna)**: a barra e as janelas com o desenho dos componentes da interface atual da Wikipédia (Vector 2022 e Minerva). Na barra, botões discretos em negrito e o painel aberto marcado como botão ligado, sem a aba escura; nas janelas, título grande, sombra, campos cuja borda acende em azul no foco, grupos sem moldura, rodapé branco com o botão principal em azul e o perigoso em vermelho, abas das preferências sublinhadas, paleta de comandos, menus de sugestão, dicas e barra de progresso no mesmo desenho. As cores vêm das variáveis do Codex que a própria wiki define, então o tema acompanha os modos claro e escuro. É só aparência: tudo continua sendo jQuery UI.

## 0.12.3 — 30/11/2026
Correções da auditoria de coerência da 0.12.2 (fases 1 e 2).
- **Formulário de edição**: os avisos ao criador e os registros de Manutenção e ER marcadas no formulário só são enviados depois de a edição ser publicada com sucesso (antes iam ao clicar em Publicar, mesmo que um filtro ou conflito barrasse o salvamento). Ficam guardados na sessão e rodam na página que abre depois do salvamento. Com Manutenção e ER na mesma edição, o formulário é enviado uma vez só.
- **Erros da API**: em qualquer processo em etapas (Avisar, Reverter, ER, ESR, Consenso, Mover, Lote, Desligar), um erro sem texto próprio do Ronda aparece com a mensagem localizada do MediaWiki, e não mais com o código (`protectedpage`, `badtoken`…).
- **Confirmações**: a do Lote (e a do Eliminar quando a página mudou) passam a ser diálogos como os demais, em vez da caixa do navegador.
- **Aviso ao criador**: um critério só para todos os módulos (a Manutenção usava outro): não avisa quem usa o Ronda, IP só nas primeiras 24 h, e redirecionamento deixado por moção não tem criador a avisar.
- **Reverter todas no topo**: o resumo é preenchido como nas demais reversões; um modelo pessoal com `$1` ou `$3` não fica mais com o `$1` literal.
- **Temas**: os temas próprios passam a cobrir o que entrou da 0.9 à 0.12 — selos "!", paleta de comandos, abas das preferências, filtro por origem das filas, prévia das Filas, tabela de filtros de abusos, histórico de ações e os botões dentro das janelas —, com as cores de cada tema (antes, nos temas escuros, as abas e a seleção da paleta ficavam com as cores padrão).
- **Pré-carregamento**: o painel Informações passa a ser carregado ao passar o mouse no botão, e não mais em toda página; *Preferências › Geral* permite carregar sempre ou nunca.
- Interno: o Eliminar ganhou o id `eliminar` (a chave da barra não muda) e um id repetido passa a avisar no console; o Ronda carregado duas vezes (script de usuário e gadget) não monta outra barra; execução em etapas, gravação de opções, confirmação, resumo de reversão e utilitários de texto num caminho só (`ronda.ui.runner`, `saveOption`, `ronda.ui.confirm`, `ronda.revertSummary`, `ronda.util`).

## 0.12.2 — 29/11/2026
- **Detectar VDA**: quando nenhuma fonte foi de fato comparada (por exemplo, a ferramenta não conseguiu ler os links externos da página), o resultado diz isso e oferece **buscar na web**, em vez de "0% — sem indício de cópia".

## 0.12.1 — 29/11/2026
- **Pedidos de desbloqueio com as subcategorias**: a fila passa a trazer também as páginas das subcategorias de pedidos de desbloqueio (como a dos usuários renomeados aguardando nova análise), cada uma com a origem, e um filtro por origem no topo, com a contagem de cada uma.
- **Preferências em abas**: Geral, Patrulha, Vigilância, Filas, Eliminação e outros e Barra, cada uma com uma frase de ajuda, e uma busca que procura em todas as abas de uma vez. Nenhuma opção saiu.
- **"!" visto uma vez, visto em todo lugar**: o que já foi visto nas filas com "!" (Eliminação rápida, Pedidos de desbloqueio) e nas ocorrências dos filtros com alerta fica guardado na conta, não no navegador. Aberto num dispositivo, não volta com "!" em outro, e uma ocorrência já avisada num dispositivo não gera notificação de novo em outro. A consulta dos alertas relê esse estado a cada minuto.
- **Novidades religáveis**: quem escolheu "Não mostrar mais" pode voltar a ver as novidades depois das atualizações (e as boas-vindas) pelo meta-painel, na hora, ou em *Preferências › Geral*.

## 0.12.0 — 29/11/2026
- **Paleta de comandos**: **Ctrl+K** (Cmd+K no Mac) abre uma busca com tudo o que o Ronda faz na página atual: os botões disponíveis (inclusive os do menu Mais e os escondidos da barra), as filas, Desfazer, preferências, meta-painel, simulação, documentação, Informar erro e os temas. A busca ignora acentos, os comandos mais usados sobem, ↑↓ escolhem e Enter executa. Dentro de campos de texto e editores o atalho fica com eles (lá, Ctrl+K insere ligação). O atalho é editável em *Preferências › Barra* (ex.: Ctrl+/, Alt+K; vazio desliga), e a paleta também abre pelo meta-painel, em **Comandos…**. Ela também age sobre o que você digita: **Usuário:Nome** ou um IP (ir, contribuições, Informações sem sair da página, avisar, bloquear), o começo de um título (sugestões da busca da wiki, com ir, Informações e, para administradores, eliminar e proteger) e números (revisão ou filtro de abusos).
- **Fila Alertas com ações**: cada ocorrência ganha **diff**, **reverter** (nas edições gravadas, partindo da versão anterior à ocorrência), **avisar** e, para quem pode bloquear, **bloquear**, sem sair da fila.
- **Guerra de edições**: o Informações ganha a linha **Reversões (24 h)**, com as reversões de cada usuário na página nas últimas 24 horas (pelas etiquetas de reversão do MediaWiki), em destaque a partir de três. No Avisar, quem reverteu três vezes ou mais na página ganha um aviso no topo, e o aviso **Guerra de edições** vem destacado como sugerido.
- **Filas de administração**: **Eliminação rápida** passa a listar as marcadas há mais tempo primeiro, com a regra e a idade da marcação; nova fila **Pedidos de desbloqueio** (para quem pode bloquear), também dos mais antigos para os mais novos. As duas mostram **!** quando há item novo desde a última vez que foram abertas e podem ser desligadas em *Preferências › Filas*.
- **Histórico de ações**: as últimas 50 ações gravadas pelo Ronda neste navegador, com ligações, no meta-painel e na paleta. Não expira como o Desfazer; nada é registrado na simulação.
- Sai o modo de teste (temporário, pelo console). Repositório: o GitHub Actions passa a rodar no Node 24.
- **Detectar VDA na própria página**: no Informações e no Propor eliminação, a linha Detectar VDA consulta a API do detector de cópia (`copyvios.toolforge.org/api.json`) e mostra a maior semelhança encontrada ("82% — cópia suspeita", a partir de 75%; "cópia possível", a partir de 40%), com link para a mesma consulta no detector, a fonte e quantas fontes foram comparadas. **verificar** usa só os links externos do artigo, sem gastar a cota de buscas da ferramenta; **buscar na web** também usa o buscador (cerca de mil buscas por dia, para todas as wikis); **relatório completo** abre o detector, como antes. Nada é consultado sem clique, uma verificação por vez, e o resultado fica guardado na sessão. No Informações, cópia suspeita ou possível ganha o atalho **propor eliminação**. Cada resultado traz a atribuição: "via [Earwig's Copyvio Detector, de The Earwig](https://copyvios.toolforge.org/)".

## 0.11.0 — 29/11/2026
- **Filas › Alertas**: fila própria para os filtros com alerta (só aparece quando há algum), com as ocorrências recentes, inclusive as impedidas, cada uma com o filtro (número e descrição, ligado ao registro), o resultado e a hora. Mostra **!** enquanto houver ocorrência nova; abrir a fila tira esse selo e o do botão Filas (antes, bastava abrir as Filas). O **ver na fila** das notificações abre direto essa fila.
- **Monitorar este filtro**: na página de um filtro (*Especial:Filtro de abusos/número*), um botão liga o alerta daquele filtro, sem passar pelas preferências e sem recarregar; com o alerta ligado, vira **Deixar de monitorar**.
- Histórico de versões na wiki: o negrito com código dentro (como em **Páginas novas sem `<ref>`**) e o itálico passam a virar a formatação da wiki.

## 0.10.1 — 28/11/2026
- **Avisar com usuário bloqueado**: o diálogo mostra no topo o bloqueio ativo (total ou parcial, até quando ou sem prazo, quem bloqueou e o motivo; para IPs, também o bloqueio de um intervalo que inclui o IP). Ao enviar, o Ronda pede confirmação, com o prazo do bloqueio: **Enviar mesmo assim** ou **Cancelar**. As notificações de bloqueio e o Vandalismo repetido não pedem essa confirmação (campo `blocked` do catálogo).
- **Avisar com conta experiente**: com mais de 5000 edições, uma nota diz que um aviso padronizado provavelmente não surtirá efeito. O limite fica em *Preferências › Avisos* (0 desliga).
- **Páginas novas pequenas** (a fila que já existia em Filas): ao carregar, confere o tamanho atual de cada página e deixa de mostrar as que já foram ampliadas até o limite ou além depois de criadas (por exemplo, criadas vazias por engano e depois preenchidas), assim como as que viraram redirecionamento ou foram eliminadas. Quando o tamanho mudou, a linha mostra o de agora.

## 0.10.0 — 28/11/2026
- **Filtro de abusos com descrição**: a fila Filtro de abusos mostra cada filtro como "número: descrição", não só o número.
- **Escolher filtros pela descrição**: em *Preferências › Filas*, um botão abre a lista de todos os filtros (`list=abusefilters`), com número, descrição e marcas (privado, protegido, suprimido, desativado), busca e duas colunas: **Fila** (os mostrados na fila) e **Alerta**. No topo, o que a conta vê no registro, pelos direitos: filtros públicos, privados, protegidos, suprimidos, registros ocultos e detalhes privados (IP). Filtros cujo registro a conta não vê (a API esconde o número de ocorrências deles) ficam esmaecidos e desabilitados, com o motivo na dica.
- **Alertas**: com filtros em *Filtros com alerta*, o Ronda consulta o registro deles a cada minuto, só com a aba visível. Ocorrências novas geram uma notificação (filtro, usuário, página e **ver na fila**) e um selo **!** no botão Filas, que some ao abrir as Filas. A primeira consulta só marca o ponto de partida; cada ocorrência é avisada uma vez, mesmo com várias abas.

## 0.9.0 — 28/11/2026
- **Sessão expirada**: todo pedido à API leva `assert: 'user'`. Se você sair da conta em outra aba ou a sessão vencer, nenhuma edição, aviso ou reversão é gravada deslogada (como IP ou conta temporária); o Ronda avisa para entrar de novo e repetir a ação.
- **Vigilância por tempo determinado**: em *Preferências › Vigilância* (seção nova, que também recebe a opção "Páginas editadas"), cada tipo de ação tem o seu prazo: reversões, avisos e notificações, marcações, propostas de eliminação, pedidos e Mover/Restaurar/Desligar (sem prazo, 1 semana, 2 semanas, 1 mês, 3 ou 6 meses). Usa o `watchlistexpiry` da API. Uma página que já é vigiada sem prazo, ou por mais tempo, continua como está. O padrão é sem prazo, como antes.
- **Eliminação rápida em artigo antigo**: o formulário mostra no topo um alerta quando o artigo existe há pelo menos um ano ou tem pelo menos três interwikis, com a data de criação, a idade, o número de interwikis e o link para o histórico, lembrando que, se o problema for vandalismo ou uma edição recente, o melhor costuma ser restaurar uma versão anterior. Os dois limites ficam na seção nova *Preferências › Eliminação rápida* (0 desliga cada critério). A consulta é feita com o formulário já aberto, sem atrasá-lo.
- **Barra personalizável**: em *Preferências › Barra* (seção nova), cada botão tem as setas ▲ ▼ para mudar a ordem e um menu para escolher onde fica: na barra, no menu **Mais** ou escondido. O **Mais ▾**, no fim da barra, mostra e esconde os botões guardados nele. As ações administrativas têm uma lista própria (continuam à direita) e só aparecem para quem tem as permissões. **Voltar à barra padrão** desfaz as escolhas. Com a ordem padrão, nada é guardado, para que as mudanças futuras na ordem padrão continuem valendo.
- **Filas › Grandes remoções**: edições recentes no domínio principal que tiraram pelo menos 2000 bytes, com a porcentagem da página que saiu. Ficam de fora as reversões e as edições já desfeitas; para quem pode patrulhar, só as de quem não é autopatrulhado. O limite fica na seção nova *Preferências › Filas*.
- **Filas › Filtro de abusos**: edições recentes que dispararam o filtro de abusos e foram gravadas (as impedidas ficam de fora), uma por linha, com os filtros que dispararam e a ligação para cada ocorrência. Os números dos filtros que entram na lista ficam em *Preferências › Filas* (vazio = todos).
- **Filas › Páginas novas pequenas**: páginas novas no domínio principal, sem os redirecionamentos, com menos de 1000 bytes; para quem pode patrulhar, só as ainda não patrulhadas. O tamanho fica em *Preferências › Filas*.
- **Filas › Páginas novas de contas novas**: páginas novas no domínio principal criadas por contas registradas há até 30 dias e com até 100 edições, com a idade da conta e o número de edições em cada linha; para quem pode patrulhar, só as ainda não patrulhadas. Os dois limites ficam em *Preferências › Filas*.
- **Filas › Páginas novas sem `<ref>`**: páginas novas no domínio principal cujo texto atual não tem nenhuma tag `<ref>`, sem as eliminadas, as que viraram redirecionamento e as já marcadas para eliminação; para quem pode patrulhar, só as ainda não patrulhadas.

## 0.8.0 — 27/11/2026
- **Avisar** e **Reverter**: se a discussão do usuário está na [[:Categoria:!Usuários com nomes impróprios notificados]], os avisos do grupo Nome impróprio aparecem esmaecidos, com "já notificado" no rótulo e a categoria na dica; continuam selecionáveis, para renotificar se for preciso. A verificação vai na mesma consulta que já carregava a discussão. Outras categorias podem ser acrescentadas em `ronda.catalog.notifiedCategories`, indicando os grupos de avisos que cada uma afeta.

## 0.7.25 — 27/11/2026
- **Informações › Recriação**: o selo **!** no botão Informações só aparece quando a recriação ainda não foi patrulhada (para quem não vê a patrulha, quando foi recriada nos últimos 30 dias). O painel repete o selo na linha Recriação e diz o motivo, também na dica do botão; recriações antigas continuam listadas, sem destaque. Restauros no registro não são mais tomados por eliminações.
- **Informações › Ligações**: "órfã" e os afluentes do domínio principal só para artigos.
- **Semirrápida**: assunto **Organização**, com `{{ESR-organização}}` (justificativa no parâmetro 2).
- **Temas**: o texto dos botões das janelas segue a cor do botão; a regra da wiki que pinta de branco o texto dos botões azuis deixava o Salvar ilegível em temas claros, como o Retrô listrado.
- Nota sobre a numeração: da 0.7.1 à 0.7.24, várias versões com funções novas saíram como correção. A partir daqui vale a regra de [docs/desenvolvimento.md](docs/desenvolvimento.md#versões); a próxima função nova abre a 0.8.0.

## 0.7.24 — 26/11/2026
- **Propor eliminação**: um botão só no lugar de ER, ESR e Consenso. O diálogo mostra os tipos que valem para a página, cada um com uma frase de explicação; ao continuar, abre o formulário de sempre do tipo escolhido.
- **Prévia** opcional, como a dos avisos, em Manutenção, Esboço, Redirecionar e nas propostas rápida e semirrápida: mostra o diff do que vai mudar na página, sem gravar nada.
- **Detectar VDA**: link para o detector de cópia (copyvios.toolforge.org) já com a página preenchida, no diálogo Propor eliminação e no painel Informações dos artigos.
- **Informações › Recriação**: quando a página foi eliminada antes da criação atual, o painel avisa com a data e o motivo, e o botão Informações ganha um selo **!** (também no carregamento em segundo plano). Para administradores, lembra de considerar a proteção contra criação se ela for eliminada de novo.
- **Informações › Parecidas**: até três artigos com título parecido, com atalhos para propor fusão ou redirecionar para eles (os diálogos já abrem preenchidos).
- **Informações numa página eliminada**: quem eliminou e quando, o motivo (com as ligações clicáveis), quantas eliminações e restauros constam no registro, quem criou a última versão (pelo registro de criação), link para a discussão de eliminação, se houver, e se ainda há ligações do domínio principal para ela. Para quem vê edições eliminadas: a última edição antes da eliminação e o número de edições e de editores; administradores têm o atalho **restaurar**.
- **Filas**: prévia ao deixar o mouse sobre uma entrada — o diff da edição ou, para páginas novas e marcadas, o começo do texto.
- Tema **Pregão**: mesa de operações, com fita de cotações, setas de alta e baixa nos botões e gráfico no título das janelas (21 temas).

## 0.7.23 — 26/11/2026
- **Temas**: novo campo **Tema** nas preferências, que muda a aparência da barra, dos painéis e das janelas. São 20 opções: **Padrão** (cartão com título), **Ronda original** (a aparência até a 0.7.20, com a barra clara e o jQuery UI puro) e 18 temas próprios — Previsão do tempo, Prova (preto e branco), Passaporte, Volante de aposta, Bula, Bauhaus, Planta baixa, s y n t h w a v e, Brutalismo, Clássico em relevo, Retrô listrado, Terminal, Metrô, Boletim de ocorrência, Ônibus, Web 1.0, Azulejo português e Newton. Só CSS e fontes do sistema, sem imagens, logotipos ou marcas de terceiros; cada tema é um arquivo à parte (`Ronda-tema-<nome>.css`), carregado só por quem o escolhe.
- O tema muda **na hora, sem recarregar a página**: nas preferências, escolher um tema mostra a prévia (e cancelar volta ao anterior); salvar só o tema não recarrega. O meta-painel ganhou um seletor de tema nas opções rápidas.
- A divisória da coluna de ações dos painéis (Informações, meta-painel) fica alinhada com a divisória das ações administrativas da barra, quando as duas estão lado a lado.
- O estilo da barra e das janelas da 0.7.22 passa a valer fora do tema Ronda original; a barra recolhida continua escondendo os botões em qualquer tema.

## 0.7.22 — 26/11/2026
- **Janelas no estilo da barra** ("cartão com título"): o nome Ronda numa aba escura antes do título da janela e um ✕ plano; os grupos (Favoritos, Sugeridas, Fontes e referências…) viram cartões, com traço azul à esquerda nos Favoritos e nas Sugeridas; rodapé cinza com botões planos, o principal em azul e os perigosos em vermelho. Continuam sendo diálogos do jQuery UI, só com outra aparência, e as cores seguem o tema da wiki também no modo escuro (as regras próprias de modo escuro das janelas deixaram de ser necessárias).

## 0.7.21 — 26/11/2026
- **Informações** e **Usuário** viram um só botão, **Informações**, o primeiro da barra, com os dois painéis inteiros: nas contribuições, mostra o do usuário; nas páginas e discussões de usuário, o da página e, abaixo, o do usuário; nas demais páginas, só o da página. O carregamento em segundo plano vale para os dois.
- **Filas › Edições a revisar** usa as pontuações da extensão ORES da própria pt.wiki, numa só consulta, com o mesmo critério dos filtros de Mudanças recentes (antes eram até 300 pedidos ao LiftWing pelo api.wikimedia.org, que está sendo desativado). As de provável má-fé vêm primeiro.
- **Informações › Qualidade**: a estimativa do LiftWing dá lugar à **avaliação automática** pelos critérios do quadro "Parâmetros de qualidade" (incorporada do script QualidadeFeedback): mostra o nível estimado, o que falta para o seguinte e, em **ver critérios**, todos os itens de cada nível. Na versão atual do artigo, referências e imagens são contadas na página exibida; fora dela, no wikitexto. O resultado fica guardado por revisão, e o painel não depende mais do api.wikimedia.org.
- **Barra com cara nova** ("cartão com título"): o nome Ronda numa aba escura à esquerda, botões planos dentro do cartão, ações administrativas à direita em vermelho e o botão do painel aberto marcado em azul. As faixas (Informações, Filas, novidades) abrem dentro do cartão, em fundo branco. No modo escuro, as cores seguem o tema da wiki. Os diálogos continuam como estavam.
- **Manutenção › Sugeridas para esta página**: nos artigos, um painel no topo, como os Favoritos do Avisar, com as marcações que o próprio texto indica e o motivo de cada uma (nenhuma referência, fontes sem notas, seções sem referência, uma só referência, referências só com URL, nenhuma categoria visível, poucas ligações ou texto longo sem seções, sem introdução, ligações para desambiguações). Em biografias de pessoas vivas, sugere as versões BPV. Nada vem marcado.
- **Manutenção › Usadas recentemente**: as últimas marcações aplicadas, salvas na conta.
- **Desfazer**: depois de cada ação que edita páginas, uma notificação mostra o que foi gravado e oferece **Desfazer** (por 10 minutos, também depois de a página recarregar). Desfaz da última edição para a primeira; páginas criadas são eliminadas por quem pode eliminar ou ficam listadas.
- **Resumos de edição** num padrão próprio ("Marcação: {{[[Pre:Sem-fontes|Sem-fontes]]}}", "Eliminação rápida: proposta pela regra R1", "Pedido: proteção — [[Página]]"…), no lugar das frases herdadas. Os resumos dos avisos a usuários não mudam, porque servem para reconhecer o nível dos avisos anteriores.
- **Documentação** apresenta o que o Ronda faz de próprio; a migração do FastButtons e do DiffTools ganhou uma seção à parte.
- Novos nomes: **Listar** passa a se chamar **Filas**, e **#R**, **Redirecionar**.

## 0.7.20 — 25/11/2026
- **Informar erro**: as informações técnicas fazem parte da mensagem; a assinatura vem no fim, depois delas.

## 0.7.19 — 25/11/2026
- **Novidades**: depois de uma atualização, em vez do meta-painel inteiro, abre sozinha uma faixa só com as novidades da versão, com **histórico completo**, **Fechar** e **Não mostrar mais**. Ela aparece uma vez por versão. O nome "Ronda" ganha um selo **novo**, que fica até o meta-painel ou o histórico ser aberto, mesmo que a faixa tenha sido fechada sem ler. Com "Não mostrar mais", a faixa deixa de abrir, mas o selo continua avisando das versões novas.

## 0.7.18 — 25/11/2026
- **Meta-painel**: clicar no nome **Ronda** abre uma faixa com a versão e as novidades dela, opções rápidas (simulação, painéis em segundo plano, links rápidos de reversão), **Preferências…**, documentação, histórico de versões, código no GitHub e **Informar erro**. O link "Preferências do Ronda" sai do menu de ações (continua lá só nas páginas sem barra). O nome também funciona pelo teclado (Enter e Espaço).
- **Informar erro**: formulário que publica o relato numa seção nova de [[Usuário Discussão:Little Sunshine/Ronda]], com informações técnicas opcionais (versão, página, contexto, tema, simulação, navegador e os erros recentes do Ronda).
- **Novidades**: depois de cada atualização, o meta-painel se abre sozinho uma vez, com as novidades da versão. **Não mostrar mais** (também na faixa de boas-vindas) desliga essas faixas de vez. Quem ainda não conhece o Ronda vê primeiro as boas-vindas.
- **Celular**: a barra recolhida se expande pelo nome; recolher fica no meta-painel.

## 0.7.17 — 25/11/2026
- **Informações**: painel reorganizado em tabela, como o Usuário, com novas linhas: **Proteção** (nível e prazo de cada ação, com o registro), **Criação** (quem criou e quando), **Edições** (total, número de editores e de IPs, última edição, edições eliminadas), **Conteúdo** (tamanho, qualidade, estimativa do LiftWing e número de referências), **Manutenção** (marcações presentes), **Ligações** (categorias, afluentes do domínio principal ou aviso de página órfã, outras línguas e item no Wikidata), **Patrulha** (página nova não patrulhada, edições não patrulhadas, com o atalho **marcar como patrulhada**) e **Público** (visualizações dos últimos 30 dias e vigilantes).
- **Usuário** e **Informações**: os dados são carregados em segundo plano logo depois que a página abre (quando o navegador fica ocioso) ou ao passar o mouse no botão, e o painel abre pronto. Abrir e fechar não repete as consultas. Desligável em Preferências ("Carregar em segundo plano…") ou com `prefetch: false`.

## 0.7.16 — 25/11/2026
Correções da auditoria técnica da 0.7.15.
- **Mover** (crítico): eliminar o destino nunca vem marcado. Se o destino não for um redirecionamento de uma edição para a página, a eliminação exige marcar uma segunda caixa, que mostra o título do destino. Enter só move quando o destino está livre, e o Mover não age sobre um destino cuja situação ainda não foi mostrada no formulário.
- **Lote › Proteger**: sem nível pré-escolhido (antes, o padrão removia a proteção); "Remover proteção" é uma opção à parte. Toda ação do Lote pede confirmação com o número de páginas.
- **Bloquear**: reversores só alteram (e removem) bloqueios feitos por eles mesmos; nos demais, só podem acrescentar um bloqueio novo.
- **Consenso**: não abre outra proposta se já existir uma discussão de eliminação não encerrada (por exemplo, com a marcação removida por vandalismo). Encerrada é a discussão com {{Nomeação concluída}} ou na categoria "!Propostas de eliminação encerradas em <ano>"; nesse caso, o arquivamento precisa ser confirmado. Páginas com discussão anterior não entram em propostas conjuntas.
- **Eliminar**: se a página foi editada depois que o diálogo abriu, pede confirmação antes de eliminar.
- **#R** e **Esboço**: a edição é marcada como patrulhada só depois de salva com sucesso.
- Resumos e pedidos: textos com `$` (ex.: nomes de usuário) entram como estão; `}}` solto em observações não quebra mais a predefinição; o campo Página dos avisos também é escapado.
- **Restaurar versão**: com o autor oculto, o resumo não traz mais uma ligação vazia.

## Repositório — 25/11/2026
- Testes automatizados (`npm test`, em `tests/`): funções puras e regressões dos achados de segurança da auditoria, com jsdom, jQuery UI e uma API simulada. Rodam no CI antes de gerar e publicar; se falharem, nada é publicado.
- A publicação na wiki passa a ser um trabalho separado no ambiente `wiki`, que pode exigir aprovação manual.
- O histórico de versões passa a ser publicado em `Usuário:Little Sunshine/Ronda/Changelog`, em wikitexto, e a documentação (`docs/documentacao.wiki`) em `Usuário:Little Sunshine/Ronda`, com a versão da infobox ligada à entrada do histórico. Edições feitas na wiki não são sobrescritas sem confirmação.

## 0.7.15 — 25/11/2026
- **Eliminar**: a observação da marcação {{ER}} (parâmetro 3) é lida por inteiro mesmo quando tem ligações com barra, como `[[WP:FF|fiáveis]]`; antes, o campo Detalhes ficava cortado na primeira barra. A leitura de parâmetros (`ronda.templateParams`) respeita predefinições e ligações aninhadas.
- **ER**: campo **Aviso a mais**, para mandar ao criador, junto da notificação de eliminação e na mesma edição da discussão, um aviso do catálogo (vandalismo, spam, testes…), com os favoritos no topo. Nos avisos em série, o nível pode ser escolhido ou ficar em "nível sugerido", calculado pelos avisos dos últimos dias. Vale também quando a notificação está em "Não avisar" e segue os mesmos critérios de quem pode ser avisado.

## 0.7.14 — 25/11/2026
- **Reversão rápida**: só o link **reverter (vandalismo)** usa a reversão rápida (rollback), para reversores; **reverter** e **reverter (BF)** passam a usar o desfazimento comum, com o resumo correspondente.
- **Usuário**: nova disposição do painel. À esquerda, uma tabela com um tema por linha (Situação, Conta, Bloqueios, Contribuições, Atividade, Avisos, Filtro e, para IPs, Faixa); à direita, uma coluna com **Ações** (avisar, bloquear, reverter todas no topo, eliminar as criadas), **Ver**, **CheckUser** e **IP**. Em telas estreitas a coluna desce para baixo da tabela.
- **Usuário**: linha do **registro do filtro de abusos** nos últimos 30 dias, com o total (link para o registro), quantas foram impedidas (em destaque) ou só avisadas, e **ver ocorrências**, que abre as dez mais recentes com hora, filtro, página e ação.
- **Usuário**: linha **Outras wikis** com os bloqueios locais em outros projetos: cada wiki com a duração e o link para o registro de bloqueios (motivo na dica); com muitas, mostra cinco e "e mais N".
- **Usuário**: contagem de **edições ocultadas** (conteúdo ou resumo) entre as 500 mais recentes, com as suprimidas à parte.
- **Usuário**: o último bloqueio em "Bloqueios anteriores" mostra a duração em português ("3 semanas" em vez de "3 weeks") e o motivo no próprio texto, não só na dica.

## 0.7.13 — 24/11/2026
- **Boas-vindas**: na primeira vez que a barra aparece, uma faixa explica que o Ronda pode ser ajustado nas preferências e onde elas ficam (menu de ações ou, no celular, a própria barra), com os botões **Abrir preferências**, **Documentação** e **Entendi**. Aparece uma vez por conta (opção `userjs-ronda-boasvindas`, gravada mesmo na simulação) e não aparece para quem já salvou preferências.

## 0.7.12 — 24/11/2026
- Observações e campos de avisos (nome impróprio, ER, bloqueio e outros): as barras verticais dentro de predefinições e ligações, como em `{{User|Fulano}}` ou `[[Página|texto]]`, não são mais trocadas por `{{!}}`. Só as barras soltas no texto continuam escapadas.

## Repositório — 24/11/2026
- Repositório reorganizado para ficar público no futuro: código em `src/`, scripts em `ferramentas/`, documentação em `docs/`, pacote de console em `dist/`; `package.json` com `npm run verificar` e `npm run construir`; um único workflow (*Construir*) no lugar dos dois anteriores, com um só commit do robô por push; licença MIT para o código e CC BY-SA 4.0 para os textos ([CREDITOS.md](CREDITOS.md)); guia de contribuição. O código da ferramenta não mudou.

## 0.7.11 — 24/11/2026
- Menus de motivos (Eliminar, Restaurar, Bloquear, Proteger, Mover, Lote): escolher um motivo-padrão pela busca do campo "Detalhes" não substitui mais o motivo principal já escolhido; o motivo encontrado entra nos detalhes. Sem motivo principal ("Outro motivo"), ele continua virando o principal.

## 0.7.10 — 23/11/2026
- **Reverter**: botão **Reverter agora** na caixa de reversão, que reverte (e marca como patrulhada, se escolhido) na hora, enquanto os avisos ainda são escolhidos. Depois disso, a caixa fica travada com "Revertido…" e o botão principal passa a "Enviar aviso", que manda só os avisos. O botão principal continua fazendo tudo de uma vez para quem não usar o novo.

## 0.7.9 — 23/11/2026
- Menus de motivos (Eliminar, Restaurar, Bloquear, Proteger, Mover, Lote): botão **Limpar** (×) abaixo do campo "Detalhes", que esvazia o campo de uma vez — útil quando ele já vem preenchido, como com a observação de uma marcação de ER.

## 0.7.8 — 23/11/2026
- **Lote** e **Eliminar**: a discussão de usuário (PDU) nunca é eliminada por padrão junto da página de usuário (PU). No Lote, "Eliminar também as páginas de discussão" deixa de valer para páginas de usuário, e há uma opção separada, desmarcada, "Eliminar também as discussões de usuário (PDU) das páginas de usuário", que só aparece quando a lista tem páginas de usuário. No Eliminar, numa PU, a opção vira "Eliminar também a discussão do usuário (PDU)", desmarcada. No Restaurar, a discussão de uma PU também deixa de vir marcada.

## 0.7.7 — 22/11/2026
- **Manutenção**: quando várias marcações aplicadas pedem aviso ao criador (ex.: "Sem fontes BPV" e "Sem categoria"), os avisos vão numa **única edição** da discussão dele, cada um com a sua assinatura, com o resumo "Aviso sobre a marcação da página "X" com as predefinições "A" e "B"". Antes, cada aviso era uma edição separada.

## 0.7.6 — 22/11/2026
- **Avisar**: aviso **Assinatura não permitida** (`{{Aviso-assinatura não permitida}}`), no grupo "Estilo e edição", com uma caixa para cada ponto das regras para assinaturas (1.1 a 5.1; a dica de cada uma traz o texto da regra). Os pontos marcados vão no parâmetro 1 ("2.2 e 3.5"); é preciso marcar ao menos um.
- Catálogo de avisos: novo tipo de campo `checks` (várias caixas de seleção), cujo valor é a lista dos marcados.

## 0.7.5 — 21/11/2026
- **Reverter** e **Avisar**: em diffs, reversões e versões antigas de páginas e discussões de usuário, o campo "Página" do aviso passa a vir preenchido com a página editada (antes ficava vazio nesses domínios). Nas contribuições e ao só visitar a página ou a discussão do usuário, continua vazio.

## 0.7.4 — 21/11/2026
- **Bloquear, desbloqueio**: o menu "O que fazer" ganhou o grupo **Desbloquear**, com uma opção para remover cada bloqueio do alvo (`action=unblock` pelo número do bloqueio, com motivo opcional), além dos grupos de alterar e de acrescentar. Reversores só podem remover bloqueios feitos por eles mesmos.

## 0.7.3 — 21/11/2026
- **Bloquear, multibloqueio**: quando o alvo já está bloqueado, o diálogo lista cada bloqueio dele (número, total ou parcial, autor, prazo e motivo) e pergunta o que fazer: alterar um deles (as opções vêm preenchidas com as daquele bloqueio, e a alteração vai pelo número dele) ou acrescentar um novo bloqueio, que vale junto com os atuais (`newblock`). Antes, o Ronda sempre substituía o primeiro bloqueio encontrado.
- **Bloquear, reversores**: ao tentar bloquear uma conta confirmada, o Ronda explica que não pode e oferece **Notificar vandalismo** ou **Notificar incidente**, que abrem o Pedido já com o tipo e o usuário preenchidos.

## 0.7.2 — 21/11/2026
- **Bloquear** para reversores (quem pode bloquear sem ser administrador), com os mesmos limites do gadget validateBlockRollbackers e da política: só IPs e contas não confirmadas (uma conta autoconfirmada ou confirmada é recusada, com aviso para pedir o bloqueio em WP:Pedidos/Notificações de vandalismo); durações de até 24 horas, sem "indefinido" nem duração livre; só os motivos de vandalismo do menu, sem texto livre; sem bloqueio parcial e sem impedir a criação de contas. O diálogo explica os limites.

## 0.7.1 — 19/11/2026
- **Lote**: filtros para a lista carregada, como o filtro de listas do AWB: domínios presentes (com a contagem de cada um), manter só os títulos que contêm um texto, tirar os que contêm outro (com a opção de expressão regular; uma expressão inválida fica marcada e é ignorada) e comparação com outra lista (tirar as que estão nela ou manter só as que também estão). A contagem mostra quantas páginas passam; só elas são executadas, e as caixas desmarcadas à mão continuam desmarcadas ao mudar os filtros. Ordem alfabética e remoção de duplicadas já eram feitas.

## 0.7.0 — 19/11/2026
- **Avisos favoritos** no Avisar e no Reverter: a estrela (☆/★) ao lado de cada aviso o leva para o grupo "Favoritos", no topo da lista, na ordem do catálogo; clicar de novo devolve ao grupo de origem. A lista é salva na conta, na opção `userjs-ronda-favoritos` (separada das preferências, que não a apagam), e é gravada de verdade mesmo no modo de simulação, como as preferências.

## 0.6.6 — 19/11/2026
- **Avisar**, nome impróprio:
  - o resumo liga cada tipo à seção da política de nome de usuário (WP:NOMEATAQUE e WP:ABUSOBPV para ofensivo/difamatório, WP:NOMEPROMO, WP:NOMECONF e WP:NOMECOMPRIDO, WP:NOMEENGANOSO, WP:NOEMOJI), em vez de ligar só a WP:PNU com o nome da predefinição entre parênteses; ex.: `Aviso sobre nome impróprio ([[WP:NOMEPROMO|promocional]])`;
  - "Promocional/compartilhado" passa a "Promocional" (a política admite nomes que sugerem uso compartilhado, se declarado).

## 0.6.5 — 19/11/2026
- **Reversão**: quando feita pela reversão rápida (rollback) — no Reverter, nos links rápidos e em "reverter todas no topo" —, o resumo passa a ser "Revertida(s) uma ou mais edições de …" em vez de "Desfeita(s)…"; desfazer pela edição continua com "Desfeita(s)". Nova opção `revert.rollbackSummary`.

## 0.6.4 — 19/11/2026
- Sumário: passa a ser ` (via [[User:Little Sunshine/Ronda|script]] #Ronda)`, com a ligação para a documentação em "script" e a hashtag fora da ligação.

## 0.6.3 — 19/11/2026
- **Avisar**: os cinco avisos de nome impróprio aceitam uma observação opcional, como no FastButtons; ela vai no parâmetro 1 da predefinição (`{{subst:Nome impróprio/…|1=observação}}`). Sem observação, a predefinição sai sem o parâmetro.

## 0.6.2 — 19/11/2026
- Sumário: passa a ser ` (via #Ronda — [[User:Little Sunshine/Ronda|Ronda]])`, com a hashtag fora da ligação (o Hashtags não a reconhece dentro de uma).
- **ER**: no resumo da marcação, a regra vira ligação (`[[WP:G1|G1]]`).
- **Painel Usuário**: nomes de mais grupos globais (visualizador global de IP de contas temporárias, editor global de interface, ouvidoria, U4C, grupos da Fundação Wikimedia etc.).

## 0.6.0 — 18/11/2026
- **Mensagens de interface** num arquivo próprio, `Ronda-mensagens.js` (Usuário:Little Sunshine/Scripts/Ronda-mensagens.js): os cerca de 500 textos da interface (botões, dicas, rótulos, diálogos, notificações, registros de progresso, preferências) saem do código e passam a ser chamados por chave com `ronda.msg( 'chave', … )`, com parâmetros `$1`, `$2`… e `{{PLURAL:…}}`. Mensagens novas entram lá. O arquivo roda antes do núcleo (carregador, gadget e pacote de console atualizados). Nenhum texto mudou.
- Opção `messages` no `window.rondaConfig`, para trocar textos só para si.

## 0.5.9 — 18/11/2026
- **Informações**, **Listar**, **Busca** e **PetScan** passam a seguir o visual do painel Usuário:
  - Informações em três linhas (estado, dados, ligações); os códigos `ref cat afl` riscados do FastButtons viram "com/sem referências", "com/sem categorias", "com/sem afluentes", em verde ou vermelho; "nunca proposta para eliminação" ou a ligação para a proposta anterior; corrigido "Nenhuma edições eliminadas";
  - Listar: a lista aberta fica destacada e cada resultado ocupa uma linha, com a diferença de tamanho colorida, o autor (ligação para as contribuições) e o resumo visíveis, sem depender da dica; em Edições a revisar, também as pontuações de dano e de boa-fé;
  - Busca e PetScan como linhas do painel.

## 0.5.8 — 18/11/2026
- **Onde cada botão aparece**, com a mesma lógica do FastButtons:
  - marcações no texto da página (Manutenção, Esboço, #R, Fusão, ER, ESR, Consenso, Busca, PetScan): leitura, edição e diffs, nunca na página principal;
  - ações sobre a página como um todo (Informações, Mover, Eliminar, Desligar, Proteger): em qualquer ação dela, inclusive no histórico;
  - ações sobre o usuário (painel Usuário, Avisar, Lote de páginas criadas, alvo dos pedidos): em Especial:Contribuições e em qualquer ação da página ou da discussão do usuário, inclusive no histórico;
  - Pedido e Listar: em todas as páginas, inclusive no formulário de edição.

## 0.5.7 — 18/11/2026
- **Vigilância de páginas criadas**: processos que criam páginas de propósito vigiam a página criada por padrão — a discussão da eliminação por consenso, os redirecionamentos da proposta conjunta e o #R numa página que não existia —, a menos que a opção escolhida seja "Deixar de vigiar".

## 0.5.6 — 18/11/2026
- **Vigilância**: o padrão passa a ser seguir as preferências do MediaWiki ("Adicionar à lista de páginas vigiadas as páginas que eu editar"); antes era "não mudar", o que ignorava essa preferência. Preferências salvas por versões anteriores com o antigo padrão são descartadas. No diálogo, as opções ficam "Seguir as minhas preferências do MediaWiki (padrão)", "Sempre vigiar", "Não mudar a vigilância" e "Deixar de vigiar".

## 0.5.5 — 17/11/2026
- **Proteger**: botão de corrente entre as linhas de edição e de moção, já ligado: mudar o nível ou a duração de uma muda a outra; clicar separa (corrente aberta) e, ao religar, a moção passa a seguir a edição.

## 0.5.4 — 17/11/2026
- **Bloquear**: todas as opções passam a ser restrições ("Impedir…"): a criação de contas, a edição pelos IPs da conta, as contas registradas no mesmo IP, o envio de e-mail e a edição da própria discussão (antes, "Permitir editar a própria discussão" e "Bloquear apenas não registrados" funcionavam ao contrário das demais).

## 0.5.3 — 17/11/2026
- **Bloquear**: a notificação (`{{Bloqueado}}`, `{{Bloqueado-disc}}` e `{{Bloqueado parcial}}`) passa a ser enviada pelo módulo da comunidade `mw.libs.blockNotificationButton`; CPV e proxy, ou se o módulo não carregar, continuam pelo Ronda.
- Seções novas na discussão do usuário: o título da seção não leva mais o "(via … Ronda)" (o MediaWiki usava o resumo como título).

## 0.5.2 — 16/11/2026
- Sumário: passa a ser ` (via #[[Usuário:Little Sunshine/Ronda|Ronda]])` e não pode mais ser alterado pelas preferências (o valor gravado por versões anteriores do diálogo é ignorado).

## 0.5.1 — 16/11/2026
- **Painel Usuário**: retirada a linha de nomes anteriores.

## 0.5.0 — 16/11/2026
- **Painel Usuário**, com muito mais informação:
  - bloqueios anteriores (quantos e o último, com data, autor e duração), edições revertidas entre as 100 mais recentes, páginas criadas e quantas não existem mais, contribuições eliminadas (ligação), nomes anteriores;
  - atividade: última edição, edições em 24 h e 7 dias e os domínios mais editados;
  - data em que cada grupo local atual foi atribuído, com ligação para o registro de permissões;
  - CheckUser: verificar, investigar e registro de verificações, para quem tem o direito;
  - IPs: faixa /24 ou /64 (contribuições, bloqueios locais e globais), bloqueio global, WHOIS, localização, proxy, Spur, contribuições globais e, com a ferramenta de informações de IP da wiki, os dados do IP (só ao clicar, porque o acesso fica registrado);
  - ações: **reverter todas no topo** (reversão rápida, com lista para conferir) e **eliminar as criadas** (abre o Lote já carregado).
- **Lote**: a fonte "páginas criadas por" também aparece na página e na discussão do usuário.
- Arquivos da wiki: todos os .js trazem no cabeçalho as ligações para os demais arquivos do Ronda.

## 0.4.11 — 16/11/2026
- **Eliminar** e **Lote**: o catálogo de motivos prevalece sobre o menu nativo — uma regra de ER do catálogo substitui a do menu com o mesmo código (texto e ligação do catálogo), ou entra se faltar; opções sem código marcadas com `add: true` entram sempre, depois das regras do grupo (ex.: "Discussão de página de redirecionamento", caso particular da D2).

## 0.4.10 — 16/11/2026
- **Eliminar** e **Lote**: as regras de ER que faltam no menu nativo do domínio (como a D2 em discussões) são completadas a partir de um catálogo de motivos com a mesma base da ferramenta de eliminação em massa (en:User:Animum/massdelete.js), com o mesmo texto e ligação; entram junto das regras irmãs (D2 depois da D1).

## 0.4.9 — 16/11/2026
- **Eliminar** e **Lote** em páginas de discussão: a regra D2 entra no menu de motivos logo depois da D1 (o menu da pt.wiki só traz a D1 nesses domínios); uma marcação `{{ER|D2}}` agora deixa a D2 pré-selecionada.

## 0.4.8 — 15/11/2026
- **Eliminar**: os redirecionamentos eliminados junto agora vêm da lista de redirecionamentos *para* a página (antes, qualquer afluente que fosse um redirecionamento era tratado como tal, e um módulo que redirecionava para outro e só ligava à /doc eliminada foi eliminado por R1); a opção lista os títulos quando são até cinco.

## 0.4.7 — 15/11/2026
- **Desligar**: remove também as ligações vindas do domínio da própria página (ex.: predefinições que ligam a uma predefinição), além dos domínios configurados; opção `unlink.currentNamespace` (padrão: ligada), também nas preferências. `unlink.namespaces` aceita texto (`'0|14'`) ou lista (`[ 0, 14 ]`).

## 0.4.6 — 14/11/2026
- **Modo escuro** nativo da Wikipédia (escuro ou automático com o sistema escuro): barra, diálogos, campos, mensagens, menus de sugestão, dicas e barra de progresso passam a usar as cores do tema; os botões azul e vermelho mantêm o estilo nativo.

## 0.4.5 — 13/11/2026
- **Manutenção**: marcações agrupadas por tema (fontes e referências, formatação e estilo, categorias, conteúdo, perspectiva global, estado da página), um quadro por grupo; o filtro esconde os grupos sem resultado.

## 0.4.4 — 13/11/2026
- **Lote**: o menu de eliminação é expandido para cada domínio das páginas carregadas e os motivos são juntados (antes só vinha o de um domínio e faltavam regras); com ficheiros, entra também o menu de ficheiros.

## 0.4.3 — 13/11/2026
- **Lote**: menu de motivos nativo de cada ação (eliminação, restauro, proteção), com busca e detalhes, no lugar do campo de texto.

## 0.4.2 — 13/11/2026
- **Eliminar** em ficheiros: o menu de motivos traz primeiro os de MediaWiki:Filedelete-reason-dropdown, seguidos dos de eliminação rápida.

## 0.4.1 — 13/11/2026
- **Mover**: em página de usuário raiz, a discussão do usuário não é mais oferecida nem movida junto.

## 0.4.0 — 13/11/2026
- **Modo móvel (Minerva)**: barra no topo do conteúdo, botões maiores, diálogos na largura da tela; sem o menu de ações, o nome "Ronda" recolhe/expande a barra e "Preferências" fica na própria barra. Reverter e Avisar funcionam em Especial:MobileDiff.
- **Reversão rápida** como no Twinkle: `[reverter (BF) | reverter | reverter (vandalismo)]` em diffs, histórico, contribuições, mudanças recentes e páginas vigiadas; a de vandalismo abre o Avisar já preenchido.
- **Restaurar esta versão** no diff, em versões antigas e no histórico.
- **Avisar**: confirmação para aviso repetido em 24 h ou discussão editada há menos de 1 minuto; botão Prévia; notificação de vandalismo preenchida depois do terceiro aviso.
- **Restaurar** (página eliminada) e **Lote** (eliminar, restaurar ou proteger várias páginas).
- **Preferências do Ronda**: diálogo com as opções principais, salvas na conta (`userjs-ronda`).
- Ícone do Commons ao lado do nome na barra.
- Menus de motivos: só o de eliminação é expandido (o de bloqueio mostrava o HTML das predefinições).

## 0.3.0 — 12/11/2026
- **Consolidação**: de 14 para 7 arquivos (núcleo, catálogos, patrulha, páginas, administração, estilo, carregador); ajudantes comuns no núcleo; inicialização no núcleo.
- Restante do FastButtons: **#R, Esboço, Fusão, Busca, PetScan, Informações, Pedido, Não assinou e Listar** (com Edições a revisar via LiftWing).
- **Modo de edição**: Manutenção, Esboço, #R, ER e ESR no formulário de edição, com avisos enviados ao publicar.
- Avisar sempre disponível em diffs, reversões e versões antigas (pergunta o usuário quando não identificado); notificações de bloqueio no catálogo.
- Módulo com erro fica fora da barra sem derrubar os outros.

## 0.2.0 — 10 e 11/11/2026
- **Reverter e Avisar** (sucessores do DiffTools): desfazer com `undo` ou reversão rápida, avisos de múltipla escolha num catálogo único e nível sugerido.
- **ER e ESR** (propostas de eliminação rápida e semirrápida), **Mover** (com eliminação R2 do destino e supressão do redirecionamento da discussão) e **painel do usuário**.
- Carregador para uso como script de usuário (`Ronda-loader.js`).
- Sufixo "via Ronda" em todos os resumos e motivos.
- Visual nativo do jQuery UI do skin.

## 0.1.0 — 09/11/2026
- Primeira versão, como "Novo Patrulhamento": barra adaptada à página, Manutenção (múltipla escolha), eliminação por consenso (inclusive conjunta), Eliminar, Desligar, Proteger e Bloquear.
- Pacote para o console com modo de simulação e workflow do GitHub Actions.
