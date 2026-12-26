// @target Usuário:Little Sunshine/Scripts/Ronda-loader.js
// Ronda — patrulha (Reverter, Avisar, Usuário, Listar, reversão rápida)
// @ronda-codigo 7165ad67ba
// Documentação: [[Wikipédia:Scripts/Ronda]]
// [[Usuário:Little Sunshine/Scripts/Ronda-loader.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-mensagens.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-core.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-catalogo.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-patrulha.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-paginas.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda-admin.js]]
// [[Usuário:Little Sunshine/Scripts/Ronda.css]]
//<nowiki>
window.ronda.currentFile = 'Ronda-patrulha.js';

( function ( ronda ) {
'use strict';

if ( ronda.duplicate ) {
	return;
}

var DAY = 864e5,
	LEVEL_WORDS = { 2: 'Segundo ', 3: 'Terceiro ' },
	LEVEL_ORDINAL = { 1: 'primeiro', 2: 'segundo', 3: 'terceiro' };

function cfg() {
	return ronda.config.warnings;
}

function talkTitle( user ) {
	return mw.config.get( 'wgFormattedNamespaces' )[ 3 ] + ':' + user;
}

function onTalkOf( user ) {
	return mw.config.get( 'wgNamespaceNumber' ) === 3 && String( mw.config.get( 'wgTitle' ) || '' ).replace( /_/g, ' ' ) === user;
}

function lcfirst( s ) {
	return s.charAt( 0 ).toLowerCase() + s.slice( 1 );
}

function normalize( s ) {
	return String( s || '' ).replace( /\s+/g, ' ' ).trim().toLowerCase();
}

function escapeRe( s ) {
	return s.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );
}

function codeFor( item, level ) {
	return item.levels ? item.levels[ level ] : item.code;
}

function fill( code, values ) {
	return code.replace( /\$([a-z]+)/g, function ( all, key ) {
		return Object.prototype.hasOwnProperty.call( values, key ) ? String( values[ key ] ) : all;
	} ).replace( /(?:\|\s*(?:\w+\s*=\s*)?)+$/, '' );
}

function needsPage( item ) {
	var codes = item.levels
		? Object.keys( item.levels ).map( function ( k ) {
			return item.levels[ k ];
		} )
		: [ item.code ];

	return codes.some( function ( c ) {
		return c.indexOf( '$pagina' ) !== -1;
	} );
}

function summaryFor( item, level ) {
	return item.levels && LEVEL_WORDS[ level ]
		? LEVEL_WORDS[ level ] + lcfirst( item.summary )
		: item.summary;
}

function build( item, level, values ) {
	var key, text,
		v = { nivel: level || '', dif: '' };

	( item.fields || [] ).forEach( function ( f ) {
		v[ f.key ] = '';
	} );
	for ( key in values ) {
		if ( Object.prototype.hasOwnProperty.call( values, key ) ) {
			v[ key ] = values[ key ];
		}
	}

	text = '{{' + ( item.subst === false ? '' : 'subst:' ) + fill( codeFor( item, level ), v ) + '}}';

	if ( item.sign !== false ) {
		text += ' ~~' + '~~';
	}

	return text;
}

var MESES = [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
	'agosto', 'setembro', 'outubro', 'novembro', 'dezembro' ];

function seriesName( item ) {
	var c = item.levels && item.levels[ 1 ];

	return c ? c.split( '|' )[ 0 ].replace( /1$/, '' ).trim() : '';
}

function signatureTime( s ) {
	var m = /(\d{1,2})h(\d{2})min de (\d{1,2}) de ([a-zç]+) de (\d{4}) \(UTC\)/i.exec( s || '' ),
		month = m ? MESES.indexOf( m[ 4 ].toLowerCase() ) : -1;

	return month === -1 ? NaN : Date.UTC( Number( m[ 5 ] ), month, Number( m[ 3 ] ), Number( m[ 1 ] ), Number( m[ 2 ] ) );
}

function standardMarks( item, text ) {
	var m, re, name = seriesName( item ), out = [];

	if ( !name ) {
		return out;
	}
	re = new RegExp( '<!--\\s*Substitu[íi]do da Predefinição:\\s*[' + escapeRe( name.charAt( 0 ).toUpperCase() ) +
		escapeRe( name.charAt( 0 ).toLowerCase() ) + ']' +
		escapeRe( name.slice( 1 ) ).replace( /[ _]/g, '[ _]' ) + '([1-3])\\s*-->([^\\n]*)', 'g' );
	while ( ( m = re.exec( text || '' ) ) ) {
		out.push( { level: Number( m[ 1 ] ), time: signatureTime( m[ 2 ] ) } );
	}
	return out;
}

function previous( item, revisions, text, now, days ) {
	var m, re,
		best = null,
		since = now - days * DAY,
		base = normalize( item.summary ),
		needles = ( item.match || [] ).map( normalize );

	if ( !item.levels ) {
		return null;
	}

	function consider( level, time, source ) {
		if ( isNaN( time ) || time < since || time > now + DAY ) {
			return;
		}
		if ( !best || level > best.level || ( level === best.level && time > best.time ) ) {
			best = { level: level, time: time, source: source };
		}
	}

	standardMarks( item, text ).forEach( function ( x ) {
		consider( x.level, x.time, 'predefinicao' );
	} );

	re = new RegExp( '<!-- ronda-aviso:' + escapeRe( item.id ) + '(?::(\\d))?:(\\d{4}-\\d{2}-\\d{2}) -->', 'g' );
	while ( ( m = re.exec( text || '' ) ) ) {
		consider( Number( m[ 1 ] || 1 ), Date.parse( m[ 2 ] + 'T12:00:00Z' ), 'ronda' );
	}

	( revisions || [] ).forEach( function ( r ) {
		var time = Date.parse( r.timestamp );

		String( r.comment || '' ).split( ';' ).forEach( function ( part ) {
			var p = normalize( part ).replace( /^bem[ -]?vindo\s*\+\s*/, '' ),
				level = /^segundo /.test( p ) ? 2 : /^terceiro /.test( p ) ? 3 : 1,
				core = level > 1 ? p.replace( /^(segundo|terceiro) /, '' ) : p;

			if ( core === base || needles.some( function ( n ) {
				return p.indexOf( n ) !== -1;
			} ) ) {
				consider( level, time, 'resumo' );
			}
		} );
	} );

	return best;
}

function confirmations( chosen, talk, now ) {
	var out = [],
		last = talk.revisions && talk.revisions[ 0 ];

	chosen.forEach( function ( c ) {
		var item = c.item,
			base = normalize( item.summary ),
			recent = item.levels
				? previous( item, talk.revisions, talk.text, now, 1 )
				: ( talk.revisions || [] ).some( function ( r ) {
					return Date.parse( r.timestamp ) > now - DAY && normalize( r.comment || '' ).indexOf( base ) !== -1;
				} );

		if ( recent ) {
			out.push( ronda.msg( 'patrulha-o-aviso-ja-foi-deixado-nas', item.label ) );
		}
	} );

	if ( last && Date.parse( last.timestamp ) > now - 60000 ) {
		out.push( ronda.msg( 'patrulha-a-discussao-do-usuario-foi-editada', last.comment ? ' ("' + last.comment + '")' : '' ) );
	}
	return out;
}

function suggest( prev ) {
	if ( !prev ) {
		return { level: 1, block: false };
	}
	if ( prev.level >= 3 ) {
		return { level: 3, block: true };
	}
	return { level: prev.level + 1, block: false };
}

function expiryTime( expiry ) {
	return !expiry || /^(infinit|indefinit|never)/i.test( expiry ) ? Infinity : Date.parse( expiry );
}

function blockOf( q, user ) {
	var u = ( ( q && q.users ) || [] )[ 0 ],
		list = ( ( q && q.blocks ) || [] ).map( function ( b ) {
			return { expiry: b.expiry, by: b.by, reason: b.reason || '', user: b.user,
				partial: !!b.partial || !$.isEmptyObject( b.restrictions || {} ) };
		} ),
		b;

	if ( u && u.blockid ) {
		list.push( { expiry: u.blockexpiry, by: u.blockedby, reason: u.blockreason || '', partial: !!u.blockpartial } );
	}
	b = list.sort( function ( x, y ) {
		var tx = expiryTime( x.expiry ),
			ty = expiryTime( y.expiry );

		return ( Number( x.partial ) - Number( y.partial ) ) || ( tx === ty ? 0 : tx < ty ? 1 : -1 );
	} )[ 0 ];
	if ( !b ) {
		return null;
	}
	return {
		expiry: b.expiry,
		infinite: expiryTime( b.expiry ) === Infinity,
		by: b.by || '',
		reason: b.reason,
		partial: b.partial,
		range: b.user && b.user !== user && /\//.test( b.user ) ? b.user : null
	};
}

function blockText( block, user ) {
	var kind = ronda.msg( block.partial ? 'patrulha-aviso-bloqueio-parcial' : 'patrulha-aviso-bloqueio-total' );

	return block.infinite
		? ronda.msg( 'patrulha-bloqueado-indefinido', user, kind )
		: ronda.msg( 'patrulha-bloqueado-ate', user, new Date( block.expiry ).toLocaleString( 'pt-BR', { dateStyle: 'short', timeStyle: 'short' } ), kind );
}

function plainReason( text ) {
	return ronda.util.plainLinks( text );
}

function blockedConfirm( chosen, block ) {
	return !!block && chosen.some( function ( c ) {
		return !c.item.blocked;
	} );
}

function experienced( edits, limit ) {
	limit = Number( limit ) || 0;
	return limit > 0 && typeof edits === 'number' && edits > limit;
}

function analyzeRevert( revs, oldId, target ) {
	var restored = null,
		newer = [],
		others = [];

	( revs || [] ).forEach( function ( r ) {
		var user = r.userhidden ? ronda.msg( 'patrulha-nome-oculto' ) : r.user;

		if ( restored ) {
			return;
		}
		if ( r.revid === oldId ) {
			restored = r;
			return;
		}
		newer.push( r );
		if ( user !== target && others.indexOf( user ) === -1 ) {
			others.push( user );
		}
	} );

	return {
		latest: ( revs && revs[ 0 ] ) || null,
		restored: restored,
		newer: newer,
		others: others,
		reached: !!restored
	};
}

function revertSummary( tpl, restoredUser, target, oldId, comment ) {
	return ronda.revertSummary( tpl, { restored: restoredUser || undefined, target: target, revid: oldId, comment: comment } );
}

ronda.loadTalk = loadTalk;

ronda.warnings = {
	fill: fill,
	build: build,
	needsPage: needsPage,
	summaryFor: summaryFor,
	previous: previous,
	seriesName: seriesName,
	signatureTime: signatureTime,
	difUrl: difUrl,
	suggest: suggest,
	confirmations: confirmations,
	blockOf: blockOf,
	blockText: blockText,
	blockedConfirm: blockedConfirm,
	experienced: experienced
};

ronda.revert = {
	analyze: analyzeRevert,
	summary: revertSummary,
	alreadyReverted: alreadyReverted
};

function notified( item, talk ) {
	var cats = ( talk && talk.categories ) || [];

	return ( ronda.catalog.notifiedCategories || [] ).filter( function ( c ) {
		return cats.indexOf( c.category ) !== -1 && ( c.groups || [] ).indexOf( item.group ) !== -1;
	} )[ 0 ] || null;
}

function loadTalk( user ) {
	var title = talkTitle( user );

	function first( data ) {
		return data;
	}

	return $.when(
		ronda.api.get( {
			action: 'query',
			titles: title,
			prop: 'revisions',
			rvprop: 'timestamp|comment',
			rvlimit: 50
		} ).then( first ),
		ronda.api.get( {
			action: 'query',
			titles: title,
			rvprop: 'content',
			rvslots: 'main',
			prop: 'revisions|categories',
			clcategories: ( ronda.catalog.notifiedCategories || [] ).map( function ( c ) {
				return c.category;
			} ).join( '|' ) || undefined
		} ).then( first )
	).then( function ( a, b ) {
		var hist = a.query.pages[ 0 ],
			cur = b.query.pages[ 0 ];

		return {
			exists: !hist.missing,
			revisions: hist.revisions || [],
			text: cur.revisions ? cur.revisions[ 0 ].slots.main.content : '',
			categories: ( cur.categories || [] ).map( function ( c ) {
				return c.title;
			} )
		};
	} );
}

var REVERT_TAGS = [ 'mw-rollback', 'mw-undo', 'mw-manual-revert' ],
	WAR_LIMIT = 3;

function revertCounts( revisions ) {
	var by = {};

	( revisions || [] ).forEach( function ( r ) {
		if ( r.user && ( r.tags || [] ).some( function ( t ) {
			return REVERT_TAGS.indexOf( t ) !== -1;
		} ) ) {
			by[ r.user ] = ( by[ r.user ] || 0 ) + 1;
		}
	} );
	return Object.keys( by ).map( function ( u ) {
		return { user: u, n: by[ u ] };
	} ).sort( function ( a, b ) {
		return b.n - a.n;
	} );
}

function loadRecentRevisions( title ) {
	return ronda.api.get( { action: 'query', titles: title, prop: 'revisions', rvprop: 'user|timestamp|tags', rvlimit: 100,
		rvend: new Date( Date.now() - 864e5 ).toISOString() } ).then( function ( d ) {
		return ( ( ( d.query || {} ).pages || [] )[ 0 ] || {} ).revisions || [];
	}, function () {
		return [];
	} );
}

ronda.editWar = { counts: revertCounts, load: loadRecentRevisions, LIMIT: WAR_LIMIT };

function revertedDiffs( contribs, max ) {
	return ( contribs || [] ).filter( function ( c ) {
		return c.revid && ( c.tags || [] ).indexOf( 'mw-reverted' ) !== -1;
	} ).slice( 0, max || 10 ).map( function ( c ) {
		return { title: c.title, revid: c.revid };
	} );
}

function diffsText( list ) {
	return list && list.length ? ronda.msg( 'patrulha-diffs-revertidos' ) + ' ' + list.map( function ( d, i ) {
		return '[[Special:Diff/' + d.revid + '|' + ( i + 1 ) + ']]';
	} ).join( ', ' ) + '.' : '';
}

function loadRevertedDiffs( user, days ) {
	return ronda.api.get( { action: 'query', list: 'usercontribs', ucuser: user, ucprop: 'ids|title|tags|timestamp', uclimit: 100,
		ucend: new Date( Date.now() - ( days || 7 ) * 864e5 ).toISOString() } ).then( function ( d ) {
		return revertedDiffs( ( d.query || {} ).usercontribs, 10 );
	}, function () {
		return $.Deferred().resolve( [] ).promise();
	} );
}

ronda.reverted = { diffs: revertedDiffs, text: diffsText, load: loadRevertedDiffs };

function alreadyReverted( revs, target ) {
	var top = ( revs || [] )[ 0 ];

	if ( !top || !target || top.user === target || !( top.tags || [] ).some( function ( t ) {
		return REVERT_TAGS.indexOf( t ) !== -1;
	} ) ) {
		return null;
	}
	return revs.slice( 1 ).some( function ( r ) {
		return r.user === target;
	} ) ? { by: top.userhidden ? ronda.msg( 'patrulha-nome-oculto' ) : top.user, timestamp: top.timestamp, revid: top.revid } : null;
}

function loadStanding( user ) {
	var isIP = mw.util.isIPAddress( user, true ),
		params = isIP
			? { action: 'query', list: 'blocks', bkip: user, bkprop: 'user|by|expiry|reason|flags', bklimit: 10 }
			: { action: 'query', list: 'users', ususers: user, usprop: 'editcount|blockinfo' };

	return ronda.api.get( params ).then( function ( data ) {
		var q = ( data && data.query ) || {},
			u = ( q.users || [] )[ 0 ];

		return {
			block: blockOf( q, user ),
			edits: u && !u.missing && !u.invalid && typeof u.editcount === 'number' ? u.editcount : null
		};
	}, function () {
		return $.Deferred().resolve( { block: null, edits: null } ).promise();
	} );
}

var DOWN_TO_PAGES = 10;

ronda.revisionsDownTo = function ( title, baseId, rvprop ) {
	var all = [],
		first = null;

	function step( cont, n ) {
		return ronda.api.get( $.extend( { action: 'query', titles: title, prop: 'revisions', rvprop: rvprop,
			rvlimit: 'max', rvendid: baseId }, cont || {} ) ).then( function ( data ) {
			var p = ( ( data.query && data.query.pages ) || [] )[ 0 ] || {};

			first = first || p;
			all = all.concat( p.revisions || [] );
			if ( data.continue && n + 1 < DOWN_TO_PAGES ) {
				return step( data.continue, n + 1 );
			}
			return { query: { pages: [ $.extend( {}, first, { revisions: all } ) ] } };
		} );
	}
	return step( null, 0 );
};

function loadRevertPlan( ctx ) {
	return ronda.revisionsDownTo( ctx.page, ctx.oldId, 'ids|user|timestamp|tags' ).then( function ( data ) {
		var page = data.query.pages[ 0 ],
			plan = analyzeRevert( page.revisions || [], ctx.oldId, ctx.targetUser );

		plan.reverted = alreadyReverted( page.revisions || [], ctx.targetUser );
		return plan;
	} );
}

function formatDate( time ) {
	return ronda.util.formatDate( time );
}

function userLinks( user ) {
	return $( '<span></span>' ).append(
		$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( talkTitle( user ) ) ).text( user ),
		' (',
		$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( 'Special:Contributions/' + user ) ).text( ronda.msg( 'patrulha-contribuicoes' ) ),
		')'
	);
}

function listText( values ) {
	return ronda.util.listText( values );
}

function checksField( f, $params ) {
	var $box = $( '<div class="ronda-checks"></div>' ),
		boxes = f.checks.map( function ( c ) {
			var cb = ronda.ui.checkbox( c[ 1 ], false );

			cb.$element.attr( 'title', c[ 2 ] || '' );
			cb.$input.on( 'change', function () {
				$box.removeClass( 'ui-state-error' );
			} );
			$box.append( cb.$element );
			return { value: c[ 0 ], cb: cb };
		} );

	$params.append( $( '<div class="ronda-row"></div>' ).append( $( '<label></label>' ).text( f.label ), $box ) );
	return {
		def: f,
		$input: $box,
		get: function () {
			return listText( boxes.filter( function ( b ) {
				return b.cb.isChecked();
			} ).map( function ( b ) {
				return b.value;
			} ) );
		}
	};
}

function difUrl( ctx ) {
	var id = ctx && ctx.newId,
		server = mw.config.get( 'wgServer' );

	return id && server && ( ctx.type === 'diff' || ctx.type === 'rollback' )
		? server + ( mw.config.get( 'wgScript' ) || '/w/index.php' ) + '?diff=' + id
		: '';
}

function showForm( ctx, mode, talk, plan, standing ) {
	var $dlg, $revertBox, $warnBox, cbForce, cbRollback, $comment, $revertNow,
		revertedEarly = false,
		user = ctx.targetUser,
		isIP = mw.util.isIPAddress( user ),
		now = Date.now(),
		days = cfg().window,
		canRevert = mode === 'revert' && plan && plan.reached && plan.newer.length > 0,
		rollbackable = canRevert && !plan.others.length && ronda.can( 'rollback' )
			&& plan.restored.user !== user,
		items = [],
		$page = ronda.ui.text( ctx.ns !== -1 && ( ctx.type === 'diff' || ctx.type === 'rollback' || ctx.isRevision || [ 2, 3 ].indexOf( ctx.ns ) === -1 )
			? ctx.page : '', ronda.msg( 'patrulha-pagina-relacionada-ao-aviso' ) ),
		$filter = ronda.ui.text( '', ronda.msg( 'patrulha-filtrar-avisos' ) ).addClass( 'ronda-filtro' ).attr( 'autofocus', 'autofocus' ),
		cbWelcome = ronda.ui.checkbox( ronda.msg( 'patrulha-incluir-boas-vindas', isIP ? ronda.catalog.welcome.ip : ronda.catalog.welcome.user ), !talk.exists ),
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		$content = $( '<div></div>' );

	$content.append( ronda.ui.message( 'highlight', $( '<span></span>' ).append(
		document.createTextNode( ( isIP ? ronda.msg( 'patrulha-ip' ) : ronda.msg( 'patrulha-usuario' ) ) ),
		userLinks( user ),
		document.createTextNode( talk.exists ? '' : ronda.msg( 'patrulha-discussao-ainda-nao-criada' ) )
	) ) );

	standing = standing || {};

	if ( standing.block ) {
		$content.append( ronda.ui.message( 'error', $( '<span class="ronda-warn-blocked"></span>' ).append(
			$( '<b></b>' ).text( blockText( standing.block, user ) ),
			document.createTextNode( ( standing.block.range ? ' ' + ronda.msg( 'patrulha-bloqueio-intervalo', standing.block.range ) : '' )
				+ ( standing.block.by ? ' ' + ronda.msg( 'patrulha-bloqueio-por', standing.block.by ) : '' )
				+ ( standing.block.reason ? ' ' + ronda.msg( 'patrulha-bloqueio-motivo', plainReason( standing.block.reason ) ) : '' ) )
		) ) );
	}

	if ( experienced( standing.edits, cfg().experienced ) ) {
		$content.append( ronda.ui.message( 'highlight', $( '<span class="ronda-warn-experienced"></span>' ).text(
			ronda.msg( 'patrulha-usuario-experiente', user, standing.edits.toLocaleString( 'pt-BR' ), Number( cfg().experienced ).toLocaleString( 'pt-BR' ) )
		) ) );
	}

	if ( standing.reverts >= WAR_LIMIT ) {
		$content.append( ronda.ui.message( 'highlight', $( '<span class="ronda-warn-war"></span>' ).text(
			ronda.msg( 'patrulha-guerra-aviso', user, standing.reverts, ctx.page ) ) ) );
	}

	if ( !standing.block ) {
		( function () {
			var top = ronda.catalog.warnings.filter( function ( item ) {
				return !( ( item.ip === true && !isIP ) || ( item.ip === false && isIP ) ) &&
					suggest( previous( item, talk.revisions, talk.text, now, days ) ).block;
			} );

			if ( top.length ) {
				$content.append( escalation( ctx, top ) );
			}
		}() );
	}

	if ( mode === 'revert' ) {
		$revertBox = $( '<fieldset class="ui-widget-content ui-corner-all"></fieldset>' )
			.append( $( '<legend></legend>' ).text( ronda.msg( 'patrulha-reversao' ) ) );

		if ( !plan || !plan.reached ) {
			$revertBox.append( ronda.ui.message( 'error',
				ronda.msg( 'patrulha-ha-mais-de-50-edicoes-depois' ) ) );
		} else if ( !plan.newer.length ) {
			$revertBox.append( ronda.ui.message( 'highlight', ronda.msg( 'patrulha-a-versao-da-esquerda-ja-e' ) ) );
		} else {
			$revertBox.append( $( '<p></p>' ).append(
				document.createTextNode( ronda.msg( 'patrulha-desfaz-edicao-oes-e-volta-a', plan.newer.length ) ),
				$( '<b></b>' ).text( plan.restored.user || ronda.msg( 'patrulha-nome-oculto' ) ),
				document.createTextNode( ' de ' + formatDate( Date.parse( plan.restored.timestamp ) ) + '.' )
			) );

			if ( plan.reverted ) {
				$revertBox.append( ronda.ui.message( 'error', $( '<span class="ronda-ja-revertido"></span>' ).text(
					ronda.msg( 'patrulha-ja-revertido', plan.reverted.by, ronda.lists ? ronda.lists.age( plan.reverted.timestamp ) : formatDate( Date.parse( plan.reverted.timestamp ) ) ) ) ) );
			}

			if ( plan.others.length ) {
				cbForce = ronda.ui.checkbox( ronda.msg( 'patrulha-reverter-mesmo-assim-desfaz-tambem-as', plan.others.join( ', ' ) ), false );
				$revertBox.append(
					ronda.ui.message( 'error', ronda.msg( 'patrulha-depois-da-versao-da-esquerda-tambem', plan.others.join( ', ' ) ) ),
					cbForce.$element
				);
			}

			$comment = ronda.ui.text( '', ronda.msg( 'patrulha-acrescentado-ao-resumo-da-edicao' ) );
			$revertBox.append( ronda.ui.row( ronda.msg( 'patrulha-comentario-opcional' ), $comment ) );

			if ( rollbackable ) {
				cbRollback = ronda.ui.checkbox( ronda.msg( 'patrulha-usar-a-reversao-rapida-rollback' ), true );
				$revertBox.append( cbRollback.$element );
			}

			$revertNow = $( '<button type="button" class="ui-button-red"></button>' )
				.text( ronda.msg( 'patrulha-reverter-agora' ) )
				.attr( 'title', ronda.msg( 'patrulha-reverter-agora-dica' ) )
				.button()
				.on( 'click', function () {
					revertNow();
				} );
			$revertBox.append( $( '<div class="ronda-refresh"></div>' ).append( $revertNow ) );
		}

		$content.append( $revertBox );
	}

	$warnBox = $( '<fieldset class="ui-widget-content ui-corner-all"></fieldset>' )
		.append( $( '<legend></legend>' ).text( mode === 'revert' ? ronda.msg( 'patrulha-avisos-opcional' ) : ronda.msg( 'patrulha-avisos' ) ) );

	$warnBox.append( ronda.ui.row( ronda.msg( 'patrulha-pagina' ), $page ), ronda.ui.row( ronda.msg( 'patrulha-filtrar' ), $filter ) );

	( function () {
		var lastGroup = null,
			$group = null,
			$fav = $( '<fieldset class="ui-widget-content ui-corner-all ronda-warn-group ronda-warn-fav"></fieldset>' )
				.append( $( '<legend></legend>' ).text( ronda.msg( 'patrulha-favoritos' ) ) )
				.appendTo( $warnBox );

		function place( $el ) {
			var $target = ronda.favorites.has( $el.data( 'id' ) ) ? $fav : $el.data( 'home' ),
				$next = $target.children( '.ronda-warn' ).filter( function () {
					return $( this ).data( 'order' ) > $el.data( 'order' );
				} ).first();

			if ( $next.length ) {
				$el.insertBefore( $next );
			} else {
				$el.appendTo( $target );
			}
		}

		ronda.catalog.warnings.forEach( function ( item, order ) {
			var cb, prev, sug, $params, $level, fields, report, vreport, k, $note, $star, done, war;

			if ( ( item.ip === true && !isIP ) || ( item.ip === false && isIP ) ) {
				return;
			}

			if ( item.group !== lastGroup ) {
				lastGroup = item.group;
				$group = $( '<fieldset class="ui-widget-content ui-corner-all ronda-warn-group"></fieldset>' )
					.append( $( '<legend></legend>' ).text( item.group ) )
					.appendTo( $warnBox );
			}

			prev = previous( item, talk.revisions, talk.text, now, days );
			sug = suggest( prev );
			done = notified( item, talk );

			war = item.id === 'ge' && standing.reverts >= WAR_LIMIT;
			cb = ronda.ui.checkbox( item.label + ( prev ? ' · ' + prev.level : '' ) + ( done ? ' · ' + ronda.msg( 'patrulha-ja-notificado' ) : '' ) +
				( war ? ' · ' + ronda.msg( 'patrulha-guerra-sugerido', standing.reverts ) : '' ), false );
			$params = $( '<div class="ronda-tag-params"></div>' ).hide();

			if ( item.levels ) {
				$level = $( '<select class="ronda-level"></select>' );
				for ( k = 1; k <= 3; k++ ) {
					$( '<option></option>' ).val( k )
						.text( ronda.msg( 'patrulha-nivel', k, k === sug.level && prev ? ' (sugerido)' : '' ) )
						.appendTo( $level );
				}
				$level.val( sug.level );
				$params.append( $level );

				if ( prev ) {
					$note = $( '<div class="ronda-warn-note"></div>' ).text(
						ronda.msg( 'patrulha-ultimo-aviso-desta-serie-em', LEVEL_ORDINAL[ prev.level ], formatDate( prev.time ), prev.source === 'predefinicao' ? ronda.msg( 'patrulha-marca-da-predefinicao' ) : prev.source === 'ronda' ? ronda.msg( 'patrulha-marca-do-ronda' ) : ronda.msg( 'patrulha-pelo-resumo-da-edicao' ) )
					);
					$params.append( $note );
				}
				if ( sug.block ) {
					$params.append( blockHint( ctx, item ) );
					vreport = ronda.ui.checkbox( ronda.msg( 'patrulha-notificar-em-pedido-preenchido', cfg().vandalismPage.replace( /^Wikipédia:/, 'WP:' ) ), !ronda.can( 'block' ) );
					$params.append( vreport.$element );
				}
			}

			fields = ( item.fields || [] ).map( function ( f ) {
				var $input;

				if ( f.checks ) {
					return checksField( f, $params );
				}
				if ( f.options ) {
					$input = $( '<select></select>' );
					f.options.forEach( function ( o ) {
						$( '<option></option>' ).val( o[ 0 ] ).text( o[ 1 ] ).appendTo( $input );
					} );
					$params.append( ronda.ui.row( f.label, $input ) );
				} else {
					$input = ronda.ui.text( '', f.label );
					$params.append( $input );
				}
				return { def: f, $input: $input };
			} );

			if ( item.report ) {
				report = ronda.ui.checkbox( ronda.msg( 'patrulha-registrar-pedido-em-wp-pedidos-revisao' ), item.report === 'default' );
				$params.append( report.$element );
			}

			cb.$element
				.addClass( 'ronda-tag ronda-warn' + ( prev ? ' ronda-warn-prior' : '' ) + ( done ? ' ronda-warn-done' : '' ) + ( war ? ' ronda-warn-sugerido' : '' ) )
				.attr( 'title', item.title + ( prev
					? ronda.msg( 'patrulha-ultimo-aviso-em', LEVEL_ORDINAL[ prev.level ], formatDate( prev.time ) )
					: '' ) + ( done ? ' — ' + ronda.msg( 'patrulha-ja-notificado-dica', done.category ) : '' ) )
				.data( 'search', normalize( item.label + ' ' + item.group + ' ' + item.title ) )
				.append( $params );

			if ( $params.children().length ) {
				cb.$input.on( 'change', function () {
					$params.toggle( cb.isChecked() );
					cb.$element.toggleClass( 'ronda-tag-open', cb.isChecked() );
				} );
			}

			$star = $( '<a href="#" role="button" class="ronda-fav"></a>' );
			function paintStar() {
				var on = ronda.favorites.has( item.id );

				$star.text( on ? '★' : '☆' ).attr( {
					title: on ? ronda.msg( 'patrulha-remover-dos-favoritos' ) : ronda.msg( 'patrulha-adicionar-aos-favoritos' ),
					'aria-pressed': String( on )
				} );
			}
			paintStar();
			$star.on( 'click', function ( e ) {
				e.preventDefault();
				ronda.favorites.toggle( item.id ).then( null, ronda.fail );
				paintStar();
				place( cb.$element );
				$filter.trigger( 'input' );
			} );
			cb.$element.children( 'label' ).after( $star );
			cb.$element.data( { id: item.id, order: order, home: $group } );

			place( cb.$element );
			items.push( { item: item, cb: cb, $level: $level, fields: fields, report: report, vreport: vreport } );
		} );
	}() );

	items.forEach( function ( it ) {
		if ( ctx.preselect && it.item.id === ctx.preselect ) {
			it.cb.$input.prop( 'checked', true ).trigger( 'change' );
		}
	} );

	$warnBox.append( cbWelcome.$element );
	setTimeout( function () {
		$filter.trigger( 'input' );
	} );
	$content.append( $warnBox, $progress, $log );

	$filter.on( 'input', function () {
		var term = normalize( $filter.val() );

		$warnBox.find( '.ronda-warn' ).each( function () {
			$( this ).toggle( !term || $( this ).data( 'search' ).indexOf( term ) !== -1 );
		} );
		$warnBox.children( '.ronda-warn-group' ).each( function () {
			$( this ).toggle( $( this ).children( '.ronda-warn' ).filter( function () {
				return this.style.display !== 'none';
			} ).length > 0 );
		} );
	} );

	$filter.on( 'keydown', function ( e ) {
		var $first;

		if ( e.key === 'Enter' && !e.ctrlKey && !e.metaKey && $filter.val().trim() ) {
			e.preventDefault();
			$first = $warnBox.find( '.ronda-warn' ).filter( function () {
				return this.style.display !== 'none' && !$( this ).closest( '.ronda-warn-group' ).is( function () {
					return this.style.display === 'none';
				} );
			} ).first();
			if ( $first.length ) {
				$first.children( 'input[type=checkbox]' ).first().prop( 'checked', true ).trigger( 'change' );
				$filter.trigger( 'select' );
			}
		}
	} );

	function log( type, text ) {
		$( '<li></li>' ).addClass( type ? 'ui-state-' + type : '' ).text( text ).appendTo( $log );
	}

	function collect() {
		var ok = true,
			page = $page.val().trim(),
			chosen = [];

		items.forEach( function ( it ) {
			var values = { pagina: ronda.templateSafe( page ), dif: difUrl( ctx ) },
				level = it.$level ? Number( it.$level.val() ) : null;

			if ( !it.cb.isChecked() ) {
				return;
			}

			if ( needsPage( it.item ) ) {
				ok = ronda.ui.require( $page, !!page ) && ok;
			}

			it.fields.forEach( function ( f ) {
				var v = String( ( f.get ? f.get() : f.$input.val() ) || '' ).trim();

				values[ f.def.key ] = ronda.templateSafe( v );
				if ( f.def.required ) {
					ok = ronda.ui.require( f.$input, !!v ) && ok;
				}
			} );

			chosen.push( {
				item: it.item,
				level: level,
				values: values,
				report: !!( it.report && it.report.isChecked() ),
				vreport: !!( it.vreport && it.vreport.isChecked() )
			} );
		} );

		return ok ? chosen : null;
	}

	function warningEdit( chosen, welcome ) {
		var built = function ( c ) {
				var t = build( c.item, c.level, c.values );

				return c.item.header ? '== ' + c.item.header + ' ==\n' + t : t;
			},
			top = chosen.filter( function ( c ) {
				return c.item.top;
			} ).map( built ),
			parts = chosen.filter( function ( c ) {
				return !c.item.top;
			} ).map( built ),
			summary = chosen.map( function ( c ) {
				return summaryFor( c.item, c.level );
			} ).join( '; ' );

		if ( welcome ) {
			top.unshift( '{{subst:' + ( isIP ? ronda.catalog.welcome.ip : ronda.catalog.welcome.user ) + '}} ~~' + '~~' );
			summary = 'Bem vindo + ' + summary;
		}
		return { top: top, parts: parts, summary: summary };
	}

	function preview() {
		var chosen = collect(),
			w;

		if ( !chosen || !chosen.length ) {
			mw.notify( ronda.msg( 'patrulha-escolha-ao-menos-um-aviso' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}
		w = warningEdit( chosen, cbWelcome.isChecked() );
		ronda.api.post( {
			action: 'parse',
			title: talkTitle( user ),
			text: w.top.concat( w.parts ).join( '\n\n' ),
			pst: true,
			prop: 'text',
			disablelimitreport: true,
			disableeditsection: true,
			formatversion: 2
		} ).then( function ( data ) {
			ronda.ui.dialog( {
				title: ronda.msg( 'patrulha-previa-titulo', talkTitle( user ) ),
				width: 760,
				content: $( '<div class="ronda-preview mw-parser-output"></div>' ).html( data.parse.text )
			} );
		}, ronda.fail );
	}

	function confirmThen( chosen, go ) {
		var issues = chosen.length && cfg().confirm !== false ? confirmations( chosen, talk, Date.now() ) : [];

		if ( blockedConfirm( chosen, standing.block ) ) {
			issues.unshift( blockText( standing.block, user ) );
		}

		if ( !issues.length ) {
			go();
			return;
		}
		ronda.ui.confirm( ronda.ui.message( 'error', $( '<span></span>' ).append( issues.map( function ( t ) {
			return $( '<div></div>' ).text( t );
		} ), $( '<div></div>' ).text( ronda.msg( 'patrulha-enviar-mesmo-assim' ) ) ) ),
		ronda.msg( 'patrulha-enviar-mesmo-assim-botao' ), { width: 480 } ).then( go, function () {} );
	}

	function run() {
		var chosen = collect();

		if ( chosen ) {
			confirmThen( chosen, function () {
				execute( chosen );
			} );
		}
	}

	function revertTasks() {
		var tasks = [];

		tasks.push( { critical: true, label: ronda.msg( 'patrulha-revertendo', ctx.page ), fn: function () {
			var useRollback = cbRollback && cbRollback.isChecked(),
				summary = revertSummary( useRollback ? ronda.config.revert.rollbackSummary : ronda.config.revert.summary,
					plan.restored.user, user, ctx.oldId, $comment.val().trim() );

			if ( useRollback ) {
				return ronda.api.postWithToken( 'rollback', ronda.params( {
					action: 'rollback',
					title: ctx.page,
					user: user,
					summary: summary,
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'revert' )
				} ) ).then( function () {
					return ronda.msg( 'patrulha-reversao-rapida' );
				} );
			}

			return ronda.post( {
				action: 'edit',
				title: ctx.page,
				undo: plan.latest.revid,
				undoafter: ctx.oldId,
				summary: summary,
				nocreate: true,
				watchlist: ronda.config.watchlist,
				watchlistexpiry: ronda.watchExpiry( 'revert' )
			} ).then( function ( data ) {
				return data && data.edit && data.edit.nochange !== undefined ? ronda.msg( 'patrulha-nada-a-desfazer' ) : 'feito';
			} );
		} } );

		if ( ronda.can( 'patrol' ) && plan.newer.length ) {
			tasks.push( { label: ronda.msg( 'patrulha-marcando-como-patrulhada' ), fn: function () {
				return ronda.patrolRevisions( plan.newer.map( function ( r ) {
					return r.revid;
				} ) ).then( function ( n ) {
					return ronda.msg( 'patrulha-patrulhadas-n', n );
				} );
			} } );
		}

		return tasks;
	}

	function mainButton() {
		return $dlg.dialog( 'widget' ).find( '.ui-dialog-buttonpane button' ).first();
	}

	function revertNow() {
		var tasks;

		if ( cbForce && !cbForce.isChecked() ) {
			ronda.ui.require( cbForce.$element, false );
			mw.notify( ronda.msg( 'patrulha-ha-edicoes-de-outras-pessoas-depois' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}
		tasks = revertTasks();
		$revertBox.find( 'input' ).prop( 'disabled', true );
		$revertNow.button( 'disable' );
		mainButton().button( 'disable' );

		( function next( i ) {
			var task = tasks[ i ];

			if ( !task ) {
				revertedEarly = true;
				$revertNow.parent().replaceWith( ronda.ui.message( 'highlight', ronda.msg( 'patrulha-revertido-agora' ) ) );
				mainButton().button( 'option', 'label', ronda.msg( 'patrulha-enviar-aviso' ) ).button( 'enable' );
				return;
			}
			$.when( task.fn() ).then( function ( info ) {
				log( '', task.label + ( typeof info === 'string' ? ': ' + info : ronda.msg( 'core-feito' ) ) );
				next( i + 1 );
			}, function ( code, data ) {
				log( 'error', task.label + ': ' + ronda.errorText( code, data ) );
				if ( task.critical ) {
					$revertBox.find( 'input' ).prop( 'disabled', false );
					$revertNow.button( 'enable' );
					mainButton().button( 'enable' );
				} else {
					next( i + 1 );
				}
			} );
		}( 0 ) );
	}

	function execute( chosen ) {
		var tasks = [],
			doRevert = canRevert && !revertedEarly && ( !cbForce || cbForce.isChecked() ),
			welcome = chosen && chosen.length && cbWelcome.isChecked();

		if ( !chosen ) {
			return;
		}
		if ( canRevert && !revertedEarly && cbForce && !cbForce.isChecked() ) {
			ronda.ui.require( cbForce.$element, false );
			mw.notify( ronda.msg( 'patrulha-ha-edicoes-de-outras-pessoas-depois' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}
		if ( !doRevert && !chosen.length ) {
			mw.notify( ronda.msg( 'patrulha-escolha-ao-menos-um-aviso' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}

		if ( doRevert ) {
			tasks = tasks.concat( revertTasks() );
		}

		chosen.filter( function ( c ) {
			return c.report;
		} ).forEach( function () {
			tasks.push( { label: ronda.msg( 'patrulha-pedido-de-revisao-do-nome-de' ), fn: function () {
				return ronda.post( {
					action: 'edit',
					title: cfg().reportPage,
					appendtext: '\n\n{{subst:NUI|' + user + '}}',
					summary: 'Pedido: revisão do nome de usuário [[Special:Contributions/' + user + '|' + user + ']]',
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'request' )
				} );
			} } );
		} );

		chosen.filter( function ( c ) {
			return c.vreport;
		} ).forEach( function ( c ) {
			tasks.push( { label: ronda.msg( 'patrulha-notificacao-de-vandalismo' ), fn: function () {
				return reportVandal( user, c, $page.val().trim() );
			} } );
		} );

		if ( chosen.length ) {
			tasks.push( { label: ronda.msg( 'patrulha-avisando', user ), fn: function () {
				var w = warningEdit( chosen, welcome );

				return ronda.post( $.extend( {
					action: 'edit',
					title: talkTitle( user ),
					summary: w.summary,
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'warn' )
				}, w.parts.length ? { appendtext: ( talk.exists ? '\n\n' : '' ) + w.parts.join( '\n\n' ) } : {},
				w.top.length ? { prependtext: w.top.join( '\n\n' ) + '\n\n' } : {} ) );
			} } );
		}

		ronda.ui.runner( $dlg, $progress, $log, null, { abortText: ronda.msg( 'patrulha-processo-interrompido-a-reversao-falhou-entao' ) } )( tasks, finish );
	}

	function finish( ok, logger, info ) {
		var retry = ronda.ui.retryButtons( $dlg );

		ronda.ui.notifyFinish( ok, info, ronda.msg( 'patrulha-concluido' ), ronda.msg( 'patrulha-nao-concluido-veja-o-registro' ) );

		$dlg.dialog( 'option', 'buttons', retry.concat( [ {
			text: onTalkOf( user ) ? ronda.msg( 'patrulha-recarregar-a-pagina' ) : ronda.msg( 'patrulha-abrir-a-discussao-do-usuario' ),
			click: function () {
				if ( onTalkOf( user ) ) {
					location.reload();
				} else {
					location.href = mw.util.getUrl( talkTitle( user ) );
				}
			}
		}, {
			text: mode === 'revert' ? ronda.msg( 'patrulha-abrir-a-pagina' ) : ronda.msg( 'core-fechar' ),
			'class': retry.length ? '' : 'ui-priority-primary ui-button-blue',
			click: function () {
				if ( mode === 'revert' ) {
					location.href = mw.util.getUrl( ctx.page );
				} else {
					ronda.ui.close( $dlg );
				}
			}
		} ] ) );
	}

	$dlg = ronda.ui.dialog( {
		title: ( mode === 'revert' ? ronda.msg( 'patrulha-reverter-titulo' ) : ronda.msg( 'patrulha-avisar-titulo' ) ) + user,
		width: 720,
		content: $content,
		buttons: [ {
			text: mode === 'revert' && canRevert ? ronda.msg( 'patrulha-reverter-botao' ) : ronda.msg( 'patrulha-enviar-aviso' ),
			'class': 'ui-priority-primary ui-button-blue',
			click: run
		}, {
			text: ronda.msg( 'patrulha-previa-botao' ),
			click: preview
		}, {
			text: ronda.msg( 'core-cancelar' ),
			click: function () {
				ronda.ui.close( $dlg );
			}
		} ]
	} );

	$dlg.tooltip( { tooltipClass: 'ronda-tooltip' } );
}

function reportVandal( user, c, page ) {
	var req = ( ronda.catalog.requests || [] ).filter( function ( r ) {
			return r.id === 'vandalismo';
		} )[ 0 ] || { target: 'user' },
		title = cfg().vandalismPage,
		text = 'Continua depois do terceiro aviso sobre ' + c.item.label.toLowerCase()
			+ ( page ? ' (em [[' + page + ']])' : '' ) + '.';

	return loadRevertedDiffs( user ).then( function ( diffs ) {
		if ( diffs.length ) {
			text += ' ' + diffsText( diffs );
		}
		return ronda.api.get( {
			action: 'query',
			titles: title + '/Padrão',
			prop: 'revisions',
			rvprop: 'content',
			rvslots: 'main'
		} );
	} ).then( function ( data ) {
		var p = data.query.pages[ 0 ],
			model = p.revisions ? p.revisions[ 0 ].slots.main.content : '',
			body = model && ronda.pageTools
				? ronda.pageTools.buildRequest( model, { request: req, target: user, text: text } )
				: '== [[Special:Contributions/' + user + '|' + user + ']] ==\n' + text + ' ~~' + '~~';

		return ronda.post( {
			action: 'edit',
			title: title,
			appendtext: '\n' + body,
			summary: 'Pedido: vandalismo — [[Special:Contributions/' + user + '|' + user + ']]',
			watchlist: ronda.config.watchlist,
			watchlistexpiry: ronda.watchExpiry( 'request' )
		} );
	} );
}

function blockHint( ctx, item ) {
	var block = ronda.getModule( 'bloqueio' ),
		$msg = $( '<span></span>' ).text( ronda.msg( 'patrulha-ja-recebeu-o-terceiro-aviso-de', item.label, cfg().window ) );

	if ( block && block.isAvailable( ctx ) ) {
		$msg.append( $( '<button type="button"></button>' ).text( ronda.msg( 'patrulha-bloquear' ) ).button().on( 'click', function () {
			block.open( ctx );
		} ) );
	} else {
		$msg.append( $( '<a target="_blank"></a>' )
			.attr( 'href', mw.util.getUrl( cfg().vandalismPage ) )
			.text( ronda.msg( 'patrulha-notificar-vandalismo' ) ) );
	}

	return ronda.ui.message( 'error', $msg );
}

function escalation( ctx, items ) {
	var block = ronda.getModule( 'bloqueio' ),
		$msg = $( '<span class="ronda-warn-escalation"></span>' ).append( $( '<b></b>' ).text(
			ronda.msg( 'patrulha-escalonamento', items.map( function ( i ) {
				return i.label;
			} ).join( ', ' ), cfg().window ) ), ' ' );

	if ( block && block.isAvailable( ctx ) ) {
		$msg.append( $( '<button type="button" class="ui-button-red"></button>' ).text( ronda.msg( 'patrulha-bloquear' ) ).button().on( 'click', function () {
			block.open( ctx );
		} ) );
	} else {
		$msg.append( document.createTextNode( ronda.msg( 'patrulha-escalonamento-notificar' ) + ' ' ),
			$( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( cfg().vandalismPage ) ).text( ronda.msg( 'patrulha-notificar-vandalismo' ) ) );
	}
	return ronda.ui.message( 'error', $msg );
}

function askUser( ctx, done ) {
	var $user = ronda.ui.text( '', ronda.msg( 'patrulha-nome-de-usuario-ou-ip' ) ),
		$dlg;

	function ok() {
		var name = $user.val().trim().replace( /^(Usuário|User|Usuária)(\s+Discussão)?:/i, '' );

		if ( ronda.ui.require( $user, !!name ) ) {
			ronda.ui.close( $dlg );
			done( $.extend( {}, ctx, { targetUser: name.charAt( 0 ).toUpperCase() + name.slice( 1 ) } ) );
		}
	}

	$user.on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' ) {
			ok();
		}
	} );
	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'patrulha-avisar-botao' ),
		width: 420,
		content: ronda.ui.row( ronda.msg( 'patrulha-usuario-a-avisar' ), $user ),
		buttons: [ { text: ronda.msg( 'patrulha-continuar' ), 'class': 'ui-priority-primary ui-button-blue', click: ok },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
}

function open( ctx, mode ) {
	if ( !ctx.targetUser ) {
		askUser( ctx, function ( c ) {
			open( c, mode );
		} );
		return;
	}

	$.when(
		loadTalk( ctx.targetUser ),
		mode === 'revert' ? loadRevertPlan( ctx ) : null,
		loadStanding( ctx.targetUser ),
		ctx.page && ctx.ns >= 0 ? loadRecentRevisions( ctx.page ) : null
	).then( function ( talk, plan, standing, recent ) {
		var mine = revertCounts( recent ).filter( function ( x ) {
			return x.user === ctx.targetUser;
		} )[ 0 ];

		showForm( ctx, mode, talk, plan, $.extend( {}, standing, { reverts: mine ? mine.n : 0 } ) );
	}, ronda.fail );
}

function isOther( ctx ) {
	return !!ctx.targetUser && ctx.targetUser !== ronda.me;
}

ronda.registerModule( {
	id: 'reverter',
	label: ronda.msg( 'patrulha-reverter-botao' ),
	title: ronda.msg( 'patrulha-desfazer-as-edicoes-ate-a-versao' ),
	order: 4,
	isAvailable: function ( ctx ) {
		return ctx.type === 'diff'
			&& !!ctx.oldId
			&& isOther( ctx )
			&& ronda.can( 'edit' );
	},
	open: function ( ctx ) {
		open( ctx, 'revert' );
	}
} );

ronda.registerModule( {
	id: 'avisar',
	label: ronda.msg( 'patrulha-avisar-botao' ),
	title: ronda.msg( 'patrulha-enviar-avisos-ao-usuario-multipla-escolha' ),
	order: 6,
	isAvailable: function ( ctx ) {
		if ( ctx.type === 'diff' || ctx.type === 'rollback' || ctx.isRevision ) {
			return ronda.can( 'edit' );
		}
		return isOther( ctx )
			&& ronda.can( 'edit' )
			&& ronda.isUserContext( ctx );
	},
	open: function ( ctx ) {
		open( ctx, 'warn' );
	}
} );

}( window.ronda ) );

( function ( ronda ) {
'use strict';

if ( ronda.duplicate ) {
	return;
}

var DAY = 864e5,
	GROUPS = {
		sysop: [ 'Administrador', 'Administradora', 'Administrador(a)', 'Administradores/Pedidos de aprovação' ],
		bureaucrat: [ 'Burocrata', 'Burocrata', 'Burocrata', 'Burocratas/Pedidos de aprovação' ],
		checkuser: [ 'Verificador de contas', 'Verificadora de contas', 'Verificador(a) de contas', 'Verificadores de contas/Candidaturas' ],
		suppress: [ 'Supressor', 'Supressora', 'Supressor(a)', 'Supressores/Candidaturas' ],
		'interface-admin': [ 'Administrador de interface', 'Administradora de interface', 'Administrador(a) de interface',
			'Administradores de interface/Pedidos de aprovação' ],
		eliminator: [ 'Eliminador', 'Eliminadora', 'Eliminador(a)', 'Eliminadores/Pedidos de aprovação' ],
		bot: [ 'Robô', 'Robô', 'Robô', 'Robôs/Pedidos de aprovação' ],
		rollbacker: [ 'Reversor', 'Reversora', 'Reversor(a)' ],
		autoreviewer: [ 'Autorrevisor', 'Autorrevisora', 'Autorrevisor(a)' ],
		reviewer: [ 'Revisor', 'Revisora', 'Revisor(a)' ],
		patroller: [ 'Patrulhador', 'Patrulhadora', 'Patrulhador(a)' ],
		accountcreator: [ 'Criador de conta', 'Criadora de conta', 'Criador(a) de conta' ],
		'ipblock-exempt': [ 'Isento de bloqueio de IP', 'Isenta de bloqueio de IP', 'Isento(a) de bloqueio de IP' ],
		'event-organizer': [ 'Organizador de eventos', 'Organizadora de eventos', 'Organizador(a) de eventos' ],
		extendedconfirmed: [ 'Confirmado estendido', 'Confirmada estendida', 'Confirmado(a) estendido(a)' ],
		autoextendedconfirmed: [ 'Autoconfirmado estendido', 'Autoconfirmada estendida', 'Autoconfirmado(a) estendido(a)' ],
		confirmed: [ 'Confirmado', 'Confirmada', 'Confirmado(a)' ],
		autoconfirmed: [ 'Autoconfirmado', 'Autoconfirmada', 'Autoconfirmado(a)' ],
		steward: [ 'Steward', 'Steward', 'Steward' ],
		'global-sysop': [ 'Administrador global', 'Administradora global', 'Administrador(a) global' ],
		'global-rollbacker': [ 'Reversor global', 'Reversora global', 'Reversor(a) global' ],
		'global-ipblock-exempt': [ 'Isento global de bloqueio de IP', 'Isenta global de bloqueio de IP', 'Isento(a) global de bloqueio de IP' ],
		'global-bot': [ 'Robô global', 'Robô global', 'Robô global' ],
		'global-deleter': [ 'Eliminador global', 'Eliminadora global', 'Eliminador(a) global' ],
		'global-flow-create': [ 'Criador global de discussões', 'Criadora global de discussões', 'Criador(a) global de discussões' ],
		'global-interface-editor': [ 'Editor global de interface', 'Editora global de interface', 'Editor(a) global de interface' ],
		'global-temporary-account-viewer': [ 'Visualizador global de IP de contas temporárias', 'Visualizadora global de IP de contas temporárias', 'Visualizador(a) global de IP de contas temporárias' ],
		'abusefilter-helper': [ 'Ajudante do filtro de edições', 'Ajudante do filtro de edições', 'Ajudante do filtro de edições' ],
		'abusefilter-maintainer': [ 'Mantenedor do filtro de edições', 'Mantenedora do filtro de edições', 'Mantenedor(a) do filtro de edições' ],
		apihighlimits: [ 'Solicitante de limite elevado da API', 'Solicitante de limite elevado da API', 'Solicitante de limite elevado da API' ],
		'captcha-exempt': [ 'Isento de CAPTCHA', 'Isenta de CAPTCHA', 'Isento(a) de CAPTCHA' ],
		founder: [ 'Fundador', 'Fundadora', 'Fundador(a)' ],
		'local-bot': [ 'Robô local', 'Robô local', 'Robô local' ],
		'new-wikis-importer': [ 'Importador de novas wikis', 'Importadora de novas wikis', 'Importador(a) de novas wikis' ],
		ombuds: [ 'Membro da Comissão de Ouvidoria', 'Membra da Comissão de Ouvidoria', 'Membro(a) da Comissão de Ouvidoria' ],
		'recursive-export': [ 'Exportador recursivo', 'Exportadora recursiva', 'Exportador(a) recursivo(a)' ],
		staff: [ 'Funcionário da Fundação Wikimedia', 'Funcionária da Fundação Wikimedia', 'Funcionário(a) da Fundação Wikimedia' ],
		sysadmin: [ 'Administrador de sistemas', 'Administradora de sistemas', 'Administrador(a) de sistemas' ],
		'vrt-permissions': [ 'Agente VRT', 'Agente VRT', 'Agente VRT' ],
		'u4c-member': [ 'Membro do Comitê de Coordenação do Código Universal de Conduta', 'Membra do Comitê de Coordenação do Código Universal de Conduta', 'Membro(a) do Comitê de Coordenação do Código Universal de Conduta' ],
		'wmf-researcher': [ 'Pesquisador da Fundação Wikimedia', 'Pesquisadora da Fundação Wikimedia', 'Pesquisador(a) da Fundação Wikimedia' ],
		'wmf-email-block-override': [ 'Isento de restrições de e-mail da Fundação Wikimedia', 'Isenta de restrições de e-mail da Fundação Wikimedia', 'Isento(a) de restrições de e-mail da Fundação Wikimedia' ],
		'wmf-antiabuse-restricted': [ 'Acesso restrito anti abuso da Fundação Wikimedia', 'Acesso restrito anti abuso da Fundação Wikimedia', 'Acesso restrito anti abuso da Fundação Wikimedia' ],
		'wmf-legal': [ 'Equipe jurídica da Fundação Wikimedia', 'Equipe jurídica da Fundação Wikimedia', 'Equipe jurídica da Fundação Wikimedia' ]	},
	HIDDEN = [ '*', 'user', 'temp' ];

function genderIndex( gender ) {
	return { male: 0, female: 1 }[ gender ] !== undefined ? { male: 0, female: 1 }[ gender ] : 2;
}

function groupList( local, global, gender ) {
	var idx = genderIndex( gender ),
		seen = {},
		list = ( local || [] ).concat( global || [] ).filter( function ( g ) {
			if ( HIDDEN.indexOf( g ) !== -1 || seen[ g ] ) {
				return false;
			}
			seen[ g ] = true;
			return true;
		} ).map( function ( g ) {
			var e = GROUPS[ g ];

			return {
				name: g,
				label: e ? e[ idx ] : g,
				page: e && e[ 3 ] ? 'Wikipédia:' + e[ 3 ] : null,
				local: ( local || [] ).indexOf( g ) !== -1
			};
		} ).sort( function ( a, b ) {
			return a.label.localeCompare( b.label, 'pt' );
		} );

	if ( list.length > 1 ) {
		list = list.filter( function ( g ) {
			return g.name !== 'autoconfirmed';
		} );
	}
	return list;
}

function recentWarnings( talk, now, days ) {
	if ( !ronda.warnings || !ronda.catalog.warnings ) {
		return [];
	}

	return ronda.catalog.warnings.map( function ( item ) {
		var prev = ronda.warnings.previous( item, talk.revisions, talk.text, now, days );

		return prev ? { item: item, level: prev.level, time: prev.time } : null;
	} ).filter( Boolean ).sort( function ( a, b ) {
		return b.time - a.time;
	} );
}

function summarize( q, isIP ) {
	var u, contribs = q.usercontribs || [],
		block = ( q.blocks || [] )[ 0 ],
		gui = q.globaluserinfo || {};

	if ( isIP ) {
		return {
			missing: false,
			editcount: contribs.length,
			more: !!q.more,
			registration: null,
			firstEdit: contribs[ 0 ] ? contribs[ 0 ].timestamp : null,
			gender: 'unknown',
			groups: [],
			block: block ? {
				expiry: block.expiry,
				by: block.by,
				reason: block.reason,
				partial: !!block.partial || !$.isEmptyObject( block.restrictions || {} ),
				range: block.user
			} : null,
			locked: false
		};
	}

	u = ( q.users || [] )[ 0 ] || { missing: true };
	if ( u.missing || u.invalid ) {
		return { missing: true };
	}

	return {
		missing: false,
		editcount: u.editcount,
		more: false,
		registration: u.registration || null,
		firstEdit: contribs[ 0 ] ? contribs[ 0 ].timestamp : null,
		gender: u.gender || 'unknown',
		groups: groupList( u.groups, gui.groups, u.gender ),
		block: u.blockid ? { expiry: u.blockexpiry, by: u.blockedby, reason: u.blockreason, partial: !!u.blockpartial } : null,
		locked: gui.locked !== undefined && gui.locked !== false
	};
}

function expandIPv6( ip ) {
	var parts = ip.split( '::' ),
		head = parts[ 0 ] ? parts[ 0 ].split( ':' ) : [],
		tail = parts.length > 1 && parts[ 1 ] ? parts[ 1 ].split( ':' ) : [],
		fill = [],
		i;

	for ( i = head.length + tail.length; i < 8; i++ ) {
		fill.push( '0' );
	}
	return ( parts.length > 1 ? head.concat( fill, tail ) : head ).map( function ( h ) {
		return h.toLowerCase().replace( /^0+(?=.)/, '' );
	} );
}

function ipRange( ip ) {
	if ( !ip || ip.indexOf( '/' ) !== -1 ) {
		return null;
	}
	if ( mw.util.isIPv4Address( ip ) ) {
		return ip.split( '.' ).slice( 0, 3 ).join( '.' ) + '.0/24';
	}
	if ( mw.util.isIPv6Address( ip ) ) {
		return expandIPv6( ip ).slice( 0, 4 ).join( ':' ) + '::/64';
	}
	return null;
}

function activity( contribs, now ) {
	var byNs = {},
		sample = contribs.slice( 0, 100 ),
		out = {
			last: contribs[ 0 ] ? contribs[ 0 ].timestamp : null,
			day: 0,
			week: 0,
			full: contribs.length >= 500,
			reverted: 0,
			sample: sample.length,
			top: []
		};

	contribs.forEach( function ( c ) {
		var age = now - Date.parse( c.timestamp );

		out.day += age <= 864e5 ? 1 : 0;
		out.week += age <= 7 * 864e5 ? 1 : 0;
		byNs[ c.ns ] = ( byNs[ c.ns ] || 0 ) + 1;
		if ( c.top && out.top.indexOf( c.title ) === -1 ) {
			out.top.push( c.title );
		}
	} );
	sample.forEach( function ( c ) {
		out.reverted += ( c.tags || [] ).indexOf( 'mw-reverted' ) !== -1 ? 1 : 0;
	} );
	out.namespaces = Object.keys( byNs ).map( function ( ns ) {
		return [ Number( ns ), byNs[ ns ] ];
	} ).sort( function ( a, b ) {
		return b[ 1 ] - a[ 1 ];
	} );
	return out;
}

function blockHistory( events ) {
	var blocks = ( events || [] ).filter( function ( e ) {
			return e.action === 'block' || e.action === 'reblock';
		} ),
		last = blocks[ 0 ];

	return {
		count: blocks.filter( function ( e ) {
			return e.action === 'block';
		} ).length,
		last: last ? {
			timestamp: last.timestamp,
			by: last.user,
			duration: ( last.params || {} ).duration || '',
			expiry: ( last.params || {} ).expiry || '',
			reason: last.comment || '',
			action: last.action
		} : null
	};
}

function groupDates( events, groups ) {
	var out = {};

	function names( list ) {
		return ( list || [] ).map( function ( g ) {
			return g && g.group ? g.group : g;
		} );
	}

	( events || [] ).forEach( function ( e ) {
		var pr = e.params || {},
			before = names( pr.oldgroups ),
			after = names( pr.newgroups );

		groups.forEach( function ( g ) {
			if ( !out[ g ] && after.indexOf( g ) !== -1 && before.indexOf( g ) === -1 ) {
				out[ g ] = e.timestamp;
			}
		} );
	} );
	return out;
}

function durationText( duration, expiry ) {
	var units = {
			second: 'patrulha-duracao-second', sec: 'patrulha-duracao-second',
			minute: 'patrulha-duracao-minute', min: 'patrulha-duracao-minute',
			hour: 'patrulha-duracao-hour', day: 'patrulha-duracao-day',
			week: 'patrulha-duracao-week', fortnight: 'patrulha-duracao-fortnight',
			month: 'patrulha-duracao-month', year: 'patrulha-duracao-year'
		},
		parts = [],
		ok = true,
		rest;

	duration = String( duration || '' ).trim();
	if ( !duration ) {
		return '';
	}
	if ( /^(infinit|indefinit|never)/i.test( duration ) ) {
		return ronda.msg( 'patrulha-duracao-indefinido' );
	}
	rest = duration.replace( /(\d+(?:[.,]\d+)?)\s*([a-z]+?)s?\b/gi, function ( m, n, u ) {
		u = u.toLowerCase();
		if ( !units[ u ] ) {
			ok = false;
			return m;
		}
		parts.push( ronda.msg( units[ u ], n.replace( '.', ',' ) ) );
		return '';
	} ).replace( /\s+|,|\band\b/gi, '' );

	if ( ok && parts.length && !rest ) {
		return parts.length > 1 ? parts.slice( 0, -1 ).join( ', ' ) + ' e ' + parts[ parts.length - 1 ] : parts[ 0 ];
	}
	if ( expiry && !/^infinit/.test( expiry ) && !isNaN( Date.parse( expiry ) ) ) {
		return ronda.msg( 'patrulha-ate', new Date( expiry ).toLocaleString( 'pt-BR' ) );
	}
	return duration;
}

function abuseSummary( entries, now, days ) {
	var since = now - days * 864e5,
		list = ( entries || [] ).filter( function ( e ) {
			return Date.parse( e.timestamp ) >= since;
		} );

	function has( e, re ) {
		return re.test( e.result || '' );
	}

	return {
		count: list.length,
		disallowed: list.filter( function ( e ) {
			return has( e, /\b(disallow|block|blockautopromote|degroup)\b/ );
		} ).length,
		warned: list.filter( function ( e ) {
			return has( e, /\bwarn\b/ ) && !has( e, /\b(disallow|block|degroup)\b/ );
		} ).length,
		entries: list
	};
}

function otherWikiBlocks( merged, currentWiki ) {
	return ( merged || [] ).filter( function ( w ) {
		return w.blocked && w.wiki !== currentWiki;
	} ).map( function ( w ) {
		return {
			wiki: w.wiki,
			url: w.url,
			host: String( w.url || w.wiki ).replace( /^https?:\/\//, '' ).replace( /\.org$/, '' ),
			expiry: w.blocked.expiry,
			reason: w.blocked.reason || ''
		};
	} );
}

function hiddenEdits( contribs ) {
	var list = ( contribs || [] ).filter( function ( c ) {
		return c.texthidden || c.commenthidden;
	} );

	return {
		count: list.length,
		suppressed: list.filter( function ( c ) {
			return c.suppressed;
		} ).length
	};
}

var CU_REQUESTS = 'Pedidos a verificadores';

function titleName( s ) {
	s = String( s || '' ).replace( /_/g, ' ' ).replace( /\s+/g, ' ' ).trim();
	return s.charAt( 0 ).toUpperCase() + s.slice( 1 );
}

function sockTitles( user ) {
	var ns = mw.config.get( 'wgFormattedNamespaces' ),
		name = titleName( user );

	return {
		'case': ns[ 4 ] + ':' + CU_REQUESTS + '/Caso/' + name,
		confirmed: ns[ 14 ] + ':!Fantoches de ' + name,
		suspected: ns[ 14 ] + ':!Fantoches suspeitos de ' + name
	};
}

function openCases( text ) {
	var open = String( text || '' ).replace( /<!--[\s\S]*?-->/g, '' ).split( /^=\s*Investigações encerradas/m )[ 0 ],
		re = /\{\{\s*[^{}|]*Pedidos a verificadores\/Listar\s*\|([^{}|]*)(?:\|([^{}]*))?\}\}/g,
		out = {},
		m, date;

	while ( ( m = re.exec( open ) ) ) {
		date = /\d{1,2} de [a-zç]+ de \d{4}/i.exec( m[ 2 ] || '' );
		if ( titleName( m[ 1 ] ) ) {
			out[ titleName( m[ 1 ] ) ] = date ? date[ 0 ] : '';
		}
	}
	return out;
}

function sockInfo( user, pages, mainText ) {
	var t = sockTitles( user ),
		byTitle = {},
		open = mainText === null ? null : openCases( mainText ),
		name = titleName( user ),
		c;

	( pages || [] ).forEach( function ( p ) {
		byTitle[ titleName( p.title ) ] = p;
	} );
	c = byTitle[ titleName( t[ 'case' ] ) ];

	function count( title ) {
		var p = byTitle[ titleName( title ) ];

		return p && p.categoryinfo ? p.categoryinfo.pages || 0 : 0;
	}

	return {
		'case': c && !c.missing && !c.invalid ? {
			title: c.title,
			open: open ? Object.prototype.hasOwnProperty.call( open, name ) : null,
			since: open && open[ name ] || ''
		} : null,
		confirmed: count( t.confirmed ),
		suspected: count( t.suspected )
	};
}

ronda.userInfo = {
	sockTitles: sockTitles,
	openCases: openCases,
	sockInfo: sockInfo,
	durationText: durationText,
	abuseSummary: abuseSummary,
	otherWikiBlocks: otherWikiBlocks,
	hiddenEdits: hiddenEdits,
	groupList: groupList,
	recentWarnings: recentWarnings,
	summarize: summarize,
	ipRange: ipRange,
	activity: activity,
	blockHistory: blockHistory,
	groupDates: groupDates
};

function loadUser( user, isIP ) {
	var params = isIP ? {
		action: 'query',
		list: 'usercontribs|blocks',
		uclimit: 500,
		ucdir: 'newer',
		ucprop: 'timestamp',
		bkip: user,
		bkprop: 'user|by|expiry|reason|restrictions',
		bklimit: 1
	} : {
		action: 'query',
		list: 'users|usercontribs',
		ususers: user,
		usprop: 'editcount|registration|groups|blockinfo|gender',
		ucuser: user,
		uclimit: 1,
		ucdir: 'newer',
		ucprop: 'timestamp',
		meta: 'globaluserinfo',
		guiuser: user,
		guiprop: 'groups'
	};

	if ( isIP && user.indexOf( '/' ) !== -1 ) {
		params.uciprange = user;
	} else {
		params.ucuser = user;
	}

	return ronda.api.get( params ).then( function ( data ) {
		var q = data.query || {};

		q.more = !!( data[ 'continue' ] && data[ 'continue' ].uccontinue );
		return summarize( q, isIP );
	} );
}

function soft( promise ) {
	return ronda.util.soft( promise );
}

function loadExtra( user, isIP ) {
	var userPage = mw.config.get( 'wgFormattedNamespaces' )[ 2 ] + ':' + user,
		isRange = user.indexOf( '/' ) !== -1,
		contribs = {
			action: 'query',
			list: 'usercontribs',
			uclimit: 500,
			ucprop: 'ids|title|timestamp|tags|flags|comment'
		},
		abuseDays = 30,
		global = { action: 'query', list: 'globalblocks', bgprop: 'target|address|by|expiry|reason|range', bglimit: 1 };

	contribs[ isRange ? 'uciprange' : 'ucuser' ] = user;
	global[ isIP ? 'bgip' : 'bgtargets' ] = user;

	return $.when(
		soft( ronda.api.get( contribs ) ),
		isRange ? null : soft( ronda.api.get( { action: 'query', list: 'logevents', letype: 'block', letitle: userPage,
			lelimit: 50, leprop: 'type|timestamp|user|details|comment' } ) ),
		isRange ? null : soft( ronda.api.get( { action: 'query', list: 'logevents', letype: 'create', leuser: user,
			lelimit: 500, leprop: 'title' } ) ),
		isRange || !ronda.can( 'deletedhistory' ) ? null : soft( ronda.api.get( { action: 'query', list: 'alldeletedrevisions',
			adruser: user, adrlimit: 500, adrprop: 'ids' } ) ),
		isIP ? null : soft( ronda.api.get( { action: 'query', list: 'logevents', letype: 'rights', letitle: userPage,
			lelimit: 50, leprop: 'timestamp|details' } ) ),
		soft( ronda.api.get( global ) ),
		isRange ? null : soft( ronda.api.get( { action: 'query', list: 'abuselog', afluser: user, afllimit: 50,
			aflend: new Date( Date.now() - abuseDays * 864e5 ).toISOString(),
			aflprop: 'ids|filter|title|action|result|timestamp|hidden' } ) ),
		isIP ? null : soft( ronda.api.get( { action: 'query', meta: 'globaluserinfo', guiuser: user, guiprop: 'merged' } ) ),
		isRange ? null : soft( ronda.api.get( { action: 'query', prop: 'info|categoryinfo', titles: $.map( sockTitles( user ), function ( t ) {
			return t;
		} ).join( '|' ) } ) ),
		isRange ? null : soft( ronda.api.get( { action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main',
			titles: mw.config.get( 'wgFormattedNamespaces' )[ 4 ] + ':' + CU_REQUESTS } ) )
	).then( function ( uc, blk, created, deleted, rights, gb, afl, gui, socks, cuMain ) {
		var cuRev = cuMain && cuMain.query && ( ( cuMain.query.pages || [] )[ 0 ] || {} ).revisions;

		var titles = ( created && created.query.logevents || [] ).map( function ( e ) {
				return e.title;
			} ).filter( function ( t, i, a ) {
				return t && a.indexOf( t ) === i;
			} ),
			adr = deleted && deleted.query.alldeletedrevisions || [],
			out = {
				contribs: uc ? uc.query.usercontribs || [] : null,
				blocks: blk ? blockHistory( blk.query.logevents ) : null,
				created: created ? { total: titles.length, missing: 0, existing: [] } : null,
				deleted: deleted ? adr.reduce( function ( n, p ) {
					return n + ( p.revisions || [] ).length;
				}, 0 ) : null,
				deletedMore: !!( deleted && deleted[ 'continue' ] ),
				rights: rights ? rights.query.logevents || [] : null,
				globalBlock: gb && gb.query && ( gb.query.globalblocks || [] )[ 0 ] || null,
				abuse: afl && afl.query ? $.extend( abuseSummary( afl.query.abuselog, Date.now(), abuseDays ), {
					days: abuseDays,
					more: !!afl[ 'continue' ]
				} ) : null,
				otherBlocks: gui && gui.query && gui.query.globaluserinfo ?
					otherWikiBlocks( gui.query.globaluserinfo.merged, mw.config.get( 'wgDBname' ) ) : null,
				hidden: uc ? hiddenEdits( uc.query.usercontribs ) : null,
				socks: socks && socks.query ? sockInfo( user, socks.query.pages,
					cuRev && cuRev[ 0 ] ? ( cuRev[ 0 ].slots ? cuRev[ 0 ].slots.main.content : cuRev[ 0 ].content ) : null ) : null
			};

		if ( !titles.length ) {
			return out;
		}

		return ronda.sequence( [ 0, 50, 100, 150 ].filter( function ( i ) {
			return i < titles.length;
		} ), function ( i ) {
			return ronda.api.get( { action: 'query', prop: 'info', titles: titles.slice( i, i + 50 ).join( '|' ) } ).then( function ( d ) {
				( d.query.pages || [] ).forEach( function ( p ) {
					if ( p.missing ) {
						out.created.missing++;
					} else if ( !p.invalid ) {
						out.created.existing.push( p.title );
					}
				} );
			} );
		} ).then( function () {
			return out;
		} );
	} );
}

function loadTalk( user ) {
	return ronda.loadTalk( user );
}

function formatDate( ts ) {
	return ronda.util.formatDate( ts );
}

function link( title, text, params ) {
	return $( '<a></a>' ).attr( 'href', mw.util.getUrl( title, params ) ).text( text );
}

function expiryText( expiry ) {
	return /^infinit/.test( expiry || '' ) ? ronda.msg( 'patrulha-sem-prazo' ) : ronda.msg( 'patrulha-ate', new Date( expiry ).toLocaleString( 'pt-BR' ) );
}

function plain( text ) {
	return ronda.util.plainLinks( text );
}

function action( mod, ctx, text ) {
	return $( '<a href="#" role="button"></a>' )
		.addClass( 'ronda-up-action' + ( mod.admin ? ' ronda-up-admin' : '' ) )
		.text( text )
		.attr( 'title', mod.title || '' )
		.on( 'click', function ( e ) {
			e.preventDefault();
			mod.open( ctx );
		} );
}

function sep() {
	return ronda.util.sep();
}

function ipInfo( revid, $out ) {
	$out.text( ronda.msg( 'patrulha-consultando' ) );
	$.ajax( {
		url: mw.util.wikiScript( 'rest' ) + '/ipinfo/v0/revision/' + revid + '?dataContext=infobox&language=' + mw.config.get( 'wgUserLanguage' ),
		method: 'POST',
		contentType: 'application/json',
		data: JSON.stringify( { token: mw.user.tokens.get( 'csrfToken' ) } )
	} ).then( function ( res ) {
		var parts = [];

		( res && res.info || [] ).forEach( function ( entry ) {
			$.each( entry.data || {}, function ( source, d ) {
				var loc = ( d.location || [] ).map( function ( l ) {
						return l.label;
					} ),
					proxies = $.map( d.proxyType || {}, function ( on, k ) {
						return on ? k : null;
					} );

				if ( loc.length ) {
					parts.push( ronda.msg( 'patrulha-local', loc.join( ', ' ) ) );
				}
				if ( d.country && d.country.length ) {
					parts.push( ronda.msg( 'patrulha-pais', d.country.map( function ( c ) {
						return c.label || c;
					} ).join( ', ' ) ) );
				}
				if ( d.isp ) {
					parts.push( ronda.msg( 'patrulha-provedor', d.isp ) );
				}
				if ( d.organization ) {
					parts.push( ronda.msg( 'patrulha-organizacao', d.organization ) );
				}
				if ( d.asn ) {
					parts.push( ronda.msg( 'patrulha-asn', d.asn ) );
				}
				if ( d.connectionType ) {
					parts.push( ronda.msg( 'patrulha-conexao', d.connectionType ) );
				}
				if ( d.userType ) {
					parts.push( ronda.msg( 'patrulha-tipo', d.userType ) );
				}
				if ( proxies.length ) {
					parts.push( ronda.msg( 'patrulha-proxy', proxies.join( ', ' ) ) );
				}
			} );
		} );
		$out.text( parts.length ? parts.join( ' · ' ) : ronda.msg( 'patrulha-sem-informacoes-para-este-ip' ) );
	}, function ( xhr ) {
		var r = xhr && xhr.responseJSON,
			msg = r && r.messageTranslations && ( r.messageTranslations.pt || r.messageTranslations.en );

		$out.text( ronda.msg( 'patrulha-nao-foi-possivel-consultar', msg || ( r && r.message ) || ( xhr && xhr.status ) || 'erro' ) );
	} );
}

var panelLayout = ronda.ui.panelLayout,
	addTo = ronda.ui.addTo;

function render( $panel, ctx, user, isIP, info, talk, extra, pending ) {
	var days = ( ronda.config.warnings && ronda.config.warnings.window ) || 30,
		warns = talk ? recentWarnings( talk, Date.now(), days ) : [],
		avisar = ronda.getModule( 'avisar' ),
		bloquear = ronda.getModule( 'bloqueio' ),
		L = panelLayout(),
		when, editcount, dates, $status, $facts, $warn, $actions, $view;

	$panel.empty();

	if ( info && info.missing ) {
		$panel.append( ronda.ui.message( 'error', $( '<span></span>' ).append(
			document.createTextNode( ronda.msg( 'patrulha-o-usuario' ) ), $( '<b></b>' ).text( user ), document.createTextNode( ronda.msg( 'patrulha-nao-existe' ) )
		) ) );
		return;
	}

	L.$status = $status = L.row( ronda.msg( 'patrulha-up-situacao' ) );
	$facts = L.row( ronda.msg( 'patrulha-up-conta' ) );
	L.$blocks = L.row( ronda.msg( 'patrulha-up-bloqueios' ) );
	L.$otherWikis = L.row( ronda.msg( 'patrulha-up-outras-wikis' ) );
	L.$socks = L.row( ronda.msg( 'patrulha-up-verificacao' ) );
	L.$contribs = L.row( ronda.msg( 'patrulha-up-contribuicoes' ) );
	L.$act = L.row( ronda.msg( 'patrulha-up-atividade' ) );
	$warn = L.row( ronda.msg( 'patrulha-up-avisos', days ) );
	L.$abuse = L.row( ronda.msg( 'patrulha-up-filtro', 30 ) );
	L.$range = L.row( ronda.msg( 'patrulha-up-faixa' ) );
	L.$actions = $actions = L.group( ronda.msg( 'patrulha-up-acoes' ) );
	L.$view = $view = L.group( ronda.msg( 'patrulha-up-ver' ) );
	L.$cu = L.group( ronda.msg( 'patrulha-up-checkuser' ) );
	L.$ip = L.group( ronda.msg( 'patrulha-up-ip' ) );

	if ( info && info.block ) {
		$status.append( $( '<span class="ui-state-error ui-corner-all ronda-badge"></span>' ).append(
			$( '<b></b>' ).text( ( info.block.partial ? ronda.msg( 'patrulha-bloqueio-parcial' ) : ronda.msg( 'patrulha-bloqueado' ) )
				+ ( info.block.range && info.block.range !== user ? ' (intervalo ' + info.block.range + ')' : '' ) ),
			document.createTextNode( ronda.msg( 'patrulha-por', expiryText( info.block.expiry ), info.block.by, info.block.reason ? ' — ' + plain( info.block.reason ) : '' ) )
		) );
	}
	if ( info && info.locked ) {
		$status.append( $status.children().length ? ' ' : '', $( '<span class="ui-state-error ui-corner-all ronda-badge"></span>' ).append(
			$( '<b></b>' ).text( ronda.msg( 'patrulha-travado-globalmente' ) )
		) );
	}

	$facts.append( $( '<b class="ronda-up-nome"></b>' ).text( user ), ' ', ronda.ui.copyButton( user, ronda.msg( 'patrulha-copiar-o-nome' ) ) );

	when = info && ( info.registration || info.firstEdit );
	editcount = !info || info.editcount === undefined ? '?' : ( info.more ? ronda.msg( 'patrulha-mais-de' ) : '' ) + info.editcount.toLocaleString( 'pt-BR' );
	if ( info ) {
		$facts.append( sep() );
		$facts.append(
			document.createTextNode( ( info.registration ? ronda.msg( 'patrulha-registro' ) : ronda.msg( 'patrulha-primeira-edicao' ) ) ),
			$( '<b></b>' ).text( when ? formatDate( when ) : 'desconhecida' ),
			sep(),
			document.createTextNode( ronda.msg( 'patrulha-edicoes' ) ),
			$( '<b></b>' ).text( editcount )
		);
		if ( !isIP ) {
			$facts.append( sep(), document.createTextNode( ronda.msg( 'patrulha-grupos' ) ) );
			if ( info.groups.length ) {
				dates = extra && extra.rights ? groupDates( extra.rights, info.groups.map( function ( g ) {
					return g.name;
				} ) ) : {};
				info.groups.forEach( function ( g, i ) {
					$facts.append( i ? sep() : '', g.page ? link( g.page + '/' + user, g.label ) : document.createTextNode( g.label ) );
					if ( g.local && dates[ g.name ] ) {
						$facts.append( ' (', link( 'Special:Log/rights', 'desde ' + formatDate( dates[ g.name ] ), {
							page: mw.config.get( 'wgFormattedNamespaces' )[ 2 ] + ':' + user
						} ), ')' );
					}
				} );
			} else {
				$facts.append( $( '<i></i>' ).text( 'nenhum' ) );
			}
		}
	}

	if ( warns.length ) {
		warns.forEach( function ( w, i ) {
			$warn.append( i ? sep() : '', $( '<span></span>' )
				.addClass( w.level >= 3 ? 'ronda-up-hot' : '' )
				.attr( 'title', formatDate( w.time ) )
				.text( w.item.label + ' (' + w.level + ')' ) );
		} );
	} else if ( talk ) {
		$warn.append( $( '<i></i>' ).text( talk.exists ? ronda.msg( 'patrulha-nenhum-aviso-em-serie' ) : ronda.msg( 'patrulha-a-discussao-nao-existe' ) ) );
	}

	if ( avisar && avisar.isAvailable( ctx ) ) {
		$actions.append( $( '<div></div>' ).append( action( avisar, ctx, ronda.msg( 'patrulha-enviar-aviso-acao' ) ).addClass( 'ronda-up-main' ) ) );
	}
	if ( bloquear && bloquear.isAvailable( ctx ) ) {
		$actions.append( $( '<div></div>' ).append( action( bloquear, ctx, info && info.block ? ronda.msg( 'patrulha-alterar-bloqueio' ) : 'bloquear' ).addClass( 'ronda-up-main' ) ) );
	}
	if ( !isIP && ronda.rights ) {
		ronda.rights.changeable().then( function ( cg ) {
			if ( cg.all.length ) {
				$actions.append( $( '<div></div>' ).append( $( '<a href="#" role="button" class="ronda-up-action ronda-up-admin"></a>' )
					.text( ronda.msg( 'patrulha-up-estatutos' ) ).attr( 'title', ronda.msg( 'patrulha-up-estatutos-dica' ) )
					.on( 'click', function ( e ) {
						e.preventDefault();
						ronda.rights.open( ctx );
					} ) ) );
			}
		} );
	}

	addTo( $view, link( 'Special:Contributions/' + user, ronda.msg( 'patrulha-contribuicoes' ) ) );
	addTo( $view, link( 'Special:Log', 'registros', { user: user } ) );
	addTo( $view, link( 'Special:Log/block', 'bloqueios', { page: mw.config.get( 'wgFormattedNamespaces' )[ 2 ] + ':' + user } ) );
	if ( !isIP ) {
		addTo( $view, link( 'Special:CentralAuth/' + user, ronda.msg( 'patrulha-conta-global' ) ) );
	}
	addTo( $view, external( 'https://xtools.wmcloud.org/ec/' + mw.config.get( 'wgServerName' ) + '/' + encodeURIComponent( user ),
		ronda.msg( 'patrulha-contador-edicoes' ), ronda.msg( 'patrulha-contador-edicoes-dica' ) ) );
	addTo( $view, external( 'https://xtools.wmcloud.org/pages/' + mw.config.get( 'wgServerName' ) + '/' + encodeURIComponent( user ),
		ronda.msg( 'patrulha-paginas-criadas-xtools' ), ronda.msg( 'patrulha-paginas-criadas-xtools-dica' ) ) );
	if ( !isIP && mw.config.get( 'wgDBname' ) === 'ptwiki' ) {
		addTo( $view, external( 'https://alberobot.toolforge.org/voto.php?' + $.param( { user: user } ),
			ronda.msg( 'patrulha-direito-voto' ), ronda.msg( 'patrulha-direito-voto-dica' ) ) );
	}

	renderExtra( ctx, user, isIP, extra || {}, L );

	$panel.append( L.build() );
	if ( pending ) {
		$panel.append( $( '<div class="ronda-up-pendente"></div>' ).append( $( '<i></i>' ).text( ronda.msg( 'patrulha-carregando' ) ) ) );
	}
}

function nsName( ns ) {
	return ns === 0 ? 'principal' : ( mw.config.get( 'wgFormattedNamespaces' )[ ns ] || String( ns ) );
}

function external( url, text, title ) {
	return $( '<a target="_blank" rel="noopener"></a>' ).attr( { href: url, title: title || '' } ).text( text );
}

function renderExtra( ctx, user, isIP, extra, L ) {
	var userPage = mw.config.get( 'wgFormattedNamespaces' )[ 2 ] + ':' + user,
		act = extra.contribs ? activity( extra.contribs, Date.now() ) : null,
		range = isIP ? ipRange( user ) : null,
		lote = ronda.getModule( 'lote' ),
		gb = extra.globalBlock,
		enc = encodeURIComponent( user ),
		$status = L.$status,
		$ipOut, $ip;

	function massAction( text, title, onClick ) {
		L.$actions.append( $( '<div></div>' ).append( $( '<a href="#" role="button" class="ronda-up-action ronda-up-admin"></a>' )
			.text( text )
			.attr( 'title', title || '' )
			.on( 'click', function ( e ) {
				e.preventDefault();
				onClick();
			} ) ) );
	}

	if ( gb ) {
		$status.append( $status.children().length ? ' ' : '', $( '<span class="ui-state-error ui-corner-all ronda-badge"></span>' ).append(
			$( '<b></b>' ).text( ronda.msg( 'patrulha-bloqueio-global', gb.range || gb.target ? ' (' + ( gb.range || gb.target ) + ')' : '' ) ),
			document.createTextNode( ronda.msg( 'patrulha-por', expiryText( gb.expiry ), gb.by, gb.reason ? ' — ' + plain( gb.reason ) : '' ) )
		) );
	}

	if ( extra.otherBlocks && extra.otherBlocks.length ) {
		( function ( list ) {
			var shown = 5,
				$rest = $( '<span></span>' ).hide();

			function item( b ) {
				return $( '<span></span>' ).append(
					external( b.url ? b.url + '/wiki/Special:Log/block?' + $.param( { page: 'User:' + user } ) : '#', b.host,
						b.reason ? plain( b.reason ) : '' ),
					document.createTextNode( ' (' + ( /^infinit/.test( b.expiry || '' ) ? ronda.msg( 'patrulha-duracao-indefinido' )
						: ronda.msg( 'patrulha-ate', formatDate( b.expiry ) ) ) + ')' )
				);
			}

			L.$otherWikis.append( $( '<span class="ronda-up-hot"></span>' ).text( ronda.msg( 'patrulha-bloqueado-em-n-wikis', list.length ) ), ' ' );
			list.forEach( function ( b, i ) {
				( i < shown ? L.$otherWikis : $rest ).append( i ? ', ' : '', item( b ) );
			} );
			if ( list.length > shown ) {
				L.$otherWikis.append( $rest, ' ', $( '<a href="#" role="button"></a>' )
					.text( ronda.msg( 'patrulha-e-mais-n', list.length - shown ) )
					.on( 'click', function ( e ) {
						e.preventDefault();
						$rest.show();
						$( this ).remove();
					} ) );
			}
		}( extra.otherBlocks ) );
	}

	if ( extra.blocks ) {
		L.$blocks.append( link( 'Special:Log/block', String( extra.blocks.count ), { page: userPage } ) );
		if ( extra.blocks.last ) {
			L.$blocks.append( sep(), $( '<span></span>' )
				.addClass( extra.blocks.count >= 2 ? 'ronda-up-hot' : '' )
				.text( ronda.msg( 'patrulha-ultimo-bloqueio', formatDate( extra.blocks.last.timestamp ), extra.blocks.last.by,
					extra.blocks.last.duration ? ', ' + durationText( extra.blocks.last.duration, extra.blocks.last.expiry ) : '',
					extra.blocks.last.reason ? ' — ' + plain( extra.blocks.last.reason ) : '' ) ) );
		}
	}

	if ( extra.socks ) {
		( function ( s, t ) {
			if ( s[ 'case' ] ) {
				addTo( L.$socks, link( s[ 'case' ].title, s[ 'case' ].open === null ? ronda.msg( 'patrulha-caso' )
					: !s[ 'case' ].open ? ronda.msg( 'patrulha-caso-encerrado' )
						: s[ 'case' ].since ? ronda.msg( 'patrulha-caso-aberto-desde', s[ 'case' ].since ) : ronda.msg( 'patrulha-caso-aberto' ) )
					.addClass( s[ 'case' ].open ? 'ronda-up-hot' : '' )
					.attr( 'title', s[ 'case' ].title ) );
			}
			if ( s.confirmed ) {
				addTo( L.$socks, [ document.createTextNode( ronda.msg( 'patrulha-fantoches' ) ),
					link( t.confirmed, String( s.confirmed ) ).addClass( 'ronda-up-hot' ) ] );
			}
			if ( s.suspected ) {
				addTo( L.$socks, [ document.createTextNode( ronda.msg( 'patrulha-fantoches-suspeitos' ) ),
					link( t.suspected, String( s.suspected ) ) ] );
			}
		}( extra.socks, sockTitles( user ) ) );
	}

	if ( act && act.sample ) {
		addTo( L.$contribs, [ document.createTextNode( ronda.msg( 'patrulha-revertidas' ) ), $( '<b></b>' )
			.addClass( act.reverted / act.sample >= 0.3 ? 'ronda-up-hot' : '' )
			.text( act.reverted + ' de ' + act.sample ) ] );
	}

	if ( extra.created && extra.created.total ) {
		addTo( L.$contribs, [ document.createTextNode( ronda.msg( 'patrulha-paginas-criadas' ) ),
			link( 'Special:Log/create', String( extra.created.total ) + ( extra.created.total >= 500 ? '+' : '' ), { user: user } ),
			document.createTextNode( extra.created.missing ? ' (' + extra.created.missing
				+ ( extra.created.missing === 1 ? ronda.msg( 'patrulha-nao-existe-mais' ) : ronda.msg( 'patrulha-nao-existem-mais' ) )
				+ ( extra.created.total > 200 ? ronda.msg( 'patrulha-entre-as-200-mais-recentes' ) : '' ) + ')' : '' ) ] );
	}

	if ( extra.deleted !== null && extra.deleted !== undefined ) {
		addTo( L.$contribs, [ document.createTextNode( ronda.msg( 'patrulha-eliminadas' ) ),
			link( 'Special:DeletedContributions/' + user, extra.deleted + ( extra.deletedMore ? '+' : '' ) ) ] );
	}

	if ( extra.hidden && extra.hidden.count ) {
		addTo( L.$contribs, [ document.createTextNode( ronda.msg( 'patrulha-ocultadas' ) ), $( '<b class="ronda-up-hot"></b>' )
			.text( extra.hidden.count + ( extra.hidden.suppressed ? ronda.msg( 'patrulha-ocultadas-suprimidas', extra.hidden.suppressed ) : '' ) )
			.attr( 'title', ronda.msg( 'patrulha-ocultadas-dica' ) ) ] );
	}

	if ( extra.abuse ) {
		renderAbuse( L.$abuse, user, extra.abuse );
	}

	if ( act && act.last ) {
		addTo( L.$act, [ document.createTextNode( ronda.msg( 'patrulha-ultima-edicao' ) ), $( '<b></b>' ).text( new Date( act.last ).toLocaleString( 'pt-BR' ) ) ] );
		addTo( L.$act, document.createTextNode( '24 h: ' + act.day + ( act.full && act.day === 500 ? '+' : '' ) ) );
		addTo( L.$act, document.createTextNode( ronda.msg( 'patrulha-7-dias', act.week, act.full && act.week === 500 ? '+' : '' ) ) );
		addTo( L.$act, document.createTextNode( ronda.msg( 'patrulha-dominios', act.namespaces.slice( 0, 3 ).map( function ( n ) {
			return nsName( n[ 0 ] ) + ' (' + n[ 1 ] + ')';
		} ).join( ', ' ) ) ) );
	}

	if ( act && act.top.length && ronda.can( 'edit' ) && user !== ronda.me ) {
		massAction( ronda.msg( 'patrulha-reverter-todas-no-topo', act.top.length ), '', function () {
			ronda.quick.revertMany( $.extend( {}, ctx, { targetUser: user } ), act.top.map( function ( t ) {
				return { title: t, revid: null };
			} ) );
		} );
	}
	if ( lote && extra.created && extra.created.existing.length && ronda.can( 'delete' ) ) {
		massAction( ronda.msg( 'patrulha-eliminar-as-criadas-n', extra.created.existing.length ),
			ronda.msg( 'patrulha-abre-o-lote-com-as-paginas', user ), function () {
				lote.open( $.extend( {}, ctx, { targetUser: user } ), { source: 'created', action: 'delete' } );
			} );
	}

	if ( ronda.can( 'checkuser' ) ) {
		addTo( L.$cu, link( 'Special:CheckUser/' + user, 'verificar' ) );
		addTo( L.$cu, link( 'Special:Investigate', 'investigar' ) );
	}
	if ( ronda.can( 'checkuser' ) ) {
		renderBasket( L.$cu, user );
	}
	if ( ronda.can( 'checkuser-log' ) ) {
		addTo( L.$cu, link( 'Special:CheckUserLog/' + user, ronda.msg( 'patrulha-registro-de-verificacoes' ) ) );
	}

	if ( !isIP ) {
		return;
	}

	if ( range ) {
		L.$range.append( $( '<b></b>' ).text( range ), ' ', ronda.ui.copyButton( range, ronda.msg( 'patrulha-copiar-a-faixa' ) ), document.createTextNode( ' — ' ),
			link( 'Special:Contributions/' + range, ronda.msg( 'patrulha-contribuicoes' ) ), sep(),
			link( 'Special:BlockList', 'bloqueios', { wpTarget: range } ), sep(),
			external( 'https://meta.wikimedia.org/wiki/Special:GlobalBlockList?' + $.param( { target: range } ), 'bloqueios globais' ) );
	}

	$ip = L.$ip.append(
		external( 'https://whois-referral.toolforge.org/gateway.py?lookup=true&ip=' + enc, 'WHOIS' ), sep(),
		external( 'https://bullseye.toolforge.org/ip/' + enc, 'localização', 'Bullseye' ), sep(),
		external( 'https://ipcheck.toolforge.org/index.php?ip=' + enc, 'proxy', 'IPCheck' ), sep(),
		external( 'https://spur.us/context/' + enc, 'Spur' ), sep(),
		external( 'https://guc.toolforge.org/?by=date&user=' + enc, 'contribuições globais', 'GUC' ) );

	if ( ronda.can( 'ipinfo' ) && extra.contribs && extra.contribs[ 0 ] ) {
		$ipOut = $( '<span></span>' );
		$ip.append( sep(), $( '<a href="#" role="button" class="ronda-up-action"></a>' )
			.text( ronda.msg( 'patrulha-informacoes-do-ip' ) )
			.attr( 'title', ronda.msg( 'patrulha-consulta-a-ferramenta-de-informacoes-de' ) )
			.on( 'click', function ( e ) {
				e.preventDefault();
				$( this ).replaceWith( $ipOut );
				ipInfo( extra.contribs[ 0 ].revid, $ipOut );
			} ) );
	}
}

var BASKET_KEY = 'ronda-investigacao:' + ( ronda.me || '' ),
	BASKET_TTL_S = 7 * 86400,
	BASKET_MAX = 10;

mw.storage.remove( 'ronda-investigacao' );

function basket() {
	var v;

	try {
		v = JSON.parse( mw.storage.get( BASKET_KEY ) || '[]' );
	} catch ( e ) {
		v = [];
	}
	return Array.isArray( v ) ? v : [];
}

function basketToggle( list, user ) {
	return list.indexOf( user ) !== -1 ? list.filter( function ( u ) {
		return u !== user;
	} ) : list.concat( [ user ] ).slice( -BASKET_MAX );
}

function investigateUrl( list ) {
	return mw.util.getUrl( 'Special:Investigate', { targets: list.join( '\n' ) } );
}

function renderBasket( $row, user ) {
	var $box = $( '<span class="ronda-investigacao"></span>' );

	function draw() {
		var list = basket(),
			has = list.indexOf( user ) !== -1;

		$box.empty().append( $( '<a href="#" role="button" class="ronda-up-action"></a>' )
			.text( ronda.msg( has ? 'patrulha-cu-retirar' : 'patrulha-cu-adicionar' ) )
			.attr( 'title', ronda.msg( 'patrulha-cu-adicionar-dica', BASKET_MAX ) )
			.on( 'click', function ( e ) {
				e.preventDefault();
				mw.storage.set( BASKET_KEY, JSON.stringify( basketToggle( basket(), user ) ), BASKET_TTL_S );
				draw();
			} ) );
		if ( !list.length ) {
			return;
		}
		$box.append( sep(), $( '<span class="ronda-feed-muted"></span>' ).text( ronda.msg( 'patrulha-cu-contas', list.length ) ).attr( 'title', list.join( ', ' ) ) );
		if ( ronda.can( 'checkuser' ) ) {
			$box.append( ' ', $( '<a></a>' ).attr( 'href', investigateUrl( list ) ).text( ronda.msg( 'patrulha-cu-abrir' ) ).on( 'click', function () {
				mw.storage.remove( BASKET_KEY );
			} ) );
		}
		$box.append( ' · ', $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'patrulha-cu-limpar' ) ).on( 'click', function ( e ) {
			e.preventDefault();
			mw.storage.remove( BASKET_KEY );
			draw();
		} ) );
	}

	draw();
	addTo( $row, $box );
}

ronda.investigation = { all: basket, toggle: basketToggle, url: investigateUrl, KEY: BASKET_KEY, MAX: BASKET_MAX };

function renderAbuse( $line, user, abuse ) {
	var $list;

	$line.append( link( 'Special:AbuseLog', String( abuse.count ) + ( abuse.more ? '+' : '' ), { wpSearchUser: user } ) );
	if ( !abuse.count ) {
		return;
	}
	$line.append( document.createTextNode( ' (' ), $( '<span></span>' )
		.addClass( abuse.disallowed ? 'ronda-up-hot' : '' )
		.text( [ abuse.disallowed ? ronda.msg( 'patrulha-filtro-impedidas', abuse.disallowed ) : '',
			abuse.warned ? ronda.msg( 'patrulha-filtro-avisos', abuse.warned ) : '' ].filter( Boolean ).join( ', ' ) ||
			ronda.msg( 'patrulha-filtro-so-registro' ) ), document.createTextNode( ')' ) );

	$list = $( '<ul class="ronda-up-list"></ul>' ).hide();
	abuse.entries.slice( 0, 10 ).forEach( function ( e ) {
		$list.append( $( '<li></li>' ).append(
			link( 'Special:AbuseLog/' + e.id, new Date( e.timestamp ).toLocaleString( 'pt-BR' ) ),
			document.createTextNode( ' — ' ),
			e.filter_id ? link( 'Special:AbuseFilter/' + e.filter_id, e.filter || ( '#' + e.filter_id ) ) :
				document.createTextNode( e.filter || '?' ),
			document.createTextNode( ronda.msg( 'patrulha-filtro-em', e.title || '?',
				resultText( e.result ) ) )
		) );
	} );
	$line.append( sep(), $( '<a href="#" role="button" class="ronda-up-action"></a>' )
		.text( ronda.msg( 'patrulha-filtro-ver' ) )
		.on( 'click', function ( ev ) {
			ev.preventDefault();
			$list.toggle();
		} ), $list );
}

function resultText( result ) {
	var names = {
		disallow: 'impedida',
		warn: 'aviso',
		tag: 'etiqueta',
		throttle: 'limite',
		block: 'bloqueio',
		blockautopromote: 'sem autopromoção',
		degroup: 'remoção de grupos'
	};

	return String( result || '' ).split( ',' ).map( function ( r ) {
		r = r.trim();
		return names[ r ] || r;
	} ).filter( Boolean ).join( ', ' ) || ronda.msg( 'patrulha-filtro-so-registro' );
}

ronda.abuseResultText = resultText;

function isAvailable( ctx ) {
	return ronda.isUserContext( ctx );
}

function loadBasic( user ) {
	return ronda.memo( 'usuario-basico:' + user, function () {
		return loadUser( user, mw.util.isIPAddress( user, true ) );
	} );
}

function loadAll( user ) {
	var isIP = mw.util.isIPAddress( user, true );

	return ronda.memo( 'usuario:' + user, function () {
		return $.when( loadBasic( user ), loadTalk( user ), loadExtra( user, isIP ) ).then( function ( info, talk, extra ) {
			return { info: info, talk: talk, extra: extra };
		} );
	} );
}

function fillProgressive( $el, ctx ) {
	var user = ctx.targetUser,
		isIP = mw.util.isIPAddress( user, true ),
		d = { info: null, talk: null, extra: null },
		done = false;

	function draw() {
		render( $el, ctx, user, isIP, d.info, d.talk, d.extra, !done );
	}

	draw();
	loadBasic( user ).then( function ( info ) {
		if ( !done ) {
			d.info = info;
			draw();
		}
	} );
	return loadAll( user ).then( function ( all ) {
		d = all;
		done = true;
		draw();
	}, function () {
		done = true;
		if ( d.info ) {
			draw();
		} else {
			$el.text( ronda.msg( 'patrulha-nao-foi-possivel-obter-as-informacoes', user ) );
		}
	} );
}

function toggle( ctx ) {
	ronda.ui.togglePanel( 'usuario', function ( $panel ) {
		fillProgressive( $panel, ctx );
	}, ctx.targetUser );
}

ronda.userPanel = {
	isAvailable: isAvailable,
	load: function ( ctx ) {
		return loadAll( ctx.targetUser );
	},
	preload: function ( ctx ) {
		return loadBasic( ctx.targetUser );
	},
	fill: fillProgressive,
	toggle: toggle
};

}( window.ronda ) );

( function ( ronda ) {
'use strict';

if ( ronda.duplicate ) {
	return;
}

var MAX = 10,
	ESR_BACK = 30,
	LISTS = [
		{ id: 'PV', label: ronda.msg( 'patrulha-paginas-vigiadas' ), title: ronda.msg( 'patrulha-paginas-vigiadas-alteradas-recentemente' ), params: function () {
			return { list: 'watchlist', wlprop: 'user|comment|title|sizes|ids', wlshow: '!bot', wltype: 'edit',
				wlexcludeuser: ronda.me, wllimit: MAX };
		}, key: 'watchlist', link: 'diff', empty: ronda.msg( 'patrulha-nenhuma-alteracao-recente' ) },
		{ id: 'MR', label: ronda.msg( 'patrulha-mudancas-recentes' ), title: ronda.msg( 'patrulha-mudancas-recentes-nao-autopatrulhadas-no-dominio' ), params: function () {
			return { list: 'recentchanges', rctype: 'edit', rcnamespace: 0, rcshow: '!autopatrolled',
				rcprop: 'user|comment|title|sizes|ids', rclimit: MAX };
		}, key: 'recentchanges', link: 'diff', empty: ronda.msg( 'patrulha-nenhuma-alteracao-recente' ) },
		{ id: 'PN', label: ronda.msg( 'patrulha-paginas-novas' ), title: ronda.msg( 'patrulha-paginas-novas-ainda-nao-patrulhadas' ), right: 'patrol', params: function () {
			return { list: 'recentchanges', rctype: 'new', rcnamespace: 0, rcshow: '!patrolled|!redirect',
				rcprop: 'user|comment|title|sizes|ids', rclimit: MAX };
		}, key: 'recentchanges', link: 'rcid',
		empty: ronda.msg( 'patrulha-nenhuma-pagina-nova-nao-patrulhada-que' ) },
		{ id: 'SCORES', label: ronda.msg( 'patrulha-edicoes-a-revisar' ), title: ronda.msg( 'patrulha-edicoes-nao-patrulhadas-com-grande-chance' ),
			right: 'patrol', params: function () {
				return { list: 'recentchanges', rctype: 'edit', rcnamespace: 0, rcshow: '!patrolled|oresreview',
					rcprop: 'user|comment|title|sizes|ids|oresscores', rclimit: 50 };
			}, key: 'recentchanges', link: 'revid', scores: true, empty: ronda.msg( 'patrulha-nenhuma-edicao-para-patrulhar-ou-desfazer' ) },
		{ id: 'REM', label: ronda.msg( 'patrulha-fila-remocoes' ), title: ronda.msg( 'patrulha-fila-remocoes-dica', removalBytes() ), params: function () {
			return { list: 'recentchanges', rctype: 'edit', rcnamespace: 0, rcshow: ronda.can( 'patrol' ) ? '!bot|!autopatrolled' : '!bot',
				rcprop: 'user|comment|title|sizes|ids|tags', rclimit: 500 };
		}, pick: function ( list ) {
			return bigRemovals( list, removalBytes() );
		}, note: function ( item ) {
			return item.oldlen ? ronda.msg( 'patrulha-fila-remocoes-nota', Math.round( ( item.oldlen - item.newlen ) * 100 / item.oldlen ) ) : null;
		}, key: 'recentchanges', link: 'revid', empty: ronda.msg( 'patrulha-fila-remocoes-vazia', removalBytes() ) },
		{ id: 'FA', label: ronda.msg( 'patrulha-fila-abusos' ), title: ronda.msg( 'patrulha-fila-abusos-dica' ), right: 'abusefilter-log', params: function () {
			var ids = abuseFilters();

			return $.extend( { list: 'abuselog', afllimit: 200, aflprop: 'ids|filter|user|title|action|result|timestamp|revid' },
				ids.length ? { aflfilter: ids.join( '|' ) } : {} );
		}, pick: savedAbuseHits, note: function ( item ) {
			var $note = $( '<span class="ronda-feed-muted"></span>' );

			item.filters.forEach( function ( f, i ) {
				$note.append( i ? '; ' : '', $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:AbuseLog/' + f.log ) )
					.text( ronda.abuse.label( f.id, f.name ) ).attr( 'title', ronda.msg( 'patrulha-fila-abusos-filtro', f.id ) ) );
			} );
			return $note;
		}, key: 'abuselog', link: 'revid', sizes: false, empty: ronda.msg( 'patrulha-fila-abusos-vazia' ) },
		{ id: 'FAL', label: ronda.msg( 'patrulha-fila-alertas' ), title: ronda.msg( 'patrulha-fila-alertas-dica' ), right: 'abusefilter-log',
			show: function () {
				return ronda.abuse.alertFilters().length > 0;
			}, params: function () {
				return { list: 'abuselog', aflfilter: ronda.abuse.alertFilters().join( '|' ), afllimit: MAX,
					aflprop: 'ids|filter|user|title|action|result|timestamp|revid' };
			}, pick: function ( list ) {
				ronda.abuse.clearBadge();
				return list;
			}, note: function ( e ) {
				return $( '<span class="ronda-feed-muted"></span>' ).append(
					$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:AbuseLog/' + e.id ) ).text( ronda.abuse.label( e.filter_id, e.filter ) ),
					document.createTextNode( ' · ' + ronda.abuseResultText( e.result ) + ' · ' +
						new Date( e.timestamp ).toLocaleString( 'pt-BR', { dateStyle: 'short', timeStyle: 'short' } ) ),
					alertActions( e ) );
			}, key: 'abuselog', link: 'revid', sizes: false, empty: ronda.msg( 'patrulha-fila-alertas-vazia' ) },
		{ id: 'PNP', label: ronda.msg( 'patrulha-fila-pequenas' ), title: ronda.msg( 'patrulha-fila-pequenas-dica', smallPageBytes() ), params: function () {
			return { list: 'recentchanges', rctype: 'new', rcnamespace: 0, rcshow: ronda.can( 'patrol' ) ? '!redirect|!patrolled' : '!redirect',
				rcprop: 'user|comment|title|sizes|ids', rclimit: 500 };
		}, pick: function ( list ) {
			return loadSmallPages( list, smallPageBytes() );
		}, note: function ( item ) {
			return typeof item.curlen === 'number' && item.curlen !== item.newlen
				? ronda.msg( 'patrulha-fila-pequenas-nota', item.curlen ) : null;
		}, key: 'recentchanges', link: 'rcid', empty: ronda.msg( 'patrulha-fila-pequenas-vazia', smallPageBytes() ) },
		{ id: 'PNC', label: ronda.msg( 'patrulha-fila-contas' ), title: ronda.msg( 'patrulha-fila-contas-dica', newAccountLimits().days, newAccountLimits().edits ), params: function () {
			return { list: 'recentchanges', rctype: 'new', rcnamespace: 0, rcshow: ronda.can( 'patrol' ) ? '!redirect|!patrolled' : '!redirect',
				rcprop: 'user|comment|title|sizes|ids', rclimit: 100 };
		}, pick: function ( list ) {
			var users = [];

			list.forEach( function ( item ) {
				if ( item.user && users.indexOf( item.user ) === -1 && !mw.util.isIPAddress( item.user ) ) {
					users.push( item.user );
				}
			} );
			if ( !users.length ) {
				return newAccountPages( list, {}, newAccountLimits(), Date.now() );
			}
			return ronda.api.get( { action: 'query', list: 'users', ususers: users.slice( 0, 50 ).join( '|' ), usprop: 'registration|editcount' } )
				.then( function ( data ) {
					var info = {};

					( ( data.query && data.query.users ) || [] ).forEach( function ( u ) {
						info[ u.name ] = u;
					} );
					return newAccountPages( list, info, newAccountLimits(), Date.now() );
				} );
		}, note: function ( item ) {
			var a = item.account;

			return !a ? null : a.ip ? ronda.msg( 'patrulha-fila-contas-ip' )
				: a.days === 0 ? ronda.msg( 'patrulha-fila-contas-hoje', a.edits )
					: ronda.msg( 'patrulha-fila-contas-nota', a.days, a.edits );
		}, key: 'recentchanges', link: 'rcid', empty: ronda.msg( 'patrulha-fila-contas-vazia' ) },
		{ id: 'PSR', label: ronda.msg( 'patrulha-fila-semref' ), title: ronda.msg( 'patrulha-fila-semref-dica' ), params: function () {
			return { list: 'recentchanges', rctype: 'new', rcnamespace: 0, rcshow: ronda.can( 'patrol' ) ? '!redirect|!patrolled' : '!redirect',
				rcprop: 'user|comment|title|sizes|ids', rclimit: 50 };
		}, pick: function ( list ) {
			var titles = [];

			list.forEach( function ( item ) {
				if ( titles.indexOf( item.title ) === -1 ) {
					titles.push( item.title );
				}
			} );
			if ( !titles.length ) {
				return [];
			}
			return ronda.api.get( { action: 'query', titles: titles.slice( 0, 50 ).join( '|' ), prop: 'revisions', rvprop: 'content', rvslots: 'main' } )
				.then( function ( data ) {
					var contents = {};

					( ( data.query && data.query.pages ) || [] ).forEach( function ( p ) {
						var rev = ( p.revisions || [] )[ 0 ];

						if ( !p.missing && rev && rev.slots && rev.slots.main ) {
							contents[ p.title ] = rev.slots.main.content || '';
						}
					} );
					return withoutRefs( list, contents );
				} );
		}, key: 'recentchanges', link: 'rcid', empty: ronda.msg( 'patrulha-fila-semref-vazia' ) },
		{ id: 'ER', label: ronda.msg( 'patrulha-eliminacao-rapida' ), title: ronda.msg( 'patrulha-paginas-marcadas-para-eliminacao-rapida' ),
			category: ronda.catalog.speedyCategory, show: function () {
				return ( ronda.config.adminQueues || {} ).er !== false;
			}, params: function () {
				return { list: 'categorymembers', cmtitle: ronda.catalog.speedyCategory, cmprop: 'title|timestamp', cmsort: 'timestamp', cmdir: 'asc', cmlimit: MAX };
			}, pick: function ( list ) {
				return $.when( speedyRules( list ) ).then( speedySignals );
			}, note: function ( item ) {
				var $note = $( '<span class="ronda-feed-muted"></span>' ).text( [ item.rule, ronda.msg( 'patrulha-fila-ha', age( item.timestamp ) ) ].filter( Boolean ).join( ' · ' ) );

				( item.signals || [] ).forEach( function ( sg ) {
					$note.append( ' · ', $( sg.href ? '<a></a>' : '<span></span>' ).attr( sg.href ? { href: sg.href } : {} )
						.addClass( 'ronda-er-sinal' + ( sg.hot ? ' ronda-up-hot' : '' ) ).text( sg.text ) );
				} );
				return $note;
			}, key: 'categorymembers', link: 'page', empty: ronda.msg( 'patrulha-nenhuma-pagina-marcada-para-eliminacao-rapida' ),
			side: { title: ronda.msg( 'patrulha-fila-er-removidas' ), hint: ronda.msg( 'patrulha-fila-er-removidas-dica' ),
				load: function () {
					return ronda.api.get( { action: 'query', list: 'recentchanges', rctype: 'categorize', rctitle: ronda.catalog.speedyCategory,
						rcprop: 'ids|timestamp|comment|user|flags', rclimit: 100 } ).then( function ( d ) {
						return removedSpeedy( ( d.query || {} ).recentchanges || [] );
					} );
				}, render: renderRemoved, empty: ronda.msg( 'patrulha-fila-er-removidas-vazia' ) } },
		{ id: 'ESRV', label: ronda.msg( 'patrulha-fila-esr' ), title: ronda.msg( 'patrulha-fila-esr-dica' ), right: 'delete',
			category: ronda.esr.CATEGORY, deep: true, show: function () {
				return ( ronda.config.adminQueues || {} ).esr !== false;
			}, params: function () {
				return { prop: 'categoryinfo', titles: ronda.esr.dailyTitles( Date.now(), ESR_BACK ).join( '|' ) };
			}, pick: function ( list ) {
				return expiredEsr( list );
			}, facet: function ( item ) {
				return item.origin;
			}, note: function ( item ) {
				return ronda.esr.label( item.esr );
			}, key: 'pages', link: 'page', empty: ronda.msg( 'patrulha-fila-esr-vazia' ) },
		{ id: 'DESB', label: ronda.msg( 'patrulha-fila-desbloqueio' ), title: ronda.msg( 'patrulha-fila-desbloqueio-dica' ), right: 'block',
			category: ronda.catalog.unblockCategory, deep: true, show: function () {
				return ( ronda.config.adminQueues || {} ).unblock !== false;
			}, params: function () {
				return { list: 'categorymembers', cmtitle: ronda.catalog.unblockCategory, cmtype: 'page|subcat', cmprop: 'title|timestamp|type', cmsort: 'timestamp', cmdir: 'asc', cmlimit: 50 };
			}, pick: function ( list ) {
				return withSubcategories( list, ronda.catalog.unblockCategory );
			}, facet: function ( item ) {
				return item.origin;
			}, note: function ( item ) {
				return item.origin + ' · ' + ronda.msg( 'patrulha-fila-ha', age( item.timestamp ) );
			}, key: 'categorymembers', link: 'page', empty: ronda.msg( 'patrulha-fila-desbloqueio-vazia' ) },
		{ id: 'PROP', label: ronda.msg( 'patrulha-fila-propostas' ), title: ronda.msg( 'patrulha-fila-propostas-dica' ), right: 'edit',
			show: function () {
				return !!ronda.proposals && ronda.proposals.all().length > 0;
			}, params: function () {
				return { titles: ronda.proposals.all().slice( 0, 50 ).map( function ( e ) {
					return e.t;
				} ).join( '|' ), prop: 'info|categories', cllimit: 'max' };
			}, pick: function ( pages ) {
				return proposalItems( ronda.proposals.all().slice( 0, 50 ), pages );
			}, facet: function ( item ) {
				return item.status.label;
			}, note: function ( item ) {
				return $( '<span class="ronda-feed-muted"></span>' ).append(
					document.createTextNode( [ item.kindLabel, item.rule, ronda.util.formatDate( item.timestamp ) ].filter( Boolean ).join( ' · ' ) + ' · ' ),
					$( '<b></b>' ).addClass( 'ronda-proposta-' + item.status.id ).text( item.status.label ) );
			}, key: 'pages', link: 'page', empty: ronda.msg( 'patrulha-fila-propostas-vazia' ) }
	].concat( ( ronda.catalog.requestQueues || [] ).map( function ( q ) {
		return { id: q.id, label: q.label, title: q.title, right: q.right, show: function () {
			return ( ronda.config.adminQueues || {} )[ q.config ] !== false;
		}, params: function () {
			return { titles: q.page, prop: 'revisions', rvprop: 'content', rvslots: 'main' };
		}, pick: function ( pages ) {
			var rev = ( ( pages[ 0 ] || {} ).revisions || [] )[ 0 ],
				text = rev && rev.slots ? rev.slots.main.content : '';

			return openRequests( text || '' ).map( function ( r ) {
				return $.extend( r, { href: mw.util.getUrl( q.page ) + '#' + mw.util.escapeIdForLink( r.heading ) } );
			} );
		}, note: function ( item ) {
			return item.timestamp ? ronda.msg( 'patrulha-fila-ha', age( item.timestamp ) ) : ronda.msg( 'patrulha-pedido-sem-data' );
		}, key: 'pages', link: 'page', empty: ronda.msg( 'patrulha-fila-pedidos-vazia' ) };
	} ) ),
	runId = 0;

function expiredEsr( subcats ) {
	var more = false,
		expired = subcats.filter( function ( c ) {
		return !c.missing && !( c.categoryinfo && !c.categoryinfo.pages );
	} ).map( function ( c ) {
		return { title: c.title, esr: ronda.esr.status( c.title ) };
	} ).filter( function ( c ) {
		return c.esr && c.esr.expired;
	} ).sort( function ( a, b ) {
		return a.esr.tagged - b.esr.tagged;
	} );

	more = expired.length > 10;
	expired = expired.slice( 0, 10 );

	return $.when.apply( $, expired.map( function ( c ) {
		return ronda.api.get( { action: 'query', list: 'categorymembers', cmtitle: c.title, cmtype: 'page', cmprop: 'title|timestamp', cmlimit: 50 } )
			.then( function ( d ) {
				more = more || !!d[ 'continue' ];
				return ( ( d.query || {} ).categorymembers || [] ).map( function ( x ) {
					return $.extend( {}, x, { origin: categoryName( c.title ).replace( /^.*\//, '' ), esr: c.esr } );
				} );
			}, function ( code ) {
				console.warn( '[Ronda] fila ESR vencidas: não foi possível listar "' + c.title + '"', code );
				return $.Deferred().resolve( null ).promise();
			} );
	} ) ).then( function () {
		var lists = [].slice.call( arguments ),
			ok = lists.filter( function ( l ) {
				return l !== null;
			} );

		if ( lists.length && !ok.length ) {
			return $.Deferred().reject( 'ronda-esr-falhou' ).promise();
		}
		return incomplete( [].concat.apply( [], ok ), more || ok.length < lists.length );
	} );
}

function incomplete( list, yes ) {
	if ( yes ) {
		list.incomplete = true;
	}
	return list;
}

var MONTHS = [ 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro' ];

function firstSignature( text ) {
	var m = /(\d{1,2})h(\d{2})min de (\d{1,2}) de ([a-zç]+) de (\d{4}) \(UTC\)|(\d{1,2}):(\d{2}), (\d{1,2}) ([a-zç]+)\.? (\d{4}) \(UTC\)/i.exec( text || '' ),
		v = m ? ( m[ 1 ] ? m.slice( 1, 6 ) : m.slice( 6, 11 ) ) : null,
		month = v ? MONTHS.map( function ( n ) {
			return n.slice( 0, 3 );
		} ).indexOf( v[ 3 ].toLowerCase().slice( 0, 3 ) ) : -1;

	return month === -1 ? null : new Date( Date.UTC( Number( v[ 4 ] ), month, Number( v[ 2 ] ), Number( v[ 0 ] ), Number( v[ 1 ] ) ) ).toISOString();
}

function isAnswered( section ) {
	var nl = String( section || '' ).indexOf( '\n' ),
		body = ( nl === -1 ? '' : section.slice( nl + 1 ) ).replace( /<!--[\s\S]*?-->/g, '' );

	return /^\s*\{\{\s*[Rr]espondido2?\s*\|/.test( body );
}

function requestHeading( line ) {
	var m = /^==\s*(.+?)\s*==\s*$/.exec( line ),
		h = m ? m[ 1 ] : '',
		u = /^\{\{\s*[Uu]\s*\|\s*([^{}|]+?)\s*\}\}$/.exec( h );

	h = u ? u[ 1 ] : h.replace( /\{\{\s*[Uu]\s*\|/, '' ).replace( '}}', '' );
	return ronda.util.plainLinks( h ).replace( /'{2,}/g, '' ).trim();
}

function openRequests( text ) {
	var src = String( text || '' ),
		masked = src.replace( /<!--[\s\S]*?-->|<nowiki>[\s\S]*?<\/nowiki>|<pre[\s\S]*?<\/pre>|<syntaxhighlight[\s\S]*?<\/syntaxhighlight>/gi, function ( x ) {
			return x.replace( /[^\n]/g, ' ' );
		} ),
		re = /^={1,2}(?!=)[^\n]*=[ \t]*$/gm,
		starts = [],
		out = [],
		m, i, section, heading;

	while ( ( m = re.exec( masked ) ) ) {
		starts.push( m.index );
	}
	for ( i = 0; i < starts.length; i++ ) {
		section = src.slice( starts[ i ], i + 1 < starts.length ? starts[ i + 1 ] : src.length ).replace( /\s+$/, '' );
		if ( !/^==[^=]/.test( section ) || isAnswered( section ) ) {
			continue;
		}
		heading = requestHeading( section.split( '\n', 1 )[ 0 ] );
		if ( heading ) {
			out.push( { title: heading, heading: heading, timestamp: firstSignature( section ) } );
		}
	}
	return out.sort( function ( a, b ) {
		return ( a.timestamp ? Date.parse( a.timestamp ) : Infinity ) - ( b.timestamp ? Date.parse( b.timestamp ) : Infinity );
	} );
}

function proposalStatus( entry, page ) {
	var cats = ( page && page.categories || [] ).map( function ( c ) {
			return String( c.title || c ).replace( /^[^:]*:/, '' );
		} ),
		re = entry.k === 'er' ? /^!Páginas para eliminação rápida/ : entry.k === 'esr' ? /^!Páginas para eliminação semirrápida/
			: /^!?Páginas para eliminar|eliminação por consenso/i;

	if ( !page || page.missing ) {
		return { id: 'eliminada', label: ronda.msg( 'patrulha-proposta-eliminada' ) };
	}
	return cats.some( function ( c ) {
		return re.test( c );
	} ) ? { id: 'analise', label: ronda.msg( 'patrulha-proposta-em-analise' ) } : { id: 'mantida', label: ronda.msg( 'patrulha-proposta-mantida' ) };
}

function proposalItems( entries, pages ) {
	var byTitle = {};

	( pages || [] ).forEach( function ( p ) {
		byTitle[ p.title ] = p;
	} );
	return ( entries || [] ).map( function ( e ) {
		return { title: e.t, timestamp: e.d, rule: e.r, kind: e.k,
			kindLabel: e.k === 'er' ? 'ER' : e.k === 'esr' ? 'ESR' : ronda.msg( 'patrulha-proposta-pe' ),
			status: proposalStatus( e, byTitle[ e.t ] || { missing: true } ) };
	} );
}

function age( ts ) {
	var h = Math.max( 0, Math.round( ( Date.now() - Date.parse( ts ) ) / 36e5 ) );

	return h < 1 ? ronda.msg( 'patrulha-idade-minutos' ) : h < 48 ? ronda.msg( 'patrulha-idade-horas', h ) : ronda.msg( 'patrulha-idade-dias', Math.round( h / 24 ) );
}

function categoryName( title ) {
	return String( title ).replace( /^[^:]*:/, '' ).replace( /^!/, '' );
}

function withSubcategories( list, category ) {
	var pages = list.filter( function ( x ) {
			return x.type !== 'subcat';
		} ).map( function ( x ) {
			return $.extend( {}, x, { origin: categoryName( category ) } );
		} ),
		allSubs = list.filter( function ( x ) {
			return x.type === 'subcat';
		} ),
		subs = allSubs.slice( 0, 5 ),
		failed = allSubs.length > subs.length;

	return $.when.apply( $, subs.map( function ( c ) {
		return ronda.api.get( { action: 'query', list: 'categorymembers', cmtitle: c.title, cmtype: 'page', cmprop: 'title|timestamp',
			cmsort: 'timestamp', cmdir: 'asc', cmlimit: 50 } ).then( function ( d ) {
			return ( ( d.query || {} ).categorymembers || [] ).map( function ( x ) {
				return $.extend( {}, x, { origin: categoryName( c.title ) } );
			} );
		}, function ( code ) {
			console.warn( '[Ronda] fila "' + categoryName( category ) + '": não foi possível listar "' + c.title + '"', code );
			failed = true;
			return [];
		} );
	} ) ).then( function () {
		var more = [].slice.call( arguments ).reduce( function ( acc, l ) {
			return acc.concat( Array.isArray( l ) ? l : [] );
		}, [] );

		return incomplete( pages.concat( more ).sort( function ( a, b ) {
			return Date.parse( a.timestamp ) - Date.parse( b.timestamp );
		} ), failed );
	} );
}

function erSignalsFor( title, d, rule ) {
	var out = [],
		n = ( d.deletions || {} )[ title ] || 0,
		talk = ( d.talk || {} )[ title ];

	if ( n ) {
		out.push( { text: ronda.msg( 'patrulha-er-recriada', n ), hot: true,
			href: mw.util.getUrl( 'Special:Log/delete', { page: title } ) } );
	}
	if ( ( d.warned || {} )[ title ] ) {
		out.push( { text: ronda.msg( 'patrulha-er-avisado' ) } );
	} else if ( speedyWarnMode( rule ) === 'required' ) {
		out.push( { text: ronda.msg( 'patrulha-er-sem-aviso' ), hot: true } );
	}
	if ( typeof talk === 'string' ) {
		out.push( /impugna/i.test( talk ) ? { text: ronda.msg( 'patrulha-er-impugnacao' ), hot: true, href: mw.util.getUrl( d.talkTitles[ title ] ) }
			: { text: ronda.msg( 'patrulha-er-discussao' ), href: mw.util.getUrl( d.talkTitles[ title ] ) } );
	}
	return out;
}

function speedyWarnMode( rule ) {
	return ronda.speedy.warnMode( String( rule || '' ) );
}

function speedySignals( list ) {
	var names = mw.config.get( 'wgFormattedNamespaces' ) || {},
		d = { deletions: {}, warned: {}, talk: {}, talkTitles: {} },
		titles = list.map( function ( x ) {
			return x.title;
		} ),
		talks = [];

	if ( !list.length ) {
		return list;
	}
	titles.forEach( function ( t ) {
		var ns = ronda.quick ? ronda.quick.nsOf( t ) : 0,
			base = ns ? t.slice( t.indexOf( ':' ) + 1 ) : t,
			talk = ns % 2 === 0 && names[ ns + 1 ] ? names[ ns + 1 ] + ':' + base : null;

		if ( talk ) {
			d.talkTitles[ t ] = talk;
			talks.push( talk );
		}
	} );

	return $.when(
		ronda.api.get( { action: 'query', titles: titles.join( '|' ), prop: 'linkshere', lhnamespace: 3, lhprop: 'title', lhlimit: 'max' } ).then( function ( r ) {
			( ( r.query || {} ).pages || [] ).forEach( function ( p ) {
				if ( ( p.linkshere || [] ).length ) {
					d.warned[ p.title ] = true;
				}
			} );
		}, $.noop ),
		talks.length ? ronda.api.get( { action: 'query', titles: talks.join( '|' ), prop: 'revisions', rvprop: 'content', rvslots: 'main' } ).then( function ( r ) {
			var byTalk = {};

			( ( r.query || {} ).pages || [] ).forEach( function ( p ) {
				var rev = ( p.revisions || [] )[ 0 ];

				if ( !p.missing && rev && rev.slots ) {
					byTalk[ p.title ] = rev.slots.main.content || '';
				}
			} );
			titles.forEach( function ( t ) {
				if ( d.talkTitles[ t ] && byTalk[ d.talkTitles[ t ] ] !== undefined ) {
					d.talk[ t ] = byTalk[ d.talkTitles[ t ] ];
				}
			} );
		}, $.noop ) : null,
		$.when.apply( $, titles.map( function ( t ) {
			return ronda.api.get( { action: 'query', list: 'logevents', letype: 'delete', letitle: t, leaction: 'delete/delete', lelimit: 10, leprop: 'type' } ).then( function ( r ) {
				d.deletions[ t ] = ( ( r.query || {} ).logevents || [] ).length;
			}, $.noop );
		} ) )
	).then( function () {
		return list.map( function ( x ) {
			return $.extend( {}, x, { signals: erSignalsFor( x.title, d, x.rule ) } );
		} );
	}, function () {
		return list;
	} );
}

function categorizedPage( comment ) {
	var m = /\[\[:?([^|\]]+)/.exec( String( comment || '' ) );

	return m ? m[ 1 ].replace( /_/g, ' ' ).trim() : null;
}

function latestByPage( list ) {
	var seen = {},
		out = [];

	( list || [] ).forEach( function ( rc ) {
		var page = categorizedPage( rc.comment );

		if ( page && !seen[ page ] ) {
			seen[ page ] = true;
			out.push( { title: page, user: rc.user, timestamp: rc.timestamp, revid: rc.revid, anon: rc.anon !== undefined && rc.anon !== false,
				temp: !!rc.temp } );
		}
	} );
	return out;
}

function removerFlags( item, creator, account, limits, now ) {
	var flags = [],
		days;

	if ( creator && creator === item.user ) {
		flags.push( { id: 'criador', text: ronda.msg( 'patrulha-er-removida-criador' ), hot: true } );
	}
	if ( item.anon || item.temp || ( item.user && mw.util.isIPAddress( item.user ) ) ) {
		flags.push( { id: 'ip', text: ronda.msg( item.temp ? 'patrulha-er-removida-temporaria' : 'patrulha-er-removida-ip' ), hot: true } );
	} else if ( account ) {
		days = account.registration ? Math.floor( ( now - Date.parse( account.registration ) ) / 864e5 ) : null;
		if ( ( days !== null && days < limits.days ) || ( Number( account.editcount ) || 0 ) < limits.edits ) {
			flags.push( { id: 'nova', text: ronda.msg( 'patrulha-er-removida-conta-nova', account.editcount || 0 ), hot: true } );
		}
	}
	return flags;
}

function removedSpeedy( list ) {
	var latest = latestByPage( list ).slice( 0, 50 ),
		titles = latest.map( function ( x ) {
			return x.title;
		} ),
		removed;

	if ( !titles.length ) {
		return [];
	}
	return ronda.api.get( { action: 'query', titles: titles.join( '|' ), prop: 'info|categories',
		clcategories: ronda.catalog.speedyCategory, cllimit: 'max' } ).then( function ( data ) {
		var state = {};

		( ( data.query || {} ).pages || [] ).forEach( function ( p ) {
			state[ p.title ] = p.missing ? 'missing' : ( p.categories || [] ).length ? 'in' : 'out';
		} );
		( ( data.query || {} ).normalized || [] ).forEach( function ( n ) {
			if ( state[ n.to ] !== undefined ) {
				state[ n.from ] = state[ n.to ];
			}
		} );
		removed = latest.filter( function ( x ) {
			return state[ x.title ] === 'out';
		} ).slice( 0, 50 );
		if ( !removed.length ) {
			return [];
		}
		return removedDetails( removed );
	} );
}

function removedDetails( removed ) {
	var revids = removed.map( function ( x ) {
			return x.revid;
		} ).filter( Boolean ),
		users = [],
		edits = {},
		creators = {},
		accounts = {};

	removed.forEach( function ( x ) {
		if ( x.user && !x.anon && !x.temp && !mw.util.isIPAddress( x.user ) && users.indexOf( x.user ) === -1 ) {
			users.push( x.user );
		}
	} );
	return $.when(
		revids.length ? ronda.api.get( { action: 'query', revids: revids.join( '|' ), prop: 'revisions', rvprop: 'ids|comment|user|timestamp' } ).then( function ( r ) {
			( ( r.query || {} ).pages || [] ).forEach( function ( p ) {
				( p.revisions || [] ).forEach( function ( rev ) {
					edits[ rev.revid ] = { page: p.title, comment: rev.comment || '' };
				} );
			} );
		}, $.noop ) : null,
		users.length ? ronda.api.get( { action: 'query', list: 'users', ususers: users.slice( 0, 50 ).join( '|' ), usprop: 'registration|editcount' } ).then( function ( r ) {
			( ( r.query || {} ).users || [] ).forEach( function ( u ) {
				accounts[ u.name ] = u;
			} );
		}, $.noop ) : null,
		$.when.apply( $, removed.map( function ( x ) {
			return ronda.api.get( { action: 'query', titles: x.title, prop: 'revisions', rvprop: 'user', rvdir: 'newer', rvlimit: 1 } ).then( function ( r ) {
				var p = ( ( r.query || {} ).pages || [] )[ 0 ] || {};

				creators[ x.title ] = ( ( p.revisions || [] )[ 0 ] || {} ).user || null;
			}, $.noop );
		} ) )
	).then( function () {
		var limits = newAccountLimits(),
			now = Date.now();

		return removed.map( function ( x ) {
			var e = edits[ x.revid ] || {};

			return $.extend( {}, x, {
				summary: e.comment || '',
				via: e.page && e.page !== x.title ? e.page : null,
				creator: creators[ x.title ] || null,
				flags: removerFlags( x, creators[ x.title ], accounts[ x.user ], limits, now )
			} );
		} );
	} );
}

function renderRemoved( $out, list ) {
	$out.empty().append( list.map( function ( item ) {
		var flags = item.flags || [],
			level = flags.length >= 2 ? 'perigo' : flags.length ? 'aviso' : 'normal',
			$who = $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Contributions/' + item.user ) ).text( item.user || '?' ),
			$l1 = $( '<div></div>' ).append(
				$( '<a class="ronda-er-removida-titulo"></a>' ).attr( 'href', mw.util.getUrl( item.title ) ).text( item.title ),
				$( '<span class="ronda-feed-muted"></span>' ).append( ' · ', document.createTextNode( ronda.msg( 'patrulha-er-removida-resumo' ) + ' ' ),
					item.summary ? document.createTextNode( item.summary ) : $( '<i></i>' ).text( ronda.msg( 'patrulha-er-removida-sem-resumo' ) ) ) ),
			$l2 = $( '<div></div>' ).append( $who );

		if ( flags.length ) {
			$l2.append( ' ', $( '<span class="ronda-er-removida-sinais"></span>' ).text( '(' + flags.map( function ( f ) {
				return f.text;
			} ).join( ', ' ) + ')' ) );
		}
		$l2.append( $( '<span class="ronda-feed-muted"></span>' ).append( ' · ', document.createTextNode( ronda.msg( 'patrulha-fila-ha', age( item.timestamp ) ) ) ) );
		if ( item.revid ) {
			$l2.append( $( '<span class="ronda-feed-muted"></span>' ).text( ' · ' ),
				$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Diff/' + item.revid ) ).text( ronda.msg( 'patrulha-er-removida-diff' ) ) );
		}
		if ( item.via ) {
			$l2.append( $( '<span class="ronda-feed-muted"></span>' ).text( ' · ' + ronda.msg( 'patrulha-er-removida-via', item.via ) ) );
		}
		return $( '<div class="ronda-er-removida"></div>' ).addClass( 'ronda-er-removida-' + level ).append( $l1, $l2 );
	} ) );
}

function speedyRules( list ) {
	if ( !list.length ) {
		return list;
	}
	return ronda.api.get( { action: 'query', titles: list.map( function ( x ) {
		return x.title;
	} ).join( '|' ), prop: 'revisions', rvprop: 'content', rvslots: 'main' } ).then( function ( d ) {
		var rules = {};

		( ( d.query || {} ).pages || [] ).forEach( function ( p ) {
			var text = ( ( ( p.revisions || [] )[ 0 ] || {} ).slots || {} ).main,
				tag = text && ronda.speedy.parse( text.content || '' );

			rules[ p.title ] = tag ? tag.rules.join( ', ' ) : '';
		} );
		return list.map( function ( x ) {
			return $.extend( {}, x, { rule: rules[ x.title ] || '' } );
		} );
	}, function () {
		return list;
	} );
}

function markFresh( def, $link ) {
	var req;

	if ( !def.category ) {
		return;
	}
	req = def.deep
		? ronda.api.get( $.extend( { action: 'query' }, def.params() ) ).then( function ( d ) {
			return def.pick( ( d.query || {} )[ def.key ] || [] );
		} ).then( function ( list ) {
			return { query: { categorymembers: list.slice().reverse() } };
		} )
		: ronda.api.get( { action: 'query', list: 'categorymembers', cmtitle: def.category, cmprop: 'timestamp', cmsort: 'timestamp', cmdir: 'desc', cmlimit: 1 } );
	req.then( function ( d ) {
			var top = ( ( d.query || {} ).categorymembers || [] )[ 0 ],
				seen = ronda.seen.get( 'fila:' + def.id );

			if ( top && ( !seen || top.timestamp > seen ) && !$link.find( '.ronda-alert-badge' ).length ) {
				$link.append( $( '<span class="ronda-alert-badge ronda-alert-badge-after">!</span>' ) ).data( 'top', top.timestamp );
			}
		} );
}

function seenQueue( id, ts ) {
	var c = {};

	c[ 'fila:' + id ] = ts;
	return ronda.seen.set( c );
}

function alertActions( e ) {
	var $a = $( '<span class="ronda-feed-acoes"></span>' ),
		ctx = { type: 'diff', ns: e.ns || 0, page: e.title, title: e.title, exists: true, targetUser: e.user },
		rev = ronda.getModule( 'reverter' ),
		warn = ronda.getModule( 'avisar' ),
		block = ronda.getModule( 'bloqueio' );

	function act( text, fn ) {
		$a.append( ' · ', $( '<a href="#" role="button"></a>' ).text( text ).on( 'click', function ( ev ) {
			ev.preventDefault();
			fn();
		} ) );
	}

	if ( e.revid ) {
		$a.append( ' · ', $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Diff/' + e.revid ) ).text( ronda.msg( 'patrulha-fila-acao-diff' ) ) );
		if ( rev && e.user && ronda.can( 'edit' ) ) {
			act( ronda.msg( 'patrulha-fila-acao-reverter' ), function () {
				ronda.api.get( { action: 'query', revids: e.revid, prop: 'revisions', rvprop: 'ids' } ).then( function ( d ) {
					var r = ( ( ( d.query.pages || [] )[ 0 ] || {} ).revisions || [] )[ 0 ] || {};

					rev.open( $.extend( {}, ctx, { oldId: r.parentid, newId: e.revid } ) );
				}, ronda.fail );
			} );
		}
	}
	if ( warn && e.user && ronda.can( 'edit' ) ) {
		act( ronda.msg( 'patrulha-fila-acao-avisar' ), function () {
			warn.open( ctx );
		} );
	}
	if ( block && e.user && ronda.can( 'block' ) ) {
		act( ronda.msg( 'patrulha-fila-acao-bloquear' ), function () {
			block.open( $.extend( {}, ctx, { type: 'view', ns: 2 } ) );
		} );
	}
	return $a;
}

function removalBytes() {
	return Math.max( 1, Number( ( ronda.config.removals || {} ).bytes ) || 2000 );
}

function abuseFilters() {
	var ids = ( ronda.config.abuseLog || {} ).filters;

	return ( Array.isArray( ids ) ? ids : String( ids || '' ).split( /[,\s|]+/ ) ).map( Number ).filter( function ( n ) {
		return n > 0 && Math.floor( n ) === n;
	} );
}

function smallPageBytes() {
	return Math.max( 1, Number( ( ronda.config.smallPages || {} ).bytes ) || 1000 );
}

function newAccountLimits() {
	var c = ronda.config.newAccounts || {};

	return { days: Math.max( 1, Number( c.days ) || 30 ), edits: Math.max( 1, Number( c.edits ) || 100 ) };
}

function prob( item, model ) {
	var m = item.oresscores && item.oresscores[ model ];

	return m && typeof m[ 'true' ] === 'number' ? m[ 'true' ] : null;
}

function pickSuspects( list ) {
	return list.filter( function ( rev ) {
		return prob( rev, 'damaging' ) !== null;
	} ).sort( function ( a, b ) {
		var fa = prob( a, 'goodfaith' ) < 0.5 ? 0 : 1,
			fb = prob( b, 'goodfaith' ) < 0.5 ? 0 : 1;

		return fa - fb || prob( b, 'damaging' ) - prob( a, 'damaging' );
	} ).slice( 0, MAX );
}

function sizeDiff( item ) {
	var d = ( item.newlen || 0 ) - ( item.oldlen || 0 );

	return d > 0 ? '+' + d : String( d );
}

ronda.lists = { pickSuspects: pickSuspects, sizeDiff: sizeDiff, prob: prob, speedyRules: speedyRules, expiredEsr: expiredEsr, age: age,
	erSignalsFor: erSignalsFor, speedySignals: speedySignals, speedyWarnMode: speedyWarnMode, openRequests: openRequests, isAnswered: isAnswered, requestHeading: requestHeading,
	firstSignature: firstSignature, proposalStatus: proposalStatus, proposalItems: proposalItems,
	categorizedPage: categorizedPage, latestByPage: latestByPage, removerFlags: removerFlags, removedSpeedy: removedSpeedy, renderRemoved: renderRemoved };

function hasRefTag( text ) {
	return /<ref[\s>\/]/i.test( String( text || '' ).replace( /<!--[\s\S]*?-->/g, '' ) );
}

function withoutRefs( list, contents ) {
	var seen = {};

	return list.filter( function ( item ) {
		var text = contents[ item.title ];

		if ( seen[ item.title ] || typeof text !== 'string' ) {
			return false;
		}
		seen[ item.title ] = true;
		return !hasRefTag( text ) && !ronda.hasEliminationTag( text ) && !/^\s*#(redirect|redirecionamento)/i.test( text );
	} ).slice( 0, MAX );
}

ronda.lists.hasRefTag = hasRefTag;
ronda.lists.withoutRefs = withoutRefs;

function newAccountPages( list, info, limits, now ) {
	return list.filter( function ( item ) {
		var u = info[ item.user ],
			days;

		if ( item.user && mw.util.isIPAddress( item.user ) ) {
			item.account = { ip: true };
			return true;
		}
		if ( !u || !u.registration ) {
			return false;
		}
		days = Math.floor( ( now - Date.parse( u.registration ) ) / ( 24 * 60 * 60 * 1000 ) );
		item.account = { days: Math.max( 0, days ), edits: u.editcount || 0 };
		return days <= limits.days && item.account.edits <= limits.edits;
	} ).slice( 0, MAX );
}

ronda.lists.newAccountPages = newAccountPages;

function smallNewPages( list, bytes, current ) {
	var seen = {};

	return list.filter( function ( item ) {
		var now = current && current[ item.title ];

		if ( seen[ item.title ] || ( item.newlen || 0 ) >= bytes ) {
			return false;
		}
		seen[ item.title ] = true;
		if ( now ) {
			if ( now.missing || now.redirect || now.disambig || ( now.length || 0 ) >= bytes ) {
				return false;
			}
			item.curlen = now.length;
		}
		return true;
	} ).slice( 0, MAX );
}

ronda.lists.smallNewPages = smallNewPages;

function loadSmallPages( list, bytes ) {
	var titles = [],
		checked = {},
		current = {};

	list.forEach( function ( item ) {
		if ( ( item.newlen || 0 ) < bytes && titles.indexOf( item.title ) === -1 ) {
			titles.push( item.title );
		}
	} );

	function found() {
		return smallNewPages( list.filter( function ( item ) {
			return checked[ item.title ];
		} ), bytes, current );
	}

	function next( start ) {
		var chunk = titles.slice( start, start + 50 ),
			result = found();

		if ( !chunk.length || start >= 200 || result.length >= MAX ) {
			return $.Deferred().resolve( result ).promise();
		}
		return ronda.api.get( { action: 'query', titles: chunk.join( '|' ), prop: 'info|pageprops', ppprop: 'disambiguation' } ).then( function ( data ) {
			chunk.forEach( function ( t ) {
				checked[ t ] = true;
			} );
			( ( data && data.query && data.query.pages ) || [] ).forEach( function ( p ) {
				current[ p.title ] = { length: p.length, redirect: !!p.redirect, missing: !!p.missing,
					disambig: !!( p.pageprops && p.pageprops.disambiguation !== undefined ) };
			} );
			return next( start + 50 );
		} );
	}

	return next( 0 );
}

function savedAbuseHits( list ) {
	var byRev = {},
		out = [];

	list.forEach( function ( e ) {
		var hit;

		if ( !e.revid ) {
			return;
		}
		hit = byRev[ e.revid ];
		if ( !hit ) {
			hit = byRev[ e.revid ] = { revid: e.revid, title: e.title, user: e.user, timestamp: e.timestamp, filters: [] };
			out.push( hit );
		}
		hit.filters.push( { id: e.filter_id, name: e.filter, log: e.id } );
	} );
	return out.slice( 0, MAX );
}

ronda.lists.savedAbuseHits = savedAbuseHits;
ronda.lists.abuseFilters = abuseFilters;

function bigRemovals( list, bytes ) {
	var skip = [ 'mw-rollback', 'mw-undo', 'mw-manual-revert', 'mw-reverted' ];

	return list.filter( function ( item ) {
		return ( item.newlen || 0 ) - ( item.oldlen || 0 ) <= -bytes && !( item.tags || [] ).some( function ( t ) {
			return skip.indexOf( t ) !== -1;
		} );
	} ).slice( 0, MAX );
}

ronda.lists.bigRemovals = bigRemovals;

function sep() {
	return ronda.util.sep();
}

function pct( p ) {
	return Math.round( p * 100 ) + '%';
}

var hoverCache = {},
	$hoverBox = null,
	hoverTimer = null;

function hoverContent( item, def ) {
	var key = def.link + ':' + ( item.revid || item.title );

	if ( !hoverCache[ key ] ) {
		hoverCache[ key ] = item.revid && def.link !== 'rcid' && def.link !== 'page'
			? $.when( mw.loader.using( 'mediawiki.diff.styles' ).then( null, function () {
				return null;
			} ), ronda.api.get( { action: 'compare', torev: item.revid, torelative: 'prev', prop: 'diff', formatversion: 2 } ) )
				.then( function ( dummy, res ) {
					var data = res && res.compare ? res : res && res[ 0 ],
						body = data && data.compare && data.compare.body;

					return body ? $( '<table class="diff"></table>' ).append(
						'<colgroup><col class="diff-marker"><col class="diff-content"><col class="diff-marker"><col class="diff-content"></colgroup>', body )
						: $( '<i></i>' ).text( ronda.msg( 'patrulha-previa-sem-diff' ) );
				} )
			: ronda.api.get( { action: 'query', titles: item.title, prop: 'extracts', exchars: 600, explaintext: 1, redirects: 1 } )
				.then( function ( data ) {
					var p = ( ( data.query || {} ).pages || [] )[ 0 ] || {};

					return $( '<p></p>' ).text( p.extract || ronda.msg( 'patrulha-previa-sem-texto' ) );
				} );
	}
	return hoverCache[ key ];
}

function hideHover() {
	clearTimeout( hoverTimer );
	if ( $hoverBox ) {
		$hoverBox.remove();
		$hoverBox = null;
	}
}

function attachHover( $link, item, def ) {
	if ( ronda.isMobile() ) {
		return;
	}
	$link.on( 'mouseenter', function () {
		var el = this;

		hideHover();
		hoverTimer = setTimeout( function () {
			hoverContent( item, def ).then( function ( $c ) {
				var r = el.getBoundingClientRect();

				hideHover();
				$hoverBox = $( '<div class="ronda-hover-preview"></div>' ).append( $c.clone() ).appendTo( document.body ).css( {
					top: r.bottom + window.pageYOffset + 6,
					left: Math.max( 8, Math.min( r.left + window.pageXOffset, window.pageXOffset + document.documentElement.clientWidth - 680 ) )
				} );
			} );
		}, 450 );
	} ).on( 'mouseleave click', hideHover );
}

function render( $out, def, list, only ) {
	var $ul = $( '<ul class="ronda-feed"></ul>' ),
		all = list,
		groups = [];

	$out.empty();

	if ( list.incomplete ) {
		$out.append( $( '<div class="ronda-feed-muted ronda-fila-incompleta"></div>' ).text( ronda.msg( 'patrulha-fila-incompleta' ) ) );
	}
	if ( !list.length ) {
		if ( !list.incomplete ) {
			$out.append( $( '<i></i>' ).text( def.empty ) );
		}
		return;
	}

	if ( def.facet ) {
		list.forEach( function ( item ) {
			var k = def.facet( item ),
				g = groups.filter( function ( x ) {
					return x.k === k;
				} )[ 0 ];

			if ( g ) {
				g.n++;
			} else {
				groups.push( { k: k, n: 1 } );
			}
		} );
		if ( groups.length > 1 ) {
			$out.append( $( '<div class="ronda-feed-facets"></div>' ).append( [ { k: null, n: all.length } ].concat( groups ).reduce( function ( acc, g, i ) {
				return acc.concat( [ i ? document.createTextNode( ' · ' ) : null, $( '<a href="#" role="button"></a>' ).text( ( g.k === null ? ronda.msg( 'patrulha-fila-todas' ) : g.k ) + ' (' + g.n + ')' )
					.toggleClass( 'ronda-up-current', ( only || null ) === g.k )
					.on( 'click', function ( e ) {
						e.preventDefault();
						render( $out, def, all, g.k );
					} ) ].filter( Boolean ) );
			}, [] ) ) );
		}
		if ( only ) {
			list = list.filter( function ( item ) {
				return def.facet( item ) === only;
			} );
		}
	}

	list.slice( 0, MAX ).forEach( function ( item ) {
		var params = def.link === 'diff' ? { diff: 'cur', oldid: item.old_revid || 'prev' }
				: def.link === 'rcid' ? { redirect: 'no', rcid: item.rcid }
					: def.link === 'revid' ? ( item.revid ? { diff: item.revid } : null ) : null,
			$link = $( '<a></a>' ).attr( 'href', item.href || mw.util.getUrl( item.title, params ) ).text( item.title ),
			$li = $( '<li></li>' ).append( $link ),
			dano = def.scores ? prob( item, 'damaging' ) : null,
			fe = def.scores ? prob( item, 'goodfaith' ) : null,
			d, n, comment, note;

		if ( !item.href ) {
			attachHover( $link, item, def );
		}

		if ( def.link === 'page' && def.note ) {
			note = def.note( item );
			if ( note ) {
				$li.append( sep(), typeof note === 'string' ? $( '<span class="ronda-feed-muted"></span>' ).text( note ) : note );
			}
		}
		if ( def.link !== 'page' ) {
			if ( def.sizes !== false ) {
				d = sizeDiff( item );
				n = Number( d );
				$li.append( ' ', $( '<span></span>' )
					.addClass( n > 0 ? 'ronda-ok' : n < 0 ? 'ronda-bad' : 'ronda-feed-muted' )
					.toggleClass( 'ronda-feed-big', Math.abs( n ) >= 500 )
					.text( '(' + d + ')' ) );
			}
			if ( item.user ) {
				$li.append( sep(), $( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:Contributions/' + item.user ) ).text( item.user ) );
			}
			note = def.note ? def.note( item ) : null;
			if ( note ) {
				$li.append( sep(), typeof note === 'string'
					? $( '<span class="ronda-feed-muted"></span>' ).text( note ) : note );
			}
			if ( dano !== null ) {
				$li.append( sep(), $( '<span class="ronda-bad"></span>' ).text( 'dano ' + pct( dano ) ) );
				if ( fe !== null ) {
					$li.append( ' ', $( '<span class="ronda-feed-muted"></span>' ).text( ronda.msg( 'patrulha-boa-fe', pct( fe ) ) ) );
				}
			}
			comment = ( item.comment || '' ).replace( /<[^>]+>/g, '' ).trim();
			if ( comment ) {
				$li.append( sep(), $( '<span class="ronda-feed-comment"></span>' ).text( comment ).attr( 'title', comment ) );
			}
		}
		$ul.append( $li );
	} );
	( function () {
		var items = list.slice( 0, MAX ).map( function ( item ) {
			return { href: $ul.children().eq( list.indexOf( item ) ).find( 'a' ).first().attr( 'href' ), title: item.title };
		} );

		$ul.children( 'li' ).each( function ( i ) {
			$( this ).children( 'a' ).first().on( 'click', function ( e ) {
				if ( !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.button ) {
					trail.start( def.label, items, i );
				}
			} );
		} );
	}() );
	$out.append( $ul );
}

var trail = {
	KEY: 'ronda-fila-atual',
	TTL: 2 * 3600 * 1000,

	read: function () {
		var s = null;

		try {
			s = JSON.parse( window.sessionStorage.getItem( trail.KEY ) || 'null' );
		} catch ( e ) {}
		return trail.valid( s ) && Date.now() - s.t < trail.TTL ? s : null;
	},

	valid: function ( s ) {
		return !!s && typeof s === 'object' && Array.isArray( s.items ) && s.items.every( function ( x ) {
			return !!x && typeof x === 'object';
		} ) && typeof s.index === 'number' && s.index >= 0 && s.index < s.items.length && Math.floor( s.index ) === s.index &&
			typeof s.t === 'number';
	},

	write: function ( s ) {
		try {
			window.sessionStorage.setItem( trail.KEY, JSON.stringify( s ) );
		} catch ( e ) {}
	},

	start: function ( label, items, index ) {
		trail.write( { label: label, items: items, index: index, pending: true, t: Date.now() } );
	},

	current: function () {
		var s = trail.read(),
			page = String( mw.config.get( 'wgPageName' ) || '' ).replace( /_/g, ' ' );

		if ( !s ) {
			return null;
		}
		if ( s.pending ) {
			s.pending = false;
			s.page = page;
			trail.write( s );
		}
		return s.page === page ? s : null;
	},

	next: function () {
		var s = trail.current();

		if ( !s || s.index >= s.items.length - 1 ) {
			return;
		}
		if ( !s.items[ s.index + 1 ].href ) {
			return;
		}
		s.index++;
		s.pending = true;
		s.t = Date.now();
		trail.write( s );
		location.href = s.items[ s.index ].href;
	}
};

ronda.trail = trail;

function load( def, $out ) {
	var id = ++runId,
		$side;

	if ( def.side ) {
		$side = $( '<div class="ronda-fila-col-corpo"></div>' ).text( ronda.msg( 'patrulha-carregando' ) );
		$out.empty().append( $( '<div class="ronda-fila-colunas"></div>' ).append(
			$( '<div class="ronda-fila-col"></div>' ).append( $( '<div class="ronda-fila-col-titulo"></div>' ).text( def.title ),
				$out = $( '<div class="ronda-fila-col-corpo"></div>' ) ),
			$( '<div class="ronda-fila-col"></div>' ).append( $( '<div class="ronda-fila-col-titulo"></div>' ).text( def.side.title ).attr( 'title', def.side.hint ),
				$side ) ) );
		def.side.load().then( function ( list ) {
			if ( id !== runId ) {
				return;
			}
			if ( list.length ) {
				def.side.render( $side, list );
			} else {
				$side.empty().append( $( '<i></i>' ).text( def.side.empty ) );
			}
		}, function () {
			if ( id === runId ) {
				$side.text( ronda.msg( 'patrulha-nao-foi-possivel-obter-a-lista', def.side.title ) );
			}
		} );
	}

	$out.text( ronda.msg( 'patrulha-carregando' ) );

	ronda.api.get( $.extend( { action: 'query' }, def.params() ) ).then( function ( data ) {
		var list = ( data.query && data.query[ def.key ] ) || [];

		return def.pick ? def.pick( list ) : def.scores ? pickSuspects( list ) : list;
	} ).then( function ( list ) {
		if ( id !== runId ) {
			return;
		}
		render( $out, def, list );
	}, function () {
		if ( id === runId ) {
			$out.text( ronda.msg( 'patrulha-nao-foi-possivel-obter-a-lista', def.label ) );
		}
	} );
}

function open( ctx, listId ) {
	ronda.ui.togglePanel( 'listar', function ( $panel ) {
		var $out = $( '<div class="ronda-up-line"></div>' ),
			$bar = $( '<div class="ronda-up-line"></div>' ),
			freshQueue = [];

		$bar.append( document.createTextNode( ronda.msg( 'patrulha-listar-rotulo' ) ) );
		LISTS.filter( function ( def ) {
			return ( !def.right || ronda.can( def.right ) ) && ( !def.show || def.show() );
		} ).forEach( function ( def, i ) {
			$bar.append( i ? document.createTextNode( ' · ' ) : '', $( '<a href="#" role="button"></a>' )
				.text( def.label )
				.append( def.id === 'FAL' && ronda.abuse.badgeCount() ? $( '<span class="ronda-alert-badge ronda-alert-badge-after">!</span>' ) : null )
				.attr( 'title', def.title )
				.on( 'click', function ( e ) {
					e.preventDefault();
					$bar.find( '.ronda-up-current' ).removeClass( 'ronda-up-current' ).removeAttr( 'aria-current' );
					$( this ).addClass( 'ronda-up-current' ).attr( 'aria-current', 'true' );
					if ( def.category ) {
						seenQueue( def.id, $( this ).data( 'top' ) || new Date().toISOString() );
						$( this ).find( '.ronda-alert-badge' ).remove();
					}
					load( def, $out );
				} ).attr( 'data-fila', def.id ) );
			freshQueue.push( [ def, $bar.children( 'a' ).last() ] );
		} );

		$panel.append( $bar, $out );
		ronda.seen.sync().then( function () {
			freshQueue.forEach( function ( x ) {
				markFresh( x[ 0 ], x[ 1 ] );
			} );
		} );
		if ( listId ) {
			$bar.find( '[data-fila="' + listId + '"]' ).trigger( 'click' );
		}
	} );
}

ronda.lists.available = function () {
	return LISTS.filter( function ( def ) {
		return ( !def.right || ronda.can( def.right ) ) && ( !def.show || def.show() );
	} ).map( function ( def ) {
		return { id: def.id, label: def.label, title: def.title };
	} );
};

ronda.lists.open = function ( listId ) {
	if ( !$( '#ronda-toolbar .ronda-btn-listar' ).hasClass( 'ronda-btn-on' ) ) {
		open( ronda.ctx, listId );
	} else if ( listId ) {
		$( '[data-fila="' + listId + '"]' ).trigger( 'click' );
	}
};

ronda.registerModule( {
	id: 'listar',
	label: ronda.msg( 'patrulha-listar-botao' ),
	title: ronda.msg( 'patrulha-paginas-vigiadas-mudancas-recentes-paginas-novas' ),
	order: 48,
	isAvailable: function ( ctx ) {
		return true;
	},
	open: open
} );

}( window.ronda ) );

( function ( ronda ) {
'use strict';

if ( ronda.duplicate ) {
	return;
}

var CACHE_KEY = 'ronda-filtros',
	CACHE_TTL = 3600e3,
	unread = 0,
	lastTop = 0,
	POLL = 60e3,
	names = {},
	started = false,
	infoPromise = null;

function session() {
	return mw.storage && mw.storage.session ? mw.storage.session : null;
}

function label( id, name ) {
	name = name || names[ id ];
	return name ? id + ': ' + name : ronda.msg( 'patrulha-fila-abusos-filtro', id );
}

function flagged( e, k ) {
	return k in e && e[ k ] !== false;
}

function info() {
	var cached = session() && session().getObject( CACHE_KEY );

	if ( cached && Date.now() - cached.time < CACHE_TTL ) {
		infoPromise = infoPromise || $.Deferred().resolve( cached.data ).promise();
	}
	if ( !infoPromise ) {
		infoPromise = ronda.api.get( { action: 'query', list: 'abusefilters', abflimit: 'max', abfshow: '!deleted',
			abfprop: 'id|description|status|private|protected|suppressed|hits' } ).then( function ( d ) {
			var list = ( ( d.query || {} ).abusefilters || [] ).map( function ( e ) {
				return {
					id: e.id,
					description: e.description || '',
					enabled: flagged( e, 'enabled' ),
					'private': flagged( e, 'private' ),
					'protected': flagged( e, 'protected' ),
					suppressed: flagged( e, 'suppressed' ),
					visible: !( 'hitsredacted' in e )
				};
			} );

			if ( session() ) {
				session().setObject( CACHE_KEY, { time: Date.now(), data: list } );
			}
			return list;
		}, function () {
			infoPromise = null;
			return [];
		} );
	}
	return infoPromise.then( function ( list ) {
		var byId = {};

		list.forEach( function ( f ) {
			byId[ f.id ] = f;
			names[ f.id ] = f.description;
		} );
		return { list: list, byId: byId };
	} );
}

function access() {
	return [
		{ id: 'public', label: ronda.msg( 'patrulha-af-publicos' ), ok: ronda.can( 'abusefilter-log' ) },
		{ id: 'private', label: ronda.msg( 'patrulha-af-privados' ), ok: ronda.can( 'abusefilter-log-private' ) || ronda.can( 'abusefilter-view-private' ) },
		{ id: 'protected', label: ronda.msg( 'patrulha-af-protegidos' ), ok: ronda.can( 'abusefilter-access-protected-vars' ) },
		{ id: 'suppressed', label: ronda.msg( 'patrulha-af-suprimidos' ), ok: ronda.can( 'viewsuppressed' ) },
		{ id: 'hidden', label: ronda.msg( 'patrulha-af-ocultos' ), ok: ronda.can( 'abusefilter-hidden-log' ) },
		{ id: 'details', label: ronda.msg( 'patrulha-af-detalhes' ), ok: ronda.can( 'abusefilter-privatedetails' ) }
	];
}

function whyHidden( f ) {
	var a = {};

	access().forEach( function ( x ) {
		a[ x.id ] = x.ok;
	} );
	if ( f.suppressed && !a.suppressed ) {
		return ronda.msg( 'patrulha-af-sem-suprimidos' );
	}
	if ( f[ 'private' ] && !a[ 'private' ] ) {
		return ronda.msg( 'patrulha-af-sem-privados' );
	}
	if ( f[ 'protected' ] && !a[ 'protected' ] ) {
		return ronda.msg( 'patrulha-af-sem-protegidos' );
	}
	return ronda.msg( 'patrulha-af-sem-acesso' );
}

function marks( f ) {
	return [ f[ 'private' ] ? ronda.msg( 'patrulha-af-marca-privado' ) : '', f[ 'protected' ] ? ronda.msg( 'patrulha-af-marca-protegido' ) : '',
		f.suppressed ? ronda.msg( 'patrulha-af-marca-suprimido' ) : '', f.enabled ? '' : ronda.msg( 'patrulha-af-marca-desativado' ) ].filter( Boolean );
}

function openPicker( cur, done ) {
	var $dlg,
		$box = $( '<div class="ronda-af-picker"></div>' ).text( ronda.msg( 'patrulha-carregando' ) ),
		$search = ronda.ui.text( '', ronda.msg( 'patrulha-af-buscar' ) ),
		cbOff = ronda.ui.checkbox( ronda.msg( 'patrulha-af-mostrar-desativados' ), false ),
		$access = $( '<div class="ronda-af-access"></div>' ).append( document.createTextNode( ronda.msg( 'patrulha-af-voce-ve' ) ) );

	access().forEach( function ( x, i ) {
		$access.append( i ? ' · ' : '', $( '<span></span>' ).addClass( x.ok ? 'ronda-ok' : 'ronda-feed-muted' )
			.text( ( x.ok ? '✓ ' : '✗ ' ) + x.label ) );
	} );

	function filter() {
		var q = $search.val().toLowerCase().trim(),
			off = cbOff.isChecked();

		$box.find( 'tr[data-id]' ).each( function () {
			var $tr = $( this );

			$tr.toggle( ( off || $tr.data( 'enabled' ) || $tr.find( 'input:checked' ).length > 0 ) &&
				( !q || $tr.text().toLowerCase().indexOf( q ) !== -1 ) );
		} );
	}

	info().then( function ( data ) {
		var $table = $( '<table class="ronda-af-table"></table>' ).append( $( '<tr></tr>' ).append(
			$( '<th></th>' ).text( ronda.msg( 'patrulha-af-col-fila' ) ),
			$( '<th></th>' ).text( ronda.msg( 'patrulha-af-col-alerta' ) ),
			$( '<th></th>' ).text( '#' ),
			$( '<th></th>' ).text( ronda.msg( 'patrulha-af-col-descricao' ) ) ) );

		data.list.forEach( function ( f ) {
			var m = marks( f ),
				$tr = $( '<tr></tr>' ).attr( 'data-id', f.id ).data( 'enabled', f.enabled )
					.toggleClass( 'ronda-af-off', !f.visible );

			[ 'filters', 'alert' ].forEach( function ( k ) {
				$( '<td></td>' ).append( $( '<input type="checkbox">' ).attr( 'data-k', k )
					.prop( 'checked', ( cur[ k ] || [] ).indexOf( f.id ) !== -1 )
					.prop( 'disabled', !f.visible ) ).appendTo( $tr );
			} );
			$tr.append( $( '<td></td>' ).append( $( '<a target="_blank"></a>' ).attr( 'href', mw.util.getUrl( 'Special:AbuseFilter/' + f.id ) ).text( f.id ) ),
				$( '<td></td>' ).append( document.createTextNode( f.description ),
					m.length ? $( '<span class="ronda-feed-muted"></span>' ).text( ' (' + m.join( ', ' ) + ')' ) : null ) );
			if ( !f.visible ) {
				$tr.attr( 'title', whyHidden( f ) );
			}
			$table.append( $tr );
		} );
		$box.empty().append( data.list.length ? $table : document.createTextNode( ronda.msg( 'patrulha-af-nenhum' ) ) );
		filter();
	} );

	$search.on( 'input', filter );
	cbOff.$input.on( 'change', filter );

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'patrulha-af-escolher-titulo' ),
		width: 620,
		content: [ $access, $( '<p class="ronda-feed-muted"></p>' ).text( ronda.msg( 'patrulha-af-escolher-ajuda' ) ),
			$search, cbOff.$element, $box ],
		buttons: [ { text: ronda.msg( 'patrulha-af-aplicar' ), 'class': 'ui-priority-primary ui-button-blue', click: function () {
			var out = { filters: [], alert: [] };

			$box.find( 'input:checked' ).each( function () {
				out[ $( this ).attr( 'data-k' ) ].push( Number( $( this ).closest( 'tr' ).attr( 'data-id' ) ) );
			} );
			ronda.ui.close( $dlg );
			done( out );
		} }, { text: ronda.msg( 'core-cancelar' ), click: function () {
			ronda.ui.close( $dlg );
		} } ]
	} );
}

function alertFilters() {
	var ids = ( ronda.config.abuseLog || {} ).alert;

	return ( Array.isArray( ids ) ? ids : [] ).map( Number ).filter( function ( n ) {
		return n > 0;
	} );
}

function badge( n ) {
	var $fal = $( '[data-fila="FAL"]' );

	$( '#ronda-toolbar .ronda-btn-listar' ).toggleClass( 'ronda-btn-alert', n > 0 )
		.attr( 'data-alerta', n > 0 ? ronda.msg( 'patrulha-af-alerta-selo', n ) : null );
	if ( n > 0 && $fal.length && !$fal.find( '.ronda-alert-badge' ).length ) {
		$fal.append( $( '<span class="ronda-alert-badge ronda-alert-badge-after">!</span>' ) );
	}
}

function badgeCount() {
	return unread;
}

function clearBadge() {
	unread = 0;
	badge( 0 );
	$( '[data-fila="FAL"] .ronda-alert-badge' ).remove();
	if ( lastTop && lastTop > ( ronda.seen.get( 'af:lido' ) || 0 ) ) {
		ronda.seen.set( { 'af:lido': lastTop } );
	}
}

function fresh( entries, seen ) {
	if ( seen === null ) {
		return [];
	}
	return entries.filter( function ( e ) {
		return e.id > seen;
	} );
}

function notifyHits( hits ) {
	var $msg = $( '<div></div>' );

	hits.slice( 0, 3 ).forEach( function ( e ) {
		$msg.append( $( '<div></div>' ).append(
			$( '<a></a>' ).attr( 'href', mw.util.getUrl( 'Special:AbuseLog/' + e.id ) ).text( label( e.filter_id, e.filter ) ),
			document.createTextNode( ' — ' + ( e.user || '?' ) + ronda.msg( 'patrulha-af-alerta-em', e.title || '?' ) ) ) );
	} );
	if ( hits.length > 3 ) {
		$msg.append( $( '<div></div>' ).text( ronda.msg( 'patrulha-af-alerta-mais', hits.length - 3 ) ) );
	}
	$msg.append( $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'patrulha-af-alerta-fila' ) ).on( 'click', function ( ev ) {
		ev.preventDefault();
		ronda.lists.open( 'FAL' );
	} ) );
	mw.notify( $msg, { title: ronda.msg( 'patrulha-af-alerta-titulo' ), type: 'warn', autoHide: false, tag: 'ronda-filtro' } );
}

function poll() {
	var ids = alertFilters();

	if ( !ids.length || document.hidden ) {
		return $.Deferred().resolve( [] ).promise();
	}
	return ronda.api.get( { action: 'query', list: 'abuselog', aflfilter: ids.join( '|' ), afllimit: 20,
		aflprop: 'ids|filter|user|title|action|result|timestamp|revid', meta: 'userinfo', uiprop: 'options' } ).then( function ( d ) {
		var entries, warned, read, hits, top, changes = {};

		ronda.seen.refresh( d );
		entries = ( ( d && d.query ) || {} ).abuselog || [];
		warned = ronda.seen.get( 'af:avisado' );
		warned = warned === undefined ? null : Number( warned );
		read = ronda.seen.get( 'af:lido' );
		hits = fresh( entries, warned );
		top = entries.length ? entries[ 0 ].id : ( warned || 0 );
		lastTop = Math.max( lastTop, top );

		if ( warned === null ) {
			changes[ 'af:avisado' ] = top;
			changes[ 'af:lido' ] = top;
			read = top;
		} else if ( top > warned ) {
			changes[ 'af:avisado' ] = top;
		}
		ronda.seen.set( changes );

		unread = entries.filter( function ( e ) {
			return e.id > ( read === undefined ? top : Number( read ) );
		} ).length;
		badge( unread );
		if ( !unread ) {
			$( '[data-fila="FAL"] .ronda-alert-badge' ).remove();
		}
		if ( hits.length ) {
			notifyHits( hits );
		}
		return hits;
	}, function () {
		return [];
	} );
}

function start() {
	if ( started || !alertFilters().length || !ronda.can( 'abusefilter-log' ) ) {
		return;
	}
	started = true;
	info();
	poll();
	setInterval( poll, POLL );
}

ronda.abuse = {
	info: info,
	access: access,
	label: label,
	openPicker: openPicker,
	fresh: fresh,
	poll: poll,
	clearBadge: clearBadge,
	badgeCount: badgeCount,
	alertFilters: alertFilters,
	toggleWatch: toggleWatch
};

function pageFilter( ctx ) {
	var m = ctx.special === 'AbuseFilter' && /\/(\d+)$/.exec( mw.config.get( 'wgPageName' ) || '' );

	return m ? Number( m[ 1 ] ) : null;
}

function toggleWatch( id ) {
	var cur = alertFilters(),
		on = cur.indexOf( id ) === -1,
		next = on ? cur.concat( [ id ] ) : cur.filter( function ( n ) {
			return n !== id;
		} );

	return ronda.savePrefs( { 'abuseLog.alert': next }, { reload: false } ).then( function () {
		mw.notify( ronda.msg( on ? 'patrulha-af-monitorando' : 'patrulha-af-nao-monitorando', label( id ) ),
			{ title: ronda.msg( 'core-nome' ), type: 'success' } );
		if ( on && !started ) {
			start();
		}
		return on;
	} );
}

function watchLabel( id ) {
	return ronda.msg( alertFilters().indexOf( id ) === -1 ? 'patrulha-af-monitorar' : 'patrulha-af-deixar-de-monitorar' );
}

ronda.registerModule( {
	id: 'monitorar-filtro',
	label: ronda.msg( 'patrulha-af-monitorar' ),
	title: ronda.msg( 'patrulha-af-monitorar-dica' ),
	order: 49,
	isAvailable: function ( ctx ) {
		return !!pageFilter( ctx ) && ronda.can( 'abusefilter-log' );
	},
	open: function ( ctx ) {
		var id = pageFilter( ctx );

		toggleWatch( id ).then( function () {
			$( '#ronda-toolbar .ronda-btn-monitorar-filtro' ).button( 'option', 'label', watchLabel( id ) );
		}, ronda.fail );
	}
} );

mw.hook( 'ronda.ready' ).add( function () {
	var id = ronda.ctx && pageFilter( ronda.ctx );

	if ( id ) {
		$( '#ronda-toolbar .ronda-btn-monitorar-filtro' ).button( 'option', 'label', watchLabel( id ) );
	}
} );

mw.hook( 'ronda.ready' ).add( start );

}( window.ronda ) );

( function ( ronda ) {
'use strict';

if ( ronda.duplicate ) {
	return;
}

function quickPlan( revs, user ) {
	var i = 0;

	if ( !revs.length ) {
		return { ok: false, reason: ronda.msg( 'patrulha-a-pagina-nao-tem-revisoes' ) };
	}
	if ( revs[ 0 ].user !== user ) {
		if ( ronda.revert && ronda.revert.alreadyReverted( revs, user ) ) {
			return { ok: false, reverted: true, reason: ronda.msg( 'patrulha-ja-revertido', revs[ 0 ].user,
				ronda.lists ? ronda.lists.age( revs[ 0 ].timestamp ) : revs[ 0 ].timestamp ) };
		}
		return { ok: false, reason: ronda.msg( 'patrulha-a-ultima-edicao-e-de-nao', revs[ 0 ].user || ronda.msg( 'patrulha-nome-oculto' ), user ) };
	}
	while ( i < revs.length && revs[ i ].user === user ) {
		i++;
	}
	if ( i >= revs.length ) {
		return { ok: false, reason: revs.length >= 50
			? ronda.msg( 'patrulha-ha-mais-de-50-edicoes-seguidas', user )
			: ronda.msg( 'patrulha-todas-as-edicoes-da-pagina-sao', user ) };
	}
	return { ok: true, count: i, good: revs[ i ], latest: revs[ 0 ] };
}

function scopedPlan( revs, user, baseId, shownId ) {
	var top = quickPlan( revs, user ),
		newer = 0,
		i, others;

	if ( !top.ok && revs.length && revs[ 0 ].user !== user ) {
		return top;
	}
	if ( !revs.length ) {
		return top;
	}
	if ( shownId ) {
		while ( newer < revs.length && Number( revs[ newer ].revid ) !== Number( shownId ) ) {
			newer++;
		}
		if ( newer >= revs.length ) {
			if ( !baseId ) {
				return { ok: false, reason: ronda.msg( 'patrulha-pagina-mudou-muito' ) };
			}
			newer = 0;
		}
	}
	if ( !baseId && newer ) {
		if ( newer + 1 >= revs.length ) {
			return { ok: false, reason: ronda.msg( 'patrulha-desfazer-criacao' ) };
		}
		baseId = revs[ newer + 1 ].revid;
	}
	if ( !baseId ) {
		if ( revs.length < 2 ) {
			return { ok: false, reason: ronda.msg( 'patrulha-desfazer-criacao' ) };
		}
		return { ok: true, count: 1, good: revs[ 1 ], latest: revs[ 0 ], others: [], newer: 0 };
	}
	for ( i = 0; i < revs.length && Number( revs[ i ].revid ) !== Number( baseId ); i++ ) {
	}
	if ( i >= revs.length ) {
		return { ok: false, reason: ronda.msg( 'patrulha-desfazer-diff-longo', revs.length ) };
	}
	if ( i === 0 ) {
		return { ok: false, reason: ronda.msg( 'patrulha-desfazer-nada' ) };
	}
	others = [];
	revs.slice( 0, i ).forEach( function ( r ) {
		var name = r.user || ronda.msg( 'patrulha-nome-oculto' );

		if ( r.user !== user && others.indexOf( name ) === -1 ) {
			others.push( name );
		}
	} );
	return { ok: true, count: i, good: revs[ i ], latest: revs[ 0 ], others: others, newer: newer };
}

function fillSummary( tpl, restoredUser, user, revid, reason ) {
	return ronda.revertSummary( tpl, { restored: restoredUser, target: user, revid: revid, reason: reason } );
}

function nsOf( title ) {
	var names = mw.config.get( 'wgFormattedNamespaces' ) || {},
		ids = mw.config.get( 'wgNamespaceIds' ) || {},
		prefix = title.indexOf( ':' ) > 0 ? title.slice( 0, title.indexOf( ':' ) ).trim() : '',
		key = prefix.toLowerCase().replace( /\s+/g, '_' ),
		found = 0;

	if ( key && Object.prototype.hasOwnProperty.call( ids, key ) ) {
		return ids[ key ];
	}

	Object.keys( names ).forEach( function ( n ) {
		if ( prefix && names[ n ] === prefix ) {
			found = Number( n );
		}
	} );
	return found;
}

ronda.quick = { plan: quickPlan, scopedPlan: scopedPlan, summary: fillSummary, nsOf: nsOf, links: revertLinks, revert: revertNow, prefetch: prefetch, experienced: experiencedCheck, revertMany: openRevertMany };

function cfg() {
	return ronda.config.revert;
}

function titleOfRevision( revid, fallback ) {
	if ( !revid ) {
		return $.Deferred().resolve( fallback ).promise();
	}
	return ronda.api.get( { action: 'query', revids: revid, prop: 'info' } ).then( function ( data ) {
		var p = ( data.query && data.query.pages || [] )[ 0 ];

		return p && p.title && !p.missing ? p.title : fallback;
	}, function () {
		return fallback;
	} );
}

function fetchRevisions( title, revid, base ) {
	return titleOfRevision( revid, title ).then( function ( t ) {
		if ( base ) {
			return ronda.revisionsDownTo( t, base, 'ids|user|timestamp|tags|size' ).then( function ( data ) {
				return { title: t, data: data };
			} );
		}
		return ronda.api.get( {
			action: 'query',
			titles: t,
			prop: 'revisions',
			rvprop: 'ids|user|timestamp|tags|size',
			rvlimit: 50
		} ).then( function ( data ) {
			return { title: t, data: data };
		} );
	} );
}

var PREFETCH_TTL = 60000,
	UNDO_FRESH = 5000,
	prefetched = {};

function prefetch( title, user, revid ) {
	var key = title + '\n' + user + '\n' + ( revid || '' ),
		cur = prefetched[ key ];

	if ( cur && Date.now() - cur.at < PREFETCH_TTL ) {
		return cur;
	}
	cur = prefetched[ key ] = {
		key: key,
		at: Date.now(),
		revisions: fetchRevisions( title, revid ),
		experienced: experiencedCheck( user )
	};
	cur.revisions.then( null, function () {
		if ( prefetched[ key ] === cur ) {
			delete prefetched[ key ];
		}
	} );
	if ( ronda.can( 'rollback' ) && ronda.api.getToken ) {
		ronda.api.getToken( 'rollback' );
	}
	return cur;
}

function revertNow( title, user, mode, reason, revid, pre, scope ) {
	var useRollback = ( mode === 'all' || mode === 'vandal' ) && ronda.can( 'rollback' ),
		usePre = !!pre && ( useRollback || Date.now() - pre.at < UNDO_FRESH );

	if ( pre ) {
		delete prefetched[ pre.key ];
	}
	return ( usePre ? pre.revisions : fetchRevisions( title, revid, scope && scope.base ) ).then( function ( got ) {
		var base = scope && scope.base,
			loaded = ( ( got.data.query.pages[ 0 ] || {} ).revisions || [] );

		if ( usePre && base && !loaded.some( function ( r ) {
			return Number( r.revid ) === Number( base );
		} ) ) {
			return fetchRevisions( got.title, revid, base );
		}
		return got;
	} ).then( function ( got ) {
		var data = got.data,
			page, revs, plan, tpl, summary;

		title = got.title;
		page = data.query.pages[ 0 ] || {};
		revs = page.revisions || [];
		plan = page.missing ? { ok: false, reason: ronda.msg( 'patrulha-pagina-nao-encontrada', title ) }
			: scope ? scopedPlan( revs, user, scope.base, scope.shown ) : quickPlan( revs, user );
		tpl = mode === 'agf' ? cfg().agfSummary : mode === 'vandal' ? cfg().vandalSummary
			: mode === 'all' ? cfg().allSummary || cfg().vandalSummary
			: mode === 'self' || mode === 'selfComment' ? cfg().selfSummary || cfg().summary : cfg().summary;

		if ( !plan.ok ) {
			return $.Deferred().reject( 'ronda-quick', plan.reason ).promise();
		}
		if ( ( plan.others && plan.others.length ) || plan.newer ) {
			return ronda.ui.confirm( plan.others.length
				? ronda.msg( 'patrulha-desfazer-outros', plan.count, plan.others.join( ', ' ) )
				: ronda.msg( 'patrulha-desfazer-mais-novas', user, plan.newer, plan.count ),
				ronda.msg( 'patrulha-desfazer-mesmo-assim' ) ).then( function () {
				plan.others = [];
				return execute();
			}, function () {
				return $.Deferred().reject( 'ronda-quick', ronda.msg( 'patrulha-desfazer-cancelado' ) ).promise();
			} );
		}
		return execute();

		function execute() {
		summary = ronda.revertSummary( tpl, { restored: plan.good.user, target: user, revid: plan.good.revid, count: plan.count,
			reason: reason, comment: reason && String( tpl ).indexOf( '$4' ) === -1 ? reason : null } );

		plan.title = title;
		plan.revids = revs.slice( 0, plan.count ).map( function ( r ) {
			return r.revid;
		} );

		return ( useRollback ? ronda.api.postWithToken( 'rollback', ronda.params( {
			action: 'rollback',
			title: title,
			user: user,
			summary: summary,
			watchlist: ronda.config.watchlist,
			watchlistexpiry: ronda.watchExpiry( 'revert' )
		} ) ) : ronda.post( {
			action: 'edit',
			title: title,
			undo: plan.latest.revid,
			undoafter: plan.good.revid,
			summary: summary,
			nocreate: true,
			watchlist: ronda.config.watchlist,
			watchlistexpiry: ronda.watchExpiry( 'revert' )
		} ) ).then( function ( res ) {
			plan.newrevid = ( res && res.edit && res.edit.newrevid ) || ( res && res.rollback && res.rollback.revid ) || null;
			if ( useRollback && ronda.can( 'autopatrol' ) ) {
				plan.patrolled = plan.revids.length;
				return plan;
			}
			return ronda.patrolRevisions( plan.revids ).then( function ( n ) {
				plan.patrolled = n;
				return plan;
			} );
		}, function ( code, info ) {
			if ( usePre && code === 'alreadyrolled' ) {
				return revertNow( title, user, mode, reason, revid );
			}
			return $.Deferred().reject( code, info ).promise();
		} );
		}
	} );
}

function ask( title, label, placeholder, required, done ) {
	var $reason = ronda.ui.text( '', placeholder ),
		$dlg;

	function ok() {
		var v = $reason.val().trim();

		if ( ronda.ui.require( $reason, !required || !!v ) ) {
			ronda.ui.close( $dlg );
			done( v );
		}
	}

	$reason.on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' ) {
			ok();
		}
	} );
	$dlg = ronda.ui.dialog( {
		title: title,
		width: 480,
		content: ronda.ui.row( label, $reason ),
		buttons: [ { text: ronda.msg( 'patrulha-ok' ), 'class': 'ui-priority-primary ui-button-blue', click: ok },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
	$reason.trigger( 'focus' );
}

function askComment( user, done ) {
	var KEY = 'ronda-comentario-bf',
		$comment = ronda.ui.text( '', ronda.msg( 'patrulha-comentario-dica' ) ),
		cbAgf = ronda.ui.checkbox( ronda.msg( 'patrulha-comentario-bf' ), mw.storage.get( KEY ) !== '0' ),
		$dlg;

	function ok() {
		var v = $comment.val().trim();

		if ( ronda.ui.require( $comment, !!v ) ) {
			mw.storage.set( KEY, cbAgf.isChecked() ? '1' : '0' );
			ronda.ui.close( $dlg );
			done( v, cbAgf.isChecked() );
		}
	}

	$comment.on( 'keydown', function ( e ) {
		if ( e.key === 'Enter' ) {
			ok();
		}
	} );
	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'patrulha-comentario-titulo', user ),
		width: 480,
		content: [ ronda.ui.row( ronda.msg( 'patrulha-comentario' ), $comment ), cbAgf.$element ],
		buttons: [ { text: ronda.msg( 'patrulha-reverter-botao' ), 'class': 'ui-priority-primary ui-button-blue', click: ok },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
	$comment.trigger( 'focus' );
}

function allHint( revs, plan, user ) {
	var diff = revs[ plan.count ] && revs[ 0 ].size !== undefined && revs[ plan.count ].size !== undefined
			? revs[ 0 ].size - revs[ plan.count ].size : null,
		bytes = diff === null ? '' : ( diff > 0 ? '−' : diff < 0 ? '+' : '±' ) + Math.abs( diff );

	return ronda.msg( cfg().vandalWarn ? 'patrulha-reverter-todas-dica-n' : 'patrulha-reverter-todas-dica-n-sem-aviso',
		plan.count, user, bytes ? ronda.msg( 'patrulha-reverter-todas-bytes', bytes ) : '' );
}

function annotate( $box, pre, user ) {
	pre.revisions.then( function ( got ) {
		var page = got.data.query.pages[ 0 ] || {},
			revs = page.revisions || [],
			plan = quickPlan( revs, user ),
			$all = $box.find( '.ronda-quick-vandal' );

		if ( plan.ok && $all.length ) {
			$all.text( ronda.msg( 'patrulha-reverter-todas-n', plan.count ) ).attr( 'title', allHint( revs, plan, user ) );
		}
	} );
}

function notifyRedo( $box, title, plan ) {
	var $redo = $( '<a href="#" role="button"></a>' ).text( ronda.msg( 'patrulha-refazer' ) ),
		$msg = $( '<span></span>' ).append( document.createTextNode( ronda.msg( 'patrulha-desfeita-s-propria-s-em', plan.count, title ) + ' ' ), $redo );

	$redo.one( 'click', function ( e ) {
		e.preventDefault();
		$redo.replaceWith( document.createTextNode( ronda.msg( 'patrulha-refazendo' ) ) );
		ronda.post( {
			action: 'edit',
			title: title,
			undo: plan.newrevid,
			summary: cfg().redoSummary,
			nocreate: true,
			watchlist: ronda.config.watchlist
		} ).then( function ( res ) {
			var rev = res && res.edit && res.edit.newrevid;

			status( $box, 'ok', ronda.msg( 'patrulha-refeito' ), rev ? mw.util.getUrl( 'Special:Diff/' + rev ) : null );
			mw.notify( ronda.msg( 'patrulha-refeito' ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
		}, function ( code, info ) {
			var msg = ( info && typeof info === 'object' && ronda.api.getErrorMessage ) ? ronda.api.getErrorMessage( info ).text() : code;

			mw.notify( ronda.msg( 'patrulha-nao-refeito', msg ), { type: 'error', title: ronda.msg( 'core-nome' ) } );
		} );
	} );
	mw.notify( $msg, { type: 'success', title: ronda.msg( 'core-nome' ), autoHideSeconds: 10 } );
}

function confirmFirst( text, go ) {
	if ( !cfg().confirm ) {
		go();
		return;
	}
	ronda.ui.confirm( text, ronda.msg( 'patrulha-reverter-botao' ) ).then( go, function () {} );
}

function status( $box, type, text, href ) {
	$box.empty().append( ( href ? $( '<a></a>' ).attr( { href: href, title: ronda.msg( 'patrulha-ver-diff-da-reversao' ) } ) : $( '<span></span>' ) )
		.addClass( type ? 'ronda-quick-' + type : '' ).text( text ) );
}

function quick( $box, title, user, mode, revid, baseId, shownId ) {
	var self = mode === 'self' || mode === 'selfComment',
		scope = mode === 'all' ? null : { base: baseId || null, shown: shownId || null },
		pre = self ? null : prefetch( title, user, revid );

	function go( reason ) {
		var shown = $box.data( 'rondaDiff' );

		if ( shown && ( ronda.syncDiffContext() || Number( shown.oldId ) !== Number( ronda.ctx.oldId ) ||
			Number( shown.newId ) !== Number( ronda.ctx.newId ) ) ) {
			mw.notify( ronda.msg( 'patrulha-diff-mudou' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			mw.hook( 'ronda.diffChanged' ).fire( ronda.ctx );
			return;
		}
		if ( $box.data( 'rondaEnviado' ) ) {
			return;
		}
		$box.data( 'rondaEnviado', true );
		status( $box, '', self ? ronda.msg( 'patrulha-desfazendo' ) : ronda.msg( 'patrulha-link-revertendo' ) );
		revertNow( title, user, mode, reason, revid, pre, scope ).then( function ( plan ) {
			title = plan.title || title;
			status( $box, 'ok', ronda.msg( self ? 'patrulha-desfeito-edicao-oes' : 'patrulha-revertido-edicao-oes', plan.count ),
				plan.newrevid ? mw.util.getUrl( 'Special:Diff/' + plan.newrevid ) : null );
			if ( self && plan.newrevid ) {
				notifyRedo( $box, title, plan );
			} else {
				mw.notify( self ? ronda.msg( 'patrulha-desfeita-s-propria-s-em', plan.count, title )
					: ronda.msg( 'patrulha-revertida-s-edicao-oes-de-em', plan.count, user, title ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
			}

			function warnCtx( extra ) {
				return $.extend( {}, ronda.ctx, {
					type: 'diff',
					ns: nsOf( title ),
					page: title,
					targetUser: user
				}, extra || {} );
			}

			if ( mode === 'all' && cfg().vandalWarn && ronda.getModule( 'avisar' ) ) {
				ronda.getModule( 'avisar' ).open( warnCtx( { preselect: 'vandalismo' } ) );
			} else if ( !self && ronda.getModule( 'avisar' ) ) {
				$box.append( ' · ', link( ronda.msg( 'patrulha-fila-acao-avisar' ), ronda.msg( 'patrulha-avisar-depois-dica', user ), function () {
					ronda.getModule( 'avisar' ).open( warnCtx() );
				}, 'ronda-quick-avisar' ) );
			}
		}, function ( code, info ) {
			var msg = code === 'ronda-quick' ? info
				: ( info && typeof info === 'object' && ronda.api.getErrorMessage ) ? ronda.api.getErrorMessage( info ).text() : code;

			status( $box, 'error', ronda.msg( 'patrulha-nao-revertido', msg ) );
			mw.notify( ronda.msg( 'patrulha-nao-foi-possivel-reverter', msg ), { type: 'error', title: ronda.msg( 'core-nome' ) } );
		} );
	}

	function start( confirmed ) {
		if ( mode === 'selfComment' ) {
			ask( ronda.msg( 'patrulha-desfazer-propria-titulo', title ), ronda.msg( 'patrulha-comentario' ),
				ronda.msg( 'patrulha-comentario-dica' ), true, go );
		} else if ( self ) {
			go();
		} else if ( mode === 'comment' ) {
			askComment( user, function ( reason, agf ) {
				mode = agf ? 'agf' : 'comment';
				go( reason );
			} );
		} else if ( mode === 'all' && !confirmed && ronda.ui.touchScreen() ) {
			pre.revisions.then( function ( got ) {
				var page = got.data.query.pages[ 0 ] || {},
					p = quickPlan( page.revisions || [], user );

				if ( !p.ok ) {
					go();
					return;
				}
				ronda.ui.confirm( allHint( page.revisions, p, user ), ronda.msg( 'patrulha-reverter-vandalismo' ) ).then( go, function () {} );
			}, go );
		} else if ( confirmed ) {
			go();
		} else {
			confirmFirst( ronda.msg( 'patrulha-reverter-confirmar', user, title ), go );
		}
	}

	if ( self ) {
		start( true );
		return;
	}
	pre.experienced.then( function ( text ) {
		if ( text ) {
			ronda.ui.confirm( text, ronda.msg( 'patrulha-reverter-mesmo-assim' ) ).then( function () {
				start( true );
			}, function () {} );
		} else {
			start( false );
		}
	} );
}

function experiencedCheck( user ) {
	var min = Number( cfg().experienced ) || 0;

	if ( !min || !user || mw.util.isIPAddress( user ) ) {
		return $.Deferred().resolve( null ).promise();
	}
	return ronda.api.get( { action: 'query', list: 'users', ususers: user, usprop: 'editcount|rights' } ).then( function ( data ) {
		var u = ( ( data.query || {} ).users || [] )[ 0 ] || {},
			edits = u.editcount || 0,
			rollbacker = ( u.rights || [] ).indexOf( 'rollback' ) !== -1;

		if ( edits < min && !rollbacker ) {
			return null;
		}
		return ronda.msg( rollbacker ? 'patrulha-experiente-reversor' : 'patrulha-experiente-edicoes', user, edits.toLocaleString( 'pt-BR' ) );
	}, function () {
		return null;
	} );
}

function currentContribs() {
	var out = [];

	$( '#mw-content-text li.mw-contributions-current' ).each( function () {
		var $li = $( this ),
			$a = $li.find( 'a.mw-contributions-title' ).first(),
			title = $a.attr( 'title' ) || $a.text();

		if ( title && !out.some( function ( x ) {
			return x.title === title;
		} ) ) {
			out.push( { title: title, revid: $li.attr( 'data-mw-revid' ) || null } );
		}
	} );
	return out;
}

function openRevertMany( ctx, list ) {
	var user = ctx.targetUser,
		items = list || currentContribs(),
		$list = $( '<div class="ronda-many-list"></div>' ),
		$mode = $( '<select></select>' ).append(
			$( '<option value="normal"></option>' ).text( ronda.msg( 'patrulha-varias-modo-normal' ) ),
			$( '<option value="vandal"></option>' ).text( ronda.msg( 'patrulha-varias-modo-vandalismo' ) ) ),
		$comment = ronda.ui.text( '', ronda.msg( 'patrulha-acrescentado-ao-resumo-da-edicao' ) ),
		$warn = $( '<div></div>' ),
		$progress = $( '<div class="ronda-progress"></div>' ).hide(),
		$log = $( '<ul class="ronda-log"></ul>' ),
		boxes, $dlg;

	if ( !items.length ) {
		mw.notify( ronda.msg( 'patrulha-varias-nenhuma' ), { title: ronda.msg( 'core-nome' ) } );
		return;
	}
	boxes = items.map( function ( it ) {
		var cb = ronda.ui.checkbox( it.title, true );

		$list.append( cb.$element );
		return { item: it, cb: cb };
	} );
	experiencedCheck( user ).then( function ( text ) {
		if ( text ) {
			$warn.append( ronda.ui.message( 'error', text.replace( /\s*Reverter mesmo assim\?$/, '' ) ) );
		}
	} );

	function run() {
		var chosen = boxes.filter( function ( b ) {
				return b.cb.isChecked();
			} ),
			mode = $mode.val(),
			comment = $comment.val().trim();

		if ( !chosen.length ) {
			mw.notify( ronda.msg( 'admin-escolha-ao-menos-uma-pagina' ), { type: 'warn', title: ronda.msg( 'core-nome' ) } );
			return;
		}
		ronda.ui.confirm( ronda.msg( 'patrulha-varias-confirmar', chosen.length, user ), ronda.msg( 'patrulha-reverter-botao' ) ).then( function () {
			ronda.ui.runner( $dlg, $progress, $log, function ( code, data ) {
				return code === 'ronda-quick' ? data : null;
			} )( chosen.map( function ( b ) {
				return { label: b.item.title, fn: function () {
					return revertNow( b.item.title, user, mode, comment, b.item.revid ).then( function ( plan ) {
						return ronda.msg( 'patrulha-revertido-edicao-oes', plan.count );
					} );
				} };
			} ), function ( ok, logger, info ) {
				ronda.ui.finishButtons( $dlg, ok );
				ronda.ui.notifyFinish( ok, info, ronda.msg( 'patrulha-varias-feito' ), ronda.msg( 'patrulha-varias-com-falhas' ) );
			} );
		}, function () {} );
	}

	$dlg = ronda.ui.dialog( {
		title: ronda.msg( 'patrulha-varias-titulo', user ),
		width: 560,
		content: $( '<div></div>' ).append( $warn,
			$( '<p></p>' ).text( ronda.msg( 'patrulha-varias-explicacao', items.length ) ),
			$( '<div class="ronda-many-toggle"></div>' ).append(
				$( '<a href="#"></a>' ).text( ronda.msg( 'patrulha-varias-todas' ) ).on( 'click', function ( e ) {
					e.preventDefault();
					boxes.forEach( function ( b ) {
						b.cb.$input.prop( 'checked', true );
					} );
				} ), ' · ',
				$( '<a href="#"></a>' ).text( ronda.msg( 'patrulha-varias-nenhuma-marcada' ) ).on( 'click', function ( e ) {
					e.preventDefault();
					boxes.forEach( function ( b ) {
						b.cb.$input.prop( 'checked', false );
					} );
				} ) ),
			$list,
			ronda.ui.row( ronda.msg( 'patrulha-varias-modo' ), $mode ),
			ronda.ui.row( ronda.msg( 'patrulha-comentario-opcional' ), $comment ),
			$progress, $log ),
		buttons: [ { text: ronda.msg( 'patrulha-reverter-botao' ), 'class': 'ui-priority-primary ui-button-red', click: run },
			{ text: ronda.msg( 'core-cancelar' ), click: function () {
				ronda.ui.close( $dlg );
			} } ]
	} );
}

ronda.registerModule( {
	id: 'proxima',
	get label() {
		var s = ronda.trail && ronda.trail.current();

		return s && s.index < s.items.length - 1 ? ronda.msg( 'patrulha-proxima', s.index + 2, s.items.length ) : ronda.msg( 'patrulha-proxima-sem' );
	},
	get title() {
		var s = ronda.trail && ronda.trail.current(),
			next = s && s.items[ s.index + 1 ];

		return next ? ronda.msg( 'patrulha-proxima-dica', s.label, next.title ) : '';
	},
	order: 59,
	isAvailable: function () {
		var s = ronda.trail && ronda.trail.current();

		return !!s && s.index < s.items.length - 1;
	},
	open: function () {
		ronda.trail.next();
	}
} );

ronda.registerModule( {
	id: 'reverter-varias',
	label: ronda.msg( 'patrulha-varias-rotulo' ),
	title: ronda.msg( 'patrulha-varias-dica' ),
	order: 12,
	isAvailable: function ( ctx ) {
		return ctx.type === 'contribs' && !!ctx.targetUser && ctx.targetUser !== ronda.me &&
			ronda.can( 'edit' ) && mw.config.get( 'wgCanonicalSpecialPageName' ) === 'Contributions';
	},
	open: openRevertMany
} );

function restore( title, revid, $box ) {
	ask( 'Restaurar a versão ' + revid, 'Motivo (opcional)', 'Acrescentado ao resumo', false, function ( reason ) {
		var undone = [],
			known = Number( mw.config.get( 'wgCurRevisionId' ) ) || 0;

		status( $box, '', ronda.msg( 'patrulha-link-restaurando' ) );

		ronda.api.get( {
			action: 'query',
			revids: revid,
			prop: 'revisions',
			rvprop: 'content|user|ids',
			rvslots: 'main'
		} ).then( function ( data ) {
			var page = data.query.pages[ 0 ],
				rev = page.revisions && page.revisions[ 0 ];

			if ( !rev || rev.slots.main.texthidden || rev.slots.main.content === undefined ) {
				return $.Deferred().reject( 'ronda-hidden' ).promise();
			}
			title = page.title || title;

			return ronda.revisionsDownTo( title, revid, 'ids|user' ).then( function ( d ) {
				var unseen, names = [];

				undone = ( ( d.query.pages[ 0 ] || {} ).revisions || [] ).filter( function ( r ) {
					return r.revid !== Number( revid );
				} );
				unseen = undone.filter( function ( r ) {
					return known && r.revid > known;
				} );
				undone = undone.map( function ( r ) {
					return r.revid;
				} );
				if ( !unseen.length ) {
					return rev;
				}
				unseen.forEach( function ( r ) {
					var name = r.user || ronda.msg( 'patrulha-nome-oculto' );

					if ( names.indexOf( name ) === -1 ) {
						names.push( name );
					}
				} );
				return ronda.ui.confirm( ronda.msg( 'patrulha-restaurar-nao-vistas', unseen.length, names.join( ', ' ) ),
					ronda.msg( 'patrulha-restaurar-mesmo-assim' ) ).then( function () {
					return rev;
				} );
			} );
		} ).then( function ( rev ) {
			return ronda.api.edit( title, function () {
				return ronda.params( {
					text: rev.slots.main.content,
					summary: ( rev.user ? fillSummary( cfg().restoreSummary, rev.user, '', rev.revid, '' )
						: ronda.msg( 'patrulha-restaurada-versao-autor-oculto', rev.revid ) ) + ( reason ? ' (' + reason + ')' : '' ),
					nocreate: true,
					watchlist: ronda.config.watchlist,
					watchlistexpiry: ronda.watchExpiry( 'revert' )
				} );
			} );
		} ).then( function () {
			return ronda.patrolRevisions( undone );
		} ).then( function () {
			status( $box, 'ok', ronda.msg( 'patrulha-versao-restaurada-log' ) );
			mw.notify( ronda.msg( 'patrulha-versao-restaurada', revid ), { type: 'success', title: ronda.msg( 'core-nome' ) } );
		}, function ( code, info ) {
			var msg = code === 'ronda-cancelled' ? ronda.msg( 'patrulha-desfazer-cancelado' )
				: code === 'ronda-hidden' ? ronda.msg( 'patrulha-o-conteudo-da-versao-esta-oculto' )
				: ( info && typeof info === 'object' && ronda.api.getErrorMessage ) ? ronda.api.getErrorMessage( info ).text() : code;

			status( $box, 'error', ronda.msg( 'patrulha-nao-restaurada', msg ) );
		} );
	} );
}

function link( text, title, fn, cls ) {
	return $( '<a href="#" role="button"></a>' )
		.addClass( cls || '' )
		.text( text )
		.attr( 'title', title )
		.on( 'click', function ( e ) {
			e.preventDefault();
			fn();
		} );
}

function revertLinks( title, user, revid, baseId, shownId ) {
	var $box = $( '<span class="ronda-quick"></span>' );

	shownId = shownId || revid;

	if ( !user || !ronda.can( 'edit' ) ) {
		return $();
	}
	if ( user === ronda.me ) {
		return $box.append( '[',
			link( ronda.msg( 'patrulha-desfazer-propria' ), ronda.msg( baseId ? 'patrulha-desfazer-propria-diff-dica' : 'patrulha-desfazer-propria-dica' ), function () {
				quick( $box, title, user, 'self', revid, baseId, shownId );
			}, 'ronda-quick-self' ), ' | ',
			link( ronda.msg( 'patrulha-reverter-comentario' ), ronda.msg( 'patrulha-desfazer-propria-comentario-dica' ), function () {
				quick( $box, title, user, 'selfComment', revid, baseId, shownId );
			}, 'ronda-quick-comment' ), ']' );
	}
	$box.one( 'mouseenter focusin', function () {
		annotate( $box, prefetch( title, user, revid ), user );
	} );
	$box.append( '[',
		link( ronda.msg( 'patrulha-fila-acao-reverter' ), ronda.msg( baseId ? 'patrulha-reverter-diff-dica' : 'patrulha-reverter-linha-dica', user ), function () {
			quick( $box, title, user, 'normal', revid, baseId, shownId );
		} ), ' | ',
		link( ronda.msg( 'patrulha-reverter-comentario' ), ronda.msg( baseId ? 'patrulha-reverter-comentario-diff-dica' : 'patrulha-reverter-comentario-dica' ), function () {
			quick( $box, title, user, 'comment', revid, baseId, shownId );
		}, 'ronda-quick-comment' ), ' | ',
		link( ronda.msg( 'patrulha-reverter-vandalismo' ), ronda.msg( 'patrulha-reverter-como-vandalismo-e-abrir-o', user ), function () {
			quick( $box, title, user, 'all', revid );
		}, 'ronda-quick-vandal' ), ']' );
	return $box;
}

function restoreLink( title, revid ) {
	var $box = $( '<span class="ronda-quick"></span>' );

	if ( !revid || !ronda.can( 'edit' ) ) {
		return $();
	}
	return $box.append( '[', link( ronda.msg( 'patrulha-link-restaurar' ), ronda.msg( 'patrulha-restaurar-esta-versao' ), function () {
		restore( title, revid, $box );
	} ), ']' );
}

function isLocalLink( $a ) {
	var href = $a.attr( 'href' ) || '';

	if ( !/^(https?:)?\/\//.test( href ) ) {
		return true;
	}
	try {
		return new URL( href, location.href ).host === location.host;
	} catch ( e ) {
		return false;
	}
}

function userOf( $row ) {
	var $u = $row.find( '.mw-userlink' ).first();

	return ( $u.find( 'bdi' ).text() || $u.text() || '' ).trim();
}

function decorate( $root ) {
	var ctx = ronda.ctx,
		links = cfg().links || {},
		special = ctx.special,
		cur = mw.config.get( 'wgCurRevisionId' );

	if ( ctx.type === 'diff' && links.diff ) {
		if ( ctx.newId && ( !cur || Number( ctx.newId ) === Number( cur ) ) && !$( '#mw-diff-ntitle2 .ronda-quick' ).length ) {
			$( '#mw-diff-ntitle2' ).append( ' ', revertLinks( ctx.page, ctx.targetUser, null, ctx.oldId, ctx.newId )
				.data( 'rondaDiff', { oldId: ctx.oldId, newId: ctx.newId } ) );
			if ( $( '#mw-diff-ntitle2 .ronda-quick-vandal' ).length ) {
				annotate( $( '#mw-diff-ntitle2 .ronda-quick' ).last(), prefetch( ctx.page, ctx.targetUser ), ctx.targetUser );
			}
		}
		if ( ctx.oldId && !$( '#mw-diff-otitle1 .ronda-quick' ).length ) {
			$( '#mw-diff-otitle1' ).append( ' ', restoreLink( ctx.page, ctx.oldId ) );
		}
	}

	if ( ctx.isRevision && links.diff && !$( '#mw-revision-info .ronda-quick' ).length ) {
		if ( mw.config.get( 'wgRevisionId' ) && Number( mw.config.get( 'wgRevisionId' ) ) !== Number( cur ) ) {
			$( '#mw-revision-info' ).append( ' ', restoreLink( ctx.page, mw.config.get( 'wgRevisionId' ) ) );
		}
	}

	if ( ctx.action === 'history' && links.history ) {
		$root.find( '#pagehistory li' ).not( ':has(.ronda-quick)' ).each( function () {
			var $li = $( this ),
				revid = $li.attr( 'data-mw-revid' );

			$li.append( ' ', cur && Number( revid ) === Number( cur )
				? revertLinks( ctx.page, userOf( $li ), null, null, revid )
				: restoreLink( ctx.page, revid ) );
		} );
	}

	if ( special === 'Contributions' && links.contribs ) {
		$root.find( 'li.mw-contributions-current' ).not( ':has(.ronda-quick)' ).each( function () {
			var $li = $( this ),
				$a = $li.find( 'a.mw-contributions-title' ).first(),
				title = $a.attr( 'title' ) || $a.text();

			if ( title && ctx.targetUser ) {
				$li.append( ' ', revertLinks( title, ctx.targetUser, $li.attr( 'data-mw-revid' ) ) );
			}
		} );
	}

	if ( ( special === 'IPContributions' || special === 'GlobalContributions' ) && links.contribs ) {
		$root.find( 'li.mw-contributions-current' ).not( ':has(.ronda-quick)' ).each( function () {
			var $li = $( this ),
				$a = $li.find( 'a.mw-contributions-title' ).first(),
				title = $a.attr( 'title' ) || $a.text(),
				user = userOf( $li ) || ( special === 'IPContributions' ? ctx.targetUser : '' );

			if ( title && user && isLocalLink( $a ) ) {
				$li.append( ' ', revertLinks( title, user, $li.attr( 'data-mw-revid' ) ) );
			}
		} );
	}

	if ( ( special === 'Recentchanges' && links.recentchanges ) || ( special === 'Watchlist' && links.watchlist )
		|| ( special === 'Recentchangeslinked' && links.recentchanges ) ) {
		$root.find( '.mw-changeslist-last' ).filter( '.mw-changeslist-edit, .mw-changeslist-src-mw-edit' )
			.not( ':has(.ronda-quick)' ).each( function () {
				var $row = $( this ),
					title = $row.find( 'a.mw-changeslist-title' ).first().text(),
					user = userOf( $row ),
					$inner = $row.find( '.mw-changeslist-line-inner' ).first(),
					$target = $inner.length ? $inner
						: $row.is( 'tr' ) ? $row.children( 'td' ).last()
							: $row.is( 'table' ) ? $row.find( 'td' ).last() : $row;

				if ( title && user ) {
					$target.append( ' ', revertLinks( title, user, null, null, $row.attr( 'data-mw-revid' ) ) );
				}
			} );
	}
}

mw.hook( 'ronda.diffChanged' ).add( function () {
	$( '#mw-diff-ntitle2 .ronda-quick, #mw-diff-otitle1 .ronda-quick' ).remove();
	decorate( $( document ) );
} );

mw.hook( 'ronda.ready' ).add( function () {
	decorate( $( document ) );
	mw.hook( 'wikipage.content' ).add( function ( $content ) {
		if ( ronda.ctx ) {
			decorate( $content );
		}
	} );
} );

ronda.quick.decorate = decorate;

}( window.ronda ) );
//</nowiki>
