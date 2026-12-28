"""
Leituras pela API da Wikipédia em português: versões publicadas, histórico do gadget,
o histórico de versões (changelog) já renderizado e as listas da página pessoal.

Tudo o que é lido aqui é público. Os resultados ficam num cache em memória por alguns
minutos (CACHE_API), para que recarregar a página não repita as chamadas.
"""
import datetime
import re
import threading
import time

API = 'https://pt.wikipedia.org/w/api.php'
WIKI = 'https://pt.wikipedia.org'
AGENTE = 'RondaEstatisticas/1.0 (https://ronda.toolforge.org; https://github.com/LittSun/Ronda)'
CACHE_API = 600

GADGET = 'MediaWiki:Gadget-Ronda-core.js'
CANAL_DE_TESTES = 'Usuário:Little Sunshine/Scripts/Ronda-core.js'
CHANGELOG = 'Wikipédia:Scripts/Ronda/Changelog'
REPOSITORIO = 'https://raw.githubusercontent.com/LittSun/Ronda/main/package.json'

# Mesmos padrões do ronda.publishedVersion (Ronda-core.js)
VERSAO_NO_CODIGO = re.compile( r"\bversion\s*:\s*'(\d+\.\d+\.\d+[^']*)'" )
VERSAO_NO_RESUMO = re.compile( r'(\d+\.\d+\.\d+(?:-[\w.]+)?)' )

# ESR: subcategoria diária com a data em que o prazo vence (ronda.esr, Ronda-core.js)
ESR_DIAS = 7
ESR_CATEGORIA = re.compile( r'eliminação semirrápida/(\d{1,2}) de ([a-zç]+)(?: de (\d{4}))?\s*$', re.I )
MESES = [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro',
	'outubro', 'novembro', 'dezembro' ]

# Resumos do Ronda (Ronda-patrulha.js e Ronda-paginas.js)
TERCEIRO_AVISO = 'Terceiro aviso'
ESR_RESUMO = 'Eliminação semirrápida: página proposta'

_cache = {}
_trava = threading.Lock()


def _agora():
	return datetime.datetime.now( datetime.timezone.utc )


def _sessao():
	import requests

	s = requests.Session()
	s.headers[ 'User-Agent' ] = AGENTE
	return s


def get( **params ):
	"""Uma chamada à API (formatversion 2), sem cache"""
	params.update( format='json', formatversion=2 )
	r = _sessao().get( API, params=params, timeout=15 )
	r.raise_for_status()
	dados = r.json()
	if 'error' in dados:
		raise RuntimeError( dados[ 'error' ].get( 'info', 'erro da API' ) )
	return dados


def em_cache( chave, funcao, validade=CACHE_API ):
	"""Resultado de funcao(), guardado por `validade` segundos"""
	with _trava:
		item = _cache.get( chave )
		if item and time.time() - item[ 0 ] < validade:
			return item[ 1 ]
	valor = funcao()
	with _trava:
		_cache[ chave ] = ( time.time(), valor )
	return valor


def limpar_cache():
	with _trava:
		_cache.clear()


def ligacao( titulo ):
	from urllib.parse import quote

	return WIKI + '/wiki/' + quote( titulo.replace( ' ', '_' ), safe='/:' )


# ---------------------------------------------------------------- versões

def versao_publicada( titulo ):
	"""{ versao, data, usuario, resumo, titulo, ligacao } da última edição da página"""
	def ler():
		pag = get( action='query', titles=titulo, prop='revisions', rvslots='main', rvlimit=1,
			rvprop='timestamp|user|comment|content' )[ 'query' ][ 'pages' ][ 0 ]
		rev = ( pag.get( 'revisions' ) or [ {} ] )[ 0 ]
		codigo = rev.get( 'slots', {} ).get( 'main', {} ).get( 'content', '' )
		m = VERSAO_NO_CODIGO.search( codigo ) or VERSAO_NO_RESUMO.search( rev.get( 'comment', '' ) )
		return { 'titulo': titulo, 'ligacao': ligacao( titulo ), 'versao': m.group( 1 ) if m else None,
			'data': rev.get( 'timestamp' ), 'usuario': rev.get( 'user' ), 'resumo': rev.get( 'comment', '' ),
			'existe': not pag.get( 'missing' ) }

	return em_cache( 'versao:' + titulo, ler )


def versao_do_repositorio():
	"""Versão na main do GitHub (package.json); None se não der para ler"""
	def ler():
		try:
			r = _sessao().get( REPOSITORIO, timeout=10 )
			r.raise_for_status()
			return r.json().get( 'version' )
		except Exception:
			return None

	return em_cache( 'versao:repositorio', ler )


def historico_do_gadget( limite=30 ):
	"""Últimas edições do gadget: [ { data, usuario, resumo, versao, revid } ]"""
	def ler():
		pag = get( action='query', titles=GADGET, prop='revisions', rvlimit=limite,
			rvprop='ids|timestamp|user|comment' )[ 'query' ][ 'pages' ][ 0 ]
		saida = []
		for rev in pag.get( 'revisions', [] ):
			m = VERSAO_NO_RESUMO.search( rev.get( 'comment', '' ) )
			saida.append( { 'data': rev[ 'timestamp' ], 'usuario': rev.get( 'user' ), 'resumo': rev.get( 'comment', '' ),
				'versao': m.group( 1 ) if m else None, 'revid': rev[ 'revid' ] } )
		return saida

	return em_cache( 'historico:gadget', ler )


def changelog_html():
	"""O histórico de versões publicado na wiki, como HTML (já higienizado pelo MediaWiki)"""
	def ler():
		html = get( action='parse', page=CHANGELOG, prop='text', disablelimitreport=1,
			disableeditsection=1 )[ 'parse' ][ 'text' ]
		# Ligações relativas (/wiki/…, /w/…) passam a apontar para a Wikipédia
		return re.sub( r'(href|src)="/(?!/)', r'\1="' + WIKI + '/', html )

	return em_cache( 'changelog', ler )


def comparar_versoes( a, b ):
	"""-1, 0 ou 1, como no compareVersions do Ronda (pré-lançamentos antes da versão final)"""
	def partes( v ):
		base, _, pre = ( v or '0.0.0' ).partition( '-' )
		numeros = [ int( x ) for x in re.findall( r'\d+', base )[ :3 ] ] + [ 0, 0, 0 ]
		return numeros[ :3 ], pre

	( na, pa ), ( nb, pb ) = partes( a ), partes( b )
	if na != nb:
		return -1 if na < nb else 1
	if pa == pb:
		return 0
	if not pa or not pb:
		return 1 if not pa else -1
	return -1 if pa < pb else 1


# ---------------------------------------------------------------- canal de testes e uso

GADGET_NOME = 'Ronda'
GADGET_USAGE = WIKI + '/w/index.php?title=Especial:GadgetUsage&uselang=en'
MESES_EN = [ 'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october',
	'november', 'december' ]


class _TabelaGadgets( __import__( 'html.parser' ).parser.HTMLParser ):
	"""Linhas (lista de textos das células) das tabelas da página"""

	def __init__( self ):
		super().__init__()
		self.linhas, self._linha, self._celula = [], None, None

	def handle_starttag( self, tag, attrs ):
		if tag == 'tr':
			self._linha = []
		elif tag in ( 'td', 'th' ) and self._linha is not None:
			self._celula = []

	def handle_endtag( self, tag ):
		if tag in ( 'td', 'th' ) and self._celula is not None:
			self._linha.append( ' '.join( ''.join( self._celula ).split() ) )
			self._celula = None
		elif tag == 'tr' and self._linha is not None:
			self.linhas.append( self._linha )
			self._linha = None

	def handle_data( self, dados ):
		if self._celula is not None:
			self._celula.append( dados )


def ler_gadget_usage( html, nome=GADGET_NOME ):
	"""
	( contas com o gadget, quando o MediaWiki contou: 'AAAAMMDDhhmmss' ) da Especial:GadgetUsage
	em inglês. O número é None se o gadget não está na tabela (ainda não contado) ou é padrão.
	"""
	p = _TabelaGadgets()
	p.feed( html )
	contas = None
	for linha in p.linhas:
		if len( linha ) >= 2 and linha[ 0 ] == nome:
			digitos = re.sub( r'\D', '', linha[ 1 ] )
			contas = int( digitos ) if digitos else None
			break
	quando = None
	m = re.search( r'last updated (?:at )?(\d{1,2}):(\d{2}), (\d{1,2}) ([A-Za-z]+) (\d{4})', html )
	if m and m.group( 4 ).lower() in MESES_EN:
		quando = '%s%02d%02d%02d%s00' % ( m.group( 5 ), MESES_EN.index( m.group( 4 ).lower() ) + 1, int( m.group( 3 ) ),
			int( m.group( 1 ) ), m.group( 2 ) )
	else:
		m = re.search( r'last updated (\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})', html )
		if m:
			quando = ''.join( m.groups() )
	return contas, quando


def usuarios_do_gadget():
	"""
	( contas com o gadget, quando o MediaWiki contou ), da Especial:GadgetUsage.

	O número não está nas réplicas do banco (as preferências dos usuários são privadas e o
	cache das páginas especiais não é replicado), então vem da própria página, que o MediaWiki
	reconta de tempos em tempos. ( None, None ) se a leitura falhar.
	"""
	def ler():
		r = _sessao().get( GADGET_USAGE, timeout=20 )
		r.raise_for_status()
		return ler_gadget_usage( r.text )

	try:
		return em_cache( 'gadget-usage', ler, 3600 )
	except Exception as erro:
		import sys

		print( 'GadgetUsage: não foi possível ler a página:', repr( erro ), file=sys.stderr )
		return None, None

def contar_script():
	"""Contas que carregam o canal de testes (common.js com Ronda-loader.js); None se falhar"""
	try:
		return get( action='query', list='search', srnamespace=2, srlimit=1, srinfo='totalhits', srprop='',
			srsearch='insource:"Ronda-loader.js" intitle:"common.js"' )[ 'query' ][ 'searchinfo' ][ 'totalhits' ]
	except Exception:
		return None


# ---------------------------------------------------------------- página pessoal

def _contribuicoes( usuario, desde, **filtros ):
	"""Contribuições com a etiqueta Ronda desde `desde` (datetime), das mais novas para as mais antigas"""
	saida, cont = [], {}
	while True:
		d = get( action='query', list='usercontribs', ucuser=usuario, uctag='Ronda', uclimit='max',
			ucend=desde.strftime( '%Y-%m-%dT%H:%M:%SZ' ), ucprop='title|timestamp|comment|ids', **filtros, **cont )
		saida += d[ 'query' ][ 'usercontribs' ]
		if 'continue' not in d or len( saida ) >= 2000:
			return saida
		cont = d[ 'continue' ]


def _usuario_da_discussao( titulo ):
	nome = titulo.split( ':', 1 )[ 1 ] if ':' in titulo else titulo
	return nome.split( '/', 1 )[ 0 ]


def _e_ip( nome ):
	return bool( re.match( r'^\d{1,3}(\.\d{1,3}){3}$', nome ) or ( ':' in nome and re.match( r'^[0-9a-f:]+$', nome, re.I ) ) )


def terceiros_avisos( usuario, dias=30 ):
	"""
	Terceiros avisos deixados por `usuario` com o Ronda nos últimos `dias`, e o que
	aconteceu depois: bloqueado (há bloqueio ativo), editou depois do aviso (é o caso de
	notificar ou bloquear) ou sem edições desde o aviso.
	"""
	desde = _agora() - datetime.timedelta( days=dias )
	avisos = {}
	for c in _contribuicoes( usuario, desde, ucnamespace=3 ):
		if not c.get( 'comment', '' ).startswith( TERCEIRO_AVISO ):
			continue
		alvo = _usuario_da_discussao( c[ 'title' ] )
		if alvo not in avisos:  # só o mais recente de cada usuário
			avisos[ alvo ] = { 'usuario': alvo, 'data': c[ 'timestamp' ], 'resumo': c[ 'comment' ],
				'ligacao': WIKI + '/w/index.php?diff=' + str( c[ 'revid' ] ) }
	if not avisos:
		return []

	nomes = list( avisos )
	bloqueados = set()
	ultima = {}
	for i in range( 0, len( nomes ), 50 ):
		lote = nomes[ i:i + 50 ]
		registrados = [ n for n in lote if not _e_ip( n ) ]
		if registrados:
			for b in get( action='query', list='blocks', bkusers='|'.join( registrados ), bklimit='max',
					bkprop='user' )[ 'query' ][ 'blocks' ]:
				bloqueados.add( b[ 'user' ] )
		for ip in ( n for n in lote if _e_ip( n ) ):
			if get( action='query', list='blocks', bkip=ip, bklimit=1, bkprop='id' )[ 'query' ][ 'blocks' ]:
				bloqueados.add( ip )
		desde_aviso = min( avisos[ n ][ 'data' ] for n in lote )
		for c in get( action='query', list='usercontribs', ucuser='|'.join( lote ), uclimit='max',
				ucend=desde_aviso, ucprop='timestamp' )[ 'query' ][ 'usercontribs' ]:
			ultima[ c[ 'user' ] ] = max( ultima.get( c[ 'user' ], '' ), c[ 'timestamp' ] )

	saida = []
	for nome, a in avisos.items():
		if nome in bloqueados:
			a[ 'situacao' ], a[ 'rotulo' ] = 'bloqueado', 'Bloqueado'
		elif ultima.get( nome, '' ) > a[ 'data' ]:
			a[ 'situacao' ], a[ 'rotulo' ] = 'editou', 'Editou depois do aviso'
			a[ 'ultima' ] = ultima[ nome ]
		else:
			a[ 'situacao' ], a[ 'rotulo' ] = 'parado', 'Sem edições desde o aviso'
		a[ 'contribuicoes' ] = ligacao( 'Especial:Contribuições/' + nome )
		saida.append( a )
	ordem = { 'editou': 0, 'parado': 1, 'bloqueado': 2 }
	return sorted( saida, key=lambda a: ( ordem[ a[ 'situacao' ] ], a[ 'data' ] ) )


def prazo_esr( categoria, agora=None ):
	"""{ prazo (date), dias } pela subcategoria diária da ESR; None se não for uma"""
	m = ESR_CATEGORIA.search( categoria or '' )
	if not m or m.group( 2 ).lower() not in MESES:
		return None
	agora = ( agora or _agora() ).date()
	prazo = datetime.date( int( m.group( 3 ) or agora.year ), MESES.index( m.group( 2 ).lower() ) + 1, int( m.group( 1 ) ) )
	# Sem o ano no nome: longe demais no futuro é do ano anterior; muito no passado, do seguinte
	# (marcada em 27/12, vence "3 de janeiro" do ano que vem)
	if not m.group( 3 ) and prazo > agora + datetime.timedelta( days=ESR_DIAS + 1 ):
		prazo = prazo.replace( year=prazo.year - 1 )
	elif not m.group( 3 ) and prazo < agora - datetime.timedelta( days=180 ):
		prazo = prazo.replace( year=prazo.year + 1 )
	return { 'prazo': prazo, 'dias': ( prazo - agora ).days }


def esr_pendentes( usuario, dias=60 ):
	"""
	Páginas que `usuario` propôs para eliminação semirrápida com o Ronda nos últimos `dias` e
	que ainda estão na fila (a página existe e segue na subcategoria do prazo), com o prazo.
	Páginas já eliminadas somem das contribuições; as que perderam a marcação ficam de fora.
	"""
	desde = _agora() - datetime.timedelta( days=dias )
	propostas = {}
	for c in _contribuicoes( usuario, desde ):
		if c.get( 'comment', '' ).startswith( ESR_RESUMO ) and c[ 'title' ] not in propostas:
			propostas[ c[ 'title' ] ] = c[ 'timestamp' ]
	if not propostas:
		return []

	saida = []
	titulos = list( propostas )
	for i in range( 0, len( titulos ), 50 ):
		paginas = get( action='query', titles='|'.join( titulos[ i:i + 50 ] ), prop='categories',
			cllimit='max' )[ 'query' ][ 'pages' ]
		for p in paginas:
			if p.get( 'missing' ):
				continue
			for cat in p.get( 'categories', [] ):
				s = prazo_esr( cat[ 'title' ] )
				if s:
					saida.append( { 'titulo': p[ 'title' ], 'ligacao': ligacao( p[ 'title' ] ),
						'proposta': propostas.get( p[ 'title' ] ), 'prazo': s[ 'prazo' ].isoformat(), 'dias': s[ 'dias' ] } )
					break
	return sorted( saida, key=lambda x: x[ 'prazo' ] )


# ---------------------------------------------------------------- dados simulados (RONDA_FALSO=1)

def versoes_falsas():
	agora = _agora().strftime( '%Y-%m-%dT%H:%M:%SZ' )
	return {
		'gadget': { 'titulo': GADGET, 'ligacao': ligacao( GADGET ), 'versao': '1.0.2', 'data': '2026-12-25T18:04:00Z',
			'usuario': 'Exemplo 1', 'resumo': 'Ronda 1.0.2', 'existe': True },
		'teste': { 'titulo': CANAL_DE_TESTES, 'ligacao': ligacao( CANAL_DE_TESTES ), 'versao': '1.0.3', 'data': agora,
			'usuario': 'Robô de exemplo', 'resumo': 'Atualização do Ronda 1.0.3', 'existe': True },
		'repositorio': '1.0.3',
		'historico': [ { 'data': '2026-12-25T18:04:00Z', 'usuario': 'Exemplo 1', 'resumo': 'Ronda 1.0.2', 'versao': '1.0.2', 'revid': 3 },
			{ 'data': '2026-12-25T15:10:00Z', 'usuario': 'Exemplo 1', 'resumo': 'Ronda 1.0.1', 'versao': '1.0.1', 'revid': 2 },
			{ 'data': '2026-12-25T12:00:00Z', 'usuario': 'Exemplo 1', 'resumo': 'Criação do gadget', 'versao': None, 'revid': 1 } ],
		'changelog': None,
	}


def pessoal_falso():
	hoje = _agora().date()
	avisos = [
		{ 'usuario': '203.0.113.7', 'data': ( hoje - datetime.timedelta( days=1 ) ).isoformat() + 'T10:00:00Z', 'situacao': 'editou',
			'rotulo': 'Editou depois do aviso', 'ligacao': WIKI, 'contribuicoes': WIKI, 'resumo': 'Terceiro aviso sobre vandalismo' },
		{ 'usuario': 'Conta de exemplo', 'data': ( hoje - datetime.timedelta( days=3 ) ).isoformat() + 'T09:00:00Z', 'situacao': 'parado',
			'rotulo': 'Sem edições desde o aviso', 'ligacao': WIKI, 'contribuicoes': WIKI, 'resumo': 'Terceiro aviso sobre testes' },
		{ 'usuario': 'Outra conta', 'data': ( hoje - datetime.timedelta( days=5 ) ).isoformat() + 'T08:00:00Z', 'situacao': 'bloqueado',
			'rotulo': 'Bloqueado', 'ligacao': WIKI, 'contribuicoes': WIKI, 'resumo': 'Terceiro aviso sobre spam' },
	]
	esr = [
		{ 'titulo': 'Artigo de exemplo', 'ligacao': WIKI, 'proposta': None, 'prazo': hoje.isoformat(), 'dias': 0 },
		{ 'titulo': 'Outro artigo', 'ligacao': WIKI, 'proposta': None, 'prazo': ( hoje + datetime.timedelta( days=4 ) ).isoformat(), 'dias': 4 },
	]
	return avisos, esr
