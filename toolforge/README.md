# Estatísticas do Ronda (Toolforge)

Página com o uso do Ronda na Wikipédia em português: ações por mês e por dia, tipos de registro, domínios editados e quem mais usa. Os dados vêm das réplicas do banco da pt.wiki, pela etiqueta `Ronda`, desde o início (sem o limite de 30 dias das mudanças recentes).

- `/`: uso de todos (totais, gráficos e tabelas)
- `/adocao`: contas com o gadget e com o canal de testes, dia a dia, com as versões novas do gadget marcadas
- `/versoes`: versão do gadget, do canal de testes e do repositório; publicações do gadget e o histórico de versões
- `/eu`: página pessoal, com login pela conta da Wikimedia: as suas ações, os terceiros avisos que você deixou (e se a conta voltou a editar ou foi bloqueada) e as eliminações semirrápidas que você propôs e seguem marcadas
- `/api/estatisticas.json` e `/api/adocao.json`: os dados em JSON

A página usa o [Codex](https://doc.wikimedia.org/codex/), o sistema de design da Wikimedia: tokens de cor, tipografia e espaçamento (com modo escuro pela preferência do sistema) e os componentes de cartão, tabela e mensagem, só em CSS. Como o Codex é GPL-2.0+ e este repositório é MIT, os arquivos não ficam no git: `codex.py` os baixa do npm para `static/codex/`, conferindo a integridade.

As consultas gerais rodam no máximo uma vez por hora: o resultado fica em `~/cache-estatisticas.json`, e um job agendado o renova. As leituras pela API (versões, página pessoal) ficam em memória por 5 a 10 minutos.

O MediaWiki só mostra o número de usuários do gadget no momento, então a série da adoção é guardada por esta ferramenta: um job diário grava uma foto no ToolsDB (banco `<usuário>__ronda`, criado sozinho). A série começa no dia em que o job passa a rodar.

## Publicar no Toolforge

1. Crie a ferramenta em https://toolsadmin.wikimedia.org (por exemplo, `ronda`, que fica em https://ronda.toolforge.org).
2. Entre e copie o código:
   ```sh
   ssh login.toolforge.org
   become ronda
   mkdir -p ~/www/python
   git clone https://github.com/LittSun/Ronda.git ~/ronda
   ln -s ~/ronda/toolforge ~/www/python/src
   ```
3. Instale as dependências num ambiente virtual, dentro do contêiner:
   ```sh
   toolforge webservice python3.11 shell
   python3 -m venv ~/www/python/venv
   ~/www/python/venv/bin/pip install -U pip
   ~/www/python/venv/bin/pip install -r ~/www/python/src/requirements.txt
   ~/www/python/venv/bin/python ~/www/python/src/codex.py
   exit
   ```
4. Gere o cache e a primeira foto da adoção, e suba o site:
   ```sh
   toolforge webservice python3.11 shell
   cd ~/www/python/src
   ~/www/python/venv/bin/python dados.py
   ~/www/python/venv/bin/python adocao.py
   exit
   toolforge webservice python3.11 start
   toolforge jobs load ~/www/python/src/jobs.yaml
   ```

## Login (página pessoal)

A página pessoal usa OAuth 2.0 só para identificar a conta: não edita nem pede permissões.

1. Proponha um consumidor em https://meta.wikimedia.org/wiki/Special:OAuthConsumerRegistration/propose/oauth2 com:
   - nome `Ronda estatísticas`, versão `1.0`;
   - URL de retorno `https://ronda.toolforge.org/oauth/retorno`;
   - **"Este consumidor é só para verificar a identidade"** (User identity verification only) marcado, sem acesso ao e-mail;
   - cliente confidencial.
   Consumidores só de identificação costumam ser aprovados sozinhos.
2. Guarde o identificador e o segredo como variáveis da ferramenta (nunca no repositório), e uma chave aleatória para o cookie de sessão:
   ```sh
   toolforge envvars create RONDA_OAUTH_ID
   toolforge envvars create RONDA_OAUTH_SEGREDO
   toolforge envvars create RONDA_SEGREDO "$(python3 -c 'import secrets; print(secrets.token_hex(32))')"
   toolforge webservice python3.11 restart
   ```
   Os dois primeiros comandos pedem o valor sem mostrá-lo na tela.

Sem essas variáveis, o site funciona e a página pessoal avisa que o login não foi configurado. Sem `RONDA_SEGREDO`, as sessões caem a cada reinício.

As credenciais do banco ficam em `~/replica.my.cnf`, criado pelo Toolforge; a biblioteca `toolforge` as lê sozinha.

## Atualizar

```sh
become ronda
git -C ~/ronda pull
toolforge webservice python3.11 shell -- ~/www/python/venv/bin/python ~/www/python/src/codex.py
toolforge webservice python3.11 restart
```

## Desenvolver fora do Toolforge

Sem acesso ao banco, use os dados simulados:

```sh
cd toolforge
pip install flask
python3 codex.py
RONDA_FALSO=1 flask --app app run
python3 -m unittest teste_dados teste_paginas
```

## Variáveis

| Variável | Padrão | Uso |
|---|---|---|
| `RONDA_ETIQUETA` | `Ronda` | etiqueta das ações |
| `RONDA_BANCO` | `ptwiki` | banco da réplica |
| `RONDA_CACHE` | `~/cache-estatisticas.json` | arquivo do cache |
| `RONDA_VALIDADE` | `3600` | segundos até o cache vencer |
| `RONDA_FALSO` | | `1` usa dados simulados |
| `RONDA_ARMAZEM` | | arquivo SQLite no lugar do ToolsDB (desenvolvimento) |
| `RONDA_OAUTH_ID`, `RONDA_OAUTH_SEGREDO` | | consumidor OAuth 2.0 (página pessoal) |
| `RONDA_SEGREDO` | aleatória | chave do cookie de sessão |

Para trocar a versão do Codex, mude `VERSAO` em `codex.py` e rode de novo.

## Usuários

- Gadget: o número da `Especial:GadgetUsage`, lido da própria página (em inglês, `uselang=en`). Ele não está nas réplicas: as preferências dos usuários são privadas e o cache das páginas especiais não é replicado. O MediaWiki reconta a página de tempos em tempos; até o gadget aparecer nela, o número fica vazio.
- Canal de testes: contas cuja `common.js` carrega `Ronda-loader.js` (busca na API).
