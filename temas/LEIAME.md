# Temas do Ronda

Cada arquivo muda só a aparência da barra, dos painéis e das janelas do Ronda.
Vale quando o Ronda põe a classe `ronda-tema-<nome>` em `<html>`, conforme o tema
escolhido em *Preferências › Geral*, no meta-painel ou na paleta de comandos.

Os temas próprios são gerados a partir de um esqueleto comum (barra, painéis, janelas,
selos "!", paleta de comandos, abas das preferências, tabelas e listas) mais os detalhes
de cada um. Ao acrescentar um componente novo à interface, inclua-o no esqueleto, com as
cores do tema, para que apareça certo em todos.

Regras para todo tema:
- só CSS e fontes do sistema; nada de imagens, logotipos, ícones ou nomes de marcas de terceiros;
- tudo restrito a `html.ronda-tema-<nome>` (barra `#ronda-toolbar` e janelas `.ronda-dialog`);
- paleta própria e fixa (os temas não seguem o modo claro/escuro da wiki), exceto o Ronda original, que mantém o modo escuro da 0.7.20, e o Codex (abaixo).

Padrão claro e Padrão escuro não têm arquivo aqui: ficam no CSS principal (`src/Ronda.css`, `html.ronda-tema-claro` e `html.ronda-tema-escuro`), que define as variáveis do Codex nos elementos do Ronda, com o modo fixo. Na lista de temas, o 3º campo `true` marca esses temas embutidos.

O Ronda original funciona de outro jeito: o CSS principal só aplica o estilo novo da barra e das janelas quando `<html>` não tem a classe `ronda-tema-original`, e `original.css` devolve as regras da 0.7.20.

O Codex também segue o modo claro/escuro: não tem paleta própria, usa as variáveis do Codex que a wiki define (com valores de reserva para skins sem elas) e só redesenha a barra, as janelas e os componentes no formato dos do Codex. Não é uma migração para o Codex: tudo continua sendo jQuery UI.

| Arquivo | Tema |
|---|---|
| original.css | Ronda original (a aparência até a 0.7.20: barra clara e jQuery UI puro) |
| codex.css | Codex (wiki moderna) |
| previsao.css | Previsão do tempo |
| prova.css | Prova (preto e branco) |
| passaporte.css | Passaporte |
| volante.css | Volante de aposta |
| bula.css | Bula |
| bauhaus.css | Bauhaus |
| planta.css | Planta baixa |
| synthwave.css | s y n t h w a v e |
| brutalismo.css | Brutalismo |
| relevo.css | Clássico em relevo |
| listrado.css | Retrô listrado |
| terminal.css | Terminal |
| metro.css | Metrô |
| ocorrencia.css | Boletim de ocorrência |
| onibus.css | Ônibus |
| web1.css | Web 1.0 |
| azulejo.css | Azulejo português |
| newton.css | Newton |
| pregao.css | Pregão |
