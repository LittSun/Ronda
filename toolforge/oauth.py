"""
Entrar com a conta da Wikimedia (OAuth 2.0, só identificação).

A ferramenta não edita nada nem pede permissões: o consumidor é do tipo "só verificar a
identidade". Depois do login, guarda apenas o nome de usuário num cookie de sessão
assinado; o token de acesso é usado uma vez, para ler o perfil, e descartado.

Variáveis (toolforge envvars create …):
  RONDA_OAUTH_ID       identificador do consumidor (client ID)
  RONDA_OAUTH_SEGREDO  segredo do consumidor (client secret)
  RONDA_SEGREDO        chave que assina o cookie de sessão (texto aleatório longo)
"""
import os
import secrets
from urllib.parse import urlencode

import flask

META = 'https://meta.wikimedia.org/w/rest.php/oauth2/'
AGENTE = 'RondaEstatisticas/1.0 (https://ronda.toolforge.org; https://github.com/LittSun/Ronda)'

bp = flask.Blueprint( 'oauth', __name__ )


def configurado():
	return bool( os.environ.get( 'RONDA_OAUTH_ID' ) and os.environ.get( 'RONDA_OAUTH_SEGREDO' ) )


def usuario_atual():
	return flask.session.get( 'usuario' )


def _destino_seguro( destino ):
	"""Só caminhos desta ferramenta ("/eu"), nunca outro site"""
	return destino if destino and destino.startswith( '/' ) and not destino.startswith( '//' ) else flask.url_for( 'eu' )


@bp.route( '/entrar' )
def entrar():
	if not configurado():
		flask.abort( 503, 'O login ainda não foi configurado nesta ferramenta.' )
	estado = secrets.token_urlsafe( 24 )
	flask.session[ 'oauth_estado' ] = estado
	flask.session[ 'oauth_destino' ] = _destino_seguro( flask.request.args.get( 'voltar' ) )
	return flask.redirect( META + 'authorize?' + urlencode( {
		'response_type': 'code', 'client_id': os.environ[ 'RONDA_OAUTH_ID' ], 'state': estado } ) )


@bp.route( '/oauth/retorno' )
def retorno():
	import requests

	estado = flask.session.pop( 'oauth_estado', None )
	if not estado or not secrets.compare_digest( estado, flask.request.args.get( 'state', '' ) ):
		flask.abort( 400, 'Pedido de login inválido ou expirado. Tente entrar de novo.' )
	if 'code' not in flask.request.args:
		return flask.redirect( flask.url_for( 'inicio' ) )  # recusou a autorização

	s = requests.Session()
	s.headers[ 'User-Agent' ] = AGENTE
	token = s.post( META + 'access_token', data={
		'grant_type': 'authorization_code', 'code': flask.request.args[ 'code' ],
		'client_id': os.environ[ 'RONDA_OAUTH_ID' ], 'client_secret': os.environ[ 'RONDA_OAUTH_SEGREDO' ] }, timeout=15 )
	token.raise_for_status()
	perfil = s.get( META + 'resource/profile', timeout=15,
		headers={ 'Authorization': 'Bearer ' + token.json()[ 'access_token' ] } )
	perfil.raise_for_status()

	destino = _destino_seguro( flask.session.pop( 'oauth_destino', None ) )
	flask.session.clear()
	flask.session.permanent = True
	flask.session[ 'usuario' ] = perfil.json()[ 'username' ]
	return flask.redirect( destino )


@bp.route( '/sair', methods=[ 'POST' ] )
def sair():
	flask.session.clear()
	return flask.redirect( flask.url_for( 'inicio' ) )
