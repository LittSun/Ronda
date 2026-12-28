# Estatísticas do Ronda (Toolforge)

Página com o uso do Ronda na Wikipédia em português: ações por mês e por dia, tipos de registro, domínios editados e quem mais usa. Os dados vêm das réplicas do banco da pt.wiki, pela etiqueta `Ronda`, desde o início (sem o limite de 30 dias das mudanças recentes).

- `/`: a página
- `/api/estatisticas.json`: os mesmos dados em JSON

A página usa o [Codex](https://doc.wikimedia.org/codex/), o sistema de design da Wikimedia: tokens de cor, tipografia e espaçamento (com modo escuro pela preferência do sistema) e os componentes de cartão, tabela e mensagem, só em CSS. Como o Codex é GPL-2.0+ e este repositório é MIT, os arquivos não ficam no git: `codex.py` os baixa do npm para `static/codex/`, conferindo a integridade.

As consultas rodam no máximo uma vez por hora: o resultado fica em `~/cache-estatisticas.json`, e um job agendado o renova.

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
4. Gere o cache e suba o site:
   ```sh
   toolforge webservice python3.11 shell -- ~/www/python/venv/bin/python ~/www/python/src/dados.py
   toolforge webservice python3.11 start
   toolforge jobs load ~/www/python/src/jobs.yaml
   ```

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
python3 -m unittest teste_dados
```

## Variáveis

| Variável | Padrão | Uso |
|---|---|---|
| `RONDA_ETIQUETA` | `Ronda` | etiqueta das ações |
| `RONDA_BANCO` | `ptwiki` | banco da réplica |
| `RONDA_CACHE` | `~/cache-estatisticas.json` | arquivo do cache |
| `RONDA_VALIDADE` | `3600` | segundos até o cache vencer |
| `RONDA_FALSO` | | `1` usa dados simulados |

Para trocar a versão do Codex, mude `VERSAO` em `codex.py` e rode de novo.

## Usuários

- Gadget: o número de `Especial:Uso de gadgets` (tabela `querycache`, atualizada pelo MediaWiki de tempos em tempos).
- Canal de testes: contas cuja `common.js` carrega `Ronda-loader.js` (busca na API).
