"""
Estatísticas de uso do Ronda: aplicação web do Toolforge (webservice python3.11).

Rotas:
  /                      página com totais, gráficos e tabelas
  /api/estatisticas.json os mesmos dados, para quem quiser usar
"""
import urllib.parse

import flask
import markupsafe

import dados

WIKI = 'https://pt.wikipedia.org/wiki/'

app = flask.Flask( __name__ )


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


@app.route( '/' )
def inicio():
	try:
		e = dados.estatisticas()
	except Exception as erro:  # banco indisponível: página com o erro, não um 500 genérico
		app.logger.exception( 'Falha ao ler as estatísticas' )
		return flask.render_template( 'erro.html', erro=str( erro ) ), 503
	maior_mes = max( [ m[ 'edicoes' ] + m[ 'registros' ] for m in e[ 'meses' ] ] or [ 1 ] ) or 1
	maior_dia = max( [ d[ 'edicoes' ] + d[ 'registros' ] for d in e[ 'dias' ] ] or [ 1 ] ) or 1
	usuarios = [ [ ligacao_usuario( u[ 'usuario' ] ), milhar( u[ 'edicoes' ] ), milhar( u[ 'registros' ] ), milhar( u[ 'total' ] ) ]
		for u in e[ 'usuarios' ] ]
	return flask.render_template( 'index.html', e=e, maior_mes=maior_mes, maior_dia=maior_dia,
		rotulo_mes=mes, rotulo_dia=dia, usuarios=usuarios,
		dominios=[ [ d[ 'dominio' ], milhar( d[ 'total' ] ) ] for d in e[ 'dominios' ] ],
		registros=[ [ r[ 'tipo' ], milhar( r[ 'total' ] ) ] for r in e[ 'registros' ] ] )


def ligacao_usuario( nome ):
	url = WIKI + 'Especial:Contribui%C3%A7%C3%B5es/' + urllib.parse.quote( nome.replace( ' ', '_' ) )
	return markupsafe.Markup( '<a href="{}">{}</a>' ).format( url, nome )


@app.route( '/api/estatisticas.json' )
def api():
	try:
		resposta = flask.jsonify( dados.estatisticas() )
	except Exception as erro:
		return flask.jsonify( { 'erro': str( erro ) } ), 503
	resposta.headers[ 'Access-Control-Allow-Origin' ] = '*'
	return resposta


if __name__ == '__main__':
	app.run( debug=True )
