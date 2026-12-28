"""
Testes da adoção, das versões, da página pessoal e do login (python3 -m unittest teste_paginas).
A API da Wikipédia e o OAuth são simulados; o armazém usa SQLite temporário.
"""
import datetime
import os
import tempfile
import unittest
from unittest import mock

import adocao
import dados
import wiki

HOJE = datetime.datetime.now( datetime.timezone.utc ).date()


def ts( dias_atras, hora='12:00:00' ):
	return ( HOJE - datetime.timedelta( days=dias_atras ) ).isoformat() + 'T' + hora + 'Z'


class ApiFalsa:
	"""Responde wiki.get pelos parâmetros e guarda as chamadas"""

	def __init__( self, respostas ):
		self.respostas = respostas
		self.chamadas = []

	def __call__( self, **p ):
		self.chamadas.append( p )
		for condicao, resposta in self.respostas:
			if all( p.get( k ) == v for k, v in condicao.items() ):
				return resposta( p ) if callable( resposta ) else resposta
		raise AssertionError( 'chamada inesperada: %r' % p )


class TesteVersoes( unittest.TestCase ):
	def setUp( self ):
		wiki.limpar_cache()

	def test_versao_do_codigo_e_do_resumo( self ):
		api = ApiFalsa( [
			( { 'titles': wiki.GADGET }, { 'query': { 'pages': [ { 'title': wiki.GADGET, 'revisions': [ {
				'timestamp': '2026-12-25T18:00:00Z', 'user': 'A', 'comment': 'qualquer coisa',
				'slots': { 'main': { 'content': "var ronda = { version: '1.0.2', x: 1 };" } } } ] } ] } } ),
			( { 'titles': wiki.CANAL_DE_TESTES }, { 'query': { 'pages': [ { 'title': wiki.CANAL_DE_TESTES, 'revisions': [ {
				'timestamp': '2026-12-26T10:00:00Z', 'user': 'Robô', 'comment': 'Atualização do Ronda 1.1.0-beta.1',
				'slots': { 'main': { 'content': 'sem versão no código' } } } ] } ] } } ),
		] )
		with mock.patch.object( wiki, 'get', api ):
			g = wiki.versao_publicada( wiki.GADGET )
			t = wiki.versao_publicada( wiki.CANAL_DE_TESTES )
			wiki.versao_publicada( wiki.GADGET )

		self.assertEqual( g[ 'versao' ], '1.0.2', 'a versão vem do código' )
		self.assertEqual( t[ 'versao' ], '1.1.0-beta.1', 'sem versão no código, vale o resumo' )
		self.assertEqual( len( api.chamadas ), 2, 'a segunda leitura sai do cache' )

	def test_comparar( self ):
		c = wiki.comparar_versoes
		self.assertEqual( c( '1.0.2', '1.0.10' ), -1 )
		self.assertEqual( c( '1.1.0-beta.1', '1.1.0' ), -1, 'pré-lançamento vem antes' )
		self.assertEqual( c( '2.0.0', '1.9.9' ), 1 )
		self.assertEqual( c( '1.0.0', '1.0.0' ), 0 )

	def test_changelog_com_ligacoes_absolutas( self ):
		api = ApiFalsa( [ ( { 'action': 'parse' }, { 'parse': { 'text': '<a href="/wiki/X">x</a> <a href="//meta.wikimedia.org/">m</a>' } } ) ] )
		with mock.patch.object( wiki, 'get', api ):
			html = wiki.changelog_html()

		self.assertIn( 'href="https://pt.wikipedia.org/wiki/X"', html )
		self.assertIn( 'href="//meta.wikimedia.org/"', html, 'ligações de protocolo relativo ficam como estão' )


class TestePessoal( unittest.TestCase ):
	def setUp( self ):
		wiki.limpar_cache()

	def test_terceiros_avisos( self ):
		contribs = [
			{ 'title': 'Usuário Discussão:Vândalo', 'timestamp': ts( 2 ), 'comment': 'Terceiro aviso sobre vandalismo', 'revid': 10 },
			{ 'title': 'Usuário Discussão:Vândalo', 'timestamp': ts( 9 ), 'comment': 'Terceiro aviso sobre testes', 'revid': 9 },
			{ 'title': 'Usuário Discussão:Bloqueada', 'timestamp': ts( 3 ), 'comment': 'Terceiro aviso sobre spam', 'revid': 8 },
			{ 'title': 'Usuário Discussão:203.0.113.7', 'timestamp': ts( 4 ), 'comment': 'Terceiro aviso sobre testes', 'revid': 7 },
			{ 'title': 'Usuário Discussão:Outro', 'timestamp': ts( 1 ), 'comment': 'Segundo aviso sobre testes', 'revid': 6 },
		]
		api = ApiFalsa( [
			( { 'list': 'usercontribs', 'ucuser': 'Eu' }, { 'query': { 'usercontribs': contribs } } ),
			( { 'list': 'blocks', 'bkusers': 'Vândalo|Bloqueada' }, { 'query': { 'blocks': [ { 'user': 'Bloqueada' } ] } } ),
			( { 'list': 'blocks', 'bkip': '203.0.113.7' }, { 'query': { 'blocks': [] } } ),
			( { 'list': 'usercontribs' }, { 'query': { 'usercontribs': [ { 'user': 'Vândalo', 'timestamp': ts( 1 ) } ] } } ),
		] )
		with mock.patch.object( wiki, 'get', api ):
			avisos = wiki.terceiros_avisos( 'Eu' )

		por_nome = { a[ 'usuario' ]: a for a in avisos }
		self.assertEqual( set( por_nome ), { 'Vândalo', 'Bloqueada', '203.0.113.7' }, 'só terceiros avisos' )
		self.assertEqual( por_nome[ 'Vândalo' ][ 'situacao' ], 'editou' )
		self.assertEqual( por_nome[ 'Vândalo' ][ 'data' ], ts( 2 ), 'vale o aviso mais recente' )
		self.assertEqual( por_nome[ 'Bloqueada' ][ 'situacao' ], 'bloqueado' )
		self.assertEqual( por_nome[ '203.0.113.7' ][ 'situacao' ], 'parado' )
		self.assertEqual( avisos[ 0 ][ 'usuario' ], 'Vândalo', 'quem editou depois vem primeiro' )
		self.assertEqual( api.chamadas[ 0 ][ 'uctag' ], 'Ronda' )
		self.assertEqual( api.chamadas[ 0 ][ 'ucnamespace' ], 3 )

	def test_prazo_esr( self ):
		agora = datetime.datetime( 2026, 12, 3, 15, tzinfo=datetime.timezone.utc )
		cat = 'Categoria:!Páginas para eliminação semirrápida/'

		self.assertEqual( wiki.prazo_esr( cat + '3 de dezembro', agora )[ 'dias' ], 0 )
		self.assertEqual( wiki.prazo_esr( cat + '8 de dezembro', agora )[ 'dias' ], 5 )
		self.assertEqual( wiki.prazo_esr( cat + '30 de dezembro', agora )[ 'prazo' ].year, 2025, 'longe demais no futuro: ano anterior' )
		self.assertIsNone( wiki.prazo_esr( 'Categoria:Biografias', agora ) )
		virada = datetime.datetime( 2026, 12, 29, tzinfo=datetime.timezone.utc )
		self.assertEqual( wiki.prazo_esr( cat + '3 de janeiro', virada )[ 'prazo' ], datetime.date( 2027, 1, 3 ), 'na virada do ano, o ano seguinte' )

	def test_esr_pendentes( self ):
		api = ApiFalsa( [
			( { 'list': 'usercontribs' }, { 'query': { 'usercontribs': [
				{ 'title': 'Artigo A', 'timestamp': ts( 2 ), 'comment': 'Eliminação semirrápida: página proposta', 'revid': 3 },
				{ 'title': 'Artigo B', 'timestamp': ts( 3 ), 'comment': 'Eliminação semirrápida: página proposta', 'revid': 2 },
				{ 'title': 'Artigo C', 'timestamp': ts( 4 ), 'comment': 'Marcação: {{Sem-fontes}}', 'revid': 1 } ] } } ),
			( { 'prop': 'categories' }, lambda p: { 'query': { 'pages': [
				{ 'title': 'Artigo A', 'categories': [ { 'title': 'Categoria:!Páginas para eliminação semirrápida/%d de %s'
					% ( ( HOJE + datetime.timedelta( days=5 ) ).day, wiki.MESES[ ( HOJE + datetime.timedelta( days=5 ) ).month - 1 ] ) } ] },
				{ 'title': 'Artigo B', 'categories': [ { 'title': 'Categoria:Biografias' } ] } ] } } ),
		] )
		with mock.patch.object( wiki, 'get', api ):
			esr = wiki.esr_pendentes( 'Eu' )

		self.assertEqual( [ p[ 'titulo' ] for p in esr ], [ 'Artigo A' ], 'B perdeu a marcação; C não é ESR' )
		self.assertEqual( esr[ 0 ][ 'dias' ], 5 )
		self.assertEqual( api.chamadas[ 1 ][ 'titles' ], 'Artigo A|Artigo B' )


class TesteAdocao( unittest.TestCase ):
	def test_armazem_sqlite( self ):
		with tempfile.TemporaryDirectory() as d:
			a = adocao.Armazem( os.path.join( d, 'a.sqlite3' ) )
			a.gravar( { 'dia': '2026-12-25', 'gadget': 3, 'script': 9, 'versao_gadget': '1.0.0', 'versao_teste': '1.0.0' } )
			a.gravar( { 'dia': '2026-12-26', 'gadget': 5, 'script': 8, 'versao_gadget': '1.0.2', 'versao_teste': '1.0.3' } )
			a.gravar( { 'dia': '2026-12-26', 'gadget': 6, 'script': 8, 'versao_gadget': '1.0.2', 'versao_teste': '1.0.3' } )
			serie = a.serie()
			a.fechar()

		self.assertEqual( len( serie ), 2, 'uma foto por dia: a segunda do dia substitui a primeira' )
		self.assertEqual( serie[ -1 ][ 'gadget' ], 6 )
		self.assertEqual( adocao.lancamentos( serie ), [ { 'dia': '2026-12-25', 'versao': '1.0.0', 'gadget': 3 },
			{ 'dia': '2026-12-26', 'versao': '1.0.2', 'gadget': 6 } ] )

	def test_grafico( self ):
		g = adocao.grafico( adocao.serie_falsa() )

		self.assertEqual( len( g[ 'gadget' ].split() ), 60 )
		self.assertEqual( [ m[ 'versao' ] for m in g[ 'marcas' ] ], [ '1.0.2', '1.1.0' ], 'a primeira versão não ganha marca' )
		self.assertEqual( g[ 'eixo_y' ][ 0 ][ 'valor' ], 0 )
		self.assertGreaterEqual( g[ 'eixo_y' ][ -1 ][ 'valor' ], 38 )
		self.assertIsNone( adocao.grafico( [] ) )

	def test_foto( self ):
		with mock.patch.object( wiki, 'usuarios_do_gadget', return_value=( 12, '20261226000000' ) ), \
				mock.patch.object( wiki, 'contar_script', return_value=4 ), \
				mock.patch.object( wiki, 'versao_publicada', side_effect=lambda t: { 'versao': '1.0.2' if t == wiki.GADGET else '1.0.3' } ):
			f = adocao.foto()

		self.assertEqual( ( f[ 'gadget' ], f[ 'script' ], f[ 'versao_gadget' ], f[ 'versao_teste' ] ), ( 12, 4, '1.0.2', '1.0.3' ) )


class TesteApp( unittest.TestCase ):
	def setUp( self ):
		os.environ[ 'RONDA_FALSO' ] = '1'
		import app

		self.app = app.app
		self.cliente = app.app.test_client()

	def tearDown( self ):
		os.environ.pop( 'RONDA_FALSO', None )
		os.environ.pop( 'RONDA_OAUTH_ID', None )
		os.environ.pop( 'RONDA_OAUTH_SEGREDO', None )

	def entrar_como( self, nome ):
		with self.cliente.session_transaction() as s:
			s[ 'usuario' ] = nome

	def test_paginas( self ):
		for caminho, texto in ( ( '/adocao', 'versão do gadget' ), ( '/versoes', 'O gadget está atrás do canal de testes' ),
				( '/eu', 'Minha página' ), ( '/api/adocao.json', '"versao_gadget"' ) ):
			r = self.cliente.get( caminho )
			self.assertEqual( r.status_code, 200, caminho )
			self.assertIn( texto, r.get_data( as_text=True ), caminho )

	def test_navegacao( self ):
		html = self.cliente.get( '/versoes' ).get_data( as_text=True )

		self.assertIn( 'href="/versoes" aria-current="page"', html )
		self.assertNotIn( 'Entrar</a>', html, 'sem OAuth configurado, não oferece login' )

	def test_pagina_pessoal( self ):
		self.entrar_como( 'Exemplo 1' )
		html = self.cliente.get( '/eu' ).get_data( as_text=True )

		self.assertIn( '<h1>Exemplo 1</h1>', html )
		self.assertIn( 'Editou depois do aviso', html )
		self.assertIn( 'vence hoje', html )
		self.assertIn( 'faltam 4 dias', html )
		self.assertIn( 'Sair', html )

	def test_login( self ):
		os.environ.update( RONDA_OAUTH_ID='id', RONDA_OAUTH_SEGREDO='segredo' )
		r = self.cliente.get( '/entrar?voltar=/versoes' )
		self.assertEqual( r.status_code, 302 )
		self.assertTrue( r.location.startswith( 'https://meta.wikimedia.org/w/rest.php/oauth2/authorize?' ) )
		with self.cliente.session_transaction() as s:
			estado = s[ 'oauth_estado' ]

		self.assertEqual( self.cliente.get( '/oauth/retorno?code=x&state=errado' ).status_code, 400, 'estado diferente é recusado' )

		self.cliente.get( '/entrar?voltar=https://exemplo.com/' )
		with self.cliente.session_transaction() as s:
			estado = s[ 'oauth_estado' ]
			self.assertEqual( s[ 'oauth_destino' ], '/eu', 'não volta para outro site' )

		resposta = mock.Mock()
		resposta.json.side_effect = [ { 'access_token': 't' }, { 'username': 'Exemplo 1' } ]
		with mock.patch( 'requests.Session.post', return_value=resposta ) as post, \
				mock.patch( 'requests.Session.get', return_value=resposta ) as get:
			r = self.cliente.get( '/oauth/retorno?code=abc&state=' + estado )

		self.assertEqual( r.status_code, 302 )
		self.assertEqual( r.location, '/eu' )
		self.assertEqual( post.call_args.kwargs[ 'data' ][ 'code' ], 'abc' )
		self.assertEqual( get.call_args.kwargs[ 'headers' ][ 'Authorization' ], 'Bearer t' )
		with self.cliente.session_transaction() as s:
			self.assertEqual( dict( s ), { 'usuario': 'Exemplo 1', '_permanent': True }, 'só o nome fica na sessão' )

		self.cliente.post( '/sair' )
		with self.cliente.session_transaction() as s:
			self.assertNotIn( 'usuario', s )

	def test_estatisticas_do_usuario_filtram_pelo_ator( self ):
		import teste_dados

		os.environ.pop( 'RONDA_FALSO' )
		cur = teste_dados.CursorFalso()
		with mock.patch.object( dados, '_conectar', return_value=teste_dados.ConexaoFalsa( cur ) ), \
				mock.patch.object( dados, 'usuarios_do_gadget' ) as gadget:
			dados.coletar_banco( 'Fulano' )

		consultas = [ c for c in cur.consultas if 'change_tag_def' not in c[ 0 ] ]
		self.assertTrue( all( 'actor_name = %s' in sql and args[ -1 ] == 'Fulano' for sql, args in consultas ) )
		self.assertFalse( gadget.called, 'a página pessoal não lê o uso do gadget' )


if __name__ == '__main__':
	unittest.main()
