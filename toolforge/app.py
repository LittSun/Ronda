"""
Estatísticas de uso do Ronda: aplicação web do Toolforge (webservice python3.11).

Rotas:
  /                      totais, gráficos e tabelas de todos
  /adocao                contas com o gadget e com o canal de testes ao longo do tempo
  /versoes               versão do gadget, do canal de testes e do repositório; histórico de versões
  /eu                    página pessoal (login com a conta da Wikimedia)
  /api/estatisticas.json os dados de /, em JSON
  /api/adocao.json       a série de /adocao, em JSON
"""
import datetime
import os
import secrets
import urllib.parse

import flask
import markupsafe

import adocao
import dados
import oauth
import wiki

app = flask.Flask( __name__ )
app.secret_key = os.environ.get( 'RONDA_SEGREDO' ) or secrets.token_hex( 32 )
app.config.update( SESSION_COOKIE_SECURE=os.environ.get( 'RONDA_FALSO' ) != '1',
	SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE='Lax',
	PERMANENT_SESSION_LIFETIME=datetime.timedelta( days=30 ) )
app.register_blueprint( oauth.bp )
app.jinja_env.globals.update( comparar=wiki.comparar_versoes, ligacao=wiki.ligacao )


@app.template_filter( 'milhar' )
def milhar( n ):
	return '—' if n is None else '{:,}'.format( n ).replace( ',', '.' )


@app.template_filter( 'mes' )
def mes( m ):
	nomes = [ 'jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez' ]
	return nomes[ int( m[ 5:7 ] ) - 1 ] + '/' + m[ 2:4 ]


@app.template_filter( 'dia' )
def dia( d ):
	return d[ 8:10 ] + '/' + d[ 5:7 ]


@app.template_filter( 'data' )
def data( ts ):
	"""'2026-12-26T21:30:00Z' ou '2026-12-26' → '26/12/2026' (com a hora, se houver)"""
	if not ts:
		return '—'
	d = ts[ 8:10 ] + '/' + ts[ 5:7 ] + '/' + ts[ :4 ]
	return d + ( ' ' + ts[ 11:16 ] + ' UTC' if len( ts ) > 10 else '' )


@app.context_processor
def comum():
	return { 'usuario': oauth.usuario_atual(), 'login': oauth.configurado() }


def ligacao_usuario( nome ):
	url = wiki.WIKI + '/wiki/Especial:Contribui%C3%A7%C3%B5es/' + urllib.parse.quote( nome.replace( ' ', '_' ) )
	return markupsafe.Markup( '<a href="{}">{}</a>' ).format( url, nome )


def contexto( e ):
	"""Valores para os gráficos e tabelas de um conjunto de estatísticas"""
	return {
		'e': e,
		'maior_mes': max( [ m[ 'edicoes' ] + m[ 'registros' ] for m in e[ 'meses' ] ] or [ 1 ] ) or 1,
		'maior_dia': max( [ d[ 'edicoes' ] + d[ 'registros' ] for d in e[ 'dias' ] ] or [ 1 ] ) or 1,
		'rotulo_mes': mes, 'rotulo_dia': dia,
		'dominios': [ [ d[ 'dominio' ], milhar( d[ 'total' ] ) ] for d in e[ 'dominios' ] ],
		'registros': [ [ r[ 'tipo' ], milhar( r[ 'total' ] ) ] for r in e[ 'registros' ] ],
	}


def indisponivel( erro ):
	app.logger.exception( 'Falha ao ler os dados' )
	return flask.render_template( 'erro.html', erro=str( erro ) ), 503


@app.route( '/' )
def inicio():
	try:
		e = dados.estatisticas()
	except Exception as erro:
		return indisponivel( erro )
	usuarios = [ [ ligacao_usuario( u[ 'usuario' ] ), milhar( u[ 'edicoes' ] ), milhar( u[ 'registros' ] ), milhar( u[ 'total' ] ) ]
		for u in e[ 'usuarios' ] ]
	return flask.render_template( 'index.html', usuarios=usuarios, aba='inicio', **contexto( e ) )


@app.route( '/adocao' )
def adocao_pagina():
	try:
		serie = adocao.serie()
	except Exception as erro:
		return indisponivel( erro )
	return flask.render_template( 'adocao.html', aba='adocao', serie=serie, grafico=adocao.grafico( serie ),
		tabela_versoes=[ [ v[ 'versao' ], data( v[ 'dia' ] ), milhar( v[ 'gadget' ] ) ]
			for v in reversed( adocao.lancamentos( serie ) ) ],
		tabela_dias=[ [ data( p[ 'dia' ] ), milhar( p[ 'gadget' ] ), milhar( p[ 'script' ] ) ] for p in reversed( serie[ -10: ] ) ] )


@app.route( '/versoes' )
def versoes():
	if os.environ.get( 'RONDA_FALSO' ) == '1':
		return flask.render_template( 'versoes.html', aba='versoes', **wiki.versoes_falsas() )
	try:
		gadget = wiki.versao_publicada( wiki.GADGET )
		teste = wiki.versao_publicada( wiki.CANAL_DE_TESTES )
		historico = wiki.historico_do_gadget()
	except Exception as erro:
		return indisponivel( erro )
	try:
		changelog = markupsafe.Markup( wiki.changelog_html() )
	except Exception:
		changelog = None
	return flask.render_template( 'versoes.html', aba='versoes', gadget=gadget, teste=teste,
		repositorio=wiki.versao_do_repositorio(), historico=historico, changelog=changelog )


@app.route( '/eu' )
def eu():
	usuario = oauth.usuario_atual()
	if not usuario:
		return flask.render_template( 'entrar.html', aba='eu' )
	try:
		e = dados.do_usuario( usuario )
	except Exception as erro:
		return indisponivel( erro )
	avisos, esr, falhas = [], [], []
	if os.environ.get( 'RONDA_FALSO' ) == '1':
		avisos, esr = wiki.pessoal_falso()
	else:
		try:
			avisos = wiki.em_cache( 'avisos:' + usuario, lambda: wiki.terceiros_avisos( usuario ), 300 )
		except Exception:
			app.logger.exception( 'Terceiros avisos' )
			falhas.append( 'terceiros avisos' )
		try:
			esr = wiki.em_cache( 'esr:' + usuario, lambda: wiki.esr_pendentes( usuario ), 300 )
		except Exception:
			app.logger.exception( 'ESR' )
			falhas.append( 'eliminações semirrápidas' )
	return flask.render_template( 'eu.html', aba='eu', avisos=avisos, esr=esr, falhas=falhas,
		contribuicoes=wiki.ligacao( 'Especial:Contribuições/' + usuario ), **contexto( e ) )


def _json( funcao ):
	try:
		resposta = flask.jsonify( funcao() )
	except Exception as erro:
		return flask.jsonify( { 'erro': str( erro ) } ), 503
	resposta.headers[ 'Access-Control-Allow-Origin' ] = '*'
	return resposta


@app.route( '/api/estatisticas.json' )
def api():
	return _json( dados.estatisticas )


@app.route( '/api/adocao.json' )
def api_adocao():
	return _json( adocao.serie )


if __name__ == '__main__':
	app.run( debug=True )
