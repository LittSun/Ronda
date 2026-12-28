"""
Testes das estatísticas (python3 -m unittest teste_dados), sem banco: um cursor falso
responde cada consulta pelo texto, e a montagem, a página e o JSON são conferidos.
"""
import datetime
import json
import os
import tempfile
import unittest
from unittest import mock

import dados

AGORA = dados._utc()
MES = AGORA.strftime( '%Y%m' )
HOJE = AGORA.strftime( '%Y%m%d' )
TS = AGORA.strftime( '%Y%m%d%H%M%S' )


class CursorFalso:
	def __init__( self, sem_etiqueta=False ):
		self.sem_etiqueta = sem_etiqueta
		self.consultas = []
		self.linhas = []

	def __enter__( self ):
		return self

	def __exit__( self, *a ):
		return False

	def execute( self, sql, args=() ):
		self.consultas.append( ( ' '.join( sql.split() ), args ) )
		s = ' '.join( sql.split() )
		if 'change_tag_def' in s:
			self.linhas = [] if self.sem_etiqueta else [ ( 7, ) ]
		elif 'querycache' in s:
			self.linhas = [ ( 12, ) ]
		elif 'SELECT actor_name' in s and 'actor_revision' in s:
			self.linhas = [ ( b'Fulano', 10, TS ), ( b'Beltrana', 3, '20200101000000' ) ]
		elif 'SELECT actor_name' in s and 'actor_logging' in s:
			self.linhas = [ ( b'Fulano', 5, TS ), ( b'Sicrano', 2, TS ) ]
		elif 'page_namespace' in s:
			self.linhas = [ ( 0, 8 ), ( 3, 5 ) ]
		elif 'LEFT( log_timestamp, 6 )' in s:
			self.linhas = [ ( MES.encode(), b'delete', b'delete', 4 ), ( MES.encode(), b'patrol', b'patrol', 3 ) ]
		elif 'LEFT( rev_timestamp, 6 )' in s:
			self.linhas = [ ( MES.encode(), 13 ) ]
		elif 'LEFT( log_timestamp, 8 )' in s:
			self.linhas = [ ( HOJE.encode(), 7 ) ]
		elif 'LEFT( rev_timestamp, 8 )' in s:
			self.linhas = [ ( HOJE.encode(), 13 ) ]
		else:
			raise AssertionError( 'consulta inesperada: ' + s )

	def fetchall( self ):
		return self.linhas


class ConexaoFalsa:
	def __init__( self, cursor ):
		self.cur = cursor
		self.fechada = False

	def cursor( self ):
		return self.cur

	def close( self ):
		self.fechada = True


class TesteDados( unittest.TestCase ):
	def coletar( self, **kw ):
		cur = CursorFalso( **kw )
		conn = ConexaoFalsa( cur )
		with mock.patch.object( dados, '_conectar', return_value=conn ), \
				mock.patch.object( dados, 'contar_script', return_value=4 ):
			e = dados.coletar_banco()
		self.assertTrue( conn.fechada, 'a conexão é fechada' )
		return e, cur

	def test_totais_e_listas( self ):
		e, cur = self.coletar()
		t = e[ 'totais' ]

		self.assertEqual( ( t[ 'edicoes' ], t[ 'registros' ], t[ 'acoes' ] ), ( 13, 7, 20 ) )
		self.assertEqual( t[ 'usuarios' ], 3 )
		self.assertEqual( t[ 'usuarios_30_dias' ], 2, 'Beltrana não usa há anos' )
		self.assertEqual( ( t[ 'gadget' ], t[ 'script' ] ), ( 12, 4 ) )
		self.assertEqual( e[ 'registros' ], [ { 'tipo': 'Eliminações', 'total': 4 }, { 'tipo': 'Patrulhas', 'total': 3 } ] )
		self.assertEqual( e[ 'dominios' ][ 1 ], { 'dominio': 'Discussão de usuário', 'total': 5 } )
		self.assertEqual( e[ 'usuarios' ][ 0 ], { 'usuario': 'Fulano', 'edicoes': 10, 'registros': 5, 'total': 15 } )
		self.assertEqual( len( e[ 'dias' ] ), 30 )
		self.assertEqual( e[ 'dias' ][ -1 ][ 'edicoes' ], 13, 'hoje é o último dia' )
		# Toda consulta filtra pela etiqueta encontrada
		self.assertTrue( all( c[ 1 ][ :1 ] == ( 7, ) for c in cur.consultas[ 1: ] if 'querycache' not in c[ 0 ] ) )

	def test_sem_etiqueta( self ):
		e, cur = self.coletar( sem_etiqueta=True )

		self.assertEqual( e[ 'totais' ][ 'acoes' ], 0 )
		self.assertEqual( len( cur.consultas ), 1, 'sem a etiqueta, não consulta mais nada' )

	def test_cache( self ):
		with tempfile.TemporaryDirectory() as d:
			caminho = os.path.join( d, 'c.json' )
			with mock.patch.object( dados, 'CACHE', caminho ), \
					mock.patch.object( dados, 'coletar_banco', return_value={ 'n': 1 } ) as coletar:
				self.assertEqual( dados.estatisticas(), { 'n': 1 } )
				self.assertEqual( dados.estatisticas(), { 'n': 1 } )
				self.assertEqual( coletar.call_count, 1, 'a segunda visita lê do cache' )
				dados.estatisticas( forcar=True )
				self.assertEqual( coletar.call_count, 2 )
			with open( caminho ) as f:
				self.assertEqual( json.load( f ), { 'n': 1 } )


class TesteApp( unittest.TestCase ):
	def setUp( self ):
		os.environ[ 'RONDA_FALSO' ] = '1'
		import app

		self.cliente = app.app.test_client()

	def tearDown( self ):
		del os.environ[ 'RONDA_FALSO' ]

	def test_pagina( self ):
		r = self.cliente.get( '/' )
		html = r.get_data( as_text=True )

		self.assertEqual( r.status_code, 200 )
		self.assertIn( 'Estatísticas do Ronda', html )
		self.assertIn( 'Discussão de usuário', html )
		self.assertIn( 'Exemplo 1', html )
		# Codex: tokens, modo escuro só pela preferência do sistema, componentes
		self.assertIn( 'codex/theme-wikimedia-ui-root.css', html )
		self.assertIn( 'theme-wikimedia-ui-mode-dark.css" media="(prefers-color-scheme: dark)"', html )
		self.assertIn( 'codex/codex.style.css', html )
		self.assertEqual( html.count( 'class="cdx-table"' ), 3 )
		self.assertEqual( html.count( 'cdx-card__text__title' ), 6 )
		self.assertIn( 'Especial:Contribui%C3%A7%C3%B5es/Exemplo_1">Exemplo 1</a>', html )

	def test_json( self ):
		r = self.cliente.get( '/api/estatisticas.json' )

		self.assertEqual( r.status_code, 200 )
		self.assertEqual( r.headers[ 'Access-Control-Allow-Origin' ], '*' )
		self.assertIn( 'totais', r.get_json() )

	def test_banco_fora( self ):
		del os.environ[ 'RONDA_FALSO' ]
		import app

		with mock.patch.object( dados, 'estatisticas', side_effect=RuntimeError( 'sem banco' ) ):
			r = self.cliente.get( '/' )
		os.environ[ 'RONDA_FALSO' ] = '1'
		self.assertEqual( r.status_code, 503 )
		self.assertIn( 'indisponíveis', r.get_data( as_text=True ) )
		self.assertIn( 'cdx-message--error', r.get_data( as_text=True ) )


if __name__ == '__main__':
	unittest.main()


class TesteGadgetUsage( unittest.TestCase ):
	"""O número do gadget vem do querycache da Especial:GadgetUsage, pela preferência gadget-Ronda"""

	class Cursor:
		def __init__( self, titulos ):
			self.titulos = titulos
			self.linhas = []

		def execute( self, sql, args=() ):
			import fnmatch

			if 'querycache_info' in sql:
				self.linhas = [ ( b'20261228031500', ) ]
				return
			exato, padrao = args
			self.linhas = [ ( n, ) for t, n in self.titulos
				if t == exato or fnmatch.fnmatchcase( t, padrao.replace( '%', '*' ) ) ]

		def fetchall( self ):
			return self.linhas

	def test_formato_atual( self ):
		cur = self.Cursor( [ ( '{name=gadget-Ronda-core,optin=0,optout=0}', 99 ), ( '{name=gadget-Ronda,optin=7,optout=0}', 7 ),
			( '{name=gadget-HotCat,optin=500,optout=3}', 500 ) ] )
		self.assertEqual( dados.usuarios_do_gadget( cur ), ( 7, '20261228031500' ) )

	def test_formato_antigo( self ):
		cur = self.Cursor( [ ( 'gadget-Ronda', 5 ), ( 'gadget-Ronda-core', 1 ) ] )
		self.assertEqual( dados.usuarios_do_gadget( cur )[ 0 ], 5 )

	def test_sem_o_gadget_no_cache( self ):
		cur = self.Cursor( [ ( '{name=gadget-HotCat,optin=500,optout=3}', 500 ) ] )
		self.assertIsNone( dados.usuarios_do_gadget( cur )[ 0 ], 'ainda não contado: sem número, não zero' )
