# Plano de estabilização e matriz de regressão

Complemento de [AUDITORIA.md](../AUDITORIA.md).

## Plano

### 1. Antes de publicar a 0.21.1: conferir em modo de simulação

Use `dist/Ronda-console.js` na wiki. Nada é gravado.

**Resultado:** o mantenedor conferiu os cinco itens em 22/12/2026, sem problemas.

- [x] Diff: trocar de diff pela linha do tempo e abrir Reverter, Avisar e, se possível, Ocultar. O título do diálogo corresponde à tela.
- [x] Mudanças recentes, páginas vigiadas (agrupadas e não agrupadas), histórico e contribuições: os links rápidos aparecem no lugar.
- [x] Formulário de edição: marcar com ER, passar pela prévia e voltar à página sem publicar. Nenhum aviso sai depois.
- [x] Atalaia: abrir um módulo a partir da fila. A página e o usuário são os da edição em análise.
- [x] Celular (Minerva): barra e um diálogo.

### 2. Próxima correção (sem dependências)

B-01, B-02, B-03, B-04, B-05, B-06 e B-07. São pequenas e independentes. Comece por B-01, porque a mensagem errada leva a pessoa a sair sem ver a falha.

### 3. Precisa de verificação antes

| Item | O que falta saber |
|---|---|
| B-08 | Se a API lista os redirecionamentos de uma página já eliminada; se não, reler antes |
| B-09 | O efeito real da proteção em lote sobre ficheiros, numa wiki de teste |
| Regras comunitárias | Comparar limites e critérios com as páginas vigentes, com data e versão de cada fonte |

### 4. Refatorações propostas (não urgentes)

| ID | Proposta | Justificativa |
|---|---|---|
| R-01 | Levar a proteção das discussões de usuário para a barreira de `postWithToken`, onde já está a das páginas blindadas | A-06: a mesma regra divergiu em três caminhos |
| R-02 | Resultado conhecido, falho ou desconhecido também para bloqueio, eliminação, proteção e moção | Risco residual de A-09 |
| R-03 | Conferir a versão entre arquivos no carregador | B-11; necessário para um gadget por módulo |
| R-04 | Tirar os ciclos entre patrulha, páginas e admin | Necessário só para o carregamento sob demanda |

## Matriz de regressão

- **T:** há teste automatizado.
- **C:** o código trata o caso, mas nenhum teste o cobre.
- **P:** pendente, com o achado indicado.
- **M:** só com verificação manual. A conferência de 22/12/2026 cobriu os fluxos da etapa 1, não todas as linhas.
- **—:** não se aplica.

"Resposta perdida" é testada uma vez, no ponto comum das edições (A-09), e vale para todos os fluxos que editam.

| Fluxo | Normal | API falha | Resposta perdida | Mudança concorrente | Dado ausente ou no limite | Skins e toque |
|---|---|---|---|---|---|---|
| Links rápidos | T | C | T | T (A-03) | T (diff longo, criação) | M |
| Reverter (diálogo) | T | C | T | T (A-01) | C | M |
| Restaurar versão | T (A-04) | C | T | T (A-04) | C | M |
| Avisar | T | P (B-01) | T | C (aviso repetido) | T (A-02) | M |
| ER e ESR | T | T | T | T (já marcada) | T | M |
| Consenso conjunto | T (A-12) | T (A-12) | T | T (discussão aberta) | C | M |
| Aviso depois de publicar | T | T (A-11) | T | — | T (A-11) | M |
| Desfazer | T | T (A-05) | T | T (A-05) | T | M |
| Mover | T | C | P (R-02) | T (destino) | C | M |
| Eliminar | T | C | P (R-02) | C; P (B-08) | T (já eliminada) | M |
| Lote | T | C | P (R-02) | C | T (A-06); P (B-02) | M |
| Proteger | C | C | P (R-02) | C | C; P (B-09) | M |
| Ocultar | T (A-01) | T (A-07) | P (R-02) | T (A-01) | C | M |
| Bloquear | T | T (A-10) | P (R-02) | C | T (reversor) | M |
| Estatutos | T | C | P (R-02) | C | C | M |
| Filas | T | T (ESR) | — | — | T (sessão antiga, último item) | M |
| Temas | T | T (A-13) | — | — | T | M |

**Prioridade para novos testes:** as células C de Eliminar, Proteger e Estatutos, por serem ações administrativas.

**Permissões:** os testes simulam editor, reversor, quem elimina e administrador. Verificador, supressor e burocrata não têm teste próprio de permissão. A conferência com contas reais é manual.
