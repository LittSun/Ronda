# Auditoria estrutural do Ronda

- **Versão auditada:** 0.21.0 (`ef76ee5`), em 22/12/2026
- **Versões com as correções:** 0.21.1 (P0 e P1) e 0.21.2 (P2)
- **Plano e matriz de regressão:** [docs/estabilizacao.md](docs/estabilizacao.md)

## Resumo executivo

Foram confirmados **1 achado P0 e 12 P1**. Os 13 estão corrigidos na 0.21.1, com 27 testes novos. Os 11 achados P2 estão corrigidos na 0.21.2, com 16 testes. Restam 2 achados P3, sem correção.

O P0: com o diálogo Ocultar aberto para uma versão, a troca do diff da tela fazia a ocultação ou a supressão atingir outra versão.

Três causas explicam a maior parte dos achados:

1. **Estado da tela tratado como estado atual.** O contexto mudava com um diálogo aberto, e links e listas agiam sobre edições que a pessoa não viu (A-01 a A-05).
2. **"Sem erro da API" tratado como "feito".** Falhas dentro de respostas de sucesso, respostas perdidas e etapas dependentes eram dadas como concluídas (A-07 a A-12).
3. **A mesma regra implementada em mais de um lugar.** A proteção das discussões de usuário valia no módulo Eliminar, mas não em todos os caminhos do Lote (A-06).

**Encerramento:** não há P0 nem P1 confirmado sem correção. O mantenedor fez as verificações manuais essenciais na wiki em 22/12/2026, sem problemas ([lista](docs/estabilizacao.md)). Com isso, a estabilização é **candidata a encerramento**, com as pendências de [Limitações](#limitações). Esta auditoria não é uma declaração de prontidão para a 1.0.

## Metodologia

1. Linha de base num clone limpo, antes de alterar qualquer arquivo.
2. Leitura dirigida do código, começando por contexto, escritas, reversões e permissões.
3. Um teste por hipótese. Só conta como **confirmado** o que falhou na 0.21.0.
4. Correção e nova execução de todos os testes.

Todos os testes usam a API simulada (`tests/ambiente.js`). Nenhuma edição ou ação administrativa foi feita na Wikipédia.

### Linha de base e resultado

| | 0.21.0 | 0.21.1 |
|---|---|---|
| Testes | 357 de 357 | 384 de 384 |
| `npm run verificar` | sem erros, 1.236 mensagens | sem erros, 1.247 mensagens |
| `npm run construir` | conclui | conclui |

Dois testes antigos tiveram só o preparo ajustado, sem mudar asserções: `acoes.test.js` passou a fazer dois pedidos em sequência (dependia da ordem de respostas paralelas) e `desfazer.test.js` passou a simular o histórico da página criada, que o Ronda agora consulta.

## Cobertura

| Área do roteiro | Situação |
|---|---|
| Contexto, estado e ciclo de vida | Examinada |
| Escritas, concorrência e recuperação | Examinada |
| Reversões e patrulhamento | Examinada |
| Permissões | Examinada no código |
| Regras comunitárias | **Não verificada** contra as políticas vigentes da wiki |
| Wikitexto, títulos e eliminação | Parcial: reconhecimento e remoção de marcações, ER, ESR, consenso, Impugnar e Recusar |
| API, filas e cache | Parcial: paginação, limites e erros; sem medição de carga |
| Interface e acessibilidade | Parcial: pelo código e pela conferência manual do mantenedor (links rápidos, diálogos, Minerva); acessibilidade não verificada |
| Temas | Parcial: validação do endereço e falha de carregamento |
| Persistência e preferências | Parcial: inventário e escopo |
| Carregador e publicação | Examinados no código; não executados |
| Desempenho | **Não medido** |

## Inventário

| Arquivo | Papel | Depende de |
|---|---|---|
| `Ronda-mensagens.js` | Textos | — |
| `Ronda-core.js` | Contexto, API, componentes, preferências, barra, paleta | catálogo, patrulha |
| `Ronda-catalogo.js` | Avisos, regras, motivos | — |
| `Ronda-patrulha.js` | Reverter, Avisar, painel do usuário, Filas, links rápidos | núcleo, catálogo, páginas, admin |
| `Ronda-paginas.js` | Marcações, eliminação, mover, informações, pedidos | núcleo, catálogo, patrulha, admin |
| `Ronda-admin.js` | Eliminar, desligar, proteger, bloquear, lote, ocultar, estatutos | núcleo, catálogo, patrulha |

- **29 módulos registrados**, 8 deles administrativos e 3 abertos só por outros (ER, ESR e consenso).
- **Ciclos:** núcleo ↔ patrulha, patrulha ↔ páginas, patrulha ↔ admin. São resolvidos na hora do uso, não no carregamento, e quase todos têm verificação de existência. Pesam no plano de um gadget oculto por módulo.
- **Escritas:** todas passam por `ronda.api.postWithToken`, inclusive as de `mw.Api#edit` e `#newSection`. A simulação e a proteção das páginas blindadas atuam nesse ponto. Exceções: as preferências (`saveOption`, de propósito) e a notificação de bloqueio pelo módulo da comunidade, que tem tratamento próprio na simulação.

## Achados P0 e P1, corrigidos na 0.21.1

Estado da evidência de todos: **confirmado**. Dos 27 testes novos, 25 falham no código da 0.21.0 e 2 são controles, que garantem que o comportamento correto não mudou. Para reproduzir: `node --test --test-name-pattern="A-01" tests/estabilizacao.test.js`. As linhas são as da 0.21.0.

### A-01 — P0 — Diálogo aberto agia no diff novo
- **Onde:** `Ronda-core.js:282` (`syncDiffContext`), `Ronda-admin.js:2981`, `Ronda-patrulha.js:1154`
- **Esperado:** ocultar a versão mostrada no diálogo.
- **Observado:** com o diálogo aberto para a versão 7 e o diff trocado para a 9, a API recebia `ids: 9`. No Reverter, a versão da esquerda também mudava.
- **Causa:** `syncDiffContext` altera o mesmo objeto `ronda.ctx` que os diálogos guardam.
- **Condição:** a troca precisa chegar com o diálogo aberto, por exemplo pela resposta tardia de uma navegação entre diffs.
- **Correção:** `registerModule` entrega a cada módulo uma cópia do contexto, o que cobre barra, paleta, atalhos e complementos. Os contextos de `contextFor` (Atalaia) não são mais sincronizados com o diff da página aberta.
- **Risco residual:** ferramentas que chamem funções internas sem passar por `mod.open`.

### A-02 — P1 — Alvo herdado do diff anterior
- **Onde:** `Ronda-core.js:295`
- **Observado:** ao trocar para um diff com o autor oculto, `targetUser` continuava com o autor anterior. Avisar e Bloquear abriam para a pessoa errada.
- **Correção:** sem autor no cabeçalho, o alvo fica vazio. O Avisar pergunta o nome, e o Bloquear não aparece.
- **Risco residual:** scripts que troquem o diff antes de atualizar o cabeçalho deixam o alvo vazio, nunca errado.

### A-03 — P1 — Links rápidos desfaziam uma edição não vista
- **Onde:** `Ronda-patrulha.js:4719` (`scopedPlan`)
- **Observado:** numa linha com a edição 101, se o autor já tivesse feito a 102, "reverter" desfazia só a 102 e deixava a 101. Num diff, desfazia também as posteriores, sem dizer.
- **Correção:** o link leva a versão da tela. Se houver mais novas, pergunta e desfaz desde a edição mostrada. Vale para diff, histórico, contribuições, mudanças recentes e páginas vigiadas.
- **Risco residual:** linhas sem `data-mw-revid` continuam sem essa conferência. "Reverter todas" não muda: pega todas as seguidas, por definição.

### A-04 — P1 — Restaurar passava por cima de edições não vistas
- **Onde:** `Ronda-patrulha.js:5376`
- **Observado:** edições de terceiros feitas depois de a página abrir eram sobrescritas sem aviso. Numa página movida, o texto ia para o redirecionamento do título antigo.
- **Correção:** confirmação com os nomes e gravação no título atual da versão. Se não for possível ler o histórico, não grava.
- **Risco residual:** uma edição feita entre a confirmação e a gravação, janela de segundos.

### A-05 — P1 — Desfazer eliminava contribuições de terceiros
- **Onde:** `Ronda-core.js:4473`
- **Observado:** para quem pode eliminar, desfazer a criação de uma página a eliminava sem conferir o histórico. Exemplo: a discussão criada por um aviso, já com a resposta do usuário.
- **Correção:** só elimina se todas as edições forem de quem desfaz. Se a consulta falhar, não elimina.

### A-06 — P1 — Discussões de usuário desprotegidas no Lote
- **Onde:** `Ronda-admin.js:2821`, `:2873`, `:2430`; `Ronda-patrulha.js:4761` (`nsOf`)
- **Esperado:** a discussão principal de uma conta existente nunca é eliminada.
- **Observado:** era eliminada em três casos: título no gênero ("Usuária Discussão:Fulana", como a API devolve); da 51ª discussão em diante, quando um administrador passa do limite; e junto da página de usuário, com a opção das PDUs marcada.
- **Correção:** identificação pelo número do domínio, consulta de todas as contas em grupos de 50 e a mesma regra para a página de usuário. `nsOf` reconhece nomes no gênero e atalhos.
- **Risco residual:** a regra vive no módulo, não na barreira de `postWithToken` (R-01 no plano).

### A-07 — P1 — "Versão ocultada" quando a API recusou
- **Onde:** `Ronda-admin.js:3018`
- **Observado:** `action=revisiondelete` responde com `status: "Fail"` em vez de erro, e o Ronda anunciava sucesso. Grave quando há dados pessoais a esconder.
- **Fonte:** [`ApiRevisionDelete.php`](https://github.com/wikimedia/mediawiki/blob/master/includes/Api/ApiRevisionDelete.php), consultado em 22/12/2026.
- **Correção:** o `status` geral e o de cada item são conferidos. Na falha, o diálogo continua aberto, com o motivo.

### A-08 — P1 — Edição recusada contada como gravada
- **Onde:** `Ronda-core.js:858` (`ronda.post`) e quem usa
- **Observado:** `edit.result: "Failure"` (por exemplo, captcha) chegava como sucesso. As etapas seguintes rodavam sem a edição existir.
- **Correção:** vira erro num ponto só, para todas as edições.

### A-09 — P1 — Repetição depois de uma resposta perdida
- **Onde:** `Ronda-core.js:2295` (`ronda.ui.runner`) e os diálogos com novo envio
- **Observado:** se a resposta se perdesse depois de o servidor gravar, "Tentar de novo" ou um novo clique duplicava avisos e pedidos.
- **Fonte:** o `mw.Api` desiste [após 30 segundos](https://doc.wikimedia.org/mediawiki-core/master/js/mediawiki.api_index.js.html), e o servidor pode terminar de gravar depois.
- **Correção:** o Ronda procura a edição no histórico (autor, resumo e hora do servidor). Se achar, conta como gravada. Se não puder conferir, informa "resultado desconhecido". Repetir a mesma edição confere antes de gravar.
- **Risco residual:** cobre edições. Bloqueio, eliminação, proteção e moção não têm essa conferência; nelas, repetir em geral dá erro no servidor. A exceção é criar um bloqueio adicional, que pode duplicar.

### A-10 — P1 — Notificação com falha permitia bloquear de novo
- **Onde:** `Ronda-admin.js:2027`
- **Observado:** com o bloqueio feito e a notificação recusada, o diálogo reativava "Bloquear". Para quem já tinha outro bloqueio, repetir criava mais um.
- **Correção:** o diálogo fecha e um aviso fixo diz que só a notificação falhou.

### A-11 — P1 — Aviso guardado saía com outra edição
- **Onde:** `Ronda-core.js:1768` (`ronda.pending`)
- **Observado:** ao marcar no formulário e clicar em Publicar sem conseguir salvar, o aviso ficava guardado por até 1 hora e saía com a próxima edição da mesma página, mesmo sem relação. No sentido inverso, passar pela prévia perdia o aviso.
- **Correção:** abrir a página sem publicação descarta o que estava guardado. A prévia, o conflito e o captcha (`action=submit`) mantêm.
- **Risco residual:** se a pessoa apagar a marcação do texto antes de publicar, o aviso ainda sai.

### A-12 — P1 — Consenso conjunto avisava sem marcar
- **Onde:** `Ronda-paginas.js:2310`
- **Observado:** se a marcação de uma página falhasse, o criador era avisado mesmo assim. Se o redirecionamento da discussão falhasse, a página era marcada sem discussão.
- **Correção:** cada etapa depende da anterior da mesma página. O registro diz o que não foi feito.

### A-13 — P1 — Endereço de tema inválido escondia a barra
- **Onde:** `Ronda-core.js:3352`, `:5683`
- **Observado:** um endereço com "%" fora de lugar, como `/wiki/100%`, lançava um erro na inicialização. A barra sumia de todas as páginas, com o acesso visível às preferências.
- **Correção:** o endereço é recusado, e um erro de tema não interrompe mais a inicialização.

## Achados P2, corrigidos na 0.21.2

Cada um tem teste em `tests/estabilizacao-p2.test.js`. As linhas são as da 0.21.0.

| ID | Achado | Onde | Correção |
|---|---|---|---|
| B-01 | "Concluído" com etapas que falharam, sem "Tentar de novo" | `Ronda-patrulha.js:1278` | `ronda.ui.notifyFinish` e `ronda.ui.retryButtons` em todos os processos em etapas |
| B-02 | Lote cortado em 50 páginas, sem dizer | `Ronda-admin.js:2442` | Consultas em grupos de 50, até 500, com aviso de lista parcial |
| B-03 | "Reverter agora" e o botão principal enviavam duas reversões | `Ronda-patrulha.js:1179` | O botão principal espera |
| B-04 | Atalho mantido ou clique repetido enviava vários pedidos | `Ronda-core.js:6152` | `repeat` ignorado e envio único por link |
| B-05 | `onlyCreator` verdadeiro com o histórico cortado | `Ronda-core.js:1544` | Lê o máximo da API; cortado conta como falso |
| B-06 | Falhas de mensagens engolidas em Impugnar e Recusar ER | `Ronda-paginas.js:5206` | Diz quais não saíram e não recarrega a página |
| B-07 | Filas incompletas pareciam inteiras | `Ronda-patrulha.js:3061` | Nota no topo da fila |
| B-08 | Redirecionamentos eliminados pela lista da abertura do diálogo | `Ronda-admin.js:306` | Relidos antes de eliminar |
| B-09 | Proteger em lote removia as outras proteções e a cascata | `Ronda-admin.js:2878` | Lê as atuais e as reenvia |
| B-10 | Investigação e histórico sem prazo nem separação por conta | `Ronda-patrulha.js:2607`, `Ronda-core.js:4584` | Chave por conta; investigação com prazo de 7 dias. O histórico segue sem prazo, como diz a documentação |
| B-11 | Arquivos de versões diferentes conviviam sem aviso | `ferramentas/publicar-wiki.js` | Código de conteúdo em cada arquivo, conferido pelo carregador |

**B-08 e B-09** estavam como riscos potenciais. O B-09 foi confirmado no código do servidor: em `WikiPage::doUpdateRestrictions`, uma restrição ausente do pedido vira vazia, e a [ajuda da API](https://github.com/wikimedia/mediawiki/blob/master/includes/Api/i18n/en.json) diz o mesmo (consultados em 22/12/2026).

**Riscos residuais:**
- B-07: a fila de desbloqueio não indica quando a categoria principal passa de 50 páginas.
- B-08 e B-09: resta a janela de segundos entre a leitura e a gravação.
- B-11: o `Ronda.css` e o próprio carregador não são conferidos. Com arquivos misturados, o Ronda avisa, mas continua carregando.

## Achados registrados, sem correção

| ID | Sev. | Evidência | Achado | Onde (0.21.0) | Proposta |
|---|---|---|---|---|---|
| B-12 | P3 | Confirmado | Na simulação, marcações recentes e favoritos são gravados na conta, e `ronda.saved` dispara como se a edição existisse | `Ronda-core.js:4891`, `:4517` | Marcar o evento como simulado e decidir sobre as opções |
| B-13 | P3 | Confirmado no código | `package-lock.json` está em 0.15.4; a paleta não informa a opção ativa a leitores de tela | `package-lock.json`, `Ronda-core.js:6009` | Atualizar o arquivo; usar `aria-activedescendant` |

**Hipótese descartada:** uma edição concorrente não é perdida no Reverter nem no Refazer. Ambos usam `undo` sobre a versão atual, e o servidor recusa ou combina.

**Temas, risco potencial:** uma folha de estilo de qualquer página da Wikimedia pode esconder textos de confirmação. Não é execução de código, e a escolha é da pessoa. Não foi testado o que o navegador e a política de segurança da wiki permitem em `@import` e `url()`.

## Limitações

Continua pendente:

- Testes automáticos com o jQuery UI 1.9.2 da wiki; os atuais usam jsdom e jQuery UI 1.13. No navegador, a conferência manual cobriu só os cinco itens da lista.
- Uma passagem completa por cada skin; leitor de tela e contraste.
- As regras comunitárias (limites de reversores, critérios de ER e ESR) contra as páginas atuais da wiki.
- Tempo de inicialização, memória e carga sobre a API.
- A integração com o módulo de notificação de bloqueio. Com o Atalaia, foi conferida só a abertura de um módulo a partir da fila.
