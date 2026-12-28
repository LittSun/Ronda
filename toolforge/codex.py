"""
Baixa os estilos do Codex (sistema de design da Wikimedia) para static/codex/.

O Codex é GPL-2.0+ e o repositório é MIT, então os arquivos não ficam no git: este script
os busca no registro do npm, confere a integridade (sha512) e extrai só o CSS usado.
Rode na instalação e ao trocar de versão:

    python3 codex.py
"""
import base64
import hashlib
import io
import json
import os
import sys
import tarfile
import urllib.request

VERSAO = '2.6.0'
PASTA = os.path.join( os.path.dirname( os.path.abspath( __file__ ) ), 'static', 'codex' )
AGENTE = 'RondaEstatisticas/1.0 (https://github.com/LittSun/Ronda)'

# pacote → arquivos dentro de package/dist
ARQUIVOS = {
	'@wikimedia/codex-design-tokens': [ 'theme-wikimedia-ui-root.css', 'theme-wikimedia-ui-mode-dark.css' ],
	'@wikimedia/codex': [ 'codex.style.css' ],
}


def _baixar( url ):
	pedido = urllib.request.Request( url, headers={ 'User-Agent': AGENTE } )
	with urllib.request.urlopen( pedido, timeout=30 ) as r:
		return r.read()


def baixar_pacote( nome ):
	meta = json.loads( _baixar( 'https://registry.npmjs.org/' + nome + '/' + VERSAO ) )
	pacote = _baixar( meta[ 'dist' ][ 'tarball' ] )
	algoritmo, esperado = meta[ 'dist' ][ 'integrity' ].split( '-', 1 )
	if algoritmo != 'sha512' or base64.b64encode( hashlib.sha512( pacote ).digest() ).decode() != esperado:
		raise SystemExit( 'Integridade não confere: ' + nome )
	return pacote


def main():
	os.makedirs( PASTA, exist_ok=True )
	for nome, arquivos in ARQUIVOS.items():
		with tarfile.open( fileobj=io.BytesIO( baixar_pacote( nome ) ), mode='r:gz' ) as tar:
			for arquivo in arquivos:
				conteudo = tar.extractfile( 'package/dist/' + arquivo ).read()
				with open( os.path.join( PASTA, arquivo ), 'wb' ) as f:
					f.write( conteudo )
				print( 'Codex', VERSAO, '→', arquivo )
	with open( os.path.join( PASTA, 'VERSAO' ), 'w' ) as f:
		f.write( VERSAO + '\n' )


if __name__ == '__main__':
	sys.exit( main() )
