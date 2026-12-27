#!/usr/bin/env bash
# Cria as tags de versão (v<versão>) no commit do main em que cada versão apareceu pela
# primeira vez, lida de ronda.version em src/Ronda-core.js (a que o usuário vê na barra).
# Só cria as que faltam; não mexe nas que já existem.
#   ferramentas/tags-de-versao.sh            só a versão do commit atual
#   ferramentas/tags-de-versao.sh --todas    todas as versões do histórico do main
#   SIMULAR=1 ferramentas/tags-de-versao.sh --todas   só lista o que faria
set -euo pipefail

versao_em() {
	{ git show "$1:src/Ronda-core.js" 2>/dev/null || git show "$1:Ronda-core.js" 2>/dev/null || true; } \
		| grep -m1 -oP "^\t\tversion: '\K[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.]+)?" || true
}

marcar() {
	local v="$1" c="$2"
	if git rev-parse -q --verify "refs/tags/v$v" >/dev/null; then
		return
	fi
	echo "v$v → $(git log -1 --format='%h %s' "$c")"
	if [ -z "${SIMULAR:-}" ]; then
		git tag -a "v$v" "$c" -m "Ronda $v"
	fi
}

if [ "${1:-}" = "--todas" ]; then
	anterior=""
	for c in $(git rev-list --first-parent --reverse HEAD); do
		v=$(versao_em "$c")
		if [ -n "$v" ] && [ "$v" != "$anterior" ]; then
			marcar "$v" "$c"
			anterior="$v"
		fi
	done
else
	v=$(versao_em HEAD)
	[ -n "$v" ] && marcar "$v" HEAD
fi
