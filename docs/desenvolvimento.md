# Ronda — desenvolvimento

Como o repositório está organizado e como gerar, testar e publicar o Ronda. Para a API interna e os módulos, veja [referencia.md](referencia.md).

## Estrutura

| Pasta ou arquivo | Conteúdo |
|---|---|
| `src/Ronda-loader.js` | Carregador para uso como script de usuário (não faz parte do gadget) |
| `src/Ronda.js` | Partida do gadget: único arquivo do gadget visível "Ronda" (não faz parte do script de usuário) |
| `src/Ronda-mensagens.js` | Mensagens de interface: todos os textos que a interface mostra, por chave. Roda antes do núcleo |
| `src/Ronda-core.js` | Contexto, API, componentes de interface, ajudantes comuns, preferências, barra e inicialização. Guarda a versão em `ronda.version` |
| `src/Ronda-catalogo.js` | Catálogos: manutenção, avisos, motivos de eliminação, ER, ESR, pedidos, busca e PetScan |
| `src/Ronda-patrulha.js` | Reverter, Avisar, Usuário, Listar e reversão rápida/restaurar versão |
| `src/Ronda-paginas.js` | Manutenção, ER, ESR, Consenso, Mover, #R, Esboço, Fusão, Busca, PetScan, Informações, Pedido e Não assinou |
| `src/Ronda-admin.js` | Eliminar, Desligar, Proteger, Bloquear, Restaurar e Lote |
| `src/Ronda.css` | Estilo da barra, layout mínimo dos formulários e modo escuro |
| `ferramentas/` | Scripts em Node: verificar, gerar os arquivos da wiki, gerar o pacote de console, publicar na wiki e carregar no console a partir de um servidor local |
| `wiki/` | **Gerado.** Conteúdo exato de cada página em `Usuário:Little Sunshine/Scripts/` (sem comentários, com o cabeçalho) e `Ronda-Versao.wiki`; em `wiki/gadget/`, as páginas `MediaWiki:Gadget-*`, a definição e a descrição do gadget |
| `dist/Ronda-console.js` | **Gerado.** Pacote único para colar no console |
| `docs/` | Referência técnica, roteiro, a página principal da documentação na wiki (`documentacao.wiki`), as subpáginas dela (`paginas/`) e o questionário (`questionario.wiki`) |

Edite só `src/`, `ferramentas/` e `docs/`. As pastas `wiki/` e `dist/` são geradas (`npm run construir`) e não ficam no `main`: a cada construção do `main`, o GitHub Actions as grava no branch [`gerados`](https://github.com/LittSun/Ronda/tree/gerados) e as publica na wiki.

O `main` é protegido: toda mudança entra por pull request.

## Preparar

Precisa do [Node.js](https://nodejs.org/) 18 ou mais novo.

```sh
npm install
```

## Comandos

| Comando | O que faz |
|---|---|
| `npm test` | Roda os testes de `tests/` (funções puras e regressões de segurança, em jsdom com API simulada; nada sai para a rede) |
| `npm run verificar` | Confere a sintaxe de todos os arquivos, se a versão do `package.json` é a mesma de `ronda.version` e se toda chave usada em `ronda.msg()` existe em `src/Ronda-mensagens.js` |
| `npm run wiki` | Gera `wiki/` |
| `npm run console` | Gera `dist/Ronda-console.js` |
| `npm run construir` | Verifica, testa e gera (`verificar`, `test`, `wiki` e `console`, nessa ordem) |
| `npm run publicar` | Publica na wiki as páginas de `wiki/` que mudaram (veja [Publicar](#publicar-na-wiki)) |

O gerador da wiki tira os comentários com um analisador de JavaScript (não toca em strings nem em expressões regulares), acrescenta o cabeçalho (`@target` para o carregador, descrição, ligação para a documentação, ligações para todos os arquivos, `<nowiki>`; no CSS, as mesmas linhas como comentários de CSS) e confere se o resultado continua válido. Para outro prefixo de páginas, use a variável `RONDA_BASE`; para outra página de documentação, `RONDA_DOC`.

## Testar antes de publicar

Não é preciso criar nenhuma página na wiki. Nas duas formas abaixo, a barra aparece com a marca **Simulação**: as leituras vão para a API normalmente, mas nenhuma escrita é enviada. Cada edição, eliminação, bloqueio, proteção ou moção aparece no console com todos os parâmetros.

**A. Pacote único.** Gere `npm run console`, abra qualquer página da wiki, abra o console (F12), cole o conteúdo inteiro de `dist/Ronda-console.js` e pressione Enter.

**B. Arquivos do seu computador.** Na pasta `src/`, rode `python3 -m http.server 8000` (ou `npx http-server -p 8000`) e cole `ferramentas/carregar-no-console.js` no console. Os arquivos são baixados sem cache; a cada alteração, basta colar o trecho de novo.

Dicas:
- Ative **Preservar log** no console, porque alguns módulos recarregam a página ao terminar.
- Salve o trecho como *Snippet* nas ferramentas do navegador para não colar sempre.
- Colar de novo remove a barra anterior.
- Para gravar de verdade, troque `dryRun: true` por `dryRun: false` no início do trecho, em páginas de teste.
- As funções puras podem ser testadas direto no console, por exemplo `ronda.unlinkText( '[[Brasil|país]] e [[Brasil]]', 0, 'Brasil' )`.

### Testes automáticos (`npm test`)

- Para esperar um passo assíncrono, use `a.ate( () => condição )`, nunca `a.esperar( ms )` seguido de uma asserção sobre o resultado: as respostas passam por várias promessas encadeadas, e com a máquina ocupada (CI) um tempo fixo não basta. `a.ate` falha, com a condição na mensagem, se o prazo (3 s) acabar.
- `a.esperar` serve só para conferir que algo **não** aconteceu, depois de já ter esperado, com `a.ate`, pelo estado de que se parte.
- Uma função que dispara cargas em segundo plano (como o `prefetch` de um módulo) devolve a promessa delas, para o teste esperar o fim de fato.
- Para conferir a estabilidade, rode a suíte várias vezes com a máquina ocupada, por exemplo com processos em laço ao lado (`for i in 1 2 3 4; do (while :; do :; done) & done`).

## Versões

1. Suba o número em **dois** lugares: `version` em `src/Ronda-core.js` e em `package.json` (o `npm run verificar` acusa se ficarem diferentes).
2. Atualize `ronda.news` em `src/Ronda-core.js` (até três frases curtas com as novidades para quem usa; aparecem no meta-painel e na faixa que se abre depois da atualização). Acrescente a entrada no topo de [CHANGELOG.md](../CHANGELOG.md) e atualize a versão no topo do [README](../README.md). A versão da infobox da documentação é preenchida na geração, ligada ao histórico (`[[/Changelog#0.7.15|0.7.15]]`).
3. A tag `v<versão>` é criada sozinha, no commit do merge que mudou a versão (workflow **Tags de versão**, com `ferramentas/tags-de-versao.sh`). Para criar de uma vez as que faltam no histórico: aba Actions › Tags de versão › Run workflow, com "todas" marcado. O token do workflow não pode criar tags em commits com outra versão de um workflow; para esses, crie antes o segredo `TAGS_TOKEN` (token pessoal de granularidade fina, só deste repositório, com **Contents** e **Workflows** em leitura e escrita) e apague-o depois.
4. Para pôr uma versão no painel Releases, com `Ronda-wiki.zip` e `Ronda-console.js` anexados: aba Actions › Construir › Run workflow, escolhendo a tag (por exemplo, `v1.0.0`) em "Use workflow from" (numa tag, ele não publica na wiki). As tags criadas pelo workflow não fazem isso sozinhas.

Esquema: `MAIOR.MENOR.CORREÇÃO` desde a 1.0, a primeira publicada como gadget (antes, `0.MENOR.CORREÇÃO`).

- **MAIOR** (1.x → 2.0): mudança que obriga quem usa a refazer algo (preferências, instalação) ou que tira uma função.
- **MENOR** (1.0.x → 1.1.0): função, botão, painel, opção ou tema novo, ou mudança de comportamento que quem usa percebe.
- **CORREÇÃO** (1.1.0 → 1.1.1): erro corrigido, texto ajustado, entrada nova num catálogo que já existe, ajuste visual pequeno.
- O script de usuário (canal de testes) recebe cada versão assim que sai; o gadget, só as versões fechadas (1.1, 1.2…) e as correções urgentes.

### Versões de teste (pré-lançamento)

Uma versão em preparo leva um sufixo: `1.1.0-beta.1`, `1.1.0-beta.2`… (o `npm run verificar` aceita `MAIOR.MENOR.CORREÇÃO-<nome>.<n>`).

| Versão no main | Canal de testes | Documentação e histórico na wiki | Gadget |
|---|---|---|---|
| `1.1.0-beta.N` | atualizado a cada merge | **ficam como estão** (descrevem o gadget) | não muda |
| `1.1.0` | atualizado | publicados | publicado à mão, com os mesmos arquivos |

1. Ao começar a 1.1.0, ponha `version: '1.1.0-beta.1'` (e no `package.json`). Cada rodada de correções sobe o número final (`-beta.2`…). As novidades vão para `ronda.news` com o número do beta, e quem usa o canal de testes as vê.
2. No CHANGELOG, cada beta pode ter sua seção (`## 1.1.0-beta.1 — data`); na wiki, elas aparecem marcadas como pré-lançamento. Ao fechar, escreva a seção `## 1.1.0` com o resumo do que muda para quem usa o gadget.
3. Para fechar, troque para `1.1.0` e faça o merge: a documentação e o histórico vão para a wiki, e o gadget é publicado à mão.

As tags dos betas (`v1.1.0-beta.1`) são criadas como as outras e, no painel Releases, ficam marcadas como pré-lançamento. Para corrigir a documentação durante um beta: aba Actions › Construir › Run workflow, com **Publicar a documentação mesmo numa versão de teste**. Atenção: publica a documentação do main, já com o que estiver no beta.
- Várias mudanças juntas: vale a maior. Ferramentas de desenvolvimento (como o modo de teste) não sobem a versão.

## Integração contínua

O workflow [`.github/workflows/construir.yml`](../.github/workflows/construir.yml) roda `npm run construir`:

| Quando | O que faz |
|---|---|
| Pull request | Verifica e gera; os arquivos ficam para download na aba *Actions* |
| Push no `main` que mexa em `src/`, `ferramentas/`, `package*.json`, `CHANGELOG.md`, `docs/documentacao.wiki` ou `docs/paginas/` | Verifica, gera, grava `wiki/` e `dist/` num único commit do robô (se mudaram) e publica na wiki: o canal de testes sempre; a documentação e o histórico só em versão fechada (sem `-beta`) |
| *Run workflow* | O mesmo, sob demanda; com **Só simular**, mostra o que mudaria na wiki, sem editar; com **Publicar a documentação mesmo numa versão de teste**, publica a documentação também num beta |
| Tag `v*` | Anexa os arquivos gerados à versão (pré-lançamento, se a tag tiver `-`) |

Como o robô grava no `main` depois de cada push, rode `git pull --rebase` antes do próximo `git push`.

## Publicar na wiki

**Aprovação manual (recomendado):** em *Settings › Environments*, crie (ou abra) o ambiente `wiki` e marque **Required reviewers** com a sua conta. Assim, cada publicação espera um clique de aprovação na aba *Actions*. Os segredos podem ficar no repositório ou no próprio ambiente.

Além do código, o workflow publica:

| Origem | Página | Como |
|---|---|---|
| [CHANGELOG.md](../CHANGELOG.md) | `Wikipédia:Scripts/Ronda/Changelog` | Convertido em wikitexto; cada versão tem âncora com o número (`#0.7.15`). Seções que não são versões (ex.: "Repositório") ficam de fora |
| [docs/documentacao.wiki](documentacao.wiki) | `Wikipédia:Scripts/Ronda` | Como está, com a versão da infobox atualizada |
| [docs/paginas/](paginas/) | `Wikipédia:Scripts/Ronda/<subpágina>` | Como estão; a lista arquivo → subpágina fica em [paginas.json](paginas/paginas.json) |

**Documentação:** é para quem usa a ferramenta, não para quem a desenvolve. Registre nela só o que muda o uso (botões, opções, comportamentos que a pessoa nota), em linguagem simples; detalhes internos e correções pequenas ficam só no CHANGELOG e na [referência técnica](referencia.md).

Cada assunto tem uma página certa, e as outras só apontam para ela:

| Página | Responsabilidade |
|---|---|
| `documentacao.wiki` (principal) | Porta de entrada: o que é, para que serve, quem pode usar, instalação, primeiros passos, índice das subpáginas, migração, transparência e créditos. Não detalha botões nem opções |
| `paginas/patrulha.wiki` (/Patrulha) | Reversão (links rápidos, Reverter, Reverter várias), Avisar, Filas (todas as filas, Próxima, alertas do filtro de abusos) e o painel do usuário |
| `paginas/paginas.wiki` (/Páginas) | Painel da página, Manutenção e os botões de edição, Mover, propostas de eliminação, VDA, Impugnar, Busca, PetScan e Pedido |
| `paginas/administracao.wiki` (/Administração) | Quem vê cada ferramenta, Eliminar, Restaurar, Desligar, Bloquear, Proteger, Lote, páginas blindadas, motivos e cuidados |
| `paginas/interface.wiki` (/Interface) | Barra e índice dos botões, meta-painel, novidades, paleta, Desfazer, histórico, rascunhos, preferências (por aba), vigilância, simulação, temas e `window.rondaConfig` |
| `paginas/problemas.wiki` (/Problemas) | Sintoma → solução, perguntas frequentes e como relatar erros |
| `paginas/navegacao.wiki` (/Navegação) | Caixa de navegação (estilos do AutoWikiBrowser) no topo de cada subpágina e na seção Documentação da principal; `%RONDA_VERSAO%` vira a versão na publicação |

Para uma função nova: descreva-a na subpágina do assunto (e, se for um botão, acrescente-o ao índice de /Interface); a página principal só muda se a função alterar o que o Ronda é, quem pode usá-lo ou como começar. Uma opção nova entra na tabela de abas de /Interface e, se puder ser definida pelo common.js, na tabela de `window.rondaConfig`. Uma subpágina nova precisa entrar em `paginas.json` e na navegação (que também é o índice da página principal).

**Edições feitas na wiki:** a documentação (principal e subpáginas) e o histórico só são substituídos se a última edição foi da própria publicação (resumo "Atualização do Ronda…"). Se alguém editou na wiki, a página é pulada com um aviso no Actions: leve a mudança para o arquivo do repositório e rode o workflow com **Substituir a documentação mesmo se editada na wiki**.

O workflow publica as páginas que mudaram em `Usuário:Little Sunshine/Scripts/` com uma senha de robô. O carregador vai por último, para que só peça arquivos já atualizados.

1. Em [Especial:BotPasswords](https://pt.wikipedia.org/wiki/Especial:BotPasswords), crie uma senha de robô (ex.: `Ronda`) com as permissões **Editar páginas existentes**, **Criar, editar e mover páginas** e **Editar o seu CSS/JSON/JavaScript de usuário**.
2. No repositório, em *Settings › Secrets and variables › Actions*, crie os segredos `WIKI_BOT_USER` (ex.: `Little Sunshine@Ronda`) e `WIKI_BOT_PASSWORD`. Sem eles, a publicação é pulada.

No computador: `WIKI_BOT_USER=… WIKI_BOT_PASSWORD=… npm run publicar` (com `DRY_RUN=true` para simular).

## Instalação

### Como script de usuário

Acrescente ao `common.js` (no celular, ao `minerva.js`, ou ao `global.js` no Meta para valer em todos os temas):

```js
importScript( 'Usuário:Little Sunshine/Scripts/Ronda-loader.js' );
```

O carregador pede todos os arquivos ao mesmo tempo, executa as mensagens, o núcleo e os demais arquivos na ordem, e monta a barra quando o documento fica pronto. Um arquivo ou módulo com erro não derruba os demais.

### Como gadget

`npm run wiki` gera tudo em `wiki/gadget/` (também no branch `gerados` e no `Ronda-wiki.zip`). A publicação é manual, por um administrador de interface: o robô do CI só publica nas páginas de usuário. O `publicar-wiki.js` recusa qualquer destino fora das subpáginas do domínio Usuário e de `Wikipédia:Scripts/Ronda` e subpáginas (`ferramentas/destino.js`), mesmo com `RONDA_BASE` ou `RONDA_DOC_PAGE` apontando para outro lugar, e para antes de entrar na wiki.

1. Crie cada página `MediaWiki:Gadget-<arquivo>` com o conteúdo de `wiki/gadget/Gadget-<arquivo>`.
2. Acrescente as linhas de `wiki/gadget/Gadgets-definition.txt` a `MediaWiki:Gadgets-definition`, numa seção:

   ```
   * Ronda[dependencies=ext.gadget.Ronda-core]|Ronda.js
   * Ronda-core[hidden|dependencies=jquery.ui,mediawiki.api,mediawiki.util,mediawiki.user,mediawiki.storage,mediawiki.notification]|Ronda-mensagens.js|Ronda-core.js|Ronda.css
   * Ronda-catalogo[hidden|dependencies=ext.gadget.Ronda-core]|Ronda-catalogo.js
   * Ronda-patrulha[hidden|dependencies=ext.gadget.Ronda-catalogo]|Ronda-patrulha.js
   * Ronda-paginas[hidden|dependencies=ext.gadget.Ronda-catalogo]|Ronda-paginas.js
   * Ronda-admin[hidden|dependencies=ext.gadget.Ronda-core]|Ronda-admin.js
   ```

3. Crie `MediaWiki:Gadget-Ronda` com `wiki/gadget/Gadget-Ronda.txt` (a descrição nas preferências).

Como funciona:

- Só o gadget **Ronda** aparece nas preferências. Ele depende do oculto **Ronda-core** (mensagens, núcleo, estilo); a partida (`Ronda.js`) pede os assistentes, cada um num gadget oculto, todos de uma vez (`ronda.bootGadget`). Um assistente com erro fica de fora e aparece no diagnóstico, como pelo carregador.
- Os assistentes chegam em qualquer ordem; cada arquivo marca a origem dos módulos (`ronda.currentFile`), e a barra volta à ordem do carregador (`ronda.sortModulesByFile`).
- O ResourceLoader roda os gadgets antes do `common.js`: o núcleo espera o módulo `user`, se a página o pediu, e aplica o `window.rondaConfig` (inclusive `dryRun`) antes de montar a barra (`ronda.userConfigReady`).
- O núcleo sabe de onde veio (`ronda.source`: `carregador`, `gadget` ou `outro`). No gadget, "Atualizar o Ronda" some (o ResourceLoader cuida da versão), e o diagnóstico compara com `MediaWiki:Gadget-Ronda-core.js`. Os temas continuam vindo das páginas de usuário.
- Código ES5: a geração recusa sintaxe mais nova nos arquivos do gadget, e `tests/gadget.test.js` confere o `src/`.
- Gadget e script de usuário ao mesmo tempo: a segunda cópia não monta outra barra (`ronda.duplicate`).
