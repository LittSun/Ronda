"""
Histórico de adoção do Ronda: uma foto por dia de quantas contas usam o gadget
(Especial:GadgetUsage) e o canal de testes, com a versão publicada em cada um.

O MediaWiki só mostra o número do momento, então quem guarda a série é esta ferramenta,
no ToolsDB (banco <usuário>__ronda). Fora do Toolforge, ou com RONDA_ARMAZEM=caminho,
usa um arquivo SQLite (desenvolvimento e testes).

Job diário (jobs.yaml):  python adocao.py
"""
import configparser
import datetime
import os
import sqlite3

import wiki

TABELA = '''CREATE TABLE IF NOT EXISTS adocao (
	dia DATE NOT NULL PRIMARY KEY,
	gadget INT NULL,
	script INT NULL,
	versao_gadget VARCHAR(32) NULL,
	versao_teste VARCHAR(32) NULL,
	gadget_atualizado VARCHAR(14) NULL
)'''
CNF = os.path.expanduser( '~/replica.my.cnf' )
TOOLSDB = 'tools.db.svc.wikimedia.cloud'


class Armazem:
	"""ToolsDB (MySQL) no Toolforge; SQLite fora dele"""

	def __init__( self, caminho=None ):
		caminho = caminho or os.environ.get( 'RONDA_ARMAZEM' )
		self.sqlite = bool( caminho ) or not os.path.exists( CNF )
		if self.sqlite:
			self.conn = sqlite3.connect( caminho or os.path.join( os.path.dirname( __file__ ), 'adocao.sqlite3' ) )
			self.marca = '?'
		else:
			import pymysql

			cnf = configparser.ConfigParser()
			cnf.read( CNF )
			usuario = cnf[ 'client' ][ 'user' ].strip( "'\"" )
			self.conn = pymysql.connect( host=TOOLSDB, read_default_file=CNF, charset='utf8mb4', autocommit=True )
			with self.conn.cursor() as cur:
				cur.execute( 'CREATE DATABASE IF NOT EXISTS `' + usuario + '__ronda`' )
				cur.execute( 'USE `' + usuario + '__ronda`' )
			self.marca = '%s'
		self._executar( TABELA )

	def _executar( self, sql, args=() ):
		cur = self.conn.cursor()
		cur.execute( sql.replace( '?', self.marca ), args )
		if self.sqlite:
			self.conn.commit()
		return cur

	def gravar( self, foto ):
		campos = [ 'dia', 'gadget', 'script', 'versao_gadget', 'versao_teste', 'gadget_atualizado' ]
		valores = [ foto.get( c ) for c in campos ]
		if self.sqlite:
			sql = 'INSERT OR REPLACE INTO adocao (' + ', '.join( campos ) + ') VALUES (' + ', '.join( '?' * len( campos ) ) + ')'
		else:
			sql = ( 'INSERT INTO adocao (' + ', '.join( campos ) + ') VALUES (' + ', '.join( '?' * len( campos ) ) + ') '
				'ON DUPLICATE KEY UPDATE ' + ', '.join( c + ' = VALUES(' + c + ')' for c in campos[ 1: ] ) )
		self._executar( sql, valores )

	def serie( self ):
		linhas = self._executar( 'SELECT dia, gadget, script, versao_gadget, versao_teste FROM adocao ORDER BY dia' ).fetchall()
		return [ { 'dia': str( d ), 'gadget': g, 'script': s, 'versao_gadget': vg, 'versao_teste': vt }
			for d, g, s, vg, vt in linhas ]

	def fechar( self ):
		self.conn.close()


# ---------------------------------------------------------------- foto do dia

def usuarios_do_gadget():
	"""( contas com o gadget, quando o MediaWiki atualizou o número ) pela réplica; ( None, None ) se falhar"""
	try:
		import dados

		conn = dados._conectar()
		try:
			with conn.cursor() as cur:
				n = dados._consultar( cur, "SELECT qc_value FROM querycache WHERE qc_type = 'GadgetUsage' AND qc_title = %s",
					( 'Ronda', ) )
				t = dados._consultar( cur, "SELECT qci_timestamp FROM querycache_info WHERE qci_type = 'GadgetUsage'" )
		finally:
			conn.close()
		return ( int( n[ 0 ][ 0 ] ) if n else 0 ), ( str( t[ 0 ][ 0 ] ) if t else None )
	except Exception:
		return None, None


def foto():
	"""Situação de hoje: usuários e versões"""
	gadget, atualizado = usuarios_do_gadget()
	return {
		'dia': datetime.datetime.now( datetime.timezone.utc ).date().isoformat(),
		'gadget': gadget,
		'script': wiki.contar_script(),
		'versao_gadget': wiki.versao_publicada( wiki.GADGET )[ 'versao' ],
		'versao_teste': wiki.versao_publicada( wiki.CANAL_DE_TESTES )[ 'versao' ],
		'gadget_atualizado': atualizado,
	}


# ---------------------------------------------------------------- leitura para a página

def lancamentos( serie ):
	"""Dias em que a versão do gadget mudou: [ { dia, versao, gadget } ]"""
	saida, anterior = [], None
	for p in serie:
		v = p[ 'versao_gadget' ]
		if v and v != anterior:
			saida.append( { 'dia': p[ 'dia' ], 'versao': v, 'gadget': p[ 'gadget' ] } )
			anterior = v
	return saida


def grafico( serie, largura=900, altura=220, margem=( 12, 12, 28, 44 ) ):
	"""
	Coordenadas para o gráfico de linhas em SVG (feito no template, sem JavaScript):
	{ largura, altura, gadget: 'pontos', script: 'pontos', marcas: [ { x, versao } ], eixo_y: [ { y, valor } ],
	  eixo_x: [ { x, rotulo } ] }. Vazio se não houver pontos.
	"""
	pontos = [ p for p in serie if p[ 'gadget' ] is not None or p[ 'script' ] is not None ]
	if not pontos:
		return None
	topo, direita, baixo, esquerda = margem
	maior = max( max( p[ 'gadget' ] or 0, p[ 'script' ] or 0 ) for p in pontos ) or 1
	passo = _passo( maior )
	teto = passo * -( -maior // passo )
	n = len( pontos )
	w, h = largura - esquerda - direita, altura - topo - baixo

	def x( i ):
		return round( esquerda + ( w * i / ( n - 1 ) if n > 1 else w / 2 ), 1 )

	def y( v ):
		return round( topo + h - h * v / teto, 1 )

	def linha( chave ):
		return ' '.join( '%s,%s' % ( x( i ), y( p[ chave ] ) ) for i, p in enumerate( pontos ) if p[ chave ] is not None )

	marcas, anterior = [], None
	for i, p in enumerate( pontos ):
		if p[ 'versao_gadget' ] and p[ 'versao_gadget' ] != anterior:
			if anterior is not None:
				marcas.append( { 'x': x( i ), 'versao': p[ 'versao_gadget' ] } )
			anterior = p[ 'versao_gadget' ]
	cada = max( 1, n // 6 )
	return {
		'largura': largura, 'altura': altura, 'base': topo + h, 'esquerda': esquerda, 'direita': largura - direita, 'topo': topo,
		'gadget': linha( 'gadget' ), 'script': linha( 'script' ), 'marcas': marcas,
		'eixo_y': [ { 'y': y( v ), 'valor': v } for v in range( 0, teto + 1, passo ) ],
		'eixo_x': [ { 'x': x( i ), 'rotulo': p[ 'dia' ][ 8:10 ] + '/' + p[ 'dia' ][ 5:7 ] }
			for i, p in enumerate( pontos ) if i % cada == 0 or i == n - 1 ],
		'ultimo': pontos[ -1 ],
	}


def _passo( maior ):
	"""Intervalo "redondo" para umas 4 linhas de grade"""
	bruto = maior / 4
	ordem = 10 ** max( 0, len( str( int( bruto ) ) ) - 1 )
	for m in ( 1, 2, 5, 10 ):
		if bruto <= m * ordem:
			return max( 1, m * ordem )
	return 10 * ordem


def serie_falsa():
	"""Dados simulados para RONDA_FALSO=1: 60 dias, com três lançamentos"""
	hoje = datetime.date.today()
	saida = []
	for i in range( 60 ):
		d = hoje - datetime.timedelta( days=59 - i )
		versao = '1.0.0' if i < 20 else '1.0.2' if i < 45 else '1.1.0'
		saida.append( { 'dia': d.isoformat(), 'gadget': 3 + i // 2 + ( 6 if i >= 45 else 0 ), 'script': max( 2, 14 - i // 6 ),
			'versao_gadget': versao, 'versao_teste': versao } )
	return saida


def serie():
	if os.environ.get( 'RONDA_FALSO' ) == '1':
		return serie_falsa()
	a = Armazem()
	try:
		return a.serie()
	finally:
		a.fechar()


if __name__ == '__main__':
	f = foto()
	a = Armazem()
	try:
		a.gravar( f )
	finally:
		a.fechar()
	print( 'Adoção gravada:', f )
