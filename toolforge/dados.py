"""
Estatísticas de uso do Ronda, lidas das réplicas do banco da pt.wiki (Toolforge).

Tudo parte da etiqueta "Ronda" (change_tag): edições (revision) e registros (logging)
feitos pelo Ronda, desde o início. O resultado fica em cache num arquivo por uma hora,
para que cada visita não repita as consultas.

Fora do Toolforge, RONDA_FALSO=1 usa dados simulados (desenvolvimento e testes).
"""
import datetime
import sys
import json
import os
import tempfile
import time

ETIQUETA = os.environ.get( 'RONDA_ETIQUETA', 'Ronda' )
BANCO = os.environ.get( 'RONDA_BANCO', 'ptwiki' )
CACHE = os.environ.get( 'RONDA_CACHE', os.path.join( os.path.expanduser( '~' ), 'cache-estatisticas.json' ) )
VALIDADE = int( os.environ.get( 'RONDA_VALIDADE', '3600' ) )

# Domínios que contam como "o quê": discussão de usuário são avisos e boas-vindas
DOMINIOS = { 0: 'Artigos', 1: 'Discussão', 2: 'Usuário', 3: 'Discussão de usuário', 4: 'Wikipédia',
	5: 'Wikipédia Discussão', 6: 'Ficheiro', 10: 'Predefinição', 14: 'Categoria', 100: 'Portal' }

# Registros: (tipo, ação) → nome
REGISTROS = {
	( 'delete', 'delete' ): 'Eliminações', ( 'delete', 'restore' ): 'Restauros',
	( 'delete', 'revision' ): 'Ocultações de edições', ( 'delete', 'event' ): 'Ocultações de registros',
	( 'block', 'block' ): 'Bloqueios', ( 'block', 'reblock' ): 'Bloqueios alterados', ( 'block', 'unblock' ): 'Desbloqueios',
	( 'protect', 'protect' ): 'Proteções', ( 'protect', 'modify' ): 'Proteções alteradas', ( 'protect', 'unprotect' ): 'Desproteções',
	( 'move', 'move' ): 'Moções', ( 'move', 'move_redir' ): 'Moções', ( 'patrol', 'patrol' ): 'Patrulhas',
	( 'rights', 'rights' ): 'Estatutos', ( 'merge', 'merge' ): 'Fusões de histórico',
}


def _utc():
	"""Agora em UTC, sem fuso (como os carimbos do MediaWiki)"""
	return datetime.datetime.now( datetime.timezone.utc ).replace( tzinfo=None )


def nome_registro( tipo, acao ):
	return REGISTROS.get( ( tipo, acao ), tipo + '/' + acao )


# ---------------------------------------------------------------- banco

def _conectar():
	import toolforge  # só existe no Toolforge (pip install toolforge)

	return toolforge.connect( BANCO + '_p', cluster='web' )


def _consultar( cur, sql, args=() ):
	cur.execute( sql, args )
	return [ tuple( ( c.decode( 'utf-8' ) if isinstance( c, ( bytes, bytearray ) ) else c ) for c in linha ) for linha in cur.fetchall() ]


def coletar_banco( usuario=None ):
	"""Estatísticas de todos, ou só das ações de `usuario` (página pessoal)"""
	# Filtro opcional por usuário: junta a tabela de atores e compara o nome
	rev_ator = ' JOIN actor_revision ON actor_id = rev_actor' if usuario else ''
	log_ator = ' JOIN actor_logging ON actor_id = log_actor' if usuario else ''
	so_ele = ' AND actor_name = %s' if usuario else ''

	def args( *a ):
		return a + ( ( usuario, ) if usuario else () )

	conn = _conectar()
	try:
		with conn.cursor() as cur:
			linha = _consultar( cur, 'SELECT ctd_id FROM change_tag_def WHERE ctd_name = %s', ( ETIQUETA, ) )
			if not linha:
				return vazio()
			tag = linha[ 0 ][ 0 ]
			limite = ( _utc() - datetime.timedelta( days=30 ) ).strftime( '%Y%m%d000000' )

			edicoes_mes = _consultar( cur, '''
				SELECT LEFT( rev_timestamp, 6 ), COUNT( * ) FROM change_tag
				JOIN revision ON rev_id = ct_rev_id''' + rev_ator + '''
				WHERE ct_tag_id = %s''' + so_ele + ' GROUP BY 1', args( tag ) )
			registros_mes = _consultar( cur, '''
				SELECT LEFT( log_timestamp, 6 ), log_type, log_action, COUNT( * ) FROM change_tag
				JOIN logging ON log_id = ct_log_id''' + log_ator + '''
				WHERE ct_tag_id = %s''' + so_ele + ' GROUP BY 1, 2, 3', args( tag ) )
			edicoes_dia = _consultar( cur, '''
				SELECT LEFT( rev_timestamp, 8 ), COUNT( * ) FROM change_tag
				JOIN revision ON rev_id = ct_rev_id''' + rev_ator + '''
				WHERE ct_tag_id = %s AND rev_timestamp >= %s''' + so_ele + ' GROUP BY 1', args( tag, limite ) )
			registros_dia = _consultar( cur, '''
				SELECT LEFT( log_timestamp, 8 ), COUNT( * ) FROM change_tag
				JOIN logging ON log_id = ct_log_id''' + log_ator + '''
				WHERE ct_tag_id = %s AND log_timestamp >= %s''' + so_ele + ' GROUP BY 1', args( tag, limite ) )
			dominios = _consultar( cur, '''
				SELECT page_namespace, COUNT( * ) FROM change_tag
				JOIN revision ON rev_id = ct_rev_id
				JOIN page ON page_id = rev_page''' + rev_ator + '''
				WHERE ct_tag_id = %s''' + so_ele + ' GROUP BY 1', args( tag ) )
			usuarios_edicoes = _consultar( cur, '''
				SELECT actor_name, COUNT( * ), MAX( rev_timestamp ) FROM change_tag
				JOIN revision ON rev_id = ct_rev_id
				JOIN actor_revision ON actor_id = rev_actor
				WHERE ct_tag_id = %s''' + so_ele + ' GROUP BY 1', args( tag ) )
			usuarios_registros = _consultar( cur, '''
				SELECT actor_name, COUNT( * ), MAX( log_timestamp ) FROM change_tag
				JOIN logging ON log_id = ct_log_id
				JOIN actor_logging ON actor_id = log_actor
				WHERE ct_tag_id = %s''' + so_ele + ' GROUP BY 1', args( tag ) )
			gadget = usuarios_do_gadget( cur )[ 0 ] if not usuario else None
	finally:
		conn.close()

	return montar( edicoes_mes, registros_mes, edicoes_dia, registros_dia, dominios,
		usuarios_edicoes, usuarios_registros, gadget, None if usuario else contar_script() )


GADGET = 'Ronda'


def usuarios_do_gadget( cur ):
	"""
	( contas com o gadget, quando o MediaWiki contou ) pelo cache da Especial:GadgetUsage.

	A réplica não tem as preferências dos usuários (user_properties é privada): o número vem
	do querycache que o MediaWiki grava de tempos em tempos para a página especial. O título
	de cada linha é a preferência do gadget, não o nome: "gadget-Ronda" nas versões antigas
	da extensão e "{name=gadget-Ronda,optin=N,optout=M}" nas atuais; qc_value é quantas
	contas o ativaram. ( None, None ) se o gadget ainda não aparece ou a leitura falha.
	"""
	try:
		linhas = _consultar( cur, '''
			SELECT qc_value FROM querycache
			WHERE qc_type = 'GadgetUsage' AND ( qc_title = %s OR qc_title LIKE %s )''',
			( 'gadget-' + GADGET, '{name=gadget-' + GADGET + ',%' ) )
		quando = _consultar( cur, "SELECT qci_timestamp FROM querycache_info WHERE qci_type = 'GadgetUsage'" )
	except Exception as erro:
		print( 'GadgetUsage: não foi possível ler o cache:', repr( erro ), file=sys.stderr )
		return None, None
	return ( int( linhas[ 0 ][ 0 ] ) if linhas else None ), ( str( quando[ 0 ][ 0 ] ) if quando else None )


def contar_script():
	"""Contas que carregam o canal de testes (script de usuário)"""
	import wiki

	return wiki.contar_script()


# ---------------------------------------------------------------- montagem

def vazio():
	return montar( [], [], [], [], [], [], [], None, None )


def _mes( m ):
	return m[ :4 ] + '-' + m[ 4:6 ]


def _dia( d ):
	return d[ :4 ] + '-' + d[ 4:6 ] + '-' + d[ 6:8 ]


def montar( edicoes_mes, registros_mes, edicoes_dia, registros_dia, dominios,
		usuarios_edicoes, usuarios_registros, gadget, script ):
	meses = {}
	tipos = {}

	for m, n in edicoes_mes:
		meses.setdefault( _mes( m ), [ 0, 0 ] )[ 0 ] += int( n )
	for m, tipo, acao, n in registros_mes:
		meses.setdefault( _mes( m ), [ 0, 0 ] )[ 1 ] += int( n )
		nome = nome_registro( tipo, acao )
		tipos[ nome ] = tipos.get( nome, 0 ) + int( n )

	# Últimos 30 dias, com os dias sem nada
	hoje = _utc().date()
	dias = { ( hoje - datetime.timedelta( days=i ) ).isoformat(): [ 0, 0 ] for i in range( 29, -1, -1 ) }
	for d, n in edicoes_dia:
		if _dia( d ) in dias:
			dias[ _dia( d ) ][ 0 ] += int( n )
	for d, n in registros_dia:
		if _dia( d ) in dias:
			dias[ _dia( d ) ][ 1 ] += int( n )

	usuarios = {}
	for nome, n, ultimo in usuarios_edicoes:
		u = usuarios.setdefault( nome, [ 0, 0, '' ] )
		u[ 0 ] += int( n )
		u[ 2 ] = max( u[ 2 ], ultimo )
	for nome, n, ultimo in usuarios_registros:
		u = usuarios.setdefault( nome, [ 0, 0, '' ] )
		u[ 1 ] += int( n )
		u[ 2 ] = max( u[ 2 ], ultimo )
	limite_ativo = ( _utc() - datetime.timedelta( days=30 ) ).strftime( '%Y%m%d%H%M%S' )
	ranking = sorted( usuarios.items(), key=lambda kv: -( kv[ 1 ][ 0 ] + kv[ 1 ][ 1 ] ) )

	total_edicoes = sum( v[ 0 ] for v in meses.values() )
	total_registros = sum( v[ 1 ] for v in meses.values() )

	return {
		'gerado': _utc().replace( microsecond=0 ).isoformat() + 'Z',
		'etiqueta': ETIQUETA,
		'totais': {
			'edicoes': total_edicoes,
			'registros': total_registros,
			'acoes': total_edicoes + total_registros,
			'usuarios': len( usuarios ),
			'usuarios_30_dias': sum( 1 for v in usuarios.values() if v[ 2 ] >= limite_ativo ),
			'gadget': gadget,
			'script': script,
		},
		'meses': [ { 'mes': m, 'edicoes': v[ 0 ], 'registros': v[ 1 ] } for m, v in sorted( meses.items() ) ],
		'dias': [ { 'dia': d, 'edicoes': v[ 0 ], 'registros': v[ 1 ] } for d, v in dias.items() ],
		'registros': [ { 'tipo': t, 'total': n } for t, n in sorted( tipos.items(), key=lambda kv: -kv[ 1 ] ) ],
		'dominios': [ { 'dominio': DOMINIOS.get( int( ns ), 'Domínio ' + str( ns ) ), 'total': int( n ) }
			for ns, n in sorted( dominios, key=lambda kv: -int( kv[ 1 ] ) ) ],
		'usuarios': [ { 'usuario': nome, 'edicoes': v[ 0 ], 'registros': v[ 1 ], 'total': v[ 0 ] + v[ 1 ] }
			for nome, v in ranking[ :25 ] ],
	}


# ---------------------------------------------------------------- dados simulados

def coletar_falso():
	import random

	rnd = random.Random( 7 )
	hoje = _utc()
	meses = [ ( hoje - datetime.timedelta( days=30 * i ) ).strftime( '%Y%m' ) for i in range( 2, -1, -1 ) ]
	edicoes_mes = [ ( m, 400 * ( i + 1 ) + rnd.randint( 0, 200 ) ) for i, m in enumerate( meses ) ]
	registros_mes = []
	for i, m in enumerate( meses ):
		for tipo, acao, base in ( ( 'patrol', 'patrol', 300 ), ( 'delete', 'delete', 80 ), ( 'block', 'block', 30 ),
				( 'protect', 'protect', 12 ), ( 'move', 'move', 9 ), ( 'delete', 'restore', 3 ) ):
			registros_mes.append( ( m, tipo, acao, base * ( i + 1 ) // 2 + rnd.randint( 0, 10 ) ) )
	dias = [ ( hoje - datetime.timedelta( days=i ) ).strftime( '%Y%m%d' ) for i in range( 30 ) ]
	edicoes_dia = [ ( d, rnd.randint( 10, 90 ) ) for d in dias ]
	registros_dia = [ ( d, rnd.randint( 5, 40 ) ) for d in dias ]
	dominios = [ ( 0, 1700 ), ( 3, 1300 ), ( 4, 140 ), ( 2, 60 ), ( 10, 25 ) ]
	nomes = [ 'Exemplo ' + str( i ) for i in range( 1, 7 ) ]
	recente = hoje.strftime( '%Y%m%d%H%M%S' )
	usuarios_edicoes = [ ( n, 900 // ( i + 1 ), recente ) for i, n in enumerate( nomes ) ]
	usuarios_registros = [ ( n, 300 // ( i + 1 ), recente ) for i, n in enumerate( nomes[ :4 ] ) ]
	return montar( edicoes_mes, registros_mes, edicoes_dia, registros_dia, dominios,
		usuarios_edicoes, usuarios_registros, 42, 7 )


# ---------------------------------------------------------------- cache

def estatisticas( forcar=False ):
	"""As estatísticas, do cache se tiver menos de VALIDADE segundos"""
	if os.environ.get( 'RONDA_FALSO' ) == '1':
		return coletar_falso()
	try:
		if not forcar and time.time() - os.path.getmtime( CACHE ) < VALIDADE:
			with open( CACHE, encoding='utf-8' ) as f:
				return json.load( f )
	except OSError:
		pass

	dados = coletar_banco()
	# Grava num temporário e troca: uma visita nunca lê um arquivo pela metade
	pasta = os.path.dirname( CACHE ) or '.'
	fd, tmp = tempfile.mkstemp( dir=pasta, prefix='.cache-' )
	with os.fdopen( fd, 'w', encoding='utf-8' ) as f:
		json.dump( dados, f, ensure_ascii=False )
	os.replace( tmp, CACHE )
	return dados


def do_usuario( usuario ):
	"""Estatísticas só das ações de `usuario`, com cache em memória de 10 minutos"""
	if os.environ.get( 'RONDA_FALSO' ) == '1':
		return coletar_falso()
	import wiki

	return wiki.em_cache( 'pessoal:' + usuario, lambda: coletar_banco( usuario ) )


if __name__ == '__main__':
	# Para o job de hora em hora: atualiza o cache sem depender de visitas
	estatisticas( forcar=True )
	print( 'Cache atualizado:', CACHE )
