//TODO
// TODO: selectable change operations on text:   regexp/match/etc
// TODO: loading symbol on fetchcard (since it's ajax)
// TODO: active card name in dipslay ( like results returned)
// TODO: # cards in list in display (like numresults)

//  See:  oracle.api for api documentation currently

$.views.settings.allowCode(true);
$.views.tags("printingidfromset",templateprintingidfromset);
$.views.tags("setfromset",templatesetfromset);
$.views.tags("printingfromid",templateprintingfromid);
$.views.tags("snmset",templatesnmset);
$.views.tags("fetchimage",templatefetchimage);
$.views.tags("fetchdata",templatefetchdata);
$.views.tags("fetchfull",templatefetch);
$.views.helpers("concatarrays",templateconcatarrays);
$.views.helpers("makelinks",templatemakelinks);
$.views.helpers("notelinks",notelinks);
$.views.helpers("sortlegality",templatesortlegality);
$.views.helpers("legalitybugs",function(data) { return legalitybugline(data); });
$.views.helpers("sortprintings",templatesortprintings);
$.views.helpers("printingidfromset",templateprintingidfromset);
$.views.helpers("listqty",listquantity);
$.views.helpers("hasval",templatehasval);
$.views.helpers("gamerows",function(data,place) { return gamerows(data,place); });
$.views.helpers("fieldshown",function(field) { return !gamefieldhidden(field); });
$.views.helpers("foilmark",templatefoilmark);
$.views.helpers("foilof",templatefoilof);
$.views.helpers("listfoil",templatelistfoil);
$.views.helpers("listaddfoilpick",templatelistaddfoilpick);
$.views.helpers("cardsides",templatecardsides);
function formatdate(val) {
    return (new Date(val)).toLocaleDateString('en-US', {
	day:   'numeric',
	month: 'long',
	year:  'numeric'
    });
}
$.views.converters("formatDate", function(val) {return formatdate(val);});
// short form for the list directory: "Oct 3" this year, "Oct 3, 2025" before
function formatdateshort(val) {
    var d = new Date(val);
    var opts = {day: 'numeric', month: 'short'};
    if(d.getFullYear() != (new Date()).getFullYear()) {
	opts.year = 'numeric';
    }
    return d.toLocaleDateString('en-US', opts);
}
$.views.converters("formatDateShort", function(val) {return formatdateshort(val);});
function filenamecleaner(val) {
    return val.replace(/[^\-a-z0-9]/gi,'_').toLowerCase().replace(/_{2,}/,'_');
}
$.views.converters("filenamecleaner", function(val) {return filenamecleaner(val);});
// a title naming the card it's the soul of ("Agasha Kyoko, Soul of Isawa Miniko") links the
// "Soul of ..." part to a title search for that card. Titles that are just a "Soul of" phrase
// (Soul of Battle, The Soul of Akodo) need a comma or two words before it, so they stay plain.
function soultitle(val) {
  return [].concat(val === undefined || val === null ? [] : val).map(function(t) {
    var m = String(t).match(/^(.+?)((?:,|\s|&nbsp;)+)(Soul(?:\s|&nbsp;)+of(?:\s|&nbsp;)+.+)$/i);
    if(!m || !(m[2].includes(',') || /\S(?:\s|&nbsp;)+\S/.test(m[1]))) {
      return t;
    }
    return m[1]+m[2]+process_keywordlink(m[3],'keywords',searchables[database]['keywords'].type);
  }).join(', ');
}
$.views.converters("soultitle", soultitle);
var listtypes = {'deck':'Deck',
		 'collection':'Collection',
		 'have':'Have',
		 'want':'Want',
		 'other':'Other'};
$.views.converters("listTypeSelect",function(type) {
    var sel='';
    for (ltype in listtypes) {
	sel += '<option value="'+ltype+'"'+(ltype==type?' selected':'')+'>'+listtypes[ltype]+'</option>';
    }
    return sel;
});
// a deck's own Legality choice, in every game: not a format cards have, so it's no search filter, import arc or
// /cardslegal format, and it starts with no deck construction rules (deckbuildrules)
var decklegalityspecial = 'Special';
function listlegalityoptions(legality, emptylabel) {
  // the deck header's pulldown names itself when unset ("Choose Format:"); import's stays blank
  var sel='<option value="">'+(typeof emptylabel === 'string' ? emptylabel : '')+'</option>';
  var base = (cache_select("legality.sortregex") || []).map(function(l) { return l.replace(/&nbsp;/g, " "); });
  // derived formats (Ivory Strict, Jade Extended, ...) go right after their base format; the rest
  // (BigDeck) at the end. Some (Legacy, Modern) are already in sortregex. Entries with
  // listable: false (Paper) are search filters, not formats, so they're left out.
  var derived = (cache_select("legality.derived") || []).filter(function(d) { return d.listable !== false; })
      .map(function(d) { return d.name.replace(/&nbsp;/g, " "); })
      .filter(function(d) { return base.indexOf(d) == -1; });
  var all = [];
  base.forEach(function(b) {
    all.push(b);
    derived.filter(function(d) { return d.indexOf(b+" ") == 0; }).forEach(function(d) {
      all.push(d);
      derived.splice(derived.indexOf(d),1);
    });
  });
  all = all.concat(derived);
  // saved lists may hold a value with only the first &nbsp; replaced, so compare normalized
  var current = (legality||'').replace(/&nbsp;/g, " ");
  all.forEach(function(thislegality) {
    sel += '<option value="'+thislegality+'"'+(thislegality==current?' selected':'')+'>'+thislegality+'</option>';
  });
  return sel;
}
$.views.converters("listLegalitySelect",function(legality) { return listlegalityoptions(legality); });
$.views.converters("deckLegalitySelect",function(legality) {
  var current = (legality||'').replace(/&nbsp;/g, " ");
  return listlegalityoptions(legality,'Choose Format:')+'<option value="'+decklegalityspecial+'"'+(current==decklegalityspecial?' selected':'')+'>'+decklegalityspecial+'</option>';
});
$.views.converters("nbsptospace",function(val) {
  return (val||'').replace(/&nbsp;/g, " ");
});
$.views.converters("legalitybug",function(val) { return legalitybug(val); });
$.views.converters("legalitybugged",function(val) {
  return legalitybug(val)+(val||'').replace(/&nbsp;/g, " ");
});
$.views.converters("databaseitemlookup",function(item) {
  if(item=="blurb" && typeof blurb !== 'undefined' && blurb[database]) {
    return "<div>"+blurb[database]+"</div><br /><br />";
  }
  // a converter returning undefined makes JsViews render the raw argument ("blurb")
  return "";
});
function addslashes(str) {
    if(str) {
	if(Array.isArray(str)) {
	    return str.map(addslashes);
	} else {
	    return str.replace(/\\/g, '\\\\').replace(/\'/g, '\\\'').replace(/\"/g, '\\"').replace(/\0/g, '\\0');
	}
    } else {
	return str;
    }
}

function chunkArrayInGroups(arr, size) {
  var myArray = [];
  for(var i = 0; i < arr.length; i += size) {
    myArray.push(arr.slice(i, i+size));
  }
  return myArray;
}

function escapequotes(str) {
    return str.replace('"','&quot;');
}

function htmlEncode(value){
    if (value) {
        return jQuery('<div />').text(value).html();
    } else {
        return '';
    }
}

function htmlDecode(value) {
    if (value) {
        return $('<div />').html(value).text();
    } else {
        return '';
    }
}

/**
 * Deep diff between two object, using lodash
 * @param  {Object} object Object compared
 * @param  {Object} base   Object to compare with
 * @return {Object}        Return a new object who represent the diff
 */
function jsondiff(object, base) {
	function changes(object, base) {
		return _.transform(object, function(result, value, key) {
			if (!_.isEqual(value, base[key])) {
				result[key] = (_.isObject(value) && _.isObject(base[key])) ? changes(value, base[key]) : value;
			}
		});
	}
	return changes(object, base);
}

$.views.converters("addslashes",addslashes);

// preview (and local testing) uses the dev API stack, which runs the dev-ootv-search Lambda;
// the data behind it (DynamoDB, Elasticsearch) is shared with prod, so writes are still live
var previewsite = /^(preview\.|localhost|127\.0\.0\.1)/.test(location.hostname);
var apiuri = previewsite
    ? "https://api-dev.oracleofthevoid.com"
    : "https://api.oracleofthevoid.com";
var searchcache = {};
// the API (Elasticsearch's max_result_window) only pages through the first 10000 results
const searchwindow = 10000;
// potential for language stuff:
const searcherror = {'empty': '<div class="error"><img src="res/splatout-150.png"><br>No cards found.</div>',
		     'error': '<div class="error"><img src="res/splatout-150.png"><br>Something went wrong with the search.</div>',
		     'more': '<div class="more">More Results (Click to load)</div>',
		     'moreloading': '<div class="moreloading">Loading <img width=20 src="res/shuriken-150x150.png-animated.gif" /></div>',
		     'loading': '<img src="res/shuriken-150x150.png-animated.gif" />',
		     'numresults': 'XXX cards',
		     'window': '<div class="morelimit">Only the first '+searchwindow.toLocaleString()+' cards can be shown. Narrow the search to see the rest.</div>',
		     'moreerror': '<div class="morelimit">Loading more results failed.</div>',
		     'searchmiddle': 'Loading more search terms <img width=25 src="res/shuriken-150x150.png-animated.gif" />'
		    };
var oraclelayout;
var nolocalstore = {};
var searchables = {};
var searchselectload = {};
var templates = {'loaded':{}};
var templateactive = {};
var updates = {};
var updatepending = {};
var updatecallback = {};
var database = 'l5r';
var outputheaders = true;
var largeview = {'search': false, 'card': false, 'list': false};   // menubar size toggle per view: card-premium / visual-premium
if(found = window.location.href.match(/([\w_-]+)\.html/)) {
  if(found && found[1] != 'index') {
	  database = found[1];
	  console.log("database: "+database);
    cache_session("database",found[1]);
    sessionStorage.setItem("tabgame",found[1]);
    window.location = location.protocol + '//' + location.host + location.pathname;
  }
}
// a shared link's second '#' (#game=l5r,#listid=...) can arrive as %23: iOS apps (Discord's in-app browser)
// escape it, and then the link read as #game=l5r alone (the search form, no deck). Values are
// encodeURIComponent'd, so ',%23word=' is never part of one.
function hashunescape(hash) {
  return hash.replace(/(?:,|%2C)%23(?=\w+(?:=|,|$))/gi, ',#');
}
function hashrepair() {
  var fixed = hashunescape(location.hash);
  if(fixed != location.hash) {
    history.replaceState(history.state, '', location.pathname + location.search + fixed);
  }
}
hashrepair();
// Which game this page load draws, so each tab can be on its own game. A #game= url says itself. A tab already in use
// (a game menu click, a reload, back from logging in) stays on its game, sessionStorage tabgame. A tab just opened starts
// on the default game, or the last one this browser used (session_database). With none of them, the front page asks: the
// game picker (gamepick), over L5R's search form.
var gamenotpicked = false;
var hashgame = location.hash.match(/#game=([^,#]+)/);
if(hashgame) {
  database = decodeURIComponent(hashgame[1]);
  cache_session("database",database);
} else if(sessionStorage.getItem("tabgame")) {
  database = sessionStorage.getItem("tabgame");
} else if(gamedefaultstored()) {
  database = gamedefaultstored();
  cache_session("database",database);
} else if(cache_session("database")) {
  database = cache_session("database");
} else {
  gamenotpicked = true;
}
if(!gamenotpicked) { sessionStorage.setItem("tabgame",database); }
// a blank url that will open on the About page (the urlparser's start page): the menubar's view buttons stay hidden from
// the first paint, not drawn and then hidden by the first showview, which moved the whole page up (layout shift)
// Any other load (phones' search form, a #search, #cardid or list url) is bootresults: the About page the load shows first is
// only a placeholder, and the view buttons keep the row the real view will show (updateviewbuttons), not hidden for a frame
// or two between them (afterpaint) and back, moving the page twice
if(!location.hash.replace(/#game=[^#]*/,'') && (gamenotpicked || !narrowscreen())) {
  document.documentElement.classList.add('bootabout');
} else {
  document.documentElement.classList.add('bootresults');
}
// The menubar as the load will end it, before its first paint (menubarboot, run by index.html straight after the menubar):
// on phones a wide game logo (Initial D, Doomtown, Mythos) and the Log In button arriving with the game config, and the
// view row only narrowing to the card view's buttons after that, wrapped the row a line down and back (mobile CLS 0.42-0.47).
// Each game's logo's size (gamelogos/64, width and height), so its <img> has its shape before it loads: a new game's logo
// gets a line here (any game without one draws as before, its room taken when the logo arrives)
var logoshape = {'l5r': [61,64], 'lbs': [78,64], '7thsea': [64,60], 'initiald': [64,28], 'warlord': [64,34], 'dune': [101,64],
  'pathfinder-pawns': [47,64], 'l5rlcg': [64,64], 'netrunner': [82,64], 'dtccg': [172,64], 'dtlcg': [241,64], 'qftg': [33,64],
  'wh40k': [163,64], '7s5s': [64,64], 'swccg': [94,64], 'mythos': [205,64]};
// the games whose card page has the large view (card-premium in their views), so a card url starts with the size buttons only
// for them. A stored game config (a returning visitor) says it itself; this list is for a first visit, and a stale entry only
// costs a layout shift on that game's card links
var cardlargegames = ['l5r', 'lbs', '7thsea', 'initiald', 'pathfinder-pawns'];
function bootcardlarge() {
  var conf = null;
  try { conf = cache_thing('gameconfig', database); } catch(e) {}
  if(conf && conf.game && conf.game.views && conf.templates && conf.templates.standard) {
    var v = conf.game.views;
    return conf.templates.standard.filter(function(k) { return !(v.remove || []).includes(k); }).concat(v.add || []).includes('card-premium');
  }
  return cardlargegames.includes(database);
}
// a game logo's alt text: the game's name (an empty alt reads as missing to Bing's SEO check)
function gamelogoalt(name) {
  return name ? String(name).replace(/"/g, '&quot;')+' logo' : '';
}
// the menubar's game logo: logo is the file name (all/games), table the game's key in logoshape, name the game's name
function gamelogoimg(logo, table, name) {
  var s = logoshape[table];
  return '<img src="gamelogos/64/'+logo+'" alt="'+gamelogoalt(name)+'"'+(s ? ' width="'+s[0]+'" height="'+s[1]+'"' : '')+'>';
}
function menubarboot() {
  if(logoshape[database]) { $('.gameinfo-game').html(gamelogoimg(database+'.png', database)); } // every game's logo is <table>.png
  // logged out (no Cognito tokens kept): Log In now, not when the login check answers (logoutcallback shows it again)
  var tokens = false;
  try { for(var i = 0; i < localStorage.length; i++) { if(localStorage.key(i).indexOf('CognitoIdentityServiceProvider.') === 0) { tokens = true; break; } } } catch(e) { tokens = true; }
  if(!tokens) { $('#loginbutton').show(); }
  // a card or list url: the view row starts as that view draws it (updateviewbuttons): sort is for search results only,
  // and the card view has no template buttons (card and card-premium are the size buttons)
  var hash = location.hash;
  if(/#cardid=|#listid=/.test(hash) && !/#search=/.test(hash)) { $('li.sortbuttons').hide(); }
  if(/#cardid=/.test(hash) && !/#search=|#listid=/.test(hash)) {
    $('#templatebuttons').hide();
    if(!bootcardlarge()) { $('#sizebuttons').hide(); $('li.searchviewbuttons').hide(); }
  }
}
var showviewcount = 0;
var labels = {};
var populatecallback = [];
var auth;
var databasesort = {};
var headerize = {};
var refreshauthvar;
var dbinfo = {};
var blurb = {};
var searchsorts = {'':{}};
searchsorts[''][JSON.stringify([{'title.keyword':{'order': 'asc'}}])] = 'Title';
//	'random': 'Random'
searchsorts[database] = searchsorts[''];
// how /search compares text sorts (all case-insensitive); the first is the default
var publicdeckssort = JSON.stringify([{'publicdecks':{'order': 'asc'}}]);   // how many public decks play the card
var sortmodes = {'lex': 'A\u2013Z', 'punct': 'Skip leading punctuation', 'library': 'Library (skip A/An/The)'};
var activelists = [];
var savetimeout = '';    // fires 15s after the last list edit
var savecheckpoint = ''; // fires at most 60s after the first unsaved edit
var missingimage = {"select": '/res/missing-stamp-rot150.png',
                    "details": '/res/missing-stamp-rot150.png',
                    "master": '/res/missing-stamp-rot150.png'
                   };

// *************************     AUTHENTICATION   *******************************
function dologin() {
    auth.getSession();
}
function dologout() {
    auth.signOut();
    var theme = cache_session("theme");
    var keepgame = cache_session("gamedefault"), keepnoask = cache_session("gamenoask"), keeptab = sessionStorage.getItem("tabgame");
    localStorage.clear();
    sessionStorage.clear();
    if(keeptab) sessionStorage.setItem("tabgame",keeptab);
    if(theme) cache_session("theme",theme);
    if(keepgame) cache_session("gamedefault",keepgame);
    if(keepnoask) cache_session("gamenoask",keepnoask);
}
// Clear Cache menu: drop cached data but keep the Cognito login tokens
function clearcache() {
    for (var i = localStorage.length - 1; i >= 0; i--) {
	var key = localStorage.key(i);
	if (key.indexOf("CognitoIdentityServiceProvider.") !== 0 && key != "session_theme" && key != "session_gamedefault" && key != "session_gamenoask") {
	    localStorage.removeItem(key);
	}
    }
    window.location = window.location.href.split('#')[0];
}
function logoutcallback() {
    console.log("Not logged in");
    $('#loginfo').html("");
    $('.loginfo').hide()
    patreonbadge();
    $('#loginbutton').show();
    $('.showonlogin').hide();
    $('.hideonlogin').show();
    publicformstate();   // the Public lists form's My lists choice
    rendersettings(); // logged out it shows only the search settings kept in this browser
    rendersavedsearches();
    updateviewbuttons();
    cardlistbar();
}
function logincallback(session) {
    if (session) {
        console.log("Logged in");
	$('.loginfo').css({display:'block'});
 	$('#loginbutton').hide();
	$('.loginfo').show();
	$('.showonlogin').show();
	$('.hideonlogin').hide();
	publicformstate();
    }
    if(window.location.href.includes("#access_token") || window.location.href.includes("?code=")) {
	window.location = location.protocol + '//' + location.host + location.pathname;
    }
    if(!refreshauthvar) {
	// check every minute rather than one 45-minute timer: background tabs and sleep delay timers past the 1h expiry
	refreshauthvar = setInterval(refreshauth,60*1000);
	document.addEventListener('visibilitychange', function() { if(!document.hidden) refreshauth(); });
    }
    patreonreturn();
    if(cache_thing("user","data")) {
	userinfocallback();
	refreshviewdefaults(); // pick up defaults saved from another tab/device
    } else {
	userinfo();
    }
  if (cache_thing("user","data") && ("oracle" in cache_thing("user","data")) && ("groups" in cache_thing("user","data").oracle[0])) {
    if(!cache_thing("structuretemplate",database)) {
        $.ajax({
          type: 'GET',
          url: apiuri+"/structure?database="+database+"&key=template",
          contentType: 'application/json',
          dataType: 'json',
          responseType: 'application/json',
          success: function(data) {
            cache_thing("structuretemplate",database,data);
            console.log(["structures loaded",data]);
          },
          error: function(error) { console.log("Structure Fetch Fail: "+JSON.stringify(error)); }
        });
    }
  }
    
}
function initCognitoSDK() {
    var authData = {
	ClientId : '2l3lsebipenkm36upk6e02uh7n',
	AppWebDomain : 'login.oracleofthevoid.com',
	TokenScopesArray : ['openid','email','profile'],
	RedirectUriSignIn : location.protocol + '//' + location.host + location.pathname,
	RedirectUriSignOut : location.protocol + '//' + location.host + location.pathname,
	UserPoolId : 'us-east-1_aIvSiSZy5',
	AdvancedSecurityDataCollectionFlag : false
    };
    var auth = new AmazonCognitoIdentity.CognitoAuth(authData);
    // You can also set state parameter     // auth.setState(<state parameter>);
    auth.userhandler = {
	onSuccess: function(result) {
	    logincallback(result);
	},
	onFailure: function(err) {
	    console.log("initcognito failure - logging out");
	    dologout();
	    logoutcallback();
	    //				alert("Error!" + err);
	}
    };
    auth.useCodeGrantFlow()
    return auth;
}
// refresh the ID token once it has under 10 minutes left
function refreshauth() {
    if(!authdead && refreshtoken()) {
	freshtoken(10*60).catch(function() {});
    }
}
function getidtoken() {
    return auth.getCachedSession().idToken.jwtToken;
}
function refreshtoken() {
    try { return auth.getCachedSession().getRefreshToken().getToken(); } catch(e) { return ''; }
}
// resolves once the cached ID token has more than minleft seconds left (0: refresh anyway), using the refresh token.
// Talks to the token endpoint itself: auth.refreshSession re-runs logincallback on success, redirects the page
// to the login screen when the refresh token is refused, and logs out (clearing localStorage) on a network error.
var authrefreshing = null;
var authdead = false; // the refresh token was refused: only logging in again helps
function freshtoken(minleft=0) {
    var exp = 0;
    try { exp = auth.getCachedSession().getIdToken().getExpiration() || 0; } catch(e) {}
    if(minleft && exp - Date.now()/1000 > minleft) {
	return $.Deferred().resolve().promise();
    }
    if(authrefreshing) {
	return authrefreshing;
    }
    authrefreshing = $.ajax({
	type: 'POST',
	url: 'https://' + auth.getAppWebDomain() + '/oauth2/token',
	data: {grant_type: 'refresh_token', client_id: auth.getClientId(), refresh_token: refreshtoken()}
    }).then(function(r) {
	// the same localStorage keys the Cognito SDK reads, so every open tab picks the new tokens up
	var key = 'CognitoIdentityServiceProvider.' + auth.getClientId() + '.' + auth.getLastUser();
	localStorage.setItem(key + '.idToken', r.id_token);
	localStorage.setItem(key + '.accessToken', r.access_token);
	if(r.refresh_token) {
	    localStorage.setItem(key + '.refreshToken', r.refresh_token);
	}
	auth.signInUserSession = auth.getCachedSession();
	console.log("Session refreshed");
    }, function(xhr) {
	if(xhr.status == 400 || xhr.status == 401) {
	    authdead = true; // expired or revoked; a network error can be retried
	}
	console.log("Session refresh failed: " + xhr.status);
	return $.Deferred().reject(xhr).promise();
    }).always(function() { authrefreshing = null; });
    return authrefreshing;
}
// Playtest cards (ootv-claude projects/playtest-cards.md; docs/admin/playtest-cards.md): a card with the field `playtest` is
// hidden from everyone but its groups' members (the user row's playtest: {<game>: [groups]}) and holders of full
// permission. The API leaves them out of its answers unless the login that comes with the request may see them; this sends
// the login with every card request of such a user, wherever in the code it's made. The server decides what they see.
function playtester() {
    var user = cache_thing("user","data");
    var me = user && ("oracle" in user) && user.oracle[0];
    if(!me) { return false; }
    var groups = me.groups || {};
    return Object.values(me.playtest || {}).some(g => Array.isArray(g) && g.length) ||
	Object.values(groups).some(ops => Array.isArray(ops) && ops.includes('*'));
}
$.ajaxPrefilter(function(opts) {
    var path = opts.url && opts.url.indexOf(apiuri) === 0 ? opts.url.slice(apiuri.length) : '';
    if(!/^\/(search|oracle-fetch|attributes)(\?|$)/.test(path) || !playtester()) { return; }
    var token;
    try { token = getidtoken(); } catch(e) { return; }   // signed out: the public answers
    opts.headers = $.extend({}, opts.headers, {'Authorization': token});
});
// an API call answered 401 (the token expired, e.g. the computer slept): refresh the token, or ask the
// user to log in again in a pop-up, then resend the call. Its own callbacks and promises only see the
// outcome of the resend, so nothing is lost and the page doesn't reload.
var authresends = $.Deferred().resolve().promise();
$.ajaxPrefilter(function(opts, orig, jqxhr) {
    if(orig.authretried || !opts.url || opts.url.indexOf(apiuri) !== 0) {
	return;
    }
    var result = $.Deferred();
    jqxhr.done(function() { result.resolveWith(this, arguments); });
    jqxhr.fail(function(xhr) {
	var ctx = this, args = arguments;
	if(xhr.status != 401 || !refreshtoken()) {
	    result.rejectWith(ctx, args);
	    return;
	}
	(authdead ? loginagain() : freshtoken().catch(loginagain)).then(function() {
	    // one resend at a time, oldest first, so an older deck save can't land after a newer one
	    authresends = authresends.then(function() {
		return $.ajax($.extend({}, orig, {authretried: true, success: null, error: null, complete: null}))
		    .done(function() { result.resolveWith(ctx, arguments); })
		    .fail(function() { result.rejectWith(ctx, arguments); })
		    .catch($.noop);
	    });
	}, function() { result.rejectWith(ctx, args); });
    });
    result.promise(jqxhr); // $.ajax attaches success/error and the caller's .done/.then to this
});
// the "Your login has expired" box; one at a time, shared by every call waiting on it
var loginwait = null;
function loginagain() {
    if(!loginwait) {
	loginwait = $.Deferred();
	$('#loginmodal-status').text('');
	$('#loginmodal').css('display','block');
    }
    return loginwait.promise();
}
// its Log in button: a click, so the pop-up isn't blocked
function loginpopup() {
    var w = window.open(auth.getFQDNSignIn(), 'ootvlogin', 'width=480,height=680');
    $('#loginmodal-status').text(w ? 'Log in in the new window; this page carries on afterwards.'
				 : 'The login window was blocked. Allow pop-ups for this site and try again.');
}
function logincancel() {
    $('#loginmodal').css('display','none');
    if(loginwait) {
	loginwait.reject();
	loginwait = null;
    }
}
// the pop-up has stored the new tokens (finishloginpopup)
function loginpopupdone() {
    var olduser = auth.username;
    auth.username = auth.getLastUser();
    auth.signInUserSession = auth.getCachedSession();
    authdead = false;
    $('#loginmodal').css('display','none');
    if(olduser && auth.username != olduser) {
	logincancel();
	window.location = location.protocol + '//' + location.host + location.pathname; // logged in as someone else
	return;
    }
    if(loginwait) {
	loginwait.resolve();
	loginwait = null;
    }
}
// this page is the login pop-up, back from the login screen with ?code=
function isloginpopup() {
    try {
	return location.search.includes('code=') && window.opener && window.opener !== window
	    && window.opener.location.origin == location.origin && typeof window.opener.loginpopupdone == 'function';
    } catch(e) {
	return false;
    }
}
function finishloginpopup() {
    document.body.innerHTML = '<p style="padding:2em">Logging in&hellip;</p>';
    var popupauth = initCognitoSDK();
    popupauth.userhandler = {
	onSuccess: function() {
	    window.opener.loginpopupdone();
	    window.close();
	},
	onFailure: function(err) {
	    document.body.innerHTML = '<p style="padding:2em">Login failed: ' + htmlEncode(String(err)) + '<br>Close this window and try again.</p>';
	}
    };
    popupauth.parseCognitoWebResponse(location.href);
}

//**********************88     ACCOUNT STUFFF ****************88
function userinfo() {
  $.ajax({
      type: 'GET',
      url: apiuri+"/user",
      contentType: 'application/json',
      dataType: 'json',
      beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
      responseType: 'application/json',
      success: function(data) {
	  console.log(data);
	  cache_thing("user","data",data);
	  userinfocallback();
      },
      error: function(error) { console.log("Epic Fail: "+JSON.stringify(error)); }
  });
}
function userinfocallback() {
    var info = cache_thing("user","data");
    showloginfo(info);
    peektouchapply();
//    $('#userinfo-id').html("Uid: "+info.oracle[0].uid);
//    $('#userinfo-email').html(info.oracle[0].emails.join("<br />"));
//    $('#userinfo-joined').html(info.oracle[0].insert_date);
//    $('#userinfo-lists').html(info.oracle[0].deckcount);
    rendersettings();
//    $(".helloplace").replaceWith(hellotemplate.render({cognito: info.cognito, oracle: info.oracle[0]}));
    //	  $(".infoplace:first-child").before(hellotemplate.render({cognito: data.cognito, oracle: data.oracle[0]}));
    listdirfresh();
    if (("oracle" in cache_thing("user","data")) && ("groups" in cache_thing("user","data").oracle[0])) {
      $('.showonadmin').show();
    }
    updateviewbuttons();
    showmaintonly();
    applyviewdefaults();
    rendersavedsearches();
    applysearchdefault();
    applyfavoritegame();
    msgunread();
    applysavedtheme();
    adminwaitingopen();
}
// the name to show: the one saved on the user (firstname/lastname, editable on Settings, #21), else the login's
function username(user) {
    var o = user && ("oracle" in user) && user.oracle[0];
    var name = o ? [o.firstname, o.lastname].filter(function(n) { return n; }).join(' ') : '';
    return name || (user && user.cognito && user.cognito.name) || '';
}
// the menubar name: in full, and on phones (the .phonehide/.phoneonly swap) just the first name, so it fits;
// on a desktop window too narrow for the full menubar (fitmenubar) it drops to the first name as well
function showloginfo(user) {
    var full = username(user);
    var o = user && ("oracle" in user) && user.oracle[0];
    var first = (o && o.firstname) || full.split(/\s+/)[0];
    $('#loginfo').empty().append($('<span class="phonehide">').text(full), $('<span class="phoneonly">').text(first));
    patreonbadge();
    fitmenubar();
}
// the menu bar's Patreon badge (the user, 2026-11-23: "a visible badge as a reminder of the support (with a link
// to the patreon otherwise)"): a paid tier shows its name, filled (staff: the tier they picked, perkpatreon());
// anyone else, logged out included, gets the plain Patreon link. Both open our Patreon.
function patreonbadge() {
  var user = cache_thing("user","data");
  var p = perkpatreon(user && user.oracle && user.oracle[0]);
  var tier = p && p.tiers && p.tiers.length && (p.cents || 0) > 0 ? p.tiers[0] : null;
  $('#patreonbadge').toggleClass('supporter', !!tier)
    .attr('title', tier ? 'Thank you for supporting the Oracle on Patreon ('+tier+')' : 'Support the Oracle on Patreon')
    .find('.patreonbadgetext').text(tier || 'Patreon');
  // phones have no room beside the name: logged in, it's the first item of the name's menu instead
  $('li.patreonbadgeitem').toggleClass('loggedin', !!(user && user.oracle && user.oracle[0]));
  $('li.patreonmenuitem').toggleClass('supporter', !!tier).find('.patreonbadgetext').text(tier ? tier+' supporter' : 'Support us on Patreon');
}
// the menubar is one row of floats: while an item is pushed onto a second row, shorten it step by step:
// first name only, then the game logo without its name (as phones always show them)
function fitmenubar() {
    var bar = $('div.menubar');
    bar.removeClass('nameshort nogamename');
    if(narrowscreen()) {
        return;
    }
    var steps = ['nameshort', 'nogamename'];
    for(var i = 0; i < steps.length && menubarwraps(); i++) {
        bar.addClass(steps[i]);
    }
}
function menubarwraps() {
    var tops = $('div.menubar nav>ul>li:visible').map(function() { return this.getBoundingClientRect().top; }).get();
    return tops.length > 1 && Math.max.apply(null, tops) - Math.min.apply(null, tops) > 10;
}
$(window).on('resize', fitmenubar);
// menubar items change width as they fill in (result counts, view buttons), which can make room or take it
if(window.ResizeObserver) {
    $(function() {
        var observer = new ResizeObserver(fitmenubar);
        $('div.menubar nav>ul>li').each(function() { observer.observe(this); });
    });
}
function getuid() {
    return cache_thing("user","data").oracle[0].uid;
}
// signed in (or able to refresh the session), even before /user has answered
function signedin() {
    return auth.isUserSignedIn() || auth.getSignInUserSession().getRefreshToken().refreshToken!="";
}

//**********************88     LIST STUFFF ****************
// TODO: cache this better...
// the list someone asked to see (a shared link, a directory click) until it arrives. Loads behind the scenes
// (the first list in the directory, restored active lists) must not draw over it, whichever answers last.
// Stays set when the list can't be opened, so they don't replace "private or doesn't exist" either.
var listopening = null;
var listopencount = 0;   // counts those requests: a load that began before the latest one lost to it
function listsuperseded(listid) {
  return listopening !== null && listopening != listid;
}
// this list's cards just arrived: is it still the one to draw?
function liststale(listid) {
  return listsuperseded(listid) || $("#lastlistid").val() != listid;
}
// Directory changes this tab just made (new list, copy, remove). The server reads the directory through a DynamoDB
// index (owner-index3) that takes a moment to catch up after a write, and a directory read already out when a list is
// created answers without it: a new list showed, then vanished until the next reload (2026-11-03). So a directory read
// asked for while a change is in flight waits until it's done (listdirbusy, listdirwanted), and for LISTDIRLAGMS after
// a change every directory answer gets this tab's new lists added and its removed ones dropped (listdirapply).
var LISTDIRLAGMS = 60*1000;
var listdirbusy = 0, listdirwanted = false;
var listdirchanges = {};   // listid -> {at, item} for a list added, {at, removed: true} for one removed
function listdirstart() {
  listdirbusy++;
}
// the change is done: re-read the directory now if anything asked for it meanwhile (or reread is set)
function listdirdone(reread=false) {
  if(listdirbusy > 0) { listdirbusy--; }
  if(reread) { listdirwanted = true; }
  if(!listdirbusy && listdirwanted) {
    listdirwanted = false;
    listinfo();
  }
}
function listdirnote(listid, item=null) {
  listdirchanges[String(listid)] = item ? {"at": Date.now(), "item": item} : {"at": Date.now(), "removed": true};
}
function listdirapply(data) {
  if(!(data && data.lists && data.lists.Items)) { return data; }
  var now = Date.now();
  Object.keys(listdirchanges).forEach(function(id) {
    var change = listdirchanges[id];
    if(now - change.at > LISTDIRLAGMS) {
      delete listdirchanges[id];
      return;
    }
    var at = data.lists.Items.findIndex(function(l) { return String(l.listid) == id; });
    if(change.removed && at >= 0) {
      data.lists.Items.splice(at,1);
    } else if(!change.removed && at < 0) {
      data.lists.Items.unshift(change.item);
    }
  });
  return data;
}

// When this browser last read each list (listid) and the directory ('dir') from the server, kept with the lists in
// localStorage, so all its tabs share it. Within LISTFRESHMS of a read, a tab that opens or comes back to the front
// uses the stored copy instead of reading again: a deck built by opening cards in new tabs re-read the directory and
// every active deck on each one, some 10 calls a card (2026-11-12). Edits elsewhere still show within LISTFRESHMS.
var LISTFRESHMS = 15*1000;
function listfresh(key) {
  var t = (cache_thing("list","checked") || {})[String(key)];
  return !!t && Date.now() - t < LISTFRESHMS;
}
function listchecked(key) {
  var now = Date.now(), c = cache_thing("list","checked") || {};
  Object.keys(c).forEach(function(k) { if(now - c[k] > LISTFRESHMS) { delete c[k]; } });
  c[String(key)] = now;
  cache_thing("list","checked",c);
}
// the directory: the stored copy if it's fresh (listfresh), else read
function listdirfresh() {
  if(cache_thing("list","data") && listfresh('dir') && !listdirbusy) {
    listinfocallback();
    renderlisteditarea();
  } else {
    listinfo();
  }
}

// done: called once the list's data is in the cache (listid set)
function listinfo(listid=null,switchview=true,listoutput=null,done=null) {
  console.log(["listinfo",listid,switchview,listoutput]);
  if(!listid && listdirbusy) {
    // a list is being created or removed: read the directory once that's done (listdirdone)
    listdirwanted = true;
    return;
  }
  if(listid && switchview && !listoutput) {
    listopening = listid;
    listopencount++;
  }
  var openseen = listopencount, outranked = listsuperseded(listid);
  // exports (listoutput: text, Sun and Moon, PDF) skip the cache, so they never use a copy another computer has changed
  if(listid && !listoutput && cache_thing("list",listid) != null) {
	  console.log("cached");
	  if(!listsuperseded(listid)) {
	    listopening = null;
	    $("#lastlistid").val(listid);
	    renderlist(cache_thing("list",listid).list.Items[0],switchview,listoutput+(outputheaders?'':',noheaders'));
	  }
	  if(done) {
	    done();
	  }
	  listrevalidate(listid);
  } else {
    console.log("listinfo_ajax");
	  $.ajax($.extend(listrequest(listid), {
	    type: 'GET',
	    dataType: 'json',
	    responseType: 'application/json',
	    success: function(data) {
		    console.log(data);
		    listchecked(listid || 'dir');
		    if(listid) {
		      if((listunsaved(listid) || listdirty(listid)) && cache_thing("list",listid)) {
			// unsaved local edits are newer than the server's copy
			data = cache_thing("list",listid);
		      } else {
			listsetbase(listid,data.list.Items[0].list,data.list.Items[0].rev);
		      }
		      listsortdefault(data);
		      cache_thing("list",listid,data);
		      if(listoutput || (!outranked && openseen == listopencount)) {
			if(!listoutput) {
			  listopening = null;
			}
			$("#lastlistid").val(listid);
			renderlist(data.list.Items[0],switchview,listoutput+(outputheaders?'':',noheaders'));
		      }
		      renderlisteditarea();
		      if(done) {
			done();
		      }
          /*		    console.log('here');
		                if(data.list.Items[0].list.length > 0 && typeof(data.list.Items[0].totalcount) == "undefined") {
			              console.log('fixing');
			              // fix the counts if they don't exist by adding 0 of first card.
			              addlistitem(listid,data.list.Items[0].list[0].cardid,data.list.Items[0].list[0].printing,0);
			              renderlist(data.list.Items[0],false,listoutput);
		                } */
		    } else {
		      cache_thing("list","data",listdirapply(data));
		      listinfocallback();
          renderlisteditarea();
		    }
	    },
	    error: function(error) {
		    console.log("Epic Fail: "+JSON.stringify(error));
		    if(listid && switchview && !listoutput && (error.status == 403 || error.status == 404)) {
		      listunavailable();
		    }
		    if(listid && listoutput && listbatch) {
		      listfilefail("Couldn't load the list"+(error.status ? " ("+error.status+")" : ""));
		    }
	    }
	  }));
  }
}
// a list's GET: your own lists (and others' public ones) through /list; logged out, a public list through
// /publiclist, as a CORS simple request (no Content-Type or Authorization: it has no OPTIONS route)
// An unlisted list opened from its link: listid -> the code in that link (#share=), sent with each read and copy.
// In memory and in the address bar only.
var listsharecodes = {};
function listcodeparam(listid) {
  return listsharecodes[listid] ? "&code="+encodeURIComponent(listsharecodes[listid]) : "";
}
function listrequest(listid) {
  if(!listid || listloggedin()) {
    return {
      url: apiuri+"/list?uid="+getuid()+"&database="+database+(listid?"&listid="+listid+listcodeparam(listid):""),
      contentType: 'application/json',
      beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());}
    };
  }
  return {url: apiuri+"/publiclist?listid="+encodeURIComponent(listid)+listcodeparam(listid)};
}
function listloggedin() {
  var user = cache_thing("user","data");
  return !!(user && ("oracle" in user));
}
// the list is the logged-in user's own: in their directory, or owned by them (a list fetched before the
// directory loaded). Only then does the list view show editing tools (listheader, the card rows' ~listmine).
function listmine(listid) {
  if(!listid || !listloggedin()) {
    return false;
  }
  var rev = cache_thing("list","datareverse");
  if(rev && rev[listid] !== undefined) {
    return true;
  }
  var list = cache_thing("list",listid);
  return !!(list && list.list && list.list.Items[0] && list.list.Items[0].owner == getuid());
}
// Admin editing of someone else's list (docs/admin/admin-editing.md; ootv-search /list, lib/admin.js): an
// admin with list editing opens it read only, clicks Edit as admin, accepts the popup (listadminopen), and
// edits it under a banner until Stop editing or a reload. Every open and save is in the audit log.
// listid: {notify} for the lists being edited now; in memory only, never saved
var adminediting = {};
// the popup text's version, kept in the open's audit row: change it whenever the text changes
var ADMINEDITWARNING = '2026-11-01';
// may edit anyone's list in this game: the 'listedit' operation for this game or every game, or a site
// admin. A '*' in a game's own groups isn't enough (as ootv-search lib/admin.js listeditallowed)
function listeditpermission() {
  var user = cache_thing("user","data");
  var groups = user && user.oracle && user.oracle[0] && user.oracle[0].groups || {};
  if(Array.isArray(groups['*']) && groups['*'].includes('*')) {
    return true;
  }
  return [database,'*'].some(function(g) { return Array.isArray(groups[g]) && groups[g].includes('listedit'); });
}
// a site admin: groups['*'] holds '*' (as ootv-search lib/admin.js siteadmin)
function siteadminuser() {
  var user = cache_thing("user","data");
  var groups = user && user.oracle && user.oracle[0] && user.oracle[0].groups || {};
  return Array.isArray(groups['*']) && groups['*'].includes('*');
}
// Move to another account (site admins; POST /admin listmove, audited): the dialog is in useradmin.js,
// loaded on first use. Any list, yours too.
function listmoveopen(listid) {
  if(!siteadminuser()) {
    return;
  }
  if(window.useradminloaded) {
    listmovedialog(listid);
    return;
  }
  $.ajax({url: 'useradmin.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(function() { listmovedialog(listid); })
    .fail(function() { modal('Move list', '<span class="error">Could not load the admin page.</span>'); });
}
// someone else's list an admin may open for editing (ootv-search /list marks it adminedit)
function listadmincan(listid) {
  if(!listid || listmine(listid) || !listeditpermission()) {
    return false;
  }
  var list = cache_thing("list",listid);
  return !!(list && list.list && list.list.Items[0] && list.list.Items[0].adminedit);
}
// someone else's list an admin is editing now (accepted the popup)
function listadminedit(listid) {
  if(!adminediting[listid]) {
    return false;
  }
  // each save empties the list's cache until the refetch answers: still being edited in that gap
  return cache_thing("list",listid) ? listadmincan(listid) : listeditpermission();
}
// Edit as admin: the popup, then the open's audit row, then the edit controls
function listadminopen(listid) {
  var list = cache_thing("list",listid);
  var item = list && list.list && list.list.Items[0];
  if(!item || !listadmincan(listid)) {
    return;
  }
  var owner = htmlEncode(item.ownername || 'another player');
  var ispub = item.public === true || item.public === 'true';
  modal('Edit '+owner+'\'s list as an admin',
    '<div class="admineditwarning">'+
    '<p><b>This list belongs to '+owner+'.</b> It is '+(ispub ? 'shared publicly' : (item.unlisted ? '<b>unlisted</b>: only people its owner gave the link to normally see it' : '<b>private</b>: only its owner normally sees it'))+
    ', and it is their personal data.</p>'+
    '<ul><li>Only change it for a good reason: fixing a mistake the owner asked about, or moderating something that breaks the site\'s rules.</li>'+
    '<li>Everything you do, starting now, is recorded in the audit log under your name: opening it, and each change with the old and new values.</li>'+
    '<li>Changes save straight to their list. There is no undo, and you can\'t delete it or change its folder.</li>'+
    '<li>Don\'t copy or pass on what\'s in a private list.</li></ul>'+
    '<p><label><input type="checkbox" id="adminnotify" checked> Email the owner that an admin changed their list</label>'+
    ' <span class="admineditnote">(at most once an hour; you can change this while editing)</span></p>'+
    '<p><button type="button" class="button" onclick="listadminaccept(\''+listid+'\'); return false;">I understand, edit it</button> '+
    '<button type="button" class="button gray" onclick="nomodal(); return false;">Cancel</button> <span class="admineditstatus"></span></p>'+
    '</div>');
}
function listadminaccept(listid) {
  var notify = $('#adminnotify').prop('checked');
  $('.admineditstatus').text('Opening...');
  $.ajax({
    type: "GET",
    url: apiuri+"/list?uid="+getuid()+"&database="+database+"&listid="+listid+"&action=adminopen&warning="+ADMINEDITWARNING+"&notify="+(notify ? 1 : 0),
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());}
  }).done(function() {
    adminediting[listid] = {notify: notify};
    nomodal();
    activatelist(listid); // straight into editing: cards add from search, and it redraws the list with the edit controls
  }).fail(function(xhr) {
    $('.admineditstatus').text('Could not open it: '+((xhr.responseJSON && xhr.responseJSON.error) || xhr.status));
  });
}
// Stop editing: back to read only (and off the active lists). Card edits save after a wait (listedited) and
// the save needs the admin edit still on, so any waiting go now and this finishes once they're in
// (listinfoupdate); a save that fails leaves the banner up, and retries
function listadminstop(listid) {
  if(adminediting[listid] && listunsaved(listid)) {
    adminediting[listid].stopping = true;
    $('#resultlist .listadminstop').prop('disabled',true).text('Saving...');
    if(updatepending[listid]) {
      savecallback();
    }
    return;
  }
  delete adminediting[listid];
  if(activelists.indexOf(listid) > -1) {
    deactivatelist(listid);
  }
  listadminredraw(listid);
}
function listadminnotify(listid, on) {
  if(adminediting[listid]) {
    adminediting[listid].notify = !!on;
  }
}
function listadminredraw(listid) {
  var list = cache_thing("list",listid);
  if(list && list.list && list.list.Items[0] && $("#lastlistid").val() == listid) {
    renderlist(list.list.Items[0],false);
    renderlisteditarea();
  }
}
// the list's cards and details can be changed: your own, or as an admin
function listeditable(listid) {
  return listmine(listid) || listadminedit(listid);
}
// an active list's details for the active lists bar and the card controls: the directory's item, or for
// someone else's list being edited as an admin (not in your directory) its loaded item. listdata: the loaded list.
function activelistmeta(listid) {
  var dir = cache_thing("list","data"), rev = cache_thing("list","datareverse");
  var cached = cache_thing("list",listid);
  var list = (dir && rev && rev[listid] !== undefined) ? dir.lists.Items[rev[listid]] :
      (cached && cached.list && cached.list.Items[0] ? $.extend({}, cached.list.Items[0]) : {'listid': listid, 'name': 'List '+listid});
  if(cached) {
    list.listdata = cached;
  }
  return list;
}
// a #listid link while the list and its cards load: the list view at once, not the start page under it
// (shared deck links looked broken: the About page showed for seconds first)
function listloading() {
  $('#resultlist').html('<div class="randarea">Loading the list…</div>');
  showviewkeepurl('resultlist');
}
// a #listid link to a list that's private, deleted or never existed (the API answers all three alike)
function listunavailable() {
  $('#resultlist').html('<div class="randarea">This list is private or doesn\'t exist.'+
    (listloggedin() ? '' : ' If it\'s yours, log in to see it.')+'</div>');
  showviewkeepurl('resultlist');
}
function listsortdefault(data) {
  if(data.list.Items[0].sort == undefined) {
    data.list.Items[0].sort = data.list.Items[0].type == 'deck' ? 'deck' : '';
  }
}
// edits not saved yet, or a save on its way: the local copy is newer than the server's
var listsaving = {};
function listunsaved(listid) {
  return !!(updatepending[listid] || listsaving[listid]);
}
// The cached copy is in localStorage, shared by every tab, but updatepending is this tab's: without this mark
// another tab's refetch replaced a copy with edits waiting to save, and the save then wrote the old cards over
// the server's. Every edit stamps it (any tab), a save that went through clears its own stamp. A tab closed
// before saving leaves one behind, so it runs out.
var LISTDIRTYMS = 3*60*1000;
function listdirtymark(listid) {
  cache_thing("listdirty",listid,Date.now());
}
function listdirty(listid) {
  var at = cache_thing("listdirty",listid);
  return !!at && Date.now() - at < LISTDIRTYMS;
}
// The server's copy local edits started from: when another computer saved first (409), the cards are
// merged three ways, so both computers' changes are kept.
function listsetbase(listid,list,rev) {
  cache_thing("listbase",listid,{"rev": rev || 0, "list": list});
}
function listmerge(listid,server) {
  var local = cache_thing("list",listid);
  var base = cache_thing("listbase",listid);
  if(!(server && server.Items && server.Items[0]) || !(local && local.list && local.list.Items && local.list.Items[0])) {
    return;
  }
  var key = function(c) { return c.cardid+'/'+(c.printing||0)+'/'+(c.foil||''); };
  var qty = function(list) {
    var q = {};
    (list || []).forEach(function(c) { q[key(c)] = (q[key(c)] || 0) + parseInt(c.quantity); });
    return q;
  };
  // no base (cached before this version): this computer's copy wins, as saves used to
  var lq = qty(local.list.Items[0].list), bq = base ? qty(base.list) : lq, sq = qty(server.Items[0].list);
  var merged = [], seen = {};
  // the server's order first, then cards only this computer added; each count is the server's plus this computer's change
  server.Items[0].list.concat(local.list.Items[0].list).forEach(function(c) {
    var k = key(c);
    if(seen[k]) {
      return;
    }
    seen[k] = 1;
    var n = base ? (sq[k] || 0) + (lq[k] || 0) - (bq[k] || 0) : (lq[k] || 0);
    if(n > 0) {
      merged.push(listentry(c.cardid, c.printing || 0, n, c.foil));
    }
  });
  console.log("list changed elsewhere, merged: "+listid);
  // the 409's copy is the bare item: keep what /list adds for this reader, or an admin's merged save is refused
  ['ownername','adminedit'].forEach(function(f) {
    if(local.list.Items[0][f] !== undefined) {
      server.Items[0][f] = local.list.Items[0][f];
    }
  });
  var data = {"list": server};
  listsortdefault(data);
  listsetbase(listid,server.Items[0].list,server.Items[0].rev);
  data.list.Items[0].list = merged;
  listcounts(data);
  cache_thing("list",listid,data);
  $('#list_modified\\:'+listid).text("Merged with changes from another computer");
  if($("#lastlistid").val() == listid) {
    renderlist(data.list.Items[0],false,null+(outputheaders?'':',noheaders'));
  }
  renderlisteditarea();
  refreshactivelistviews();
  // save the merged cards soon
  listdirtymark(listid);
  updatepending[listid] = 1;
  clearTimeout(savetimeout);
  savetimeout = setTimeout(savecallback,1000);
}
// A list shown from its cached copy: fetch the server's copy behind it, and if another computer changed
// the list (#337), cache it and redraw what shows it. Local edits not yet saved win.
function listrevalidate(listid) {
  if(listfresh(listid)) {
    return;
  }
  $.ajax($.extend(listrequest(listid), {
    type: 'GET',
    dataType: 'json',
    success: function(data) {
      listchecked(listid);
      var cached = cache_thing("list",listid);
      if(listunsaved(listid) || listdirty(listid) || !cached || !(data && data.list && data.list.Items && data.list.Items[0])) {
        return;
      }
      listsortdefault(data);
      listsetbase(listid,data.list.Items[0].list,data.list.Items[0].rev);
      if(JSON.stringify(data.list.Items[0]) == JSON.stringify(cached.list.Items[0])) {
        return;
      }
      console.log("list changed elsewhere: "+listid);
      cache_thing("list",listid,data);
      if($("#lastlistid").val() == listid) {
        renderlist(data.list.Items[0],false,null+(outputheaders?'':',noheaders'));
      }
      renderlisteditarea();
      refreshactivelistviews();
    },
    error: function(error) { console.log("list refresh failed: "+listid); }
  }));
}
// back on this tab (maybe after editing on another computer): refresh the directory and the lists in use.
// A tab left on screen checks its lists every 30s too (polling 'visible': no directory), for two windows side
// by side, and every tab checks them hourly ('hourly'), even in the background.
var listsrevalidated = 0;
function listsrevalidate(polling) {
  if((document.hidden && polling !== 'hourly') || !refreshtoken() || !cache_thing("list","data") || Date.now() - listsrevalidated < 5*1000) {
    return;
  }
  listsrevalidated = Date.now();
  if(polling !== 'visible' && polling !== 'hourly') {
    listdirfresh();
  }
  var ids = activelists.slice();
  var shown = $("#lastlistid").val();
  if(shown && ids.indexOf(shown) < 0) {
    ids.push(shown);
  }
  ids.forEach(function(listid) {
    if(cache_thing("list",listid)) {
      listrevalidate(listid);
    }
  });
}
document.addEventListener('visibilitychange', listsrevalidate);
window.addEventListener('focus', listsrevalidate);
// The 30s check stops after LISTIDLEMS with no input on the page: a tab left on screen read its lists all day
// (2026-11-21: one tab, 2 lists, 7,295 calls). The first input after that checks at once.
var LISTIDLEMS = 5*60*1000;
var listlastinput = Date.now();
function listinputseen() {
  var was = listlastinput;
  listlastinput = Date.now();
  if(listlastinput - was > LISTIDLEMS) {
    listsrevalidate('visible');
  }
}
['pointerdown','pointermove','keydown','wheel','touchstart','scroll'].forEach(function(ev) {
  window.addEventListener(ev, listinputseen, {passive: true, capture: true});
});
setInterval(function() {
  if(Date.now() - listlastinput < LISTIDLEMS) {
    listsrevalidate('visible');
  }
}, 30*1000);
setInterval(function() { listsrevalidate('hourly'); }, 60*60*1000);

// failed: called if the update doesn't go through
function listinfoupdate(listid,field,value,failed=null) {
  // valid fields:
  //     name=text, notes=text, public=t/f, type=short text, list = JSON.stringify(data)
  //   for the first 4, just do on change
  //   for the list, periodically do an update if stuff has changed to decrease traffic (have some sort of unsaved/saving/saved area)
  // TODO: rethink calling listinfo.. that might overwrite pending stuff?   or wait.. that's not the actual list..  might be ok
  //    either way, we need to trap pulling new list info if we have pending updates.
  // TODO:   when listinfoupdate is called, and lastmod is newer than what we have and we have a list, force update or dump cache
  var message_status = $('#list_modified\\:'+listid);
  // POSTed as a JSON body, not a GET query: a big list (an imported collection) is longer than API Gateway
  // takes in a URL, and the save never reached the server (ootv-claude issues/ootv-search/PROBLEMS.md #26)
  var params = {"uid": String(getuid()), "database": database, "listid": String(listid), "updatefield": field, "updatevalue": String(value)};
  if(listadminedit(listid)) {
    // someone else's list, opened as an admin (listadminopen); the server audits each save
    params.adminedit = "1";
    params.notify = adminediting[listid].notify ? "1" : "0";
  }
  console.log(["listinfoupdate",listid,field,String(value).length+" chars"]);
  var cachedlist = cache_thing("list",listid);
  var dirtysent = cache_thing("listdirty",listid);
  if(field == 'list') {
    listsaving[listid] = (listsaving[listid] || 0) + 1;
    if(cachedlist && cachedlist.list && cachedlist.list.Items && cachedlist.list.Items[0]) {
      // save over the version these edits started from; another computer's save since gets a 409 (#337)
      params.baserev = String(cachedlist.list.Items[0].rev || 0);
    }
  }
  $.ajax({
	  type: "POST",
	  url: apiuri+"/list",
	  data: JSON.stringify(params),
	  contentType: 'application/json',
	  dataType: 'json',
	  beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
	  responseType: 'application/json',
	  success: function(status) {
      if(field == 'list' && status && status.rev) {
        listsetbase(listid,JSON.parse(value),status.rev);
        var saved = cache_thing("list",listid);
        if(saved && saved.list && saved.list.Items && saved.list.Items[0]) {
          saved.list.Items[0].rev = status.rev;
          cache_thing("list",listid,saved);
        }
      }
      //message_status.show();
      message_status.text("List Updated");
      //hide the message
      setTimeout(function(){message_status.text(formatdateshort(new Date())).attr('title','Modified '+formatdate(new Date()))},3000);
	    //            setTimeout(function(){message_status.hide()},3000);
	    $("#list_prev_"+field).text(value);
	    if($("#importlistid").length) {
		    listid = $("#importlistid").val();
		    erasemodal();
      }
      if(field == 'list' && (updatepending[listid] || cache_thing("listdirty",listid) != dirtysent)) {
        // edited again while this save was in flight (here or in another tab): keep the newer local copy, the next save sends it
        console.log("keep listid cache, edits pending:"+listid);
        return;
      }
      if(field == 'list') {
        cache_thing("listdirty",listid,null,true);
      }
      if(field == 'list' && status && status.rev && cache_thing("list",listid)) {
        // the stored copy is what was just saved, at the server's new rev: keep it; only the directory's counts and
        // dates need reading (it read the list again too, a GET after every save)
        listchecked(listid);
        listinfo();
        return;
      }
      console.log("clear listid cache:"+listid);
		    cache_thing("list",listid,null,true); //TODO  we might seed the cache..  but we get no verification that it took.  DynamoDB has no guarantee it's fresh, so might blow cache here.
        listinfo();
		    listinfo(listid,false);
	    //}
	  },
	  error: function(status) {
	    console.log(status);
	    if(field == 'list' && status.status == 409 && status.responseJSON && status.responseJSON.list) {
		listmerge(listid,status.responseJSON.list);
		return;
	    }
	    // say so: a failed save used to leave no trace on screen (PROBLEMS.md #26)
	    var why = (status.responseJSON && status.responseJSON.error) || status.statusText || 'no answer';
	    message_status.html('<span class="error">Not saved'+(failed ? ', will retry' : '')+'</span>')
		.attr('title','Saving '+field+' failed ('+(status.status || 'network')+'): '+why);
	    if(failed) {
		failed();
	    }
	    if(adminediting[listid] && adminediting[listid].stopping) {
		$('#resultlist .listadminstop').text('Not saved, retrying...');
	    }
	  }
  }).always(function() {
    if(field == 'list' && !--listsaving[listid]) {
      delete listsaving[listid];
    }
    if(adminediting[listid] && adminediting[listid].stopping && !listunsaved(listid)) {
      listadminstop(listid);
    }
  });
}

// ***********************  directory view and sort **************
// view: 'table' (detailed list) or 'cards'; phones default to cards. sort: {field, desc}, default newest modified first.
// Both are kept per browser (not per game) in localStorage.
var dirsortdefaults = {'modified': true, 'created': true, 'name': false, 'listid': false, 'type': false};
var dirsortlabels = {'modified': 'Last Modified', 'created': 'Created', 'name': 'Name', 'listid': 'Id', 'type': 'Type'};
function dirviewstate() {
  var view = cache_session("dirview");
  return (view == 'table' || view == 'cards') ? view : (narrowscreen() ? 'cards' : 'table');
}
function dirsortstate() {
  var sort = cache_session("dirsort");
  return (sort && dirsortdefaults.hasOwnProperty(sort.field)) ? sort : {'field': 'modified', 'desc': true};
}
function setdirview(view) {
  cache_session("dirview",view);
  renderdirectory();
}
// pick a sort field; picking the current one again flips the direction (like the search sort)
function setdirsort(field) {
  var sort = dirsortstate();
  if(sort.field == field) {
    sort.desc = !sort.desc;
  } else {
    sort = {'field': field, 'desc': dirsortdefaults[field]};
  }
  cache_session("dirsort",sort);
  renderdirectory();
}
function dirsortkey(list,field) {
  switch(field) {
    case 'modified': return Date.parse(list.modified || list.createdate) || 0;
    case 'created':  return Date.parse(list.createdate) || 0;
    case 'type':     return (listtypes[list.type] || list.type || '').toLowerCase();
    case 'legality': return (list.legality || '').replace(/&nbsp;/g," ").trim().toLowerCase();
    default:         return String(list[field] || '').trim().toLowerCase();
  }
}
// a sorted copy: the cached array's order backs the "datareverse" index, so it is never reordered
function sortlists(lists,sort) {
  var dir = sort.desc ? -1 : 1;
  var cmp = function(a,b) { return typeof a == 'number' ? a-b : a.localeCompare(b,undefined,{numeric: true}); };
  return lists.slice().sort(function(a,b) {
    var ka = dirsortkey(a,sort.field), kb = dirsortkey(b,sort.field);
    // lists with no name/legality go last whichever way it's sorted
    if(ka === '' || kb === '') {
      if(ka !== kb) { return ka === '' ? 1 : -1; }
    } else if(ka !== kb) {
      return dir*cmp(ka,kb);
    }
    // ties: newest modified first, then name
    return cmp(dirsortkey(b,'modified'),dirsortkey(a,'modified')) || cmp(dirsortkey(a,'name'),dirsortkey(b,'name'));
  });
}
// a list's Count in the directory: the copies per deck from its summary (listsummarysave), "40/40 (80 total)"
// (L5R: dynasty/fate; Pre-Game counts only in the total, as in the public listing), with a red Illegal when the
// deck breaks its construction rules, its cards being legal in its format among them; the total alone for a list drawn before summaries were saved, or one deck
function dircount(list) {
  var total = parseInt(list.totalcount) || 0;
  if(!total) {
    return '';
  }
  return deckcounthtml((list.summary || {}).decks || [], total, list.summary && list.summary.buildbad)+deckbuildownmark(list)+
    (list.type == 'deck' ? '<span class="similarslot" data-list="'+parseInt(list.listid)+'">'+similarbadge(dirsimilar(list.listid), list.listid, true)+'</span>' : '');
}
// a list's count in the Active Lists bar, as the directory's but live: the decks from its last draw (liststats; every edit
// redraws), else its saved summary. Decks that don't add up to the total (a stale summary, cards still loading): the total alone
var listdeckdrawn = {}; // listid: the summary's decks from the last liststats
function activelistcount(list) {
  var item = list.listdata.list.Items[0];
  var total = parseInt(item.totalcount) || 0;
  var live = activelistcheck(list.listid, item);
  var decks = (live && live.decks) || listdeckdrawn[list.listid] || (item.summary || list.summary || {}).decks || [];
  var sum = decks.reduce(function(t,d) { return t + d.copies; }, 0);
  return deckcounthtml(sum == total ? decks : [], total, false, live);
}
// A deck's live check for the Active Lists bar, from its cached cards, redone on every edit (renderlisteditarea), so it
// shows while cards go in from search: the count green or red by the deck construction rules (deckbuildcheck, as the
// deck's header; no legality: the arc /cardslegal infers, listbuildinferred's way), and a shield for its cards'
// legality (/cardslegal, kept in liststatslegalcache): green all legal in its legality, red some not, grey no legality
// chosen. null (the bar as before) for a list that isn't a deck, has no cards, or has cards not loaded yet.
var activelegalwait = {}; // listid: the timer before its /cardslegal, so a run of clicks asks once
function activelistcheck(listid, item) {
  if(!(item.type == 'deck' || !item.type) || !Array.isArray(item.list)) {
    return null;
  }
  var entries = item.list.filter(function(e) { return e.cardid > 0 && (parseInt(e.quantity) || 0) > 0; });
  if(!entries.length || entries.some(function(e) { return !cache_card_is(e.cardid); })) {
    return null;
  }
  var listdata = entries.map(function(e) {
    var card = cache_card_fetch(e.cardid);
    card.listprinting = e.printing;
    card.listquantity = e.quantity;
    card.listfoil = e.foil || '';
    return card;
  });
  gamepicklist(listdata, listid);
  var decksort = (databasesort[database] || {}).deck;
  if(decksort) { listdata.sort(decksort); }
  var cards = listdata.map(function(c) { return {"card": c, "qty": parseInt(c.listquantity) || 0}; });
  var deckfield = liststatsdeckfield();
  var plain = function(v) { return (Array.isArray(v) ? v.join(', ') : String(v || '')).replace(/&nbsp;/g,' ').trim(); };
  var deckkey = function(c) { return deckfield ? (plain(gamepicked(c.card, deckfield)) || 'Other') : ''; };
  var decks = [];
  cards.forEach(function(c) {
    var k = deckkey(c), d = decks.filter(function(d) { return d.name == k; })[0];
    if(!d) { decks.push(d = {"name": k, "copies": 0}); }
    d.copies += c.qty;
  });
  var size = function(name) { return (decks.filter(function(d) { return d.name.toLowerCase() == name; })[0] || {}).copies || 0; };
  var format = item.legality ? String(item.legality).replace(/&nbsp;/g,' ').trim() : '';
  var ids = cards.map(function(c) { return c.card.cardid; }).sort(function(a,b) { return a - b; }).join(',');
  var key = format+'|'+(format ? '' : (item.name || '')+'|'+size('fate')+'|'+size('dynasty')+'|')+ids;
  var legal = liststatslegalcache[key];
  if(!legal) {
    clearTimeout(activelegalwait[listid]);
    activelegalwait[listid] = setTimeout(function() {
      var data = {table: database, cardids: ids};
      if(format) { data.format = format; } else { data.name = item.name || ''; data.fatecount = size('fate'); data.dynastycount = size('dynasty'); }
      $.ajax({url: apiuri+'/cardslegal', type: 'POST', data: data, dataType: 'json',
	success: function(r) { liststatslegalcache[key] = r; renderlisteditarea(); }});
    }, 700);
  }
  var meta = $.extend({}, item);
  var inferred = legal && !format && legal.inferred ? legal.inferred : '';
  if(inferred) { meta.legality = inferred; }
  var build = deckbuildcheck(cards, meta, deckkey, inferred || undefined);
  return {"decks": decks, "build": build, "format": format, "legal": legal};
}
// the live check's marks after the count (activelistcheck): a # green when the deck meets its construction rules, red
// with the broken ones in its hover when not (none for a game with no rules); then the legality shield
function activelistmark(icon, cls, title) {
  return ' <span class="activemark '+cls+'" title="'+noteattr(title)+'" aria-label="'+noteattr(title)+'"><svg class="feather"><use xlink:href="res/feather-sprite.svg#'+icon+'"></svg></span>';
}
function activelistmarks(live) {
  var out = '';
  if(live.build && !live.build.norules) {
    var problems = live.build.problems;
    out = activelistmark('hash', problems.length ? 'activemarkbad' : 'activemarkok', problems.length ?
      'Breaks the deck construction rules:\n'+problems.map(function(p) { return p.label+': '+p.text; }).join('\n') : 'Meets the deck construction rules');
  }
  var legal = live.legal, icon = 'shield', cls = 'activemarknone', title;
  if(!legal) {
    title = 'Checking the cards\' legality…';
  } else if(live.format && legal.illegal) {
    if(legal.illegal.length) {
      icon = 'shield-off';
      cls = 'activemarkbad';
      title = 'Not legal in '+live.format+': '+legal.illegal.map(function(c) { return c.title; }).join(', ');
    } else {
      cls = 'activemarkok';
      title = 'Every card is legal in '+live.format;
    }
  } else {
    title = (live.format ? live.format+' isn\'t checked. ' : 'No legality chosen. ')+
      'Every card is legal for: '+(legal.cardslegal && legal.cardslegal.length ? legal.cardslegal.join(', ') : 'none');
  }
  return out+activelistmark(icon, cls, title);
}
// the mon before a list's name in the directory: its summary's clan (the first Stronghold's, listsummarysave)
function dirmon(list) {
  return list.summary && list.summary.clan ? clanmon(list.summary.clan) : '';
}
// live: the Active Lists bar's check (activelistcheck): its marks after the count (activelistmarks)
function deckcounthtml(decks, total, buildbad, live) {
  decks = decks.filter(function(d) { return !/^pre-?game$/i.test(d.name); });
  var text = decks.length > 1 ? decks.map(function(d) { return d.copies; }).join('/')+' ('+total+' total)' : total+' card'+(total == 1 ? '' : 's');
  var title = decks.length > 1 ? decks.map(function(d) { return (d.name || 'Other')+' '+d.copies; }).join(', ') : '';
  return '<span'+(title ? ' title="'+noteattr(title)+'"' : '')+'>'+text+'</span>'+
    (live ? activelistmarks(live) : '')+
    (buildbad ? ' <span class="dirillegal" title="Breaks the deck construction rules">Illegal</span>' : '');
}
// the list view keeps the directory's Count current: after drawing one of my lists' stats (a deck's after
// its cards' legality too, liststatslegal), saves its copies per deck and the construction check as the list's summary (ootv-search /list updatefield=summary; doesn't
// touch modified), when they changed. An admin editing the list saves it too (audited, the owner isn't emailed):
// its owner may never open it again, and the public listing's Illegal reads the summary.
function listsummarysave(listid, summary) {
  var asadmin = listadminedit(listid);
  if(!listid || !(listmine(listid) || asadmin)) {
    return;
  }
  var cached = cache_thing("list",listid);
  var item = cached && cached.list && cached.list.Items && cached.list.Items[0];
  if(!item || JSON.stringify(item.summary || null) == JSON.stringify(summary)) {
    return;
  }
  var store = function() {
    item.summary = summary || undefined;
    var dir = cache_thing("list","data"), rev = cache_thing("list","datareverse");
    if(dir && rev && rev[listid] !== undefined) {
      dir.lists.Items[rev[listid]].summary = summary || undefined;
    }
  };
  $.ajax({
    type: "GET",
    url: apiuri+"/list?uid="+getuid()+"&database="+database+"&listid="+listid+"&updatefield=summary&updatevalue="+encodeURIComponent(summary ? JSON.stringify(summary) : '')+(asadmin ? "&adminedit=1" : ""),
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: store,
    error: function(status) { console.log(["listsummarysave", listid, status]); }
  });
}
function renderdirectory() {
  var dir = cache_thing("list","data");
  if(!dir || !dir.lists) { return; }
  var view = dirviewstate(), sort = dirsortstate();
  var path = dirpath();
  var ctx = {"pdfallowed": pdfallowed(), "snm": snmallowed(), "folderoptions": folderoptions, "dircount": dircount, "dirmon": dirmon};
  applyfolderselect();
  var listtemplate = $.templates(view == 'cards' ? "#template-listcards" : "#template-lists");
  var foldertemplate = $.templates(view == 'cards' ? "#template-dirfoldercard" : "#template-dirfolderrow");
  // the open folder's subfolders (by name), each with every folder under it (tree: shown as far as it's
  // expanded, see applydirtree), then its lists (in the directory sort). depth counts from the open folder.
  var pathdepth = path ? path.split('/').length : 0;
  var folderitem = function(folder) {
    var counts = foldercounts(folder);
    return {"folder": folder, "name": foldername(folder), "lists": counts.lists, "folders": counts.folders,
            "depth": folder.split('/').length - pathdepth - 1};
  };
  var subfolders = folderchildren(path).map(function(folder) {
    var item = folderitem(folder);
    item.tree = foldertree(folder).map(folderitem);
    return item;
  });
  // the table draws the tree as rows after its folder; a folder card holds its own
  var folderrows = view == 'cards' ? subfolders : subfolders.reduce(function(rows,item) { return rows.concat([item],item.tree); },[]);
  var lists = sortlists(dir.lists.Items.filter(function(list) { return listfolder(list) == path; }),sort);
  var html = foldertemplate.render(folderrows) + listtemplate.render(lists,ctx);
  if(!subfolders.length && !lists.length && path) {
    html += '<div class="directorylistitem dirempty"><div class="randarea">'+emptyfolderhelp(path)+'</div></div>';
  }
  $("#dirpathbar").html($.templates("#template-dirpath").render({"path": path, "parent": folderparent(path), "crumbs": foldercrumbs(path)})).show();
  $(".directorylistitem").remove();
  if(view == 'cards') {
    $("#directorycards").html($.templates("#template-listnewcard").render({})+html).show();
    $("#directorytable").hide();
  } else {
    $("#directorycards").empty().hide();
    $(html).insertAfter(".directorylistheader");
    $("#directorytable").show();
  }
  applydirtree();
  updatedirbuttons();
  //acknowledgement message
  $('#resultdir [contenteditable=true][id^="list_"], #resultdir .dirlistname').blur(function(){
    var field_userid = $(this).attr("id").split(/:/) ;
    // notes keep their line breaks
    var value = field_userid[0] == 'list_notes' ? editortext(this) : $(this).text() ;
	  //TODO:   update value
	  if($("#list_prev_"+field_userid[0].replace('list_','')+'\\:'+field_userid[1]).text() != value) {
	    //console.log($("#list_prev_"+field_userid[0].replace('list_','')+'\\:'+field_userid[1]).text());
	    console.log(field_userid);
	    listinfoupdate(field_userid[1],field_userid[0].replace('list_',''),value);
	  }
  });
  activelists.forEach(function(listid) {
    showlisttoggle(listid,true);
  });
}

// The text of a contenteditable box with its line breaks. Browsers store a typed Enter as a newline
// (white-space: pre-wrap), a <br>, or a new <div> line, and a blank line as <div><br></div>.
function editortext(el) {
  var out = '';
  (function walk(node) {
    node.childNodes.forEach(function(n) {
      if(n.nodeType == 3) {
        out += n.nodeValue;
      } else if(n.nodeName == 'BR') {
        out += '\n';
      } else {
        var block = /^(DIV|P)$/.test(n.nodeName);
        if(block && out && !out.endsWith('\n')) { out += '\n'; }
        walk(n);
        if(block && !out.endsWith('\n')) { out += '\n'; }
      }
    });
  })(el);
  return out.replace(/\n+$/,'');
}
// List names in the directory: a click or tap opens the list; a long press (or the pencil, shown with a mouse)
// edits the name in place. Enter or leaving the name saves it (the blur handler in renderdirectory), Escape undoes.
var dirnamepress = null;
function dirnameedit(el) {
  var name = $(el).closest('.directorylistitem').find('.dirlistname')[0];
  $(name).attr('contenteditable','true').focus();
  var range = document.createRange();
  range.selectNodeContents(name);
  var sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}
$(document).on('pointerdown', '#resultdir .dirlistname:not([contenteditable=true])', function(e) {
  if(e.button > 0) { return; }
  var el = this;
  clearTimeout(dirnamepress && dirnamepress.timer);
  dirnamepress = {x: e.clientX, y: e.clientY, long: false};
  dirnamepress.timer = setTimeout(function() { dirnamepress.long = true; dirnameedit(el); }, 500);
});
$(document).on('pointermove', function(e) {
  if(dirnamepress && !dirnamepress.long && Math.hypot(e.clientX - dirnamepress.x, e.clientY - dirnamepress.y) > 10) {
    clearTimeout(dirnamepress.timer);
    dirnamepress = null;
  }
});
$(document).on('pointerup pointercancel', function() {
  if(dirnamepress) { clearTimeout(dirnamepress.timer); }
});
$(document).on('click', '#resultdir .dirlistname', function() {
  var press = dirnamepress;
  dirnamepress = null;
  if($(this).attr('contenteditable') == 'true' || (press && press.long)) { return; }  // editing: the click places the caret
  listinfo(String($(this).data('list')),true);
});
// the list actions (grid) menu (directory and list view header) is placed against the window, so the scrolling directory (phones) can't clip it,
// opens upward when there's no room below, and rightward when there's no room to its left (a button at the left of the row: the
// list view header's, which on a phone ran off the screen's left edge)
$(document).on('click', '#resultdir .dirmenucell nav > ul > li, #resultlist .dirmenucell nav > ul > li', function() {
  var li = this, ul = $(li).children('ul');
  var r = li.getBoundingClientRect();
  ul.css({'position': 'fixed', 'top': r.bottom, 'left': 'auto', 'right': window.innerWidth - r.right});
  requestAnimationFrame(function() {
    var w = ul.outerWidth(), margin = 4;
    if(r.right - w < margin) {
      ul.css({'left': Math.max(margin, Math.min(r.left, window.innerWidth - w - margin)), 'right': 'auto'});
    }
    var h = ul.outerHeight();
    if(r.bottom + h > window.innerHeight && r.top - h >= 0) {
      ul.css('top', r.top - h);
    }
  });
});
// with a mouse, a click opens or closes a grid menu (touch already toggles menus, see menutap); a click on
// an item or anywhere else closes it
$(document).on('click', function(e) {
  if(lastpointertype != 'mouse') {
    return;
  }
  var li = $(e.target).closest('#resultdir .dirmenucell nav > ul > li, #resultlist .dirmenucell nav > ul > li');
  var open = li.length && !$(e.target).closest('ul.dirlistmenu').length && !li.hasClass('menuopen');
  $('#resultdir .dirmenucell li.menuopen, #resultlist .dirmenucell li.menuopen').removeClass('menuopen');
  if(open) {
    li.addClass('menuopen');
  }
});
// a press anywhere on a list's card or table row that isn't one of its controls opens the list
$(document).on('click', '#directorycards [id^="listitem_"], #directorytable [id^="listitem_"]', function(e) {
  if($(e.target).closest('select, .ts-wrapper, button, a, input, nav, [contenteditable=true], .dircardnotes, .dirnotes, .dirlistname, .dirdraghandle').length) { return; }
  listinfo(this.id.replace('listitem_',''),true);
});
$(document).on('contextmenu', '#resultdir .dirlistname:not([contenteditable=true])', function(e) {
  if(dirnamepress) { e.preventDefault(); }   // the long press is a rename, not the browser's menu
});
$(document).on('keydown', '#resultdir .dirlistname[contenteditable=true]', function(e) {
  if(e.key == 'Enter') {
    e.preventDefault();
    this.blur();
  } else if(e.key == 'Escape') {
    $(this).text($(document.getElementById(this.id.replace('list_name','list_prev_name'))).text());
    this.blur();
  }
});
$(document).on('blur', '#resultdir .dirlistname', function() {
  $(this).removeAttr('contenteditable');
});

// ***********************  directory folders **************
// A list's folder is its "folder" field: a path like "Tournament/2026" ('' or missing = top level).
// The directory shows one folder at a time (dirpath, kept per browser and game), with a path bar to go back up.
// Folders are saved in the user's settings[database].folders, so empty ones last; a folder named only by
// a list's path shows too. Folder names can't contain "/".
function listfolder(list) {
  return String(list.folder || '').trim();
}
function foldername(folder) {
  return folder.split('/').pop();
}
function folderparent(folder) {
  return folder.split('/').slice(0,-1).join('/');
}
function foldercmp(a,b) {
  return a.localeCompare(b,undefined,{numeric: true, sensitivity: 'base'});
}
function savedfolders() {
  var saved = savedgamesettings();
  return (saved && Array.isArray(saved.folders)) ? saved.folders.filter(function(f) { return typeof f == 'string' && f; }) : [];
}
// every folder: the saved ones and the ones lists are in, with all their parents
function dirfolders() {
  var dir = cache_thing("list","data");
  var all = {};
  var add = function(folder) {
    while(folder) { all[folder] = true; folder = folderparent(folder); }
  };
  savedfolders().forEach(add);
  ((dir && dir.lists) ? dir.lists.Items : []).forEach(function(list) { add(listfolder(list)); });
  return Object.keys(all).sort(foldercmp);
}
function folderchildren(path) {
  return dirfolders().filter(function(folder) { return folderparent(folder) == path; })
    .sort(function(a,b) { return foldercmp(foldername(a),foldername(b)); });
}
// every folder under folder, depth first (each folder's subfolders right after it, by name)
function foldertree(folder) {
  return folderchildren(folder).reduce(function(all,child) { return all.concat([child],foldertree(child)); },[]);
}
function foldercounts(folder) {
  var dir = cache_thing("list","data");
  return {"lists": dir.lists.Items.filter(function(list) { return listfolder(list) == folder; }).length,
          "folders": folderchildren(folder).length};
}
// the path bar: Top, then each folder down to the open one
function foldercrumbs(path) {
  var parts = path ? path.split('/') : [];
  return parts.map(function(name,i) { return {"folder": parts.slice(0,i+1).join("/"), "name": name, "last": i == parts.length-1}; });
}
// the open folder; falls back to the nearest parent that still exists (renamed or removed elsewhere)
function dirpath(set) {
  if(set !== undefined) { cache_thing("dir","path",set); return set; }
  var path = cache_thing("dir","path") || '';
  var folders = dirfolders();
  while(path && folders.indexOf(path) < 0) { path = folderparent(path); }
  return path;
}
function opendirfolder(folder) {
  dirpath(folder || '');
  renderdirectory();
  $("#resultdir").scrollTop(0);
}
// the folder of the clicked directory element (paths go through data-folder, so they need no quoting in onclick)
function eventfolder(el) {
  return $(el).closest("[data-folder]").attr("data-folder") || '';
}
// what an empty folder in the list directory says: how lists get into it, by drag or by a list's Folder pull-down
function emptyfolderhelp(path) {
  var name = '<b>'+_.escape(foldername(path))+'</b>';
  var pulldown = gestureon('dirfolderselect') ?
    '<li>pick '+name+' in that list&rsquo;s <b>Folder</b> pull-down: the Folder column in the table view, or the pull-down on '+
      'the list&rsquo;s card in the card view. The same pull-down&rsquo;s <b>Top level</b> takes a list out of its folder, '+
      'and <b>New folder here&hellip;</b> makes a new folder.</li>' :
    '<li>turn on the <b>Folder</b> pull-down on each list (Settings &rarr; Gestures) and pick '+name+' there.</li>';
  return '<p>This folder is empty. New lists you make while you&rsquo;re in it go here.</p>'+
    '<p>To move a list you already have into it, go to where that list is now (<b>All lists</b> in the bar above is the top level), then either:</p>'+
    '<ul><li>drag the list by its handle onto '+name+', or</li>'+pulldown+'</ul>'+
    '<p>Folders can be dragged into other folders the same way.</p>'+
    '<p>Deck files on your computer can be dropped here (or on any folder) to make a new list from each one, '+
    'or picked with the folder&rsquo;s <b>Import files</b> button.</p>';
}
// <option>s for a list's Folder select: every folder by its path
function folderoptions(current) {
  current = String(current || '').trim();
  return '<option value=""'+(current ? '' : ' selected')+'>Top level</option>' +
    dirfolders().map(function(folder) {
      return '<option value="'+_.escape(folder)+'"'+(folder == current ? ' selected' : '')+'>'+folder.split('/').map(_.escape).join(' &rsaquo; ')+'</option>';
    }).join('') +
    '<option value="\u0001new">New folder here&hellip;</option>';
}
// a new folder's path inside parent, or null (cancelled, or too long for the API's 255 characters)
function newfolderpath(parent,name) {
  if(!name) { return null; }
  var folder = parent ? parent+'/'+name : name;
  if(folder.length > 255) {
    alert("That folder path is too long (at most 255 characters, counting the folders it's in).");
    return null;
  }
  return folder;
}
function askfoldername(message,value) {
  var name = prompt(message,value || '');
  if(name === null) { return null; }
  name = name.trim();
  if(!name) { return null; }
  if(name.indexOf('/') > -1) {
    alert("Folder names can't contain \"/\".");
    return null;
  }
  return name;
}
// Save the folder set to the user's settings for this game (merged with the view defaults kept there).
// done(true) when saved; on failure it says so and reloads the user, so the folders shown are what's saved.
function savefolders(folders,done) {
  var gamesettings = Object.assign({}, savedgamesettings() || {});
  gamesettings['folders'] = folders.filter(function(f,i) { return f && folders.indexOf(f) == i; }).sort(foldercmp);
  $.ajax({
    type: 'GET',
    url: apiuri+"/user?database="+database+"&settings="+encodeURIComponent(JSON.stringify(gamesettings)),
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function(data) {
      var user = data && data.oracle && data.oracle[0];
      if(!user || !user.settings || !user.settings[database] || !Array.isArray(user.settings[database].folders)) {
        alert("Couldn't save your folders.");
        if(done) { done(false); }
        return;
      }
      cache_thing("user","data",data);
      if(done) { done(true); }
    },
    error: function(error) {
      console.log(error);
      alert("Couldn't save your folders: "+((error.responseJSON && error.responseJSON.error) || error.statusText || "network error"));
      if(done) { done(false); }
    }
  });
}
function newfolder() {
  var path = dirpath();
  var name = askfoldername("New folder"+(path ? " in \""+foldername(path)+"\"" : "")+":");
  var folder = newfolderpath(path,name);
  if(!folder) { return; }
  savefolders(dirfolders().concat([folder]),function() { renderdirectory(); });
}
// a list's Folder select changed
function setlistfolder(listid,select) {
  var folder = select.value;
  if(folder == '\u0001new') {
    var path = dirpath();
    var name = askfoldername("New folder"+(path ? " in \""+foldername(path)+"\"" : "")+":");
    folder = newfolderpath(path,name);
    if(!folder) { renderdirectory(); return; }
    savefolders(dirfolders().concat([folder]),function(ok) {
      if(ok) { updatelistfolders([listid],function() { return folder; }); } else { renderdirectory(); }
    });
    return;
  }
  updatelistfolders([listid],function() { return folder; });
}
function infolder(folder,path) {
  return path == folder || path.indexOf(folder+'/') == 0;
}
// rename keeps the folder where it is; its subfolders and lists move with it
function renamefolder(el) {
  var folder = eventfolder(el);
  var name = askfoldername("Rename folder \""+foldername(folder)+"\" to:",foldername(folder));
  if(!name || name == foldername(folder)) { return; }
  var renamed = newfolderpath(folderparent(folder),name);
  if(!renamed) { return; }
  if(dirfolders().indexOf(renamed) > -1 && !confirm("\""+name+"\" already exists here. Merge the two folders?")) { return; }
  var move = function(path) { return infolder(folder,path) ? renamed+path.slice(folder.length) : path; };
  movefolders(folder,move);
}
// removing a folder keeps what's in it: its lists and subfolders move up into its parent
function removefolder(el) {
  var folder = eventfolder(el), parent = folderparent(folder);
  var counts = foldercounts(folder);
  if((counts.lists || counts.folders) && !confirm("Remove folder \""+foldername(folder)+"\"? What's in it ("+
      counts.lists+" list"+(counts.lists == 1 ? "" : "s")+", "+counts.folders+" folder"+(counts.folders == 1 ? "" : "s")+
      ") moves up to "+(parent ? "\""+foldername(parent)+"\"" : "the top level")+".")) { return; }
  var move = function(path) {
    if(path == folder) { return parent; }
    return infolder(folder,path) ? (parent ? parent+'/' : '')+path.slice(folder.length+1) : path;
  };
  movefolders(folder,move,true);
}
// apply move(path) to the saved folders and to the lists under folder
function movefolders(folder,move,removing) {
  var folders = (removing ? dirfolders().filter(function(f) { return f != folder; }) : dirfolders()).map(move);
  var listids = cache_thing("list","data").lists.Items.filter(function(list) { return infolder(folder,listfolder(list)); }).map(function(list) { return list.listid; });
  savefolders(folders,function(ok) {
    if(!ok) { renderdirectory(); return; }
    var path = dirpath();
    if(infolder(folder,path)) { dirpath(removing && path == folder ? folderparent(folder) : move(path)); }
    // expanded folders stay expanded under their new paths
    cache_thing("dir","expanded",direxpanded().filter(function(f) { return !(removing && f == folder); }).map(move));
    updatelistfolders(listids,function(list) { return move(listfolder(list)); });
  });
}
// drag a folder into another (or to the top level): like a rename, its subfolders and lists move with it
function movefolderinto(folder,target) {
  var moved = newfolderpath(target,foldername(folder));
  if(!moved) { return; }
  if(dirfolders().indexOf(moved) > -1 && !confirm("\""+foldername(folder)+"\" already exists in "+
      (target ? "\""+foldername(target)+"\"" : "the top level")+". Merge the two folders?")) { return; }
  movefolders(folder,function(path) { return infolder(folder,path) ? moved+path.slice(folder.length) : path; });
}

// ***********************  directory folder tree **************
// A folder with subfolders has a toggle that shows them under it (all of them are drawn; applydirtree hides
// the ones under collapsed folders). The expanded folders are kept per browser and game.
function direxpanded() {
  var expanded = cache_thing("dir","expanded");
  return Array.isArray(expanded) ? expanded : [];
}
function setdirexpanded(folder,open) {
  var expanded = direxpanded().filter(function(f) { return f != folder; });
  if(open) { expanded.push(folder); }
  cache_thing("dir","expanded",expanded);
  applydirtree();
}
function toggledirfolder(el) {
  var folder = eventfolder(el);
  setdirexpanded(folder,direxpanded().indexOf(folder) < 0);
}
// a tree folder shows when every folder between the open one and it is expanded
function applydirtree() {
  var expanded = direxpanded(), path = dirpath();
  $("#resultdir .dirtreeitem[data-folder]").each(function() {
    var shown = true, up = folderparent(this.getAttribute("data-folder"));
    while(shown && up && up != path) {
      shown = expanded.indexOf(up) > -1;
      up = folderparent(up);
    }
    $(this).toggle(shown);
  });
  $("#resultdir .dirfoldertree").each(function() {
    $(this).toggle(expanded.indexOf(eventfolder(this)) > -1);
  });
  $("#resultdir .dirtoggle").each(function() {
    var open = expanded.indexOf(eventfolder(this)) > -1;
    $(this).toggleClass("direxpanded",open).attr("aria-label",open ? "Hide subfolders" : "Show subfolders");
  });
}

// ***********************  directory drag and drop **************
// Drag a list (by its move handle) or a folder onto a folder (a row, a card, or a folder in an expanded tree)
// or onto the path bar (All lists = the top level) to move it there. Holding it over a collapsed folder
// opens that folder's tree. A list's Folder pull-down does the same without dragging.
// Mice use HTML5 drag and drop. Touch has its own drag (Android Chrome doesn't drag from touch): a list
// drags from its handle straight away, a folder after a long-press, so a swipe across folders still scrolls.
// Both show the same label by the pointer, naming what's moving and where it would go; the item moved fades.
var dirdrag = null;            // what's being dragged: {"listid": id} or {"folder": path}
var dirdragexpand = null;      // timer for opening the folder held over
var dirtouch = null;           // a touch on something draggable: {el, handle, x, y, timer, scroll}
var dirghost = null;           // the drag label
// mouse drags show the label instead of the browser's drag image, which can't change as it moves
var dirblankimage = new Image();
dirblankimage.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function dirdragsource(el) {
  return $(el).closest("#resultdir [data-draglist], #resultdir [data-dragfolder]");
}
function dirdroptarget(el) {
  return $(el).closest("#resultdir [data-dirdrop]");
}
function dirdragof(el) {
  return el.is("[data-draglist]") ? {"listid": el.attr("data-draglist")} : {"folder": el.attr("data-folder")};
}
function dirdropok(drag,target) {
  if(!drag || typeof target != 'string') { return false; }
  if(drag.listid) {
    var dir = cache_thing("list","data"), index = cache_thing("list","datareverse")[drag.listid];
    return !!dir.lists.Items[index] && listfolder(dir.lists.Items[index]) != target;
  }
  return target != folderparent(drag.folder) && !infolder(drag.folder,target);
}
function dirdropclear() {
  $("#resultdir .dirdropover").removeClass("dirdropover");
  clearTimeout(dirdragexpand);
  dirdragexpand = null;
}
function dirdragdone() {
  dirdrag = null;
  dirdropclear();
  $("#resultdir").removeClass("dirdragging");
  $("#resultdir .dirdragsource").removeClass("dirdragsource");
  if(dirghost) {
    dirghost.remove();
    dirghost = null;
  }
  if(dirtouch) {
    clearTimeout(dirtouch.timer);
    clearInterval(dirtouch.scroll);
    dirtouch = null;
  }
}
// start showing the drag: the label, and source (the handle or folder dragged) faded
function dirghostshow(source) {
  var label = dirdrag.listid ? $(document.getElementById("list_name:"+dirdrag.listid)).text() : foldername(dirdrag.folder);
  dirghost = $('<div class="dirdragghost"><div class="dirghostname"><svg class="feather"><use xlink:href="res/feather-sprite.svg#'+
    (dirdrag.listid ? 'move' : 'folder')+'"></svg> <span></span></div><div class="dirghosttarget"></div></div>').appendTo("body");
  dirghost.find(".dirghostname span").text(label || dirdrag.listid);
  $("#resultdir").addClass("dirdragging");
  source.closest(".directorylistitem, .dirsubfolder").addClass("dirdragsource");
}
// the label at the pointer (x,y): above a finger, below and right of a mouse pointer, kept on screen.
// ok: the folder under the pointer takes the drop.
function dirghostat(x,y,ok,folder,touch) {
  if(!dirghost) { return; }
  dirghost.toggleClass("dirghostok",ok).find(".dirghosttarget")
    .text(ok ? "\u2192 "+(folder ? foldername(folder) : "All lists (top level)") : "Drag onto a folder");
  var w = dirghost.outerWidth(), h = dirghost.outerHeight();
  var left = touch ? x-w/2 : x+16, top = touch ? y-h-40 : y+20;
  dirghost.css({"left": Math.max(6,Math.min(left,window.innerWidth-w-6)), "top": Math.max(6,Math.min(top,window.innerHeight-h-6))});
}
// dragging over el: highlight it if it takes the drop, and open it if it's held there; true when it takes it
function dirdragover(el) {
  if(!el.length || !dirdropok(dirdrag,el.attr("data-folder"))) {
    dirdropclear();
    return false;
  }
  if(el.hasClass("dirdropover")) { return true; }
  dirdropclear();
  el.addClass("dirdropover");
  var folder = el.attr("data-folder");
  if(el.find(".dirtoggle").filter(function() { return eventfolder(this) == folder; }).length && direxpanded().indexOf(folder) < 0) {
    dirdragexpand = setTimeout(function() { setdirexpanded(folder,true); },700);
  }
  return true;
}
// the drop: file the list or move the folder into el's folder
function dirdropon(el) {
  var drag = dirdrag, target = el.length ? el.attr("data-folder") : null;
  dirdragdone();
  if(!dirdropok(drag,target)) { return; }
  if(drag.listid) {
    updatelistfolders([drag.listid],function() { return target; });
  } else {
    movefolderinto(drag.folder,target);
  }
}
$(document).on("dragstart",function(e) {
  var el = dirdragsource(e.target);
  if(!el.length) { return; }
  if(dirtouch || !gestureon('dirdragmouse')) {          // iOS drags from touch too: the touch drag below handles it
    e.preventDefault();
    return;
  }
  var dt = e.originalEvent.dataTransfer;
  dirdrag = dirdragof(el);
  if(dt.setDragImage) { dt.setDragImage(dirblankimage,0,0); }
  dt.setData("text/plain",dirdrag.listid ? $(document.getElementById("list_name:"+dirdrag.listid)).text() : dirdrag.folder);
  dt.effectAllowed = "move";
  var x = e.originalEvent.clientX, y = e.originalEvent.clientY;
  // after the drag has started, so the browser doesn't snapshot the fading and outlines
  setTimeout(function() {
    if(dirdrag && !dirghost) {
      dirghostshow(el);
      dirghostat(x,y,false,null);
    }
  },0);
});
$(document).on("dragover",function(e) {
  if(!dirdrag || dirtouch) { return; }
  var el = dirdroptarget(e.target), ok = dirdragover(el);
  dirghostat(e.originalEvent.clientX,e.originalEvent.clientY,ok,el.attr("data-folder"));
  if(ok) {
    e.preventDefault();
    e.originalEvent.dataTransfer.dropEffect = "move";
  }
});
$(document).on("drop",function(e) {
  if(!dirdrag || dirtouch) { return; }
  var el = dirdroptarget(e.target);
  if(el.length) { e.preventDefault(); }
  dirdropon(el);
});
$(document).on("dragend",function() {
  if(!dirtouch) { dirdragdone(); }
});
// touch drag: what's under the finger is the target
function dirtouchbegin() {
  if(!dirtouch || dirdrag) { return; }
  dirdrag = dirdragof(dirtouch.el);
  if(window.getSelection) { window.getSelection().removeAllRanges(); }
  dirghostshow(dirtouch.el);
  if(navigator.vibrate) { navigator.vibrate(15); }
  dirtouchmove(dirtouch.x,dirtouch.y);
}
function dirtouchover() {
  var el = dirdroptarget(document.elementFromPoint(dirtouch.x,dirtouch.y));
  dirghostat(dirtouch.x,dirtouch.y,dirdragover(el),el.attr("data-folder"),true);
}
function dirtouchmove(x,y) {
  dirtouch.x = x;
  dirtouch.y = y;
  dirtouchover();
  // held near the top or bottom: scroll the directory
  var step = y < 80 ? -14 : (y > window.innerHeight-80 ? 14 : 0);
  clearInterval(dirtouch.scroll);
  if(step) {
    dirtouch.scroll = setInterval(function() {
      if(!dirtouch) { return; }
      document.getElementById("resultdir").scrollTop += step;
      window.scrollBy(0,step);
      dirtouchover();
    },30);
  }
}
document.addEventListener("touchstart",function(e) {
  if(dirdrag || e.touches.length != 1) { return; }
  var el = dirdragsource(e.target);
  if(!el.length || !gestureon('dirdragtouch')) { return; }
  var t = e.touches[0];
  dirtouch = {"el": el, "handle": el.is("[data-draglist]"), "x": t.clientX, "y": t.clientY, "x0": t.clientX, "y0": t.clientY};
  // a handle also starts on a short hold, before the browser's long-press can select text
  dirtouch.timer = setTimeout(dirtouchbegin,dirtouch.handle ? 150 : 400);
},{passive: true});
document.addEventListener("touchmove",function(e) {
  if(!dirtouch) { return; }
  var t = e.touches[0];
  if(!dirdrag) {
    var moved = Math.hypot(t.clientX-dirtouch.x,t.clientY-dirtouch.y);
    if(!dirtouch.handle) {
      if(moved > 10) { dirdragdone(); }   // a swipe before the long-press: let it scroll
      return;
    }
    if(moved < 5) { return; }
    dirtouchbegin();
  }
  e.preventDefault();
  if(Math.hypot(t.clientX-dirtouch.x0,t.clientY-dirtouch.y0) >= 5) { dirtouch.moved = true; }
  dirtouchmove(t.clientX,t.clientY);
},{passive: false});
document.addEventListener("touchend",function(e) {
  if(!dirtouch) { return; }
  if(!dirdrag) {
    clearTimeout(dirtouch.timer);
    dirtouch = null;
    return;
  }
  if(dirtouch.handle && !dirtouch.moved) {     // held still and let go: a tap (the table's Id cell opens the list)
    dirdragdone();
    return;
  }
  e.preventDefault();     // no click on whatever is under the finger
  dirdropon(dirdroptarget(document.elementFromPoint(dirtouch.x,dirtouch.y)));
},{passive: false});
document.addEventListener("touchcancel",function() {
  if(dirtouch) { dirdragdone(); }
});
// a long-press on a handle or folder mustn't select text or open the browser's link or copy menu
document.addEventListener("contextmenu",function(e) {
  if(dirtouch && dirdragsource(e.target).length) { e.preventDefault(); }
});
document.addEventListener("selectstart",function(e) {
  if(dirtouch) { e.preventDefault(); }
});

// File lists: folderof(list) gives each list's new folder. One update per list, then the directory is
// redrawn from the cache (filing doesn't change modified, so the cached directory stays right without a refetch).
function updatelistfolders(listids,folderof) {
  var dir = cache_thing("list","data");
  var rev = cache_thing("list","datareverse");
  var failed = 0;
  $.when.apply($, listids.map(function(listid) {
    var folder = folderof(dir.lists.Items[rev[listid]]);
    return $.ajax({
      type: "GET",
      url: apiuri+"/list?uid="+getuid()+"&database="+database+"&listid="+listid+"&updatefield=folder&updatevalue="+encodeURIComponent(folder),
      contentType: 'application/json',
      dataType: 'json',
      beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
      success: function() {
        dir.lists.Items[rev[listid]].folder = folder;
        var cached = cache_thing("list",listid);
        if(cached) {
          cached.list.Items[0].folder = folder;
          cache_thing("list",listid,cached);
        }
      },
      error: function(status) {
        failed++;
        console.log(status);
      }
    }).then(null,function() { return $.Deferred().resolve(); }); // one failure doesn't stop waiting for the rest
  })).then(function() {
    cache_thing("list","data",dir);
    renderdirectory();
    if(failed) {
      alert("Couldn't move "+failed+" list"+(failed == 1 ? "" : "s")+"; the directory has been reloaded.");
      listinfo();
    }
  });
}

// menubar on the Directory tab: its view buttons and sort dropdown (the search ones are hidden there)
function updatedirbuttons() {
  var ondir = currentresulttab() == 'dir';
  var view = dirviewstate(), sort = dirsortstate();
  $("#templatebuttons button[data-dirview]").each(function() {
    $(this).toggle(ondir).toggleClass("searchviewactive", $(this).data("dirview") == view);
  });
  $(".dirsortbuttons").toggle(ondir);
  $("#dirsortdropdown").html(Object.keys(dirsortlabels).map(function(key) {
    return '<li'+(sort.field == key ? ' class="menuactive'+(sort.desc ? ' searchdesc' : '')+'"' : '')+' onclick="setdirsort(\''+key+'\');">'+dirsortlabels[key]+'</li>';
  }).join(''));
}

function listinfocallback() {
  cache_thing("list","datareverse",cache_thing("list","data").lists.Items.reduce((hsh,list,index) => { hsh[list.listid]=index; return hsh;},{}));
  renderdirectory();
  syncactivelists();
  searchaddall($('#lastsearchquery').val()); // logged in after the search showed
  cardlistbar();
  // nothing in the list view yet: load the first list in the directory behind the scenes
  var lists = cache_thing("list","data").lists.Items;
  if(urlpendinglist) {
	  // a #listid link opened before login finished
	  var listid = urlpendinglist;
	  urlpendinglist = null;
	  urlrestoring = 'list';
	  listinfo(listid,true);
  } else if(!$("#lastlistid").val() && lists.length) {
	  listinfo(lists[0].listid,false);
  }
  //	  $(".infoplace:first-child").before(hellotemplate.render({cognito: data.cognito, oracle: data.oracle[0]}));
}

function toggleheaders() {
    if(outputheaders) {
	$(".toggleheaderson").hide();
	$(".toggleheadersoff").show();
    } else {
	$(".toggleheaderson").show();
	$(".toggleheadersoff").hide();
    }
    outputheaders = !outputheaders;
}

// ***********************  list edits **************
function renderlisteditarea() {
    // the list view's toggle always says what this bar says
    $('#resultlist .listviewheader').each(function() {
	showlisttoggle($(this).attr('data-list'),activelists.indexOf($(this).attr('data-list')) > -1);
    });
    if(activelists.length < 1) {
	$("#deckarea").html(Object.keys(updatepending).length >0 ? '<div class="randarea"><span style="background-color:red;" onclick="savecallback();">Updates Pending</span></div>' :'');
    } else {
	listactivetemplate = $.templates("#template-listactive");
	$("#deckarea").html(
	    '<div class="randarea">Active Lists:<br />'+
		(Object.keys(updatepending).length >0 ? '<span style="background-color:red;" onclick="savecallback();">Updates Pending</span>' :'')+
		listactivetemplate.render(activelists.map(function(listid) {
		    return activelistmeta(listid);
		}), {"activelistcount": activelistcount})+
		'</div><br /><br />'
	);
    }
}

// a list's activate toggle, in the directory and the list view header
function showlisttoggle(listid,on) {
    var hdr = $('#resultlist .listviewheader[data-list="'+listid+'"]');
    $("#listinactive"+listid).add(hdr.find('.listtoggleoff')).toggle(!on);
    $("#listactive"+listid).add(hdr.find('.listtoggleon')).toggle(on);
}

// done: once the list's cards are loaded (the swipe list picker adds the card then)
function activatelist(listid, done=null) {
    var index = activelists.indexOf(listid);
    if (index > -1) {
       activelists.splice(index, 1);
    }
    activelists.unshift(listid);
    showlisttoggle(listid,true);
    saveactivelists();
    renderlisteditarea();
    listopening = null; // picked by hand: it fills the list view, even after a link that couldn't open
    // after activelists has it: a cached list calls back at once, and the refresh renders its controls
    listinfo(listid,false,null,function() {
	refreshactivelistviews();
	if(done) {
	    done();
	}
    });
}

function deactivatelist(listid) {
    var index = activelists.indexOf(listid);
    if (index > -1) {
       activelists.splice(index, 1);
    }
    showlisttoggle(listid,false);
    saveactivelists();
    renderlisteditarea();
    refreshactivelistviews();
}

// Active lists are per tab: sessionStorage keeps them across a reload, and a new tab starts with none.
function saveactivelists() {
    try { sessionStorage.setItem(database+"_activelists", JSON.stringify(activelists)); } catch(e) {}
}

// Called whenever the list directory is drawn (it needs the list data, so login is done). The first time,
// restore this tab's active lists. Every time, drop lists that no longer exist and set the directory toggles.
var activelistsrestored = false;
function syncactivelists() {
    var rev = cache_thing("list","datareverse");
    var restoring = !activelistsrestored;
    if(restoring) {
	activelistsrestored = true;
	var saved = null;
	try { saved = JSON.parse(sessionStorage.getItem(database+"_activelists")); } catch(e) {}
	if(Array.isArray(saved) && !activelists.length) {
	    activelists = saved;
	}
    }
    var before = activelists.length;
    activelists = activelists.filter(function(listid) { return rev.hasOwnProperty(listid) || listadminedit(listid); });
    activelists.forEach(function(listid) {
	showlisttoggle(listid,true);
    });
    saveactivelists();
    if(restoring && activelists.length) {
	renderlisteditarea();
	// load each list for its counts and controls; the last one loaded fills the list view, so oldest first
	activelists.slice().reverse().forEach(function(listid) { listinfo(listid,false,null,refreshactivelistviews); });
    } else if(activelists.length != before) {
	renderlisteditarea();
	refreshactivelistviews();
    }
}

// The search results and the card view show controls for the active lists. Re-render them in place after
// a list is activated or deactivated: no new search, no history entry, the tab on screen and scroll stay.
function refreshactivelistviews() {
    var qs = $('#lastsearchquery').val();
    if(qs && searchcache[database] && searchcache[database]['querydata'][qs] && searchcache[database]['querydata'][qs].length) {
	var request = $.extend(true, {}, searchcache[database]['queryrequest'][qs] || $.deparam(qs));
	var data = searchcache[database]['querydata'][qs].map(cache_card_fetch);
	var scrolled = [window, '#maincontent', '#resultsearch'].map(function(el) { return [el, $(el).scrollTop()]; });
	$("#resultsearch").html(rendercards(data,request,qs));
	dosearchpostcallback(qs);
	updates[database]('#resultsearch'); resultimagesreserve('#resultsearch');
	scrolled.forEach(function(s) { $(s[0]).scrollTop(s[1]); });
    }
    if($("#lastcardid").val()) {
	docardid($("#lastcardid").val(), lastcardprid(), cardqs(), false, false);
    }
}

// done(listid): after the new list is in the directory (default: make it active); failed(why): it wasn't made
function newlist(json=null, done=null, failed=null) {
    // from the directory or the swipe list picker: ask for a name (cancel: no list), and it goes in the open folder
    if(json === null) {
	var path = dirpath();
	var name = prompt("New list"+(path ? " in \""+foldername(path)+"\"" : "")+":", "New List");
	if(name === null) {
	    return;
	}
	json = {"name": name.trim() || "New List", "list": [], "public": false, "type": "deck"};
	if(path) {
	    json.folder = path;
	}
    }
    /*
    Create new list.   json example:
    {
    "name": "new list name",  // default: "New List"
    "list": [ { cardid: 6974, printing: 0, quantity: 3 },   // default: empty list
              { cardid:  123, printing: 2, quanity: 1}
	      ],
    "public": true, // default false
    "type": "collection",   // default 'deck'
    "folder": "Tournament decks"   // default unfiled
    }
    json replaces the whole default item, so give every field
    game is set from queryString
    owner is set from authentication information and matching queryString
    createdate, modified are automatically set and non-modifiable currently
    */
    var created = false;
    listdirstart();
    // POSTed as a JSON body: a list made with its cards (an imported file) can be longer than a URL takes
    $.ajax({
	type: 'POST',
	url: apiuri+"/list",
	data: JSON.stringify({"uid": String(getuid()), "database": database, "listid": "new", "json": JSON.stringify(json)}),
	contentType: 'application/json',
	dataType: 'json',
	beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
	responseType: 'application/json',
	success: function(data) {
	    console.log(data);
	    created = true;
	    // in the directory at once; the re-read waits until this is done, and keeps it while the index catches up
	    listdirnote(data.list.Item.listid, data.list.Item);
	    var oldlists = cache_thing("list","data");
	    oldlists.lists.Items.unshift(data.list.Item);
	    cache_thing("list","data",oldlists);
	    listinfocallback();
	    if(done) {
		done(data.list.Item.listid);
	    } else {
		activatelist(String(data.list.Item.listid));
	    }
	},
	error: function(error) {
	    console.log("Epic Fail: "+JSON.stringify(error));
	    if(failed) {
		failed(error.responseJSON && error.responseJSON.error ? error.responseJSON.error : (error.statusText || 'error'));
	    }
	}
    }).always(function() {
	listdirdone(created);
    });
}

// done(item): the new list, once it's in the directory; failed: the copy didn't go through
function duplicatelist(listid, done=null, failed=null) {
  var copied = false;
  listdirstart();
  $.ajax({
    type: 'GET',
    url: apiuri+"/list?uid="+getuid()+"&database="+database+"&listid="+listid+"&action=duplicate"+listcodeparam(listid),
    contentType: 'application/json',
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    responseType: 'application/json',
    success: function(data) {
  console.log(data);
  copied = true;
  listdirnote(data.list.Item.listid, data.list.Item);   // as newlist: kept while the directory index catches up
  var oldlists = cache_thing("list","data");
  oldlists.lists.Items.unshift(data.list.Item);
  cache_thing("list","data",oldlists);
  listinfocallback();
  if(done) {
    done(data.list.Item);
  }
    },
    error: function(error) {
      console.log("Epic Fail: "+JSON.stringify(error));
      if(failed) {
        failed(error);
      }
    }
  }).always(function() {
    listdirdone(copied);
  });
}

function removelist(listid) {
    if(confirm("Really remove list: "+listid+"?")) {
	// out of the directory at once; directory reads wait until the server is done, and leave it out while the index catches up
	listdirnote(listid);
	listdirstart();
	$.ajax({
	    type: 'GET',
	    url: apiuri+"/list?uid="+getuid()+"&database="+database+"&listid="+listid+"&action=remove",
	    contentType: 'application/json',
	    dataType: 'json',
	    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
	    responseType: 'application/json',
	    success: function(data) {
		console.log(data);
		listdirdone(true);
	    },
	    error: function(error) {
		console.log("Epic Fail: "+JSON.stringify(error));
		delete listdirchanges[String(listid)];   // not removed: the re-read brings it back
		listdirdone(true);
	    }
	});
	var oldlists = cache_thing("list","data");
	oldlists.lists.Items = oldlists.lists.Items.filter(function(list) { return list.listid != listid; });
	cache_thing("list","data",oldlists);
	$("#listitem_"+listid).remove();
	if($("#lastlistid").val() == listid) {
	    $("#lastlistid").val('');
	    $("#resultlist").html('<div class="randarea">No list selected, click on Directory</div>');
	}
	listinfocallback();
    }
}

// a list was edited: save 15s after the last edit, and at least every minute while edits keep coming
function listedited(listid) {
    cardlistcounts();
    listdirtymark(listid);
    updatepending[listid]=1;
    clearTimeout(savetimeout);
    savetimeout = setTimeout(savecallback,15*1000);
    if(!savecheckpoint) {
	savecheckpoint = setTimeout(savecallback,60*1000);
    }
}
function savecallback() {
    console.log("Saving....");
    clearTimeout(savetimeout);
    clearTimeout(savecheckpoint);
    savecheckpoint = '';
    Object.keys(updatepending).forEach(function(listid) {
	var list = cache_thing("list",listid);
	delete updatepending[listid];
	if(!(list && list.list && list.list.Items && list.list.Items[0])) {
	    console.warn("savecallback: list "+listid+" isn't cached, nothing to save");
	    return;
	}
	var retry = function() {
	    // keep it pending and try again at the next checkpoint
	    listdirtymark(listid);
	    updatepending[listid]=1;
	    if(!savecheckpoint) {
		savecheckpoint = setTimeout(savecallback,60*1000);
	    }
	    renderlisteditarea();
	};
	try {
	    listinfoupdate(listid,'list',JSON.stringify(list.list.Items[0].list),retry);
	} catch(e) {
	    console.log(e);
	    retry();
	}
    });
    renderlisteditarea(); // update card counts
}

// What the +/- buttons outside the list view add to each active list (the user, 2026-11-17): regular (''),
// 'foil', or on a want list 'either', picked in the Active Lists bar (listaddfoilset). Kept per game and tab with
// the active lists. Search rows, Visual, the card page, swipes and Add all use it; the list view's own rows say
// their entry's foil themselves.
var listaddfoil = {};
try { listaddfoil = JSON.parse(sessionStorage.getItem("listaddfoil")) || {}; } catch(e) {}
function listaddfoilchoices(listid) {
    var meta = activelistmeta(listid);
    return meta.type == 'want' ? ['', 'foil', 'either'] : ['', 'foil'];
}
// the list's pick, if its type still allows it
function listaddfoilmode(listid) {
    var f = listaddfoil[database+'/'+listid] || '';
    return listaddfoilchoices(listid).includes(f) ? f : '';
}
// the foil an add of this card and printing makes: the list's pick, but regular for a version never printed in
// foil (or only in foil, which is foil anyway), or a card with no foil printing at all (as listversionchange)
function listaddfoilfor(listid,cardid,prid) {
    var f = listaddfoilmode(listid);
    var card = f ? cache_card_fetch(cardid) : null;
    if(!card || !Array.isArray(card.printing)) { return f; }
    var p = prid > 0 ? card.printing.find(function(e) { return parseInt(e.printingid) == parseInt(prid); }) : null;
    var can = p ? [].concat(p.foil || [])[0] == 'both' : card.printing.some(function(e) { return [].concat(e.foil || [])[0]; });
    return can ? f : '';
}
function listaddfoilset(listid,f) {
    if(f) { listaddfoil[database+'/'+listid] = f; } else { delete listaddfoil[database+'/'+listid]; }
    try { sessionStorage.setItem("listaddfoil", JSON.stringify(listaddfoil)); } catch(e) {}
    renderlisteditarea();
    refreshactivelistviews();   // the search rows' counts are now the picked kind's
    cardlistbar();
}
// ~listaddfoilpick(listid): the Active Lists bar's Adding switch, only for a list you can edit
function templatelistaddfoilpick(listid) {
    if(!listeditable(listid)) { return ''; }
    var cur = listaddfoilmode(listid);
    var names = {'': 'Regular', 'foil': '\u2726 Foil', 'either': '\u2726 Foil or not'};
    return '<span class="listaddfoil" role="radiogroup" aria-label="Adding">Adding: '+listaddfoilchoices(listid).map(function(f) {
	return '<button type="button" role="radio" aria-checked="'+(f == cur)+'" class="listaddfoilopt'+(f == cur ? ' on' : '')+'"'+
	    ' onclick="listaddfoilset(\''+listid+'\',\''+f+'\'); return false;">'+names[f]+'</button>';
    }).join('')+'</span>';
}

// how many of this card (and printing, and foil) the list holds, shown beside its +/- buttons (span.listqty).
// foil null: what this list adds there (listaddfoilfor), for the buttons outside the list view.
function listquantity(listid,cardid,prid=0,foil=null) {
    if(foil === null || foil === undefined) { foil = listaddfoilfor(listid,cardid,prid); }
    var list = cache_thing("list",listid);
    if(!(list && list.list && list.list.Items && list.list.Items[0])) {
	return '';
    }
    var item = list.list.Items[0].list.find(function(ele) { return listentryis(ele,cardid,prid,foil); });
    return item ? item.quantity : 0;
}
// a list entry: {cardid, printing, quantity} and foil when it's set (project l5r-foils): "foil", or on a
// want list "either" (a want that takes regular or foil). No foil = regular. The key is card + printing + foil,
// so a have list can hold a regular and a foil copy of one printing.
function listentry(cardid,prid,n,foil) {
    var e = {'cardid':cardid,'printing':prid,'quantity':n};
    if(foil) { e.foil = foil; }
    return e;
}
function listentryis(ele,cardid,prid,foil) {
    return ele.cardid == cardid && ele.printing == (prid||0) && (ele.foil||'') == (foil||'');
}
// foil null: what this list adds (listaddfoilfor); the list view's rows pass their entry's foil ('' = regular)
function addlistitem(listid,cardid,prid=0,n=1,abs=false,sort=null,foil=null) {
    if(!listeditable(listid)) {
	console.warn("addlistitem: list "+listid+" isn't yours");
	return;
    }
    if(foil === null || foil === undefined) { foil = listaddfoilfor(listid,cardid,prid); }
    //var list=cache_thing("list","data").lists.Items[cache_thing("list","datareverse")[listid]];
    // listinfoupdate(listid,'list',JSON.stringify(cache_thing("list",listid).list.Items[0].list));
    var list = cache_thing("list",listid);
    listitemchange(list,cardid,prid,n,abs,foil);
    listcounts(list);
    cache_thing("list",listid,list);
    listqtyshow(listid,cardid,prid,foil);
    listitemsdone(listid);
}
// the count beside this card's +/- buttons, wherever they're drawn (search rows, the card page). A count with no
// data-foil (outside the list view) is for the kind the list adds.
function listqtyshow(listid,cardid,prid=0,foil='') {
    $('span.listqty[data-list="'+listid+'"][data-card="'+cardid+'"]').filter(function() {
	var f = this.hasAttribute('data-foil') ? ($(this).attr('data-foil')||'') : listaddfoilfor(listid,cardid,prid);
	return $(this).data('printing') == (prid||0) && f == (foil||'');
    }).text(listquantity(listid,cardid,prid,foil));
}
// many cards at once (search "Add all to list"): items = [[cardid, prid], ...], n copies of each; one render and save
function addlistitems(listid,items,n=1) {
    if(!listeditable(listid)) {
	console.warn("addlistitems: list "+listid+" isn't yours");
	return;
    }
    var list = cache_thing("list",listid);
    items.forEach(function(item) {
	listitemchange(list,item[0],item[1],n,false,listaddfoilfor(listid,item[0],item[1]));
    });
    listcounts(list);
    cache_thing("list",listid,list);
    listitemsdone(listid);
    refreshactivelistviews(); // the search results' counts
}
// one card's change in a cached list (cache_thing): n copies more (abs: exactly n; null: remove)
function listitemchange(list,cardid,prid=0,n=1,abs=false,foil='') {
    var ind = list.list.Items[0].list.findIndex(function(ele) { return listentryis(ele,cardid,prid,foil); });
    if(ind<0 && n != null) {
	list.list.Items[0].list.push(listentry(cardid,prid,n,foil));
    } else {
	if(n == null) {
	    list.list.Items[0].list.splice(ind,1);
	} else {
	    if(abs) {
		list.list.Items[0].list[ind].quantity = n;
	    } else {
		list.list.Items[0].list[ind].quantity += n;
	    }
	}
    }
}
// the list entry's foil toggle (~listfoil): regular -> foil (-> foil or not, on a want list) -> regular. An entry
// that lands on one already there (same card, printing and foil) joins it.
function listfoiltoggle(listid,cardid,prid,foil) {
    if(!listeditable(listid)) { return; }
    var list = cache_thing("list",listid), entries = list.list.Items[0].list;
    var cycle = list.list.Items[0].type == 'want' ? ['', 'foil', 'either'] : ['', 'foil'];
    var next = cycle[(cycle.indexOf(foil||'') + 1) % cycle.length];
    var ind = entries.findIndex(function(ele) { return listentryis(ele,cardid,prid,foil); });
    if(ind < 0) { return; }
    var other = entries.findIndex(function(ele) { return listentryis(ele,cardid,prid,next); });
    if(other >= 0) {
	entries[other].quantity = parseInt(entries[other].quantity) + parseInt(entries[ind].quantity);
	entries.splice(ind,1);
    } else if(next) {
	entries[ind].foil = next;
    } else {
	delete entries[ind].foil;
    }
    listcounts(list);
    cache_thing("list",listid,list);
    listitemsdone(listid);
}
// a list entry's version (the version menu; 0 = Default, no version chosen). foil null: the row can't say which
// entry it is (Deck view), so every foil of that printing moves. A version never printed in foil can't be a foil
// copy, so the foil choice goes. An entry that lands on one already there (same card, printing and foil) joins it.
function listversionchange(listid,cardid,prid,foil,newprid) {
    if(!listeditable(listid)) { return; }
    newprid = Number(newprid) || 0;
    var list = cache_thing("list",listid), entries = list.list.Items[0].list, card = cache_card_fetch(cardid);
    var to = newprid ? ((card && card.printing) || []).find(function(p) { return parseInt(p.printingid) == newprid; }) : null;
    var moved = [];
    entries.filter(function(ele) {
	return ele.cardid == cardid && (ele.printing||0) == (prid||0) && (foil === null || (ele.foil||'') == foil);
    }).forEach(function(ele) {
	var f = (to && !to.foil) ? '' : (ele.foil||'');
	moved.push(ele.foil||'', f);
	var other = entries.find(function(e) { return e !== ele && listentryis(e,cardid,newprid,f); });
	if(other) {
	    other.quantity = parseInt(other.quantity) + parseInt(ele.quantity);
	    entries.splice(entries.indexOf(ele),1);
	} else {
	    ele.printing = newprid;
	    if(f) { ele.foil = f; } else { delete ele.foil; }
	}
    });
    listcounts(list);
    cache_thing("list",listid,list);
    moved.forEach(function(f) {
	listqtyshow(listid,cardid,prid,f);
	listqtyshow(listid,cardid,newprid,f);
    });
    listitemsdone(listid);
}
function listcounts(list) {
    list.list.Items[0].distinctcount = list.list.Items[0].list.length;
    list.list.Items[0].totalcount = list.list.Items[0].list.reduce(function (total,card) {
	return total + parseInt(card['quantity']);
    },0);
}
// after a list changed: show it in the list view, and save it
function listitemsdone(listid) {
    $("#lastlistid").val(listid);
    renderlist(cache_thing("list",$("#lastlistid").val()).list.Items[0],false);
    listedited(listid);
    renderlisteditarea(); // update card counts
}

function importlist(listid=null,name=null) {
    // a pasted deck list or a file from disk, read by the API's /import
    var title = "Import cards into: "+name;
    var importtemplate = $.templates("#template-import");
    // the printings default to the list's legality: an Imperial deck gets its Imperial arc printings
    var cached = cache_thing("list",listid), dir = cache_thing("list","data");
    var info = cached && cached.list && cached.list.Items && cached.list.Items[0] ? cached.list.Items[0] :
        (dir && dir.lists && dir.lists.Items || []).find(function(l) { return l.listid == listid; });
    modal(title,importtemplate.render({"listid": listid, "database": database, "snm": snmallowed(), "legality": info ? info.legality : ''}));
    $('#importlegality option[value=""]').text("Each card's default printing");
    if($('#importlegality option').length < 2) { $('.importlegalityrow').hide(); }
}

function deletecardtrigger(database=null,cardid=null,printid=null) {
  var url = apiuri+"/update";
  var requestdata = {
    "uid": getuid(),
    "database": database,
    "cardid": cardid,
    "data": {"remove":true}  // dummy data
  };
  if(cardid&&printid) {
    requestdata['printingid'] = printid;
    requestdata['operation'] = 'removeinstance';
  } else if(cardid) {
    requestdata['operation'] = 'remove';
  }
  var request = {
	  type: "POST",
	  url: url,
	  contentType: 'application/json',
	  dataType: 'json',
    data: JSON.stringify(requestdata),
	  beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
	  responseType: 'application/json',
	  success: function(status) {
      console.log(["update ret",status]);
      nomodal();
      if(requestdata.cardid) {
        cache_card_remove(requestdata.cardid);
        $('#modal-content').html('<div id="submitafter" class="error">REMOVED</div>');
        $('#resultcard').html('');
      } 
	  },
	  error: function(status) {
      $('#modal-content').append('<div id="submitafter" class="error">Error</div><br /> '+status.responseText);
	    console.log(status);
	  }
  };
  console.log(["posting",request]);
  $.ajax(request);
}

// The Bookshelf (rules.js, loaded on first use; the Rules section until 2026-10-23): its shelves and the page viewer.
// rulesstate is what the url says: the shelf shown ('': the one last shown), the book open (null: the shelf), its page (0: the first page with find),
// the book search, and a place on the page to zoom to: find (a phrase), line (its number) or at (percent down), or a
// section of a book with a section map (sec: "VII.3.9.E", its page and at from book.json sections, so the link
// survives a rebuild that moves pages; page 0 until the book is loaded).
var rulesstate = {shelf: '', book: null, page: 1, q: '', find: '', line: 0, at: 0, sec: ''};
// the place on the page from a url's #find=, #line=, #at=, #sec= (rulesmarkhash: back into one)
function rulesmarkparse(m) {
  var sec = m.sec ? rulessecnorm(decodeURIComponent(m.sec)) : '', find = m.find ? decodeURIComponent(m.find) : '';
  return {find: sec && !rulessecfindok(find) ? '' : find, line: parseInt(m.line, 10) || 0, at: Math.min(100, parseFloat(m.at) || 0), sec: sec};
}
function rulesmarkhash(state) {
  return (state.sec ? ',#sec='+encodeURIComponent(state.sec) : '')+(state.find ? ',#find='+encodeURIComponent(state.find) :
    state.sec ? '' : state.line ? ',#line='+state.line : state.at ? ',#at='+state.at : '');
}
// #sec=: a section's printed number, a lettered step in it, or a section's id, as book.json sections keys them
// ("VII.3.9", "VII.3.9.E", "B3", "RULINGS-KATSU"; ootv-games comprehensive-rules/scripts/sections.py): upper case,
// dots between the parts, so "vii 3.9 e" and "VII.3.9 E" work too
function rulessecnorm(s) {
  return String(s || '').trim().toUpperCase().replace(/[\s_]+/g, '.').replace(/\.{2,}/g, '.').replace(/^\.|\.$/g, '');
}
// where a section starts, {key, page, at}: the section asked for, else the nearest one holding it (VII.3.9.Z:
// VII.3.9, key says which); null when the book has no map or nothing matches
function rulessecplace(sections, sec) {
  var k = rulessecnorm(sec).replace(/^GLOSSARY\.(?=[A-Z]\d)/, '');
  while(sections && k) {
    if(sections[k]) { return {key: k, page: sections[k][0], at: sections[k][1]}; }
    k = k.lastIndexOf('.') > 0 ? k.slice(0, k.lastIndexOf('.')) : '';
  }
  return null;
}
// #sec with #find (a phrase inside a long section): done(page) for the first page from the section's on that has
// the phrase, looking a few pages on; done(null) when none has it
var rulingbooklines = {};   // lines/<NNN>.json url -> its request
function rulessecfind(book, place, find, done, tries=0) {
  var p = place.page + tries, url = dbinfo[database].imageuri+'rulebooks/'+encodeURIComponent(book)+'/lines/'+String(p).padStart(3,'0')+'.json';
  if(tries > 4) { done(null); return; }
  rulingbooklines[url] = rulingbooklines[url] || $.ajax({url: url, dataType: 'json', cache: true});
  rulingbooklines[url].done(function(lines) {
    if(rulesfindwords(lines, rulesnormfind(find), tries ? 0 : place.at * 100).length) { done(p); } else { rulessecfind(book, place, find, done, tries + 1); }
  }).fail(function() { done(null); });
}
// letters and digits only, so a phrase matches across spaces, line ends, hyphens, quotes and punctuation
function rulesnorm(s) {
  return s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
}
// a #find phrase for rulesfindwords: rulesnorm'd, its ".*" gaps kept as "*" ("first words.*last words": a long
// selection without a long url)
function rulesnormfind(find) {
  return String(find || '').split('.*').map(rulesnorm).filter(Boolean).join('*');
}
// a #find with a #sec only counts when it's long enough to tell places apart ("E." would find any e on the page): a
// shorter one is dropped and the link goes to the section
function rulessecfindok(find) {
  return rulesnormfind(find).split('*')[0].length >= 10;
}
// the words of a page's lines that spell q (rulesnormfind'd): [[line, word], ...], or [] when it isn't there. With
// gaps (first*last), from the first part to the end of the last one found after it, else just the first part.
// fromy (1/10000ths of the page): only from the first line at or below it (a #sec's section start)
function rulesfindwords(lines, q, fromy=0) {
  var chars = '', at = [], start = -1;
  lines.forEach(function(line, i) {
    if(start < 0 && line[1].length && line[1][0][1] >= fromy) { start = chars.length; }
    line[1].forEach(function(w, j) {
      var n = rulesnorm(w[4]);
      chars += n;
      for(var k = 0; k < n.length; k++) { at.push([i, j]); }
    });
  });
  var parts = (q || '').split('*'), from = parts[0] && start >= 0 ? chars.indexOf(parts[0], start) : -1;
  if(from < 0) { return []; }
  var end = from + parts[0].length;
  parts.slice(1).forEach(function(part) {
    var at2 = end >= 0 ? chars.indexOf(part, end) : -1;
    end = at2 >= 0 ? at2 + part.length : -1;
  });
  if(end < 0) { end = from + parts[0].length; }   // the end isn't on this page (a selection over two pages): the start
  var out = [];
  for(var k = from; k < end; k++) {
    var last = out[out.length-1];
    if(!last || last[0] != at[k][0] || last[1] != at[k][1]) { out.push(at[k]); }
  }
  return out;
}
// the words of a place (mark: {find, line}, as rulesmarkparse gives) on a page's lines: [[line, word], ...]
function rulesmarkwords(lines, mark) {
  if(mark.find) {   // with a #sec on the section's page (at set), only from the section's start
    return rulesfindwords(lines, rulesnormfind(mark.find), mark.sec ? (mark.at || 0) * 100 : 0);
  } else if(mark.line && lines[mark.line-1]) {
    return lines[mark.line-1][1].map(function(w, j) { return [mark.line-1, j]; });
  } else if(mark.sec) {   // a section: its heading (or a step's first line), the first line from at down
    var i = lines.findIndex(function(line) { return line[1].length && line[1][0][1] >= (mark.at || 0) * 100; });
    if(i >= 0) { return lines[i][1].map(function(w, j) { return [i, j]; }); }
  }
  return [];
}
// one band per line around those words: [[x0, y0, x1, y1], ...] in 1/10000ths of the page
function rulesmarkbands(lines, words) {
  var bands = {};
  words.forEach(function(lw) {
    var w = lines[lw[0]][1][lw[1]], band = bands[lw[0]];
    bands[lw[0]] = band ? [Math.min(band[0], w[0]), Math.min(band[1], w[1]), Math.max(band[2], w[2]), Math.max(band[3], w[3])] : w.slice(0, 4);
  });
  return Object.values(bands);
}
// a mark over a page (in a box the page fills), from a box in 1/10000ths of it
function rulesmarkdiv(cls, w) {
  return '<div class="rulesmark '+cls+'" style="left:'+(w[0] / 100)+'%;top:'+(w[1] / 100)+'%;width:'+((w[2] - w[0]) / 100)+
    '%;height:'+((w[3] - w[1]) / 100)+'%"></div>';
}
function rulesshow() {
  if(window.rulesloaded) { rulesrender(); return; }
  $('#rulesarea').html('<div class="rulesshelf"><p>Loading&hellip;</p></div>');
  $.ajax({url: 'rules.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(function() { rulesrender(); })
    .fail(function() { $('#rulesarea').html('<span class="error">Could not load the Bookshelf.</span>'); });
}
// Help (help.js, loaded on first use): the Help view and the "?" links' popups. helpstate: the topic and
// section shown (null: the first topic, its top).
var helpstate = {topic: null, sec: null};
function helpload(done) {
  if(window.helploaded) { done(); return; }
  $.ajax({url: 'help.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(done)
    .fail(function() { $('#helpdoc').html('<span class="error">Could not load the help pages.</span>'); });
}
function helpshow() {
  helpload(function() { helprender(); });   // helprender is in help.js, not there yet
}
// Trades and Messages (trade.js, loaded on first use; ootv-claude TRADE-LISTS.md). tradestate: the card the
// Trades view looks for traders of (null: your matches); msgstate: the conversation open (null: the inbox),
// with the other player's uid and name when it's one you're starting.
var tradestate = {card: null};
var msgstate = {thread: null, other: null, othername: null, context: null};
function tradeload(done) {
  if(window.tradeloaded) { done(); return; }
  $.ajax({url: 'trade.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(done)
    .fail(function() { $('#tradesarea, #messagesarea').html('<span class="error">Could not load trading.</span>'); });
}
// the menubar envelope's unread count (/messages unread), on sign-in and every few minutes while the page is seen
function msgunread() {
  if(!signedin() || !cache_thing("user","data") || !cache_thing("user","data").oracle) {
    $('.msgbadge').hide();
    return;
  }
  // back from logging in with a talk link waiting (trade.js talktake)
  if(sessionStorage.getItem('talkpending') && !$('#resultmessages').is(':visible')) {
    msgstate = {thread: null, other: null, othername: null, context: null};
    tradeviewshow('resultmessages');
  }
  $.ajax({
    url: apiuri+'/messages?uid='+getuid()+'&unread=1',
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function(data) {
      var n = data.unread || 0;
      $('.msgbadge').text(n > 99 ? '99+' : n).toggle(n > 0);
      $('.msgbutton').attr('aria-label', n ? 'Messages ('+n+' unread)' : 'Messages');
    }
  });
}
setInterval(function() { if(document.visibilityState == 'visible') msgunread(); }, 3*60*1000);
document.addEventListener('visibilitychange', function() { if(document.visibilityState == 'visible') msgunread(); });
// the list header's Open to trade select (have and want lists): /list updatefield=trade, which also makes the
// list public; the server says why it can't (no display name, messages off)
function listtradeset(listid, el) {
  var on = el.value == 'true';
  listinfoupdate(listid, 'trade', on ? 'true' : 'false', function() {
    $(el).val(on ? 'false' : 'true');
  });
}
var listplaytestsaid = null;
// a list update the server refused: say why (listinfoupdate's failed hook gets no message, so this reads it)
$(document).ajaxError(function(e, xhr, settings) {
  // a list with playtest cards on it can't be shared, and a shared one can't take them
  if(xhr.status == 400 && xhr.responseJSON && xhr.responseJSON.playtest) {
    if(listplaytestsaid != xhr.responseJSON.error) { alert(xhr.responseJSON.error); }   // once: a failed save is retried
    listplaytestsaid = xhr.responseJSON.error;
    return;
  }
  if(settings.url && settings.url.indexOf('updatefield=trade') >= 0 && xhr.status == 400) {
    alert((xhr.responseJSON && xhr.responseJSON.error) || "Couldn't open this list to trade");
  }
});

// the Help view drawn for helpstate (as rulesshowview)
function helpshowview() {
  if($('#resulthelp').is(':visible')) {
    seturl(viewstate('help'), true);
    helpshow();
  } else {
    showview('resulthelp');
  }
}
// open the Help view at a topic's section, as a new history entry (seturl replaces it when it's the one showing)
function helpopen(topic,sec) {
  helpstate = {topic: topic, sec: sec || null};
  if($('#resulthelp').is(':visible')) {
    seturl(viewstate('help'));
    helpshow();
  } else {
    showview('resulthelp');
  }
}

// the Trades / Messages view drawn for tradestate / msgstate (as rulesshowview)
function tradeviewshow(view) {
  if($('#'+view).is(':visible')) {
    seturl(viewstate(view.replace(/^result/,'')), true);
    tradeload(function() { if(view == 'resulttrades') tradesrender(); else messagesrender(); });
  } else {
    showview(view);
  }
}

// the Bookshelf view drawn for rulesstate: showview draws it when the view isn't up yet, else draw it here
function rulesshowview() {
  if($('#resultrules').is(':visible')) {
    seturl(viewstate('rules'), true);
    rulesshow();
  } else {
    showview('resultrules');
  }
}

// The card editor (cardeditor.js, loaded on first use): the whole card, every instance and the MRP
// in one modal, saved together by Commit. No cardid: a new card.
function cardeditor(cardid=null,printid=null) {
  var open = function() { cardeditopen(cardid,printid); };
  if(window.cardeditloaded) { open(); return; }
  $.ajax({url: 'cardeditor.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(open)
    .fail(function() { modal('Edit card','<span class="error">Could not load the card editor.</span>'); });
}

// Card image upload (#12). Images use the modern layout only: printing.imagehash is the
// directory and printing.image[] holds {master, details, select} file names, so the URL
// is imageuri + imagehash + "/" + file. A printing has one directory, so every image of
// a printing lives in it. Uploads add to image[]; they never drop existing images.
// playtest: a playtest card's image. Its file can be opened by anyone who has the address, so the name gets a random piece:
// set initials and a number could be guessed
function imageuploaddefaults(cardid,printid,printing,playtest=false) {
  var hasimages = !!(printing.image && printing.image.length);
  var hash = (typeof printing.imagehash === 'string') ? printing.imagehash : '';
  if(!hash && printing.set && printing.set[0]) {
    // initials of the set name: "Rise of Jigoku" -> "RoJ"
    hash = printing.set[0].replace(/&[a-z]+;|<[^>]*>/gi,' ').split(/\s+/).map(w => w.charAt(0)).join('');
  }
  hash = hash.replace(/[^A-Za-z0-9_-]/g,'');
  // base name: the first uploaded (not converted from the old layout) image's, else <hash>_<number>, else <cardid>_<printid>
  var own = hasimages ? printing.image.find(e => e.master && !e.master.startsWith('printing_')) : null;
  var stem = own ? own.master.replace(/_master\.[a-z]+$/i,'')
           : (hash && printing.number && printing.number[0]) ? hash+'_'+String(printing.number[0]).padStart(3,'0')
           : cardid+'_'+printid;
  if(playtest && !own) { stem += '_'+randomname(); }
  if(hasimages) {
    // another image of the same printing: number it past the ones already there
    var n = printing.image.length+1;
    while(printing.image.some(e => e.master && e.master.startsWith(stem+'_'+n+'_master.'))) { n++; }
    stem += '_'+n;
  }
  return {"imagehash": hash, "stem": stem.replace(/[^A-Za-z0-9_.-]/g,''), "locked": hasimages};
}

// pica (vendored, ~54KB) is only needed here, so load it on first use.
function loadpica(callback,fail) {
  if(typeof pica !== 'undefined') { callback(); return; }
  $.ajax({url: 'pica.min.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(callback)
    .fail(fail || function() {
      $('#editimagestatus').html('<span class="error">Could not load pica.min.js</span>');
      $('#editimagebutton').prop('disabled',false);
    });
}

// Fit within w x h without enlarging, Lanczos3 + unsharp, like
// ootv-import/SCRIPTS/imagemogrify-generic.sh (convert -resize WxH -unsharp 0x.5).
function resizeimage(resizer,bitmap,w,h,mime,quality) {
  var scale = Math.min(w/bitmap.width, h/bitmap.height, 1);
  var canvas = document.createElement('canvas');
  canvas.width = Math.max(1,Math.round(bitmap.width*scale));
  canvas.height = Math.max(1,Math.round(bitmap.height*scale));
  return resizer.resize(bitmap, canvas, {filter: 'lanczos3', unsharpAmount: 100, unsharpRadius: 0.5, unsharpThreshold: 0})
    .then(c => resizer.toBlob(c, mime, quality || 0.92));
}

// Card images are WebP only (ootv-claude projects/webp-only-images.md; the same sizes as ootv-tools
// lib/cardimages.py and ootv-import's set import): master 745 on the short side q90 (the cap, the user
// 2026-10-28), details and select fitted inside 600 and 210 q80, and large 1490 on the short side q70
// (Patreon only, kept in <game>/private/ by /upload), made only from a picture whose short side is at least
// 1.1x the master's, 820 (the user, 2026-11-23: ">= 1.1x"; lib/cardimages.py LARGE_FROM). Nothing is enlarged;
// transparency is kept.
var CARDIMAGELARGEFROM = 820;
var CARDIMAGESIZES = {
  "master": {"short": 745, "q": 0.90},
  "details": {"w": 600, "h": 600, "q": 0.80},
  "select": {"w": 210, "h": 210, "q": 0.80},
  "large": {"short": 1490, "q": 0.70}
};
function randomname() {
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
}
function cardimagenames(stem) {
  var names = {};
  Object.keys(CARDIMAGESIZES).forEach(k => { names[k] = stem+'_'+k+'.webp'; });
  return names;
}
// whether this browser's canvas makes WebP (Safari's doesn't: it hands back a PNG)
function webpencodes() {
  try {
    var c = document.createElement('canvas');
    c.width = c.height = 1;
    return c.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  } catch(e) {
    return false;
  }
}
var WEBPNEEDED = 'This browser can\'t make WebP images, and card images are WebP only: use Chrome, Edge or Firefox.';
// every size of one picture: [{name, blob, size}], large only when the picture's short side is over the master's
function cardimagefiles(resizer,bitmap,names) {
  var short = Math.min(bitmap.width, bitmap.height);
  var sizes = Object.keys(CARDIMAGESIZES).filter(k => k != 'large' || short >= CARDIMAGELARGEFROM);
  return sizes.reduce(function(prev,k) {
    return prev.then(function(files) {
      var z = CARDIMAGESIZES[k];
      // a short-side size is a box as long as the picture on its long side
      var w = z.short ? (bitmap.width <= bitmap.height ? z.short : 100000) : z.w;
      var h = z.short ? (bitmap.width <= bitmap.height ? 100000 : z.short) : z.h;
      return resizeimage(resizer,bitmap,w,h,'image/webp',z.q).then(function(b) {
        if(b.type != 'image/webp') { throw new Error(WEBPNEEDED); }
        return files.concat([{"name": names[k], "blob": b, "size": k}]);
      });
    });
  }, Promise.resolve([]));
}

// Presigned PUT URLs from /upload for at most 10 files of one directory:
// {urls: [{name, url, headers}], backups: [{name, backup}]}. With overwrite, the server first copies
// each file that exists to a backup (<name>.bak-<time>.<ext>, listed in the image trash).
// Each call logs an 'upload' row (with cardid, when there is one) to the updatelog, except in a
// batch: log {logbatch: true} on the first call opens one row (the reply's logid), {logid} on the
// later ones adds to it, and uploadlogdone() writes the outcome.
function presignimages(db,hash,files,overwrite,cardid,printid,log) {
  return Promise.resolve($.ajax({
    type: "POST",
    url: apiuri+"/upload",
    contentType: 'application/json',
    dataType: 'json',
    data: JSON.stringify(Object.assign({"uid": getuid(), "database": db, "imagehash": hash, "overwrite": overwrite,
                          "cardid": cardid, "printingid": printid,
                          "files": files.map(f => ({"name": f.name, "contentType": f.blob.type}))}, log || {})),
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());}
  }));
}

// The outcome of a batch of uploads, as its log row's description: done {uploaded, failed, existing, replaced}
function uploadlogdone(db,hash,logid,done) {
  return Promise.resolve($.ajax({
    type: "POST",
    url: apiuri+"/upload",
    contentType: 'application/json',
    dataType: 'json',
    data: JSON.stringify({"uid": getuid(), "database": db, "imagehash": hash, "logid": logid, "done": done}),
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());}
  }));
}

// Which of these file names already exist in the directory: [{name, size, lastmodified}]
function checkimages(db,hash,names) {
  var chunks = [];
  for (let i = 0; i < names.length; i += 3000) { chunks.push(names.slice(i,i+3000)); }
  return Promise.all(chunks.map(chunk => Promise.resolve($.ajax({
    type: "POST",
    url: apiuri+"/upload",
    contentType: 'application/json',
    dataType: 'json',
    data: JSON.stringify({"uid": getuid(), "database": db, "imagehash": hash, "check": true, "files": chunk.map(n => ({"name": n}))}),
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());}
  })))).then(rets => [].concat(...rets.map(r => r.exists)));
}

// Presigned PUTs from /upload (at most 10 files per request), then the uploads.
// files: [{name, blob}]. A file that already exists (412) is an error.
function uploadimagefiles(db,hash,files,overwrite,cardid,printid) {
  var chunks = [];
  for (let i = 0; i < files.length; i += 10) { chunks.push(files.slice(i,i+10)); }
  return chunks.reduce(function(prev,chunk) {
    return prev.then(function() {
      return presignimages(db,hash,chunk,overwrite,cardid,printid).then(function(ret) {
        return Promise.all(ret.urls.map(function(u) {
          var f = chunk.find(f => f.name == u.name);
          return fetch(u.url, {method: 'PUT', headers: u.headers, body: f.blob}).then(function(r) {
            if(r.status == 412) { throw new Error(u.name+' already exists. Tick "Replace existing files" to overwrite it, or change the file name.'); }
            if(!r.ok) { throw new Error(u.name+': upload failed ('+r.status+')'); }
          });
        }));
      });
    });
  }, Promise.resolve());
}

function uploadimagetrigger() {
  var file = $('#editimagefile')[0].files[0];
  var hash = $('#editimagehash').val().trim();
  var stem = $('#editimagestem').val().trim();
  var overwrite = $('#editimageoverwrite').is(':checked');
  // the instance shown in the card editor (cardeditor.js), as edited so far
  var db = cardedit.db;
  var cardid = cardedit.cardid;
  var printid = cardedit.printid;
  var status = function(msg,err) { $('#editimagestatus').html('<span'+(err?' class="error"':'')+'>'+msg+'</span>'); };
  var printing = cardeditprinting();
  var existing = (printing.image && printing.image.length) ? printing.image : [];
  if(existing.length && printing.imagehash && hash != printing.imagehash) {
    status('This instance keeps its images in "'+htmlEncode(printing.imagehash)+'"; new images have to go there too.',1); return;
  }
  if(!file) { status('Choose an image file first.',1); return; }
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)) { status('The image must be PNG, JPEG or WebP.',1); return; }
  if(!webpencodes()) { status(WEBPNEEDED,1); return; }
  if(!hash.match(/^[A-Za-z0-9_-]+$/)) { status('Directory: letters, digits, _ or - only.',1); return; }
  if(!stem.match(/^[A-Za-z0-9_.-]+$/)) { status('File name: letters, digits, _ . or - only.',1); return; }
  var names = cardimagenames(stem);
  if(!overwrite && existing.some(e => e.master == names.master)) {
    status('This instance already has '+htmlEncode(names.master)+'. Change the file name, or tick "Replace existing files".',1); return;
  }
  // Replacing: if any of the files is already there, say so and wait for a second press
  var confirmkey = overwrite ? db+'/'+hash+'/'+names.master : null;
  if(confirmkey && $('#editimagebutton').data('confirmed') !== confirmkey) {
    $('#editimagebutton').prop('disabled',true);
    status('Checking for existing files...');
    checkimages(db,hash,Object.values(names)).then(function(exists) {
      $('#editimagebutton').data('confirmed',confirmkey).prop('disabled',false);
      if(!exists.length) { uploadimagetrigger(); return; }
      status(exists.map(e => htmlEncode(e.name)).join(', ')+(exists.length > 1 ? ' are' : ' is')+' already there and will be replaced. '+
             'The old files are kept as backups (<i>name</i>.bak-<i>time</i>). Press Upload image again to replace them.',1);
    }).catch(function(e) {
      $('#editimagebutton').prop('disabled',false);
      status('Could not check for existing files: '+htmlEncode((e.responseJSON && e.responseJSON.error) || e.responseText || e.message || String(e)),1);
    });
    return;
  }
  $('#editimagebutton').removeData('confirmed');
  var files = [];

  $('#editimagebutton').prop('disabled',true);
  status('Resizing...');
  new Promise(function(resolve,reject) { loadpica(resolve); })
    .then(function() { return createImageBitmap(file); })
    .then(function(bitmap) {
      return cardimagefiles(pica(),bitmap,names).then(function(made) {
        files = made;
        if(!made.some(f => f.size == 'large')) { delete names.large; }
      }).finally(function() { bitmap.close(); });
    })
    .then(function() {
      status('Uploading...');
      return uploadimagefiles(db,hash,files,overwrite,cardid,printid);
    })
    .then(function() {
      // The existing images, then the new one (or replace it in place), in the editor's copy of
      // the instance: Commit saves it.
      var image = existing.slice();
      var at = image.findIndex(e => e.master == names.master);
      if(at >= 0) { image[at] = names; } else { image.push(names); }
      printing.imagehash = hash;
      printing.image = image;
      // redraw the editor (its image list and image fields), and back to it: the box's work is done
      if(cardedit && cardedit.printid == printid && cardedit.view != 'json') {
        cardeditrender();
      }
      $('#cardeditupload').hide();
      cardeditstatus('Uploaded '+htmlEncode(names.master)+'. The instance now has '+image.length+' image(s): press Commit to save it to the card.');
    })
    .catch(function(e) {
      status('Error: '+htmlEncode(e.responseText || e.message || String(e)),1);
    })
    .finally(function() { $('#editimagebutton').prop('disabled',false); });
}

// Admin mass image upload: every chosen image goes to imageuri + <stub>/ as <name>_master.<ext>,
// with _details/_select made the same way as the card editor's upload. No card is changed: the
// set import (ootv-import set-import.py) or the card editor points printings at the files.
// Needs updateinstance (or *) on the game; /upload checks that again.
// Check files lists every irregularity (renamed files, files already there, corners, skipped
// files) and Upload then confirms them; replacing files needs its own tick as well.
var massimagerun = null;    // the upload in progress: {stop}
var massimageplan = null;   // the checked files waiting for Upload: {db, stub, imageuri, items, todo}
function loadmassimage() {
  adminpage('mass-image-upload');
  $('#loginlog, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin').empty();
  $('#discordadmin').empty();
  $('#artistsadmin').empty();
  $('#fielddescs').empty();
  $('#gameconfigadmin, #templatesadmin, #limitsadmin').empty();
  $('#admindoc').empty();
  $('#setimport, #importprofiles, #artcheck').hide();
  $('#updatelogpage').empty();
  $('#massimage').show();
  if(massimagerun) { return; }   // keep the form and results of the upload in progress
  massimageplan = null;
  if(!gamepermission('updateinstance')) {
    $('#massimage').text('Uploading images needs edit permission on '+dbinfo[database].name+'.');
    return;
  }
  $('#massimage').html($.templates("#template-massimage").render({"database": database, "name": dbinfo[database].name,
                                                                   "imageuri": dbinfo[database].imageuri}));
}

// What a chosen file uploads as: name.png -> name_master.webp, name_details.webp, ... (cardimagenames; a name
// already ending _master keeps its stem). Characters other than letters, digits, _ . - become _.
// _details/_select/_large files are skipped, since they're made from the master.
function massimageitem(file,playtest=false) {
  var item = {"file": file};
  var m = /^(.*?)(_master|_details|_select|_large)?\.(png|jpe?g|webp)$/i.exec(file.name);
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)) { item.skip = 'not a PNG, JPEG or WebP'; }
  else if(!m) { item.skip = 'the extension doesn\'t match the file type'; }
  else if(m[2] && m[2].toLowerCase() != '_master') { item.skip = 'made from the master, so not uploaded'; }
  else {
    var stem = m[1].replace(/[^A-Za-z0-9_.-]/g,'_');
    if(stem != m[1]) { item.renamed = true; }
    if(playtest) { stem += '_'+randomname(); }
    item.names = cardimagenames(stem);
  }
  return item;
}

// Corners of a card image: transparent, or opaque and looking rounded (a card photographed or
// scanned on a background). At 400px wide, each corner pixel is compared with the card's edge
// 10% along from it: on a rounded card the corner matches neither edge.
function cornerinfo(bitmap) {
  var w = 400, h = Math.max(20, Math.round(bitmap.height*400/bitmap.width));
  var canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  var ctx = canvas.getContext('2d', {willReadFrequently: true});
  ctx.drawImage(bitmap,0,0,w,h);
  var px = (x,y) => ctx.getImageData(x,y,1,1).data;
  var dist = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
  var dx = Math.round(w*0.1), dy = Math.round(h*0.1);
  var transparent = 0, rounded = 0;
  [[0,0,1,1],[w-1,0,-1,1],[0,h-1,1,-1],[w-1,h-1,-1,-1]].forEach(function(c) {
    var corner = px(c[0],c[1]);
    if(corner[3] < 16) { transparent++; return; }
    if(dist(corner,px(c[0]+c[2]*dx,c[1])) > 60 && dist(corner,px(c[0],c[1]+c[3]*dy)) > 60) { rounded++; }
  });
  return {"transparent": transparent == 4, "rounded": transparent < 4 && rounded >= 3};
}

function massimagerow(item,imageuri) {
  var row = item.row || (item.row = $('<tr>'));
  var name = $('<td>');
  if(item.names && item.result == 'uploaded') {
    name.append($('<a target="_blank">').attr('href',imageuri+item.names.master).text(item.names.master));
  } else if(item.names) {
    name.text(item.names.master);
  }
  var notes = item.skip ? [item.skip] : [];
  if(!item.skip) {
    if(item.result) { notes.push(item.message || item.result); }
    if(item.renamed) { notes.push('renamed: characters other than letters, digits, _ . - became _'); }
    if(item.replace && !item.result) { notes.push('replaces '+item.replace.join(', ')+' (the old files are kept as backups)'); }
    if(item.corners) { notes.push(item.corners); }
  }
  row.attr('class','massimage-'+(item.skip ? 'skipped' : item.result || (item.replace || item.renamed || item.corners ? 'irregular' : 'waiting')))
    .empty().append($('<td>').text(item.file.webkitRelativePath || item.file.name), name, $('<td>').text(notes.join('; ')));
  return row;
}

// Admin -> Set import / Import profiles: setimport-etl.js and setimport.js load on demand, then
// setimportopen() or importprofilesopen() (in setimport.js) draws the panel
function loadsetimport(open) {
  adminpage(open == 'importprofilesopen' ? 'import-profiles' : 'set-import');
  $('#loginlog, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin').empty();
  $('#discordadmin').empty();
  $('#artistsadmin').empty();
  $('#fielddescs').empty();
  $('#gameconfigadmin, #templatesadmin, #limitsadmin').empty();
  $('#admindoc').empty();
  $('#updatelogpage').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  var load = f => window.setimportetl && f == 'setimport-etl.js' || window.setimportopen && f == 'setimport.js' ? $.Deferred().resolve() :
                  $.ajax({url: f+'?v='+ootvversion, dataType: 'script', cache: true});
  $.when(load('setimport-etl.js'), load('setimport.js'))
    .done(function() { window[open](); })
    .fail(function() { $('#setimport').show().html('<span class="error">Could not load the set import code.</span>'); });
}

// Admin -> Artist check (artcheck.js, loaded on demand): a style vote and a signature read for one
// printing, done by a LAN worker (ootv-claude ARTIST-CHECK.md). cardid/printingid fill the form.
function artcheckload() {
  return window.artcheckopen ? $.Deferred().resolve() : $.ajax({url: 'artcheck.js?v='+ootvversion, dataType: 'script', cache: true});
}

function loadartcheck(cardid, printingid) {
  adminpage('artist-check');
  $('#artistsadmin').empty();
  $('#loginlog, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin').empty();
  $('#discordadmin').empty();
  $('#fielddescs').empty();
  $('#gameconfigadmin, #templatesadmin, #limitsadmin').empty();
  $('#admindoc').empty();
  $('#updatelogpage').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  $('#artcheck').show();
  if(!gamepermission('artcheck')) {
    $('#artcheck').text('The artist check needs the artcheck permission on '+dbinfo[database].name+'.');
    return;
  }
  artcheckload().done(function() { artcheckopen(cardid, printingid); })
    .fail(function() { $('#artcheck').html('<span class="error">Could not load the artist check code.</span>'); });
}

// the card editor's "Check artist": the result drawn into #target under the instance, with artist
// checkboxes and Fill in artist; kept in cardedit.artcheck so a redraw of the editor shows it again.
// task 'bugs' is "Check bugs" (L5R): the printed bugs, with Set printedbugs, kept in cardedit.bugcheck
function artcheckinline(target, cardid, printingid, task) {
  artcheckload().done(function() {
    artcheckrun(target, cardid, printingid, function(job) {
      var key = task == 'bugs' ? 'bugcheck' : 'artcheck';
      if(cardedit && cardedit.cardid == cardid) { (cardedit[key] = cardedit[key] || {})[printingid] = job; }
    }, printingid, task);
  })
    .fail(function() { $('#'+target).html('<span class="error">Could not load the artist check code.</span>'); });
}

// a changed stub, file choice or Replace tick needs a new check
function massimagereset() {
  if(massimagerun) { return; }
  massimageplan = null;
  $('#massimagereport').empty();
  $('#massimagetable').empty();
  $('#massimagestatus').empty();
}

function massimagestop() {
  if(massimagerun) { massimagerun.stop = true; }
  $('#massimagestatus').text('Stopping after the images being uploaded now...');
}

function massimagecontrols(disabled) {
  $('#massimagecheck, #massimagestub, #massimagedir, #massimagefiles, #massimageoverwrite, #massimageplaytest').prop('disabled',disabled);
}

function massimagecheck() {
  var db = $('#massimagedb').val();
  var stub = $('#massimagestub').val().trim();
  var replace = $('#massimageoverwrite').is(':checked');
  var imageuri = dbinfo[db].imageuri+stub+'/';
  var status = function(msg,err) { $('#massimagestatus').html('<span'+(err?' class="error"':'')+'>'+msg+'</span>'); };
  massimagereset();
  if(!stub.match(/^[A-Za-z0-9_-]+$/)) { status('Stub: letters, digits, _ or - only.',1); return; }
  if(!webpencodes()) { status(WEBPNEEDED,1); return; }
  var chosen = Array.from($('#massimagedir')[0].files).concat(Array.from($('#massimagefiles')[0].files))
    .filter(f => !f.name.startsWith('.'));
  if(!chosen.length) { status('Choose a folder or some image files first.',1); return; }

  var items = chosen.map(f => massimageitem(f,$('#massimageplaytest').is(':checked')));
  var seen = {};
  items.forEach(function(item) {
    if(!item.names) { return; }
    var first = seen[item.names.master];
    if(first) { item.skip = 'uploads as the same name as '+(first.webkitRelativePath || first.name); delete item.names; }
    else { seen[item.names.master] = item.file; }
  });
  var todo = items.filter(item => !item.skip);
  massimagecontrols(true);
  var checked = 0;
  status('Checking '+todo.length+' images...');
  // corners, a few images at a time
  var queue = todo.slice();
  var worker = function() {
    var item = queue.shift();
    if(!item) { return Promise.resolve(); }
    return createImageBitmap(item.file).then(function(bitmap) {
      var c = cornerinfo(bitmap);
      bitmap.close();
      if(c.rounded && item.file.type == 'image/jpeg') {
        item.corners = 'JPEG with rounded corners: PNG or WebP with the corners transparent is preferred';
      } else if(c.rounded) {
        item.corners = 'rounded corners that aren\'t transparent: make the area outside the corners transparent';
      }
    }, function() {
      item.skip = 'could not read the image';
    }).then(function() {
      if(++checked % 20 == 0) { status('Checking '+todo.length+' images... '+checked+' done'); }
      return worker();
    });
  };
  Promise.all([worker(), worker(), worker(), worker()])
    .then(function() {
      todo = todo.filter(item => !item.skip);
      if(!todo.length) { return []; }
      return checkimages(db,stub,[].concat(...todo.map(item => Object.values(item.names))));
    })
    .then(function(exists) {
      var there = {};
      exists.forEach(e => { there[e.name] = e; });
      todo.forEach(function(item) {
        var found = Object.values(item.names).filter(n => there[n]);
        if(!found.length) { return; }
        if(replace) { item.replace = found; }
        else { item.skip = 'already there ('+found.join(', ')+'); tick "Replace existing files" to replace'; }
      });
      todo = todo.filter(item => !item.skip);
      massimageplan = {"db": db, "stub": stub, "imageuri": imageuri, "items": items, "todo": todo};
      massimagereport(massimageplan);
      status('');
    })
    .catch(function(e) {
      status('Error: '+htmlEncode((e.responseJSON && e.responseJSON.error) || e.responseText || e.message || String(e)),1);
    })
    .finally(function() { massimagecontrols(false); });
}

// the irregularities, the file list, and the buttons that confirm them
function massimagereport(plan) {
  var count = f => plan.items.filter(f).length;
  var li = (n,text) => n ? '<li>'+n+' '+text+'</li>' : '';
  var renamed = count(i => !i.skip && i.renamed), corners = count(i => !i.skip && i.corners);
  var replacing = plan.todo.filter(i => i.replace), skipped = count(i => i.skip);
  var html = '<p><b>'+plan.todo.length+' of '+plan.items.length+' files to upload</b> to '+htmlEncode(plan.imageuri)+'</p>';
  var irregular = li(renamed, 'renamed: characters other than letters, digits, _ . - become _')+
    li(replacing.length, 'replace images already there ('+replacing.reduce((n,i) => n+i.replace.length,0)+' files). '+
       'Each old file is kept as <i>name</i>.bak-<i>time</i> and listed in the image trash.')+
    li(corners, 'have rounded corners that aren\'t transparent. PNG or WebP with the area outside the corners transparent is '+
       'preferred for cards with rounded corners (JPEG can\'t be transparent).')+
    li(skipped, 'skipped (see the list)');
  html += irregular ? '<p>Irregularities:</p><ul>'+irregular+'</ul>' : '<p>No irregularities.</p>';
  if(replacing.length) {
    html += '<p><label><input type="checkbox" id="massimagereplaceok" onchange="$(\'#massimagebutton\').prop(\'disabled\',!this.checked)" /> '+
            'Yes, replace the '+replacing.length+' images already there</label></p>';
  }
  if(plan.todo.length) {
    html += '<input type="button" id="massimagebutton" value="Upload '+plan.todo.length+' images'+(irregular ? ' as listed' : '')+'" onclick="massimageupload();"'+
            (replacing.length ? ' disabled' : '')+' /> ';
  }
  html += '<input type="button" value="Cancel" onclick="massimagereset();" />';
  $('#massimagereport').html(html);
  var table = $('#massimagetable').empty().append('<tr><th>File</th><th>Uploads as</th><th>Notes</th></tr>');
  plan.items.forEach(item => table.append(massimagerow(item,plan.imageuri)));
}

function massimageupload() {
  var plan = massimageplan;
  if(!plan || massimagerun) { return; }
  if(plan.todo.some(i => i.replace) && !$('#massimagereplaceok').is(':checked')) { return; }
  var status = function(msg,err) { $('#massimagestatus').html('<span'+(err?' class="error"':'')+'>'+msg+'</span>'); };
  var run = massimagerun = {"stop": false};
  massimagecontrols(true);
  $('#massimagereport').empty();
  $('#massimagestop').show();
  var todo = plan.todo, done = 0;
  // 2 images (up to 8 files: master, details, select, large) per /upload call, its limit being 10 files
  var groups = [];
  for (let i = 0; i < todo.length; i += 2) { groups.push(todo.slice(i,i+2)); }
  var dogroup = function(group) {
    var files = [];
    return Promise.all(group.map(function(item) {
      return createImageBitmap(item.file).then(function(bitmap) {
        return cardimagefiles(pica(),bitmap,item.names).then(function(mine) {
          mine.forEach(f => { f.item = item; });
          if(!mine.some(f => f.size == 'large')) { delete item.names.large; }
          files = files.concat(mine);
        }).finally(function() { bitmap.close(); });
      }).catch(function(e) {
        item.result = 'failed';
        item.message = 'could not read or resize the image: '+(e.message || e);
      });
    })).then(function() {
      if(!files.length) { return; }
      // replace only in the calls that were confirmed to; elsewhere S3 refuses to overwrite (412)
      // one updatelog row for the whole run: the first call opens it, the rest add to it
      var log = run.logid ? {"logid": run.logid} : {"logbatch": true};
      return presignimages(plan.db,plan.stub,files,group.some(i => i.replace),null,null,log).then(function(ret) {
        if(ret.logid) { run.logid = ret.logid; }
        (ret.backups || []).forEach(function(b) {
          var f = files.find(f => f.name == b.name);
          if(f) { f.backup = b.backup; }
        });
        return Promise.all(ret.urls.map(function(u) {
          var f = files.find(f => f.name == u.name);
          return fetch(u.url, {method: 'PUT', headers: u.headers, body: f.blob})
            .then(r => { f.outcome = r.ok ? 'uploaded' : (r.status == 412) ? 'already there' : 'failed ('+r.status+')'; })
            .catch(e => { f.outcome = 'failed ('+(e.message || e)+')'; });
        }));
      });
    }).then(function() {
      group.forEach(function(item) {
        var mine = files.filter(f => f.item === item);
        if(mine.length) {
          var outcomes = mine.map(f => f.outcome);
          var backups = mine.filter(f => f.backup).map(f => f.backup);
          if(outcomes.every(o => o == 'uploaded')) {
            item.result = 'uploaded';
            item.message = backups.length ? 'replaced; old files kept as '+backups.join(', ') : 'uploaded';
          } else if(outcomes.every(o => o == 'already there')) {
            item.result = 'exists';
            item.message = 'already there (added since the check), not replaced';
          } else {
            item.result = 'failed';
            item.message = mine.map(f => f.size+': '+f.outcome).join(', ')+(backups.length ? '; backups made: '+backups.join(', ') : '');
          }
        }
        done++;
        massimagerow(item,plan.imageuri);
      });
      status('Uploaded '+done+' of '+todo.length+'...');
    });
  };

  status('Uploading...');
  new Promise(function(resolve,reject) { loadpica(resolve, function() { reject(new Error('Could not load pica.min.js')); }); })
    .then(function() {
      return groups.reduce(function(prev,group) {
        return prev.then(function() { if(!run.stop) { return dogroup(group); } });
      }, Promise.resolve());
    })
    .then(function() {
      var count = r => todo.filter(item => item.result == r).length;
      var replaced = todo.filter(item => item.result == 'uploaded' && item.replace).length;
      if(run.logid) {
        uploadlogdone(plan.db,plan.stub,run.logid,{"uploaded": count('uploaded'), "failed": count('failed'),
                                                    "existing": count('exists'), "replaced": replaced})
          .catch(e => console.log(['uploadlogdone failed',e]));
      }
      var skipped = plan.items.length - todo.length;
      var left = todo.filter(item => !item.result).length;
      status((run.stop ? 'Stopped. ' : 'Done. ')+count('uploaded')+' uploaded to '+htmlEncode(plan.imageuri)+
             (replaced ? ' ('+replaced+' replaced, old files kept as backups)' : '')+
             (count('exists') ? ', '+count('exists')+' already there' : '')+
             (count('failed') ? ', '+count('failed')+' failed' : '')+
             (skipped ? ', '+skipped+' skipped' : '')+
             (left ? ', '+left+' not started' : '')+'.', count('failed') > 0);
    })
    .catch(function(e) {
      // /upload refused (permission, bad input, a backup copy failed) or pica didn't load
      if(run.logid) {
        var count = r => todo.filter(item => item.result == r).length;
        uploadlogdone(plan.db,plan.stub,run.logid,{"uploaded": count('uploaded'), "failed": count('failed'),
                                                    "existing": count('exists'),
                                                    "replaced": todo.filter(item => item.result == 'uploaded' && item.replace).length})
          .catch(e => console.log(['uploadlogdone failed',e]));
      }
      status('Error: '+htmlEncode((e.responseJSON && e.responseJSON.error) || e.responseText || e.message || String(e))+
             '. '+done+' of '+todo.length+' images were done.',1);
    })
    .finally(function() {
      massimagerun = null;
      massimageplan = null;
      massimagecontrols(false);
      $('#massimagestop').hide();
    });
}

function importlisttrigger() {
    // pasted text goes up as the file, so /import reads both the same way
    var form = new FormData($('#importform')[0]);
    var pasted = $("#importpaste").val().trim(), file = $('#importform input[name=file]')[0].files[0];
    if(!pasted && !file) {
      $("#importstatus").html('<div class="error">Paste a list or pick a file first.</div>');
      return;
    }
    Promise.resolve(pasted || file.text()).then(function(text) {
      var arc = importlegalityarc($('#importlegality').val());
      form.set('file', new Blob([(arc ? 'Legality: '+arc+'\n' : '')+text], {type: 'text/plain'}), pasted ? 'pasted.txt' : file.name);
      importlistsend(form);
    });
}
// "Printings from": the arc whose printings /import picks; a derived format (Ivory Strict) is its base format's
function importlegalityarc(value) {
    value = (value || '').replace(/&nbsp;/g," ").trim();
    var base = (cache_select("legality.sortregex") || []).map(function(l) { return l.replace(/&nbsp;/g," "); })
        .filter(function(b) { return value == b || value.indexOf(b+" ") == 0; })
        .sort(function(a,b) { return b.length - a.length; })[0];
    return base || value;
}
function importlistsend(form) {
    $("#importprogress").show();
    $("#importform").hide();
    $("#importstatus").html("");
    $.ajax({
	    // Your server script to process the upload
	    url: apiuri+'/import',
	    type: 'POST',
      
	    // Form data
	    data: form,
      
	    // Tell jQuery not to process data or worry about content-type
	    // You *must* include these options!
	    cache: false,
	    contentType: false,
	    processData: false,
      
	    // Custom XMLHttpRequest
	    xhr: function () {
	      var myXhr = $.ajaxSettings.xhr();
	      if (myXhr.upload) {
		      // For handling the progress of the upload
		      myXhr.upload.addEventListener('importprogress', function (e) {
		        if (e.lengthComputable) {
			        $('#importprogress').attr({
			          value: e.loaded,
			          max: e.total,
			        });
		        }
		      }, false);
	      }
	      return myXhr;
	    },
      
	    success: function(data) {
	      console.log("success");
	      console.log(data);
	      $("#importprogress").hide();
	      var importsuccess = $.templates("#template-importsuccess");
	      $("#importfailedval").val(data.failed.join("\n"));
	      $("#importdataval").val(JSON.stringify(data.list));
	      // Replace overwrites the list (importlistfinalize): say so when it has cards
	      var adds = $('#importform input[name=importmode]:checked').val() != 'replace';
	      var current = cache_thing("list",$("#importlistid").val());
	      var replaces = !adds && current && current.list && current.list.Items && current.list.Items[0] ? current.list.Items[0].totalcount : 0;
	      $("#importstatus").html(importsuccess.render({"numresults":data.list.length,"numfailed":data.failed.length,"failed":data.failed.join("\n"),"replaces":replaces,"adds":adds}));
	    },

	    error: function(data) {
	      console.log("error");
	      console.log(data);
	      $("#importprogress").hide();
	      $("#importform").show(); // the paste is still there to fix and retry
	      var why = data.responseJSON && data.responseJSON.error ? data.responseJSON.error : (data.message ? data.message : (data.statusText ? data.statusText : print_r(data,1)));
	      $("#importstatus").html('<div class="error">Error</div><br /><br />'+_.escape(why));
	    }
    });
}

// the import's Yes: Replace saves the imported entries as the list; Add loads the list and adds them to it
// (one entry per card, printing and foil, as addlistitem does), then saves it
function importlistfinalize() {
    var listid = $("#importlistid").val(), entries = JSON.parse($("#importdataval").val());
    if($('#importform input[name=importmode]:checked').val() == 'replace') {
      listinfoupdate(listid,'list',JSON.stringify(entries));
    } else if(listeditable(listid)) {
      listinfo(listid,false,null,function() {
        var list = cache_thing("list",listid);
        entries.forEach(function(e) { listitemchange(list,e.cardid,e.printing,parseInt(e.quantity),false,e.foil||''); });
        listcounts(list);
        cache_thing("list",listid,list);
        listitemsdone(listid);
      });
    }
    nomodal();
}

// ***********************  import files as new lists **************
// Many files at once, into a folder: each file is read by /import (as the Import menu item reads one) and made
// a new list named after the file, in that folder. Opened by a folder's Import files button, the directory's
// Import files button (the open folder), or files dropped on the directory (dirfiledrop*).
var importfilespicked = [];   // the files waiting in the dialog
var importfilesfolder = '';   // the folder they go in
function importfiles(folder,files=null) {
  if(!getuidsafe()) { return; }
  importfilesfolder = folder || '';
  importfilespicked = [];
  modal("Import files as new lists",$.templates("#template-importfiles").render({
    "folder": importfilesfolder ? importfilesfolder.split('/').join(' › ') : "All lists (top level)",
    "snm": snmallowed()}));
  $('#importfileslegality').html(listlegalityoptions(''));
  $('#importfileslegality option[value=""]').text("Each file's own, else the default printing");
  if($('#importfileslegality option').length < 2) { $('.importlegalityrow').hide(); }
  if(files) { importfilesadd(files); }
}
function getuidsafe() {
  var user = cache_thing("user","data");
  return user && user.oracle && user.oracle[0] ? user.oracle[0].uid : null;
}
// files picked or dropped (a FileList or array): added to the ones waiting, without repeats
function importfilesadd(files) {
  Array.prototype.forEach.call(files || [],function(f) {
    if(!importfilespicked.some(function(p) { return p.name == f.name && p.size == f.size && p.lastModified == f.lastModified; })) {
      importfilespicked.push(f);
    }
  });
  importfilesdraw();
}
function importfilesname(file) {
  return (file.name.replace(/\.[^.\/]{1,5}$/,'').replace(/_/g,' ').trim() || file.name).substring(0,200);
}
function importfilesdraw() {
  $('#importfileslist').html(importfilespicked.map(function(f,i) {
    return '<li data-i="'+i+'"><span class="importfilesname">'+_.escape(importfilesname(f))+'</span> <small>'+_.escape(f.name)+'</small>'+
      ' <span class="importfilesstate"><button class="iiconic inegative" aria-label="Leave out" onclick="importfilesremove('+i+');">'+
      '<svg class="feather"><use xlink:href="res/feather-sprite.svg#x-circle"></svg></button></span></li>';
  }).join(''));
  $('#importfilesgo').prop('disabled',!importfilespicked.length)
    .val(importfilespicked.length > 1 ? 'Import '+importfilespicked.length+' files' : 'Import');
}
function importfilesremove(i) {
  importfilespicked.splice(i,1);
  importfilesdraw();
}
// one file at a time: /import, then the new list; each row says how it went
function importfilesrun() {
  var files = importfilespicked.slice(), folder = importfilesfolder;
  if(!files.length) { return; }
  var fieldlist = $('#importfilesform select[name=fieldlist]').val(), type = $('#importfilestype').val();
  var legality = $('#importfileslegality').val() || '', arc = importlegalityarc(legality);
  $('#importfilesform').find('input,select,button').prop('disabled',true);
  $('#importfilesform').addClass('importfilesrunning');
  var made = 0, problems = 0;
  var row = function(i) { return $('#importfileslist li[data-i='+i+']'); };
  var say = function(i,cls,html) { row(i).find('.importfilesstate').attr('class','importfilesstate '+cls).html(html); };
  var next = function(i) {
    if(i >= files.length) {
      $('#importfilesstatus').html('<b>'+made+' list'+(made!=1?'s':'')+' made</b>'+(problems ? ', '+problems+' with problems' : '')+
        '. <span class="button gray" onclick="nomodal();">Close</span>');
      return;
    }
    var file = files[i];
    say(i,'','<progress></progress>');
    file.text().then(function(text) {
      var form = new FormData();
      form.set('table',database);
      form.set('fieldlist',fieldlist);
      form.set('file',new Blob([(arc ? 'Legality: '+arc+'\n' : '')+text],{type: 'text/plain'}),file.name);
      $.ajax({url: apiuri+'/import', type: 'POST', data: form, cache: false, contentType: false, processData: false,
        success: function(data) {
          var failed = (data.failed || []).filter(function(l) { return String(l).trim(); });
          if(!data.list || !data.list.length) {
            problems++;
            say(i,'importfilesbad','No cards found, so no list'+importfilesfailed(failed));
            next(i+1);
            return;
          }
          var json = {"name": importfilesname(file), "list": data.list, "public": false, "type": type};
          if(folder) { json.folder = folder; }
          if(legality) { json.legality = legality; }
          var cards = data.list.reduce(function(n,e) { return n + (parseInt(e.quantity) || 0); },0);
          newlist(json,function(listid) {
            made++;
            if(failed.length) { problems++; }
            say(i,failed.length ? 'importfilesbad' : 'importfilesok',
              '<a href="#" onclick="nomodal(); listinfo(\''+listid+'\',true); return false;">'+cards+' card'+(cards!=1?'s':'')+'</a>'+
              (failed.length ? ', '+failed.length+' line'+(failed.length!=1?'s':'')+' not found'+importfilesfailed(failed) : ''));
            next(i+1);
          },function(why) {
            problems++;
            say(i,'importfilesbad','The list wasn\'t made: '+_.escape(why));
            next(i+1);
          });
        },
        error: function(xhr) {
          problems++;
          var why = xhr.responseJSON && xhr.responseJSON.error ? xhr.responseJSON.error : (xhr.statusText || 'error');
          say(i,'importfilesbad','Couldn\'t read it: '+_.escape(why));
          next(i+1);
        }
      });
    },function() {
      problems++;
      say(i,'importfilesbad','Couldn\'t open the file');
      next(i+1);
    });
  };
  $('#importfilesstatus').html('Importing&hellip;');
  next(0);
}
// files dropped on the dialog itself are added to it (until the import starts)
$(document).on("dragover","#importfilesform",function(e) {
  var dt = e.originalEvent.dataTransfer;
  if(!dt || Array.prototype.indexOf.call(dt.types || [],'Files') < 0 || $(this).hasClass('importfilesrunning')) { return; }
  e.preventDefault();
  dt.dropEffect = "copy";
  var form = $(this).addClass('importfilesdrop');
  clearTimeout(dirfiletimer);
  dirfiletimer = setTimeout(function() { form.removeClass('importfilesdrop'); },250);
}).on("drop","#importfilesform",function(e) {
  var dt = e.originalEvent.dataTransfer;
  if(!dt || !dt.files || !dt.files.length || $(this).hasClass('importfilesrunning')) { return; }
  e.preventDefault();
  $(this).removeClass('importfilesdrop');
  importfilesadd(dt.files);
});
function importfilesfailed(failed) {
  return failed.length ? '<details><summary>Lines not found</summary><pre>'+_.escape(failed.join('\n'))+'</pre></details>' : '';
}
// ***********************  export a folder's lists **************
// Many lists at once, in one format: a folder's Export files button, or the path bar's (the open folder). The lists
// are exported one after another the way each list's Download menu does it (listinfo with a listoutput), but
// listfileout hands each file to listbatch instead of downloading it. One list downloads as its own file; more
// come as one zip (pdfzip), a subfolder's lists in that folder inside it. PDF formats ask the PDF options once
// (pdfdialog with pdfdialogstate.batch), and every list is made with them.
var exportfilesfolder = '';   // the folder whose lists are offered
var exportfilespicked = [];   // the lists offered: [{list, path (folder inside the export folder)}]
var listbatch = null;         // an export running: {files, notes, next(ok, why)}
function exportfiles(folder) {
  if(!getuidsafe()) { return; }
  exportfilesfolder = folder || '';
  modal("Export lists",$.templates("#template-exportfiles").render({
    "folder": exportfilesfolder ? exportfilesfolder.split('/').join(' › ') : "All lists (top level)",
    "subfolders": folderchildren(exportfilesfolder).length > 0,
    "snm": snmallowed(), "pdf": pdfallowed(), "headers": outputheaders}));
  exportfilespick();
}
// the lists in the folder (and its subfolders when ticked), in the directory's sort, all ticked
function exportfilespick() {
  var dir = cache_thing("list","data");
  var folders = [exportfilesfolder];
  if($('#exportfilessub').is(':checked')) {
    folders = folders.concat(foldertree(exportfilesfolder));
  }
  var sort = dirsortstate();
  exportfilespicked = [];
  folders.forEach(function(folder) {
    var path = exportfilesfolder ? folder.substring(exportfilesfolder.length).replace(/^\//,'') : folder;
    sortlists(((dir && dir.lists) ? dir.lists.Items : []).filter(function(list) { return listfolder(list) == folder; }),sort)
      .forEach(function(list) { exportfilespicked.push({'list': list, 'path': path}); });
  });
  $('#exportfileslist').html(exportfilespicked.length ? exportfilespicked.map(function(p,i) {
    return '<li data-i="'+i+'"><label><input type="checkbox" class="exportfilesbox" checked onchange="exportfilesdraw();" /> '+
      '<span class="importfilesname">'+_.escape(p.list.name || 'Untitled')+'</span></label>'+
      (p.path ? ' <small>'+_.escape(p.path.split('/').join(' › '))+'</small>' : '')+
      ' <span class="importfilesstate"></span></li>';
  }).join('') : '<li>No lists here.</li>');
  exportfilesdraw();
}
function exportfilesall(on) {
  $('#exportfileslist .exportfilesbox').prop('checked',on);
  exportfilesdraw();
}
function exportfilesdraw() {
  var n = $('#exportfileslist .exportfilesbox:checked').length;
  var format = $('#exportfilesformat').val();
  $('.exportfilesheaders').toggle(format == 'texttab');
  $('#exportfilesgo').prop('disabled',!n).val(n > 1 ? 'Export '+n+' lists' : 'Export');
}
// PDF formats: the PDF options first (pdfgenerate comes back to exportfilesstart); text formats start now
function exportfilesrun() {
  var format = $('#exportfilesformat').val();
  var picks = [];
  $('#exportfileslist li').each(function() {
    if($(this).find('.exportfilesbox').is(':checked')) { picks.push(parseInt($(this).attr('data-i'))); }
  });
  if(!picks.length) { return; }
  var run = {'format': format, 'picks': picks, 'headers': $('#exportfilesheaders').is(':checked'),
             'html': $('#modal-content').html(), 'sub': $('#exportfilessub').is(':checked')};
  if(format == 'pdf' || format == 'mpc') {
    pdfdialogstate = {'mode': 'print', 'batch': run};
    var o = pdfstartoptions();
    o.layout = (format == 'mpc') ? 'mpc' : 'sheet';
    pdfrender(o);
    return;
  }
  exportfilesstart(run, null);
}
// pdf: the PDF dialog's options, or null for text
function exportfilesstart(run, pdf) {
  // back to the export dialog, as it was, to show how each list goes
  modal("Export lists",run.html);
  $('#exportfilesformat').val(run.format);
  $('#exportfilessub').prop('checked',run.sub);
  $('#exportfilesheaders').prop('checked',run.headers);
  $('#exportfileslist li').each(function() {
    $(this).find('.exportfilesbox').prop('checked',run.picks.indexOf(parseInt($(this).attr('data-i'))) > -1);
  });
  $('#exportfilesform').find('input,select,button').prop('disabled',true);
  $('#exportfilesform').addClass('importfilesrunning');
  var picks = run.picks.map(function(i) { return {'i': i, 'p': exportfilespicked[i]}; });
  var format = (pdf && pdf.layout == 'mpc') ? 'mpc' : run.format;
  var row = function(i) { return $('#exportfileslist li[data-i='+i+']'); };
  var say = function(i,cls,html) { row(i).find('.importfilesstate').attr('class','importfilesstate '+cls).html(html); };
  var used = {}, made = 0, problems = 0;
  var zipname = 'ootv_'+filenamecleaner(exportfilesfolder ? foldername(exportfilesfolder) : 'lists')+'_'+format;
  var batch = {'files': [], 'notes': []};
  listbatch = batch;
  // the choice made here, not the list menus' Headers in downloads (listinfo adds noheaders from it)
  var headers = outputheaders;
  outputheaders = true;
  var finish = function() {
    listbatch = null;
    outputheaders = headers;
    if(batch.files.length && picks.length == 1) {
      // one list: its file as its own Download menu gives it (MakePlayingCards: its zip of 1.pdf, 2.pdf, ...)
      var parts = batch.files[0].name.split('/');
      if(format == 'mpc') {
        listdownload(pdfzip(batch.files.map(function(f) { return {'name': f.name.split('/').pop(), 'data': f.data}; })), parts[parts.length-2]+'.zip');
      } else {
        listdownload(new Blob([batch.files[0].data]), parts.pop());
      }
    } else if(batch.files.length) {
      listdownload(pdfzip(batch.files), zipname+'.zip');
    }
    $('#exportfilesstatus').html('<b>'+made+' of '+picks.length+' list'+(picks.length!=1?'s':'')+' exported</b>'+(problems ? ', '+problems+' with problems' : '')+
      (batch.files.length ? '' : ', nothing to download')+'. <span class="button gray" onclick="nomodal();">Close</span>');
  };
  var next = function(k) {
    if(k >= picks.length) { finish(); return; }
    var i = picks[k].i, p = picks[k].p;
    // a name for the list's file(s), not used twice in the same folder of the zip
    var base = 'ootv_'+filenamecleaner(p.list.name || 'list'), name = base;
    for(var n = 2; used[p.path+'/'+name]; n++) { name = base+'_'+n; }
    used[p.path+'/'+name] = true;
    batch.dir = p.path ? p.path.split('/').map(filenamecleaner).join('/')+'/' : '';
    batch.notes = [];
    batch.next = function(ok, why) {
      batch.next = null;
      var notes = batch.notes.length ? '<details><summary>Problems</summary><pre>'+_.escape(batch.notes.join('\n'))+'</pre></details>' : '';
      if(ok) {
        made++;
        if(notes) { problems++; }
        say(i, notes ? 'importfilesbad' : 'importfilesok', 'Done'+notes);
      } else {
        problems++;
        say(i,'importfilesbad',_.escape(why || 'Not exported')+notes);
      }
      next(k+1);
    };
    say(i,'','<progress></progress>');
    var output;
    if(format == 'texttab' || format == 'textsnm') {
      output = format+',filename:'+name+((format == 'textsnm' || !run.headers) ? ',noheaders' : '');
    } else {
      pdfoptions = $.extend({}, pdf);
      pdfbacksready = false;
      output = 'pdf,filename:'+name+(format == 'mpc' ? '_mpc' : '');
    }
    listinfo(p.list.listid,false,output);
  };
  $('#exportfilesstatus').html('Exporting&hellip;');
  next(0);
}
// an export's file: into the running batch (exportfilesstart), else downloaded. files: [{name, data: Uint8Array}],
// as many as one list makes (MakePlayingCards' one PDF a card)
function listfileout(blob, filename, files=null) {
  if(!listbatch) {
    listdownload(blob, filename);
    return;
  }
  var batch = listbatch;
  if(files) {
    var folder = filename.replace(/\.zip$/,'');
    files.forEach(function(f) { batch.files.push({'name': batch.dir+folder+'/'+f.name, 'data': f.data}); });
    if(batch.next) { batch.next(true); }
    return;
  }
  blob.arrayBuffer().then(function(buffer) {
    batch.files.push({'name': batch.dir+filename, 'data': new Uint8Array(buffer)});
    if(batch.next) { batch.next(true); }
  });
}
// an export that made no file: the batch goes on to the next list; on its own, the reason as an alert
function listfilefail(why) {
  if(listbatch && listbatch.next) {
    listbatch.next(false, why);
  } else if(!listbatch) {
    alert(why);
  }
}
// something wrong that still makes a file (images that didn't load): noted on the batch's row, else an alert
function listfilenote(why) {
  if(listbatch) {
    listbatch.notes.push(why);
  } else {
    alert(why);
  }
}
function listdownload(blob, filename) {
  var url = URL.createObjectURL(blob);
  data_url_to_download(url, filename);
  setTimeout(function() { URL.revokeObjectURL(url); }, 60000);
}

// files dragged from the computer onto the directory: dropped on a folder they go in it, anywhere else in the
// open folder. (Lists and folders dragged inside the directory are dirdrag, above.)
var dirfiletimer = null;
function dirfiledrag(e) {
  var dt = e.originalEvent.dataTransfer;
  return !dirdrag && dt && Array.prototype.indexOf.call(dt.types || [],'Files') > -1 &&
    $(e.target).closest('#resultdir').length && $('#resultdir').is(':visible') && !!getuidsafe();
}
function dirfiletarget(e) {
  var el = dirdroptarget(e.target);
  return el.length ? el.attr("data-folder") : dirpath();
}
function dirfileclear() {
  clearTimeout(dirfiletimer);
  $("#resultdir").removeClass("dirfiledrop");
  dirdropclear();
  if(dirghost && !dirdrag) {
    dirghost.remove();
    dirghost = null;
  }
}
$(document).on("dragover",function(e) {
  if(!dirfiledrag(e)) { return; }
  e.preventDefault();
  e.originalEvent.dataTransfer.dropEffect = "copy";
  var el = dirdroptarget(e.target), folder = dirfiletarget(e);
  $("#resultdir").addClass("dirfiledrop");
  if(!el.hasClass("dirdropover")) {
    dirdropclear();
    el.addClass("dirdropover");
  }
  if(!dirghost) {
    dirghost = $('<div class="dirdragghost dirghostok"><div class="dirghostname"><svg class="feather"><use xlink:href="res/feather-sprite.svg#upload"></svg> '+
      '<span>Import as new lists</span></div><div class="dirghosttarget"></div></div>').appendTo("body");
  }
  dirghost.find(".dirghosttarget").text("→ "+(folder ? foldername(folder) : "All lists (top level)"));
  var w = dirghost.outerWidth(), h = dirghost.outerHeight(), x = e.originalEvent.clientX, y = e.originalEvent.clientY;
  dirghost.css({"left": Math.max(6,Math.min(x+16,window.innerWidth-w-6)), "top": Math.max(6,Math.min(y+20,window.innerHeight-h-6))});
  // dragover repeats while the files are over the directory; when it stops they've left (or the drag ended)
  clearTimeout(dirfiletimer);
  dirfiletimer = setTimeout(dirfileclear,250);
});
$(document).on("drop",function(e) {
  if(!dirfiledrag(e)) { return; }
  e.preventDefault();
  var folder = dirfiletarget(e), files = e.originalEvent.dataTransfer.files;
  dirfileclear();
  if(files && files.length) { importfiles(folder,files); }
});

//   *********************************   fetching / querying the api ******************8
// A card opened from a link (no search before it): from the search index like a result (/search cardid=), with its
// counts (ootv-claude projects/card-counts.md). Its rulings and Rules Q&A come only when opened (cardextras).
// A card the index doesn't have (written seconds ago) comes from DynamoDB as before.
function cardfetch(cardid,prid=null,qs=null,handler=null) {
  $.ajax({
    type: 'POST',
    url: apiuri+'/search',
    contentType: 'application/json',
    dataType: 'json',
    data: JSON.stringify({table: database, cardid: String(parseInt(cardid)), size: 1}),
    success: function(raw) {
      var hit = raw && raw.hits && raw.hits.hits && raw.hits.hits[0];
      if(!hit || !hit._source || String(hit._source.cardid) != String(parseInt(cardid))) {
        cardfetchwhole(cardid,prid,qs,handler);
        return;
      }
      var data = preparecard(hit._source);
      cache_card(data);
      docard(data,prid,qs);
      if(handler) { handler(); }
    },
    error: function() { cardfetchwhole(cardid,prid,qs,handler); }
  });
}
function cardfetchwhole(cardid,prid=null,qs=null,handler=null) {
  $.ajax({
    type: 'GET',
    url: apiuri+"/oracle-fetch?table="+database+"&cardid="+cardid,
    contentType: 'application/json',
    dataType: 'json',
    responseType: 'application/json',
    success: function(data) {
	    data = preparecard(data);
	    cache_card(data);
	    docard(data,prid,qs);
      if(handler) { handler(); }
    },
    error: function(error) { console.log("Epic Fail: "+JSON.stringify(error)); }
  });
}

// A list's cards from the search index, LISTPREFETCHCHUNK per /search cardid= (ootv-claude projects/card-counts.md):
// the same cards search results draw, with their counts, and without rulings, Rules Q&A and the update log, which only
// the card page shows (it fetches the whole card for them, as from a search result). ~2 KB a card against ~25 KB from
// /oracle-fetch, which answered an ~800-card collection over Lambda's 6 MB limit (413, 2026-11-03) at 50 a request.
// A chunk the search can't answer comes from /oracle-fetch instead, 50 at a time as before. Cards deleted from the
// site are left out of either answer (#188); refreshlist flags them. The callback runs once every chunk has answered.
var LISTPREFETCHCHUNK = 250;
var LISTFETCHCHUNK = 50;      // /oracle-fetch's: ~25 KB a card
function listprefetch(listids,callback=null) {
    console.log(['listprefetch',listids.length+' cards',callback]);
    var chunks = [];
    for(var i = 0; i < listids.length; i += LISTPREFETCHCHUNK) {
	chunks.push(listids.slice(i, i+LISTPREFETCHCHUNK));
    }
    var failed = false;
    var whole = function(ids) {
	var parts = [];
	for(var i = 0; i < ids.length; i += LISTFETCHCHUNK) {
	    parts.push(ids.slice(i, i+LISTFETCHCHUNK));
	}
	return $.when.apply($, parts.map(function(part) {
	    return $.ajax({
		type: 'GET',
		url: apiuri+"/oracle-fetch?table="+database+"&cardid="+part.join(),
		dataType: 'json',
		success: function(data) {
		    [].concat(data).forEach(function(c) {
			if(c && c.cardid) { cache_card(preparecard(c)); }
		    });
		},
		error: function(error) {
		    console.log("Epic Fail: "+JSON.stringify(error));
		    // 404 "Card not found": every card of this part was deleted, still show the rest of the list
		    if(error.status != 404) { failed = true; }
		}
	    }).then(null,function() { return $.Deferred().resolve(); });
	}));
    };
    $.when.apply($, chunks.map(function(ids) {
	return $.ajax({
	    type: 'POST',
	    url: apiuri+'/search',
	    contentType: 'application/json',
	    dataType: 'json',
	    data: JSON.stringify({table: database, cardid: ids.map(function(id) { return parseInt(id); }).join(), size: ids.length})
	}).then(function(raw) {
	    ((raw && raw.hits && raw.hits.hits) || []).forEach(function(h) {
		if(h && h._source && h._source.cardid) { cache_card(preparecard(h._source)); }
	    });
	}, function(error) {
	    console.log(["listprefetch: search failed, from DynamoDB", error.status]);
	    return whole(ids);
	});
    })).then(function() {
	if(callback && !failed) {
	    callback[0](callback[1],callback[2],callback[3],callback[4],callback[5]);
	}
    });
}

// A fetched card, ready for the templates: card.printingreverse maps each reverse searchable's
// values (and printingid) to the index of the printing that has it.
function preparecard(card) {
    card.printingreverse = {printingid: {}};
    for(var p = 0; p < card.printing.length; p++) {
        card.printingreverse.printingid[card.printing[p].printingid] = p;
    }
    //DONE for onyx: the searchables in l5r.js are the place to specify reverse.. but i want a hidden printing.legality
    // KEEP IN SYNC: a new reverse field (one more search that picks the version shown) also goes in searchaddallversioned
    for(seakey in searchables[database]) {
        sea = searchables[database][seakey];
        if((typeof sea === 'object') && ('reverse' in sea)) {
            card.printingreverse[seakey.replace("printing.","")] = {};
            for(var p = 0; p < card.printing.length; p++) {
                if(seakey.replace("printing.","") in card.printing[p]) {
                    // index every value (a printing can be legal in several arcs), not just the first
                    [].concat(card.printing[p][seakey.replace("printing.","")]).forEach(function(v) {
                        card.printingreverse[seakey.replace("printing.","")][v] = p;
                    });
                }
            }
            if(jQuery.isEmptyObject(card.printingreverse[seakey.replace("printing.","")])) {
                delete card.printingreverse[seakey.replace("printing.","")];
            }
        }
    }
    return card;
}

function redrawcardforselect() {
    // on a cold cache the card can render before a select it sorts by arrives (sortlegality,
    // sortprintings); redraw it once the select is cached, if the card view is showing
    if($("#resultcard").is(":visible") && $("#lastcardid").val() && cache_card_is($("#lastcardid").val())) {
	docardid( $("#lastcardid").val(), lastcardprid(), cardqs());
    }
}

function updateselect(select) {
    // creates an array consisting of the sorted elements of that field
  $.ajax({
	  type: 'POST',
	  url: apiuri+"/attributes",
	  data: {
	    table: database,
	    lookup: select,
      optgroup: 1
	  },
	  contentType: 'application/json',
	  dataType: 'json',
	  responseType: 'application/json',
	  success: function(raw) {
	    console.log(["select lookup results: ",select,raw]);
	    cache_select(select,raw);
	    if(select == "legality" || select == "legality.derived") {
		    redrawcardforselect();
	    }
	    if(updatecallback[database] !== undefined) {
		    updatecallback[database]();
	    } else {
		    updatecallbackgeneral(database);
	    }
	  },
	  error: function(error) {
    	console.log("Epic Fail: select lookup: "+select);
	  }
  });
}

function updateselectmulti(one,two) {
    // creates a hash of "one" like updateselect, but values are arrays of associated "two" values  (set, rarities in that set)
  $.ajax({
	  type: 'POST',
	  url: apiuri+"/attributes",
	  data: {
	    table: database,
	    lookup: one+":"+two,
      optgroup: 1
	  },
	  contentType: 'application/json',
	  dataType: 'json',
	  responseType: 'application/json',
	  success: function(raw) {
	    console.log("multi select lookup: "+one+":"+two+" ::"+raw);
	    cache_select(one,raw);
	    if(one == "printing.set") {
		    redrawcardforselect();
	    }
	    if(updatecallback[database] !== undefined) {
		    updatecallback[database]();
	    } else {
		    updatecallbackgeneral(database);
	    }
	  },
	  error: function(error) {
    	console.log("Epic Fail: multi select lookup: "+one+":"+two);
	  }
  });
}

function renderlist(list,switchview=true,listoutput=null) {
    // TODO:  batchget has limits, so fetch least number.  also it's not in order, so meh
    console.log(["renderlist",list,switchview,listoutput]);
    if(listoutput && listoutput.startsWith('textsnm') && snmsets[database] === undefined) {
	snmsetload(function() { renderlist(list,switchview,listoutput); });
	return;
    }
    // only which cards still need fetching: refreshlist reads (copies) the cached cards itself
    var needfetched = [];
    list.list.forEach(function(card) {
	if(card.cardid>0 && !cache_card_is(card.cardid)) {
	    needfetched.push(card.cardid);
	}
    });
    if(needfetched.length > 0) {
	listprefetch(needfetched,[switchview?dolist:refreshlist,[],list.list,list.sort,list.listid,listoutput]);
    } else {
	if(switchview) {
	    dolist([],list.list,list.sort,list.listid,listoutput);
	} else {
	    refreshlist([],list.list,list.sort,list.listid,listoutput);
	}
    }
    // foreach on list
    // add card to array
    // $("#resultsearch").html(rendercards...)
}

// do a search and display a list.   Pop onto history.
// if the search is cached, display the cache
// TODO: this should be more than one function
// forcedata forces datarequest - if the actual post is seperated out might simplify this a little
//   also doesn't need forms to be loaded
//   TODO: why did i blow past waiting on templates... is that right?   i think i messed this up
// from is for continuing and getting more entries from a query
var searchdrawcount = 0;      // counts dosearch calls: a split redraw (below) gives way to a later one
var searchdrawsplit = false;  // true while a view or size button's activatetemplate calls dosearch
// The search form's button and Enter. Searching again for what's already loaded (the same form, maybe pages of it scrolled
// through) drew every loaded card inside the tap: 96 ms for 50 cards on a phone at 10x CPU, 690 ms for 550, and one real
// phone reported 2.9 s (2026-12-01). Nothing waits for these rows, so they go in from the top in pieces, as a new search's do
var searchdrawform = false;
function dosearchform() {
  searchdrawform = true;
  try { return dosearch(); } finally { searchdrawform = false; }
}
function dosearch(from=0,forcedata=false,skipload=false) {
  searchdrawcount++;
  mobilesearchtoggle(false); // narrow screens: close the search panel to show the results
  if((getactivetemplate('search') === undefined) && !forcedata && !skipload) {
	  console.log("templates not loaded yet");
	  return;
  }
  console.log(from);
  var datarequest = {};
  if(forcedata!==false) {
	  datarequest = forcedata;
    console.log(['dosearch.forcedata',datarequest]);
  } else {
    var formdata = $('#searchform').serializeArray();
    console.log(['dosearch.preload',formdata]);
    $.each(formdata, function (i, field) {
      if(field.value !== "" && field.value !== null && field.name != 'selectsloaded') {
	      if(datarequest[field.name]) {
	        if(!Array.isArray(datarequest[field.name])) {
		        datarequest[field.name] = [ datarequest[field.name] ];
	        }
	        datarequest[field.name].push(field.value);
	      } else {
	        datarequest[field.name] = field.value || "";
	      }
      } 
    });
    $.each(formdata, function (i, field) {
      if(field.name.startsWith("type_")) {
        switch(field.value) {
        case 'select':
        case 'text':
        case 'exists':
        case 'keyword':
          if(Object.keys(datarequest).indexOf(field.name.replace("type_","field_"))<0) {
            delete datarequest[field.name];
          }
          break;
        case 'numeric':
          if(Object.keys(datarequest).indexOf(field.name.replace("type_","field_lower_"))<0 &&
             Object.keys(datarequest).indexOf(field.name.replace("type_","field_upper_"))<0) {
            delete datarequest[field.name];
          }
          break;
        }
      }
    });
    datarequest['table'] = database;
    datarequest['sort'] = templates[database]['sort']['search'];
    if(templates[database]['sortdir']['search'] == 'desc') {
	    datarequest['sort'] = datarequest['sort'].replace(/"asc"/,'"desc"');
    }
    datarequest['sortmode'] = templates[database]['sortmode']['search'];
  }
  $.each(datarequest, function(key,value) {
    if(match=key.match(/^field_(.*)/)) {
      var f = match[1];
      if(searchables[database].hasOwnProperty(f) && searchables[database][f].hasOwnProperty('combined')) {
        datarequest["combined_"+f] = searchables[database][f]['combined'];
      }
    }
  });

  console.log(['dosearch.datarequest',datarequest]);
  var qs = $.param(datarequest);
  // keep the request so paging reuses it instead of rebuilding from the form (#224)
  searchcache[database]['queryrequest'][qs] = $.extend(true, {}, datarequest);

  if(from == 0 && !forcedata) {
	  seturl({'view': 'search', 'qs': qs});
  }

  // Note: if from > 0, we are triggering from paging, not from searching
  datarequest['size'] = 50;
  datarequest['from'] = from;
  $('#lastsearchquery').val(qs);

  // Cache lookup
  if(searchcache[database]['querydata'][qs] !== undefined && searchcache[database]['querydata'][qs].length > from) {
	  console.log("pulling "+qs+" from local cache");
	  showsearch();
	  // a view button's redraw (activatetemplate) from the top of the page: drawn in pieces (searchdrawpieces), the first
	  // screenful after the next paint (this task has the menubar's and url's work), the rest after the paints after (INP). The card view keeps its card when it came from
	  // this search: it's not a new search (defaultcard was a ~40-90 ms task after every view button's redraw). Everyone
	  // else gets the results drawn before dosearch returns, as ever
	  if(searchdrawform && from == 0 && !drawlaterok()) {
	    $('#resultsearch .more').remove();
	    // scrolled down: back to the top, where a new search's answer lands
	    [document.scrollingElement, $('.ui-layout-center')[0], $('#maincontent')[0]].forEach(function(el) { if(el) { el.scrollTop = 0; } });
	  }
	  if((searchdrawsplit || searchdrawform) && from == 0 && drawlaterok()) {
	    // no next page asked for (a scroll, on phones any scroll: scrollcheck) while the rows are redrawn: its dosearch would
	    // stop the pieces before the first one. The last piece puts the link back
	    $('#resultsearch .more').remove();
	    var cardshown = $('#lastcardid').val() && $('#lastcardid').data('qs') == qs;
	    searchdrawpieces(qs, datarequest, searchcache[database]['querydata'][qs].slice(), function() {
	      dosearchpostcallback(qs, true);
	      if(!cardshown) {
	        defaultcard(qs);
	      }
	      if(datarequest.artphoto && typeof artphotoresults === 'function') {
	        artphotoresults(datarequest.artphoto, null);
	      }
	      if(datarequest.family) {
	        familytreepanel(qs, null);
	      }
	    }, true);
	    return false;
	  }
	  var data = [];
	  searchcache[database]['querydata'][qs].forEach(function(cid) {
	    data.push(cache_card_fetch(cid));
	  });
	  var pieces = drawlaterok();
	  $("#resultsearch").html(rendercards(data,datarequest,qs));
	  if(pieces) { drawlater($("#resultsearch")[0]); }
	  dosearchpostcallback(qs);
	  if(from == 0) {
	    defaultcard(qs);
	  }
	  updates[database]('#resultsearch'); resultimagesreserve('#resultsearch');
	  if(from == 0 && datarequest.artphoto && typeof artphotoresults === 'function') {
	    artphotoresults(datarequest.artphoto, null);
	  }
	  if(from == 0 && datarequest.family) {
	    familytreepanel(qs, null);
	  }
  } else {
	  if(from<1){
	    $('.searchtextversion, .searchaddall').html('');
	    $("#resultsearch").html(searcherror['loading']);
	    showsearch();
	  }

	  console.log('not cached locally: '+qs+' :: '+from);

	  // coming into here, we need these things set:
	  // datarequest: search query stuff
	  // qs: stringy search query for caching info
	  // database: global database
	  // searchcache: global searchcache structure
	  if(from > 0) { searchpageloading = qs; }
	  $.ajax({
	    type: 'POST',
	    url: apiuri+"/search",
	    beforeSend: function(xhr) {
		    // answered (before success and error run: they draw the "more" link)
		    xhr.always(function() { if(from > 0 && searchpageloading == qs) { searchpageloading = null; } });
	    },
	    contentType: 'application/json',
	    dataType: 'json',
	    responseType: 'application/json',
	    data: datarequest,
	    success: function(raw) {
		    console.log(raw);
		    dataret = raw.hits.hits.map(artsimilarhit.bind(null, datarequest));
        //		    console.log(dataret);
		    // a number from the API; OpenSearch's own shape is {value, relation}
		    searchcache[database]['querytotal'][qs] = typeof raw.hits.total === 'object' ? raw.hits.total.value : raw.hits.total;
		    if(dataret.length>0) {
		      dataret = dataret.map(preparecard);
		      if(from == 0 && drawlaterok()) {
			      // a new search's answer at the top of the page: drawn in pieces, the first screenful now, the rest after the
			      // paints that follow (searchdrawpieces; one ~150 ms task at 10x CPU before, INP). Nothing after dosearch can
			      // wait for this answer, so nothing waits for its rows either
			      searchcache[database]['querydata'][qs] = dataret.map(function(dataitem) {
				      cache_card(dataitem);
				      return dataitem.cardid;
			      });
			      searchdrawpieces(qs, datarequest, searchcache[database]['querydata'][qs].slice(), function() {
				      if(datarequest.artphoto && typeof artphotoresults === 'function') {
					      artphotoresults(datarequest.artphoto, raw.artphoto);    // the photo and its matched outline above the results
				      }
				      if(datarequest.family) {
					      familytreepanel(qs, raw.family);    // the family as a tree above the results
				      }
				      dosearchpostcallback(qs, true);
				      defaultcard(qs);
			      });
			      return;
		      }
		      if(from > 0 && searchpieces && searchpieces.qs == qs && !searchpieces.stale()) {
			      // a next page asked for before this search's rows began to be redrawn in pieces: its cards join the
			      // pieces' queue (appended here they landed among rows still to come, with a second "more" link)
			      $(".moreloading").remove();
			      dataret.forEach(function(dataitem) {
				      searchcache[database]['querydata'][qs].push(dataitem.cardid);
				      cache_card(dataitem);
				      searchpieces.ids.push(dataitem.cardid);
			      });
			      return;
		      }
		      var html = rendercards(dataret,datarequest,qs);
		      if(from > 0) {
			      $(".moreloading").remove();
			      $("#resultsearch").append(html);
		      } else {
			      var pieces = drawlaterok();
			      $("#resultsearch").html(html);
			      if(pieces) { drawlater($("#resultsearch")[0]); }
			      searchcache[database]['querydata'][qs] = [];
		      }
		      updates[database]('#resultsearch'); resultimagesreserve('#resultsearch');
		      if(from == 0 && datarequest.artphoto && typeof artphotoresults === 'function') {
		        artphotoresults(datarequest.artphoto, raw.artphoto);    // the photo and its matched outline above the results
		      }
		      if(from == 0 && datarequest.family) {
		        familytreepanel(qs, raw.family);    // the family as a tree above the results
		      }
		      dataret.forEach(function(dataitem) {
			      searchcache[database]['querydata'][qs].push(dataitem.cardid);
			      cache_card(dataitem);
		      });
		      dosearchpostcallback(qs);
		      if(from == 0) {
			      defaultcard(qs);
		      }
		    } else {
      		$('.searchtextversion, .searchaddall').html('');
      		$("#resultsearch").html(searcherror['empty']);
		    }
	    },
	    error: function(error) {
    		console.log("Epic Fail: "+JSON.stringify(error));
		    console.log(error);
		    if(from > 0) {
			    // a failed next page keeps the results already shown
			    $(".moreloading").remove();
			    $("#resultsearch").append(searcherror['moreerror']);
		    } else {
			    $("#resultsearch").html(searcherror['error']);
		    }
		    // This works to force a query failure:  * 234Sdfjkl:sjdfkl23dsf $^@$%
		    // TODO: trap to handle compile-ish failure on lambda
	    }
	  });
  }

  return false;
}


// *****************************88 RENDERING DATA ********************
function docardid(id,prid=null,qs=null,pop=false,switchview=true) {
    // opened by a tap or click (a result's link): draw it after the paint, so the tap answers at once (INP)
    if(switchview && window.event && window.event.type == 'click') {
	afterpaint(function() { docard(searchcache[database]['data'][id] || {},prid,qs,pop,switchview); });
	return;
    }
    docard(searchcache[database]['data'][id] || {},prid,qs,pop,switchview);   // docard copies it
}
// The list view drawn in pieces (drawlater, as search results are): only when the list is opened or its view is
// switched (dolist), from the top of the page, and not in the views that measure or size from all their rows: the Deck
// view (deckviewflow/deckviewfit float and stack the decks) and the Table (an auto-width table: columns would widen as
// rows arrived). Edits, saves and refetches (renderlist(..., false) straight to refreshlist) draw every row at once, so a
// list being edited never has rows waiting. The rows are div.listlayoutcards' children in the other views.
var listnopieces = ['visual-deck', 'table'];
var listpiecerows = {'search': 4, 'visual-premium': 4}; // rows a frame where they're tall (Detailed text, Visual Large pictures); else 12
var listdrawpieces = false; // true while dolist draws
var listdrawsplit = false;  // true while a view or size button's activatetemplate draws the list
var listdrawcount = 0;      // counts list draws: a split draw gives way to a later one
var listdrawshow = null;    // dolist's showlist, run as the list is put in the page
var LISTSTEPMS = 12;
function refreshlist(listdata=[],listlist=[],sort,listid=null,listoutput=null) {
    var started = performance.now();
    console.log(["rendering list: "+sort,listid,listoutput]);
    if(listid && !listoutput && liststale(listid)) {
	console.log("list no longer wanted: "+listid);
	return;
    }
    if(getactivetemplate('list') === undefined) {
	console.log("templates not loaded yet");
	if(listoutput) { listfilefail("The page isn't ready yet: try again"); }
	return;
    }
    //console.log(listlist);
    var missing = [];
    if(listlist.length>0) {
	listdata = [];
	listlist.forEach(function(c){
	    //console.log(c);
	    if(c.cardid>0 && !cache_card_is(c.cardid)) {
		missing.push(c); // deleted from the site (#188)
	    } else if(c.cardid>0) {
		var card = cache_card_fetch(c.cardid);
		card.listprinting = c.printing;
		card.listquantity = c.quantity;
		card.listfoil = c.foil || '';
		listdata.push(card);
	    } else {
		listdata.push(c);
	    }
	});
    }
    gamepicklist(listdata, listid);
    //console.log(listdata);
    console.log("sorting with: "+sort);
    // games without list sorts/headers (pathfinder-pawns) fall back to title order, no headers
    var gamesort = databasesort[database] || {};
    var gameheaderize = headerize[database] || {};
    // a deck's headers leave out the distinct counts ("Holding - (14)"); other lists keep them
    var listmeta = cache_thing("list",listid) ? cache_thing("list",listid).list.Items[0] : {};
    var headerdistinct = !(listmeta.type == 'deck' || !listmeta.type);
    listdata.sort(gamesort[sort] != undefined?gamesort[sort]:
		  function(a,b){
		      var x = a.title[0].toLowerCase();
		      var y = b.title[0].toLowerCase();
		      if (x < y) {return -1;}
		      if (x > y) {return 1;}
		      return 0;
		  });
    console.log(listdata);
    var listswitch = listoutput ? listoutput.split(",")[0] : listoutput;
    switch(listswitch) {
    case 'pdf':
	createpdf(listdata,listoutput);
	break;
    default:
	var listtmpl = {
		"labels": labels[database],
		datarequest:{'listid':listid,'sort':sort},
		"database":database,
		"listmine": listeditable(listid)   // the card rows' count controls, only on your own lists (or as an admin)
	};
	// the template's vars (visual-premium: imageclass details), and the Deck format's large size
	var override = getactivetemplateoverride('list');
	for ( v in override.var?override.var:{}) {
	    listtmpl[v] = override.var[v];
	}
	if(templates[database]['active']['list'] == 'visual-deck' && largeview['list']) {
	    listtmpl['imageclass'] = 'details';
	}
	// the views show each card's listed printing (bubbleup); the text exports below keep the card's own fields
	var shown = bubbleup(listdata,{'listid':listid});
	pagetextversion('.listtextversion', shown, 'list');
	var table = templates[database]['active']['list'] == 'table';
	if(templates[database]['available'][templates[database]['active']['list']].headerizable && (sort=='deck')) {
	    var rows = markprinteddiffs(gameheaderize[sort] != undefined ? gameheaderize[sort](shown, headerdistinct) : shown);
	} else {
	    var rows = markprinteddiffs(shown);
	}
	if(table) {
	    $.extend(listtmpl, listtablecolumns(shown, listid));
	    listtablesections(rows, listtmpl);
	}
	if(listoutput && listoutput.startsWith('text')) { 
	    var textparts = listoutput.split(",");
	    var textdata = textparts[0] == 'textsnm' ? snmlistnames(listdata) : listdata;
	    var text = templates[database]['compiled'][textparts[0]].render((gameheaderize['deck'] != undefined && sort == 'deck' && textparts.indexOf('noheaders')<0) ? gameheaderize['deck'](textdata, headerdistinct) : textdata,{
		"labels": labels[database],
		datarequest:{'listid':listid,'sort':sort},
		"database":database,
    "listmeta": cache_thing("list",listid).list.Items[0]
	    });
	    var data = new Blob([text.replace(/\n/g, "\r\n")],{type: 'text/plain'});
	    listfileout(data, (textparts.find(checkfilename)?textparts.find(checkfilename).replace("filename:",''):"decklist")+".txt");
	} else {
	    var stats, head;
	    var info = function() {
		stats = liststats(listdata,listid); // before the header, which shows its deck check (listcheckhtml)
		head = listheader(listid);
	    };
	    var template = getactivetemplate('list');
	    var view = templates[database]['active']['list'];
	    var pieces = listdrawpieces && listnopieces.indexOf(view) < 0;
	    var drawing = ++listdrawcount;
	    var show = listdrawshow;
	    // opening a list from another view: drawn after the next frame too, so a tap then waits on part of the work
	    var opening = !!show && document.getElementById('resultlist').style.display == 'none';
	    var html, built = document.createElement('div');
	    var render = function() {
		html = template.render(rows,listtmpl);
		if(table) {
		    html = listtablewrap(html, listtmpl);
		}
	    };
	    // the page is built off screen, symbols and all (:g2:, :gstar:, ... as the search and card views have them:
	    // updates rewrites the .listbody html, so it goes before everything that works on the rows): none of it is
	    // laid out until draw puts it in
	    var build = function() {
		$(built).html(head+listlayout(stats, listmissing(listid,missing)+html));
		updates[database](built);
		// the list a hidden view still holds goes now, while taking it out costs no layout: left in, showing
		// the view laid the old list out, every row, just to replace it (~150 ms of a Detailed reopen's ~330 ms
		// draw on a phone at 10x CPU, 2026-12-02)
		if(opening) { $("#resultlist").empty(); }
	    };
	    var draw = function() {
		if(listdrawcount != drawing) { return; }   // a later draw took over
		if(show) { show(); }
		var later = pieces && drawlaterok();
		var page = document.createDocumentFragment();
		while(built.firstChild) { page.appendChild(built.firstChild); }
		$("#resultlist").empty().append(page)
		    .toggleClass('versionmenuon', !!listeditable(listid) && gestureon('versionmenutouch'));
		renderlisteditarea(); // the bar's counts, from this draw
		if(later) { drawlater($('#resultlist div.listlayoutcards')[0], listpiecerows[view]); }
		listnotesfit();
		liststatslegal();
		liststatscutoff();
		liststatspinbutton();
		listtableheads(listtmpl);
		listtablestripe();
		deckviewflow();
		resultimagesreserve('#resultlist');
		listcountready('#resultlist');
		liststatskwmark(); // after the symbols, deck flow and counts, which rebuild the cards' html
		afterpaint(pagetitle);   // reads which view shows (style): straight after the draw it laid the list out inside the task
		if(listid) {
		    listcardorder[listid] = listcardsdrawn();
		}
	    };
	    // a view or size button's redraw (activatetemplate), or a list opened from another view, from the top of the page:
	    // put in the page after the next frame, so a tap made meanwhile is answered first (INP), as dosearch does. The
	    // stats, the template and the page build before it each wait a frame too once the task has run LISTSTEPMS (a phone: a
	    // Detailed list of 45 cards is ~100 ms a step at 10x CPU, and a tap waits for one step, not all of them; a
	    // desktop runs them through in one task, as it always did). Not if another draw of the list started in between
	    // (an edit, a second button, another list): that one draws
	    if((listdrawsplit || opening) && drawlaterok()) {
		insteps([info, render, build, function() { afterpaint(draw); }], LISTSTEPMS, started, function() { return listdrawcount == drawing; });
	    } else {
		info(); render(); build(); draw();
	    }
	}
    }
}

// The Simple List's count on your own list (the list template's span.editquantity, id
// clist_quantity:<listid>:<cardid>:<printing>:<count>:<foil>): bold, dotted underline (solid on hover). A click, tap,
// Enter or Space opens a - [n] + stepper in its place; Enter or leaving it saves, Esc puts it back, 0 asks before
// removing the card. The template still marks it contenteditable (typed into before 2026-10-29): dropped here.
function listcountready(where) {
    // the Table view's count cell (template table, which has no foil): the same span, made here, where the list
    // holds that card and printing once; with a regular and a foil entry the row can't tell which it is
    $(where).find('tr.listtablecard').each(function() {
	var a = $(this).find('a.deckswipe'), td = $(this).children('td.listtableqty');
	var listid = a.attr('data-list'), cardid = a.attr('data-card'), prid = a.attr('data-printing') || 0;
	if(!listid || !listeditable(listid) || td.children('span').length) { return; }
	var list = cache_thing("list",listid);
	var hits = list ? list.list.Items[0].list.filter(function(e) { return e.cardid == cardid && (e.printing||0) == prid; }) : [];
	if(hits.length != 1) { return; }
	$('<span class="editquantity">').attr('id', ['clist_quantity',listid,cardid,prid,hits[0].quantity,hits[0].foil||''].join(':'))
	    .text(td.text().trim()).appendTo(td.empty());
    });
    $(where).find('span.editquantity[id^="clist_quantity"]').removeAttr('contenteditable')
	.attr({'tabindex': 0, 'role': 'button', 'aria-label': 'Change count'});
}
function listcountopen(span) {
    if(span.find('input').length) { return; }
    var have = span.text().trim();
    span.addClass('listcountopen').html('<button type="button" tabindex="-1" class="listcountstep" data-step="-1" aria-label="One fewer">−</button>'+
	'<input type="number" inputmode="numeric" min="0" step="1" class="listcountinput" aria-label="Count">'+
	'<button type="button" tabindex="-1" class="listcountstep" data-step="1" aria-label="One more">+</button>');
    span.find('input').val(have).data('have', have).focus().select();
}
// save: keep the typed count (Enter, leaving it); refocus: back on the count (keyboard)
function listcountclose(span, save, refocus) {
    var input = span.find('input');
    if(!input.length || span.data('listcountclosing')) { return; }
    span.data('listcountclosing', true);  // emptying the span blurs the input in some browsers
    var have = input.data('have'), value = String(input.val()).trim();
    span.removeClass('listcountopen').text(have).removeData('listcountclosing');
    if(refocus) { span.focus(); }
    var n = parseInt(value, 10);
    if(!save || !/^\d+$/.test(value) || n == have) { return; }
    var f = span.attr('id').split(/:/);
    if(n == 0) {
	var card = cache_card_fetch(f[2]);
	var title = card ? $('<div>').html([].concat(card.title).join()).text() : 'card #'+f[2];
	if(!confirm('Remove '+title+' ('+have+') from the list?')) { return; }
	addlistitem(f[1],f[2],f[3]||0,null,false,null,f[5]||'');
    } else {
	addlistitem(f[1],f[2],f[3]||0,n,true,null,f[5]||'');
    }
}
$(document).on('click', '#resultlist span.editquantity:not(.listcountopen)', function() { listcountopen($(this)); });
$(document).on('keydown', '#resultlist span.editquantity:not(.listcountopen)', function(e) {
    if(e.key == 'Enter' || e.key == ' ') { e.preventDefault(); listcountopen($(this)); }
});
$(document).on('keydown', '#resultlist input.listcountinput', function(e) {
    if(e.key == 'Enter' || e.key == 'Escape') {
	e.preventDefault();
	listcountclose($(this).closest('span.editquantity'), e.key == 'Enter', true);
    }
});
$(document).on('blur', '#resultlist input.listcountinput', function() {
    listcountclose($(this).closest('span.editquantity'), true, false);
});
// the - and + buttons only change the box, on press: they mustn't take its focus (that would save and close it),
// and once a press is cancelled WebKit sends no click. Not in the tab order: the box's arrow keys step it.
$(document).on('pointerdown', '#resultlist button.listcountstep', function(e) {
    e.preventDefault();
    if(e.button > 0) { return; }
    var input = $(this).siblings('input.listcountinput');
    input.val(Math.max(0, (parseInt(input.val(), 10) || 0) + Number($(this).data('step'))));
});
$(document).on('mousedown', '#resultlist button.listcountstep', function(e) { e.preventDefault(); });

// header for the list view: the list's details as the directory shows them, and its controls when it's the
// user's own. The list's own item wins over the directory's: an edit refetches the list before the directory.
var listcheckhtml = {}; // listid: the deck check at the foot of its header (template-listcheck), kept from the last liststats
function listheader(listid) {
    var meta = null;
    var dir = cache_thing("list","data");
    var rev = cache_thing("list","datareverse");
    var mine = listeditable(listid);
    if(dir && rev && rev[listid] !== undefined) {
	meta = $.extend({}, dir.lists.Items[rev[listid]]);
    }
    if(cache_thing("list",listid)) {
	meta = $.extend(meta || {}, cache_thing("list",listid).list.Items[0]);
    }
    if(!meta) {
	return '';
    }
    return $.templates("#template-listheader").render(meta,{"listtypes": listtypes, "mine": mine,
	"active": activelists.indexOf(String(listid)) > -1, "pdfallowed": pdfallowed(), "snm": snmallowed(),
	"awardmod": gamepermission('listaward'), "adminedit": listadminedit(listid), "admincan": listadmincan(listid), "adminnotify": !!(adminediting[listid] && adminediting[listid].notify), "deckbuild": !!deckbuildconfig(), "sitemove": listloggedin() && siteadminuser(),
	"loggedin": listloggedin(), "database": database, "mon": liststrongholdmon(listid), "check": listcheckhtml[listid] || '', "notesopen": !!listnotesopen[listid]});
}
// list view header: long notes start cut to a few lines. Show more / Show less, or clicking in to edit, opens them;
// they stay as left while the list redraws (each save draws it again), until the page reloads.
var listnotesopen = {};
function listnotesset(notes,open) {
    listnotesopen[notes.attr('data-list')] = open;
    notes.toggleClass('listnotesclosed',!open);
    notes.next('.listnotestoggle').attr('aria-expanded',open).text(open ? 'Show less' : 'Show more');
}
function listnotestoggle(el) {
    var notes = $(el).prev('.listviewnotes');
    listnotesset(notes,notes.hasClass('listnotesclosed'));
}
// the button only shows when there's more than the closed height holds: measured closed, whatever the state
function listnotesfit() {
    $('#resultlist .listviewnotes').each(function() {
	var open = !$(this).hasClass('listnotesclosed');
	$(this).addClass('listnotesclosed');
	$(this).next('.listnotestoggle').toggleClass('listnotesfits',this.scrollHeight > this.clientHeight+1);
	$(this).toggleClass('listnotesclosed',!open);
    });
}
$(document).on('focus', '#resultlist .listviewnotes[contenteditable]', function() { listnotesset($(this),true); });
$(document).on('input', '#resultlist .listviewnotes[contenteditable]', listnotesfit);
// the list drawing, the window narrowing or the list view coming into sight can all change what fits
if(window.ResizeObserver) {
    $(function() { new ResizeObserver(listnotesfit).observe(document.getElementById('resultlist')); });
}
// the clan mon of a deck's Stronghold, before its name in the header ('' with no Stronghold, or one without a mon)
function liststrongholdmon(listid) {
    var list = cache_thing("list",listid);
    var items = (list && list.list.Items[0].list) || [];
    // the cached cards themselves, read only: cache_card_fetch's copy of every card was ~15 ms of a phone's list draw at 10x CPU
    var cards = searchcache[database]['data'];
    var clan = liststrongholdclan(items.map(function(i) { return cards[i.cardid]; }));
    return clan ? clanmon(clan) : '';
}
// the clan (plain text) of the first Stronghold among cards whose clan has a mon, or ''
function liststrongholdclan(cards) {
    for(var i = 0; i < cards.length; i++) {
	var card = cards[i] || {};
	if(![].concat(card.type || []).some(function(t) { return selectplaintext(t) == 'Stronghold'; })) { continue; }
	var clan = [].concat(card.clan || []).filter(function(c) { return clanmon(c); })[0];
	if(clan) { return selectplaintext(clan); }
    }
    return '';
}
// moderator marks on a list, set by users whose groups hold 'listaward' (or '*'); ootv-search /list
// action=<kind>. award: a tournament result {event, result, year}; precon: a pre-constructed deck
// (starter, learn-to-play) {product, year}. An empty first answer removes the mark.
function listmarksave(listid, kind, value) {
    var list = cache_thing("list",listid);
    $.ajax({
	url: apiuri+"/list?uid="+getuid()+"&database="+database+"&listid="+listid+"&action="+kind+"&"+kind+"="+encodeURIComponent(value),
	contentType: 'application/json',
	beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
	success: function(data) {
	    if(list) {
		if(data[kind]) list.list.Items[0][kind] = data[kind]; else delete list.list.Items[0][kind];
		cache_thing("list",listid,list);
	    }
	    $(".listviewheader[data-list='"+listid+"']").replaceWith(listheader(listid));
	    listnotesfit();
	    liststatslegal(); // the new header's deck check (cached answer)
	},
	error: function(xhr) { alert('Not saved'+(xhr.responseJSON && xhr.responseJSON.error ? ': '+xhr.responseJSON.error : '')); }
    });
}
function listawardedit(listid) {
    var list = cache_thing("list",listid);
    var cur = (list && list.list.Items[0].award) || {};
    var event = prompt("Tournament (event name). Leave empty to remove the result.", cur.event || '');
    if(event === null) return;
    if(!event.trim()) {
	if(cur.event && confirm("Remove the tournament result from this list?")) listmarksave(listid, 'award', '');
	return;
    }
    var result = prompt("Result (e.g. Winner, 2nd place, Top 8; empty if not known)", cur.event ? (cur.result || '') : 'Winner');
    if(result === null) return;
    var year = prompt("Year", cur.year || '');
    if(year === null) return;
    listmarksave(listid, 'award', JSON.stringify({event: event.trim(), result: result.trim(), year: year.trim()}));
}
function listpreconedit(listid) {
    var list = cache_thing("list",listid);
    var cur = (list && list.list.Items[0].precon) || {};
    var product = prompt("Pre-constructed deck: the product (e.g. Emperor Gempukku Starter, Learn to Play). Leave empty to remove.", cur.product || '');
    if(product === null) return;
    if(!product.trim()) {
	if(cur.product && confirm("Remove the pre-constructed mark from this list?")) listmarksave(listid, 'precon', '');
	return;
    }
    var year = prompt("Year (optional)", cur.year || '');
    if(year === null) return;
    listmarksave(listid, 'precon', JSON.stringify({product: product.trim(), year: year.trim()}));
}
// the link that opens a list for anyone (logged out: /publiclist), as the address bar has it
function sharelink(listid) {
    var list = cache_thing("list",listid), item = list && list.list && list.list.Items[0];
    return location.origin+location.pathname+statehash({view: 'list', listid: listid}).replace(/,#share=[^,]*/,'')+(item && item.sharecode ? ',#share='+item.sharecode : '');
}
// New link on an unlisted list: the old link stops working
function listnewsharecode(el,listid) {
    if(!confirm("Make a new link? The old link will stop working for everyone who has it.")) {
	return;
    }
    $(el).prop('disabled', true);
    $.ajax({
	type: 'GET',
	url: apiuri+"/list?uid="+getuid()+"&database="+database+"&listid="+listid+"&action=sharecode",
	contentType: 'application/json',
	dataType: 'json',
	beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
	success: function() {
	    cache_thing("list",listid,null,true);
	    listinfo();
	    listinfo(listid,false);
	},
	error: function(error) {
	    console.log(error);
	    $(el).prop('disabled', false);
	}
    });
}
function copysharelink(el,listid) {
    var link = sharelink(listid);
    var done = function() {
	$(el).find('.sharelinkstatus').remove();
	$(el).append($('<span class="sharelinkstatus">').text(' (copied)'));
	setTimeout(function() { $(el).find('.sharelinkstatus').remove(); }, 2000);
    };
    if(navigator.clipboard && navigator.clipboard.writeText) {
	navigator.clipboard.writeText(link).then(done, function() { prompt("Copy this link:", link); });
    } else {
	prompt("Copy this link:", link);
    }
}
// Copy to my lists: someone else's shared deck becomes your own private list (the API's duplicate, which
// records where it came from in source), then opens
function copysharedlist(el,listid) {
    $(el).prop('disabled', true);
    duplicatelist(listid, function(item) {
	listinfo(String(item.listid), true);
    }, function() {
	$(el).prop('disabled', false);
	alert("Couldn't copy the list. Try again in a moment.");
    });
}
// list view header: the pencil edits the name in place (shown on touch too: the header has no long press)
function listheaderrename(el) {
    var name = $(el).closest('.listviewheader').find('.listviewname')[0];
    $(name).attr('contenteditable','true').focus();
    var range = document.createRange();
    range.selectNodeContents(name);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
}
// the header's name and notes save when they lose focus, if they changed; Enter ends a name, Escape undoes
$(document).on('blur', '#resultlist [data-listfield]', function() {
    var field = $(this).attr('data-listfield');
    var value = field == 'notes' ? editortext(this) : $(this).text().trim();
    if(field == 'name') {
	$(this).removeAttr('contenteditable');
    }
    if(value != String($(this).attr('data-prev'))) {
	$(this).attr('data-prev', value);
	listinfoupdate(String($(this).attr('data-list')), field, value);
    }
});
$(document).on('keydown', '#resultlist .listviewname[contenteditable=true]', function(e) {
    if(e.key == 'Enter') {
	e.preventDefault();
	this.blur();
    } else if(e.key == 'Escape') {
	$(this).text($(this).attr('data-prev'));
	this.blur();
    }
});

// ***********************  list statistics **************
// Derived from the game's config, so every game gets them without its own setup:
//  - the deck: 'deck', if the game searches on it (dbinfo[game].statdeck overrides; false = none).
//  - the averaged fields: the game's numeric searchables, less per-printing ones (card numbers) and 'number'
//    (dbinfo[game].statfields, a list of field names, overrides)
// Each type averages the fields its cards have, so L5R personalities get Force/Chi/HR/Cost/PH and fate cards Focus.
// A deck's own row averages only fields most of its copies have, and only when it's big enough to mean something.
var liststatsdeckshare = 0.75; // share of a deck's copies that must have a field for the deck row to show it
var liststatsdeckmin = 10;     // fewer copies than this (L5R Pre-Game): no averages on the deck row
function liststatsdeckfield() {
    var info = dbinfo[database] || {};
    if(info.statdeck !== undefined) {
	return info.statdeck;
    }
    var s = searchables[database] || {};
    return s.deck ? 'deck' : false;
}
function liststatsfields() {
    var info = dbinfo[database] || {};
    if(info.statfields) {
	return info.statfields.filter(function(f) { return !gamefieldhidden(f); });
    }
    var s = searchables[database] || {};
    return Object.keys(s).filter(function(f) {
	return s[f] && s[f].type == 'numeric' && f.indexOf('.') < 0 && f != 'number';
    });
}
// a field's number, or null when it has none (blank, '*', 'X', '-'): "+2" and "3&nbsp;" count
function liststatsnumber(v) {
    if(v === undefined || v === null) {
	return null;
    }
    var t = String(Array.isArray(v) ? v.join('') : v).replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim();
    return /^[+-]?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : null;
}
function liststatsround(n) {
    return Math.round(n*10)/10;
}
// what a deck's cards say about it, for conditionalvalues (docs/data.md): its Stronghold's clan (liststrongholdclan)
// and the titles of its Sensei and Strongholds. null for a list that isn't a deck (a trade or collection list).
function deckcontext(cards, meta) {
    if(meta && meta.type && meta.type != 'deck') {
	return null;
    }
    var titles = function(type) {
	return cards.filter(function(c) {
	    return [].concat(c.type || []).some(function(t) { return selectplaintext(t) == type; });
	}).map(function(c) { return selectplaintext([].concat(c.title || []).join('')); });
    };
    return {"clan": liststrongholdclan(cards), "sensei": titles('Sensei'), "stronghold": titles('Stronghold')};
}
// the card's conditionalvalues entry for a field that the deck meets (every when key has a value the deck has;
// the first such entry wins), or null
function deckcondition(card, f, ctx) {
    var entries = ctx && card.conditionalvalues && card.conditionalvalues[f];
    if(!entries) {
	return null;
    }
    return entries.find(function(e) {
	return Object.keys(e.when || {}).every(function(k) {
	    var have = [].concat(ctx[k] || []);
	    return [].concat(e.when[k]).some(function(v) { return have.indexOf(v) >= 0; });
	});
    }) || null;
}
// a stat field's value in this deck: the conditional value if the deck meets it, else the printed one
function deckstatvalue(card, f, ctx) {
    var cond = deckcondition(card, f, ctx);
    return cond ? cond.value : card[f];
}
// averages of the fields at least one of the cards has; on a deck's own row (most) only the fields
// liststatsdeckshare of its copies have (Focus on the Fate deck), since there it's a mix of types.
// With a deck context (deckcontext), a card's value is the one it has in that deck (deckstatvalue). sum is the
// working for the hover, one copies*value term per card in list order: "3*3 + 2*2 + 1*4".
// shown is avg with one fixed decimal (8.0, not 8), so the row keeps its width when the average changes.
function liststatsavgs(cards, fields, most, ctx) {
    var copies = cards.reduce(function(t,c) { return t + c.qty; }, 0);
    var out = [];
    fields.forEach(function(f) {
	var sum = 0, n = 0, has = 0, deckvalued = 0, terms = [];
	cards.forEach(function(c) {
	    var raw = deckstatvalue(c.card, f, ctx);
	    if(raw === undefined || !String(raw.join ? raw.join('') : raw).trim()) {
		return;
	    }
	    has += c.qty;
	    var v = liststatsnumber(raw);
	    if(v !== null) {
		sum += v*c.qty;
		terms.push(c.qty+'*'+v);
		n += c.qty;
		if(raw !== c.card[f]) {
		    deckvalued += c.qty;
		}
	    }
	});
	if(n > 0 && (!most || n >= copies*liststatsdeckshare)) {
	    var l = labels[database] || {};
	    out.push({"field": f, "label": l['tag'+f] || f, "short": l['short'+f] || f, "avg": liststatsround(sum/n),
		      "shown": liststatsround(sum/n).toFixed(1),
		      "copies": n, "skipped": has-n, "deckvalued": deckvalued,
		      "sum": terms.length > 1 ? '('+terms.join(' + ')+')' : terms[0]});
	}
    });
    return out;
}
// L5R Gold:Cost (the user, 2026-10-30). Deck GP, on the Pre-Game row: the Gold Production of every card in the deck
// (Stronghold, Sensei and negatives too; N* counts as N) over the Dynasty card count, since the Dynasty deck is what
// produces. GC, on the Dynasty and Fate rows: Deck GP over that deck's average Cost; higher is better. Needs Dynasty
// and Fate decks and the production and cost stat fields. Values are the deck's own (deckstatvalue).
function liststatsgoldcost(decks, cards, fields, ctx) {
    var find = function(re) { return decks.filter(function(d) { return re.test(d.name); })[0]; };
    var dynasty = find(/^dynasty$/i), fate = find(/^fate$/i), pregame = find(/^pre-?game$/i) || dynasty;
    if(!dynasty || !fate || fields.indexOf('production') < 0 || fields.indexOf('cost') < 0) {
	return;
    }
    // shown: the value with a fixed number of decimals (1.40, not 1.4), so the line keeps its width as the list changes
    var round2 = function(n) { return Math.round(n*100)/100; };
    var total = 0, terms = [];
    cards.forEach(function(c) {
	var raw = deckstatvalue(c.card, 'production', ctx);
	var v = liststatsnumber(String([].concat(raw === undefined ? [] : raw).join('')).replace(/(\d)\*$/, '$1'));
	if(v) {
	    total += v*c.qty;
	    terms.push(c.qty+'*'+v);
	}
    });
    var gp = total/dynasty.copies;
    pregame.avgs.push({"short": "Deck GP", "avg": round2(gp), "shown": round2(gp).toFixed(2), "title": "Deck Gold Production: the Gold all the deck's cards produce, "+
	"per Dynasty card. "+(terms.length > 1 ? '('+terms.join(' + ')+')' : (terms[0] || '0'))+" = "+total+" Gold, divided by "+
	dynasty.copies+" Dynasty cards = "+round2(gp)+". It counts the Stronghold, Holdings, Personalities and Sensei, negatives too: "+
	"Gold from Pre-Game or Fate cards raises it a little, but the Dynasty deck is what counts."});
    [dynasty, fate].forEach(function(d) {
	var avg = liststatsavgs(d.cards, ['cost'], false, ctx)[0];
	if(!avg) {
	    return;
	}
	// cards that cost nothing on average (an L5R Fate deck of 0-cost Strategies): any Gold pays for them
	if(!avg.avg) {
	    d.avgs.push({"short": "GC", "avg": "\u221e", "shown": "\u221e", "title": "Gold:Cost ratio of the "+d.name+" deck: how well the deck's "+
		"Gold pays for these cards. Higher is better. The "+d.name+" cards' average Gold Cost is 0 (of "+avg.copies+" cards"+
		(avg.skipped ? ", "+avg.skipped+" with no number left out" : "")+"), so the deck's Gold always covers them: no limit."});
	    return;
	}
	d.avgs.push({"short": "GC", "avg": round2(gp/avg.avg), "shown": round2(gp/avg.avg).toFixed(2), "title": "Gold:Cost ratio of the "+d.name+" deck: how well the deck's "+
	    "Gold pays for these cards. Higher is better. Deck GP "+round2(gp)+" (Gold produced per Dynasty card, on the Pre-Game "+
	    "line) divided by the "+d.name+" cards' average Gold Cost "+avg.avg+" (of "+avg.copies+" cards"+
	    (avg.skipped ? ", "+avg.skipped+" with no number left out" : "")+") = "+round2(gp/avg.avg)+"."});
    });
}
// keyword analysis: the game's first keyword-type searchable (L5R keywords, 7th Sea trait, Initial D traits) and
// its 'text' field; dbinfo[game].statkeywords / stattext override (false = no keyword section)
function liststatskeywordfield() {
    var info = dbinfo[database] || {};
    if(info.statkeywords !== undefined) {
	return info.statkeywords;
    }
    var s = searchables[database] || {};
    return Object.keys(s).find(function(f) { return s[f] && s[f].type == 'keyword' && f.indexOf('.') < 0; }) || false;
}
function liststatstextfield() {
    var info = dbinfo[database] || {};
    if(info.stattext !== undefined) {
	return info.stattext;
    }
    return (searchables[database] || {}).text ? 'text' : false;
}
function liststatsplain(v) {
    return String(v || '').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').trim();
}
// each deck's keywords (copies), most copies first, and how many other cards in the whole list
// name each one in their text (a whole word, as printed, plural allowed; a card's own keywords don't count)
function liststatskeywords(cards, decks) {
    var kwfield = liststatskeywordfield();
    if(!kwfield) {
	return [];
    }
    var textfield = liststatstextfield();
    var kws = function(c) {
	var v = c.card[kwfield];
	return (Array.isArray(v) ? v : (v ? [v] : [])).map(liststatsplain).filter(function(k) { return k; });
    };
    var texts = cards.map(function(c) {
	var v = textfield ? c.card[textfield] : '';
	return {"c": c, "text": liststatsplain(Array.isArray(v) ? v.join(' ') : v).replace(/\s+/g,' '), "kws": kws(c)};
    });
    var escape = function(k) { return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); };
    var refs = {};
    var references = function(k) {
	if(!refs[k]) {
	    var re = new RegExp('(^|[^A-Za-z0-9])'+escape(k)+'s?(?![A-Za-z0-9])');
	    var by = texts.filter(function(t) { return t.kws.indexOf(k) < 0 && re.test(t.text); });
	    refs[k] = {"refcopies": by.reduce(function(n,t) { return n + t.c.qty; }, 0), "refcards": by.length,
		       "refids": by.map(function(t) { return t.c.card.cardid; }).join(','),
		       "reftitles": by.map(function(t) { return liststatsplain((t.c.card.title || []).join ? t.c.card.title.join(' ') : t.c.card.title); }).join(', ')};
	}
	return refs[k];
    };
    return decks.map(function(d) {
	var counts = {};
	cards.filter(function(c) { return d.match(c); }).forEach(function(c) {
	    kws(c).forEach(function(k) {
		if(!counts[k]) {
		    counts[k] = {"name": k, "copies": 0, "ids": []};
		}
		counts[k].copies += c.qty;
		counts[k].ids.push(c.card.cardid);
	    });
	});
	var list = Object.keys(counts).map(function(k) { return $.extend(counts[k], {"cardids": counts[k].ids.join(',')}, references(k)); });
	list.sort(function(a,b) { return b.copies - a.copies || a.name.localeCompare(b.name); });
	return {"name": d.name, "keywords": list};
    }).filter(function(d) { return d.keywords.length; });
}
function liststatspct(part, whole) {
    return whole > 0 ? liststatsround(part*100/whole)+'%' : '';
}
// the % column is each type's share of its deck (a deck's share of the whole list says nothing). Pre-Game
// (L5R Stronghold, Sensei, ...) and cards with no deck aren't decks being played, so no shares there; Proxy
// cards are only there to be printed, so no share of their own and not counted in the others'.
function liststatsdeckapart(name) {
    return /^(pre-?game|other)$/i.test(name);
}
function liststatsproxy(c) {
    return [].concat(c.card.type || []).some(function(t) { return liststatsplain(t) == 'Proxy'; });
}
function liststats(listdata,listid=null) {
    var cards = listdata.filter(function(c) { return c.cardid > 0; }).map(function(c) {
	return {"card": c, "qty": parseInt(c.listquantity) || 0};
    }).filter(function(c) { return c.qty > 0; });
    var total = cards.reduce(function(t,c) { return t + c.qty; }, 0);
    if(!cards.length) {
	listsummarysave(listid, null);
	delete listdeckdrawn[listid];
	delete listcheckhtml[listid];
	delete listsummaryheld[listid];
	return '';
    }
    var deckfield = liststatsdeckfield();
    var fields = liststatsfields();
    var meta = listid && cache_thing("list",listid) ? cache_thing("list",listid).list.Items[0] : {};
    var ctx = deckcontext(cards.map(function(c) { return c.card; }), meta);
    var join = function(v) { return (Array.isArray(v) ? v.join(', ') : String(v || '')).replace(/&nbsp;/g,' ').trim(); };
    // groups in list order (the list is already in the game's deck sort)
    var group = function(items, key) {
	var out = [], index = {};
	items.forEach(function(c) {
	    var k = key(c);
	    if(index[k] === undefined) {
		index[k] = out.length;
		out.push({"name": k, "cards": []});
	    }
	    out[index[k]].cards.push(c);
	});
	return out;
    };
    var statcopies = function(items) { return items.reduce(function(t,c) { return t + (liststatsproxy(c) ? 0 : c.qty); }, 0); };
    var decks = group(cards, function(c) { return deckfield ? (join(gamepicked(c.card, deckfield)) || 'Other') : ''; }).map(function(d) {
	var copies = d.cards.reduce(function(t,c) { return t + c.qty; }, 0);
	var apart = liststatsdeckapart(d.name);
	var deckstat = statcopies(d.cards);
	var types = group(d.cards, function(c) { return join(c.card.type) || 'Other'; }).map(function(t) {
	    var tc = t.cards.reduce(function(s,c) { return s + c.qty; }, 0);
	    return {"name": t.name, "copies": tc, "pct": apart || liststatsproxy(t.cards[0]) ? '' : liststatspct(tc, deckstat),
		    "avgs": liststatsavgs(t.cards, fields, false, ctx)};
	});
	// the bar behind each type's averages: its copies against the deck's biggest type, for the types with a share
	var most = Math.max.apply(null, types.filter(function(t) { return t.pct; }).map(function(t) { return t.copies; }).concat(0));
	types.forEach(function(t) { if(t.pct && most) { t.bar = liststatsround(t.copies*100/most); } });
	return {"name": d.name, "copies": copies,
		"avgs": copies < liststatsdeckmin ? [] : liststatsavgs(d.cards, fields, true, ctx), "types": types, "cards": d.cards};
    });
    liststatsgoldcost(decks, cards, fields, ctx);
    var deckkey = function(c) { return deckfield ? (join(gamepicked(c.card, deckfield)) || 'Other') : ''; };
    var keywords = liststatskeywords(cards, decks.map(function(d) {
	return {"name": d.name, "match": function(c) { return deckkey(c) == d.name; }};
    }));
    var build = (meta.type == 'deck' || !meta.type) ? deckbuildcheck(cards, meta, deckkey) : null;
    listbuildcardrules[listid] = build ? build.cardrules : {};
    // a deck with no legality, once /cardslegal names the arc it's inferred as (liststatslegal): the check again in that arc
    listbuildinferred[listid] = function(format) {
	return deckbuildcheck(cards, $.extend({}, meta, {"legality": format}), deckkey, format);
    };
    // the summary's decks in the game's deck order, whatever sort the list is shown in (dynasty before fate)
    var decksort = (databasesort[database] || {}).deck;
    var summarydecks = decksort ? group(cards.slice().sort(function(a,b) { return decksort(a.card,b.card); }), deckkey) : decks;
    var summary = {"decks": summarydecks.slice(0,10).map(function(d) {
	return {"name": d.name.slice(0,60), "copies": d.cards.reduce(function(t,c) { return t + c.qty; }, 0)};
    }), "buildbad": !!(build && build.problems.length)};
    listdeckdrawn[listid] = summary.decks;
    var clan = liststrongholdclan(cards.map(function(c) { return c.card; }));
    if(clan) { summary.clan = clan.slice(0,60); }
    var legalids = (meta.type == 'deck' || !meta.type) ? cards.map(function(c) { return c.card.cardid; }).join(',') : '';
    if(legalids) {
	listsummaryheld[listid] = summary;
    } else {
	listsummarysave(listid, summary);
    }
    // a deck with Dynasty and Fate decks (L5R) leads the summary with their sizes: "40/40 - 82 total"
    var decksize = function(name) {
	var d = decks.filter(function(d) { return d.name.toLowerCase() == name; })[0];
	return d ? d.copies : 0;
    };
    var dynfate = (meta.type == 'deck' || !meta.type) && decks.some(function(d) { return /^(dynasty|fate)$/i.test(d.name); }) ?
	decksize('dynasty')+'/'+decksize('fate') : '';
    listcheckhtml[listid] = $.templates("#template-listcheck").render({
	"listid": listid, "legalids": legalids, "legalopen": liststatslegalopen(), "listname": meta.name || '', "fatecount": decksize('fate'), "dynastycount": decksize('dynasty'), "counts": legalids ? deckcounthtml(summary.decks, total, false) : '',
	"legalformat": meta.legality ? String(meta.legality).replace(/&nbsp;/g,' ').trim() : '',
	"buildbad": !!(build && build.problems.length), "buildhtml": build ? deckbuildhtml(build)+deckbuildownhtml(meta) : ''});
    return $.templates("#template-liststats").render({"totalcount": total, "dynfate": dynfate,
	"distinctcount": (meta.type == 'deck' || !meta.type) ? 0 : cards.length,
	"decks": decks, "keywords": keywords, "open": liststatsopen(),
	"kwopen": cache_session("liststatskwopen") !== false, "kwcutoff": liststatskwcutoff(), "textfield": !!liststatstextfield(),
	"similarid": meta.type == 'deck' && listid ? parseInt(listid) : 0,
	"similar": meta.type == 'deck' && listid ? listsimilar(listid, listeditable(listid)) : ''});
}
// the list header's "All cards legal for" line: ootv-search /cardslegal for the deck's cards (any list, mine or
// not; decks only). With a legality chosen for the deck, also (in red) the cards not legal in it. Answers are
// kept per card set and format for the page's life.
// A card not legal in the deck's format breaks its construction, as a broken rule does: the header says so instead of
// "meets the rules", and it goes in the summary's buildbad, so a deck's summary is saved here rather than in liststats.
// A failed check saves nothing: the list keeps its last summary, and the next draw tries again.
var liststatslegalcache = {};
// the /cardslegal answers also kept in this browser for a day (60 newest per game), so a deck opened again draws its
// "All cards legal for" formats with the header, not a second later: the line growing from one row to three pushed
// the deck down (layout shift, CLS 0.1 on a phone)
function cardslegalhash(key) {
  var h = 5381;
  for (var i = 0; i < key.length; i++) { h = ((h * 33) ^ key.charCodeAt(i)) >>> 0; }
  return h.toString(36)+'-'+key.length;
}
function cardslegalstored(key) {
  try {
    var e = (cache_thing("cardslegal","recent") || {})[cardslegalhash(key)];
    return (e && Date.now() - e.t < 86400000) ? e.r : null;
  } catch(err) { return null; }
}
function cardslegalstore(key, r) {
  try {
    var all = cache_thing("cardslegal","recent") || {};
    all[cardslegalhash(key)] = {t: Date.now(), r: r};
    var keys = Object.keys(all).sort(function(a, b) { return all[b].t - all[a].t; });
    keys.slice(60).forEach(function(k) { delete all[k]; });
    cache_thing("cardslegal","recent",all);
  } catch(err) {}
}
var listsummaryheld = {}; // listid: the summary from the last liststats, buildbad from the rules alone
var listbuildinferred = {}; // listid: from the last liststats, the deck's check in a format it's inferred as
// listid: {format, r}, the answer its line last showed. An edit (a copy more or fewer, a card in or out) asks
// /cardslegal again, and every edit redraws the header: the last answer stays on the line until the new one lands,
// where "checking..." then the formats again made the header grow and pushed the cards down with each + or - (the
// user, 2026-12-03)
var liststatslegallast = {};
function liststatslegal() {
    $(".liststatslegal[data-cardids]").each(function() {
	var el = $(this), ids = el.attr('data-cardids'), format = el.attr('data-format') || '';
	var name = el.attr('data-name') || '', fate = el.attr('data-fate'), dynasty = el.attr('data-dynasty');
	var key = format+'|'+(format ? '' : name+'|'+fate+'|'+dynasty+'|')+ids, listid = el.attr('data-listid'), held = listsummaryheld[listid];
	var show = function(r, waiting) {
	    var bad = el.siblings('.liststatsillegal');
	    if(!waiting) { liststatslegallast[listid] = {"format": format, "r": r}; }
	    var illegal = !!(r.illegal && r.illegal.length);
	    var buildbad = !!(held && held.buildbad);
	    // no legality, but the listing infers an arc: that arc's rules (only arcs: the user, 2026-11-02)
	    if(r.inferred && listbuildinferred[listid]) {
		var build = listbuildinferred[listid](r.inferred);
		if(build) {
		    buildbad = !!build.problems.length;
		    el.siblings('.liststatsbuild').replaceWith(deckbuildhtml(build));
		}
	    }
	    el.siblings('.liststatsflag').toggle(buildbad || illegal);
	    el.siblings('.liststatsbuildok').toggle(!illegal);
	    // an answer that lands after a newer draw leaves that draw's summary alone
	    if(!waiting && held && listsummaryheld[listid] === held) {
		listsummarysave(listid, $.extend({}, held, {"buildbad": buildbad || illegal}));
	    }
	    if(illegal) {
		bad.html('Not legal in '+htmlEncode(r.format)+': '+r.illegal.map(function(c) {
		    return '<a href="#game='+database+',#cardid='+parseInt(c.cardid)+'">'+htmlEncode(c.title)+'</a>';
		}).join(', ')).show();
	    } else {
		bad.hide();
	    }
	    el.find('.liststatslegalcount').text(r.cardslegal.length ? r.cardslegal.length+' format'+(r.cardslegal.length == 1 ? '' : 's') :
		'none'+(r.unknown ? ' ('+r.unknown+' card'+(r.unknown==1?'':'s')+' not found)' : ''));
	    el.find('.liststatslegalvalue').html(r.cardslegal.length ? r.cardslegal.map(function(f) { return '<span class="liststatsformat">'+legalitybug(f)+htmlEncode(f)+'</span>'; }).join('') :
		'none'+(r.unknown ? ' ('+r.unknown+' card'+(r.unknown==1?'':'s')+' not found)' : ''));
	};
	if(!liststatslegalcache[key] && cardslegalstored(key)) {
	    liststatslegalcache[key] = cardslegalstored(key);
	}
	if(liststatslegalcache[key]) {
	    show(liststatslegalcache[key]);
	    return;
	}
	var last = liststatslegallast[listid];
	if(last && last.format == format) { show(last.r, true); }
	var data = {table: database, cardids: ids};
	if(format) { data.format = format; } else { data.name = name; data.fatecount = fate; data.dynastycount = dynasty; }
	$.ajax({url: apiuri+'/cardslegal', type: 'POST', data: data, dataType: 'json',
	    success: function(r) { liststatslegalcache[key] = r; cardslegalstore(key, r); show(r); },
	    error: function() { el.find('.liststatslegalvalue, .liststatslegalcount').text('(could not check)'); }});
    });
}
// On phones the formats are folded to "n formats", a tap opens them (oracle.css): the line no longer grows from one row
// to three when a first-opened deck's /cardslegal answers, pushing the deck down (layout shift, CLS 0.1). Open or not is
// kept for the session.
function liststatslegalopen() {
    return cache_session("liststatslegalopen") === true;
}
function liststatslegalfold() {
    var open = !liststatslegalopen();
    cache_session("liststatslegalopen", open);
    $('div.liststatslegal').toggleClass('liststatslegalopen', open).find('.liststatslegalcount').attr('aria-expanded', open ? 'true' : 'false');
}
// ***********************  deck construction rules **************
// A soft check shown at the foot of the list header (template-listcheck; docs/admin/deck-construction.md). The game's rules are game config
// deckconstruction.rules; deckconstruction.legality[<legality>] overlays them rule by rule for decks of that
// legality, then the deck's own deckconstruction field (a JSON string: {rules, pick}) overlays again. The Special
// legality starts from no rules instead of the game's: the deck's layers turn on the ones it wants, and cards
// change only those. In an overlay a rule id maps to the parts that change, or null to switch it off. Single cards change their own
// limits with the card field deckconstruction: {max: n | null (any number), countsas: "Title", skip: [rule ids]},
// and a card in the deck can change the rules for the others with rules: {<rule id>: {...} | null}. Its
// legality: {<legality>: {max, skip, rules}} replaces those keys in decks of that legality (Isawa Osugi: not Unique in Imperial).
// A rule with cap: true (a legality's or the deck's own) can't be changed by cards: their rules and skip leave it alone,
// and a copies rule's max holds even cards with their own. A deck's {cap: true, label} on a rule only a card adds keeps it out.
// Rule checks:
//   size     copies in deck (min/max)
//   type     copies of type in deck (min/max)
//   pertype  copies of each type in deck, less except[] (max)
//   copies   copies of one card (identity below) across decks (default: config decks); a rule with when
//            ({field: regex}, any card of the identity matching) beats one without; between several, the lower max
// A card's identity is its title, a "(...)" ending included, at its experience level
// (Experienced, Experienced 2, Inexperienced in keywords; an experienced "Name, epithet" counts as Name), or the
// card a "Soul of Name [Experienced n]" keyword names, at that level.
function deckbuildconfig() {
    return ((gameconfig[database] || {}).game || {}).deckconstruction || null;
}
function deckbuildplain(v) {
    return String(v === undefined || v === null ? '' : v).replace(/<[^>]*>/g,'').replace(/&nbsp;| /g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
}
function deckbuildlistoverlay(meta) {
    var v = (meta || {}).deckconstruction;
    if(typeof v === 'string') {
	try { v = v ? JSON.parse(v) : {}; } catch(e) { v = {}; }
    }
    return v && typeof v === 'object' ? v : {};
}
function deckbuildoverlay(rules, over) {
    Object.keys(over || {}).forEach(function(id) {
	if(over[id] === null) {
	    delete rules[id];
	} else if(typeof over[id] === 'object') {
	    var add = over[id].add, parts = $.extend({}, over[id]);
	    delete parts.add;
	    rules[id] = $.extend({}, rules[id] || {}, parts);
	    // add: a change to the number already there, in any legality (Coastal Lane: minimum Dynasty deck size +2)
	    Object.keys(add && typeof add === 'object' ? add : {}).forEach(function(k) {
		if(typeof rules[id][k] === 'number' && typeof add[k] === 'number') {
		    rules[id][k] += add[k];
		}
	    });
	}
    });
    return rules;
}
// the rules for a deck: {rules, decks, source: [where they came from]}; layer 'legality' stops before the deck's own
function deckbuildrules(meta, layer) {
    var conf = deckbuildconfig();
    if(!conf || !conf.rules) {
	return null;
    }
    var legality = deckbuildplain((meta || {}).legality), special = legality == decklegalityspecial;
    var rules = special ? {} : deckbuildoverlay({}, conf.rules), source = [special ? legality : 'game'];
    // a layer changing a rule that's gone (in Special, any of them) brings the whole rule back, not just the change
    var layered = function(over) {
	Object.keys(over).forEach(function(id) {
	    if(over[id] && !rules[id] && conf.rules[id]) { rules[id] = $.extend({}, conf.rules[id]); }
	});
	deckbuildoverlay(rules, over);
    };
    if(legality && conf.legality) {
	Object.keys(conf.legality).forEach(function(k) {
	    if(deckbuildplain(k) == legality) {
		layered(conf.legality[k]);
		if(!special) { source.push(legality); }
	    }
	});
    }
    if(layer != 'legality') {
	var own = deckbuildlistoverlay(meta).rules;
	if(own && Object.keys(own).length) {
	    layered(own);
	    source.push('deck');
	}
    }
    return {"rules": rules, "decks": conf.decks || null, "source": source, "special": special};
}
function deckbuildcardconf(card, legality) {
    var v = card.deckconstruction;
    if(typeof v === 'string') {
	try { v = JSON.parse(v); } catch(e) { v = null; }
    }
    v = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    if(legality && v.legality) {
	Object.keys(v.legality).forEach(function(k) {
	    if(deckbuildplain(k) == legality) { v = $.extend({}, v, v.legality[k]); }
	});
    }
    return v;
}
function deckbuildidentity(card) {
    var kws = [].concat(card.keywords || []).map(deckbuildplain);
    var level = '', name = null;
    kws.forEach(function(k) {
	var soul = k.match(/^Soul of (.+?)(?:\s+((?:In)?[Ee]xperienced(?:\s+\d+(?:\.\d+)?[A-Z]*)?))?$/);
	if(soul) {
	    name = soul[1];
	    level = soul[2] ? soul[2].replace(/^e/,'E') : '';
	    return;
	}
	var exp = name === null ? k.match(/^((?:In)?[Ee]xperienced(?:\s+\d+(?:\.\d+)?[A-Z]*)?)(?:\s+(.+))?$/) : null;
	if(exp) {
	    level = exp[1];
	    if(exp[2]) { name = exp[2]; }
	}
    });
    // a "(...)" ending is part of the name: Isawa Tanaka (IG2) and (PoH) are different cards (the user, 2026-11-11)
    var title = deckbuildplain([].concat(card.title || [])[0]);
    var countsas = deckbuildcardconf(card).countsas;
    if(countsas) {
	name = deckbuildplain(countsas);
    }
    if(name === null) {
	name = level ? title.replace(/\s*(,|•).*$/,'') || title : title;
    }
    return {"key": name.toLowerCase()+'\u0000'+level.toLowerCase(), "name": name+(level ? ' ('+level+')' : '')};
}
// what breaks: [{rule, label, text}], or null when the game has no rules
function deckbuildcheck(cards, meta, deckkey, inferred) {
    var set = deckbuildrules(meta);
    if(!set) {
	return null;
    }
    var conf = deckbuildconfig(), cardrules = {};
    if(inferred) {
	set.source = set.source.map(function(s) { return s == inferred ? s+' (inferred from the deck)' : s; });
    }
    var legality = deckbuildplain((meta || {}).legality);
    // a card in the deck that changes the rules for others (Depths of the Shinomen: four of any non-unique Ratling)
    cards.forEach(function(c) {
	var over = deckbuildcardconf(c.card, legality).rules;
	if(over && typeof over === 'object') {
	    var change = {};
	    Object.keys(over).forEach(function(id) {
		if(over[id] && !conf.rules[id] && !set.special) { cardrules[id] = over[id].label || id; }
		if((set.special && !set.rules[id]) || (set.rules[id] && set.rules[id].cap)) { return; }
		change[id] = over[id];
	    });
	    if(!Object.keys(change).length) { return; }
	    // once per copy: an add counts each copy (three Coastal Lanes: +6), the rest is the same each time
	    for(var i = 0; i < Math.max(1, c.qty || 1); i++) {
		deckbuildoverlay(set.rules, change);
	    }
	    set.source.push(deckbuildplain([].concat(c.card.title || [])[0]));
	}
    });
    var types = function(c) { return [].concat(c.card.type || []).map(deckbuildplain).filter(function(t) { return t && t != 'Proxy'; }); };
    var skips = function(c, id) { return !set.rules[id].cap && [].concat(deckbuildcardconf(c.card, legality).skip || []).indexOf(id) >= 0; };
    var test = function(when, c) {
	return Object.keys(when || {}).every(function(f) {
	    var re;
	    try { re = new RegExp(when[f]); } catch(e) { console.log("deckconstruction: bad regex "+when[f]); return false; }
	    return [].concat(c.card[f] === undefined || c.card[f] === null ? [] : c.card[f]).some(function(v) { return re.test(deckbuildplain(v)); });
	});
    };
    var count = function(list) { return list.reduce(function(n,c) { return n + c.qty; }, 0); };
    var range = function(n, r) { return (r.min !== undefined && r.min !== null && n < r.min) ? 'min '+r.min : ((r.max !== undefined && r.max !== null && n > r.max) ? 'max '+r.max : ''); };
    var out = [];
    var ids = Object.keys(set.rules).sort(function(a,b) { return (set.rules[a].order || 0) - (set.rules[b].order || 0) || a.localeCompare(b); });
    var copyrules = [];
    ids.forEach(function(id) {
	var r = set.rules[id], label = r.label || id;
	var indeck = cards.filter(function(c) { return !skips(c, id) && (!r.deck || deckkey(c) == r.deck); });
	if(r.check == 'size') {
	    var bad = range(count(indeck), r);
	    if(bad) { out.push({"rule": id, "label": label, "text": count(indeck)+' card'+(count(indeck)==1?'':'s')+' ('+bad+')'}); }
	} else if(r.check == 'type') {
	    var n = count(indeck.filter(function(c) { return types(c).indexOf(r.type) >= 0; }));
	    var bad = range(n, r);
	    if(bad) { out.push({"rule": id, "label": label, "text": n+' '+r.type+(n==1?'':'s')+' ('+bad+')'}); }
	} else if(r.check == 'pertype') {
	    var per = {};
	    indeck.forEach(function(c) { types(c).forEach(function(t) { if((r.except || []).indexOf(t) < 0) { per[t] = (per[t] || 0) + c.qty; } }); });
	    Object.keys(per).sort().forEach(function(t) {
		var bad = range(per[t], r);
		if(bad) { out.push({"rule": id, "label": label, "text": per[t]+' '+t+(per[t]==1?'':'s')+' ('+bad+')'}); }
	    });
	} else if(r.check == 'copies') {
	    copyrules.push(id);
	}
    });
    if(copyrules.length) {
	var groups = {}, order = [];
	cards.forEach(function(c) {
	    var id = deckbuildidentity(c.card);
	    if(!groups[id.key]) {
		groups[id.key] = {"name": id.name, "cards": []};
		order.push(id.key);
	    }
	    groups[id.key].cards.push(c);
	});
	// one card's limit, {best, max}; without a rule id, as if that rule weren't in the deck
	var limit = function(g, without) {
	    var best = null;
	    copyrules.forEach(function(id) {
		if(id == without) { return; }
		var r = set.rules[id], decks = r.decks || set.decks;
		var counted = g.cards.filter(function(c) { return !skips(c, id) && (!decks || decks.indexOf(deckkey(c)) >= 0); });
		if(!counted.length || (r.when && !counted.some(function(c) { return test(r.when, c); }))) { return; }
		var cand = {"id": id, "r": r, "cards": counted, "specific": !!r.when};
		if(!best || (cand.specific && !best.specific) || (cand.specific == best.specific && (r.max === null || r.max === undefined ? Infinity : r.max) < (best.r.max === null || best.r.max === undefined ? Infinity : best.r.max))) {
		    best = cand;
		}
	    });
	    if(!best) { return {"best": null, "max": null}; }
	    var max = best.r.max;
	    best.cards.forEach(function(c) {
		var cc = deckbuildcardconf(c.card, legality);
		if(cc.hasOwnProperty('max')) { max = cc.max; }
	    });
	    // a rule with cap (BigDeck's one copy) holds even cards with their own limit or a rule of their own
	    copyrules.forEach(function(id) {
		var r = set.rules[id], decks = r.decks || set.decks;
		if(!r.cap || r.max === null || r.max === undefined) { return; }
		var counted = g.cards.filter(function(c) { return !skips(c, id) && (!decks || decks.indexOf(deckkey(c)) >= 0); });
		if(counted.length && (!r.when || counted.some(function(c) { return test(r.when, c); })) && (max === null || max === undefined || r.max < max)) {
		    max = r.max;
		    best = {"id": id, "r": r, "cards": best.cards};
		}
	    });
	    return {"best": best, "max": max};
	};
	var raised = {};
	order.forEach(function(k) {
	    var g = groups[k], l = limit(g), best = l.best, max = l.max;
	    if(!best) { return; }
	    var n = count(best.cards);
	    if(max !== null && max !== undefined && n > max) {
		out.push({"rule": best.id, "label": best.r.label || best.id, "text": g.name+': '+n+' copies (max '+max+')',
			  "cardid": best.cards[0].card.cardid});
	    }
	    // titles: only so many different cards may go past the limit they'd have without this rule
	    // (Eternal Victory Dojo: four copies each of one or two Battle Strategies)
	    if(best.r.titles) {
		var was = limit(g, best.id).max;
		if(typeof was === 'number' && n > was) {
		    (raised[best.id] = raised[best.id] || []).push(g.name);
		}
	    }
	});
	Object.keys(raised).forEach(function(id) {
	    var r = set.rules[id];
	    if(raised[id].length > r.titles) {
		out.push({"rule": id, "label": r.label || id, "text": raised[id].length+' cards use it (max '+r.titles+'): '+raised[id].join(', ')});
	    }
	});
    }
    return {"problems": out, "source": set.source, "cardrules": cardrules, "norules": !ids.some(function(id) { return set.rules[id].check; })};
}
function deckbuildhtml(r) {
    if(!r) {
	return '';
    }
    var from = 'Rules: '+r.source.map(function(s) { return s == 'game' ? 'the game\'s' : (s == 'deck' ? 'this deck\'s own' : s); }).join(' + ');
    if(r.norules) {
	return '<div class="liststatsbuild liststatsbuildok" title="'+htmlEncode(from)+'">Deck construction: no limits</div>';
    }
    if(!r.problems.length) {
	return '<div class="liststatsbuild liststatsbuildok" title="'+htmlEncode(from)+'">Deck construction: meets the rules</div>';
    }
    return '<div class="liststatsbuild" title="'+htmlEncode(from)+'">Deck construction: '+r.problems.map(function(p) {
	var text = htmlEncode(p.text);
	if(p.cardid) {
	    text = '<a href="#game='+database+',#cardid='+parseInt(p.cardid)+'">'+text+'</a>';
	}
	return '<span class="liststatsbuildrule">'+htmlEncode(p.label)+': '+text+'</span>';
    }).join('; ')+'</div>';
}
// what a deck changes from its legality, in words: for its header, and the mark in the directory and public listing
function deckbuildownlist(item) {
    var conf = deckbuildconfig() || {}, own = deckbuildlistoverlay(item), ownrules = own.rules || {}, ownpick = own.pick || {};
    var out = Object.keys(ownrules).map(function(id) {
	var o = ownrules[id], known = (conf.rules || {})[id], label = (known && known.label) || (o && o.label) || id;
	if(o === null) { return label+': off'; }
	if(!known) { return label+': cards can\'t add it'; }
	var parts = ['min','max'].filter(function(p) { return o[p] !== undefined && o[p] !== null; }).map(function(p) { return p+' '+o[p]; });
	if(o.cap === true) { parts.push('cards can\'t change it'); }
	if(o.cap === false) { parts.push('cards can change it'); }
	return label+': '+(parts.join(', ') || 'on');
    });
    return out.concat(Object.keys(ownpick).map(function(id) {
	return ((conf.choices || {})[id] || {}).label ? conf.choices[id].label+': '+ownpick[id] : id+': '+ownpick[id];
    }));
}
function deckbuildownhtml(item) {
    var own = deckbuildownlist(item);
    return own.length ? '<div class="liststatsbuildown">This deck\'s own rules: '+own.map(htmlEncode).join('; ')+'</div>' : '';
}
function deckbuildownmark(item) {
    var own = deckbuildownlist(item);
    return own.length ? ' <span class="dirownrules" title="'+htmlEncode('This deck\'s own rules: '+own.join('; '))+'">Own rules</span>' : '';
}
var listbuildcardrules = {}; // listid: the rules cards in the deck add, {id: label}, from the last liststats
// the deck's own rules, in its header (owner only): each rule as its legality sets it, with the deck's change
// filled in; a box switches a rule off for this deck. Then the game's choices (Sensei in Pre-Game or Fate, ...).
// Saved as the list's deckconstruction field, only what differs from the legality's rules.
function listbuildtoggle(el, listid) {
    var panel = $(el).closest('.listviewheader').find('.listbuild');
    if(panel.length) {
	panel.remove();
	return;
    }
    var html = listbuildform(listid);
    $(el).closest('.listviewdetails').after(html || '<div class="listbuild">This game has no deck construction rules yet.</div>');
}
function listbuildform(listid) {
    var list = cache_thing("list",listid), meta = list && list.list ? list.list.Items[0] || {} : {};
    var base = deckbuildrules(meta, 'legality'), conf = deckbuildconfig() || {};
    if(!base) {
	return '';
    }
    var own = deckbuildlistoverlay(meta), ownrules = own.rules || {}, ownpick = own.pick || {};
    var all = $.extend({}, conf.rules, base.rules);
    var ids = Object.keys(all).sort(function(a,b) { return (all[a].order || 0) - (all[b].order || 0) || a.localeCompare(b); });
    var num = function(id, part, r) {
	var o = ownrules[id] || {}, v = o.hasOwnProperty(part) ? o[part] : r[part];
	return '<label>'+part+' <input type="number" min="0" step="1" data-rule="'+htmlEncode(id)+'" data-part="'+part+'" data-base="'+(r[part] === null || r[part] === undefined ? '' : r[part])+'" value="'+(v === null || v === undefined ? '' : v)+'"></label>';
    };
    var rows = ids.map(function(id) {
	var r = all[id], on = base.rules[id] ? ownrules[id] !== null : !!ownrules[id];
	var parts = r.check == 'size' || r.check == 'type' ? ['min','max'] : ['max'];
	var basecap = !!(base.rules[id] || r).cap, cap = ownrules[id] && ownrules[id].hasOwnProperty('cap') ? ownrules[id].cap === true : basecap;
	return '<tr><td><label><input type="checkbox" data-rule="'+htmlEncode(id)+'" data-part="on" data-base="'+(base.rules[id] ? 1 : 0)+'"'+(on ? ' checked' : '')+'> '+htmlEncode(r.label || id)+'</label></td><td>'+
	    parts.map(function(p) { return num(id, p, base.rules[id] || r); }).join(' ')+
	    ' <label title="Cards in the deck can\'t change this rule"><input type="checkbox" data-rule="'+htmlEncode(id)+'" data-part="cap" data-base="'+(basecap ? 1 : 0)+'"'+(cap ? ' checked' : '')+'> cards can\'t change it</label></td></tr>';
    });
    // rules only a card adds (Forgotten Legacy's Holdings): those of the deck's cards, and any the deck has already kept out
    var added = $.extend({}, listbuildcardrules[listid]);
    Object.keys(ownrules).forEach(function(id) { if(ownrules[id] && !all[id]) { added[id] = ownrules[id].label || added[id] || id; } });
    Object.keys(added).sort().forEach(function(id) {
	if(all[id]) { return; }
	rows.push('<tr><td>'+htmlEncode(added[id])+'</td><td><label><input type="checkbox" data-rule="'+htmlEncode(id)+'" data-part="block" data-label="'+htmlEncode(added[id])+'"'+(ownrules[id] ? ' checked' : '')+'> cards can\'t add it</label></td></tr>');
    });
    var picks = Object.keys(conf.choices || {}).map(function(id) {
	var ch = conf.choices[id];
	return '<tr><td>'+htmlEncode(ch.label || id)+'</td><td><select data-pick="'+htmlEncode(id)+'"><option value="">As the legality decides</option>'+
	    (ch.values || []).map(function(v) { return '<option value="'+htmlEncode(v)+'"'+(ownpick[id] == v ? ' selected' : '')+'>'+htmlEncode(v)+'</option>'; }).join('')+'</select></td></tr>';
    });
    var legality = deckbuildplain(meta.legality);
    return '<div class="listbuild" data-list="'+htmlEncode(listid)+'"><div class="listbuildhead">Deck construction rules for this deck'+
	(base.special ? ' (Special starts with no rules: tick the ones this deck uses)' : (legality ? ' (starting from '+htmlEncode(legality)+')' : ' (the game\'s rules; choose a legality to start from its rules)'))+
	' <span class="helpq" data-help="lists#construction" aria-label="Help: deck construction rules">?</span></div>'+
	'<table>'+rows.join('')+(picks.length ? '<tr><th colspan="2">Which deck these cards go in</th></tr>'+picks.join('') : '')+'</table>'+
	'<button type="button" class="button gray buttonsmaller" onclick="listbuildsave(this); return false;">Save</button> '+
	'<button type="button" class="button gray buttonsmaller" onclick="listbuildsave(this, true); return false;">Back to the legality\'s rules</button></div>';
}
function listbuildsave(el, reset) {
    var panel = $(el).closest('.listbuild'), listid = panel.attr('data-list');
    var rules = {}, pick = {};
    if(!reset) {
	panel.find('input[data-part=on]').each(function() {
	    var id = $(this).attr('data-rule'), on = this.checked, was = $(this).attr('data-base') == '1';
	    if(!on && was) {
		rules[id] = null;
		return;
	    }
	    if(!on) { return; }
	    var change = {};
	    panel.find('input[type=number]').filter(function() { return $(this).attr('data-rule') == id; }).each(function() {
		var v = $(this).val() === '' ? null : parseInt($(this).val());
		var b = $(this).attr('data-base') === '' ? null : parseInt($(this).attr('data-base'));
		if(v !== b || !was) { change[$(this).attr('data-part')] = v; }
	    });
	    panel.find('input[data-part=cap]').filter(function() { return $(this).attr('data-rule') == id; }).each(function() {
		if(this.checked != ($(this).attr('data-base') == '1')) { change.cap = this.checked; }
	    });
	    if(Object.keys(change).length) { rules[id] = change; }
	});
	panel.find('input[data-part=block]:checked').each(function() {
	    rules[$(this).attr('data-rule')] = {"cap": true, "label": $(this).attr('data-label')};
	});
	panel.find('select[data-pick]').each(function() {
	    if($(this).val()) { pick[$(this).attr('data-pick')] = $(this).val(); }
	});
    }
    var out = {};
    if(Object.keys(rules).length) { out.rules = rules; }
    if(Object.keys(pick).length) { out.pick = pick; }
    listinfoupdate(listid, 'deckconstruction', Object.keys(out).length ? JSON.stringify(out) : '');
}
// a keyword shows (with all its counts) when any of its counts reaches the cutoff (a 1-15 slider, default 4,
// kept per browser); a deck with no keyword left hides
function liststatskwcutoff() {
    var n = parseInt(cache_session("liststatskwcutoff"));
    return isNaN(n) ? 4 : Math.min(15, Math.max(1, n)); // older saves could be 0 or above 15
}
function liststatscutoff(value) {
    if(value !== undefined) {
	var n = parseInt(value);
	cache_session("liststatskwcutoff", isNaN(n) ? '' : n); // blank: back to the default
    }
    var cutoff = liststatskwcutoff();
    $('#resultlist label.liststatscutoff .liststatscutoffn').text(cutoff);
    $('#resultlist details.liststatskw tbody').each(function() {
	var shown = 0;
	$(this).find('tr.liststatskwrow').each(function() {
	    var any = false;
	    $(this).find('td[data-n]').each(function() {
		any = any || parseInt($(this).attr('data-n')) >= cutoff;
	    });
	    $(this).toggle(any); // a shown keyword shows both its counts, whatever they are
	    shown += any ? 1 : 0;
	});
	$(this).toggle(shown > 0);
    });
    liststatsstripe();
}
// a click on a keyword row picks it (another click drops it; several can be picked): its Cards count shades blue and
// its "Named in text of" count red, and the cards in the list glow to match, blue for having it (in that deck), red for
// naming it, magenta for both (two keywords picked). Kept by deck and keyword across redraws of the list.
var liststatskwpicked = {};
function liststatskwpick(row) {
    var key = $(row).attr('data-kwkey');
    if(liststatskwpicked[key]) {
	delete liststatskwpicked[key];
    } else {
	liststatskwpicked[key] = true;
    }
    liststatskwmark();
}
function liststatskwmark() {
    var own = {}, ref = {};
    var add = function(set, ids) { (ids || '').split(',').forEach(function(id) { if(id) { set[id] = true; } }); };
    $('#resultlist tr.liststatskwrow').each(function() {
	var picked = !!liststatskwpicked[$(this).attr('data-kwkey')];
	$(this).toggleClass('liststatskwpicked', picked);
	if(picked) {
	    add(own, $(this).attr('data-kwcards'));
	    add(ref, $(this).attr('data-kwrefs'));
	}
    });
    $('#resultlist div.listlayoutcards a.deckswipe').each(function() {
	var id = String($(this).attr('data-card'));
	var hit = $(this).add($(this).closest('tr.listtablecard'));
	hit.toggleClass('kwown', !!own[id]).toggleClass('kwref', !!ref[id]).toggleClass('kwglow', !!(own[id] || ref[id]));
    });
}
// every other shown row in each deck is shaded (counted here, since the cutoff hides rows)
function liststatsstripe() {
    $('#resultlist table.liststatstable tbody').each(function() {
	var i = 0;
	$(this).children('tr').not('.liststatsdeck').each(function() {
	    var shown = $(this).css('display') != 'none';
	    $(this).toggleClass('liststatsstripe', shown && (i++ % 2 == 1));
	});
    });
}
// open or closed (the section, and its keyword part), kept per browser
// the statistics box starts open, folded on phones so the cards come first; once toggled it stays as left
// the list page under its header: the cards and the statistics box, placed by oracle.css (div.listlayout). On a wide
// screen the box goes to the side (the default) or above the cards, by its pin button (liststatspinned, remembered
// across visits). To the side it's a column beside the narrow views (Simple List, Text, Table: listlayoutside) and
// floats at the upper right of the others (Detail, Visual, Deck: listlayoutpinned), the cards flowing around it. On a
// phone it comes after the cards, with no button. It's first in the page (a float has to be); the CSS orders it.
var listlayoutside = ['list', 'html', 'table'];
function listlayout(stats, cards) {
    var view = (templates[database]['active']['list'] || '').replace(/-premium$/,'');
    var sideclass = listlayoutside.includes(view) ? 'listlayoutside' : 'listlayoutpinned';
    var pin = stats ? '<button type="button" class="button gray buttonsmaller listlayoutpin" onclick="liststatspin();"></button>' : '';
    return '<div class="listlayout'+(liststatspinned() ? ' '+sideclass : '')+'" data-sideclass="'+sideclass+'">'+
	'<div class="listlayoutstats">'+pin+stats+'</div><div class="listlayoutcards">'+cards+'</div></div>';
}
// Deck view (visual-deck): a deck of a few cards (L5R's Pre-Game) needn't take a whole row. Its header and cards are
// wrapped and floated left (deckviewsmall), so the next deck's header and cards sit beside it; every other deck header
// starts a new line (deckviewbreak: Dynasty to Fate). Not the last deck, which has nothing to sit beside it.
// Each type label is then tied to its first card (deckviewlead).
var deckviewsmallmax = 8; // card images (a stack counts once)
function deckviewflow() {
    if(templates[database]['active']['list'] != 'visual-deck') {
	return;
    }
    var heads = $('#resultlist div.listlayoutcards > div.listhead');
    heads.each(function(i) {
	var run = $(this).nextUntil('div.listhead');
	if(i < heads.length-1 && run.filter('a.deckswipe').length <= deckviewsmallmax) {
	    $(this).add(run).wrapAll('<div class="deckviewsmall"></div>');
	}
    });
    $('#resultlist div.listlayoutcards > div.listhead').each(function() {
	$(this).toggleClass('deckviewbreak', !$(this).prev().hasClass('deckviewsmall'));
    });
    // a type's label and its first card wrap to a new line together, not the label alone at the end of the row
    $('#resultlist div.listlayoutcards div.deckviewtype').each(function() {
	$(this).add($(this).nextAll('a.deckswipe').first()).wrapAll('<span class="deckviewlead"></span>');
    });
    deckviewfit();
    $('#resultlist div.deckviewsmall img').on('load', deckviewfit);
}
// A small deck only floats if the room left in its row, past the statistics when they're to the side, holds the next
// deck's header and a card. Otherwise a float would drop below the statistics or squeeze the next deck's header.
var deckviewfitmin = 200;
function deckviewfit() {
    $('#resultlist div.listlayoutcards').each(function() {
	var stats = $(this).siblings('div.listlayoutstats');
	var room = $(this).width() - (stats.css('float') == 'right' ? stats.outerWidth(true) : 0);
	$(this).find('> div.deckviewsmall').each(function() {
	    $(this).removeClass('deckviewstack');
	    $(this).toggleClass('deckviewstack', $(this).outerWidth(true) + deckviewfitmin > room);
	});
    });
}
$(window).on('resize', deckviewfit);
function liststatspinned() {
    return cache_session("liststatspinned") !== false;
}
// the pin button: the statistics to the side of the cards, or between the header and the cards
function liststatspin() {
    var pinned = !liststatspinned();
    cache_session("liststatspinned", pinned);
    $('#resultlist div.listlayout').each(function() { $(this).toggleClass($(this).attr('data-sideclass'), pinned); });
    liststatspinbutton();
    deckviewfit();
}
function liststatspinbutton() {
    var pinned = liststatspinned();
    $('#resultlist button.listlayoutpin').attr('title', pinned ? 'Move the statistics above the cards' : 'Move the statistics to the side of the cards')
	.html('<svg class="feather"><use xlink:href="res/feather-sprite.svg#'+(pinned ? 'chevrons-up' : 'sidebar')+'"></svg> '+(pinned ? 'Above' : 'To the side'));
}
// both parts of the statistics box start open, and stay the way they were last left this session
function liststatsopen() {
    return cache_session("liststatsopen") !== false;
}
function liststatstoggle(el) {
    cache_session($(el).hasClass('liststatskw') ? "liststatskwopen" : $(el).hasClass('liststatssim') ? "liststatssimopen" : "liststatsopen", el.open);
    deckviewfit(); // folding changes how wide the statistics are
}
// ***********************  list Table view (template-table) **************
// One row per card, in the list's sort (deck/type header rows as the Simple List and Deck views have them).
// Its stat columns follow the statistics box: the game's averaged fields (liststatsfields), each shown when a
// card in the list has a number for it; then the keyword field the box analyses (liststatskeywordfield).
// A deck's stat cells show each card's value in that deck (deckstatvalue): one that differs from the printed value
// is marked (span.deckvalue) and its title says what's printed and why it changed.
function listtablecolumns(listdata, listid=null) {
    var cards = listdata.filter(function(c) { return c.cardid > 0; });
    var l = labels[database] || {};
    var ctx = deckcontext(cards, listid && cache_thing("list",listid) ? cache_thing("list",listid).list.Items[0] : {});
    var fields = liststatsfields().filter(function(f) {
	return cards.some(function(c) { return liststatsnumber(deckstatvalue(c, f, ctx)) !== null; });
    }).map(function(f) {
	return {"field": f, "label": l['tag'+f] || f, "short": l['short'+f] || f};
    });
    var kwfield = liststatskeywordfield();
    var cell = function(v) { return Array.isArray(v) ? v.join(', ') : (v === undefined || v === null ? '' : v); };
    return {"tablefields": fields, "kwfield": kwfield, "kwlabel": kwfield ? (l['tag'+kwfield] || kwfield) : '',
	    "tablecols": 2 + fields.length + (kwfield ? 1 : 0), "tablectx": ctx,
	    "tablecell": function(card, f) {
		// a column slot (listtablesections): the field of the card's own type section in that place
		if(typeof f == 'number') {
		    f = ((card.listtablefields || [])[f] || {}).field;
		    if(f === undefined) {
			return '';
		    }
		}
		var cond = deckcondition(card, f, ctx);
		if(!cond) {
		    return cell(card[f]);
		}
		var why = Object.keys(cond.when || {}).map(function(k) {
		    var vals = [].concat(cond.when[k]).join(' or ');
		    return k == 'clan' ? 'a ' + vals + ' deck' : vals;
		}).join(', ');
		var title = 'Printed: ' + selectplaintext(cell(card[f])) + '. ' + cond.value + ' with ' + why + '.';
		return '<span class="deckvalue" title="' + $('<div>').text(title).html().replace(/"/g,'&quot;') + '">' +
		    $('<div>').text(cond.value).html() + '</span>';
	    }};
}
// With header rows (the Deck sort), each type section gets its own columns: only the stat fields its cards have a
// number for. The stat columns become slots (as many as the widest section needs), each card carries its section's
// field per slot (listtablefields, a gap is an empty cell), and each header row's labels go in tableheads, which
// listtableheads() writes into the drawn header rows. Two fields keep a place of their own so the same thing lines
// up down the table: the field most sections share (L5R: Cost) is always the first column, empty where a section
// lacks it, and a field every type section of a deck has (L5R Fate: Focus) is that deck's last column. The rest
// fill in from the left, in the game's order. A list with no header rows keeps one set of columns, labelled in
// the table head.
function listtablesections(rows, cols) {
    if(!rows.some(function(c) { return c.cardid == 0; })) {
	return;
    }
    var heads = [], sections = [], deck = 0, section = null;
    rows.forEach(function(c) {
	if(c.cardid == 0) {
	    if(c.title) {
		deck++;
	    }
	    section = {"deck": deck, "cards": [], "head": {"fields": [], "cards": false}};
	    heads.push(section.head);
	    sections.push(section);
	} else {
	    if(!section) {
		section = {"deck": deck, "cards": [], "head": null};
		sections.push(section);
	    }
	    section.cards.push(c);
	}
    });
    sections = sections.filter(function(sec) { return sec.cards.length; });
    sections.forEach(function(sec) {
	sec.fields = cols.tablefields.filter(function(f) {
	    return sec.cards.some(function(c) { return liststatsnumber(deckstatvalue(c, f.field, cols.tablectx)) !== null; });
	});
    });
    var has = function(sec, f) { return sec.fields.indexOf(f) >= 0; };
    // the first column: the field in the most sections, if it's in more than one (the game's order breaks a tie)
    var first = null, firstn = 1;
    cols.tablefields.forEach(function(f) {
	var n = sections.filter(function(sec) { return has(sec, f); }).length;
	if(n > firstn) {
	    first = f;
	    firstn = n;
	}
    });
    // each deck's last column: a field all its type sections have, if it has more than one
    var last = {};
    sections.forEach(function(sec) {
	if(last[sec.deck] !== undefined) {
	    return;
	}
	var mine = sections.filter(function(s) { return s.deck == sec.deck; });
	last[sec.deck] = mine.length < 2 ? null : (cols.tablefields.find(function(f) {
	    return f !== first && mine.every(function(s) { return has(s, f); });
	}) || null);
    });
    var n = 0;
    sections.forEach(function(sec) {
	var l = last[sec.deck];
	sec.middle = sec.fields.filter(function(f) { return f !== first && f !== l; });
	n = Math.max(n, (first ? 1 : 0) + sec.middle.length + (l ? 1 : 0));
    });
    sections.forEach(function(sec) {
	var l = last[sec.deck], slots = new Array(n);
	if(first && has(sec, first)) {
	    slots[0] = first;
	}
	sec.middle.forEach(function(f, i) { slots[(first ? 1 : 0) + i] = f; });
	if(l) {
	    slots[n-1] = l;
	}
	sec.cards.forEach(function(c) { c.listtablefields = slots; });
	if(sec.head) {
	    sec.head.fields = slots;
	    sec.head.cards = true;
	}
    });
    cols.tableheads = heads;
    cols.tablefields = [];
    for(var i = 0; i < n; i++) {
	cols.tablefields.push({"field": i, "label": '', "short": ''});
    }
}
// the header row above a section's cards: its name over # and Card, then its own column labels
function listtableheads(cols) {
    if(!cols.tableheads) {
	return;
    }
    var heads = cols.tableheads;
    $('#resultlist table.listtable tbody tr.listtabledeck, #resultlist table.listtable tbody tr.listtabletype').each(function(i) {
	var h = heads[i];
	// a deck header straight above a type header has no cards of its own: it keeps its full width
	if(!h || !h.cards) {
	    return;
	}
	var cells = $(this).children('th').first().attr('colspan', 2);
	cols.tablefields.forEach(function(slot, j) {
	    var f = h.fields[j];
	    cells = $('<th class="listtablestat listtablecolhead"></th>').text(f ? f.short : '').attr('title', f ? f.label : null).insertAfter(cells);
	});
	if(cols.kwfield) {
	    $('<th class="listtablekw listtablecolhead"></th>').text(cols.kwlabel).insertAfter(cells);
	}
    });
}
function listtablewrap(rows, cols) {
    return $.templates("#template-listtable").render(cols, {"rows": rows});
}
// every other card row under each header is shaded
function listtablestripe() {
    var i = 0;
    $('#resultlist table.listtable tbody tr').each(function() {
	if($(this).hasClass('listtablecard')) {
	    $(this).toggleClass('listtablestripe', i++ % 2 == 1);
	} else {
	    i = 0;
	}
    });
}

// list entries whose card no longer exists (#188), with a link to drop them from the list
function listmissing(listid,missing) {
    if(missing.length < 1) {
	return '';
    }
    var mine = listeditable(listid);
    return '<div class="listmissing">'+(missing.length == 1 ? 'A card' : missing.length+' cards')+
	' in this list no longer '+(missing.length == 1 ? 'exists' : 'exist')+' on the site (card id '+
	missing.map(function(c) { return c.cardid; }).join(', ')+').'+
	(mine ? ' <a href="#" onclick="removemissing(\''+listid+'\'); return false;">Remove from list</a>' : '')+'</div>';
}
function removemissing(listid) {
    var list = cache_thing("list",listid);
    var items = list.list.Items[0];
    items.list = items.list.filter(function(c) { return !(c.cardid>0) || cache_card_is(c.cardid); });
    items.distinctcount = items.list.length;
    items.totalcount = items.list.reduce(function (total,card) {
	return total + parseInt(card['quantity']);
    },0);
    cache_thing("list",listid,list);
    $("#lastlistid").val(listid);
    renderlist(items,false);
    listedited(listid);
    renderlisteditarea(); // update card counts
}

function dolist(listdata=[],listlist=[],sort,listid=null,listoutput=null) {
    console.log(["dolist: "+sort,listid,listoutput,listdata,listlist]);
    if(listid && !listoutput && liststale(listid)) {
	return;
    }
    // a list opened from another view: shown first, so the draw measures it on screen (drawlater's first screenful,
    // the notes' fit, the Deck view's room), not a hidden view. Same task, so no frame shows the old list
    // (refreshlist runs listdrawshow first thing in its draw: a draw put off a frame shows the view when it draws)
    // (listinfo passes listoutput "null" or "null,noheaders" for a plain draw: only text, Sun and Moon and PDF are exports)
    var exporting = !!listoutput && !String(listoutput).startsWith('null');
    var shown = !exporting && getactivetemplate('list') !== undefined;
    var build = function() {
	listdrawpieces = true;
	listdrawshow = shown ? showlist : null; // the url (showview)
	try { refreshlist(listdata,listlist,sort,listid,listoutput); } finally { listdrawpieces = false; listdrawshow = null; }
    };
    // opened from another view, from the top of the page (where its draw waits a frame too): the build (sort, printings,
    // template: 85-160 ms on a phone at 10x CPU) waits for the tap's frame, so the tap that opens a list already loaded
    // is answered at once (INP, 2026-12-02). Not if the list was drawn meanwhile (an edit, a refetch): that draw has
    // the newer rows, the view only needs showing
    if(shown && document.getElementById('resultlist').style.display == 'none' && drawlaterok()) {
	var seen = listdrawcount;
	afterpaint(function() {
	    if(listid && liststale(listid)) { return; }
	    if(listdrawcount != seen) { showlist(); return; }
	    build();
	});
	return;
    }
    build();
    if(!shown) {
	showlist();
    }
}

//**********************************************************  Settings page ****************
function showsettings() {
  rendersettings();
  showview('resultsettings');
}
// The page's tabs; a section joins one with data-settingstab. Logged out, only the ones kept in this browser.
var settingstabs = [['account','Account',true],['display','Display',true],['printing','Printing',true],['game','Default game',false],['gestures','Gestures',false],['searches','Searches',false]];
var settingstab = null; // the tab picked this session, kept through rendersettings() after a save
function settingstablist(loggedin) {
  return settingstabs.filter(function(t) { return loggedin || !t[2]; }).map(function(t) { return {'key': t[0], 'label': t[1]}; });
}
function showsettingstab(key) {
  var area = $('#settingsarea');
  if(!area.find('button[data-settingstab="'+key+'"]').length) {
    key = area.find('button[data-settingstab]').first().attr('data-settingstab');
  } else {
    settingstab = key;
  }
  area.find('button[data-settingstab]').each(function() {
    var on = $(this).attr('data-settingstab') == key;
    $(this).toggleClass('settingstabactive', on).attr('aria-selected', on ? 'true' : 'false');
  });
  area.find('section[data-settingstab]').each(function() {
    $(this).toggle($(this).attr('data-settingstab') == key);
  });
}
// a saved view's name, or a dash when nothing is saved
function settingsviewname(key) {
  var available = templates[database]['available'];
  return (key && available[key]) ? available[key].longname : '\u2014';
}
function settingssortname(set) {
  if(!(set && set.sort)) {
    return '\u2014';
  }
  var name = (searchsorts[database] && searchsorts[database][set.sort]) || set.sort;
  var mode = (set.sortmode && set.sortmode != 'lex' && sortmodes[set.sortmode]) ? ', '+sortmodes[set.sortmode].toLowerCase() : '';
  return name+(set.sortdir == 'desc' ? ' (descending)' : '')+mode;
}
// PDF defaults in words, in the saved units
function settingspdfsummary(o) {
  var unit = pdfunits[o.units] || 72;
  var len = function(pt) { return (Math.round(pt/unit*100)/100)+' '+o.units; };
  var out = {};
  if(o.layout == 'mpc') {
    out['Layout'] = 'MakePlayingCards (one card per page)';
    out['Bleed'] = len(o.bleed)+', '+(o.bleedfill == 'extend' ? "extend the card's edge" : 'black')+(o.fixcorners ? ', corners painted over' : '');
  } else {
    out['Layout'] = 'Sheets';
    var paper = (o.paper in pdfpapers && pdfpapers[o.paper].width) ? pdfpapers[o.paper].name : 'Custom '+len(o.paperwidth)+' \u00d7 '+len(o.paperheight);
    out['Paper'] = paper+', '+o.orientation;
    out['Grid'] = (o.columns || 'fit')+' \u00d7 '+(o.rows || 'fit')+', spacing '+len(o.spacing)+', margins '+len(o.margin);
    if(o.offsetx || o.offsety) {
      out['Offset'] = len(o.offsetx)+' right, '+len(o.offsety)+' down';
    }
  }
  out['Card size'] = len(o.cardwidth)+' \u00d7 '+len(o.cardheight)+' ('+dbinfo[database].name+')';
  out['Quantity'] = o.quantity == 'spoiler' ? 'One of each' : "The list's quantities";
  out['Sort'] = o.sort == 'list' ? "The list's order" : o.sort.charAt(0).toUpperCase()+o.sort.slice(1);
  return out;
}
function rendersettings() {
  var user = cache_thing("user","data");
  var searches = searchsettings();
  var searchctx = {
    'gamename': dbinfo[database].name, 'loggedin': searchloggedin(), 'gestures': gesturesettingsctx(),
    'favorite': gamedefaultnow() || '', 'gameask': !gamenoask(), 'games': Object.keys(dbinfo).map(function(k) { return {'key': k, 'name': dbinfo[k].name}; }),
    'searchdefault': searches['default'] ? searchsummary(searches['default']) : null,
    'searches': Object.keys(searches['saved']).sort(searchnamecmp).map(function(name) {
      return {'name': name, 'summary': searchsummary(searches['saved'][name])};
    })
  };
  if(!(user && ("oracle" in user))) {
    // logged out: only the search settings (kept in this browser)
    $('#settingsarea').html($.templates("#template-settings").render(Object.assign(searchctx, {'tabs': settingstablist(false)})));
    showsettingstab(settingstab);
    return;
  }
  var saved = savedgamesettings() || {};
  var desktop = saved, phone = saved['mobile'] || {};
  var active = templates[database]['active'];
  var views = [['search','Search results'],['card','Card details'],['list','List details']].map(function(v) {
    return {'part': v[0], 'label': v[1], 'desktop': settingsviewname(desktop[v[0]]), 'phone': settingsviewname(phone[v[0]]), 'now': settingsviewname(active[v[0]])};
  });
  views.push({'part': 'sort', 'label': 'Sort', 'desktop': settingssortname(desktop), 'phone': settingssortname(phone),
              'now': settingssortname({'sort': templates[database]['sort']['search'], 'sortdir': templates[database]['sortdir'] && templates[database]['sortdir']['search'],
                                           'sortmode': templates[database]['sortmode'] && templates[database]['sortmode']['search']})});
  $('#settingsarea').html($.templates("#template-settings").render(Object.assign(searchctx, {
    'name': username(user), 'sharedname': sharedname(user.oracle[0]), 'oracle': user.oracle[0], 'emaillist': profileemails(user).emaillist, 'pending': profileemails(user).pending,
    'patreonoauth': !!(user.oracle[0].patreon && (user.oracle[0].patreon.linkedby || []).indexOf('oauth') >= 0), 'patreonmsg': patreonmsg,
    'textversion': savedtextversion(),
    'phone': narrowscreen(), 'views': views, 'folders': dirfolders().length,
    'pdfallowed': pdfallowed(), 'pdfsaved': pdfsaveddefaults().saved, 'pdf': settingspdfsummary(pdfstartoptions()),
    'tabs': settingstablist(true)
  })));
  showsettingstab(settingstab);
}

//**********************************************************  Profile name ****************
// POST /user (ootv-client #21) changes your own user: {firstname, lastname}, or an email action
// (addemail, verifyemail, cancelemail, removeemail). It answers like GET /user.
function postprofile(body, status, done) {
  $.ajax({
    type: 'POST',
    url: apiuri+"/user",
    contentType: 'application/json',
    data: JSON.stringify(body),
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function(data) {
      storeoracle(data);
      done(data);
    },
    error: function(error) {
      console.log("Profile save failed: "+JSON.stringify(error));
      status.text("Couldn't save: "+((error.responseJSON && error.responseJSON.error) || error.statusText));
    }
  });
}
// the user is cached per game (<game>_user_data). The first visit to another game would wait for /user, and its saved
// views (applyviewdefaults) would then re-draw a page already drawn in the site's default: a layout shift of up to 1.3 on a
// phone (a deck switching to Visual Large). Every game's copy is the same user, so start from another game's
function usercacheseed() {
  if(cache_thing("user","data")) {
    return;
  }
  try {
    for (var i = 0; i < window.localStorage.length; i++) {
      var k = window.localStorage.key(i);
      if(!/_user_data$/.test(k)) { continue; }
      var cached = JSON.parse(window.localStorage.getItem(k));
      if(cached && ("oracle" in cached)) {
        cache_thing("user","data",cached);
        return;
      }
    }
  } catch(e) {}
}
// a /user answer: the user is cached per game, so put the server's copy in each cached one, keeping its cognito part
function storeoracle(data) {
  Object.keys(dbinfo).forEach(function(g) {
    var key = g+"_user_data";
    try {
      var cached = JSON.parse(window.localStorage.getItem(key));
      if(cached && ("oracle" in cached)) {
        cached.oracle = data.oracle;
        window.localStorage.setItem(key, JSON.stringify(cached));
      }
    } catch(e) {}
  });
  var user = cache_thing("user","data");
  if(user && ("oracle" in user)) {
    user.oracle = data.oracle;
    cache_thing("user","data",user);
  }
  showloginfo(user);
  rendersettings();
}
function editprofilename(el) {
  var section = $(el).closest('dd');
  section.find('.profilename').hide();
  section.find('.profilenameform').show();
  section.find('.profilefirstname').focus();
}
function saveprofilename(el) {
  var section = $(el).closest('dd');
  var status = section.find('.profilenamestatus');
  var firstname = section.find('.profilefirstname').val().trim();
  var lastname = section.find('.profilelastname').val().trim();
  if(!firstname) {
    status.text("First name can't be empty.");
    return;
  }
  if(/[<>&"]/.test(firstname+lastname)) {
    status.text("Names can't contain < > & or \".");
    return;
  }
  status.text("Saving...");
  postprofile({'firstname': firstname, 'lastname': lastname}, status, function() {
    $('.profilenamestatus').text("Saved.");
  });
}
// the name others see on your public lists: as ootv-search lib/owner.js makes ownername
function sharedname(o) {
  if(o && o.displayname) {
    return o.displayname;
  }
  var initials = [o && o.firstname, o && o.lastname].filter(function(n) { return n && n.trim(); })
    .map(function(n) { return Array.from(n.trim())[0].toUpperCase()+'.'; }).join('');
  return initials || 'another player';
}
function editprofiledisplayname(el) {
  var section = $(el).closest('dd');
  section.find('.profiledisplayname').hide();
  section.find('.profiledisplaynameform').show();
  section.find('.profiledisplaynameinput').focus();
}
// the display name goes with the current first and last name: POST /user's profile action sets all three
function saveprofiledisplayname(el) {
  var section = $(el).closest('dd');
  var status = section.find('.profiledisplaynamestatus');
  var displayname = section.find('.profiledisplaynameinput').val().trim();
  if(/[<>&"]/.test(displayname)) {
    status.text("A display name can't contain < > & or \".");
    return;
  }
  var o = cache_thing("user","data").oracle[0];
  status.text("Saving...");
  postprofile({'firstname': o.firstname, 'lastname': o.lastname || '', 'displayname': displayname}, status, function() {
    $('.profiledisplaynamestatus').text("Saved.");
  });
}
// Settings → Messages: accept messages (off also closes your trade lists), email on a new message
function saveprofilemessaging(el) {
  var section = $(el).closest('dd');
  var status = section.find('.profilemessagesstatus');
  var accept = section.find('.profileacceptmessages').prop('checked');
  status.text("Saving...");
  postprofile({'action': 'messaging', 'acceptmessages': accept,
    'messageemail': section.find('.profilemessageemail').prop('checked') ? 'each' : 'off'}, status, function() {
    $('.profilemessagesstatus').text(accept ? "Saved." : "Saved. Your lists are no longer open to trade.");
    $('.profilemessageemail').prop('disabled', !accept);
  });
}
// the emails for the Profile section: which one you're signed in with, and a code waiting to be entered
function profileemails(user) {
  var login = (user.cognito && user.cognito.email || '').toLowerCase();
  var pending = user.oracle[0].emailpending;
  return {
    'emaillist': (user.oracle[0].emails || []).map(function(e) { return {'email': e, 'current': e.toLowerCase() === login}; }),
    'pending': (pending && pending.expires > Date.now()) ? pending : null
  };
}
function addprofileemail(el) {
  var section = $(el).closest('dd');
  var status = section.find('.profileemailstatus');
  var email = ($(el).data('email') || section.find('.profilenewemail').val() || '').trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    status.text("Enter an email address.");
    return;
  }
  status.text("Sending...");
  postprofile({'action': 'addemail', 'email': email}, status, function() {
    $('.profileemailstatus').text("Sent. Check that inbox (and its spam folder) for the code.");
    $('.profileemailcode').focus();
  });
}
function verifyprofileemail(el) {
  var section = $(el).closest('dd');
  var status = section.find('.profileemailstatus');
  var code = section.find('.profileemailcode').val().replace(/\s/g, '');
  var pending = profileemails(cache_thing("user","data")).pending;
  if(!/^\d{6}$/.test(code)) {
    status.text("The code is 6 digits.");
    return;
  }
  if(!pending) {
    status.text("That code has expired; ask for a new one.");
    return;
  }
  status.text("Checking...");
  postprofile({'action': 'verifyemail', 'email': pending.email, 'code': code}, status, function() {
    $('.profileemailstatus').text("Added "+pending.email+".");
  });
}
function cancelprofileemail(el) {
  var status = $(el).closest('dd').find('.profileemailstatus');
  postprofile({'action': 'cancelemail'}, status, function() {});
}
function removeprofileemail(el) {
  var status = $(el).closest('dd').find('.profileemailstatus');
  var email = $(el).data('email');
  if(!confirm("Remove "+email+" from your account?\n\nSigning in with it won't reach this account any more, and we'll email "+email+" to say it was removed.")) {
    return;
  }
  status.text("Removing...");
  postprofile({'action': 'removeemail', 'email': email}, status, function(data) {
    $('.profileemailstatus').text(data.warning || ("Removed "+email+"."));
  });
}

//**********************************************************  Patreon link ****************
// Link with Patreon / Unlink (ootv-search webhooks/, ootv-claude PATREON.md): for supporters whose Patreon
// email isn't one of their emails. Link goes to Patreon (scope identity), which sends the browser back
// to ?patreon=<result>#view=settings; patreonreturn() shows the result and rereads /user.
var patreonmsg = '';
var PATREON_RESULTS = {
  'linked': 'Linked.',
  'notmember': 'That Patreon account isn\'t a member of our Patreon yet: join (free is fine), then link again.',
  'denied': 'Not linked: Patreon wasn\'t allowed to share your account.',
  'failed': 'Linking didn\'t work; try again.'
};
function patreonlink(el) {
  var status = $(el).closest('dd').find('.profilepatreonstatus');
  status.text("Going to Patreon...");
  $.ajax({
    type: 'POST', url: apiuri+"/patreon/link", contentType: 'application/json', dataType: 'json',
    data: JSON.stringify({'uid': cache_thing("user","data").oracle[0].uid, 'site': location.origin}),
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function(data) { location.href = data.url; },
    error: function(error) { status.text("Couldn't link: "+((error.responseJSON && error.responseJSON.error) || error.statusText)); }
  });
}
function patreonunlink(el) {
  var status = $(el).closest('dd').find('.profilepatreonstatus');
  if(!confirm("Unlink your Patreon account?\n\nIts supporter perks stop on this account, and it won't be tied again by email; Link with Patreon ties it again.")) {
    return;
  }
  status.text("Unlinking...");
  $.ajax({
    type: 'POST', url: apiuri+"/patreon/unlink", contentType: 'application/json', dataType: 'json',
    data: JSON.stringify({'uid': cache_thing("user","data").oracle[0].uid}),
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function() { patreonmsg = 'Unlinked.'; patreonrefresh(); },
    error: function(error) { status.text("Couldn't unlink: "+((error.responseJSON && error.responseJSON.error) || error.statusText)); }
  });
}
// reread /user (the patreon part changed on the server) into every cached copy
// staff (a permission on every game) pick the Patreon tier they use the site as (ootv-search lib/stafftier.js):
// /user?stafftier=<title> saves it and answers with the user
function savestafftier(el) {
  var status = $(el).closest('dd').find('.profilestafftierstatus');
  status.text("Saving...");
  $.ajax({
    type: 'GET', url: apiuri+"/user?stafftier="+encodeURIComponent($(el).val()), contentType: 'application/json', dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function(data) { storeoracle(data); status.text("Saved."); },
    error: function(xhr) { status.text("Not saved: "+((xhr.responseJSON && xhr.responseJSON.error) || "the server didn't answer")); }
  });
}
// the Patreon membership the perks go by: the tier a staff member picked, else their own
function perkpatreon(oracle) {
  return (oracle && (oracle.staffpatreon || oracle.patreon)) || null;
}
function patreonrefresh() {
  $.ajax({
    type: 'GET', url: apiuri+"/user", contentType: 'application/json', dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function(data) { storeoracle(data); },
    error: function(error) { console.log("User reread failed: "+JSON.stringify(error)); }
  });
}
// back from Patreon: ?patreon=<result> (dropped from the address bar), then the settings page shows it
function patreonreturn() {
  var m = /[?&]patreon=(\w+)/.exec(location.search);
  if(!m) {
    return;
  }
  history.replaceState(history.state, '', location.pathname + location.hash);
  patreonmsg = PATREON_RESULTS[m[1]] || PATREON_RESULTS['failed'];
  settingstab = 'account';
  patreonrefresh();
}

//**********************************************************  Theme ****************
// Light, Dark or Auto (the device's setting), from the menu. This browser keeps it in localStorage (session_theme), which
// the script at the top of index.html reads before anything draws; logged in, users.settings.all.theme carries it to
// other devices (none stored = Auto). Clear Cache and logging out keep it.
var themes = {'auto': 'Auto', 'light': 'Light', 'dark': 'Dark'};
var themesavetimer = null;
function themenow() {
  var t = cache_session("theme");
  return themes[t] ? t : 'auto';
}
function themeapply() {
  var t = themenow();
  var dark = t == 'dark' || (t == 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  $('.themelabel').text(themes[t]);
}
function themecycle() {
  var order = Object.keys(themes);
  var t = order[(order.indexOf(themenow()) + 1) % order.length];
  cache_session("theme", t);
  themeapply();
  if(searchloggedin()) { // clicking through the three saves once
    clearTimeout(themesavetimer);
    themesavetimer = setTimeout(function() {
      saveallsetting('theme', t == 'auto' ? null : t, $(), function() {});
    }, 1000);
  }
}
function applysavedtheme() {
  var user = cache_thing("user","data");
  var all = user && ("oracle" in user) && user.oracle[0].settings && user.oracle[0].settings['all'];
  if(all && themes[all['theme']]) {
    cache_session("theme", all['theme']);
    themeapply();
  }
}
$(themeapply);
if(window.matchMedia) {
  var themequery = matchMedia('(prefers-color-scheme: dark)');
  if(themequery.addEventListener) themequery.addEventListener('change', themeapply);
}

//**********************************************************  Default game ****************
// users.settings.all.game: the game a newly opened tab starts on (the top of this file). A copy is kept in
// localStorage (session_favoritegame) so the next page load can start on it. Logged out, or for an account with
// none, it's session_gamedefault, which logging out and Clear Cache keep. Settings → Default game changes it, and the
// question gamepick asks. Without one a tab opens on the last game this browser used, or the front page's picker.
function gamedefaultstored() {
  return cache_session("favoritegame") || cache_session("gamedefault") || null;
}
function gamedefaultnow() {
  var local = cache_session("gamedefault");
  return favoritegame() || (local && dbinfo[local] ? local : null);
}
// "Never ask" for the question below: users.settings.all.gamenoask, and session_gamenoask in this browser
function gamenoask() {
  var user = cache_thing("user","data");
  var all = user && ("oracle" in user) && user.oracle[0].settings && user.oracle[0].settings['all'];
  return !!((all && all['gamenoask']) || cache_session("gamenoask"));
}
// A click on a game, on the front page or in the game menu. Ctrl-click and friends are left to the link (#game=).
function gamepick(db,e) {
  if(e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button)) { return true; }
  if(gamenoask() || db == gamedefaultnow()) {
    gameopen(db);
    return false;
  }
  modal('Open '+dbinfo[db].name,
    '<p>Make <b>'+dbinfo[db].name+'</b> your default game? The site will open on it from now on.</p>'+
    '<p><label><input type="checkbox" id="gameasknever"> Never ask again</label></p>'+
    '<p><button type="button" class="button gray" onclick="gameanswer(\''+db+'\',true);">Yes, make it my default</button> '+
    '<button type="button" class="button gray" onclick="gameanswer(\''+db+'\',false);">No, just open it</button> <span class="gamepickstatus"></span></p>');
  return false;
}
function gameanswer(db,yes) {
  var never = $('#gameasknever').prop('checked');
  var saves = [];
  $('#modal-content button').prop('disabled',true);
  if(yes) {
    cache_session("gamedefault",db);
    if(searchloggedin()) { cache_session("favoritegame",db); saves.push(['game',db]); }
  }
  if(never) {
    cache_session("gamenoask",true);
    if(searchloggedin()) { saves.push(['gamenoask',true]); }
  }
  // the copy in this browser holds if the account's can't be saved, so go on either way
  (function next() {
    var save = saves.shift();
    if(!save) { gameopen(db); return; }
    saveallsetting(save[0],save[1],$('.gamepickstatus'),next,next);
  })();
}
function gameopen(db) {
  cache_session("database",db);
  sessionStorage.setItem("tabgame",db);
  nomodal();
  window.location = '.';
}
// the front page's logos, the whole game menu; index.html has the main games as plain links for search engines
function homegamesdraw() {
  if(!gamemenu) { return; }
  $('.homegames').addClass('homegamepicker').html(gamemenu.filter(function(db) { return dbinfo[db]; }).map(function(db) {
    return '<li'+(db == database && !gamenotpicked ? ' class="homegameactive"' : '')+'><a href="#game='+db+'" onclick="return gamepick(\''+db+'\',event);">'+
      '<img src="gamelogos/64/'+dbinfo[db].logo+'" alt="'+gamelogoalt(dbinfo[db].name)+'"><span>'+dbinfo[db].name+
      (gamepreviewonly.includes(db) ? '<span class="gamepreviewtag">preview</span>' : '')+'</span></a></li>';
  }).join(''));
}
function favoritegame() {
  var user = cache_thing("user","data");
  var all = user && ("oracle" in user) && user.oracle[0].settings && user.oracle[0].settings['all'];
  var game = all && all['game'];
  return (game && dbinfo[game]) ? game : null;
}
function applyfavoritegame() {
  var game = favoritegame();
  cache_session("favoritegame", game || "");
  if(gamenoask()) { cache_session("gamenoask",true); }
  if(game && gamenotpicked) {
    location.reload(); // first login in this browser: the top of this file now starts on the favorite
  }
}
function savefavoritegame(game,el) {
  cache_session("gamedefault", game || "");
  var saved = function() {
    cache_session("favoritegame", favoritegame() || "");
    rendersettings();
    $('.favoritegamestatus').text("Saved.");
  };
  if(!searchloggedin()) { saved(); return; }
  saveallsetting('game', game || null, $(el).siblings('.favoritegamestatus'), saved);
}
function savegameask(ask,el) {
  cache_session("gamenoask", !ask);
  var saved = function() {
    rendersettings();
    $('.gameaskstatus').text("Saved.");
  };
  if(!searchloggedin()) { saved(); return; }
  saveallsetting('gamenoask', ask ? null : true, $(el).closest('label').siblings('.gameaskstatus'), saved);
}
// the Card text setting: which wording (textversionnow) a new session starts with
function savetextversion(value,el) {
  saveallsetting('textversion', value == 'mrp' ? 'mrp' : 'printed', $(el).siblings('.textversionstatus'), function() {
    rendersettings();
    $('.textversionstatus').text("Saved. New sessions start with it; the MRP/Printed text button still flips this one.");
  });
}

//**********************************************************  Gestures ****************
// users.settings.all.gestures (logged out: this browser, session_gestures): {off: [switch keys],
// search: {direction: [action, count]}, list: {...}, seen: [family keys]}. Only what differs from the defaults is stored.
// Switches: each gesture's handler checks gestureon() and, when it's off, leaves the browser's own behavior alone.
var gestureswitches = [
  ['deckswipetouch', 'Swipe a card image or Simple List title to change its count (touch)'],
  ['deckswipemouse', 'Click-drag a card image or Simple List title to change its count (mouse)'],
  ['dirdragtouch', 'Drag lists and folders in the list directory (touch)'],
  ['dirdragmouse', 'Drag lists and folders in the list directory (mouse)'],
  ['dirfolderselect', 'Folder pulldown on each list in the list directory (off: move lists by dragging only)'],
  ['tooltip', "Long-press a button to see its label (touch)"],
  ['cardpeekmouse', 'Hover over a small card image, a Simple List title or a card on Trades or Messages to see the card at Detailed size (mouse)'],
  ['cardpeektouch', 'Long-press a small card image, a Simple List title or a card on Trades or Messages to see the card at Detailed size (touch; off: the browser\'s menu, to save the picture or open a new tab). Your own lists open the version menu instead, unless it\'s turned off below'],
  ['versionmenumouse', "Right-click a card's picture, name or version in your own list to change its version (mouse; off: the browser's menu)"],
  ['versionmenutouch', "Long-press a card's picture, name or version in your own list to change its version (touch; off: long-press shows the card)"],
  ['cardswipetouch', 'Swipe the card view sideways for the previous/next search result (touch)'],
  ['editswipetouch', "Swipe the card editor's Printing details sideways for the previous/next instance (touch)"]
];
// card swipes, per view: search results change the first active list, the deck/list view the list shown
var swipeviews = [['search', 'Swipes in search results'], ['list', 'Swipes in a deck or list']];
var swipedirs = [['right', 'Right'], ['upright', 'Up-right'], ['downright', 'Down-right'], ['left', 'Left'], ['upleft', 'Up-left'], ['downleft', 'Down-left']];
var swipeactions = [['off', 'Nothing'], ['add', 'Add'], ['sub', 'Remove'], ['set', 'Set the count to'], ['zero', 'Remove all copies']];
var swipedefaults = {
  'search': {'right': ['add',1], 'upright': ['add',3], 'downright': ['off',0], 'left': ['sub',1], 'upleft': ['zero',0], 'downleft': ['off',0]},
  'list': {'right': ['add',1], 'upright': ['add',2], 'downright': ['off',0], 'left': ['sub',1], 'upleft': ['zero',0], 'downleft': ['off',0]}
};
// what is stored, or null when nothing ever was. gesturespending: an answer to a first-use question whose save
// hasn't come back yet (or failed: it then holds for this page)
var gesturespending = null;
function gesturesstored() {
  if(gesturespending) {
    return gesturespending;
  }
  if(searchloggedin()) {
    var settings = cache_thing("user","data").oracle[0].settings;
    return (settings && settings['all'] && settings['all']['gestures']) || null;
  }
  return cache_session("gestures") || null;
}
function gesturesettings() {
  var g = gesturesstored() || {};
  var out = {'off': g['off'] || []};
  swipeviews.forEach(function(v) {
    out[v[0]] = Object.assign({}, swipedefaults[v[0]], g[v[0]] || {});
  });
  return out;
}
function gestureon(key) {
  return gesturesettings()['off'].indexOf(key) < 0;
}
// the Gestures section of Settings
function gesturesettingsctx() {
  var g = gesturesettings();
  return {
    'switches': gestureswitches.map(function(s) { return {'key': s[0], 'label': s[1], 'on': g['off'].indexOf(s[0]) < 0}; }),
    'views': swipeviews.map(function(v) {
      return {'view': v[0], 'label': v[1], 'rows': swipedirs.map(function(d) {
        var act = g[v[0]][d[0]];
        return {'dir': d[0], 'label': d[1], 'action': act[0], 'count': act[1] || 1};
      })};
    }),
    'actions': swipeactions.map(function(a) { return {'key': a[0], 'label': a[1]}; })
  };
}
function gesturesfromform(section) {
  var g = {'off': [], 'seen': Object.keys(gesturefamilies)};   // someone who sets gestures here isn't asked about them
  section.find('input[data-gesture]').each(function() {
    if(!this.checked) {
      g['off'].push($(this).attr('data-gesture'));
    }
  });
  section.find('table[data-view]').each(function() {
    var view = $(this).attr('data-view'), acts = {};
    $(this).find('tr[data-dir]').each(function() {
      var action = $(this).find('select').val();
      var count = Math.max(1, Math.min(99, parseInt($(this).find('.swipecount').val(), 10) || 1));
      acts[$(this).attr('data-dir')] = [action, (action == 'off' || action == 'zero') ? 0 : count];
    });
    if(!_.isEqual(acts, swipedefaults[view])) {
      g[view] = acts;
    }
  });
  if(!g['off'].length) {
    delete g['off'];
  }
  return g;
}
// any change in the section: show the count only where the action takes one, then save shortly after
var gesturesavetimer = null;
function gesturechanged(el) {
  var section = $(el).closest('.gesturesettings');
  section.find('tr[data-dir]').each(function() {
    $(this).find('.swipecount').toggle(['add','sub','set'].indexOf($(this).find('select').val()) >= 0);
  });
  section.find('.gesturestatus').text('');
  clearTimeout(gesturesavetimer);
  gesturesavetimer = setTimeout(function() { savegestures(section.find('.gesturestatus'), gesturesfromform(section)); }, 800);
}
function savegestures(status, g, done) {
  if(searchloggedin()) {
    saveallsetting('gestures', g, status, function() {
      status.text("Saved.");
      applyfolderselect();
      peektouchapply();
      if(done) { done(); }
    });
  } else {
    cache_session("gestures", g || {});
    status.text("Saved in this browser.");
    applyfolderselect();
    peektouchapply();
    if(done) { done(); }
  }
}
// First use: the first time a gesture of a family would do something, it is held and a question says what it does:
// Use it (the held action then happens) or Turn it off (the family's switches go off). Either answer puts the family
// in gestures.seen, so it is asked once per account (logged out: per browser). Closing the question without an
// answer does nothing and it asks again next time. Stored gestures with no seen list are from before the question
// (or from Settings -> Gestures): those people know the gestures and aren't asked.
var gesturefamilies = {
  'deckswipe': {'switches': ['deckswipetouch', 'deckswipemouse'], 'title': 'Swipe cards to change their count?',
    'text': 'Swiping a card\'s picture or name sideways (or click-dragging it with a mouse) changes how many copies are in your list: right adds one, left removes one.',
    'off': 'Card swipes are off.'},
  'cardswipe': {'switches': ['cardswipetouch'], 'title': 'Swipe between cards?',
    'text': 'Swiping sideways on a card goes to the next or previous search result.',
    'off': 'The card swipe is off.'}
};
function gestureseen(family) {
  var g = gesturesstored();
  return !!g && (!g['seen'] || g['seen'].indexOf(family) >= 0);
}
var gestureheld = null;
// held: what the gesture does. Runs now when the family was answered before, else on "Use"
function gestureprompt(family, held) {
  if(gestureseen(family)) {
    held();
    return;
  }
  var f = gesturefamilies[family];
  gestureheld = {'family': family, 'held': held};
  modal(f['title'],
    '<p>'+f['text']+'</p>'+
    '<p><button type="button" class="button gray" onclick="gestureanswer(true);">Use swipes</button> '+
    '<button type="button" class="button gray" onclick="gestureanswer(false);">Turn off</button></p>'+
    '<p>You can change this, and what each swipe does, in <a href="#view=settings" onclick="gesturetosettings();">Settings \u2192 Gestures</a>.</p>');
}
function gestureanswer(use) {
  var p = gestureheld;
  gestureheld = null;
  nomodal();
  if(!p) {
    return;
  }
  var f = gesturefamilies[p['family']];
  var g = Object.assign({}, gesturesstored() || {});
  g['seen'] = (g['seen'] || []).filter(function(k) { return k != p['family']; }).concat(p['family']);
  if(!use) {
    g['off'] = (g['off'] || []).filter(function(k) { return f['switches'].indexOf(k) < 0; }).concat(f['switches']);
  }
  gesturespending = g;
  savegestures($(), g, function() { gesturespending = null; });
  if(use) {
    p['held']();
  } else {
    deckswipetoast(f['off']+' Settings \u2192 Gestures turns it back on.', 3500);
  }
}
function gesturetosettings() {
  gestureheld = null;
  nomodal();
  settingstab = 'gestures';
}
// the dirfolderselect switch: off hides the list directory's Folder column (table) and Folder select (cards)
function applyfolderselect() {
  $('#resultdir').toggleClass('nofolderselect', !gestureon('dirfolderselect'));
}
// the cardpeektouch switch: off gives iOS's long-press menu back to card pictures and titles (oracle.css, #cardpeek)
function peektouchapply() {
  document.documentElement.classList.toggle('cardpeekoff', !gestureon('cardpeektouch'));
}
$(peektouchapply);
function resetgestures(el) {
  clearTimeout(gesturesavetimer);
  savegestures($(el).siblings('.gesturestatus'), {'seen': Object.keys(gesturefamilies)}, function() {
    rendersettings();
    $('.gesturestatus').text("Back to the defaults.");
  });
}
// Set (or with value null, remove) one key of users.settings.all. settings.all is shared by every game
// (PDF defaults live there too) and the cached user is per game, so start from a fresh copy rather than
// overwrite something saved in another game.
function saveallsetting(key,value,status,done,failed) {
  status.text("Saving...");
  var fail = function(error) {
    console.log("Setting "+key+" save failed: "+JSON.stringify(error));
    status.text("Couldn't save: "+((error.responseJSON && error.responseJSON.error) || error.statusText));
    if(failed) { failed(); }
  };
  $.ajax({
    type: 'GET',
    url: apiuri+"/user",
    contentType: 'application/json',
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    responseType: 'application/json',
    success: function(fresh) {
      var all = Object.assign({}, (fresh && ("oracle" in fresh) && fresh.oracle[0].settings && fresh.oracle[0].settings['all']) || {});
      if(value !== null) {
        all[key] = value;
      } else {
        delete all[key];
      }
      $.ajax({
        type: 'GET',
        url: apiuri+"/user?database=all&settings="+encodeURIComponent(JSON.stringify(all)),
        contentType: 'application/json',
        dataType: 'json',
        beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
        responseType: 'application/json',
        success: function(data) {
          cache_thing("user","data",data);
          done(data);
        },
        error: fail
      });
    },
    error: fail
  });
}

//**********************************************************  Saved searches ****************
// Per game: a default search (fills the form on a new session and on Reset) and named saved searches
// (links under the Search button that fill the form). Stored as {default: values, saved: {name: values}},
// values = {field name: value or [values]} from the search form.
// Logged in: users.settings[database+'-search'] through /user (its own settings object, so it has its
// own 4 KB and doesn't crowd the view defaults and folders in settings[database]); keys there can't be
// ordered (DynamoDB maps), so saved searches show by name. Logged out: this browser's localStorage.
function searchloggedin() {
  var user = cache_thing("user","data");
  return !!(user && ("oracle" in user));
}
function searchsettings() {
  var s = null;
  if(searchloggedin()) {
    var settings = cache_thing("user","data").oracle[0].settings;
    s = settings && settings[database+'-search'];
  } else {
    s = cache_thing("searchsaved","data");
  }
  s = Object.assign({}, s || {});
  s['saved'] = Object.assign({}, s['saved'] || {});
  return s;
}
function searchnamecmp(a,b) {
  return a.localeCompare(b,undefined,{numeric: true, sensitivity: 'base'});
}
// write the whole object; done(true) when saved
function savesearchsettings(s,done) {
  var store = {};
  if(s['default'] && Object.keys(s['default']).length) {
    store['default'] = s['default'];
  }
  if(Object.keys(s['saved'] || {}).length) {
    store['saved'] = s['saved'];
  }
  var finish = function(ok) {
    if(ok) {
      rendersavedsearches();
      rendersettings();
    }
    if(done) { done(ok); }
  };
  if(!searchloggedin()) {
    cache_thing("searchsaved","data",store);
    finish(true);
    return;
  }
  $.ajax({
    type: 'GET',
    url: apiuri+"/user?database="+encodeURIComponent(database+'-search')+"&settings="+encodeURIComponent(JSON.stringify(store)),
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function(data) {
      var user = data && data.oracle && data.oracle[0];
      if(!user || !user.settings || JSON.stringify(user.settings[database+'-search']) !== JSON.stringify(store)) {
        alert("Couldn't save your searches.");
        finish(false);
        return;
      }
      cache_thing("user","data",data);
      finish(true);
    },
    error: function(error) {
      console.log(error);
      var msg = (error.responseJSON && error.responseJSON.error) || error.statusText || "network error";
      if(/at most \d+ bytes/.test(msg)) {
        msg = "there's no room for more saved searches in "+dbinfo[database].name+". Delete some in Settings.";
      }
      alert("Couldn't save your searches: "+msg);
      finish(false);
    }
  });
}
// the search form's values: what's filled in (not the hidden field types)
function searchformvalues() {
  var values = {};
  $('#searchform').serializeArray().forEach(function(f) {
    if(f.value === "" || f.value === null || f.name == 'selectsloaded' || f.name.startsWith('type_')) {
      return;
    }
    if(values[f.name] === undefined) {
      values[f.name] = f.value;
    } else {
      values[f.name] = [].concat(values[f.name], f.value);
    }
  });
  return values;
}
// search values (form, saved search or link) under a field's old name, renamed to its new one:
// dbinfo[game].renamedfields {old: new}, names as in the request (printing.x is printing_x), e.g.
// field_trait / type_trait / field_lower_printing_setnumber
function renamedsearchfields(values) {
  var renamed = (dbinfo[database] || {}).renamedfields;
  if(!renamed || !values) {
    return values;
  }
  var out = {};
  Object.keys(values).forEach(function(k) {
    var m = k.match(/^(field_lower_|field_upper_|field_|type_|combined_|require_)(.+?)(\[\])?$/);
    out[m && renamed[m[2]] ? m[1]+renamed[m[2]]+(m[3] || '') : k] = values[k];
  });
  return out;
}
// clear the form and fill in values (missing fields stay empty)
function fillsearchform(values) {
  values = renamedsearchfields(values);
  var form = $('#searchform');
  form[0].reset();
  var advanced = false;
  var setvalues = function() {
    form.find('input[name], select[name]').each(function() {
      if(this.type == 'hidden' || values[this.name] === undefined) {
        return;
      }
      var want = [].concat(values[this.name]).map(String);
      if(this.type == 'checkbox' || this.type == 'radio') {
        this.checked = want.includes(this.value);
      } else if(this.multiple) {
        $(this).val(want);
      } else {
        $(this).val(want.join(' '));
      }
      advanced = advanced || $(this).closest('dd').hasClass('advanced');
    });
  };
  setvalues();
  // chained selects (set -> rarity) redraw from their parent, then take their values
  form.find('select[onchange]').trigger('change');
  setvalues();
  // Tom Select keeps its own picks: match them to the selects (it also moves picked options, so no sync())
  form.find('select.tomselected').each(function() { this.tomselect.setValue($(this).val(), true); });
  if(advanced) {
    showadvancedsearch(true);
  }
}
var advancedshown = false;
function showadvancedsearch(show) {
  advancedshown = show;
  $('dt.advanced, dd.advanced').toggle(show);
  $('dt.notadvanced, dd.notadvanced').toggle(!show);
  showmaintonly();
}
// search fields marked "maint" (needsreview): only in Advanced, and only for users who can edit this game
function showmaintonly() {
  $('dt.maintonly, dd.maintonly').toggle(advancedshown && gamepermission('updateinstance'));
}
// a new session (no search in the url) or Reset: the saved default, or an empty form
function resetsearchform() {
  var def = searchsettings()['default'];
  fillsearchform(def || {});
}
function searchformblank() {
  return Object.keys(searchformvalues()).length == 0;
}
// the form was drawn, or the user (and their settings) arrived: fill in the default if nothing else did
function applysearchdefault() {
  if(!$('#selectsloaded').length || /#(search|quicksearch|quicksearchtitle)=/.test(location.hash) || $('#lastsearchquery').val() || !searchformblank()) {
    return;
  }
  var def = searchsettings()['default'];
  if(def) {
    fillsearchform(def);
  }
}
function savesearchdefault(el) {
  var values = searchformvalues();
  var s = searchsettings();
  if(!Object.keys(values).length) {
    if(!s['default'] || !confirm("The search form is empty. Clear your default search for "+dbinfo[database].name+"?")) {
      return;
    }
    delete s['default'];
  } else {
    s['default'] = values;
  }
  savesearchsettings(s,function(ok) { if(ok) { flashsaved(el); } });
}
function savesearch(el) {
  var values = searchformvalues();
  if(!Object.keys(values).length) {
    alert("Fill in the search form first.");
    return;
  }
  var name = prompt("Save this search as:");
  if(name === null) { return; }
  name = name.trim();
  if(!name) { return; }
  var s = searchsettings();
  // same name (ignoring case) replaces the old one
  Object.keys(s['saved']).forEach(function(old) {
    if(searchnamecmp(old,name) == 0) { delete s['saved'][old]; }
  });
  s['saved'][name] = values;
  savesearchsettings(s,function(ok) { if(ok) { flashsaved(el); } });
}
function flashsaved(el) {
  $(el).addClass('saved');
  setTimeout(function() { $(el).removeClass('saved'); }, 2000);
}
function deletesavedsearch(name) {
  var s = searchsettings();
  if(s['saved'][name] === undefined || !confirm("Delete the saved search \""+name+"\"?")) {
    return;
  }
  delete s['saved'][name];
  savesearchsettings(s);
}
function deleteallsavedsearches() {
  var s = searchsettings();
  if(!confirm("Delete all "+Object.keys(s['saved']).length+" saved searches for "+dbinfo[database].name+"?")) {
    return;
  }
  s['saved'] = {};
  savesearchsettings(s);
}
function clearsearchdefault() {
  var s = searchsettings();
  if(!confirm("Clear your default search for "+dbinfo[database].name+"?")) {
    return;
  }
  delete s['default'];
  savesearchsettings(s);
}
function usesavedsearch(name) {
  var values = searchsettings()['saved'][name];
  if(values) {
    fillsearchform(values);
  }
}
// the saved searches under the Search button
function rendersavedsearches() {
  var names = Object.keys(searchsettings()['saved']).sort(searchnamecmp);
  $('#savedsearches').html($.templates("#template-savedsearches").render({'names': names}));
}
// values in words, using the form's labels: "All: crane; Type: Holding, Region; Gold Cost: 2 to 5"
// the key of an art search (similar art: artlike=<cardid>_<printingid>; a photo: artphoto=<id>), or null
function artsearchkey(datarequest) {
  return datarequest ? (datarequest.artlike || datarequest.artphoto || null) : null;
}

// A search hit -> its card. For an art search (artlike or artphoto, ootv-search routes/search.js)
// remember which printing matched and how closely (score = 1 + cosine), keyed by the search's
// artlike/artphoto value, so the result shows that printing (templatefetch).
function artsimilarhit(datarequest,hit) {
  var card = hit._source, key = artsearchkey(datarequest);
  if(key && hit.inner_hits && hit.inner_hits.printing) {
    var inner = hit.inner_hits.printing.hits.hits[0];
    var pid = inner && inner.fields && inner.fields['printing.printingid'] ? String(inner.fields['printing.printingid'][0]) : null;
    if(pid) {
      card.artprinting = Object.assign({}, card.artprinting, {[key]: pid});
      card.artscore = Object.assign({}, card.artscore, {[key]: Math.round((hit._score - 1) * 1000) / 1000});
    }
  }
  return card;
}

// Search by photo (artphoto.js, loaded on first use; ootv-search artembed/ and POST /artphoto): the
// Photo button is a label around a file input, so the picker opens straight from the click.
// Only for a logged-in user with a permission on this game (any operation in groups[database]) or a
// Patreon tier (artphotolevel(); staff on every game: the tier they picked). Keep it
// the same as the API's check, ootv-search artembed/app.py allowed().
// the user's level for the photo features (Find the card and Find the artist), as ootv-search
// artembed level() and ootv-admin user(): 'admin' / 'maintainer' (a permission on this game),
// 'patreon-<tier>' (/user's patreon, from oracle-all-patreon: their highest tier), or null
function artphotolevel() {
  var user = cache_thing("user","data");
  if(!(user && ("oracle" in user) && user.oracle[0])) {
    return null;
  }
  var groups = user.oracle[0].groups || {};
  // staff on every game go by the tier they picked (staffpatreon), not as admins
  if(!user.oracle[0].staffpatreon && Array.isArray(groups[database])) {
    if(groups[database].indexOf('*') >= 0) { return 'admin'; }
    if(groups[database].length > 0) { return 'maintainer'; }
  }
  var patreon = perkpatreon(user.oracle[0]);
  if(patreon && patreon.tiers && patreon.tiers.length) {
    return 'patreon-'+patreon.tiers[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  return null;
}
function artphotoallowed() {
  return !!artphotolevel();
}
var PATREON_URL = 'https://www.patreon.com/oracleofthevoid';

// ******************** LARGER IMAGE ********************
// Bigger card pictures by level (ootv-claude projects/webp-only-images.md; the user, 2026-11-23: "master for
// ashigaru+, large for samurai+", paid tiers only). A soft gate: the master files stay public for the PDF export,
// only the site's views of them are the supporters'. The card page's "Larger image" under each front opens the
// printing's `large` (1490 px, kept private: GET /largeimage hands out a signed link) for levels set to large, its
// master for those set to master; Card(L) draws the master for either (templatecardsides). Anyone else: what it is
// and how to get it. Which level gets which size is Admin → Config → Limits (all/largeimage, limitsadmin.js;
// IMAGESIZEDEFAULTS until it's saved). The API checks again (ootv-search routes/largeimage.js); this only decides
// what to offer.
var IMAGESIZEDEFAULTS = {'admin': {'size': 'large'}, 'patreon-ashigaru': {'size': 'master'}, 'patreon-samurai': {'size': 'large'},
                         'patreon-hatamoto': {'size': 'large'}, 'patreon-daimyo': {'size': 'large'}, 'patreon-kami': {'size': 'large'}};
var imagesizes = null;   // all/largeimage's limits, read once (the defaults meanwhile)
function imagesizesload() {
  if(imagesizes) { return; }
  imagesizes = IMAGESIZEDEFAULTS;
  $.ajax({url: apiuri+'/structure?database=all&key=largeimage', dataType: 'json'})
    .done(function(item) { if(item && item.limits) { imagesizes = item.limits; } });
}
// 'patreon-' + a tier title (ootv-search lib/stafftier.js tierlevel())
function tierlevel(title) {
  return 'patreon-'+String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
// the levels the user's perks on this game go by (ootv-search lib/stafftier.js perklevels()): staff on every
// game only the tier they picked; anyone else admin / maintainer of the game, and their own Patreon tier
function perklevels() {
  var user = cache_thing("user","data");
  if(!(user && user.oracle && user.oracle[0])) { return []; }
  var o = user.oracle[0], g = (o.groups || {})[database], out = [];
  if(o.staffpatreon) { return [tierlevel(o.staffpatreon.tiers[0])]; }
  if(Array.isArray(g) && g.indexOf('*') >= 0) { out.push('admin'); }
  else if(Array.isArray(g) && g.length) { out.push('maintainer'); }
  if(o.patreon && o.patreon.tiers && o.patreon.tiers.length) { out.push(tierlevel(o.patreon.tiers[0])); }
  return out;
}
// 'large', 'master' or null: the best size any of the user's levels gets
function imagetier() {
  imagesizesload();
  var got = perklevels().map(function(l) { return (imagesizes[l] || {}).size; });
  return got.indexOf('large') >= 0 ? 'large' : (got.indexOf('master') >= 0 ? 'master' : null);
}
function cardzoomlinks(card) {
  $('#resultcard .printing').each(function() {
    var pid = $(this).data('printingid');
    var p = (card.printing || []).find(function(x) { return String(x.printingid) == String(pid); });
    if(!p || !Array.isArray(p.image)) { return; }
    $(this).find('.cardside').each(function() {
      var file = ($(this).find('img.cardsidefront').attr('src') || '').split('/').pop();
      var n = p.image.findIndex(function(e) { return e && typeof e === 'object' && ['details','select','master'].some(function(k) { return e[k] === file; }); });
      var e = p.image[n];
      if(n < 0 || !(e.large || e.master)) { return; }
      var link = $('<span class="cardzoomlink" role="button" tabindex="0" title="A bigger picture of this card (Patreon supporters)">Larger image</span>')
        .attr({'data-cardid': card.cardid, 'data-printingid': pid, 'data-n': n});
      var bar = $(this).children('.cardsidebar');
      if(!bar.length) {
        bar = $('<div class="cardsidebar"></div>').insertAfter($(this).find('img.cardsidefront'));
      }
      bar.append(link);
    });
  });
}
// what bigger pictures are and how to get them: the Larger image link and Card(L) for those whose tier hasn't them
function imagetierpitch(title) {
  var user = cache_thing("user","data");
  var loggedin = !!(user && user.oracle && user.oracle[0]);
  modal(title,
    '<p><b>Larger images</b> are for our <a href="'+PATREON_URL+'" target="_blank" rel="noopener">Patreon</a> supporters: '+
      '<b>Ashigaru</b> and up see each card\'s full-size scan (here and in the Large card view), and <b>Samurai</b> and up '+
      'twice that size again, where we have a big enough scan.</p>'+
    '<p>Patreon support is what keeps the site running.</p>'+
    '<p><a class="button gray" href="'+PATREON_URL+'" target="_blank" rel="noopener">Join on Patreon</a>'+
      (loggedin ? '' : ' <span class="button gray" onclick="dologin();">Log&nbsp;In/Register</span>')+'</p>');
}
$(document).on('click keydown', '.cardzoomlink', function(e) {
  if(e.type == 'keydown' && e.key != 'Enter' && e.key != ' ') { return; }
  e.preventDefault();
  var link = $(this);
  if(!imagetier()) {
    return imagetierpitch('Larger image');
  }

  cardzoomshow(null, 'Loading...');
  $.ajax({
    url: apiuri+'/largeimage?uid='+getuid()+'&database='+database+'&cardid='+link.data('cardid')+
      '&printingid='+encodeURIComponent(link.data('printingid'))+'&n='+link.data('n'),
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function(data) {
      cardzoomshow(data.url, null, data.larger ? 'Samurai supporters and up see this card twice the size.' : '');
    },
    error: function(xhr) {
      cardzoomshow(null, (xhr.responseJSON && xhr.responseJSON.error) || 'The larger image could not be loaded.');
    }
  });
});
// the full-window viewer: fitted to the window; a click on the picture shows it at full size (scroll to move
// around) and back; a click beside it, the close button or Escape closes it
function cardzoomshow(url, text, note) {
  var box = $('#cardzoom');
  if(!box.length) {
    box = $('<div id="cardzoom" role="dialog" aria-label="Larger image"><span class="cardzoomclose" role="button" aria-label="Close">&times;</span>'+
            '<div class="cardzoomtext"></div><img alt=""><div class="cardzoomnote"></div></div>').appendTo('body');
    box.on('click', function(e) {
      if(e.target.tagName == 'IMG') {
        box.toggleClass('cardzoomfull');
      } else {
        cardzoomhide();
      }
    });
    $(document).on('keydown', function(e) { if(e.key == 'Escape' && $('#cardzoom').hasClass('cardzoomon')) { cardzoomhide(); } });
  }
  var img = box.find('img');
  box.removeClass('cardzoomfull').addClass('cardzoomon');
  box.find('.cardzoomtext').text(text || '').toggle(!!text);
  box.find('.cardzoomnote').text(note || '').toggle(!!note);
  img.off('load error').hide();
  if(url) {
    box.find('.cardzoomtext').text('Loading...').show();
    img.on('load', function() { box.find('.cardzoomtext').hide(); img.show(); })
       .on('error', function() { box.find('.cardzoomtext').text('The larger image could not be loaded.').show(); })
       .attr('src', url);
  }
}
function cardzoomhide() {
  $('#cardzoom').removeClass('cardzoomon cardzoomfull').find('img').off('load error').removeAttr('src');
}
// the Photo button (shown to everyone): find the card (Search by photo, artphoto.js) or find
// the artist (an artist check of an uploaded picture, artcheck.js; ootv-claude ARTIST-CHECK.md).
// Both count against one per-level limit (Admin → Config → Limits), shown at the bottom. Without a
// level (not logged in, no permission, no Patreon tier): how to get one instead (the user,
// 2026-10-23: even a free Patreon membership gets 1 a day; say heavy use has a real cost).
function photochooser() {
  if(!artphotoallowed()) {
    var user = cache_thing("user","data");
    var loggedin = !!(user && user.oracle && user.oracle[0]);
    return modal('Photo',
      '<p><b>Find the card</b> and <b>Find the artist</b> work from a photo or picture: the cards whose art matches it, '+
        'or who may have painted it. They\'re for our <a href="'+PATREON_URL+'" target="_blank" rel="noopener">Patreon</a> '+
        'supporters, and <b>a free Patreon membership is enough</b>: free members get 1 photo search a day, and paid tiers get more.</p>'+
      '<p>Each photo search runs image models on servers we pay for, so heavy use has a real cost. Patreon support is what '+
        'keeps the feature (and the site) running.</p>'+
      '<p><a class="button gray" href="'+PATREON_URL+'" target="_blank" rel="noopener">Join on Patreon</a>'+
        (loggedin ? '' : ' <span class="button gray" onclick="dologin();">Log&nbsp;In/Register</span>')+'</p>'+
      '<p class="photolimit">'+(loggedin ? '' : 'You also need an Oracle of the Void account. ')+
        'Already a supporter? Use <b>Link with Patreon</b> under Settings → Account → Patreon, or add your Patreon email '+
        'to your Oracle account\'s emails (Settings → Account → Emails); an email match is picked up within a day.</p>');
  }
  modal('Photo',
    '<p><label class="button gray photochoice">Find the card<span class="iiconic iyellow"><svg class="feather"><use xlink:href="res/feather-sprite.svg#search"></svg></span>'+
      '<input type="file" accept="image/*" onchange="artphotostart(this);" hidden /></label> '+
      'from a photo of a card (or a picture of its art): the cards whose art matches it.</p>'+
    '<p><label class="button gray photochoice">Find the artist<span class="iiconic iyellow"><svg class="feather"><use xlink:href="res/feather-sprite.svg#feather"></svg></span>'+
      '<input type="file" accept="image/*" onchange="artcheckphotostart(this);" hidden /></label> '+
      'who may have painted it: the same painting\'s credits, the artists nearest in style, and any signature. The picture is '+
      '<label><input type="radio" name="photokind" value="card" checked /> a whole card</label> '+
      '<label><input type="radio" name="photokind" value="art" /> the art alone</label></p>'+
    '<p class="photolimit"></p>');
  photolimitnote();
}

// under the Photo choices: the user's allowance (searches per day and minute, shared by both), and
// for supporters that higher tiers get more. Limits from all/artphoto (GET /structure), fetched once.
var photolimits = null;
function photolimitnote() {
  var level = artphotolevel();
  var show = function(limits) {
    var lim = (limits || {})[level];
    var day = lim && lim.day !== undefined, minute = lim && lim.minute !== undefined;
    // "25 photo searches a day (up to 5 a minute)"
    var allowance = (day ? lim.day+' photo search'+(lim.day == 1 ? '' : 'es')+' a day' : 'unlimited photo searches')+
      (minute ? ' (up to '+lim.minute+' a minute)' : '');
    var user = cache_thing("user","data"), patreon = perkpatreon(user.oracle[0]);
    var text = !lim ? (level.indexOf('patreon-') === 0 ?
        'Photo searches aren\'t set up for your Patreon tier ('+htmlEncode(patreon.tiers[0])+') yet.' :
        'No limit on your photo searches.') :
      level.indexOf('patreon-') === 0 ?
      'Your Patreon tier, '+htmlEncode(patreon.tiers[0])+', gives you '+allowance+
        ', shared by Find the card and Find the artist. Higher <a href="'+PATREON_URL+'" target="_blank" rel="noopener">Patreon tiers</a> '+
        'mean higher limits; heavy use has a real cost in server time.' :
      (day || minute ? 'You have '+allowance+', shared by Find the card and Find the artist.' :
                       'No limit on your photo searches.');
    $('.photolimit').html(text);
  };
  if(photolimits) { return show(photolimits); }
  $.ajax({url: apiuri+'/structure?database=all&key=artphoto', dataType: 'json'})
    .done(function(item) { photolimits = item.limits || {}; show(photolimits); });
}

// Photo → Find the artist: the picture -> /artcheck (an upload) -> the worker's result in the popup
function artcheckphotostart(input) {
  var kind = $('input[name=photokind]:checked').val() || 'card';
  var go = function() { artcheckphoto(input, kind); };
  if(window.artcheckphoto) { return go(); }
  artcheckload().done(go).fail(function() { modal('Find the artist', '<p>The artist search could not be loaded. Reload the page and try again.</p>'); });
}

function artphotostart(input) {
  var go = function() { artphotofile(input); };
  if(typeof artphotofile === 'function') {
    return go();
  }
  modal('Search by photo', '<p>Loading…</p>');
  $.ajax({url: 'artphoto.js?v='+ootvversion, dataType: 'script', cache: true}).done(go)
    .fail(function() { modal('Search by photo', '<p>The photo search could not be loaded. Reload the page and try again.</p>'); });
}

// the url of a search for cards whose art looks like this printing's (the card editor links it)
function artsimilarurl(cardid,printingid) {
  var qs = $.param({'table': database, 'artlike': cardid+'_'+printingid});
  return location.pathname+statehash({'view': 'search', 'qs': qs});
}

function searchsummary(values) {
  var parts = [], done = {};
  Object.keys(values).forEach(function(name) {
    if(done[name]) { return; }
    var el = $('#searchform [name="'+name+'"]').first();
    var label = name == 'querystring' ? 'All' : name == 'artlike' ? 'Art like' : name == 'artphoto' ? 'Photo' : name == 'family' ? 'Family of' : (el.closest('dd').prev('dt').text().trim() || name.replace(/^(field_|require_)/,''));
    var range = name.match(/^field_(lower|upper)_(.*)/);
    var text;
    if(range) {
      var lo = values['field_lower_'+range[2]], hi = values['field_upper_'+range[2]];
      done['field_lower_'+range[2]] = done['field_upper_'+range[2]] = true;
      text = (lo !== undefined && hi !== undefined) ? lo+' to '+hi : (lo !== undefined ? 'at least '+lo : 'at most '+hi);
    } else if(name == 'artphoto') {
      text = 'your photo';
    } else if(name == 'family') {
      text = cardfamilytitles[values[name]] || 'card #'+values[name];
    } else if(el.prop('type') == 'checkbox') {
      text = name.startsWith('require_') ? (el.parent('label').text().trim() || 'yes') : 'yes';
    } else {
      text = [].concat(values[name]).map(function(v) { return htmlDecode(String(v)); }).join(', ');
    }
    done[name] = true;
    parts.push(label+': '+text);
  });
  return parts.join('; ');
}

//**********************************************************  PDF print-n-play ****************
// Lengths are PDF points (72 per inch). The dialog shows them in the chosen units.
var pdfpapers = {
  'letter': {'name': 'Letter (8.5 \u00d7 11 in)', 'width': 612, 'height': 792},
  'legal': {'name': 'Legal (8.5 \u00d7 14 in)', 'width': 612, 'height': 1008},
  'a4': {'name': 'A4 (210 \u00d7 297 mm)', 'width': 210*72/25.4, 'height': 297*72/25.4},
  'a3': {'name': 'A3 (297 \u00d7 420 mm)', 'width': 297*72/25.4, 'height': 420*72/25.4},
  'custom': {'name': 'Custom'}
};
var pdfunits = {'in': 72, 'mm': 72/25.4};
var pdfdefaults = {
  'layout': 'sheet', // sheet = a grid of cards on paper, mpc = one card per page with bleed (MakePlayingCards)
  'bleed': 8.64, // mpc: added on each side (MPC's poker template: 2.5 x 3.5 in cut, 2.74 x 3.74 in with bleed)
  'bleedfill': 'black', // mpc: black, or extend = stretch the card's outer pixels
  'fixcorners': true, // mpc: paint over the scans' white rounded corners and edge slivers
  'paper': 'letter', 'paperwidth': 612, 'paperheight': 792, 'orientation': 'portrait', 'units': 'in',
  'margin': 18, 'spacing': 0, 'offsetx': 0, 'offsety': 0,
  'columns': 0, 'rows': 0, // 0 = as many as fit
  'quantity': 'proxy', // proxy = the list's quantities, spoiler = one of each
  'sort': 'list', // list = the list's own order, or a key of databasesort[database], or title
  'backs': 'none' // sheet: none = fronts only, duplex = each sheet's backs on the next page, mirrored for a long-edge flip
};
var pdfoptions = null; // options for the next createpdf, set by the PDF dialog
var pdfbacksready = false; // createpdf with duplex: the back cards are fetched, make the PDF

// Sun and Moon is an L5R client: its list export/import only applies to games with a textsnm template
function snmallowed() {
  return !!(templates[database] && templates[database]['available'] && templates[database]['available']['textsnm']);
}
// Sun and Moon codes for the export, loaded on the first S&M export: a printing's own `snmsetcode`
// (where S&M files it under another edition; [""] = write no set, S&M shows its default printing),
// else its set's code from the structure item <game>/snm (sets: OotV set -> S&M code; the set
// import adds a new set's code there, docs/snm/snm-push.py writes the rest)
var snmsets = {};
function snmsetload(callback) {
  var db = database;
  $.ajax({
    url: apiuri+"/structure?database="+db+"&key=snm",
    dataType: "json",
    success: function(data) {
      snmsets[db] = {'sets': (data && data.sets) || {}};
      callback();
    },
    error: function(error) {
      console.log("Epic Fail: snm sets: "+JSON.stringify(error));
      snmsets[db] = {'sets': {}};
      callback();
    }
  });
}
// the S&M export's cards: where the listed printing has its own `titletextsnm` (S&M files it under
// another card name, "Market Place" vs "Marketplace"), a copy of the card that carries it
function snmlistnames(listdata) {
  return listdata.map(function(card) {
    var p = card.listprinting > 0 && (card.printing || []).find(e => parseInt(e.printingid) == parseInt(card.listprinting));
    return (p && p.titletextsnm) ? $.extend({}, card, {'titletextsnm': p.titletextsnm}) : card;
  });
}
// {{snmset listprinting printing cardid /}}: "(CODE)", or nothing when S&M has no code for that printing
function templatesnmset(id,hashes,cardid) {
  var map = snmsets[database] || {'sets': {}};
  var p = (hashes || []).find(e => parseInt(e.printingid) == parseInt(id));
  var code;
  if(p && p.snmsetcode !== undefined) {
    code = [].concat(p.snmsetcode)[0] || '';
  } else {
    code = map.sets[templateprintingfromid(id,hashes,"set")] || '';
  }
  return code ? "("+code+")" : '';
}
// games can turn PDF output off (dbinfo[game].pdfprint: false)
function pdfallowed() {
  return !(dbinfo[database] && dbinfo[database].pdfprint === false);
}
// the game's card size (dbinfo[game].cardsize, mm), in points
function pdfgamecardsize() {
  var size = (dbinfo[database] && dbinfo[database].cardsize) || [63.5, 88.9];
  return [size[0]*72/25.4, size[1]*72/25.4];
}
// options with the game's card size, for when nothing else set them
function pdfbaseoptions() {
  var size = pdfgamecardsize();
  return Object.assign({}, pdfdefaults, {'cardwidth': size[0], 'cardheight': size[1]});
}
// where the cards go: page size, grid, and the top-left corner of the grid
function pdflayout(o) {
  if(o.layout == 'mpc') {
    return {
      'pagewidth': o.cardwidth + 2*o.bleed, 'pageheight': o.cardheight + 2*o.bleed,
      'cols': 1, 'rows': 1, 'fitcols': 1, 'fitrows': 1, 'x': o.bleed, 'y': o.bleed
    };
  }
  var pw = o.paperwidth, ph = o.paperheight;
  if(o.paper in pdfpapers && pdfpapers[o.paper].width) {
    pw = pdfpapers[o.paper].width;
    ph = pdfpapers[o.paper].height;
  }
  if((o.orientation == 'landscape') != (pw > ph)) {
    var t = pw; pw = ph; ph = t;
  }
  var fitcols = Math.max(0, Math.floor((pw - 2*o.margin + o.spacing + 0.01) / (o.cardwidth + o.spacing)));
  var fitrows = Math.max(0, Math.floor((ph - 2*o.margin + o.spacing + 0.01) / (o.cardheight + o.spacing)));
  var cols = o.columns > 0 ? Math.min(o.columns, fitcols) : fitcols;
  var rows = o.rows > 0 ? Math.min(o.rows, fitrows) : fitrows;
  var gridwidth = cols*o.cardwidth + Math.max(0, cols-1)*o.spacing;
  var gridheight = rows*o.cardheight + Math.max(0, rows-1)*o.spacing;
  return {
    'pagewidth': pw, 'pageheight': ph, 'cols': cols, 'rows': rows, 'fitcols': fitcols, 'fitrows': fitrows,
    'x': (pw - gridwidth)/2 + o.offsetx, 'y': (ph - gridheight)/2 + o.offsety
  };
}
function pdftitlesort(a,b) {
  var x = a.title[0].toLowerCase();
  var y = b.title[0].toLowerCase();
  if (x < y) {return -1;}
  if (x > y) {return 1;}
  return 0;
}

// saved defaults live in users.settings.all.pdf (user-wide, not per game), with the card
// size per game in .cardsizes[game]. The session copy covers games whose cached user is older.
function pdfsaveddefaults() {
  var user = cache_thing("user","data");
  var server = (user && ("oracle" in user) && user.oracle[0].settings && user.oracle[0].settings['all'] && user.oracle[0].settings['all']['pdf']) || {};
  var session = cache_session("pdfdefaults") || {};
  return ((session.saved || '') > (server.saved || '')) ? session : server;
}
function pdfstartoptions() {
  var saved = Object.assign({}, pdfsaveddefaults());
  var cardsizes = saved.cardsizes || {};
  delete saved.cardsizes;
  delete saved.saved;
  var o = Object.assign(pdfbaseoptions(), saved);
  if(cardsizes[database]) {
    o.cardwidth = cardsizes[database][0];
    o.cardheight = cardsizes[database][1];
  }
  return o;
}
var pdfdialogstate = {};
function pdfdialog(listid,filename,layout=null) {
  if(!pdfallowed()) { return; }
  pdfdialogstate = {'mode': 'print', 'listid': listid, 'filename': filename};
  var o = pdfstartoptions();
  if(layout) { o.layout = layout; }
  pdfrender(o);
}
function pdfsettingsdialog() {
  if(!pdfallowed()) { return; }
  pdfdialogstate = {'mode': 'settings'};
  pdfrender(pdfstartoptions());
}
function pdfrender(o) {
  var unit = pdfunits[o.units] || 72;
  var v = {};
  ['paperwidth','paperheight','cardwidth','cardheight','spacing','margin','offsetx','offsety','bleed'].forEach(function(k) {
    v[k] = Math.round(o[k]/unit*1000)/1000;
  });
  if(o.paper in pdfpapers && pdfpapers[o.paper].width) {
    v.paperwidth = Math.round(pdfpapers[o.paper].width/unit*1000)/1000;
    v.paperheight = Math.round(pdfpapers[o.paper].height/unit*1000)/1000;
  }
  var sorts = {'list': "The list's order"};
  Object.keys(databasesort[database] || {}).forEach(function(k) { sorts[k] = k.charAt(0).toUpperCase()+k.slice(1); });
  if(!('title' in sorts)) { sorts['title'] = 'Title'; }
  var user = cache_thing("user","data");
  modal(pdfdialogstate.batch ? "PDF options for the exported lists" : pdfdialogstate.mode == 'print' ? "PDF Print-n-Play" : "PDF print settings",
        $.templates("#template-pdfoptions").render({
          'mode': pdfdialogstate.mode, 'o': o, 'v': v, 'papers': pdfpapers, 'sorts': sorts,
          'gamename': dbinfo[database].name, 'loggedin': !!(user && ("oracle" in user))
        }));
  pdfsummary();
}
// the form's values as options, in points
function pdfreadform(units=null) {
  var form = {};
  $('#pdfform').serializeArray().forEach(function(f) { form[f.name] = f.value; });
  $('#pdfform input:disabled').each(function() { form[this.name] = this.value; });
  var unit = pdfunits[units || form.units] || 72;
  var o = Object.assign(pdfbaseoptions(), {
    'layout': form.layout, 'bleedfill': form.bleedfill, 'fixcorners': form.fixcorners == 'on',
    'paper': form.paper, 'orientation': form.orientation, 'units': form.units,
    'quantity': form.quantity, 'sort': form.sort, 'backs': form.backs || 'none',
    'columns': Math.max(0, parseInt(form.columns) || 0), 'rows': Math.max(0, parseInt(form.rows) || 0)
  });
  ['paperwidth','paperheight','cardwidth','cardheight','spacing','margin','offsetx','offsety','bleed'].forEach(function(k) {
    var n = parseFloat(form[k]);
    if(!isNaN(n)) { o[k] = Math.round(n*unit*1000)/1000; }
  });
  ['paperwidth','paperheight','cardwidth','cardheight','spacing','margin','bleed'].forEach(function(k) {
    o[k] = Math.max(0, o[k]);
  });
  if(o.paper == 'custom' && o.paperwidth > o.paperheight) {
    var t = o.paperwidth; o.paperwidth = o.paperheight; o.paperheight = t;
  }
  return o;
}
// paper and units change which fields are enabled and how lengths read, so redraw the form
function pdfrerender() {
  var previous = pdfdialogstate.units || $('#pdfform select[name=units] option[selected]').val();
  var o = pdfreadform(previous);
  pdfdialogstate.units = o.units;
  if(o.paper in pdfpapers && pdfpapers[o.paper].width) {
    o.paperwidth = pdfpapers[o.paper].width;
    o.paperheight = pdfpapers[o.paper].height;
  }
  pdfrender(o);
}
function pdfsummary() {
  var o = pdfreadform();
  pdfdialogstate.units = o.units;
  var layout = pdflayout(o);
  var text;
  if(o.layout == 'mpc') {
    var unit = pdfunits[o.units] || 72;
    var size = function(w,h) { return (Math.round(w/unit*100)/100)+" \u00d7 "+(Math.round(h/unit*100)/100)+" "+o.units; };
    text = "A zip of one-page PDFs (1.pdf, 2.pdf, ...), one per card including repeats: "+size(o.cardwidth,o.cardheight)+" cut, "+size(layout.pagewidth,layout.pageheight)+" with bleed, 300 dpi.";
  } else if(layout.cols < 1 || layout.rows < 1) {
    text = "The cards don't fit on the page with these margins.";
  } else {
    text = layout.cols+" \u00d7 "+layout.rows+" = "+(layout.cols*layout.rows)+" cards per page";
    if((o.columns > layout.fitcols) || (o.rows > layout.fitrows)) {
      text += " (only "+layout.fitcols+" \u00d7 "+layout.fitrows+" fit)";
    }
    var right = layout.pagewidth - layout.x - layout.cols*o.cardwidth - (layout.cols-1)*o.spacing;
    var bottom = layout.pageheight - layout.y - layout.rows*o.cardheight - (layout.rows-1)*o.spacing;
    if(Math.min(layout.x, layout.y, right, bottom) < 0) {
      text += ". The offset pushes cards off the page.";
    }
  }
  $('#pdfsummary').text(text);
}
function pdfgenerate() {
  var o = pdfreadform();
  var layout = pdflayout(o);
  if(layout.cols < 1 || layout.rows < 1) {
    pdfsummary();
    return;
  }
  if(pdfdialogstate.batch) {
    exportfilesstart(pdfdialogstate.batch, o);   // Export files: these options for every list
    return;
  }
  pdfoptions = o;
  nomodal();
  listinfo(pdfdialogstate.listid,false,'pdf,filename:'+pdfdialogstate.filename);
}
function pdfreset() {
  pdfdialogstate.units = null;
  pdfrender(pdfbaseoptions());
}
function pdfsavedefaults() {
  var o = pdfreadform();
  var previous = pdfsaveddefaults();
  var cardsizes = Object.assign({}, previous.cardsizes || {});
  var size = pdfgamecardsize();
  if(Math.abs(o.cardwidth - size[0]) < 0.01 && Math.abs(o.cardheight - size[1]) < 0.01) {
    delete cardsizes[database];
  } else {
    cardsizes[database] = [o.cardwidth, o.cardheight];
  }
  var saved = {'saved': new Date().toISOString(), 'cardsizes': cardsizes};
  Object.keys(pdfdefaults).forEach(function(k) { saved[k] = o[k]; });
  var user = cache_thing("user","data");
  var all = Object.assign({}, (user && ("oracle" in user) && user.oracle[0].settings && user.oracle[0].settings['all']) || {});
  all['pdf'] = saved;
  $('#pdfsaved').text("Saving...");
  $.ajax({
    type: 'GET',
    url: apiuri+"/user?database=all&settings="+encodeURIComponent(JSON.stringify(all)),
    contentType: 'application/json',
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    responseType: 'application/json',
    success: function(data) {
      cache_thing("user","data",data);
      cache_session("pdfdefaults",saved);
      $('#pdfsaved').text("Saved as your defaults.");
      rendersettings();
    },
    error: function(error) {
      console.log("PDF defaults save failed: "+JSON.stringify(error));
      $('#pdfsaved').text("Couldn't save: "+((error.responseJSON && error.responseJSON.error) || error.statusText));
    }
  });
}

// MPC page image: the card at its cut size and 300 dpi, with the bleed added all round
function pdfmpcimage(card, o) {
  var dpi = 300/72;
  var cw = Math.round(o.cardwidth*dpi), ch = Math.round(o.cardheight*dpi), b = Math.round(o.bleed*dpi);
  var src = document.createElement('canvas');
  src.width = cw;
  src.height = ch;
  var sctx = src.getContext('2d');
  sctx.imageSmoothingQuality = 'high';
  sctx.drawImage(card, 0, 0, cw, ch);
  var fill = o.bleedfill;
  if(o.fixcorners && pdffixcorners(src) == 'lightframe' && fill == 'black') {
    fill = 'extend'; // black bleed round a white frame would show if the cut drifts
  }
  var out = document.createElement('canvas');
  out.width = cw + 2*b;
  out.height = ch + 2*b;
  var ctx = out.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, out.width, out.height);
  if(fill == 'extend' && b > 0) {
    // stretch the outermost row/column of pixels across the bleed, and the corner pixels into the corners
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, 0, 0, cw, 1, b, 0, cw, b);
    ctx.drawImage(src, 0, ch-1, cw, 1, b, ch+b, cw, b);
    ctx.drawImage(src, 0, 0, 1, ch, 0, b, b, ch);
    ctx.drawImage(src, cw-1, 0, 1, ch, cw+b, b, b, ch);
    ctx.drawImage(src, 0, 0, 1, 1, 0, 0, b, b);
    ctx.drawImage(src, cw-1, 0, 1, 1, cw+b, 0, b, b);
    ctx.drawImage(src, 0, ch-1, 1, 1, 0, ch+b, b, b);
    ctx.drawImage(src, cw-1, ch-1, 1, 1, cw+b, ch+b, b, b);
  }
  ctx.drawImage(src, b, b);
  return out.toDataURL('image/jpeg', 0.92);
}
// Scans have white rounded corners and sometimes white slivers along an edge. Paint the light
// pixels joined to the edge, within a band 4% of the card's width, with the card's edge colour.
// Cards with a light frame are left alone ('lightframe').
function pdffixcorners(canvas) {
  var w = canvas.width, h = canvas.height;
  var ctx = canvas.getContext('2d');
  var img = ctx.getImageData(0, 0, w, h);
  var d = img.data;
  var band = Math.max(4, Math.round(Math.min(w,h)*0.04));
  var light = function(i) { return d[i*4] > 170 && d[i*4+1] > 170 && d[i*4+2] > 170; };
  var inband = function(x,y) { return x < band || y < band || x >= w-band || y >= h-band; };
  // a light frame shows as light pixels along the line just inside the corners' reach
  var lit = 0, total = 0;
  for(var x = 2*band; x < w-2*band; x++) {
    lit += light(band*w+x) + light((h-1-band)*w+x);
    total += 2;
  }
  for(var y = 2*band; y < h-2*band; y++) {
    lit += light(y*w+band) + light(y*w+w-1-band);
    total += 2;
  }
  if(total == 0 || lit/total > 0.5) {
    return 'lightframe';
  }
  var mark = new Uint8Array(w*h);
  var stack = [];
  for(var x = 0; x < w; x++) { stack.push(x, (h-1)*w+x); }
  for(var y = 0; y < h; y++) { stack.push(y*w, y*w+w-1); }
  while(stack.length) {
    var i = stack.pop();
    if(mark[i] || !light(i)) { continue; }
    var x = i % w, y = (i - x)/w;
    if(!inband(x,y)) { continue; }
    mark[i] = 1;
    if(x > 0) { stack.push(i-1); }
    if(x < w-1) { stack.push(i+1); }
    if(y > 0) { stack.push(i-w); }
    if(y < h-1) { stack.push(i+w); }
  }
  // the edge colour: the average of the band's pixels that aren't white
  var sum = [0,0,0], n = 0;
  for(var y = 0; y < h; y++) {
    for(var x = 0; x < w; x++) {
      var i = y*w+x;
      if(!inband(x,y) || mark[i] || light(i)) { continue; }
      sum[0] += d[i*4]; sum[1] += d[i*4+1]; sum[2] += d[i*4+2]; n++;
    }
  }
  var fill = n ? sum.map(function(c) { return Math.round(c/n); }) : [0,0,0];
  var filllevel = (fill[0]+fill[1]+fill[2])/3;
  // the anti-aliased fringe round the white is grey: take the next pixel out, then up to two
  // more while they're clearly lighter than the edge colour
  var grow = mark.slice();
  for(var pass = 0; pass < 3; pass++) {
    var next = grow.slice();
    for(var i = 0; i < w*h; i++) {
      if(!grow[i]) { continue; }
      var x = i % w, y = (i - x)/w;
      [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].forEach(function(q) {
        if(q[0] < 0 || q[1] < 0 || q[0] >= w || q[1] >= h || !inband(q[0],q[1])) { return; }
        var j = q[1]*w+q[0];
        if(!grow[j] && (pass == 0 || (d[j*4]+d[j*4+1]+d[j*4+2])/3 > filllevel + 40)) { next[j] = 1; }
      });
    }
    grow = next;
  }
  for(var i = 0; i < w*h; i++) {
    if(grow[i]) {
      d[i*4] = fill[0]; d[i*4+1] = fill[1]; d[i*4+2] = fill[2]; d[i*4+3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return 'fixed';
}

function getDataUri(url, callback, landscape=false, finish=null) {
  // create a canvas for pdf images, set the source to the image url, return resulting data through callback
  // images are turned 90 degrees when they don't match the card cell's orientation
  // finish(canvas) makes the data URL (default: PNG of the canvas)
    var image = new Image();
    image.setAttribute('crossOrigin', 'anonymous');
    image.onload = function () {
      var canvas = document.createElement('canvas');
      if((this.naturalWidth > this.naturalHeight) == landscape || this.naturalWidth == this.naturalHeight) {
        canvas.width = this.naturalWidth; // or 'width' if you want a special/scaled size
        canvas.height = this.naturalHeight; // or 'height' if you want a special/scaled size
        ctx = canvas.getContext('2d');
        ctx.drawImage(this, 0, 0);
      } else {
        canvas.height = this.naturalWidth;
        canvas.width = this.naturalHeight;
        ctx = canvas.getContext('2d');
        ctx.save();
        ctx.translate(canvas.width/2,canvas.height/2);
        ctx.rotate(90*Math.PI/180);
        ctx.drawImage(this,-this.width/2,-this.height/2);
        ctx.restore();
      }
      callback(finish ? finish(canvas) : canvas.toDataURL('image/png'),url);
    };
    image.onerror = function() {
      callback(null,url);
    }
    image.src = url;  
}

function checkfilename(data) {
    return data.startsWith("filename:");
}
// pdfkit (~1.9 MB) and blob-stream are only for PDFs, so they load on the first one, not with the page
function loadpdfkit(callback) {
  if(typeof PDFDocument !== 'undefined' && typeof blobStream !== 'undefined') { callback(); return; }
  var get = f => $.ajax({url: f+'?v='+ootvversion, dataType: 'script', cache: true});
  $.when(get('pdfkit.min.js'), get('blob-stream.min.js'))
    .done(callback)
    .fail(function() { alert("Could not load the PDF maker. Check your connection and try again."); });
}

function createpdf(data,listoutput='') {
    if(typeof PDFDocument === 'undefined' || typeof blobStream === 'undefined') {
      loadpdfkit(function() { createpdf(data, listoutput); });
      return;
    }
    var metadata = listoutput.split(",");
    var fn = metadata.find(checkfilename)?metadata.find(checkfilename).replace("filename:",''):"decklist";
    var o = pdfoptions || pdfbaseoptions();
    pdfoptions = null;
    if(!pdfallowed()) {
      listfilefail("PDF printing isn't available for "+dbinfo[database].name+".");
      return;
    }
    var layout = pdflayout(o);
    if(layout.cols < 1 || layout.rows < 1) {
      listfilefail("The cards don't fit on the page with these margins.");
      return;
    }
    console.log(['createpdf',o,layout,data]);
    var duplex = (o.backs == 'duplex' && o.layout != 'mpc');
    if(duplex && !pdfbacksready) {
      // the back cards are fetched first, then the same PDF is made again
      var pairs = [];
      data.forEach(function(card) {
        var pid = (card.listprinting>0) ? card.listprinting : card.printingprimary;
        (card.printing || []).forEach(function(p) { if(p.printingid == pid) { pairs.push([card,p]); } });
      });
      cardbacksload(pairs, function() {
        pdfbacksready = true;
        pdfoptions = o;
        createpdf(data, listoutput);
      });
      return;
    }
    pdfbacksready = false;
    if(o.sort != 'list') {
      var gamesort = databasesort[database] || {};
      data = data.slice().sort(gamesort[o.sort] != undefined ? gamesort[o.sort] : pdftitlesort);
    }
    // MPC prints at 300 dpi: the _master scans (~750 x 1050) instead of _details (600px long side)
    var size = (o.layout == 'mpc') ? 'master' : 'details';
    var newurl = function(p,i) { return dbinfo[database].imageuri+p.imagehash+'/'+(i[size] || i.details)+'?x-corsworkaround=true'; };
    // one entry per card printed: {front, back}, from the printing's first front (printingsides). Without duplex
    // a front's own back is a card of its own and back is null; with it, back is that front's back (its own,
    // else the standard one: cardbackurl), or null to leave that spot blank. Other prints of the printing aren't printed.
    var cards = [];
    for(card of data) {
      var copies = (o.quantity == 'spoiler') ? 1 : card.listquantity;
      for(p of (card.printing || [])) {
        if(p.printingid == ((card.listprinting>0)?card.listprinting:card.printingprimary)) {
          var side = printingsides(p).filter(s => s.front[size] || s.front.details)[0];  // no usable scan: no page for it
          if(side) {
              var back = duplex ? cardbackurl(card, p, side, size) : null;
              for(cn = 0; cn < copies; cn++) {
                if(duplex) {
                  cards.push({'front': newurl(p,side.front), 'back': back ? back+'?x-corsworkaround=true' : null});
                } else {
                  cards.push({'front': newurl(p,side.front), 'back': null});
                  if(side.back) {
                    cards.push({'front': newurl(p,side.back), 'back': null});
                  }
                }
              }
          }
        }
      }
    }
    console.log(cards);

    // images load asynchronously and finish in any order, so keep each one's data by URL
    // and lay out the pages from `cards`, which is in list order. Each URL loads once.
    var images = [];
    cards.forEach(function(c) { images.push(c.front); if(c.back) { images.push(c.back); } });
    var urls = images.filter(function(url,i) { return images.indexOf(url) == i; });
    var imagedata = {};
    var imagefailed = [];
    var loaded = 0;
    if(urls.length == 0) {
      listfilefail("No card images to print in this list.");
      return;
    }
    var perpage = layout.cols*layout.rows;
    for(image of urls) {
	    getDataUri(image,function(data,url) {
        if(data) {
  	      imagedata[url] = data;
        } else {
          imagefailed.push(url);
        }
        loaded++;
	      if(loaded == urls.length) {
          var pages = cards.filter(function(c) { return imagedata[c.front]; });
          if(imagefailed.length>0) {
            console.log("Failed"+JSON.stringify(imagefailed));
            listfilenote("Failed to load some images:"+JSON.stringify(imagefailed));
          }
          if(o.layout == 'mpc') {
            pdfmpczip(pages.map(function(c) { return imagedata[c.front]; }), layout, fn);
            return;
          }
		      const doc = new PDFDocument({
		        "size": [layout.pagewidth, layout.pageheight],
		        margins: { top: 0, bottom: 0, left: 0, right: 0 }
		      });
		      doc.info['Title'] = fn;
		      const stream = doc.pipe(blobStream());
          var place = function(url, slot, mirror) {
            var x = layout.x + (slot % layout.cols)*(o.cardwidth + o.spacing);
            if(mirror) {
              x = layout.pagewidth - x - o.cardwidth;  // flipped on the long edge: columns and offsets mirror
            }
            doc.image(imagedata[url], x, layout.y + Math.floor(slot / layout.cols)*(o.cardheight + o.spacing),
                      {fit: [ o.cardwidth, o.cardheight ], align: 'center', valign: 'center'});
          };
          for(var start = 0; start < pages.length; start += perpage) {
            var sheet = pages.slice(start, start + perpage);
            if(start > 0) {
              doc.addPage();
            }
            sheet.forEach(function(c, slot) { place(c.front, slot, false); });
            if(duplex) {
              doc.addPage();
              sheet.forEach(function(c, slot) { if(c.back && imagedata[c.back]) { place(c.back, slot, true); } });
            }
          }
		      doc.end();
		      stream.on('finish', function() {
		        listfileout(stream.toBlob('application/pdf'),fn+".pdf");
		      });
	      }
	    }, o.cardwidth > o.cardheight, (o.layout == 'mpc') ? function(canvas) { return pdfmpcimage(canvas, o); } : null);
    }
}
// MakePlayingCards wants a separate one-page PDF per card, repeats included, named 1.pdf, 2.pdf, ...
// in list order. Build them one at a time and download them together as a zip.
function pdfmpczip(pages, layout, fn) {
  var files = [];
  var next = function(i) {
    if(i == pages.length) {
      listfileout(listbatch ? null : pdfzip(files), fn+".zip", files);
      return;
    }
    const doc = new PDFDocument({
      "size": [layout.pagewidth, layout.pageheight],
      margins: { top: 0, bottom: 0, left: 0, right: 0 }
    });
    doc.info['Title'] = fn+" "+(i+1);
    const stream = doc.pipe(blobStream());
    doc.image(pages[i], 0, 0, {width: layout.pagewidth, height: layout.pageheight});
    doc.end();
    stream.on('finish', function() {
      stream.toBlob('application/pdf').arrayBuffer().then(function(buffer) {
        files.push({'name': (i+1)+".pdf", 'data': new Uint8Array(buffer)});
        next(i+1);
      });
    });
  };
  next(0);
}
// a zip of [{name, data: Uint8Array}], stored without compression (the PDFs hold JPEGs already)
var pdfcrctable = null;
function pdfcrc32(data) {
  if(!pdfcrctable) {
    pdfcrctable = new Uint32Array(256);
    for(var n = 0; n < 256; n++) {
      var c = n;
      for(var k = 0; k < 8; k++) { c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); }
      pdfcrctable[n] = c >>> 0;
    }
  }
  var crc = 0xFFFFFFFF;
  for(var i = 0; i < data.length; i++) { crc = pdfcrctable[(crc ^ data[i]) & 0xFF] ^ (crc >>> 8); }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function pdfzip(files) {
  var parts = [], central = [], offset = 0;
  var now = new Date();
  var time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  var date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  files.forEach(function(f) {
    var name = new TextEncoder().encode(f.name);
    var crc = pdfcrc32(f.data);
    var local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0, true);
    local.setUint16(8, 0, true); local.setUint16(10, time, true); local.setUint16(12, date, true);
    local.setUint32(14, crc, true); local.setUint32(18, f.data.length, true); local.setUint32(22, f.data.length, true);
    local.setUint16(26, name.length, true); local.setUint16(28, 0, true);
    var entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true); entry.setUint16(4, 20, true); entry.setUint16(6, 20, true);
    entry.setUint16(8, 0, true); entry.setUint16(10, 0, true); entry.setUint16(12, time, true); entry.setUint16(14, date, true);
    entry.setUint32(16, crc, true); entry.setUint32(20, f.data.length, true); entry.setUint32(24, f.data.length, true);
    entry.setUint16(28, name.length, true); entry.setUint16(30, 0, true); entry.setUint16(32, 0, true);
    entry.setUint16(34, 0, true); entry.setUint16(36, 0, true); entry.setUint32(38, 0, true); entry.setUint32(42, offset, true);
    parts.push(local, name, f.data);
    central.push(entry, name);
    offset += 30 + name.length + f.data.length;
  });
  var size = central.reduce(function(t, c) { return t + c.byteLength; }, 0);
  var end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, size, true); end.setUint32(16, offset, true);
  return new Blob(parts.concat(central, [end]), {type: 'application/zip'});
}
function data_url_to_download(data_url, filename) {
  var a = document.createElement("a");
  document.body.appendChild(a);
  a.style = "display: none;";
  a.href = data_url;
  a.download = filename;
  a.click();
  a.remove();
};

// If a list is being displayed, render card and switch to it, pop onto history so back comes back to the list
// If a card is being displayed, render new card, and replace state on history, so back still goes back to the list
// prid = printingid.   Note: This should only happen on a page load, otherwise javascript handles switches
// switchview=false renders the card view behind the scenes: no history entry, the view on screen stays
var carddrawcount = 0;   // cards docard has drawn: defaultcard doesn't draw over a newer one
function docard(carddata,prid=null,qs=null,pop=false,switchview=true) {
  var carddata = JSON.parse(JSON.stringify(carddata));
  cardcountsnote(carddata);
  carddrawcount++;
  console.log(["rendering: "+carddata['cardid']+(prid?'/'+prid:''),qs]);
  if(getactivetemplate('card') === undefined) {
	  console.log("templates not loaded yet");
	  return;
  }
  qs = listcardqs(carddata.cardid,prid,qs,switchview);
  $("#lastcardid").val(carddata.cardid).data({prid: prid, qs: qs});
  drawcard(carddata,prid,qs);
  publiccardcount(carddata.cardid);
  cardtraders(carddata.cardid);
  mycardcount(carddata.cardid);
  cardfamily(carddata.cardid, pagetitlename(carddata));

  if(!switchview) {
	  return;
  }
  // the url: a new entry from another view, the same one when the card view redraws (prev/next)
  showcard();
}

// Search answers leave out a card's rulings and Rules Q&A (ootv-search PROBLEMS.md #21), sending only
// rulingcount/rulingrefcount. The card page shows those counts (cardhtml: the rulings folded to "Show N rulings", the
// Rules Q&A button with its count) and fetches the text only when one is opened (rulingsfill, rulingrefs): from the
// search index (rulings=1), once a card and visit, kept on the cached card so it draws whole from then on.
// done(card) with ruling and rulingref, or done(null) when it can't be had.
var cardextraswaiting = {};   // game/cardid -> [done]
function cardextras(cardid, done) {
  var game = database, key = game+'/'+cardid, id = String(parseInt(cardid));
  if(cardextraswaiting[key]) {
    cardextraswaiting[key].push(done);
    return;
  }
  cardextraswaiting[key] = [done];
  var finish = function(card) {
    var handlers = cardextraswaiting[key] || [];
    delete cardextraswaiting[key];
    var cached = card && searchcache[game] && searchcache[game]['data'][id];
    if(cached) {
      cached.ruling = [].concat(card.ruling || []);
      cached.rulingref = [].concat(card.rulingref || []);
    }
    handlers.forEach(function(h) { h(card); });
  };
  // the index can miss a card written seconds ago: DynamoDB has it
  var whole = function() {
    $.ajax({type: 'GET', url: apiuri+"/oracle-fetch?table="+game+"&cardid="+id, dataType: 'json',
      success: function(data) { finish(data && data.cardid ? data : null); },
      error: function() { finish(null); }});
  };
  $.ajax({
    type: 'POST',
    url: apiuri+'/search',
    contentType: 'application/json',
    dataType: 'json',
    data: JSON.stringify({table: game, cardid: id, size: 1, rulings: '1'}),
    success: function(raw) {
      var hit = raw && raw.hits && raw.hits.hits && raw.hits.hits[0];
      if(hit && hit._source && String(hit._source.cardid) == id) { finish(hit._source); } else { whole(); }
    },
    error: whole
  });
}

// the card view's #resultcard: the card drawn, its printing shown, trait links and rulings folded
function drawcard(carddata,prid=null,qs=null) {
  // legalities and sets for the trait links, before cardhtml linkifies them
  var legality = {card: [].concat(carddata.legality || []), printing: {}, set: {}, sets: []};
  (carddata.printing || []).forEach(function(p) {
    legality.printing[p.printingid] = [].concat(p.legality || []);
    legality.set[p.printingid] = [].concat(p.set || []);
    legality.sets = legality.sets.concat(p.set || []);
  });
  var drawn = cardhtml(carddata,prid,qs);
  var shown = drawn.shown;
  $("#resultcard").html(drawn.html);
  imagesreserve('#resultcard img.cardsidefront');
  cardzoomlinks(carddata);
  updates[database]('#resultcard');
  var primary = $("#printingprimary").val();
  // Show the printing the link asked for (versioned search links carry it), else the one qs matched, else the primary
  var defpr = prid ? null : templatefetch(carddata,false,qs ? $.deparam(qs) : {})["printingid"];
  var showpr = prid?prid:((defpr>0)?defpr:primary);
  $(".printing:not([data-printingid="+showpr+"])").hide();
  $("#lastprintid").val(showpr).data("chosen", !!shown.textprinting);
  traitsmark('#resultcard', carddata.cardid, {card: legality.card, printing: legality.printing[showpr] || [],
    set: legality.set[showpr] || [], sets: legality.sets});
  rulingsfold('#resultcard');
  cardlistbar();
  pagetitlecard = {cardid: String(carddata.cardid), title: pagetitlename(carddata)};
  pagetitle();
  cardwarm();
}
// a card drawn while its view is hidden (a search draws the first result's) is laid out once off the screen when the page
// is idle, so the card view button's tap doesn't pay for the first use of the game's fonts and the card's text: about
// 40 of a phone's ~150 ms at 10x CPU, 2026-11-24. The view stays hidden; the style is put back in the same task.
function cardwarm() {
  var run = function() {
    var el = document.getElementById('resultcard');
    if(!el || el.style.display != 'none') { return; }   // on screen, so already laid out
    var old = el.style.cssText;
    el.style.cssText = old + ';display:block;position:absolute;visibility:hidden;left:-10000px;top:0;width:' + (el.parentNode.clientWidth || 360) + 'px';
    void el.offsetHeight;
    el.style.cssText = old;
  };
  if(window.requestIdleCallback) { requestIdleCallback(run, {timeout: 2000}); } else { setTimeout(run, 300); }
}

// the Card Details html for a card, {html, shown}: docard, and the Admin set import's card preview
// (it linkifies carddata in place, as docard always did before picking the printing to show)
// a card's updatelog rows for the card page's "Latest Updates", newest first
function updatelogformat(updatelog) {
  return updatelog.slice().reverse().map(function(ul){
    var ret = {};
    if(ul.newdata) {
      ret['newdata'] = JSON.stringify(ul.newdata);
    }
    if(ul.olddata) {
      ret['olddata'] = JSON.stringify(ul.olddata);
    }
    ret['op'] = ul.op;
    ret['uname'] = ul.uname;
    ret['timestamp'] = new Date(ul.timestamp).toLocaleString();
    return ret;
  });
}
// Search answers leave out updatelog (ootv-search PROBLEMS.md #21), so a card drawn from a search hit
// has a "Loading..." placeholder in #cardupdatesection; the first time "Latest Updates" opens, fetch
// the card (DynamoDB has the rows) and fill the section. The template's own onclick does the toggle.
$(document).on('click', 'a[onclick*="cardupdatesection"]', function() {
  var section = $(this).nextAll('#cardupdatesection').first();
  var pending = section.find('.updatelogpending');
  if(!pending.length || section.data('loading')) { return; }
  section.data('loading', true).html('<div class="updateblock">Loading...</div>');
  var text = function(x) { return $('<div>').text(x == null ? '' : x).html(); };
  $.ajax({
    type: 'GET',
    url: apiuri+"/oracle-fetch?table="+database+"&cardid="+pending.data('cardid'),
    dataType: 'json',
    success: function(data) {
      section.html(updatelogformat(data.updatelog || []).map(function(ul) {
        return '<div class="updateblock">'+text(ul.timestamp)+' '+text(ul.op)+' '+
          (ul.newdata ? '<div class="updatedetails">New: '+text(ul.newdata)+'</div> ' : '')+
          (ul.olddata ? '<div class="updatedetails">Old: '+text(ul.olddata)+'</div> ' : '')+
          '['+text(ul.uname)+']</div>';
      }).join('') || '<div class="updateblock">No updates.</div>');
    },
    error: function(error) {
      section.data('loading', false).html('<div class="updateblock">Could not load the updates. '+pending.prop('outerHTML')+'</div>');
      console.log("Epic Fail: "+JSON.stringify(error));
    }
  });
});
function cardhtml(carddata,prid=null,qs=null) {
  var tmpl = {
	  "labels": labels[database],
	  "qs": qs,
	  "activelists": activelists.map(activelistmeta),
	  "database": database,
    "dbinfo": dbinfo[database],
    "groups": (cache_thing("user","data") && ("oracle" in cache_thing("user","data")) && ("groups" in cache_thing("user","data").oracle[0])) ?
      cache_thing("user","data").oracle[0].groups : {},
    "maint": gamepermission('updateinstance'),      // needsreview notes are for this game's maintainers
    "canedit": cardeditallowed()                    // the card editor's Edit button
  };
  if(carddata.updatelog) {
    carddata['updatelogformatted'] = updatelogformat(carddata.updatelog);
  } else if(carddata.updatelast) {
    // a search hit has no updatelog, only its newest time (updatelast): that heads "Latest Updates",
    // and opening it fetches the rows (updatelogload)
    carddata['updatelogformatted'] = [{'timestamp': new Date(carddata.updatelast).toLocaleString(),
      'op': '<span class="updatelogpending" data-cardid="'+carddata.cardid+'">Loading...</span>'}];
  }
  for (key in searchables[database]) {
    if(searchables[database][key].clickable || key == "printing.set" || key == "printing.rarity") {
      var keys = false;
      if(key.includes('.')) {
        keys = key.split('.');
      }
      if(typeof searchables[database][key].clickable == 'string') {   // the name of the array holding it ("printing"); any other truthy value is a plain flag
        keys = [searchables[database][key].clickable,key];
      }
      if(key == "printing.set" || key == "printing.rarity") {
        keys = ["printing",key.replace('printing.','')];
      }
      if(keys.length>0) {
        //console.log([key,'^2',keys[0],keys[1]]);
        for (let i=0;i<carddata[keys[0]].length;i++) {
          //console.log(i);
          if(carddata[keys[0]][i][keys[1]]) {
            if(keys[1].match(/^(set|rarity)$/)) {
              carddata[keys[0]][i][keys[1]+'clean'] = carddata[keys[0]][i][keys[1]];
            } 
            // if you get an error here, you didn't put something in an array
            carddata[keys[0]][i][keys[1]] = carddata[keys[0]][i][keys[1]].map(function(x){return process_keywordlink(x,key,searchables[database][key].type);});
          }
        }
      } else {
        if(carddata[key]) {
          // Done:  onyx   linkify printings as well
          //console.log(["linkifying",key]);
          carddata[key] = carddata[key].map(function(x){
            //console.log([x,key,searchables[database][key].type]);
            return process_keywordlink(x,key,searchables[database][key].type,carddata.title);
          });
          for (let i=0;i<carddata.printing.length;i++) {
            //console.log(i);
            if(carddata.printing[i][key]) {
              carddata.printing[i][key] = carddata.printing[i][key].map(function(x){return process_keywordlink(x,key,searchables[database][key].type,carddata.title);});
            }
          }
        }
      }
    }
  }
  var override = getactivetemplateoverride('card');
  for ( v in override.var?override.var:{}) {
    tmpl[v] = override.var[v];
  }
  // TODO onyx: do something similar to 1578 here.  bring top values up from bottom
  //   note: might muck with editing, so care is needed
	console.log(["rendering card",tmpl,carddata]);
  // rulings and Rules Q&A a search hit only counts: as many placeholders, so the template draws the counts; opening
  // them fetches the text (cardextras)
  var pending = [];
  [['ruling', 'rulingcount'], ['rulingref', 'rulingrefcount']].forEach(function(f) {
    if(carddata[f[1]] > 0 && !carddata[f[0]]) {
      carddata[f[0]] = Array(carddata[f[1]]).fill('<span class="rulingpending" data-cardid="'+parseInt(carddata.cardid)+'"></span>');
      pending.push(f[0]);
    }
  });
  var shown = markprinteddiffs(bubbleup([carddata],qs,prid))[0];
  var html = getactivetemplate('card').render(shown,tmpl);
  pending.forEach(function(f) { delete carddata[f]; delete shown[f]; });
  if(carddata.playtest !== undefined) {
    html = '<div class="playtestnote"><b>Playtest card</b>: hidden from the public. Please don\'t share it.'+
      (cardeditallowed() ? ' Groups: '+htmlEncode([].concat(carddata.playtest).join(', ') || 'none')+'.' : '')+'</div>'+html;
  }
  return {"html": html, "shown": shown};
}

function bubbleup(data,request=null,prid=null) {
  // KEEP IN SYNC: a new way of picking the version shown also needs searchaddallversioned (search "Add all to list")
  // Lays one printing's fields over the card's, so the card shows that printing: prid (the card view's
  // version), else the list's printing (listprinting), else the one a reverse field in the request
  // matched (field_printing_<att>, field_<att>, require_*: see templatefetch). Other cards come back as
  // they are. With textversionnow() 'mrp' only the printing's own fields come up (set, rarity,
  // printingid, ...), not the ones the card has too, so the card's (MRP) wording shows. A card a printing
  // was picked for gets textprinting (its printingid, so #template-textversion shows the text version button),
  // textversion, and textdiff: the fields whose wording differs between the printing and the card (what
  // the button flips; empty: "No printing fields found"). markprinteddiffs highlights them in printed mode.
  // note: expects array of cards - for a single card send array of one, and deref
  if(request == null) { request = {}; }
  if(typeof request === "string") {
    request = $.deparam(request);
  }
  var bubblekill = [""];
  for (key in searchables[database]) {
    if (
      typeof searchables[database][key] === "object" &&
      "nobubbleup" in searchables[database][key]
    ) {
      bubblekill.push(key);
    }
  }
  const bkillre = new RegExp("^(" + bubblekill.join("|") + ")$");
  // fields a printing and its card can differ in that aren't wording
  const nodiff = ["imagehash", "image", "printingid", "printing", "printingreverse"];
  const requirerev = Object.keys(request).some(function(k) { return k.startsWith("require_"); });
  const mode = textversionnow();
  return data.map(function(card) {
    // list headers and deleted cards have no printings
    if (!card || !card.printingreverse || !Array.isArray(card.printing)) {
      return card;
    }
    var hasrev = prid || card.listprinting > 0 || requirerev || ("field_printing_foil" in request) ||
        Object.keys(card.printingreverse).some(function(key) {
          return (("field_printing_"+key) in request) || (("field_"+key) in request);
        });
    if (!hasrev) {
      return card;
    }
    var matchedpr = templatefetch(card, prid ? prid : false, request);
    if (!(matchedpr && matchedpr["printingid"] > 0)) {
      return card;
    }
    var shown = structuredClone(card);
    const mkeys = Object.keys(matchedpr).filter(
      (key) => !key.match(bkillre)
    );
    shown.textdiff = mkeys.filter(function (key) {
      return (key in card) && !nodiff.includes(key) && JSON.stringify(card[key]) !== JSON.stringify(matchedpr[key]);
    });
    mkeys.forEach(function (key) {
      if (mode == 'mrp' && (key in card)) {
        return;
      }
      shown[key] = matchedpr[key];
    });
    shown.textprinting = matchedpr["printingid"];
    shown.textversion = mode;
    return shown;
  });
}

// Showing the printed wording: wrap each field in textdiff (from bubbleup), the ones that differ from the
// card's, in span.printeddiff, a subtle highlight in the Printed text button's color. The MRP wording
// isn't highlighted. Run it last, right before rendering: list headers group on the plain values. The class
// is unquoted so a wrapped value can still sit inside a quoted attribute or an onclick string.
function markprinteddiffs(data) {
  var mark = function(v) {
    return (typeof v === "string" && v !== "") || typeof v === "number" ? '<span class=printeddiff>'+v+'</span>' : v;
  };
  return data.map(function(card) {
    if (!card || card.textversion == 'mrp' || !Array.isArray(card.textdiff) || !card.textdiff.length) {
      return card;
    }
    card.textdiff.forEach(function(key) {
      card[key] = Array.isArray(card[key]) ? card[key].map(mark) : mark(card[key]);
    });
    return card;
  });
}

// ******************** PRINTED / MRP TEXT ********************
// Which wording a card shows when one printing of it is picked (bubbleup): 'printed', that printing's
// own text, or 'mrp', the card's current text. The text version button flips it for the open session
// (sessionStorage: it lasts through reloads in this tab, not into a new one); a new session starts from
// the user's settings.all.textversion, else printed.
function textversionnow() {
  try {
    var now = window.sessionStorage.getItem("textversion");
    if(now == 'printed' || now == 'mrp') {
      return now;
    }
  } catch(e) {}
  return savedtextversion();
}
function savedtextversion() {
  var user = cache_thing("user","data");
  var all = user && ("oracle" in user) && user.oracle[0].settings && user.oracle[0].settings['all'];
  return (all && all['textversion'] == 'mrp') ? 'mrp' : 'printed';
}
function toggletextversion(el) {
  var next = (textversionnow() == 'mrp') ? 'printed' : 'mrp';
  try {
    window.sessionStorage.setItem("textversion", next);
  } catch(e) {}
  redrawtextversion();
}
// The search results' one text version button (menubar on desktop, #phonetextversion on phones), on every search:
// it offers the toggle when any result loaded so far shows a picked printing that differs in wording.
function searchtextversion(qs) {
  var ids = (qs && searchcache[database]['querydata'][qs]) || [];
  var request = $.extend(true, {}, searchcache[database]['queryrequest'][qs] || $.deparam(qs || ''));
  // the cached cards themselves, not copies (cache_card_fetch): bubbleup copies a card before it changes one, and
  // pagetextversion only reads. Copying every result again on each redraw was a quarter of the redraw's script time
  var cards = ids.map(function(cid) { return searchcache[database]['data'][cid] || {}; });
  pagetextversion('.searchtextversion', bubbleup(cards, request), 'search');
}
// a page's one text version button (kind: 'search' results or 'list' view) into the elements matching sel, from
// its cards as bubbleup returned them: "MRP text" when no card shows a picked printing
function pagetextversion(sel,shown,kind) {
  var page = {'textprinting': shown.some(function(c) { return c && c.textprinting; }),
              'textdiff': shown.some(function(c) { return c && c.textdiff && c.textdiff.length; }) ? [true] : [],
              'textversion': textversionnow()};
  $(sel).html($.templates("#template-textversionbutton").render(page, {'page': kind}));
}
// a click on a text version button with nothing to flip: its title as a balloon under it for a moment (touch too)
function textversionnotip(el) {
  var tip = $(el);
  var text = tip.attr('title') || tip.data('notiptitle');
  clearTimeout(tip.data('notiptimer'));
  tip.data('notiptitle', text).removeAttr('title'); // no native tooltip on top of it
  tip.attr({'aria-label': text, 'data-balloon-pos': 'down-left', 'data-balloon-length': 'large', 'data-balloon-visible': ''});
  tip.data('notiptimer', setTimeout(function() {
    tip.removeAttr('aria-label data-balloon-pos data-balloon-length data-balloon-visible').attr('title', tip.data('notiptitle'));
  }, 2500));
}
// re-render what shows card text in place: the search results and card view (refreshactivelistviews
// keeps the scroll) and the list view
function redrawtextversion() {
  refreshactivelistviews();
  var listid = $('#lastlistid').val();
  if(listid && cache_thing("list",listid)) {
    var scrolled = [window, '#maincontent', '#resultlist'].map(function(el) { return [el, $(el).scrollTop()]; });
    renderlist(cache_thing("list",listid).list.Items[0],false);
    scrolled.forEach(function(s) { $(s[0]).scrollTop(s[1]); });
  }
}
// the printing to redraw the card view with: the one shown, when it was picked (a version, the list's
// printing, a search on a printing field), or null when the card view shows the card's primary printing
function lastcardprid() {
  return ($("#lastprintid").val() && $("#lastprintid").data("chosen")) ? $("#lastprintid").val() : null;
}

// title: the card's title, for keywords that link to other versions of the card (see keywordtitle)
function process_keywordlink(data,fieldname,type,title=null) {
  fieldname = fieldname.replace('.','_');
  var cleandata = data.replace(new RegExp("<[^<]+>","g"),"");
  var findtitle = fieldname == 'keywords' && keywordtitle(cleandata,title);
  if(findtitle) {
    fieldname = 'title';
    type = searchables[database]['title'].type;
    cleandata = findtitle;
  }
  return '<a href="" id="'+
    '#search='+
    encodeURIComponent(
      'table='+database+'&type_'+ 
        fieldname+'='+type+'&field_'+
        fieldname+'='+encodeURIComponent(cleandata)
    )+
    (/^(printing_)?artist$/.test(fieldname) ? '" class="artistlink" onclick="artistmodal(this); return false;">' :
      '" onclick="window.location.hash=this.id; return false;">')+data+'</a>';
}
// An artist credit (printing artist): a click opens a small modal with "Search cards by <name>" (the search the
// link used to run) and the artist's links from GET /artist (oracle-all-artists, shared by every game).
// A name with no entry shows the search only.
var artistinfo = {};   // credit -> its GET /artist request
function artistmodal(el) {
  var esc = s => $('<div>').text(s).html();
  var name = $('<div>').html($(el).html()).text().replace(/\u00a0/g,' ').trim();
  var hash = el.id;
  modal(esc(name), '<p><span class="button gray artistsearch">Search cards by '+esc(name)+'</span></p>'+
    '<div class="artistlinks">Loading links…</div>'+
    (artistsallowed() ? '<p class="artisthost"><a href="" class="artistedit">Edit this entry</a> (Admin → Data → Artists)</p>' : ''));
  $('#modal').addClass('artistmodal');
  $('#modal .artistsearch').on('click', function() { nomodal(); window.location.hash = hash; });
  $('#modal .artistedit').on('click', function() { nomodal(); loadartistsadmin(name); return false; });
  artistinfo[name] = artistinfo[name] || $.ajax({url: apiuri+'/artist', data: {name: name}, dataType: 'json', timeout: 10000});
  artistinfo[name].done(function(a) {
    var links = (a.links || []).filter(l => /^https?:\/\//.test(l.url));
    $('#modal .artistlinks').html((links.length ? '<ul>'+links.map(function(l) {
      var host = l.url.replace(/^https?:\/\/(www\.)?/,'').replace(/[\/?#].*$/,'');
      if(l.archived) { host = 'web.archive.org'; }
      return '<li><a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.label || host)+'</a> <span class="artisthost">'+
        esc(host)+(l.archived ? ', archived copy' : '')+'</span></li>';
    }).join('')+'</ul>' : '')+((a.note || !links.length) ? '<p class="artisthost">'+esc(a.note || 'No links known for this artist.')+'</p>' : ''));
  }).fail(function() {
    delete artistinfo[name];
    $('#modal .artistlinks').html('<p class="artisthost">No links known for this artist.</p>');
  });
}
// the title a keyword links to instead of a keyword search, or null:
//   Soul of <name> [Experienced [n]]  -> <name>, the card it's the soul of
//   [In]experienced [n] <name>        -> <name>, the card it's a version of
//   [In]experienced [n]               -> this card's title up to a comma or bullet (n may be 2, 3.5, 2KYD, 2CW)
function keywordtitle(keyword,title) {
  keyword = keyword.replace(/&nbsp;/g,' ').trim();
  var soul = keyword.match(/^Soul\s+of\s+(.+?)(?:\s+(?:In)?[Ee]xperienced\b.*)?$/i);
  if(soul) {
    return soul[1];
  }
  var exp = keyword.match(/^(?:Inexperienced|Experienced)(?:\s+\d+(?:\.\d+)?[A-Z]*)?(?:\s+(.+))?$/);
  if(!exp) {
    return null;
  }
  if(exp[1]) {
    return exp[1];
  }
  title = [].concat(title || [])[0];
  return title ? String(title).replace(new RegExp("<[^<]+>","g"),"").replace(/&nbsp;/g,' ').replace(/(,|\u2022|&bull;).*/,'').trim() || null : null;
}

// Populate loads qs data back into the form for searching on
function populate(frm, data) {
    $.each(data, function(key, value) {
        var ctrl = $('[name='+key+']', frm);
        switch(ctrl.prop("type")) {
            case "radio": case "checkbox":
                ctrl.each(function() {
                    if($(this).attr('value') == value) $(this).attr("checked",value);
                });
                break;
            default:
                ctrl.val(value);
        }
    });
}

function rendercards(data,request,querystring) {
//    return searchtemplate[database].render(data,{"labels": labels[database], "datarequest": request, "qs": querystring});
/*    console.log(activelists.map(function(listid) {
	    var list=cache_thing("list","data").lists.Items[cache_thing("list","datareverse")[listid]];
	    if(cache_thing("list",listid)) {
		list.listdata = cache_thing("list",listid);
	    }
	    return list;
	})); */
  console.log(["rendercards",data,request,querystring]);
  var tmpl={
	    "labels": labels[database],
	    "datarequest": request,
	    "qs": querystring,
	    "activelists":activelists.map(activelistmeta),
	    "database": database
  };
  var override = getactivetemplateoverride('search');
  for ( v in override.var?override.var:{}) {
    tmpl[v] = override.var[v];
  }
  return getactivetemplate('search').render(markprinteddiffs(bubbleup(data,request)),tmpl);
}


// ******************** PAGING HELPERS ********************
// how many of a search's results can be paged through (the API stops at searchwindow)
function searchpageable(qs) {
    return Math.min(searchcache[database]['querytotal'][qs], searchwindow);
}

// sets up "MORE" and numresultsearchs...   both cached and non-cached searches use it
// rowslater: the rows are still being drawn (searchdrawpieces), which adds the "more" link after the last of them
function dosearchpostcallback(qs, rowslater=false) {
    searchtextversion(qs);
    searchaddall(qs);
    searchdeckcounts(qs);
    if(!$('.error').length) {
	if(!rowslater) {
	    searchmorelink(qs);
	}
	//	if(!$('.numresults').length) {
	$(".numresults").html(searcherror['numresults'].replace('XXX',searchcache[database]['querytotal'][qs]));
	//	}
    }
}
// the "more" link (or the note that the API stops there) after the last row; before: html that goes in with it
function searchmorelink(qs, before='') {
    if(searchpageloading == qs) {
	// the next page is on its way (asked for before a redraw in pieces): its answer adds the rows and the link
	$("#resultsearch").append(before+searcherror['moreloading']);
    } else if(searchcache[database]['querydata'][qs].length < searchpageable(qs)) {
	$("#resultsearch").append(before+'<a href="" onclick="scrollforceload(); return false;">'+searcherror['more']+'</a>');
    } else if(searchcache[database]['querytotal'][qs] > searchwindow) {
	$("#resultsearch").append(before+searcherror['window']);
    } else if(before) {
	$("#resultsearch").append(before);
    }
}
// A search's results drawn a few cards a task (INP, 2026-11-30: rendering the Detail template for 50 cards was one
// 90-145 ms task on a phone at 10x CPU, and a tap made during it waited for all of it). The first cards' html is rendered
// and put in the page, everything they need done, until they fill the screen and half again, so the first paint is as
// it always was; the rest are rendered and added 8 per task (SEARCHPIECE) after each paint that follows. No row is hidden or
// moved: what comes later lands below the screen. The templates render each card on its own (nothing in a search
// template looks at the card before or after it: the #index in them counts printings or active lists), so the pieces
// add up to exactly one render of all the cards (checked for every live game's search, visual, visual-premium and list
// templates, 2026-11-30); a template that compares a card with its neighbours can't be drawn this way.
// ids: the cards to draw, in order; first(): what goes with the first rows (the count, text version, defaultcard, ...);
// wait: start after the next paint too.
// Only for paths where nothing waits for the rows (a fresh answer, a view button's redraw: see dosearch). Gives way to
// any later dosearch and to a game switch; the "more" link goes in after the last row.
var SEARCHPIECE = 8;
var searchpieces = null;
var searchpageloading = null;   // the search (qs) whose next page is being fetched
// the next piece goes in 20 ms after the paint: a tap's touchend and then its click reach the page one after the other
// (the browser waits for the touchend's listeners before it makes the click), and with the pieces straight after each
// paint the click waited behind several of them: a card tapped 150-400 ms after the Detailed button, delay ~220 ms at
// 10x CPU with no gap, ~110 with 20 ms, ~100 with 50 (requestIdleCallback: no better than none). A test can swap it
var searchpiecelater = function(fn) { afterpaint(function() { setTimeout(fn, 20); }); };
function searchdrawpieces(qs, datarequest, ids, first, wait=false) {
    var game = database, drawing = searchdrawcount, area = $('#resultsearch')[0], at = 0, firstdone = false, carry = '';
    var stale = function() { return searchdrawcount != drawing || database != game; };   // a later search or redraw draws instead
    searchpieces = {qs: qs, ids: ids, stale: stale};   // until the last piece: a next page's answer adds to ids (dosearch)
    var piece = function(n) {
	var html = carry + rendercards(ids.slice(at, at + n).map(cache_card_fetch), datarequest, qs);
	// the white space a piece ends with goes in with the next one (or the "more" link): Chrome counted the last white
	// space of a Visual grid as a layout shift each time something was added after it (0.013-0.019 a piece, desktop)
	carry = html.match(/\s*$/)[0];
	html = html.slice(0, html.length - carry.length);
	var start = at ? area.children.length : 0;
	if(at) { $(area).append(html); } else { $(area).html(html); }
	at += n;
	var rows = '#resultsearch > :nth-child(n+'+(start+1)+')';   // this piece's rows
	updates[database](rows); resultimagesreserve(rows);
	if(firstdone) { searchdeckcounts(qs, rows); }   // first() does the first rows'
    };
    var rest = function() {
	if(at < ids.length) {
	    searchpiecelater(function next() {
		if(stale()) { return; }
		// the results view left the screen (a result was tapped): the rest waits for idle time, so the card view's own
		// drawing isn't held up behind the pieces (its view buttons moved 0.7 s after the tap at 10x: a layout shift)
		if(!area.getClientRects().length) {
		    if(window.requestIdleCallback) { requestIdleCallback(function() { if(!stale()) { piece(SEARCHPIECE); rest(); } }); }
		    else { setTimeout(next, 300); }
		    return;
		}
		piece(SEARCHPIECE);
		rest();
	    });
	} else {
	    searchpieces = null;
	    if(!$('.error').length) { searchmorelink(qs, carry); } else { $(area).append(carry); }
	}
    };
    // enough for the screen and half again: 4 cards, then as many more as their height says are missing, measured again
    // (a phone's Detail view needs 4, its picture grid 12, Simple List and a wide window's picture grid 30-40); a hidden
    // view, no more
    var start = function() {
	if(stale()) { return; }
	var top = area.getBoundingClientRect().top, want = window.innerHeight * 1.5, n = 4, bottom;
	while(true) {
	    piece(n);
	    if(at >= ids.length || !area.getClientRects().length || (bottom = area.getBoundingClientRect().bottom) >= want) { break; }
	    n = Math.max(4, Math.ceil((want - bottom) / Math.max(1, (bottom - top) / at)));
	}
	first();
	firstdone = true;
	rest();
    };
    // wait: the first rows too after the paint (a view button's redraw: the button's menubar and url work fill this task)
    if(wait) { afterpaint(start); } else { start(); }
}

// a new search puts its first result in the card view, as if it had been clicked (without leaving the search view)
// a new search's first card, drawn behind the scenes for the Card tab: after the paint (it's not on screen), and not over a
// card drawn in the meantime
function defaultcard(qs) {
    var drawn = carddrawcount;
    afterpaint(function() {
	var ids = searchcache[database]['querydata'][qs];
	if(ids && ids.length && carddrawcount == drawn && $('#lastsearchquery').val() == qs) {
	    docardid(ids[0],null,qs,false,false);
	}
    });
}
// Touch screens: menubar (and list download) dropdowns open on hover only with a mouse, so a tap toggles them instead.
// Tapping a menu header opens its dropdown (closing other open menus outside it); tapping an item or anywhere else closes them.
var lastpointertype = 'mouse';
$(document).on('pointerdown', function(e) {
    lastpointertype = e.originalEvent.pointerType || 'mouse';
});
$(document).on('click', function(e) {
    if(lastpointertype == 'mouse') {
	return;
    }
    menutap(e.target);
    // a tap leaves :focus behind. After the paint: blur() makes the browser lay the page out first, and a view button's tap
    // has just shown a whole view (INP: ~115 of "back to results"' 235 ms on a phone at 10x CPU, 2026-11-30)
    var tapped = $(e.target).closest('[data-balloon-pos]');
    if(tapped.length) { afterpaint(function() { tapped.trigger('blur'); }); }
});
// touch: tooltips are hidden (CSS, hover: none) except after a long-press on the button, for 1.5 s
var balloonpress = null;
$(document).on('pointerdown', '[data-balloon-pos]', function(e) {
    if(e.originalEvent.pointerType == 'mouse' || !gestureon('tooltip')) {
	return;
    }
    var balloon = $(this);
    clearTimeout(balloonpress);
    balloonpress = setTimeout(function() {
	balloon.attr('data-balloon-visible', ''); // balloon.css shows it without :hover
	clearTimeout(balloon.data('balloontimer'));
	balloon.data('balloontimer', setTimeout(function() { balloon.removeAttr('data-balloon-visible'); }, 1500));
    }, 500);
});
$(document).on('pointerup pointercancel pointerleave', '[data-balloon-pos]', function() {
    clearTimeout(balloonpress);
});
$(document).on('contextmenu', '[data-balloon-pos]', function(e) {
    if(lastpointertype != 'mouse' && gestureon('tooltip')) {
	e.preventDefault(); // Android's long-press menu would cover the label
    }
});
// Card peek: a card image drawn smaller than Detailed (search and list rows, the deck view's stacks, public decks,
// a Detailed image shrunk to fit a phone), a card title in the Simple List (search or list) or a card title on Trades
// and in Messages (a.cardpeeklink, its card fetched on first hover) shows its Detailed
// image on hover (mouse), or on a long-press (touch) until the next tap. The Detailed file comes from the card's
// printing (file names don't always say _select/_details).
var cardpeek = {"urls": {}, "timer": null, "press": null, "touch": false, "over": null};
var cardpeektitles = 'a.deckswipe, a.cardpeeklink';
// a title link whose card isn't cached yet (Trades, Messages): fetch it, then done() if it's still wanted
function cardpeekfetch(a, done) {
    var id = Number($(a).data('card'));
    if(a.tagName != 'A' || !$(a).is('a.cardpeeklink') || !id || cache_card_is(id)) {
	return false;
    }
    if(!$(a).data('peekfetching')) {
	$(a).data('peekfetching', true);
	listprefetch([id], [function() { $(a).removeData('peekfetching'); done(); }]);
    }
    return true;
}
// the Detailed image URL for img (or a Simple List title), or null if it isn't a card image or already shows about that much
function cardpeekurl(img) {
    if(img.tagName == 'A') {
	return cardpeektitleurl(img);
    }
    var base = dbinfo[database] && dbinfo[database].imageuri;
    var src = img.src || '';   // resolved: some templates' src attributes start with blank lines
    if(!base || src.indexOf(base) !== 0 || $(img).closest('#cardpeek, #modal, #versionmenu').length) {
	return null;
    }
    var rest = src.slice(base.length).split('?')[0], cut = rest.lastIndexOf('/');
    var hash = decodeURIComponent(rest.slice(0,cut)), file = decodeURIComponent(rest.slice(cut+1));
    if(!(src in cardpeek.urls)) {
	cardpeek.urls[src] = cardpeekfind($(img).closest('[data-card],[data-cardid]'), hash, file);
    }
    var found = cardpeek.urls[src];
    if(!found) {
	return null;
    }
    // a Detailed or full-size file only when it's drawn well under Detailed's 600px long side
    if(found.file != 'select' && Math.max(img.clientWidth, img.clientHeight) >= 480) {
	return null;
    }
    return base + hash + '/' + found.details;
}
// a Simple List title (a.deckswipe with no image) or a.cardpeeklink: the printing it names (data-printing), else the card's own choice
function cardpeektitleurl(a) {
    var data = searchcache[database] ? searchcache[database]['data'] : {};
    var card = data[String($(a).data('card'))];
    if(!card || !card.printingreverse || $(a).find('img').length) {
	return null;
    }
    var pr = templatefetch(card, Number($(a).data('printing')) || false);
    var front = printingimages(pr)[0];
    return (front && front.details) ? dbinfo[database].imageuri + pr.imagehash + '/' + front.details : null;
}
// {file: which size img shows, details: the Detailed file}: from the card the image sits in, else any cached card
function cardpeekfind(holder, hash, file) {
    var data = searchcache[database] ? searchcache[database]['data'] : {};
    var id = holder.length ? String(holder.data('card') || holder.data('cardid')) : '';
    var cards = (id && data[id]) ? [data[id]] : Object.values(data);
    for(var c = 0; c < cards.length; c++) {
	var prints = (cards[c] && cards[c].printing) || [];
	for(var p = 0; p < prints.length; p++) {
	    if(prints[p].imagehash !== hash) {
		continue;
	    }
	    var e = printingimages(prints[p]).find(function(e) { return ['select','details','master'].some(function(k) { return e[k] === file; }); });
	    if(e && e.details) {
		return {"file": ['select','details','master'].find(function(k) { return e[k] === file; }), "details": e.details};
	    }
	}
    }
    // not in the cache: the usual naming
    return /_select\.[a-z]+$/i.test(file) ? {"file": 'select', "details": file.replace(/_select(\.[a-z]+)$/i, '_details$1')} : null;
}
// beside the image (mouse) or in the middle of the screen over a backdrop (touch)
function cardpeekshow(img, url, touch) {
    var peek = $('#cardpeek');
    if(!peek.length) {
	peek = $('<div id="cardpeek"><img alt=""></div>').appendTo('body');
	// a tap that closes the peek closes only the peek: it doesn't reach an open menu or pulldown (Tom Select closes on a
	// mousedown outside it, the menubar on a click), which needs its own tap to close
	peek.on('pointerdown mousedown', function(e) {
	    e.stopPropagation();
	    if(e.type == 'mousedown') {
		e.preventDefault();   // no focus change, which would close a pulldown
	    }
	}).on('touchend', function(e) {
	    // the finger's release closes it, with no mousedown or click after (WebKit drops the click if pointerdown is prevented)
	    e.preventDefault();
	    e.stopPropagation();
	    cardpeekhide();
	}).on('click', function(e) {
	    e.stopPropagation();
	    cardpeekhide();
	});
    }
    var big = peek.find('img'), place = function() {
	if(touch) {
	    peek.css({left: '', top: ''});
	    return;
	}
	var r = img.getBoundingClientRect(), w = peek.outerWidth(), h = peek.outerHeight(), gap = 8;
	var left = (r.right + gap + w <= window.innerWidth) ? r.right + gap : Math.max(gap, r.left - gap - w);
	var top = Math.min(Math.max(gap, r.top + r.height/2 - h/2), Math.max(gap, window.innerHeight - h - gap));
	peek.css({left: left, top: top});
    };
    cardpeek.touch = touch;
    peek.toggleClass('cardpeektouch', touch).removeClass('cardpeekon');
    big.off('load error').on('load', function() { place(); peek.addClass('cardpeekon'); }).on('error', cardpeekhide);
    big.attr('src', url);
    if(big[0].complete && big[0].naturalWidth) {
	place();
	peek.addClass('cardpeekon');
    }
}
function cardpeekhide() {
    clearTimeout(cardpeek.timer);
    cardpeek.touch = false;
    $('#cardpeek').removeClass('cardpeekon cardpeektouch').find('img').off('load error');
}
$(document).on('mouseenter', 'img, '+cardpeektitles, function() {
    if(lastpointertype != 'mouse' || !gestureon('cardpeekmouse')) {
	return;
    }
    // an image's link gets this after the image, so a link with nothing to show mustn't cancel the image's peek
    var img = this;
    cardpeek.over = img;
    if(cardpeekfetch(img, function() {
	var url = cardpeek.over === img ? cardpeekurl(img) : null;
	if(url) {
	    cardpeekshow(img, url, false);
	}
    })) {
	return;
    }
    var url = cardpeekurl(img);
    if(url) {
	clearTimeout(cardpeek.timer);
	cardpeek.timer = setTimeout(function() { cardpeekshow(img, url, false); }, 250);
    }
});
$(document).on('mouseleave', 'img, '+cardpeektitles, function() {
    if(cardpeek.over === this) {
	cardpeek.over = null;
    }
    if(!cardpeek.touch) {
	cardpeekhide();
    }
});
// a click-drag swipe or scrolling moves the card away from under the peek
document.addEventListener('mousedown', function() { if(!cardpeek.touch) { cardpeekhide(); } }, true);
window.addEventListener('scroll', function() { if(!cardpeek.touch) { cardpeekhide(); } }, true);
document.addEventListener('pointerdown', function(e) {
    if(e.pointerType == 'mouse') {
	return;
    }
    var img = e.target.tagName == 'IMG' ? e.target : $(e.target).closest(cardpeektitles)[0];
    var version = versionmenutarget(e.target, false);   // your own list: the menu, which shows the card too
    // a Trades or Messages title whose card isn't cached: fetched now, its image looked up when the press ends
    var fetching = !version && img && gestureon('cardpeektouch') && cardpeekfetch(img, function() {});
    var url = (!version && !fetching && img && gestureon('cardpeektouch')) ? cardpeekurl(img) : null;
    if(!version && !url && !fetching) {
	return;
    }
    if(img) {
	img.style.webkitTouchCallout = 'none';   // iOS's image menu; often too late by now, so oracle.css has it off beforehand
    }
    cardpeek.press = {"x": e.clientX, "y": e.clientY, "timer": setTimeout(function() {
	cardpeek.press.shown = true;
	if(version) {
	    versionmenuopen(version);
	} else if(fetching && !(url = cardpeekurl(img))) {
	    cardpeek.press.shown = false;   // still fetching: a normal tap
	} else {
	    cardpeekshow(img, url, true);
	}
    }, 500)};
});
document.addEventListener('pointermove', function(e) {
    // moving the finger is a scroll or a swipe, not a press
    if(cardpeek.press && !cardpeek.press.shown && Math.hypot(e.clientX-cardpeek.press.x, e.clientY-cardpeek.press.y) > 10) {
	clearTimeout(cardpeek.press.timer);
	cardpeek.press = null;
    }
});
document.addEventListener('pointercancel', function() {
    if(cardpeek.press) {
	clearTimeout(cardpeek.press.timer);
	cardpeek.press = null;
    }
});
// the release after a peek isn't a tap on the card (no swipe, no click through to the card view)
document.addEventListener('touchend', function(e) {
    if(cardpeek.press) {
	clearTimeout(cardpeek.press.timer);
	if(cardpeek.press.shown && e.cancelable) {
	    e.preventDefault();
	    deckswipe = null;
	}
	cardpeek.press = null;
    }
}, {passive: false, capture: true});
document.addEventListener('contextmenu', function(e) {
    // Android's long-press image menu would cover the peek. A second press, on the peek's own picture, gets it (save, copy)
    if(cardpeek.press || (cardpeek.touch && !$(e.target).is('#cardpeek img'))) {
	e.preventDefault();
    }
}, true);
// Version menu (the list view, on a list you can edit): a right-click (mouse) or long-press (touch, sharing card
// peek's press above) on a card's image, title or version lists Default and the card's versions; picking one changes
// the list entry (listversionchange). The menu shows the card's image, and on touch a tap on it is the full-size peek,
// so a long-press loses nothing to card peek here. The browser's own menu stays for other people's lists, with Shift held, over selected text, and with the
// Gestures switch off. The list templates live in the game config, so the row is read from what they already draw.
var versionmenutargets = 'a.deckswipe, .listitem .listhead a, .listitem .headsetrar, .listitem a.printinglink';
// {listid, cardid, prid, foil} for the row el is in, or null. foil is null where the row doesn't say (Deck view).
function versionmenutarget(el, mouse) {
    if(!$(el).closest('#resultlist').length || !gestureon(mouse ? 'versionmenumouse' : 'versionmenutouch')) {
	return null;
    }
    // the Simple List's [set • rarity] is plain text in the row itself
    if(!$(el).closest(versionmenutargets).length && !$(el).is('.listbodyplain')) {
	return null;
    }
    var row = $(el).closest('.listitem, .listitemplain, .visualcard, tr.listtablecard');
    var a = $(el).closest('a.deckswipe');
    a = a.length ? a : row.find('a.deckswipe').first();
    var listid = String(a.attr('data-list') || '');
    if(!listid || !listeditable(listid)) {
	return null;
    }
    var qty = row.find('.listqty[data-foil][data-list="'+listid+'"]'), count = row.find('span.editquantity[id^="clist_quantity"]');
    return {"listid": listid, "cardid": a.attr('data-card'), "prid": Number(a.attr('data-printing')) || 0,
	    "foil": qty.length ? (qty.attr('data-foil') || '') : count.length ? (count.attr('id').split(':')[5] || '') : null};
}
function versionmenulabel(p) {
    var rarity = gamefieldhidden('rarity') ? [] : [].concat(p.rarity || []);
    return selectplaintext([].concat(p.setclean || p.set || [''])[0]) + (rarity.length ? ' / ' + selectplaintext(rarity[0]) : '');
}
// whether this printing of the card fits the list's legality: stored or derived, never notmrp (printingfits). A derived
// format the card as a whole isn't in (cardderived: its exceptions, `none` clauses) fits none of its printings.
function versionmenufits(card, p, legality) {
    if(!legality) {
	return false;
    }
    var name = selectplaintext(legality), derived = cache_select('legality.derived');
    var isderived = Array.isArray(derived) && derived.some(function(d) { return selectplaintext(d.name) == name; });
    if(isderived && cardderived(card, 'legality').map(selectplaintext).indexOf(name) < 0) {
	return false;
    }
    return printingfits(card, card.printing.indexOf(p), 'legality', legality);
}
// x, y: where the mouse is. Without them (touch) it sits in the middle of the screen, as a touch peek does.
function versionmenuopen(target, x, y) {
    var card = cache_card_fetch(target.cardid);
    if(!card || !Array.isArray(card.printing) || !card.printing.length) {
	return;
    }
    versionmenuclose();
    cardpeekhide();
    var touch = x === undefined;
    var primary = card.printing.find(function(p) { return p.printingid == card.printingprimary; });
    var meta = (cache_thing("list",target.listid) || {list: {Items: [{}]}}).list.Items[0];
    var legality = [].concat(meta.legality || [])[0] || '';
    var fits = function(p) { return !!p && versionmenufits(card, p, legality); };
    var box = $('<div class="versionmenubox" role="menu" aria-label="Choose a version">');
    var items = $('<div class="versionmenuitems">');
    var item = function(prid, shown, html, legal) {
	$('<button type="button" class="versionmenuitem" role="menuitemradio">').attr('aria-checked', String(prid == target.prid))
	    .toggleClass('versionmenulegal', legal).data({"prid": prid, "shown": shown}).html(html).appendTo(items);
    };
    var version = function(p, legal) {
	item(Number(p.printingid), p, '(' + p.printingid + ') ' + versionmenulabel(p) + ' ' + templatefoilmark(p.foil), legal);
    };
    item(0, primary, 'Default' + (primary ? ' <span class="versionmenunote">' + versionmenulabel(primary) + '</span>' : ''), fits(primary));
    // Default stays on top; then what fits the deck's legality, then the rest, each in set order
    var prints = templatesortprintings(card.printing), legal = prints.filter(fits);
    if(legal.length) {
	$('<div class="versionmenugroup">').text('Legal in ' + selectplaintext(legality)).appendTo(items);
	legal.forEach(function(p) { version(p, true); });
	if(legal.length < prints.length) {
	    $('<div class="versionmenugroup">').text('Other versions').appendTo(items);
	}
    }
    prints.filter(function(p) { return legal.indexOf(p) < 0; }).forEach(function(p) { version(p, false); });
    box.append($('<img class="versionmenuimg" alt="">'), $('<div class="versionmenulist">').append(
	$('<div class="versionmenutitle">').html([].concat(card.title).join() + ' <span class="helpq" data-help="lists#versions" aria-label="Help: changing a version">?</span>'), items));
    var menu = $('<div id="versionmenu">').toggleClass('versionmenutouch', touch).data('target', target).append(box).appendTo('body');
    versionmenubind(menu);
    var current = items.children('[aria-checked=true]');
    current = current.length ? current : items.children().first();   // a version since removed from the card
    versionmenupreview(current);
    if(!touch) {
	box.css({"left": Math.max(8, Math.min(x, window.innerWidth - box.outerWidth() - 8)),
		 "top": Math.max(8, Math.min(y, window.innerHeight - box.outerHeight() - 8))});
    }
    current[0].focus({preventScroll: true});   // the rows open at the top: Default and the legal versions first
}
function versionmenuclose() {
    $('#versionmenu').remove();
}
// the picture of the version under the mouse or focus
function versionmenupreview(item) {
    var p = item.data('shown'), front = printingimages(p)[0], base = dbinfo[database].imageuri;
    var file = front && (front.details || front.select || front.master);
    $('#versionmenu .versionmenuimg').attr('src', file ? base + p.imagehash + '/' + file : missingimage['details'] || missingimage[0]);
}
function versionmenupick(item) {
    var t = $('#versionmenu').data('target'), prid = item.data('prid'), p = item.data('shown');
    versionmenuclose();
    if(prid == t.prid) {
	return;
    }
    var card = cache_card_fetch(t.cardid);
    listversionchange(t.listid, t.cardid, t.prid, t.foil, prid);
    deckswipetoast([].concat(card.title).join() + ' \u2192 ' + (prid ? versionmenulabel(p) : 'Default'));
}
document.addEventListener('contextmenu', function(e) {
    var sel = window.getSelection();
    if(lastpointertype != 'mouse' || e.shiftKey || (sel && !sel.isCollapsed && sel.containsNode(e.target, true))) {
	return;
    }
    var target = versionmenutarget(e.target, true);
    if(target) {
	e.preventDefault();
	versionmenuopen(target, e.clientX, e.clientY);
    }
});
// bound on the menu, not the document: iOS sends no click up to the document from a plain div (the backdrop)
function versionmenubind(menu) {
    menu.on('click', function(e) {
	var item = $(e.target).closest('.versionmenuitem');
	if(item.length) {
	    versionmenupick(item);
	} else if($(e.target).is('.versionmenuimg') && menu.is('.versionmenutouch')) {
	    // long-press took card peek's place on your own lists: a tap on the picture is the full-size peek
	    var src = e.target.src;
	    versionmenuclose();
	    cardpeekshow(e.target, src, true);
	} else if(!$(e.target).closest('.versionmenubox').length || $(e.target).closest('.helpq').length) {
	    versionmenuclose();
	}
    }).on('contextmenu', function(e) {
	e.preventDefault();
	if(!$(e.target).closest('.versionmenubox').length) {
	    versionmenuclose();
	}
    }).on('wheel', function(e) {
	if(!$(e.target).closest('.versionmenuitems').length) {
	    versionmenuclose();
	}
    }).on('mouseenter focus', '.versionmenuitem', function() {
	versionmenupreview($(this));
    });
}
// capture: the page's own arrow keys mustn't see these. Esc works wherever the focus is (a click on the title drops it).
document.addEventListener('keydown', function(e) {
    if(!$('#versionmenu').length) {
	return;
    }
    var items = $('#versionmenu .versionmenuitem'), at = items.index(document.activeElement);
    var to = {"ArrowDown": at + 1, "ArrowUp": at < 0 ? -1 : at - 1, "Home": 0, "End": items.length - 1}[e.key];
    if(e.key == 'Escape') {
	versionmenuclose();
    } else if(to !== undefined) {
	items.eq((to + items.length) % items.length).focus();
    } else if(e.key != 'Tab' && e.key != 'Enter' && e.key != ' ') {
	return;
    }
    if(e.key != 'Enter' && e.key != ' ') {
	e.preventDefault();
    }
    e.stopPropagation();
}, true);

// Card images and Simple List titles (a.deckswipe) in search results and the deck/list view (all formats):
// swipe (touch) or click-drag (mouse) to change the card's count. What each direction does is a setting per view
// (swipedefaults: search right +1, left -1, up-right +3; deck/list right +1, left -1, up-right +2; both
// up-left all copies; down-right and down-left off, so they scroll until turned on). Going to 0 asks before removing the card. In the list view it changes the list shown; in
// search, the first active list. With none active (logged in), a swipe that adds asks which list to activate
// (deckswipepicklist); other swipes do nothing. On touch, a mostly vertical drag still scrolls.
// The card page's own picture click-drags too (mouse only), like search, once a list is active; on touch its swipe is prev/next.
var deckswipe = null;
var deckswipedone = 0;
function deckswipelink(target, mouse) {
    var a = $(target).closest('a.deckswipe');
    if(!a.length && mouse && activelists.length && $(target).closest('#resultcard .printingimages img:not(.cardbackimg)').length) {
	return $('<a>').data({card: Number($('#lastcardid').val()), printing: Number(lastcardprid()) || 0});
    }
    return a;
}
function deckswipestart(target, x, y, mouse=false) {
    var a = deckswipelink(target, mouse);
    var listid = a.length ? (a.data('list') || activelists[0]) : null;
    deckswipe = null;
    if(a.data('list') && !listeditable(String(a.data('list')))) {
	return false;   // someone else's shared deck: read only
    }
    if(listid || (a.length && searchloggedin() && cache_thing("list","data"))) {
	var g = gesturesettings();
	var acts = g[a.data('list') ? 'list' : 'search'];
	var any = Object.keys(acts).some(function(d) { return acts[d][0] != 'off'; });
	if(any && g['off'].indexOf(mouse ? 'deckswipemouse' : 'deckswipetouch') < 0) {
	    deckswipe = {a: a, listid: listid ? String(listid) : null, acts: acts, x: x, y: y, lock: null};
	}
    }
    return !!deckswipe;
}
// returns true while the drag is a swipe (the caller then blocks scrolling)
function deckswipemove(x, y) {
    if(!deckswipe) {
	return false;
    }
    var dx = x - deckswipe.x, dy = y - deckswipe.y;
    if(deckswipe.lock === null && Math.hypot(dx,dy) > 12) {
	// sideways or diagonally up is a swipe; up, down or diagonally down scrolls, unless that diagonal has an action
	var downon = deckswipe.acts[dx > 0 ? 'downright' : 'downleft'][0] != 'off';
	deckswipe.lock = Math.abs(dx) >= 0.5*Math.abs(dy) && (downon || !(dy > 0 && Math.abs(dx) < 2*dy));
    }
    if(deckswipe.lock === false) {
	deckswipe = null;
    }
    return !!(deckswipe && deckswipe.lock);
}
function deckswipeend(x, y) {
    var s = deckswipe;
    deckswipe = null;
    if(!(s && s.lock)) {
	return;
    }
    var dx = x - s.x, dy = y - s.y;
    if(Math.hypot(dx,dy) < 50) {
	return;
    }
    deckswipedone = Date.now();  // a swipe, even one that changes nothing, mustn't open the card
    var angle = Math.atan2(-dy,dx) * 180 / Math.PI;   // 0 = right, 90 = up, 180 = left, -90 = down
    var dir = (Math.abs(angle) <= 30) ? 'right' : (angle > 30 && angle <= 65) ? 'upright' : (angle < -30 && angle >= -65) ? 'downright' :
	(Math.abs(angle) >= 150) ? 'left' : (angle >= 115 && angle < 150) ? 'upleft' : (angle <= -115 && angle > -150) ? 'downleft' : null;
    // the first swipe that would do something asks first (gestureprompt)
    if(dir && s.acts[dir][0] != 'off' && !s.listid) {
	if(s.acts[dir][0] == 'add' || s.acts[dir][0] == 'set') {
	    gestureprompt('deckswipe', function() {
		deckswipepicklist(s.a.data('card'), s.a.data('printing') || 0, s.acts[dir]);
	    });
	}
    } else if(dir && s.acts[dir][0] != 'off') {
	gestureprompt('deckswipe', function() {
	    deckswipeapply(s.listid, s.a.data('card'), s.a.data('printing') || 0, s.acts[dir], !s.a.data('list') && activelists.length > 1);
	});
    }
}
document.addEventListener('touchstart', function(e) {
    if(e.touches.length == 1) {
	deckswipestart(e.target, e.touches[0].clientX, e.touches[0].clientY);
    } else {
	deckswipe = null;
    }
}, {passive: true});
document.addEventListener('touchmove', function(e) {
    if(deckswipemove(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) {
	e.preventDefault();
    }
}, {passive: false});
document.addEventListener('touchcancel', function() { deckswipe = null; });
document.addEventListener('touchend', function(e) {
    deckswipeend(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
});
// mouse: the left button only. Blocking mousedown stops the browser's own image/link drag and text selection.
var deckmousedown = null;
document.addEventListener('mousedown', function(e) {
    deckmousedown = null;
    if(e.button == 0 && !e.metaKey && !e.ctrlKey && deckswipestart(e.target, e.clientX, e.clientY, true)) {
	deckmousedown = {x: e.clientX, y: e.clientY};
	e.preventDefault();
    }
});
document.addEventListener('mousemove', function(e) {
    if(deckswipe && !(e.buttons & 1)) {   // released outside the window
	deckswipe = null;
    }
    deckswipemove(e.clientX, e.clientY);
});
document.addEventListener('mouseup', function(e) {
    if(e.button == 0) {
	if(deckmousedown && Math.hypot(e.clientX - deckmousedown.x, e.clientY - deckmousedown.y) > 12) {
	    deckswipedone = Date.now();  // any drag, swipe or not, isn't a click on the card
	}
	deckmousedown = null;
	deckswipeend(e.clientX, e.clientY);
    }
});
document.addEventListener('dragstart', function(e) {
    if($(e.target).closest('a.deckswipe').length && gestureon('deckswipemouse')) {
	e.preventDefault();
    }
});
// the click that ends a swipe mustn't open the card
document.addEventListener('click', function(e) {
    if(Date.now() - deckswipedone < 500 && $(e.target).closest('a.deckswipe').length) {
	e.preventDefault();
	e.stopPropagation();
    }
}, true);
// The card page's count under its name: a - n + row per active list you can edit, for the printing showing (or the card
// as a whole, printing 0, when none was picked: what dragging the picture changes). Logged in with no list active, one
// Add to a list button, which picks a list as a swipe does. Drawn here, not in the card-top partial: the same steps and
// checks as a swipe (deckswipeapply: going to 0 asks), so a list's count is one thing. The card-bottom partial's rows
// below the card's text do every printing.
// the search results' and lists' card pictures the same way: a thumbnail (_select) a 150x210 box, a large one (_details)
// a portrait card scaled to its column. Without it, the Deck view's stacks grew frame by frame as each picture's size
// arrived, ~0.5s after the tap (layout shift 0.4 on a phone), and so did Visual Large
function resultimagesreserve(sel) {
  imagesreserve(sel+' img[src*="_select."]:not([width]), '+sel+' img[src*="_details."]:not([width])');
}
// a picture not loaded yet holds a portrait card's box (oracle.css img.imgloading) until it arrives or fails, so the card
// page's text doesn't drop ~500px when it does (layout shift: a shared card link on a phone was CLS 0.54)
function imagesreserve(sel) {
  $(sel).each(function() {
    if(this.complete || $(this).hasClass('imgloading')) { return; }
    var img = $(this).addClass('imgloading');
    img.one('load error', function() { img.removeClass('imgloading'); });
  });
}
function cardlistbar() {
    var cardid = Number($('#lastcardid').val()), head = $('#resultcard .listheadxl').first();
    $('#cardlistbar').remove();
    if(!cardid || !head.length) {
	return;
    }
    var prid = Number(lastcardprid()) || 0;
    var esc = function(t) { return $('<div>').text(t).html(); };
    var lists = activelists.filter(function(listid) { return listeditable(listid) && listquantity(listid, cardid, prid) !== ''; });
    var rows = lists.map(function(listid) {
	var name = esc(activelistmeta(listid).name);
	var f = listaddfoilfor(listid, cardid, prid);
	return '<span class="cardlistrow" data-list="'+esc(listid)+'"><span class="cardlistname" title="'+name.replace(/"/g,'&quot;')+'">'+name+'</span>'+
	    (f ? ' '+templatefoilmark(f) : '')+
	    '<button type="button" class="cardliststep" data-step="-1" aria-label="One fewer in '+name.replace(/"/g,'&quot;')+'">\u2212</button>'+
	    '<span class="listqty" data-list="'+esc(listid)+'" data-card="'+cardid+'" data-printing="'+prid+'"></span>'+
	    '<button type="button" class="cardliststep" data-step="1" aria-label="One more in '+name.replace(/"/g,'&quot;')+'">+</button>'+
	    '<span class="cardlistall"></span></span>';
    }).join('');
    if(!rows && activelists.length == 0 && searchloggedin() && cache_thing("list","data")) {
	rows = '<button type="button" class="cardliststep cardlistpick">+ Add to a list</button>';
    }
    if(rows) {
	head.after($('<div id="cardlistbar">').html(rows+' <span class="helpq" data-help="cards#lists" aria-label="Help: adding this card to a list">?</span>'));
	cardlistcounts();
    }
}
// the numbers in the bar, kept in place so a button keeps its focus. "in all" counts the card's other printings and foils
function cardlistcounts() {
    var cardid = Number($('#lastcardid').val()), prid = Number(lastcardprid()) || 0;
    $('#cardlistbar .cardlistrow').each(function() {
	var listid = String($(this).data('list')), have = Number(listquantity(listid, cardid, prid)) || 0;
	var list = cache_thing("list",listid);
	var all = list ? list.list.Items[0].list.reduce(function(n,c) { return n + (c.cardid == cardid ? parseInt(c.quantity) : 0); }, 0) : have;
	$(this).find('span.listqty').text(have);
	$(this).find('.cardliststep[data-step=-1]').prop('disabled', have == 0);
	$(this).find('.cardlistall').text(all != have ? all+' in all' : '');
    });
}
$(document).on('click', '#cardlistbar .cardliststep', function(e) {
    var cardid = Number($('#lastcardid').val()), prid = Number(lastcardprid()) || 0;
    if($(this).hasClass('cardlistpick')) {
	deckswipepicklist(cardid, prid, ['add', 1]);
    } else {
	deckswipeapply(String($(this).closest('.cardlistrow').data('list')), cardid, prid, [$(this).data('step') > 0 ? 'add' : 'sub', 1]);
    }
    if(e.detail) {
	this.blur();   // after a click the arrow keys go on to the next card; from the keyboard, focus stays to press again
    }
});
// act: [action, count] from swipeactions. named: say which list changed (search with more than one active list)
function deckswipeapply(listid, cardid, prid, act, named=false) {
    var have = Number(listquantity(listid, cardid, prid)) || 0;
    var card = cache_card_fetch(cardid);
    var title = card ? [].concat(card.title).join() : 'card #' + cardid;
    var f = listaddfoilfor(listid, cardid, prid);
    if(f) {
	title += f == 'either' ? ' (foil or not)' : ' (foil)';
    }
    if(named) {
	title += ' \u2192 ' + activelistmeta(listid).name;
    }
    var n = {'add': act[1], 'sub': -act[1], 'set': act[1] - have, 'zero': -have}[act[0]] || 0;
    if(n == 0 || (have == 0 && n < 0)) {
	deckswipetoast(title + ' (' + have + ')');
	return;
    }
    if(have + n <= 0) {
	if(!confirm('Remove ' + $('<div>').html(title).text() + ' (' + have + ') from the list?')) {
	    return;
	}
	addlistitem(listid, cardid, prid, null);
	deckswipetoast('Removed ' + title);
    } else {
	addlistitem(listid, cardid, prid, n);
	deckswipetoast((n > 0 ? '+' : '\u2212') + Math.abs(n) + ' ' + title + ' (' + (have + n) + ')');
    }
}
// an adding swipe in search with no active list: pick a list, activate it, then add the card.
// The picker is a folder tree: folders first (by name, collapsed; a click opens or closes one), then lists (newest modified first).
var deckswipepending = null;
function deckswipepicklist(cardid, prid, act) {
    deckswipepending = {cardid: cardid, prid: prid, act: act};
    var card = cache_card_fetch(cardid);
    var title = card ? [].concat(card.title).join() : 'card #' + cardid;
    modal('Add ' + title + ' to which list?',
	'<p>No list is active. Pick one to activate and add the card to:</p><ul class="swipepicklist">' +
	'<li class="swipepicklistitem" onclick="newlist(null, deckswipepicked);"><svg class="feather"><use xlink:href="res/feather-sprite.svg#plus-circle"></svg> New list</li>' +
	deckswipepicktree(listpickroot()) + '</ul>');
}
// the user's lists as a folder tree for deckswipepicktree: {folders: {name: node}, lists: [newest modified first]}
function listpickroot() {
    var lists = cache_thing("list","data").lists.Items.slice().sort(function(a,b) { return dirsortkey(b,'modified') - dirsortkey(a,'modified'); });
    var root = {folders: {}, lists: []};
    lists.forEach(function(list) {
	var node = root;
	listfolder(list).split('/').filter(function(f) { return f; }).forEach(function(f) {
	    node = node.folders[f] = node.folders[f] || {folders: {}, lists: []};
	});
	node.lists.push(list);
    });
    return root;
}
// pick: the function a click on a list calls with its listid
function deckswipepicktree(node, pick='deckswipepicked') {
    var esc = function(t) { return $('<div>').text(t).html(); };
    return Object.keys(node.folders).sort(foldercmp).map(function(f) {
	var sub = node.folders[f];
	return '<li class="swipepickfolder"><div class="swipepicklistitem" onclick="$(this).parent().toggleClass(\'open\');">' +
	    '<svg class="feather swipepickchevron"><use xlink:href="res/feather-sprite.svg#chevron-right"></svg>' +
	    '<svg class="feather"><use xlink:href="res/feather-sprite.svg#folder"></svg> ' + esc(f) + '</div>' +
	    '<ul>' + deckswipepicktree(sub, pick) + '</ul></li>';
    }).join('') + node.lists.map(function(list) {
	return listpickitem(list, pick);
    }).join('');
}
function listpickitem(list, pick) {
    var esc = function(t) { return $('<div>').text(t).html(); };
    return '<li class="swipepicklistitem" onclick="' + pick + '(\'' + list.listid + '\');">' + esc(list.name || list.listid) +
	(list.type ? ' <span class="swipepickwhere">' + esc(list.type) + '</span>' : '') + '</li>';
}
function deckswipepicked(listid) {
    var p = deckswipepending;
    deckswipepending = null;
    nomodal();
    if(p) {
	activatelist(String(listid), function() { deckswipeapply(String(listid), p.cardid, p.prid, p.act); });
    }
}
// Search results' "Add all to list" (#201): beside the text version button (menubar; #phonetextversion on phones), when
// logged in. Up to dbinfo[database].addallmax cards (15% over the game's largest set, so a whole set fits); past it
// the button is dimmed and a click explains why not. Each card goes in with the version its result shows, the printing its + button adds.
function searchaddall(qs) {
    var total = (qs && searchcache[database]['querytotal'][qs]) || 0;
    var max = searchaddallmax();
    var html = '';
    if(total > 0 && searchloggedin() && cache_thing("list","data")) {
	if(total <= max) {
	    html = '<button type="button" class="button gray buttonsmaller" title="Add every card this search found to a list" onclick="searchaddallpick(); return false;">Add all ' + total.toLocaleString() + ' to list</button>';
	} else {
	    html = '<span class="button gray buttonsmaller textversionnone addalltoomany" title="Add all to list takes up to ' + max.toLocaleString() + ' cards (a whole set fits). Narrow the search to add these." onclick="textversionnotip(this);">Add all</span>';
	}
    }
    $('.searchaddall').html(html);
}
function searchaddallmax() {
    return (dbinfo[database] && dbinfo[database].addallmax) || 500;
}
// the search fields that pick a version of a card: with none of them in the search, the cards go in without a version.
// KEEP IN SYNC with the version-picking code: the "reverse" searchables in the game config, bubbleup and
// templatefetch. A new field that changes the version shown goes here too.
const searchaddallversioned = ['set', 'rarity', 'publisher', 'legality', 'artist', 'foil'];
function searchaddallversion(request) {
    return Object.keys(request).some(function(key) {
	var m = key.match(/^(?:field|require)_(?:printing_)?(.*)$/);
	return m && searchaddallversioned.includes(m[1]) && [].concat(request[key]).some(function(v) { return v !== ''; });
    });
}
// which list, and how many copies of each card: the active lists first, then every list by folder
function searchaddallpick() {
    var qs = $('#lastsearchquery').val();
    var total = searchcache[database]['querytotal'][qs];
    var rev = cache_thing("list","datareverse") || {};
    var items = cache_thing("list","data").lists.Items;
    var active = activelists.filter(function(listid) { return rev.hasOwnProperty(listid) || listadminedit(listid); }).map(activelistmeta);
    var request = searchcache[database]['queryrequest'][qs] || $.deparam(qs);
    modal('Add all ' + total.toLocaleString() + ' cards to which list?',
	'<p>' + (searchaddallversion(request) ? 'Each card goes in with the version the search shows.' : 'The cards go in without a version (search on set, rarity, legality, publisher, artist or foil to add a version).') + '</p>' +
	'<p><label>Copies of each card <input id="searchaddallcopies" type="number" min="1" step="1" value="1" style="width: 4em;" /></label></p>' +
	'<ul class="swipepicklist">' +
	(active.length ? active.map(function(list) { return listpickitem(list, 'searchaddallpicked'); }).join('') + '<li class="swipepicksep">All lists</li>' : '') +
	'<li class="swipepicklistitem" onclick="newlist(null, searchaddallpicked);"><svg class="feather"><use xlink:href="res/feather-sprite.svg#plus-circle"></svg> New list</li>' +
	deckswipepicktree(listpickroot(), 'searchaddallpicked') + '</ul>');
}
function searchaddallpicked(listid) {
    var copies = parseInt($('#searchaddallcopies').val(), 10);
    if(!(copies > 0)) {
	copies = 1;
    }
    var qs = $('#lastsearchquery').val();
    listid = String(listid);
    modal('Adding to list', '<p class="searchaddallstatus">' + searcherror['loading'] + ' Loading the cards...</p>');
    activatelist(listid, function() {
	searchaddallfetch(qs, function(ids) {
	    var request = $.extend(true, {}, searchcache[database]['queryrequest'][qs] || $.deparam(qs));
	    var versioned = searchaddallversion(request);
	    var items = bubbleup(ids.map(cache_card_fetch), request).map(function(card) {
		if(!versioned) {
		    return [card.cardid, 0];
		}
		var prid = card.printingid;
		// games whose search picks no printing: a set search adds that set's, like the result's set row
		// (printingidfromset, which throws on a printing with no set)
		if(!prid && request.field_printing_set && Array.isArray(card.printing)) {
		    var sets = [].concat(request.field_printing_set);
		    card.printing.forEach(function(p) {
			if([].concat(p.set || p.edition || []).some(function(s) { return sets.includes(s); })) {
			    prid = p.printingid;
			}
		    });
		}
		return [card.cardid, parseInt([].concat(prid || 0).join(), 10) || 0]; // some games store ["1"]
	    });
	    addlistitems(listid, items, copies);
	    nomodal();
	    deckswipetoast('Added ' + items.length.toLocaleString() + ' cards' + (copies > 1 ? ' \u00d7' + copies : '') + ' \u2192 ' + $('<div>').text(activelistmeta(listid).name).html());
	});
    });
}
// done(cardids): every card of the search qs, in its order. The pages the results already loaded come from the
// cache; the rest are fetched 200 at a time (cached, not shown)
function searchaddallfetch(qs, done) {
    var ids = (searchcache[database]['querydata'][qs] || []).slice();
    var total = Math.min(searchcache[database]['querytotal'][qs], searchaddallmax());
    var next = function() {
	if(ids.length >= total) {
	    done(ids);
	    return;
	}
	$('.searchaddallstatus').html(searcherror['loading'] + ' Loading the cards... ' + ids.length.toLocaleString() + ' of ' + total.toLocaleString());
	var datarequest = $.extend(true, {}, searchcache[database]['queryrequest'][qs]);
	datarequest['size'] = 200;
	datarequest['from'] = ids.length;
	$.ajax({
	    type: 'POST',
	    url: apiuri+"/search",
	    contentType: 'application/json',
	    dataType: 'json',
	    data: datarequest,
	    success: function(raw) {
		var cards = raw.hits.hits.map(x=>x._source).map(preparecard);
		if(!cards.length) {
		    total = ids.length; // the search shrank since: add what there is
		}
		cards.forEach(function(card) {
		    cache_card(card);
		    ids.push(card.cardid);
		});
		next();
	    },
	    error: function(error) {
		console.log(error);
		$('.searchaddallstatus').html('Loading the cards failed, so nothing was added. Try again.');
	    }
	});
    };
    next();
}
function deckswipetoast(html, ms=1200) {
    var t = $('#deckswipetoast');
    if(!t.length) {
	t = $('<div id="deckswipetoast"></div>').appendTo('body');
    }
    t.html(html).stop(true, true).show();
    clearTimeout(t.data('timer'));
    t.data('timer', setTimeout(function() { t.fadeOut(300); }, ms));
}
function menutap(target) {
    // the innermost nav li whose dropdown doesn't contain the tap is the header that was tapped
    var header = $();
    for(var li = $(target).closest('nav li'); li.length; li = li.parent().closest('nav li')) {
	var sub = li.children('ul');
	if(sub.length && !$.contains(sub[0], target)) {
	    header = li;
	    break;
	}
    }
    var keep = header.length ? header.parents('nav li').addBack() : $();
    $('nav li.menuopen').not(keep).removeClass('menuopen');
    if(header.length) {
	header.toggleClass('menuopen');
    }
}
// switch the main content area to one of the result* views (menubar view icons, about, admin)
function showview(view) {
    // updateviewbuttons decides from here on; bootresults stays through the load's placeholder About (the first showview)
    showviewcount++;
    if(!(showviewcount == 1 && view == 'resultabout')) { document.documentElement.classList.remove('bootabout','bootresults'); }
    if(view != 'resultsearch' && $('body').hasClass('mobilesearch')) {
	mobilesearchtoggle(false); // phone search panel would cover the other views
    }
    sidebarfit(view);
    peektouchapply();
    $('body').toggleClass('viewsearch', view == 'resultsearch'); // phones: shows the Edit search bar
    $('body').toggleClass('viewlist', view == 'resultlist'); // the list's text version button (menubar, phones above the list)
    if(resultviewid() == view) {
	seturl(viewstate(view.replace(/^result/,'')), true);
	pagetitle();
	return;
    }
    $(".ui-layout-center div[id^=result]").hide(); // Hide all content
    $(".viewicons button").removeClass("searchviewactive");
    $('.viewicons button[data-view=' + view + ']').addClass("searchviewactive");
    $('li.menuone > ul > li[data-view]').each(function() { $(this).toggleClass('menuactive', $(this).data('view') == view); });
    // shown at once, not faded: jQuery's fadeIn reads the view's style inside the tap, forcing its whole layout there (INP)
    $('#' + view).css('display', '');
    seturl(viewstate(view.replace(/^result/,'')));
    if(view == 'resultadmin') loadadmininfo();
    if(view == 'resultadmin') showadmintab(admintab);
    // the rest waits for the view to be painted, so a tap answers at once (INP): they all read what's on screen when they run
    afterpaint(function() {
	pagetitle();
	updateviewbuttons();
	if(view == 'resultrules' && $('#resultrules').is(':visible')) rulesshow();
	if(view == 'resulthelp' && $('#resulthelp').is(':visible')) helpshow();
	if(view == 'resulttrades' && $('#resulttrades').is(':visible')) tradeload(function() { tradesrender(); });
	if(view == 'resultmessages' && $('#resultmessages').is(':visible')) tradeload(function() { messagesrender(); });
	if(view == 'resultpublic' && lastpublicquery === null && !publicsearching) publicsearch(0, null, true);
    });
}
// Results drawn in pieces: all the rows go into the page as before, so everything that works on them afterwards still
// does, but only the first screenful is shown; the rest (.drawlater, display: none in oracle.css) is shown a dozen rows a
// frame. One frame drawing 50 results was ~450 ms on a phone at 10x CPU, and a tap during it waited that long (INP,
// 2026-11-30). Only from the top of the page: further down, the short page would pull the scroll position up
var DRAWLATERROWS = 12;
function drawlaterok() {
    return [document.scrollingElement, $('.ui-layout-center')[0], $('#maincontent')[0]].every(function(el) { return !el || el.scrollTop < 100; });
}
// rows: how many to show at a time (default DRAWLATERROWS); tall rows want fewer, or each frame is as long again
function drawlater(area, rows) {
    var n = rows || DRAWLATERROWS;
    var all = area.children;
    if(all.length <= n * 2) { return; }
    // not on screen (its view hidden, jQuery's inline display: none): nothing is drawn, and nothing to measure from.
    // Read from the inline style: asking the layout here would lay out every row before they're hidden
    for(var el = area; el; el = el.parentElement) { if(el.style && el.style.display == 'none') { return; } }
    for(var i = n; i < all.length; i++) { all[i].classList.add('drawlater'); }
    // enough rows to fill the screen and half again (a wide window's picture grid needs more than a dozen)
    // (short rows, Simple List, may all be needed: what follows the rows must start below the screen, or it would be seen moving)
    while(area.getBoundingClientRect().bottom < window.innerHeight * 1.5 && drawlatershow(area, n)) { }
    if(!area.drawlaterrunning) {
	area.drawlaterrunning = true;
	// 20 ms after each paint, as the search's pieces wait (searchpiecelater): a tap's touchend and click reach the page
	// one after the other, and with rows shown straight after every paint the click waited behind several frames of them
	searchpiecelater(function step() {
	    if(drawlatershow(area, n)) { searchpiecelater(step); } else { area.drawlaterrunning = false; }
	});
    }
}
// shows the next rows; false when none were left
function drawlatershow(area, rows) {
    var n = rows || DRAWLATERROWS;
    var rest = area.querySelectorAll(':scope > .drawlater');
    for(var i = 0; i < rest.length && i < n; i++) { rest[i].classList.remove('drawlater'); }
    return rest.length > 0;
}
// runs the steps in order. Once the task has run for budget ms (counted from started, when the caller's own work
// began), the next step waits for the frame to paint, so a tap made meanwhile is answered between two steps. live():
// false stops it (something else took the work over)
function insteps(steps, budget, started, live) {
    var i = 0;
    (function run(from) {
	while(i < steps.length) {
	    if(performance.now() - from > budget) { afterpaint(function() { run(performance.now()); }); return; }
	    if(live && !live()) { return; }
	    steps[i++]();
	}
    })(started);
}
// run fn after the browser has painted what the current task changed. A tap's handler shows its answer (the view, the
// button lit), then the heavy drawing runs here, so the tap's Interaction to Next Paint doesn't wait for it (Search Console:
// INP 341 ms on phones, 2026-11-05). requestAnimationFrame runs just before the paint; the timeout then lands after it.
function afterpaint(fn) {
    if(document.hidden) { setTimeout(fn, 0); return; }   // no frames in a background tab
    requestAnimationFrame(function() { setTimeout(fn, 0); });
}
function showcard() {
    showview('resultcard');
//    $("#resultsearch").hide();
//    $("#resultlist").hide();
//    $("#resultcard").show();
}
function showlist() {
    showview('resultlist');
//    $("#resultsearch").hide();
//    $("#resultlist").show();
//    $("#resultcard").hide();
}
function showsearch() {
    showview('resultsearch');
//    $("#resultsearch").show();
//    $("#resultlist").hide();
//    $("#resultcard").hide();
}
// the browser tab and search engine title for what's shown: the card or deck name and the game (Google reads it
// after running the page; index.html has the start page's). drawcard keeps the card's name here.
var pagetitlecard = {cardid: null, title: ''};
// at most 70 characters (Bing flags longer titles): the full game name with the site name, then the short one
// (L5R), then without the site name, then the card or deck name cut at a word. ootv-tools seo/build.py fittitle does the same.
function pagetitlefit(fmt, name) {
  var info = dbinfo[database] || {}, max = 70, brand = ' | Oracle of the Void';
  var games = [info.name || ''];
  if(info.nameshort && info.nameshort != database && info.nameshort != info.name) { games.push(info.nameshort); }
  var fill = function(n, g) { return fmt.replace('{name}', n).replace('{game}', g); };
  for(var b = 0; b < 2; b++) {
    for(var i = 0; i < games.length; i++) {
      var t = fill(name || '', games[i]) + (b ? '' : brand);
      if(t.length <= max) { return t; }
    }
  }
  var game = games[games.length - 1];
  var cut = (name || '').slice(0, Math.max(max - fill('', game).length - 1, 1)).replace(/\s+$/, '');
  if(/\s/.test(cut)) { cut = cut.slice(0, cut.search(/\s\S*$/)); }
  return fill(cut.replace(/[\s,.:;–-]+$/, '') + '…', game).slice(0, max);
}
// the card's name with its version, so versions don't share a title: formattedtitle "Hida Kuon &#149; Experienced 2"
// (title is the bare name) gives "Hida Kuon (Experienced 2)". ootv-tools seo/build.py cardversiontitle does the same.
function pagetitlename(carddata) {
  var plain = function(v) { return $('<textarea>').html(selectplaintext(v || '')).text().replace(/\s+/g, ' ').trim(); };
  var name = plain([].concat(carddata.title || [])[0]);
  var full = plain(carddata.formattedtitle);
  if(name && full.toLowerCase().indexOf(name.toLowerCase()) == 0 && full.length > name.length) {
    var rest = full.slice(name.length).replace(/^[\s•·–—\-:,()]+|[\s•·–—\-:,()]+$/g, '');
    if(rest) { return name + ' (' + rest + ')'; }
  }
  return name || full;
}
function pagetitle() {
  var game = (dbinfo[database] || {}).name;
  var title = 'Oracle of the Void';
  // no game picked: a title as long as index.html's, not the bare site name (Bing Site Scan 2026-11-24: "title too short")
  var start = 'Oracle of the Void: CCG card database and deck builder';
  var view = resultviewid() || undefined;
  if(view == 'resultcard' && pagetitlecard.title && pagetitlecard.cardid == $('#lastcardid').val()) {
    title = game ? pagetitlefit('{name} – {game} card', pagetitlecard.title) : pagetitlecard.title + ' | ' + title;
  } else if(view == 'resultlist' && $('#lastlistid').val()) {
    var list = cache_thing("list", $('#lastlistid').val());
    var name = list && list.list && list.list.Items[0] ? selectplaintext(list.list.Items[0].name || '') : '';
    title = game ? pagetitlefit('{name} – {game} deck', name || 'Deck') : (name || 'Deck') + ' | ' + title;
  } else if(game && !(gamenotpicked && view == 'resultabout')) {
    title = pagetitlefit('{game} card database and deck builder');
  } else {
    title = start;
  }
  document.title = title;
}


// *********************************** TEMPLATE HELPERS **************
// TODO:   make both of these be able to handle rarity as well...
// TODO:   make {{imageurlfromhash set rarity card}}   that returns fully built url
function templateconcatarrays() {
    out = [];
    for (i = 0; i < arguments.length; i++) {
        out = out.concat(arguments[i]);
    }
    return out.filter(function (el) {
        return el != null;
    });
}
function selectplaintext(val) {
    // clickable fields are already wrapped in search links by process_keywordlink, and older
    // cached selects may use spaces where the card data uses &nbsp;, so compare plain text
    return String(val).replace(new RegExp("<[^<]+>","g"),"").replace(/&nbsp;|\u00a0/g," ").trim();
}
function selectorder(key) {
    // the values of a cached select in order, as plain text, or null. Selects grouped into optgroups
    // are flattened, e.g. legality: [{"Arc":[...]},{"Format":[...]}] and printing.set:
    // [{"Clan War (Imperial)":{"Imperial Edition":[rarities]}}], whose order is the game's sortregex
    // (oracle-all-structure attributes). Older legality caches may be a flat array (same order).
    // Games without arcs cache printing.set as a plain object in alphabetical order, not
    // chronological, so they get null.
    // Kept while the cached select's stored text is unchanged (callers only read it): the templates ask once or twice per
    // card, and parsing the select each time was ~30 ms of a phone's 59-card list draw at 10x CPU (INP, 2026-11-30)
    var raw = null;
    try { raw = window.localStorage.getItem(database+"_searchselect_"+key); } catch(e) { }
    var memo = selectordermemo[database+" "+key];
    if(raw !== null && memo && memo.raw === raw) {
        return memo.order;
    }
    var sel = cache_select(key);
    if(!Array.isArray(sel)) {
        return null;
    }
    var order = [];
    sel.forEach(function(group) {
        if(typeof group === 'string') {
            order.push(group);
            return;
        }
        var vals = group[Object.keys(group)[0]];
        order = order.concat(Array.isArray(vals) ? vals : Object.keys(vals));
    });
    order = order.map(selectplaintext);
    if(raw !== null) {
        selectordermemo[database+" "+key] = {raw: raw, order: order};
    }
    return order;
}
var selectordermemo = {};
function sortbyselect(items,key,valuefn) {
    // sort items into the order of a cached select (selectorder); without one, the stored order
    var order = selectorder(key);
    if(!Array.isArray(items) || !order) {
        return items;
    }
    var pos = function(item) {
        var i = order.indexOf(selectplaintext(valuefn(item)));
        return i < 0 ? order.length : i;
    };
    // slice so the cached card data isn't reordered; unknown values keep their stored order at the end
    return items.slice().sort(function(a,b) { return pos(a) - pos(b); });
}
// ~foilmark(foil, long): the foil mark, every game (ootv-claude projects/l5r-foils.md). A printing's foil: "foil" = only
// printed in foil, "both" = printed regular and in foil; a list entry's: "foil", or "either" (a want that takes both).
// Nothing for a regular printing. long adds the words after the mark (the card page's Foil row).
var foilmarks = {
  foil: ['foilonly', 'Foil', 'Only printed in foil'],
  both: ['foilboth', 'Also foil', 'Printed regular and in foil'],
  either: ['foilboth', 'Foil or not', 'Foil or regular, either is fine']
};
function templatefoilmark(foil, long) {
  var m = foilmarks[[].concat(foil || [])[0]];
  if(!m) { return ''; }
  return '<span class="foilmark '+m[0]+'" title="'+m[2]+'">&#10022; '+m[1]+'</span>'+(long ? ' <span class="foilwords">'+m[2]+'</span>' : '');
}
// ~foilof(printing, printingid): that printing's foil value (list and visual views, which know only an id)
function templatefoilof(printing, pid) {
  var p = (printing || []).find(function(e) { return parseInt(e.printingid) == parseInt(pid); });
  return p ? p.foil : undefined;
}
// ~listfoil(#data, listid, mine): a list entry's foil (list views). A printing only printed in foil shows its
// mark; one that also came in foil (or, for "any printing", a card with a foil printing) shows the entry's own
// foil, as a toggle on your own list (listfoiltoggle). Nothing for a card that never came in foil.
function templatelistfoil(card, listid, mine) {
  var ps = card.printing || [], f = card.listfoil || '';
  var p = card.listprinting > 0 ? ps.find(function(e) { return parseInt(e.printingid) == parseInt(card.listprinting); }) : null;
  if(p && p.foil == 'foil') { return templatefoilmark('foil'); }
  var can = p ? p.foil == 'both' : ps.some(function(e) { return e.foil; });
  if(!can && !f) { return ''; }
  if(!mine) { return templatefoilmark(f); }
  return '<span class="foiltoggle" title="Regular or foil: click to change" onclick="listfoiltoggle(\''+listid+'\',\''+card.cardid+'\',\''+
    (card.listprinting||0)+'\',\''+f+'\'); return false;">'+(f ? templatefoilmark(f) : '<span class="foilmark foilregular">Regular</span>')+'</span>';
}
function templatehasval(v) {
    // card detail guards: card fields are arrays, and [""] / ["&nbsp;"] are truthy but display nothing (#236)
    if(Array.isArray(v)) {
        return v.some(templatehasval);
    }
    if(typeof v === 'string') {
        return v.replace(/&nbsp;/gi," ").trim() !== "";
    }
    return v !== undefined && v !== null && v !== false;
}
function templatesortlegality(legality) {
    // card detail legalities in chronological (arc) order (#190)
    return sortbyselect(legality,"legality",function(l) { return l; });
}
// the arc bug (legality kanji) drawn before a legality's name: game config legalitybugs {path, bugs: {<legality,
// plain text>: <image name>}} (docs/admin/game-config.md; L5R: the Renka Gyosho wax seals from ootv-assets
// legality-bugs). '' for a legality with none, or a game without them. small: the bug alone (alt is the name).
function legalitybug(value, small) {
    var lb = ((gameconfig[database] || {}).game || {}).legalitybugs;
    var name = selectplaintext(value || '');
    if(!lb || !lb.bugs || !lb.bugs[name]) { return ''; }
    return '<img class="legalitybug'+(small ? ' legalitybugsmall' : '')+'" src="'+lb.path+lb.bugs[name]+'.png" alt="'+
        (small ? htmlEncode(name) : '')+'" title="'+htmlEncode(name)+'" />';
}
// the clan's mon drawn before a clan's name, like the legality bugs: game config clanmons {path, onlight, ondark,
// mons: {<clan, plain text>: <image name>}} (docs/admin/game-config.md; L5R: the flat clan-colour mons from ootv-assets
// mons/oracle_plain/contrast, recoloured for light and dark backgrounds). With onlight + ondark both images are drawn and oracle.css shows the one that
// suits what's behind it, so a theme change needs no redraw. '' for a clan with none, or a game without them.
function clanmon(value) {
    var cm = ((gameconfig[database] || {}).game || {}).clanmons;
    var name = selectplaintext(value || '');
    if(!cm || !cm.mons || !cm.mons[name]) { return ''; }
    var img = function(path, cls) {
	return '<img class="clanmon'+cls+'" src="'+path+cm.mons[name]+'.png" alt="" title="'+htmlEncode(name)+'" />';
    };
    if(!cm.onlight || !cm.ondark) { return img(cm.path, ''); }
    return img(cm.onlight, ' clanmononlight')+img(cm.ondark, ' clanmonondark');
}
function clanmonned(value) {
    var mon = clanmon(value);
    return mon ? '<span class="clanwithmon">'+mon+value+'</span>' : value;
}
function legalitybugged(value) {
    var bug = legalitybug(value);
    return bug ? '<span class="legalitywithbug">'+bug+value+'</span>' : value;
}
// the Detailed Search result's line of bugs under the set names (~legalitybugs(#data)): the card's legalities
// that have one, in arc order; nothing when none does
function legalitybugline(data) {
    var bugs = templatesortlegality([].concat((data && data.legality) || [])).map(function(l) { return legalitybug(l, true); }).filter(Boolean);
    return bugs.length ? '<div class="legalitybugline">'+bugs.join('')+'</div>' : '';
}
function templatesortprintings(printing) {
    // card detail Versions in chronological set order; set is linkified by docard, setclean is not
    return sortbyselect(printing,"printing.set",function(p) {
        return [].concat(p.setclean || p.set || [""])[0];
    });
}
function templatemakelinks() {
  // card fields are arrays; skip missing/blank urls so a card without one doesn't render "undefined"
  var out = "";
  [].concat.apply([],arguments).filter(templatehasval).forEach(function(u) {
    out += "<a href=\""+u+"\">"+u+"</a>";
  });
  return out;
}
function templateprintingidfromset(set,hashes) {
    if(!set) {
	console.log(["print id issue",set,hashes]);
	return null;
    }
    var ret = '';
    hashes.forEach(function(e) {
 	if(Array.isArray(set)) {
	    set.forEach(function(f) {
		if((e.set||e.edition).includes(f)) {
		    ret=e.printingid;
		}
	    });
	} else {
	    if((e.set||e.edition).includes(set)) {
		ret=e.printingid;
	    }
	}
    });
    return ret;
}
function templatesetfromset(set,hashes) {
    if(!set) {
	console.log(["set issue",set,hashes]);
	return null;
    }
    var ret = '';
    hashes.forEach(function(e) {
	if(Array.isArray(set)) {
	    set.forEach(function(f) {
		if((e.set||e.edition).includes(f)) {
		    ret=f;
		}
	    });
	} else {
	    if((e.set||e.edition).includes(set)) {
		ret=set;
	    }
	}
    });
    return ret;
}
function templateprintingfromid(id,hashes,data,noarray=true) {
    //console.log(["printingfromid",id,hashes,data,noarray]);
    var ret = '';
    hashes.forEach(function(e) {
	if(parseInt(e.printingid) == parseInt(id)) {
	    ret=e[data];
	}
    });
    if(noarray && Array.isArray(ret)) {
	    ret = ret[0];
    }
    return ret;
}
function printingsetpos(card) {
    // each printing's position in the chronological set order (selectorder("printing.set"));
    // sets missing from it go last, and without a cached order every printing is 0
    var order = selectorder("printing.set");
    return card.printing.map(function(p) {
        if(!order) {
            return 0;
        }
        var i = order.indexOf(selectplaintext([].concat(p.setclean || p.set || [""])[0]));
        return i < 0 ? order.length : i;
    });
}
function latestprinting(card,indices) {
    // the latest of these printing indices: the later set in the chronological set order, on a tie
    // the later stored printing; null if there are none
    var pos = printingsetpos(card);
    var best = null;
    indices.forEach(function(i) {
        if(best === null || pos[i] > pos[best] || (pos[i] == pos[best] && i > best)) {
            best = i;
        }
    });
    return best;
}
function legalityprinting(card,field,value) {
    // a legality search's printing for a stored value (e.g. Hidden Emperor (Jade)): the latest
    // printing carrying it, skipping printings marked notmrp; null if none does
    var indices = [];
    card.printing.forEach(function(p,i) {
        if(p.notmrp === true) {
            return;
        }
        if([].concat(p[field] || []).some(function(v) { return selectplaintext(v) == selectplaintext(value); })) {
            indices.push(i);
        }
    });
    return latestprinting(card,indices);
}
function storedprinting(card,att,value) {
    // the printing a search for a stored value of att shows, or null: for legality the latest
    // non-notmrp one (legalityprinting), otherwise the last stored printing carrying it
    if(att == 'legality') {
        return legalityprinting(card,att,value);
    }
    return card.printingreverse[att] && (value in card.printingreverse[att]) ? card.printingreverse[att][value] : null;
}
// the values a search asked of a printing field (field_printing_<att>, else field_<att>), blanks dropped
function searchedvalues(datarequest,att) {
    var key = ("field_printing_"+att in datarequest) ? "field_printing_"+att : "field_"+att;
    return [].concat(datarequest[key] || []).filter(function(v) { return v !== ''; });
}
function templatefetch(card,id=false,datarequest={}) {
    pr = card.printingreverse.printingid[card.printingprimary];
    if(id) {
        pr = card.printingreverse.printingid[id];
    } else if(('listprinting' in card) && card.listprinting>0) {
        pr = card.printingreverse.printingid[card.listprinting];
    } else if(artsearchkey(datarequest) && card.artprinting && card.artprinting[artsearchkey(datarequest)] in card.printingreverse.printingid) {
        // an art search (similar art, a photo) shows the printing whose art matched (artsimilarhit)
        pr = card.printingreverse.printingid[card.artprinting[artsearchkey(datarequest)]];
    } else if(typeof datarequest === 'object') {
        //console.log("onyx deb 1");
        for(att in card.printingreverse) {
          //console.log("onyx deb: "+att);
            if("field_printing_"+att in datarequest) {
              if(!Array.isArray(datarequest["field_printing_"+att])) {
                datarequest["field_printing_"+att] = [datarequest["field_printing_"+att]];
              }
              for (checkatt of datarequest["field_printing_"+att]) {
                if(checkatt in card.printingreverse[att]) {
                    pr = card.printingreverse[att][checkatt];
                }
              }
            } else if("field_"+att in datarequest) {
              if(!Array.isArray(datarequest["field_"+att])) {
                datarequest["field_"+att] = [datarequest["field_"+att]];
              }
              for (checkatt of datarequest["field_"+att]) {
                var spr = storedprinting(card,att,checkatt);
                if(spr !== null) {
                    pr = spr;
                } else {
                    // a derived value (e.g. Jade Extended) is on no printing: use one that fits its rule
                    var dpr = derivedprinting(card,att,checkatt);
                    if(dpr !== null) {
                        pr = dpr;
                    }
                }
              }
            }
        }
        // several searched fields (Set + Rarity, Set + Legality, ...): each one above picked its own
        // printing, the last field winning, so a Shadowlands + Common search showed a card's latest
        // Common printing from another set. Show a printing that fits the most searched fields at
        // once: the one chosen above if it is one, else the latest of them.
        var searchedatts = Object.keys(card.printingreverse).filter(function(a) {
            return a != 'printingid' && a != 'foil' && searchedvalues(datarequest, a).length;
        });
        if(searchedatts.length > 1) {
            var fitcount = card.printing.map(function(p,i) {
                return searchedatts.filter(function(a) {
                    return searchedvalues(datarequest, a).some(function(v) { return printingfits(card,i,a,v); });
                }).length;
            });
            var most = Math.max.apply(null, fitcount);
            if(most > 0 && fitcount[pr] !== most) {
                var mostfit = [];
                fitcount.forEach(function(n,i) { if(n === most) { mostfit.push(i); } });
                pr = latestprinting(card, mostfit);
            }
        }
        // the Foil search (field_printing_foil: any / foil / both / none): keep the printing chosen above if
        // it fits, else the latest that does, preferring one that also has a searched set or rarity
        var foilchoice = [].concat(datarequest.field_printing_foil || []).filter(function(v) { return v !== ''; });
        if(foilchoice.length && !foilfits(card.printing[pr], foilchoice)) {
            var fits = [];
            card.printing.forEach(function(p,i) { if(foilfits(p, foilchoice)) { fits.push(i); } });
            var also = fits.filter(function(i) {
                return ['set','rarity'].some(function(a) {
                    var want = [].concat(datarequest['field_printing_'+a] || []);
                    return [].concat(card.printing[i][a] || []).some(function(v) { return want.includes(v); });
                });
            });
            if(fits.length) {
                pr = latestprinting(card, also.length ? also : fits);
            }
        }
        // require_<field> (e.g. the "Paper only" checkbox): keep the printing chosen above if it
        // fits every required value, else switch to one that does
        Object.keys(datarequest).filter(function(k) { return k.startsWith("require_"); }).forEach(function(k) {
            var att = k.replace("require_","").replace("printing_","");
            [].concat(datarequest[k]).forEach(function(v) {
                if(!printingfits(card,pr,att,v)) {
                    var dpr = storedprinting(card,att,v);
                    if(dpr === null) {
                        dpr = derivedprinting(card,att,v);
                    }
                    if(dpr !== null && dpr !== undefined) {
                        pr = dpr;
                    }
                }
            });
        });
    }
    //console.log("onx ret: "+pr);
    return card.printing[pr];
}
function cardderived(card,field) {
    // the names of the derived values (/attributes <field>.derived) the card fits, the way /search
    // matches them (ootv-search CLAUDE.md "Derived select values"): every `all` clause, at least one
    // `any` clause, no `none` clause. In a clause the card fields must match the card and the printing
    // fields one printing. The card's <field>derivedexception {add, remove} wins. Entries with
    // listable: false (search filters such as Paper) are left out.
    var derived = cache_select(field+".derived");
    if(!Array.isArray(derived) || !card || !Array.isArray(card.printing)) {
        return [];
    }
    var has = function(vals,want) {
        want = [].concat(want).map(selectplaintext);
        return [].concat(vals || []).some(function(v) { return want.includes(selectplaintext(v)); });
    };
    var fits = function(cl) {
        var cardok = Object.keys(cl).every(function(k) { return k == 'printing' || has(card[k],cl[k]); });
        return cardok && (!cl.printing || card.printing.some(function(p) {
            return Object.keys(cl.printing).every(function(k) { return has(p[k],cl.printing[k]); });
        }));
    };
    var exc = card[field+'derivedexception'] || {};
    return derived.filter(function(d) {
        if(d.listable === false || has(exc.remove,d.name)) { return false; }
        if(has(exc.add,d.name)) { return true; }
        return (d.all || []).every(fits) && (!d.any || !d.any.length || d.any.some(fits)) && !(d.none || []).some(fits);
    }).map(function(d) { return d.name; });
}
// whether printing p fits any of the Foil search's choices (any = "foil" or "both", none = no foil value)
function foilfits(p, choices) {
    var f = p && p.foil;
    return choices.some(function(c) { return c == 'any' ? (f == 'foil' || f == 'both') : (c == 'none' ? !f : f == c); });
}
function cardderived(card,field) {
    // the names of the derived values (/attributes <field>.derived) the card fits, the way /search
    // matches them (ootv-search CLAUDE.md "Derived select values"): every `all` clause, at least one
    // `any` clause, no `none` clause. In a clause the card fields must match the card and the printing
    // fields one printing. The card's <field>derivedexception {add, remove} wins. Entries with
    // listable: false (search filters such as Paper) are left out.
    var derived = cache_select(field+".derived");
    if(!Array.isArray(derived) || !card || !Array.isArray(card.printing)) {
        return [];
    }
    var has = function(vals,want) {
        want = [].concat(want).map(selectplaintext);
        return [].concat(vals || []).some(function(v) { return want.includes(selectplaintext(v)); });
    };
    var fits = function(cl) {
        var cardok = Object.keys(cl).every(function(k) { return k == 'printing' || has(card[k],cl[k]); });
        return cardok && (!cl.printing || card.printing.some(function(p) {
            return Object.keys(cl.printing).every(function(k) { return has(p[k],cl.printing[k]); });
        }));
    };
    var exc = card[field+'derivedexception'] || {};
    return derived.filter(function(d) {
        if(d.listable === false || has(exc.remove,d.name)) { return false; }
        if(has(exc.add,d.name)) { return true; }
        return (d.all || []).every(fits) && (!d.any || !d.any.length || d.any.some(fits)) && !(d.none || []).some(fits);
    }).map(function(d) { return d.name; });
}
function printingfits(card,pr,field,value) {
    // whether printing index pr carries value, or fits the derived value's rule on its own;
    // a printing marked notmrp never fits a legality
    var p = card.printing[pr];
    if(!p || (field == 'legality' && p.notmrp === true)) {
        return false;
    }
    if([].concat(p[field] || []).some(function(v) { return selectplaintext(v) == selectplaintext(value); })) {
        return true;
    }
    return derivedprinting(Object.assign({}, card, {printing: [p]}), field, value) === 0;
}
function derivedprinting(card,field,value) {
    // index of a printing that satisfies the derived value's rule, or null. The rules come from
    // /attributes <field>.derived (ootv-search lib/attributeopts.js): every `all` clause and at
    // least one `any` clause; card fields must match the card, `printing` fields the printing.
    // Printings marked notmrp are skipped. Among the printings that fit, prefer one carrying a value
    // in the entry's optional `prefer` list (the arc a format is named after, e.g. Ivory for Ivory
    // Extended), then the latest (latestprinting: chronological set order, then stored order).
    var derived = cache_select(field+".derived");
    if(!Array.isArray(derived)) {
        return null;
    }
    var d = derived.find(function(x) { return selectplaintext(x.name) == selectplaintext(value); });
    if(!d) {
        return null;
    }
    var has = function(vals,want) {
        want = [].concat(want).map(selectplaintext);
        return [].concat(vals || []).some(function(v) { return want.includes(selectplaintext(v)); });
    };
    var cardok = function(cl) {
        return Object.keys(cl).every(function(k) { return k == 'printing' || has(card[k],cl[k]); });
    };
    var printingok = function(cl,p) {
        return !cl.printing || Object.keys(cl.printing).every(function(k) { return has(p[k],cl.printing[k]); });
    };
    var fieldok = function(cl,p) {
        // a clause without printing fields fits a printing carrying one of its <field> values; only
        // the derived field itself, since printings can carry other card fields (type, text, ...)
        return !!cl.printing || has(p[field],cl[field] || []);
    };
    var all = d.all || [];
    var any = (d.any && d.any.length) ? d.any.filter(cardok) : [{}];
    if(!all.every(cardok) || any.length == 0) {
        return null;
    }
    var fits = [];
    card.printing.forEach(function(p,i) {
        if(p.notmrp === true) { return; }
        if(!all.every(function(cl) { return printingok(cl,p); })) { return; }
        if(any.some(function(cl) { return printingok(cl,p) && fieldok(cl,p); })) { fits.push(i); }
    });
    var preferred = d.prefer ? fits.filter(function(i) { return has(card.printing[i][field],d.prefer); }) : [];
    return latestprinting(card, preferred.length ? preferred : fits);
}
// a printing's usable image entries: objects naming at least one file, and only with an imagehash.
// A printing with no scan should have neither field (docs/data.md), but an empty image: [], an
// entry that isn't an object, or a missing imagehash gives [] here instead of breaking the caller.
function printingimages(p) {
    if(!p || typeof p.imagehash !== 'string' || !Array.isArray(p.image)) { return []; }
    return p.image.filter(e => e && typeof e === 'object' && ['select','details','master'].some(k => typeof e[k] === 'string' && e[k]));
}

// ******************** CARD BACKS ********************
// A printing's images are its fronts and its own backs (docs/data.md printing.image, printing.back):
//   an image entry with side: "back" is the back of the front just before it (a stronghold's story or mon back).
//   doublesided (the older marker, exactly two images): image[1] is image[0]'s back.
//   Every other image is a front: more than one front means different prints of the printing.
// A front without its own back gets the printing's back, the first that applies:
//   printing.back: ["<cardid>"] of the back card, or ["none"] for no back
//   the first rule in the game config's cardbacks.rules that fits the printing:
//     {"when": {"<field>": "<regex>"}, "set": "<regex>", "before": "<set>", "from": "<set>", "cardid": <back card>}
//     when fields are read from the printing if it has them, else from the card. before/from place the
//     printing's set in the chronological set order (selectorder("printing.set")), so they never fit
//     in a game without one.
// The standard backs are cards (L5R: the Oracle of the Void set's Card Backs). Those the rules name come with the game config
// (gameconfigapply); a back only a printing names is fetched when first needed.
var cardbackcards = {};   // {game: {cardid: card, false when it isn't there}}
var cardbackwaiting = {}; // {game: {cardid: [callbacks]}} while fetching
function cardbackrules() {
    var g = (gameconfig[database] || {}).game || {};
    return (g.cardbacks && Array.isArray(g.cardbacks.rules)) ? g.cardbacks.rules : [];
}
function cardbackruleok(rule, card, p) {
    var set = selectplaintext([].concat(p.setclean || p.set || [""])[0]);
    var ok = Object.keys(rule.when || {}).every(function(f) {
        var re = new RegExp(rule.when[f]);
        return [].concat((f in p) ? p[f] : (card[f] || [])).some(function(v) { return re.test(selectplaintext(v)); });
    });
    if(ok && rule.set) {
        ok = new RegExp(rule.set).test(set);
    }
    if(ok && (rule.before || rule.from)) {
        var order = selectorder("printing.set") || [];
        var pos = order.indexOf(set);
        var before = rule.before ? order.indexOf(selectplaintext(rule.before)) : order.length;
        var from = rule.from ? order.indexOf(selectplaintext(rule.from)) : 0;
        ok = pos >= 0 && before >= 0 && from >= 0 && pos < before && pos >= from;
    }
    return ok;
}
// the printing's sides: [{front: image entry, back: image entry or null}], one per front, in order
function printingsides(p) {
    var images = printingimages(p), sides = [];
    images.forEach(function(e, i) {
        var isback = (e.side == 'back') || (p.doublesided && images.length == 2 && i == 1);
        if(isback && sides.length && !sides[sides.length-1].back) {
            sides[sides.length-1].back = e;
        } else {
            sides.push({'front': e, 'back': null});  // a back with no front of its own before it is still shown
        }
    });
    return sides;
}
// the printing's standard back card ({cardid}), for fronts without a back of their own, or null
function cardbackstandard(card, p) {
    if(!card || !p) { return null; }
    var own = [].concat(p.back || [])[0];
    if(own) {
        return (own == 'none') ? null : {'cardid': String(own)};
    }
    var rule = cardbackrules().find(function(r) { return r.cardid && cardbackruleok(r, card, p); });
    return rule ? {'cardid': String(rule.cardid)} : null;
}
// a back card's image (its primary printing's front) in a size, or ''
function cardbackcardurl(back, size) {
    if(!back || !back.printing) { return ''; }
    var p = back.printing.find(function(bp) { return bp.printingid == back.printingprimary; }) || back.printing[0];
    var front = printingimages(p)[0];
    return front ? dbinfo[database].imageuri + p.imagehash + '/' + (front[size] || front.details) : '';
}
// fetch the back cards not loaded yet, then done()
function cardbacksfetch(ids, done=null) {
    var game = database;
    var have = cardbackcards[game] = cardbackcards[game] || {};
    var waiting = cardbackwaiting[game] = cardbackwaiting[game] || {};
    ids = ids.filter(function(id, i) { return ids.indexOf(id) == i && !(id in have); });
    if(!ids.length) {
        if(done) { done(); }
        return;
    }
    var pending = ids.length;
    var arrived = function() { if(--pending == 0 && done) { done(); } };
    var tofetch = ids.filter(function(id) { return !(id in waiting); });
    ids.forEach(function(id) { waiting[id] = (waiting[id] || []).concat([arrived]); });
    if(!tofetch.length) { return; }
    var finish = function(cards) {
        tofetch.forEach(function(id) {
            have[id] = cards.find(function(c) { return c && String(c.cardid) == id; }) || false;
            var calls = waiting[id] || [];
            delete waiting[id];
            calls.forEach(function(f) { f(); });
        });
    };
    $.ajax({
        type: 'GET',
        url: apiuri+"/oracle-fetch?table="+game+"&cardid="+tofetch.join(),
        contentType: 'application/json',
        dataType: 'json',
        responseType: 'application/json',
        success: function(data) { finish([].concat(data)); },
        error: function(error) {
            console.log("Card back fetch failed: "+JSON.stringify(error));
            finish([]);
        }
    });
}
// fetch the standard back cards of these printings ([[card, printing], ...]), then done()
function cardbacksload(pairs, done) {
    var ids = [];
    pairs.forEach(function(cp) {
        var b = cardbackstandard(cp[0], cp[1]);
        if(b) { ids.push(b.cardid); }
    });
    cardbacksfetch(ids, done);
}
// the URL of a side's back in a size (select, details, master): its own back, else the standard back
// ('' while that card is loading), or null for none
function cardbackurl(card, p, side, size) {
    if(side.back) {
        return dbinfo[database].imageuri + p.imagehash + '/' + (side.back[size] || side.back.details);
    }
    var b = cardbackstandard(card, p);
    return b ? cardbackcardurl((cardbackcards[database] || {})[b.cardid], size) : null;
}
// ~cardsides(card, printing) for the card page: one entry per front, drawn at Detailed size, or at the master's in
// Card(L) (~imageclass master) for those whose tier has it (imagetier: Ashigaru and up, admins; the rest keep Detailed),
//   {front: url, print: "Print 2 of 3" or '', back: null or {own, url, details, cardid, title}}
// own: true for a back printed with this card, false for the standard back (a card of its own, cardid).
// A standard back still loading gets url '': its img.cardbackimg[data-backid] is filled in when it arrives.
function templatecardsides(card, p) {
    var base = dbinfo[database].imageuri + p.imagehash + '/';
    var size = (this && this.ctxPrm && this.ctxPrm('imageclass') == 'master' && imagetier()) ? 'master' : 'details';
    var sides = printingsides(p), game = database;
    var standard = sides.some(function(s) { return !s.back; }) ? cardbackstandard(card, p) : null;
    var stdback = null;
    if(standard) {
        var back = (cardbackcards[game] || {})[standard.cardid];
        if(back) {
            stdback = {'own': false, 'cardid': standard.cardid, 'title': selectplaintext([].concat(back.title || [''])[0]),
                       'url': cardbackcardurl(back, 'select'), 'details': cardbackcardurl(back, 'details')};
        } else if(back === undefined) {
            stdback = {'own': false, 'cardid': standard.cardid, 'title': '', 'url': '', 'details': ''};
            cardbacksfetch([standard.cardid], function() {
                var got = (cardbackcards[game] || {})[standard.cardid];
                var img = $('img.cardbackimg[data-backid="'+standard.cardid+'"]');
                if(got && game == database) {
                    img.attr('src', cardbackcardurl(got, 'select')).attr('data-details', cardbackcardurl(got, 'details'));
                    img.closest('.cardbackthumb').find('.cardbackname').text(selectplaintext([].concat(got.title || [''])[0]));
                } else {
                    img.closest('.cardbackthumb').remove();
                }
            });
        }
    }
    return sides.map(function(s, i) {
        return {
            'front': base + (s.front[size] || s.front.details || s.front.select || s.front.master),
            'print': sides.length > 1 ? 'Print '+(i+1)+' of '+sides.length : '',
            'back': s.back ? {'own': true, 'url': base + (s.back.select || s.back.details), 'details': base + (s.back[size] || s.back.details || s.back.select)} : stdback
        };
    });
}
// the card page's Back thumbnail: show that side in the big image, or the front again
function cardsideflip(thumb) {
    var wrap = $(thumb).closest('.cardside'), big = wrap.find('img.cardsidefront');
    var showingback = wrap.toggleClass('cardsideback').hasClass('cardsideback');
    if(!big.data('front')) { big.data('front', big.attr('src')); }
    var back = $(thumb).find('img.cardbackimg').attr('data-details');
    if(showingback && !back) {
        wrap.removeClass('cardsideback');
        return;
    }
    big.attr('src', showingback ? back : big.data('front'));
    $(thumb).find('.cardbackflip').text(showingback ? 'Show front' : 'Show back');
}

function templatefetchimage(card,size,id=false,datarequest={}) {
    prdata = templatefetch(card,id,datarequest);
    var front = printingimages(prdata)[0];
    if(front) {
        //dbinfo[database].imageuri + hash + image
        if(typeof front[size] === 'string' && front[size]) {
            return dbinfo[database].imageuri + prdata.imagehash + "/"+ front[size];
        } else {
            if(size in missingimage) {
                return missingimage[size];
            } 
            return missingimage[0];
        }
    } else {
        if(size in missingimage) {
            return missingimage[size];
        } 
        return missingimage[0];
    }
}
function templatefetchdata(card,data,id=false,datarequest={}) {
    prdata = templatefetch(card,id,datarequest);
    return prdata[data];
}

// ******************** GAME CONFIG (structure-driven games) ********************
// A game with a <game>/game item in oracle-all-structure is drawn from it (ootv-claude GAME-TEMPLATES.md §2):
// GET /gameconfig returns the game config, its field list (fields items: settings) and the master templates
// (all/templates), and gameconfigapply() fills the globals the rest of the page reads (dbinfo, searchables,
// labels, templates, databasesort, headerize, updates). The answer is kept in localStorage: a stored copy is
// used at once and the fresh one, if its version changed, from the next page load. With no stored copy and
// the API unreachable, the start page says the game couldn't be loaded.
var gameconfig = {};
var gamemenu = null;   // all/games: the game menu, in order
var gamepreviewonly = []; // all/games entries marked preview: true (highlighted in the menu)
var gamehidden = {};   // per game, the fields its field list marks show: "hidden"
function gameconfigload(db, ready) {
  var stored = cache_thing('gameconfig', db);
  var started = false;
  var start = function() {
    if(started) { return; }
    started = true;
    if(!gameconfig[db]) {
      // the game config couldn't be loaded: say so on the start page
      $(".ui-layout-center div[id^=result]").hide();
      $('#resultabout').show().find('.randarea').prepend('<p class="gameconfigerror"><b>'+htmlEncode((dbinfo[db] || {}).name || 'This game')+
        " couldn't be loaded.</b> Check your connection and reload the page.</p>");
      return;
    }
    ready();
  };
  if(stored) {
    gamemenuapply(stored);
  }
  // a copy stored before the card page pieces moved into all/templates (partials, 2026-10-23) can't draw the card page
  if(stored && !((stored.templates || {}).partials)) { stored = null; }
  if(stored && stored.game) {
    try { gameconfigapply(db, stored); } catch(e) { console.log(['stored game config failed', e]); delete gameconfig[db]; }
    start();
  }
  $.ajax({url: apiuri+'/gameconfig', data: {database: db}, dataType: 'json', timeout: 10000,
    success: function(conf) {
      if(!stored || stored.version !== conf.version) {
        cache_thing('gameconfig', db, conf);
      }
      if(!started) {
        gamemenuapply(conf);
        if(conf.game) {
          try { gameconfigapply(db, conf); } catch(e) { console.log(['game config failed', e]); delete gameconfig[db]; }
        }
        start();
      }
    },
    error: function() { start(); }
  });
}
// the game menu from all/games: every game's name and logo, so every page lists them all.
// A game marked preview: true is listed on preview (and localhost) only; on the main site it's
// still there by direct link (#game=<table>), just not in the menu (docs/admin/game-config.md)
function gamemenuapply(conf) {
  if(!conf.games || !Array.isArray(conf.games.games)) { return; }
  var games = conf.games.games.filter(function(g) { return previewsite || !g.preview; });
  gamemenu = games.map(function(g) { return g.table; });
  gamepreviewonly = games.filter(function(g) { return g.preview; }).map(function(g) { return g.table; });
  games.forEach(function(g) {
    if(!dbinfo[g.table]) { dbinfo[g.table] = {name: g.name, nameshort: g.nameshort, logo: g.logo}; }
  });
}
// the field list's settings, the game's over the shared ones (all/fields)
function gameconfigsettings(conf) {
  var all = ((conf.fields || {}).all || {}).settings || {}, game = ((conf.fields || {}).game || {}).settings || {};
  return {card: Object.assign({}, all.card, game.card), printing: Object.assign({}, all.printing, game.printing)};
}
function gameconfigapply(db, conf) {
  var g = conf.game, settings = gameconfigsettings(conf);
  dbinfo[db] = g.info;
  // the standard back cards come with the config (/gameconfig cardbacks), so card pages needn't fetch them
  var backs = cardbackcards[db] = cardbackcards[db] || {};
  Object.keys(conf.cardbacks || {}).forEach(function(id) { backs[String(id)] = conf.cardbacks[id]; });
  var lab = {};
  ['card','printing'].forEach(function(lvl) {
    Object.keys(settings[lvl]).forEach(function(f) {
      if(settings[lvl][f].label !== undefined) { lab['tag'+f] = settings[lvl][f].label; }
      if(settings[lvl][f].short !== undefined) { lab['short'+f] = settings[lvl][f].short; }
    });
  });
  Object.keys(g.labels || {}).forEach(function(f) {
    if(g.labels[f].label !== undefined) { lab['tag'+f] = g.labels[f].label; }
    if(g.labels[f].short !== undefined) { lab['short'+f] = g.labels[f].short; }
  });
  labels[db] = lab;
  var hidden = [];
  ['card','printing'].forEach(function(lvl) {
    Object.keys(settings[lvl]).forEach(function(f) { if(settings[lvl][f].show == 'hidden' && !hidden.includes(f)) { hidden.push(f); } });
  });
  gamehidden[db] = hidden;
  // the search form, in the game's order; a field searched under the card key (l5r artist) is on printings
  var sea = {};
  if(g.quick !== null && g.quick !== undefined) { sea.quick = g.quick; }
  (g.search || []).forEach(function(k) {
    var f = k.replace(/^printing\./,''), first = k.indexOf('printing.') == 0 ? 'printing' : 'card';
    if(hidden.includes(f)) { return; }
    var s = (settings[first][f] || {}).search || (settings[first == 'card' ? 'printing' : 'card'][f] || {}).search;
    if(s) { sea[k] = s; }
  });
  searchables[db] = sea;
  var views = conf.templates.views, keys = conf.templates.standard.filter(function(k) { return !g.views.remove.includes(k); }).concat(g.views.add);
  var available = {};
  keys.forEach(function(k) { if(views[k]) { available[k] = views[k]; } });
  templates[db] = {'available': available, 'default': g.default, 'compiled': {}, 'active': {}, 'sort': {'search': ''}};
  databasesort[db] = {deck: gamesort(g.sort || {})};
  headerize[db] = {deck: gameheaders(g.headers || ['type'])};
  updates[db] = gamesymbols(g.symbols || []);
  gameconfig[db] = conf;
  templatepartials(conf.templates.partials);
  if(g.info.blurb) {
    blurb[db] = g.info.blurb;   // the game's notice on the card page (Paizo's Community Use notice on Pathfinder Pawns)
  }
  if(g.info.background && db == database) {
    $('body').css('background-image', "url('"+g.info.background+"')");
  }
  if(db == database) {
    pagetitle();
  }
}
// sort.pick: {field: {rules: [[regex, value], ...], default}}. A card in a list with more than one value in that
// field (L5R Border Keep and Bamboo Harvesters from Forgotten Legacy: Dynasty and Pre-Game) is grouped under one:
// the first rule whose regex matches the list's legality, else the arc of the listed printing's set (an unmatched
// legality, like Legacy, leaves it to the printing), else default. Names are matched with &nbsp; as spaces. The
// value must be one of the card's own; otherwise the card keeps all its values. Saved on the card as listpick.
// moves: [{legality, when: {field: regex}, value}] put a card under a value it doesn't have when the list's legality
// matches and every when field does (L5R Sensei count in the Fate deck in Jade and Imperial formats); checked first.
function gamepicklist(listdata, listid) {
  var pick = ((gameconfig[database] || {}).game || {}).sort;
  pick = pick && pick.pick;
  var meta = listid && cache_thing("list",listid) && cache_thing("list",listid).list ? cache_thing("list",listid).list.Items[0] || {} : {};
  var plain = function(v) { return String(v || '').replace(/&nbsp;| /g,' ').trim(); };
  var arcs = null;   // set name -> arc, from the printing.set select (grouped by arc)
  var setarc = function(set) {
    if(arcs === null) {
      arcs = {};
      var sel = cache_select("printing.set");
      (Array.isArray(sel) ? sel : []).forEach(function(g) {
        if(typeof g !== 'object') { return; }
        var arc = Object.keys(g)[0];
        Object.keys(Array.isArray(g[arc]) ? {} : g[arc]).forEach(function(s) { arcs[plain(s)] = arc; });
      });
    }
    return arcs[plain(set)];
  };
  // the deck's own choices (deckconstruction pick: {<choice id>: value}) beat the rules below; the choices are
  // game config deckconstruction.choices: {label, field, when: {field: regex}, values}
  var choices = (deckbuildconfig() || {}).choices || {}, chosen = deckbuildlistoverlay(meta).pick || {};
  var chosenfor = function(c) {
    var out = {};
    Object.keys(chosen).forEach(function(id) {
      var ch = choices[id];
      if(!ch || !ch.field || (ch.values || []).indexOf(chosen[id]) < 0 || out[ch.field]) { return; }
      var hit = Object.keys(ch.when || {}).every(function(w) {
        var re;
        try { re = new RegExp(ch.when[w]); } catch(e) { console.log("deckconstruction: bad regex "+ch.when[w]); return false; }
        return [].concat(c[w] === undefined || c[w] === null ? [] : c[w]).some(function(v) { return re.test(deckbuildplain(v)); });
      });
      if(hit) { out[ch.field] = chosen[id]; }
    });
    return out;
  };
  listdata.forEach(function(c) {
    delete c.listpick;
    if(!(c.cardid > 0)) { return; }
    var own = chosenfor(c);
    Object.keys(own).forEach(function(f) {
      c.listpick = c.listpick || {};
      c.listpick[f] = [own[f]];
    });
    if(!pick) { return; }
    Object.keys(pick).forEach(function(f) {
      if(own[f]) { return; }
      var vals = [].concat(c[f] === undefined || c[f] === null ? [] : c[f]), p = pick[f] || {};
      var test = function(re, v) {
        try { return new RegExp(re).test(plain(v)); } catch(e) { console.log("sort.pick: bad regex "+re); return false; }
      };
      var move = (p.moves || []).find(function(m) {
        return m.value && plain(meta.legality) && test(m.legality, meta.legality) && Object.keys(m.when || {}).every(function(w) {
          return [].concat(c[w] === undefined || c[w] === null ? [] : c[w]).some(function(v) { return test(m.when[w], v); });
        });
      });
      if(move) {
        c.listpick = c.listpick || {};
        c.listpick[f] = [move.value];
        return;
      }
      if(vals.length < 2) { return; }
      var match = function(name) {
        name = plain(name);
        if(!name) { return null; }
        for(var r of p.rules || []) {
          try {
            if(new RegExp(r[0]).test(name) && vals.indexOf(r[1]) != -1) { return r[1]; }
          } catch(e) { console.log("sort.pick: bad regex "+r[0]); }   // a typo in Game config skips the rule
        }
        return null;
      };
      var pr = (c.printing || []).find(function(x) { return x.printingid == c.listprinting; }) || (c.printing || [])[0] || {};
      var v = match(meta.legality) || match(setarc([].concat(pr.set || [])[0])) || (vals.indexOf(p.default) != -1 ? p.default : null);
      if(v) {
        c.listpick = c.listpick || {};
        c.listpick[f] = [v];
      }
    });
  });
}
// a list card's value for a field, as gamepicklist chose it
function gamepicked(c, f) {
  return c.listpick && c.listpick[f] ? c.listpick[f] : c[f];
}
// the "deck" list sort: the group field (deck) with its priority values first, then the other groups by name,
// then type, then title
function gamesort(s) {
  var group = s.group, first = s.first || [];
  var j = function(v) { return [].concat(v === undefined || v === null ? [] : v).join(); };
  var cmp = function(x, y) { return x > y ? 1 : (y > x ? -1 : 0); };
  return function(a, b) {
    if(group) {
      var ga = j(gamepicked(a, group)), gb = j(gamepicked(b, group));
      for(var f of first) {
        if(ga == f && gb != f) { return -1; }
        if(gb == f && ga != f) { return 1; }
      }
      if(ga != gb) { return cmp(ga, gb); }
    }
    return cmp(j(a.type), j(b.type)) || cmp(j(a.title), j(b.title));
  };
}
// list headers for the "deck" sort: one level (type) or two (deck, then type within it), with copies and
// (distinct, not on decks) distinct cards counted; a card without the field heads "Other"
function gameheaders(headers) {
  var j = function(c, f) { var v = gamepicked(c, f); return [].concat(v === undefined || v === null ? [] : v).join() || 'Other'; };
  return function(listdata, distinct = true) {
    var label = function(name, k) { return name+" - "+sums[k]+(distinct ? " ["+counts[k]+" distinct]" : ""); };
    var top = headers.length > 1 ? headers[0] : null, sub = headers[headers.length-1];
    var sums = {}, counts = {};
    var add = function(k, q) { sums[k] = (sums[k] || 0) + q; counts[k] = (counts[k] || 0) + 1; };
    listdata.forEach(function(c) {
      if(top) { add('t\u0000'+j(c, top), c.listquantity); }
      add('s\u0000'+(top ? j(c, top) : '')+'\u0000'+j(c, sub), c.listquantity);
    });
    var lasttop = null, lastsub = null, out = [];
    listdata.forEach(function(c) {
      if(top && j(c, top) !== lasttop) {
        lasttop = j(c, top);
        lastsub = null;
        out.push({cardid: 0, title: label(lasttop, 't\u0000'+lasttop), decktitle: true});
      }
      if(j(c, sub) !== lastsub) {
        lastsub = j(c, sub);
        var k = 's\u0000'+(top ? lasttop : '')+'\u0000'+lastsub;
        out.push({cardid: 0, subtitle: label(lastsub, k), typetitle: true});
      }
      out.push(c);
    });
    return out;
  };
}
// the game's symbol tokens ([regex source, html], e.g. ":g1:") replaced in the drawn results (area: a selector, or an element)
function gamesymbols(symbols) {
  var res = symbols.map(function(s) { return [new RegExp(s[0], 'g'), s[1]]; });
  return function(area) {
    if(!res.length) { return; }
    // only the rows a symbol was found in are written back: rewriting all 50 results' html was ~60 ms of a phone's
    // redraw at 10x CPU (INP, 2026-11-30)
    (typeof area == 'string' ? $(area+" .listbody") : $(area).find(".listbody")).each(function() {
      var html = this.innerHTML;
      var out = res.reduce(function(h, r) { return h.replace(r[0], r[1]); }, html);
      if(out !== html) { $(this).html(out); }
    });
  };
}
// ~gamerows(data, place): the game's rows for the card page ('card'), each printing ('printing') or a
// search result ('detail'). A row: {fields, label | labelfields, sep, join, wrap, wraps, when, else, helper,
// ddclass, valuelabels, suffix, seps}; label false draws the value on its own line (no <dt>); valuelabels lists
// each field with a value as "value label"; suffix puts each field's short label after its value (true: right
// after, LBS "3S"; a string: with it between, 7th Sea "2 Can"; none on a field with no value; in its own span.rowsuffix, which an icon wrap
// that shows the stat by itself hides: oracle.css .lbsicon); seps gives the separator before each field after
// the first (7th Sea cost/cancel: [" ", " / ", " "]); concat joins the values of all the fields as one list
// with join (Warlord traits: faction, traits, feats); joins and helpers give a join or helper per field (L5R keywords
// " &#149; " then iconised " "; publisher, then publisherurl through makelinks); prefix goes before the first value, inside its
// wraps span (L5R "+3" production); when may also be a list of fields, any of which shows the row (L5R HR/GC/PH: honor or ph).
// A true value (a flag such as 7th Sea foil) shows as "Yes". A label built from the fields' short labels may
// break after each "/", so a long one (Initial D "Power/Traction/Cost/Mods") wraps instead of running over the value.
function gamerows(data, place) {
  var conf = gameconfig[database];
  if(!conf || !data) { return ''; }
  return (conf.game.rows[place] || []).map(function(r) { return gamerow(data, r); }).join('\n');
}
var gamerowhelpers = {
  sortlegality: function(v) { return templatesortlegality(v || []).map(legalitybugged).join(' &#149; '); },
  // the stored values plus every derived value the card fits (a game whose legality is all derived
  // rules, Netrunner): a row {fields: ["legality"], helper: "derivedlegality", when: "always"}
  derivedlegality: function(v, data) {
    var all = [].concat(v || []);
    cardderived(data, 'legality').forEach(function(n) {
      if(!all.some(function(x) { return selectplaintext(x) == selectplaintext(n); })) { all.push(n); }
    });
    return all.length ? templatesortlegality(all).map(legalitybugged).join(' &#149; ') : '&ndash;';
  },
  soultitle: function(v) { return soultitle(v); },
  makelinks: function(v) { return templatemakelinks(v); }
};
// a field the game's field list marks show: "hidden" (rarity on an LCG): no card row, search box or Table
// column, and ~fieldshown(field) is false in the master templates. Card or printing level alike.
function gamefieldhidden(field, db) {
  return (gamehidden[db || database] || []).includes(String(field).replace(/^printing\./,''));
}
// a row without its hidden fields: the per-field options (wraps, joins, helpers, seps) follow the fields kept
function gamerowshown(r) {
  if(!r.fields.some(function(f) { return gamefieldhidden(f); })) { return r; }
  var keep = r.fields.map(function(f, i) { return gamefieldhidden(f) ? -1 : i; }).filter(function(i) { return i >= 0; });
  var out = Object.assign({}, r, {fields: keep.map(function(i) { return r.fields[i]; })});
  ['wraps','joins','helpers'].forEach(function(k) { if(r[k]) { out[k] = keep.map(function(i) { return r[k][i]; }); } });
  if(r.seps) { out.seps = keep.slice(1).map(function(i) { return r.seps[i-1]; }); }
  if(r.labelfields) { out.labelfields = r.labelfields.filter(function(f) { return !gamefieldhidden(f); }); }
  if(Array.isArray(r.when)) {
    out.when = r.when.filter(function(f) { return !gamefieldhidden(f); });
    if(!out.when.length) { out.when = 'any'; }
  }
  else if(r.when && !['any','all','always'].includes(r.when) && gamefieldhidden(r.when)) { out.when = 'any'; }
  return out;
}
function gamerow(data, r) {
  r = gamerowshown(r);
  if(!r.fields.length) { return r.else ? gamerow(data, r.else) : ''; }
  var has = function(f) { return templatehasval(data[f]); };
  var when = r.when || 'any';
  var show = when == 'always' || (Array.isArray(when) ? when.some(has) :
      when == 'any' ? r.fields.some(has) : when == 'all' ? r.fields.every(has) : has(when));
  if(!show) {
    return r.else ? gamerow(data, r.else) : '';
  }
  var lab = labels[database] || {};
  if(r.valuelabels) {
    // each field with a value, as "value label" (Dune's talents: "2 Battle")
    var items = r.fields.filter(has).map(function(f) {
      return [].concat(data[f]).join(',')+' '+(lab['short'+f] !== undefined ? lab['short'+f] : f);
    });
    return '<dt>'+(r.label !== undefined ? r.label : '')+'</dt><dd>'+items.join(r.sep !== undefined ? r.sep : ' ')+'</dd>';
  }
  if(r.concat) {
    var list = templateconcatarrays.apply(null, r.fields.map(function(f) { return data[f]; }));
    var cv = list.join(r.join !== undefined ? r.join : ',');
    if(r.wrap) { cv = '<span class="'+r.wrap+'">'+cv+'</span>'; }
    var cl = r.label !== undefined ? r.label :
        (r.labelfields || r.fields).map(function(f) { return lab['short'+f] !== undefined ? lab['short'+f] : f; }).join('/<wbr>');
    return r.label === false ? cv+'<br />' : '<dt>'+cl+'</dt><dd'+(r.ddclass ? ' class="'+r.ddclass+'"' : '')+'>'+cv+'</dd>';
  }
  var vals = r.fields.map(function(f, i) {
    var v = data[f];
    var helper = r.helpers ? r.helpers[i] : r.helper;
    var join = r.joins && r.joins[i] !== undefined ? r.joins[i] : r.join;
    if(helper) {
      v = templatehasval(v) || !r.helpers ? gamerowhelpers[helper](v, data) : '';
    } else {
      // every clan shown gets its mon (game config clanmons)
      if(f == 'clan' && templatehasval(v)) { v = [].concat(v).map(clanmonned); }
      v = (v === undefined || v === null) ? '' : v === true ? 'Yes' :
          (Array.isArray(v) ? v.join(join !== undefined ? join : ',') : String(v));
    }
    if(r.suffix && v !== '') {
      v += '<span class="rowsuffix">'+(r.suffix === true ? '' : r.suffix)+(lab['short'+f] !== undefined ? lab['short'+f] : f)+'</span>';
    }
    if(r.prefix && i == 0) { v = r.prefix+v; }
    var cls = r.wraps && r.wraps[i];
    return cls ? '<span class="'+cls+'">'+v+'</span>' : v;
  });
  var v = r.seps ? vals.map(function(x, i) { return (i ? r.seps[i-1] : '')+x; }).join('') :
      vals.join(r.sep !== undefined ? r.sep : ' ');
  if(r.wrap) { v = '<span class="'+r.wrap+'">'+v+'</span>'; }
  if(r.label === false) { return v+'<br />'; }
  var label = r.label !== undefined ? r.label :
      (r.labelfields || r.fields).map(function(f) { return lab['short'+f] !== undefined ? lab['short'+f] : f; }).join('/<wbr>');
  return '<dt>'+label+'</dt><dd'+(r.ddclass ? ' class="'+r.ddclass+'"' : '')+'>'+v+'</dd>';
}

// split: a view or size button's tap, whose search redraw may take two tasks (dosearch)
function activatetemplate(type,template,split) {
  templates[database]['active'][type] = template;
  // a card or visual template sets that view's size toggle
  if(['card','visual'].includes(template.replace(/-premium$/,'')) && type in largeview) {
	  largeview[type] = template.endsWith('-premium');
  }
  if(type == 'search') {
	  if( $('#lastsearchquery').val() ) {
	    searchdrawsplit = !!split;
	    try { dosearch(0); } finally { searchdrawsplit = false; }
	  }
  }
  if(type == 'list') {
	  if( $('#lastlistid').val() ) {
	    listdrawsplit = !!split;
	    try { renderlist(cache_thing("list",$("#lastlistid").val()).list.Items[0]); } finally { listdrawsplit = false; }
	  }
  }
  if(type == 'card') {
	  if( $("#lastcardid").val() ) {
	    docardid( $("#lastcardid").val(), lastcardprid(), cardqs());
	  }
  }
  updatemenubar(type);
}
// the result tab on screen: search, card, list, about, ...
function currentresulttab() {
  return resultviewid().replace(/^result/,'');
}
// the id of the result view on screen ('' for none). Read from the views' display, not jQuery's :visible, which measures
// each one: asked right after a view was shown or redrawn (showview, updateviewbuttons, pagetitle), that laid the whole
// page out inside the tap, several times over (INP: about a third of a phone's redraw, 2026-11-30)
function resultviewid() {
  var views = document.querySelectorAll('.ui-layout-center div[id^=result]');
  for(var i = 0; i < views.length; i++) {
    if(views[i].parentElement.closest('div[id^=result]')) { continue; }   // a div inside a view isn't a view
    if(getComputedStyle(views[i]).display != 'none') { return views[i].id; }
  }
  return '';
}
// which output the menubar template buttons drive: the search, card or list view on screen, else search
function viewbuttontype() {
  var tab = currentresulttab();
  return ['search','card','list'].includes(tab) ? tab : 'search';
}
// groups[database] or groups['*'] allows this operation (or every one, '*'): same rule as /update
function gamepermission(op) {
  var user = cache_thing("user","data");
  if(!(user && ("oracle" in user) && ("groups" in user.oracle[0]))) {
	  return false;
  }
  var groups = user.oracle[0].groups;
  return [database,'*'].some(function(g) { return Array.isArray(groups[g]) && (groups[g].includes('*') || groups[g].includes(op)); });
}
// any card-editing permission on this game (the groups list names the /update operations allowed)
function cardeditallowed() {
  return ['*','update','updateinstance','newinstance','removeinstance','remove','new'].some(gamepermission);
}
// full permissions on this game
function fullgamepermission() {
  return gamepermission('*');
}
// menubar template buttons: show the ones this game has for the view in play, highlight the active one.
// debug also needs full game permission and the debug tab itself on screen, and isn't offered on phones.
function updateviewbuttons() {
  if(document.documentElement.classList.contains('bootresults')) { return; } // the load's placeholder About (top of this file)
  var type = viewbuttontype();
  var available = templates[database]['available'];
  var active = (templates[database]['active'][type]||'').replace(/-premium$/,'');
  $("#templatebuttons button[data-template]").each(function() {
	  var key = $(this).data("template");
	  var show = available[key] !== undefined && available[key].places.includes(type);
	  if(key == 'debug') {
	    show = show && fullgamepermission() && currentresulttab() == type && !narrowscreen();
	  }
	  $(this).toggle(show).toggleClass("searchviewactive", key == active);
  });
  // about, help, admin have no formats: hide the whole format/size/sort group there.
  // The directory has its own view buttons and sort (updatedirbuttons), in place of the search ones.
  var tab = currentresulttab();
  var formatview = ['search','card','list'].includes(tab);
  if(tab == 'dir' || tab == 'public') {
    $("#templatebuttons button[data-template]").hide();
  }
  $(".artphotobutton").show();     // the photo features: for everyone; photochooser says how to get access
  $(".sortbuttons").not(".dirsortbuttons").toggle(formatview && type == 'search'); // sort only applies to search results
  updatesizebuttons();
  if(tab == 'dir' || tab == 'public') {
    $("#sizebuttons").hide();
  }
  updatedirbuttons();
  updatepublicbuttons();
  $("#templatebuttons").toggle($("#templatebuttons button").filter(function() { return this.style.display != 'none'; }).length > 0);
  // the whole block, unless nothing in it is shown (a game's card page without a large view): no empty box, no line of its own
  var anyshown = $('#templatebuttons, #sizebuttons, li.sortbuttons').filter(function() { return this.style.display != 'none'; }).length > 0;
  $(".searchviewbuttons").toggle((formatview || tab == 'dir' || tab == 'public') && anyshown);
}
// menubar template button: switch the view in play; visual follows the size toggle.
// debug toggles: a second click goes back to the template it replaced (the Card tab has no other button)
var debugprevious = {};
function viewbutton(template) {
  var type = viewbuttontype();
  var active = templates[database]['active'][type];
  if(template == 'debug') {
	  if(active == 'debug') {
	    template = debugprevious[type] || templates[database]['default'][type];
	  } else {
	    debugprevious[type] = active;
	  }
  }
  if(template == 'visual' && largeview[type] && templates[database]['available']['visual-premium']) {
	  template = 'visual-premium';
  }
  var lit = template.replace(/-premium$/,'');
  $("#templatebuttons button[data-template]").each(function() { $(this).toggleClass("searchviewactive", $(this).data("template") == lit); });
  afterpaint(function() { activatetemplate(type,template,true); });   // redrawing the results is the slow part (INP)
}
// saved view defaults: users.settings[database] = {search, card, list, sort, sortdir, sortmode, mobile: {same keys}}, saved via /user?settings=
// (settings[database].folders, the directory folders, shares the object: saves here keep it)
// (the API stores any small object; sizes come from the templates, an older saved `large` is ignored)
// phones save and read their own set under `mobile`, so they can use a different view than desktop.
function viewdefaults() {
  var saved = savedgamesettings();
  if(saved && narrowscreen()) {
	  saved = saved['mobile'] || null;
  }
  return saved;
}
// everything saved for this game, desktop and mobile
function savedgamesettings() {
  var user = cache_thing("user","data");
  if(!(user && ("oracle" in user) && user.oracle[0].settings && user.oracle[0].settings[database])) {
	  return null;
  }
  return user.oracle[0].settings[database];
}
// apply saved defaults: they become the game's defaults (so templates still loading pick them up),
// and views already loaded switch now (only the tab on screen re-renders)
function applyviewdefaults() {
  var saved = viewdefaults();
  if(!saved) {
	  return;
  }
  var sortchanged = applysortdefault();
  var searchrendered = false;
  var available = templates[database]['available'];
  for (type of ['search','card','list']) {
	  var key = saved[type];
	  if(!key || available[key] === undefined || !available[key].places.includes(type)) {
	    continue;
	  }
	  templates[database]['default'][type] = key;
	  if(['card','visual'].includes(key.replace(/-premium$/,''))) {
	    largeview[type] = key.endsWith('-premium');
	  }
	  if(templates[database]['compiled'][key] === undefined || templates[database]['active'][type] == key) {
	    continue;
	  }
	  if(currentresulttab() == type) {
	    activatetemplate(type,key);
	    searchrendered = searchrendered || type == 'search';
	  } else {
	    templates[database]['active'][type] = key;
	  }
  }
  if(sortchanged && !searchrendered && currentresulttab() == 'search' && $('#lastsearchquery').val()) {
	  dosearch(0);
  }
  updatemenubar('search');
}
// saved search sort: only a sort this game offers; returns true if it changed the current sort
function applysortdefault() {
  var saved = viewdefaults();
  if(!saved || !saved.sort || !searchsorts[database] || !(saved.sort in searchsorts[database])) {
	  return false;
  }
  var dir = (saved.sortdir == 'desc') ? 'desc' : 'asc';
  var mode = (saved.sortmode in sortmodes) ? saved.sortmode : Object.keys(sortmodes)[0];
  if(templates[database]['sort']['search'] == saved.sort && templates[database]['sortdir'] && templates[database]['sortdir']['search'] == dir &&
     templates[database]['sortmode'] && templates[database]['sortmode']['search'] == mode) {
	  return false;
  }
  templates[database]['sort']['search'] = saved.sort;
  templates[database]['sortdir'] = templates[database]['sortdir'] || {};
  templates[database]['sortdir']['search'] = dir;
  templates[database]['sortmode'] = templates[database]['sortmode'] || {};
  templates[database]['sortmode']['search'] = mode;
  return true;
}
// save one part (search, card, list, sort) or 'all' as this game's default, merged into what's already saved
function saveviewdefaults(part='all',el=null) {
  var active = templates[database]['active'];
  var gamesettings = Object.assign({}, savedgamesettings() || {});
  var settings = Object.assign({}, viewdefaults() || {});
  delete settings['large']; // older saves; sizes come from the templates now
  if(part == 'all' || part == 'sort') {
	  settings['sort'] = templates[database]['sort']['search'];
	  settings['sortdir'] = templates[database]['sortdir']['search'];
	  settings['sortmode'] = templates[database]['sortmode']['search'];
  }
  for (type of ['search','card','list']) {
	  if(part == 'all' || part == type) {
	    // debug is a temporary toggle: save what it replaced
	    settings[type] = (active[type] == 'debug') ? (debugprevious[type] || templates[database]['default'][type]) : active[type];
	  }
  }
  if(narrowscreen()) {
	  gamesettings['mobile'] = settings;
  } else {
	  settings['mobile'] = gamesettings['mobile']; // keep the phone's set (dropped by JSON if there isn't one)
	  gamesettings = settings;
  }
  $.ajax({
	  type: 'GET',
	  url: apiuri+"/user?database="+database+"&settings="+encodeURIComponent(JSON.stringify(gamesettings)),
	  dataType: 'json',
	  beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
	  success: function(data) {
	    cache_thing("user","data",data);
	    var saved = viewdefaults();
	    if(!saved || Object.keys(settings).some(function(k) { return JSON.stringify(saved[k]) !== JSON.stringify(settings[k]); })) {
		    // an API without settings support answers like a plain /user
		    alert("Couldn't save view defaults");
		    return;
	    }
	    // no applyviewdefaults(): the screen already shows what was saved, and it would reset unsaved views
	    rendersettings();
	    if(el && !document.contains(el)) { // re-rendered: flash the new copy of the button
		    el = $('#settingsarea .saveviewdefaults[onclick*="\''+part+'\'"]')[0];
	    }
	    $(el).addClass('saved');
	    setTimeout(function() { $(el).removeClass('saved'); }, 2000);
	  },
	  error: function(error) { console.log("Save view defaults failed: "+JSON.stringify(error)); alert("Couldn't save view defaults"); }
  });
}
// a fresh tab uses the cached user; re-fetch it quietly and apply defaults if they changed elsewhere
function refreshviewdefaults() {
  var before = JSON.stringify(viewdefaults());
  $.ajax({
	  type: 'GET',
	  url: apiuri+"/user",
	  dataType: 'json',
	  beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
	  success: function(data) {
	    cache_thing("user","data",data);
	    if(JSON.stringify(viewdefaults()) != before) {
		    applyviewdefaults();
	    }
	    rendersavedsearches();
	    applysearchdefault();
	  },
	  error: function(error) { console.log("User refresh failed: "+JSON.stringify(error)); }
  });
}
// menubar size toggle, for the view in play only: Card Details <-> Card Large, or a search/list
// Visual Spoiler <-> Visual Spoiler - Large (other layouts keep the choice for the grid button).
// About/Directory/Help drive search without re-rendering it (dosearch would jump to the Search tab).
function setlargeview(large) {
  var type = viewbuttontype();
  // Card(L) draws the master only for supporters' tiers (imagetier): for anyone else it would look the same
  if(type == 'card' && large && !imagetier()) {
    return imagetierpitch('Large card view');
  }
  var available = templates[database]['available'];
  var active = templates[database]['active'];
  largeview[type] = large;
  var family = (type == 'card') ? 'card' : 'visual';
  var want = (large && available[family+'-premium'] && available[family+'-premium'].places.includes(type)) ? family+'-premium' : family;
  if((active[type]||'').replace(/-premium$/,'') == family && active[type] != want) {
	  if(currentresulttab() == type) {
	    // the button lights now, the redraw waits for the paint, as in viewbutton (INP: 310-380 ms on a phone at 10x CPU
	    // with 50 results, 2026-11-30). The template is set at once: a second tap, or a search, reads it
	    active[type] = want;
	    afterpaint(function() { if(active[type] == want) { activatetemplate(type,want,true); } });
	  } else {
	    active[type] = want;
	  }
  } else if(type == 'list' && active[type] == 'visual-deck' && currentresulttab() == type) {
	  // the Deck format has no -premium template: renderlist sizes it from largeview
	  afterpaint(function() { if(active[type] == 'visual-deck') { activatetemplate(type,'visual-deck'); } });
  }
  updatesizebuttons();
}
// size buttons follow the view in play; the group hides where the game has no large version,
// and on formats without one (Detailed, Simple List, Text). The Deck format (lists) follows the visual size.
function updatesizebuttons() {
  var type = viewbuttontype();
  var family = (type == 'card') ? 'card' : 'visual';
  var large = templates[database]['available'][family+'-premium'];
  var active = (templates[database]['active'][type]||'').replace(/-premium$/,'');
  var sized = active == family || (type == 'list' && active == 'visual-deck');
  $("#sizebuttons").toggle(large !== undefined && large.places.includes(type) && sized);
  $("#sizebuttons button[data-size]").each(function() {
	  $(this).toggleClass("searchviewactive", ($(this).data("size") == 'large') == largeview[type]);
  });
}
function getactivetemplate(type) {
    return templates[database]['compiled'][templates[database]['active'][type]];
}
function getactivetemplateoverride(type) {
  var t=templates[database]['available'][templates[database]['active'][type]];
  return t.override?t.override:{};
}
// refresh the menubar after a template or sort change: sort dropdown, view and size buttons
function updatemenubar(type) {
  if(type == 'search') {
	  $("#sortdropdown").html(sortdropdownitems(type));
  }
  updateviewbuttons();
}
function sortdropdownitems(type) {
  var sortdown = '';
  for (key in searchsorts[database]) {
	  sortdown += '<li'+(templates[database]['sort'][type] == key?' class="menuactive'+(templates[database]['sortdir'][type]&&templates[database]['sortdir'][type]=='desc'?' searchdesc"':'"'):'')+" onclick=\"changesort('"+type+"','"+encodeURI(key)+"');\">"+searchsorts[database][key]+'</li>';
  }
  sortdown += '<li class="menunone sortmodehead">Compare text</li>';
  for (mode in sortmodes) {
	  sortdown += '<li class="sortmodeitem'+(templates[database]['sortmode'][type] == mode?' menuactive':'')+'" onclick="changesortmode(\''+type+'\',\''+mode+'\');">'+sortmodes[mode]+'</li>';
  }
  return sortdown;
}
function changesort(type,key,rerender=true) {
    // need to change the actual sort value
    if(templates[database]['sort'][type] == decodeURI(key)) {
	// TODO: flip asc/desc here
	if(templates[database]['sortdir']['search'] == 'asc') {
	    templates[database]['sortdir']['search'] = 'desc';
	} else {
	    templates[database]['sortdir']['search'] = 'asc';
	}
    } else {
	templates[database]['sort'][type] = decodeURI(key);
	// the most played cards first
	templates[database]['sortdir']['search'] = decodeURI(key) == publicdeckssort ? 'desc' : 'asc';
    }
    // need to update menus
    updatemenubar(type);
    // need to re-render
    if(rerender) {
	dosearch(0);
    }
}
// a restored search (url, back/forward, game switch) sets the sort it was run with: never toggles like a menu click.
// dosearch sends a descending sort as the menu key with its first "asc" made "desc", so undo that here
function setsortfromrequest(sort,mode) {
  var dir = 'asc';
  if(!(sort in searchsorts[database]) && /"desc"/.test(sort)) {
	  var key = sort.replace(/"desc"/,'"asc"');
	  if(key in searchsorts[database]) {
	    sort = key;
	    dir = 'desc';
	  }
  }
  templates[database]['sort']['search'] = sort;
  templates[database]['sortdir']['search'] = dir;
  if(mode in sortmodes) {
	  templates[database]['sortmode']['search'] = mode;
  }
  updatemenubar('search');
}
function changesortmode(type,mode) {
  if(!(mode in sortmodes) || templates[database]['sortmode'][type] == mode) {
	  return;
  }
  templates[database]['sortmode'][type] = mode;
  updatemenubar(type);
  dosearch(0);
}


// ********************** STARTUP ************************8
// ootvversion (index.html) and version.json are stamped with the commit on deploy. A tab
// left open across a deploy still runs the old code, so when it comes back into view
// (or every 30 minutes) check version.json and offer a reload if a newer deploy is live.
// an index.html cached from before versioning doesn't define it; that page then loads
// this file unversioned, so fall back rather than throw on every runtime load
var ootvversion = (typeof ootvversion !== 'undefined') ? ootvversion : 'dev';
var versionchecked = 0;
function checkversion() {
  if(ootvversion == 'dev' || $('#newversion').is(':visible') || Date.now() - versionchecked < 300000) return;
  versionchecked = Date.now();
  $.ajax({url: 'version.json', dataType: 'json', cache: false})
    .done(function(data) {
      if(data.version && data.version != ootvversion) $('#newversion').show();
    });
}
// Admin pages and their addresses: #admin=<page>, #admin=<tab>, #admindoc=<name of docs/admin/*.md> (docs/admin/admin-links.md).
// tab: the tab it's on; panel: the div it draws in; open(item): draws it; item: which ones an address may name (users: a uid)
// A loader calls adminpage() first, which puts its address in the address bar. The links in index.html name the page
// (data-adminpage, data-adminitem) and get their href here, so they can be copied or opened in a new tab.
var ADMINPAGES = {
  'new-card': {tab: 'data', open: function() { adminnewcard(); }},
  'mass-image-upload': {tab: 'data', panel: '#massimage', open: function() { loadmassimage(); }},
  'set-import': {tab: 'data', panel: '#setimport', open: function() { loadsetimport('setimportopen'); }},
  'artists': {tab: 'data', panel: '#artistsadmin', item: /^.{1,200}$/, open: function(item) { loadartistsadmin(item || undefined); }},
  'artist-check': {tab: 'data', panel: '#artcheck', open: function() { loadartcheck(); }},
  'fields': {tab: 'config', panel: '#fielddescs', item: /^shared$/, open: function(item) { loadfielddescs(item ? 'all' : undefined); }},
  'game-config': {tab: 'config', panel: '#gameconfigadmin', open: function() { loadgameconfigadmin('game'); }},
  'templates': {tab: 'config', panel: '#templatesadmin', open: function() { loadgameconfigadmin('templates'); }},
  'import-profiles': {tab: 'config', panel: '#importprofiles', open: function() { loadsetimport('importprofilesopen'); }},
  'discord': {tab: 'config', panel: '#discordadmin', open: function() { loaddiscord(); }},
  'limits': {tab: 'config', panel: '#limitsadmin', open: function() { loadlimitsadmin(); }},
  'update-log': {tab: 'audit', panel: '#updatelogpage', open: function() { loadupdatelogpage(); }},
  'login-log': {tab: 'audit', panel: '#loginlog', open: function() { loadloginlog(); }},
  'usage': {tab: 'audit', panel: '#usageadmin', open: function() { loadusageadmin(); }},
  'patreon': {tab: 'audit', panel: '#patreonadmin', open: function() { loadpatreonadmin(); }},
  'users': {tab: 'audit', panel: '#useradmin', item: /^\d{1,20}$/, open: function(item) { loaduseradmin(item); }},
  'audit-log': {tab: 'audit', panel: '#auditlogadmin', item: /^(list|user)-\d{1,20}$/, open: function(item) { loadauditlogadmin(item ? item.replace('-','#') : undefined); }},
  'docs': {tab: 'docs', panel: '#admindoc', item: /^[\w-]{1,60}$/, open: function(item) { loadadmindoc(item); }}
};
var ADMINTABS = ['data','config','audit','docs'];
// the tab showing, and the page last opened (one at a time: every loader empties the others' panels)
var admintab = 'data';
var adminstate = {page: null, item: null};
function showadmintab(key) {
  admintab = key;
  $('#resultadmin [data-admintab]').each(function() {
    var on = $(this).attr('data-admintab') == key;
    if($(this).is('button')) {
      $(this).toggleClass('settingstabactive', on).attr('aria-selected', on ? 'true' : 'false');
    } else {
      $(this).toggle(on);
    }
  });
  $('#resultadmin a[data-adminpage]').each(function() {
    $(this).attr('href', statehash({view: 'admin', page: $(this).attr('data-adminpage'), item: $(this).attr('data-adminitem') || null}));
  });
}
// a tab clicked: its address, or its open page's
function admintabclick(key) {
  showadmintab(key);
  seturl(viewstate('admin'));
}
// a page is being opened: its tab, its address, and the Admin view when something else is showing
function adminpage(page, item) {
  var known = item !== undefined && item !== null && ADMINPAGES[page].item && ADMINPAGES[page].item.test(String(item));
  if(page != adminstate.page) { adminclear(); }
  adminstate = {page: page, item: known ? String(item) : null};
  admintab = ADMINPAGES[page].tab;
  // only its own panel shows: another page's answer arriving late draws out of sight
  Object.keys(ADMINPAGES).forEach(function(k) { if(ADMINPAGES[k].panel) { $(ADMINPAGES[k].panel).toggle(k == page); } });
  if(resultviewid() == 'resultadmin') {
    showadmintab(admintab);
    seturl(viewstate('admin'));
  } else {
    showview('resultadmin');
  }
}
// the open page moved to one of its items (a user, an artist, a log target), or back to none
function adminitem(page, item) {
  if(adminstate.page == page && resultviewid() == 'resultadmin') { adminpage(page, item); }
}
// parsehash()'s parts -> {tab, page, item}; anything unknown is the Data tab
function adminparse(m) {
  if(m.admindoc !== undefined) {
    return ADMINPAGES.docs.item.test(m.admindoc) ? {tab: 'docs', page: 'docs', item: m.admindoc} : {tab: 'docs'};
  }
  if(typeof m.admin != 'string') { return {tab: 'data'}; }
  if(ADMINTABS.includes(m.admin)) { return {tab: m.admin}; }
  if(!Object.prototype.hasOwnProperty.call(ADMINPAGES, m.admin)) { return {tab: 'data'}; }
  var p = ADMINPAGES[m.admin], item = null;
  try { item = decodeURIComponent(m.adminitem || ''); } catch(e) {}
  return {tab: p.tab, page: m.admin, item: p.item && p.item.test(item || '') ? item : null};
}
// closes the open page (forms with work in progress are only hidden, as the loaders do)
function adminclear() {
  $('#loginlog, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin, #discordadmin, #admindoc, #updatelogpage, #fielddescs, #gameconfigadmin, #templatesadmin, #artistsadmin, #limitsadmin').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  adminstate = {page: null, item: null};
}
// what an address asks for (urlparser). The page already open is only shown again, so what was typed there stays
function adminrestore(s) {
  if(s.page && !(s.page == adminstate.page && (s.item || null) == adminstate.item)) {
    adminopen(s.page, s.item);
    return;
  }
  if(!s.page && adminstate.page && ADMINPAGES[adminstate.page].tab == s.tab) { adminclear(); }
  admintab = s.tab;
  showadmintab(s.tab);
  if(resultviewid() == 'resultadmin') { seturl(viewstate('admin'), true); } else { showview('resultadmin'); }
}
// opens a page. All but the documentation need the account: a link opened before it has loaded waits for it, and one
// opened logged out is kept across the login (adminwaitingopen)
var adminwaiting = null;
function adminopen(page, item) {
  adminwaiting = null;
  sessionStorage.removeItem('adminwaiting');
  var user = signedin() && cache_thing("user","data");
  if(page == 'docs' || (user && user.oracle && user.oracle[0])) {
    ADMINPAGES[page].open(item);
    return;
  }
  adminclear();
  adminpage(page, item);
  if(signedin()) {
    adminwaiting = {page: page, item: item};
  } else {
    sessionStorage.setItem('adminwaiting', JSON.stringify({game: database, page: page, item: item}));
  }
  var message = signedin() ? $('<p>').text('Loading your account...') :
    $('<p>').append($('<a href="">').text('Log in').on('click', function() { dologin(); return false; }), ' to open this page.');
  $(ADMINPAGES[page].panel || '#artistsadmin').show().empty().append(message);
}
// the account has loaded: the page waiting for it, unless they've gone somewhere else meanwhile
function adminwaitingopen() {
  var kept = null;
  try { kept = JSON.parse(sessionStorage.getItem('adminwaiting')); } catch(e) {}
  sessionStorage.removeItem('adminwaiting');
  var w = adminwaiting || (kept && kept.game == database && ADMINPAGES[kept.page] ? kept : null);
  adminwaiting = null;
  if(w && ['resultadmin','resultabout','resultsearch',''].includes(resultviewid()) && /^(#game=[^#]*)?(#admin(doc)?=.*)?$/.test(location.hash)) {
    adminopen(w.page, w.item);
  }
}
// a new card is a pop-up over the Data tab, so its address becomes the tab's; the editor needs the game's card structure
function adminnewcard(tries) {
  if(!tries) {
    adminclear();
    adminrestore({tab: 'data'});
  }
  if(!cache_thing("structuretemplate",database) && (tries || 0) < 40) {
    setTimeout(function() { adminnewcard((tries || 0) + 1); }, 250);
    return;
  }
  cardeditor(null,null);
}
$(document).on('click', '#resultadmin a[data-adminpage]', function(e) {
  if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) { return; }   // a new tab or window
  e.preventDefault();
  adminopen($(this).attr('data-adminpage'), $(this).attr('data-adminitem') || null);
});
// admin page: the live deploy (version.json, stamped by .github/stamp-version.sh) and when this
// browser cached each of this game's selects (refetched once older than selectmaxage).
function utcstamp(ms) {
  return new Date(ms).toISOString().replace('T',' ').replace(/\.\d+Z$/,' UTC');
}
function loadadmininfo() {
  var prefix = database+"_searchselecttime_";
  var store = (typeof(Storage) !== "undefined") ? window.localStorage : null;
  var keys = store ? Object.keys(store) : Object.keys(nolocalstore);
  var rows = keys.filter(function(k) { return k.indexOf(prefix) === 0; }).sort().map(function(k) {
    var t = JSON.parse(store ? store.getItem(k) : JSON.stringify(nolocalstore[k]));
    var age = Math.round((Date.now() - t) / 60000);
    return $('<tr>').append($('<td>').text(k.substr(prefix.length)),
                            $('<td>').text(t ? utcstamp(t) : 'no time'),
                            $('<td>').text(t ? age+' min ago'+(Date.now() - t >= selectmaxage ? ' (refetched on next use)' : '') : ''));
  });
  var html = $('<p class="admininfo-html">').text('Latest HTML update: loading...');
  var cached = rows.length ? $('<table>').append(rows) : $('<p>').text('No cached data for '+database+'.');
  $('#admininfo').empty().append(html, $('<p>').text('Cached data ('+database+', this browser):'), cached);
  $.ajax({url: 'version.json', dataType: 'json', cache: false})
    .done(function(data) {
      html.text('Latest HTML update: '+(data.timestamp || 'unknown')+' ('+data.version+')'+
                (ootvversion != 'dev' && data.version != ootvversion ? ' - this tab runs '+ootvversion+', reload to update' : ''));
    })
    .fail(function() {
      html.text('Latest HTML update: no version.json (not deployed: local copy)');
    });
}
document.addEventListener('visibilitychange', function() {
  if(document.visibilityState == 'visible') checkversion();
});
setInterval(checkversion, 1800000);

// anonymous visitor count: a random id kept in localStorage, reported to /visit once per
// UTC day (oracle-all-visits; ootv-search scripts/visitors.sh). No IP or account is stored.
// Off locally so testing doesn't count.
function sendvisit() {
  if(ootvversion == 'dev') return;
  try {
    var vid = window.localStorage.getItem('ootv_vid');
    if(!vid) {
      vid = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            var r = Math.random() * 16 | 0;
            return (c == 'x' ? r : (r & 3 | 8)).toString(16);
          });
      window.localStorage.setItem('ootv_vid', vid);
    }
    var today = new Date().toISOString().slice(0, 10);
    if(window.localStorage.getItem('ootv_vidday') == today) return;
    window.localStorage.setItem('ootv_vidday', today);
    $.ajax({url: apiuri + '/visit', data: {vid: vid, game: database, li: auth && auth.isUserSignedIn() ? 1 : 0}});
  } catch(e) {}
}

// ********************** TAP SPEED REPORTS (INP) ************************
// Real-user Interaction to Next Paint: Google's phone INP fails in the field and lab runs can't say which tap
// is slow on real phones. When the page is hidden, one sendBeacon to /vitals (ootv-search routes/vitals.js;
// reading the reports: its CLAUDE.md "Tap speed reports") names the visit's slowest tap: what was tapped (tag,
// id, classes, data-view/-template/-size, aria-label, the onclick function), its delay / handler / paint split,
// the view and game, phone or not, the long animation frame's longest script, plus the visit's layout shift.
// No personal data: no user or visitor id (pid is random per page load), no search text, no URL or hash, no
// card or list ids (digit runs masked), no page text but a control's own aria-label. Chrome/Edge only (Event
// Timing interactionId); browsers without it send nothing (current Safari has it and reports, without the script fields). The observers run after the frame is shown, never inside a tap,
// and nothing here may throw into the page. Resent only when the worst tap or the shift total changed.
(function() {
  try {
    if(!window.PerformanceObserver || !window.PerformanceEventTiming || !('interactionId' in PerformanceEventTiming.prototype) || !navigator.sendBeacon) return;
    var worst = null, wframe = null, top = [], idmin = 0, idmax = 0, cls = 0, frames = [], sentsig = '', seq = 0, obs = [];
    var clsw = 0, win = 0, winstart = 0, winlast = 0, big = null;   // the worst 5 s window of shifts (Google's CLS), and the biggest single shift
    var pid = Math.random().toString(16).slice(2, 10);
    var short = function(s, n) { return String(s || '').replace(/\d{3,}/g, '#').slice(0, n); };
    var overlaps = function(f) { return worst && f.startTime < worst.start + worst.dur && f.startTime + f.duration > worst.start; };
    var frameinfo = function(f) {
      var s = (f.scripts || []).reduce(function(a, b) { return !a || b.duration > a.duration ? b : a; }, null);
      return {lf: Math.round(f.duration), sinv: s ? short(/:\/\//.test(s.invoker) ? String(s.invoker).split(/[?#]/)[0] : s.invoker, 60) : '', sfn: s ? short(s.sourceFunctionName, 40) : '',
              sdur: s ? Math.round(s.duration) : 0, sforced: s ? Math.round(s.forcedStyleAndLayoutDuration || 0) : 0};
    };
    var target = function(el) {   // resolved now: the node may be gone by the time the page is hidden
      var o = {};
      if(!el || !el.closest) return o;
      o.tag = el.tagName.toLowerCase(); o.id = short(el.id, 40); o.classes = short([].slice.call(el.classList, 0, 3).join(' '), 60);
      [['view', 'data-view'], ['tpl', 'data-template'], ['size', 'data-size'], ['aria', 'aria-label']].forEach(function(p) {
        var a = el.closest('['+p[1]+']'); if(a) o[p[0]] = short(a.getAttribute(p[1]), 40);
      });
      var c = el.closest('[onclick]'), m = c && /^\s*(?:return\s+)?([\w$.]+)\s*\(/.exec(c.getAttribute('onclick'));
      if(m) o.fn = m[1].slice(0, 40);
      return o;
    };
    var onevents = function(list) { try { list.getEntries().forEach(function(e) {
      var id = e.interactionId;
      if(!id) return;
      idmin = idmin ? Math.min(idmin, id) : id; idmax = Math.max(idmax, id);
      var t = top.filter(function(x) { return x.id == id; })[0];
      if(t) t.dur = Math.max(t.dur, e.duration); else top.push({id: id, dur: e.duration});
      top.sort(function(a, b) { return b.dur - a.dur; }); top.length = Math.min(top.length, 10);
      // the longest entry wins; of one tap's equally long entries, the one that ran handlers (pointerdown, click...)
      if(worst && (e.duration < worst.dur || (e.duration == worst.dur && !(worst.iid == id && e.processingEnd - e.processingStart > worst.proc)))) return;
      worst = Object.assign({iid: id, start: e.startTime, dur: e.duration, ev: e.name, at: Math.round(e.startTime), delay: Math.round(e.processingStart - e.startTime),
        proc: Math.round(e.processingEnd - e.processingStart), pres: Math.round(e.startTime + e.duration - e.processingEnd),
        tab: short(currentresulttab(), 24), game: short(database, 24)}, target(e.target));
      wframe = frames.filter(overlaps).sort(function(a, b) { return b.duration - a.duration; })[0] || null;
    }); } catch(x) {} };
    var onframes = function(list) { try { list.getEntries().forEach(function(f) {
      frames.push(f); if(frames.length > 20) frames.shift();
      if(overlaps(f) && (!wframe || f.duration > wframe.duration)) wframe = f;
    }); } catch(x) {} };
    var onshifts = function(list) { try { list.getEntries().forEach(function(s) {
      if(s.hadRecentInput) return;
      cls += s.value;
      // a window: shifts under 1 s apart, 5 s at most
      if(win && s.startTime - winlast < 1000 && s.startTime - winstart < 5000) win += s.value; else { win = s.value; winstart = s.startTime; }
      winlast = s.startTime; clsw = Math.max(clsw, win);
      if(big && s.value <= big.sv) return;
      // what moved: the source that covers the most (resolved now; a text node reports its element)
      var src = (s.sources || []).reduce(function(a, b) { var ar = function(r) { return r.width * r.height; }; return !a || ar(b.currentRect) > ar(a.currentRect) ? b : a; }, null);
      var el = src && src.node && (src.node.nodeType == 1 ? src.node : src.node.parentElement), t = target(el);
      big = {sv: Math.round(s.value * 10000) / 10000, sat: Math.round(s.startTime), sn: performance.interactionCount || 0, stab: short(currentresulttab(), 24),
        sy: src ? Math.round(src.currentRect.y - src.previousRect.y) : 0, stag: t.tag, sid: t.id, sclasses: t.classes};
    }); } catch(x) {} };
    var send = function() { try {
      obs.forEach(function(o) { o[1](o[0].takeRecords ? {getEntries: o[0].takeRecords.bind(o[0])} : {getEntries: function() { return []; }}); });
      var n = performance.interactionCount || (idmax ? Math.round((idmax - idmin) / 7) + 1 : 0);
      var inp = top.length ? top[Math.min(top.length - 1, Math.floor(n / 50))].dur : 0;
      var sig = (worst ? worst.dur : 0)+'|'+inp+'|'+cls.toFixed(4);
      if((!worst && cls < 0.0001) || sig == sentsig) return;
      sentsig = sig;
      var r = Object.assign({v: 2, seq: ++seq, pid: pid, ver: String(ootvversion).slice(0, 12), phone: narrowscreen(), mem: navigator.deviceMemory,
        cpu: navigator.hardwareConcurrency, n: n, inp: Math.round(inp), cls: Math.round(cls * 10000) / 10000, clsw: Math.round(clsw * 10000) / 10000}, big || {}, worst || {}, wframe ? frameinfo(wframe) : {});
      delete r.start; delete r.iid;
      navigator.sendBeacon(apiuri + '/vitals', JSON.stringify(r));
    } catch(x) {} };
    var observe = function(type, fn, opts) {
      if((PerformanceObserver.supportedEntryTypes || []).indexOf(type) < 0) return;
      var o = new PerformanceObserver(fn); o.observe(Object.assign({type: type, buffered: true}, opts)); obs.push([o, fn]);
    };
    observe('event', onevents, {durationThreshold: 40});
    observe('long-animation-frame', onframes);
    observe('layout-shift', onshifts);
    document.addEventListener('visibilitychange', function() { if(document.visibilityState == 'hidden') send(); });
    window.addEventListener('pagehide', send);
  } catch(e) {}
})();

$(document).ready(function(){
  if(isloginpopup()) {
    finishloginpopup();
    return;
  }
  // a game drawn from its structure config (/gameconfig) has it applied before anything else runs
  gameconfigload(database, startpage);
});

function startpage() {
  // TODO: doing double-load of lists when startup
  // per-game search state first: a cached login (a reload) runs the login callback below at once, and it needs these
  //TODO:  put some stuff in here into functions.   make sure order optimized.
  searchcache[database] = {
	  'data': {},    'querydata': {},    'querytotal': {},    'queryrequest': {}
  };
  templateactive[database] = {};
  
  templates[database]['sort']['search'] = Object.keys(searchsorts[database])[0];
  templates[database]['sortdir'] = {'search': 'asc'};
  templates[database]['sortmode'] = {'search': Object.keys(sortmodes)[0]};
  for(field in searchables[database]) {
	  if(typeof searchables[database][field] === "object") {
	    if(searchables[database][field].type == "select") {
		    var sort = [{}];
		    // TODO:   ASC / DESC - if selected when selected, just replace asc with desc... maybe do it inside dosearch on demand if desc is set?
		    // TODO: up/down arrow on ASC / DESC
		    sort[0][field.replace("printing.","printing")+'.keyword'] = {"order": "asc"};
		    searchsorts[database][JSON.stringify(sort)] = labels[database]['tag'+field.replace("printing.","")];
	    }
	    if(searchables[database][field].type == "numeric") {
		    var sort = [{}];
		    sort[0][field] = {"order": "asc"};
		    searchsorts[database][JSON.stringify(sort)] = labels[database]['tag'+field.replace("printing.","")];
	    }
	  }
  }
  searchsorts[database][publicdeckssort] = 'Public decks';

  auth = initCognitoSDK();
  var curUrl = window.location.href;
  if(curUrl.includes('#access_token=') || curUrl.includes('?code=') ) {
	  auth.parseCognitoWebResponse(curUrl);
  } else {
	  auth.parseCognitoWebResponse('');
  }
  if(signedin()) {
	  usercacheseed();
	  logincallback(auth.getSession());
  } else {
	  logoutcallback();
  }
  sendvisit();
  // load layout
  (function ($){
	  $.fn.selector = { split: function() { return ""; }};
  })(jQuery);
  
  $(".ui-layout-center div[id^=result]").hide(); // Hide all content
  showview('resultabout');
  $('body').toggleClass('gamenotpicked', gamenotpicked);
  
  // phones default search results to the Visual Spoiler, unless a saved phone default says otherwise
  if(narrowscreen() && templates[database]['available']['visual'] && !(viewdefaults() || {})['search']) {
	  templates[database]['default']['search'] = 'visual';
  }
  // and lists (shared deck links too) to the Simple List rather than the card images of the Deck view
  if(narrowscreen() && templates[database]['available']['list'] && !(viewdefaults() || {})['list']) {
	  templates[database]['default']['list'] = 'list';
  }
  
  // TODO: check for premium
  $.each(templates[database]['available'],function(key,val) {
	  console.log("initiating template load: "+key);
	  // the master templates come with the game config (all/templates); a premium view uses its base view's html
	  var base = (val.override && val.override.templatekey) ? gameconfig[database].templates.views[val.override.templatekey] : val;
	  templateloaded(key, val, base.html);
  });


  // Load selects
  $('#searchmiddle').html(searcherror['searchmiddle']);
  loadselectables(database);
  if(searchables[database]["quick"] !== undefined && searchables[database]["quick"] == false) {
	  $('#searchtop').html('');
  }

  if(!gamenotpicked) { loadupdates(database); }
  
  // Enter performs a search
  $('.searchinput').keypress(function(e){
    if((e.which && e.which == 13) || (e.keyCode && e.keyCode == 13)){
      dosearch();
      return false;
    } else {
      return true;
    }
  });
  
  // update "MORE" and load more when you hit page end
  $(window).scroll(scrollcheck);
  $(".ui-layout-center").scroll(scrollcheck);
  //    $(window).on("click",function() { alert(   $(window).scrollTop() + " > "+ ($(document).height() - $(window).height())); });
  
  $('.gameinfo-game').html(gamelogoimg(dbinfo[database].logo, database, dbinfo[database].name)+'<span class="gamename">&nbsp;'+dbinfo[database].name+'</span>');
  $('.gameinfo-gameshort').html(dbinfo[database].nameshort);
  $('.gameinfo-gamelogo15').html('<img src="gamelogos/15/'+dbinfo[database].logo+'" alt="'+gamelogoalt(dbinfo[database].name)+'">');
  
  urlready = true;
  urlparser();
  // phones start on the search form, unless the url asked for something (beyond the game)
  if(narrowscreen() && !gamenotpicked && !location.hash.replace(/#game=[^#]*/,'')) {
	  showviewkeepurl('resultsearch');
	  mobilesearchtoggle(true);
  }
  // all/games' order; a game missing from it (none should be) goes last
  (gamemenu || []).concat(Object.keys(dbinfo).filter(function(k) { return !(gamemenu || []).includes(k); }))
    .forEach(function(k) { if(dbinfo[k]) { addgametolist(k); } });
  homegamesdraw();
  

}

// a view's template html (from the game config): compile it, and make it active where
// it's the view's default
function templateloaded(key, val, contents) {
  $("#all_template").append('<script id="template-'+(val.generic?'':(database+"-"))+key+'" type="text/x-jsrender">'+contents+'</script>');
  templates[database]['compiled'][key] = templatesafe(database, key, (val.override && val.override.templatekey) || key,
    "#template-"+(val.generic?'':(database+"-"))+key);
  for (k of ['search','card','list']) {
    if(key == templates[database]['default'][k]) {
      templates[database]['active'][k] = key;
    }
  }
  for (type of templates[database]['available'][key].places) {
    updatemenubar(type);
  }
}

// A master template (all/templates) that doesn't compile, or throws while drawing, falls back to the newest
// earlier version of that view that compiles, with the pieces (partials) of the same version, from the item's
// history (GAME-TEMPLATES.md §2.6). A version with nothing different for the view is skipped. Admin →
// Templates refuses such a save, so this is the net for a template that only fails on some card. The views
// redraw once the history has come; site admins see which version is in use.
// The shared pieces the views include by id (tmpl="#template-card-top", ...; card-top, -middle, -bottom,
// textversion, textversionbutton, decklistcontrols) are all/templates partials, put in the page as <script>
// elements. JsRender keeps a template compiled per element, so a new element is a new template.
// suffix: an earlier version's copies for a fallback, beside the page's, their includes pointed at each other.
function templatepartials(parts, suffix) {
  suffix = suffix || '';
  Object.keys(parts || {}).forEach(function(name) {
    var p = parts[name];
    if(!p || typeof p.html != 'string') { return; }
    $('script#template-'+name+suffix).remove();
    var el = document.createElement('script');
    el.type = 'text/x-jsrender';
    el.id = 'template-'+name+suffix;
    el.text = suffix ? templatepartialrefs(p.html, parts, suffix) : p.html;
    document.getElementById('all_template').appendChild(el);
  });
}
// html with its includes of the pieces ("#template-card-top") pointed at the suffixed copies
function templatepartialrefs(html, parts, suffix) {
  Object.keys(parts || {}).forEach(function(name) {
    html = html.replace(new RegExp('([\'"])#template-'+name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')+'\\1', 'g'), '$1#template-'+name+suffix+'$1');
  });
  return html;
}

var templatefallbacks = {};   // [db][key] = {error, loading, tmpl, version}
var templatehistory = null;   // a promise of all/templates' history
function templatesafe(db, key, htmlkey, source) {
  var primary = null, error = null;
  try { primary = $.templates(source); } catch(e) { error = e; }
  var safe = {failed: !primary, render: function(data, ctx) {
    if(!safe.failed) {
      try { return primary.render(data, ctx); } catch(e) { error = e; safe.failed = true; }
    }
    var fb = templatefallback(db, key, htmlkey, error);
    if(fb.tmpl) {
      try { return templatefallbacknote(key, fb)+fb.tmpl.render(data, ctx); } catch(e) { console.log(['fallback template failed too', key, e]); }
    }
    return '<p class="templatefailed">This view could not be drawn'+(fb.loading ? '; trying an earlier version...' : '.')+
      (fullgamepermission() ? ' <b>'+htmlEncode(key)+': '+htmlEncode(templateerrtext(error))+'</b>' : '')+'</p>';
  }};
  return safe;
}
function templatefallback(db, key, htmlkey, error) {
  templatefallbacks[db] = templatefallbacks[db] || {};
  if(templatefallbacks[db][key]) { return templatefallbacks[db][key]; }
  var fb = templatefallbacks[db][key] = {error: error, loading: true};
  console.log(['template failed, looking for an earlier version', key, error]);
  templatehistory = templatehistory || Promise.resolve($.ajax({url: apiuri+'/structure?database=all&key=templates&history=1', dataType: 'json', cache: false}))
    .then(function(item) { return item.history || []; }).catch(function() { return []; });
  templatehistory.then(function(history) {
    var now = (gameconfig[db] || {}).templates || {};
    for(var h of history) {
      var old = h.old || {}, v = (old.views || {})[htmlkey];
      if(!v || typeof v.html != 'string') { continue; }
      // versions before the partials (v1, v2) had them in index.html: the current ones stand in
      var parts = old.partials || now.partials || {};
      if(v.html === ((now.views || {})[htmlkey] || {}).html && JSON.stringify(parts) === JSON.stringify(now.partials || {})) { continue; }
      var suffix = '-v'+(h.version - 1);
      try {
        templatepartials(parts, suffix);
        Object.keys(parts).forEach(function(name) { $.templates('#template-'+name+suffix); });
        fb.tmpl = $.templates(templatepartialrefs(v.html, parts, suffix));
        fb.version = h.version - 1;
        break;
      } catch(e) { /* that one fails too: older */ }
    }
    fb.loading = false;
    if(db != database) { return; }
    ['search','card','list'].forEach(function(type) {
      if(templates[db]['active'][type] == key && currentresulttab() == type) { activatetemplate(type, key); }
    });
  });
  return fb;
}
// for site admins, above the drawn view (not in the text exports): which version stands in
function templatefallbacknote(key, fb) {
  if(!fullgamepermission() || /^(text|pdf)/.test(key)) { return ''; }
  var now = ((gameconfig[database] || {}).templates || {}).version;
  return '<p class="templatefailed"><b>Template '+htmlEncode(key)+(now ? ' v'+now : '')+' failed ('+
    htmlEncode(templateerrtext(fb.error))+'): using v'+fb.version+'.</b> Fix it in Admin → Config → Templates.</p>';
}
// a template error as one line (JsRender's syntax errors carry the whole template after "in template:")
function templateerrtext(e) {
  return String(e && e.message || e).split(/,? in template:/)[0].replace(/\s+/g, ' ').trim();
}

// the search form's multiple selects, as Tom Select controls (the selects stay, hidden, and serialize as usual)
function tomselectify() {
  $('select.tomselect:not(.tomselected)').each(function() {
    var ts = new TomSelect(this, {
      plugins: ['remove_button', 'checkbox_options'],
      maxOptions: null,        // the default stops at 50: L5R has more sets than that
      refreshThrottle: 0,      // the default filters 300 ms late: a quick Enter would pick the old top option
      placeholder: 'Select',
      hidePlaceholder: true,
      onItemAdd: function() {   // a pick uses up what was typed to find it: Tom Select would leave "per" after Personality
        if(this.control_input.value) { this.setTextboxValue(''); this.refreshOptions(false); }
      },
      onDropdownOpen: function(dropdown) {   // room to the window's right edge: the dropdown's width rule in oracle.css
        tomselectwarm(this);
        dropdown.style.setProperty('--tsdropdownmax', (document.documentElement.clientWidth - this.wrapper.getBoundingClientRect().left - 8)+'px');
      }
    });
    // checkbox_options ticks a box only when it hears of a pick or unpick, and the rows are kept between drawings, so a box
    // could stay ticked with nothing picked: every drawing of the dropdown sets each row's box and "selected" from the picks
    ts.hook('after', 'refreshOptions', function() {
      ts.dropdown_content.querySelectorAll('.option[data-value]').forEach(function(o) {
        var on = ts.items.indexOf(o.dataset.value) > -1, box = o.querySelector('input.tomselect-checkbox');
        o.classList.toggle('selected', on);
        if(box) { box.checked = on; }
      });
    });
  });
}
// Tom Select builds its table of accented letters on the first search, on the page's first keystroke in any pulldown
// (430 ms on a phone at 10x CPU, 2026-11-30: INP). The first pulldown opened runs one search after its paint instead,
// before anyone has typed; nothing is drawn from it, and the next real search starts fresh
var tomselectwarmed = false;
function tomselectwarm(ts) {
  if(tomselectwarmed) { return; }
  tomselectwarmed = true;
  afterpaint(function() {
    try { ts.search('a'); ts.lastQuery = null; } catch(e) {}
  });
}
// before redrawing a select: takes its control away
function tomselectdrop(sel) {
  var el = $(sel)[0];
  if(el && el.tomselect) { el.tomselect.destroy(); }
}

// every other pulldown on the site, as a single-pick Tom Select you can type in: nothing has to ask for it. Any select that
// shows up (templates, admin pages) converts when it first scrolls into view, so a long list directory only pays for its
// visible rows. Stays a plain select: one with two options or fewer (nothing to search; it converts if it grows), `multiple`
// (tomselectify), `.notomselect`. The select stays, hidden, with its name, value and change event; code goes on using it:
// .val() is passed on below, new options and hide/show/disabled are picked up by the observers
// Tom Select moves a picked option to the end of its select, out of its optgroup: here it only picks it, so redraws keep the groups
if(typeof TomSelect != 'undefined') {
  TomSelect.define('tomselectkeeporder', function() {
    var ts = this;
    ts.hook('instead', 'updateOriginalInput', function(opts) {
      ts.input.value = ts.items.length ? ts.items[0] : '';
      if(ts.isSetup && !(opts && opts.silent)) { ts.trigger('change', ts.getValue()); }
    });
  });
}
// selects that came into view are converted after the paint, a few per task, so a tap that shows a view full of them (Public
// lists) isn't held up by building them (INP)
var tomselectqueue = [];
var tomselectseen = typeof IntersectionObserver != 'undefined' && new IntersectionObserver(function(entries) {
  entries.forEach(function(e) { if(e.isIntersecting && !tomselectqueue.includes(e.target)) { tomselectqueue.push(e.target); } });
  if(tomselectqueue.length) { afterpaint(tomselectdrain); }
});
function tomselectdrain() {
  var until = performance.now() + 30;
  while(tomselectqueue.length && performance.now() < until) { tomselectauto(tomselectqueue.shift()); }
  if(tomselectqueue.length) { setTimeout(tomselectdrain, 0); }
}
function tomselectsig(el) {
  return Array.prototype.map.call(el.options, function(o) { return o.value+'\u0001'+o.text+'\u0001'+o.disabled; }).join('\u0002');
}
function tomselectauto(el) {
  if(el.tomselect || !el.isConnected || el.options.length <= 2) { return; }   // too short now: tomselectwatch looks again if options come
  tomselectseen.unobserve(el);
  var width = el.offsetWidth, parent = el.parentElement, room = parent.clientWidth - parseFloat(getComputedStyle(parent).paddingLeft) - parseFloat(getComputedStyle(parent).paddingRight);
  var ts = new TomSelect(el, {
    plugins: ['no_backspace_delete','tomselectkeeporder'],
    allowEmptyOption: true,   // "Any type" and friends are real choices
    maxOptions: null,
    refreshThrottle: 0,
    lockOptgroupOrder: true,
    dropdownParent: 'body',   // list rows and dialogs clip anything inside them
    dropdownClass: 'ts-dropdown tomselectdrop',
    onType: function(str) { this.wrapper.classList.toggle('tomselecttyping', !!str); },   // the current pick stays in view until typing starts
    onDropdownClose: function() { this.wrapper.classList.remove('tomselecttyping'); },
    onDropdownOpen: function(dropdown) {   // as wide as its longest option, never past the window's right edge
      tomselectwarm(this);
      dropdown.style.minWidth = this.wrapper.offsetWidth+'px';
      dropdown.style.maxWidth = (document.documentElement.clientWidth - this.wrapper.getBoundingClientRect().left - 8)+'px';
    }
  });
  el.classList.add('tomselectauto');
  ts.wrapper.classList.add('tomselectsingle');
  if(el.closest('#publicform')) { ts.dropdown.classList.add('publicfacetdrop'); }   // publicfacetoptions: what's in the results stands out
  ts.wrapper.style.width = width >= room - 1 ? '100%' : width+'px';   // the size it had: the page's layout was made for it
  ['title','aria-label'].forEach(function(a) {
    if(el.hasAttribute(a)) { ts.wrapper.setAttribute(a, el.getAttribute(a)); }
  });
  ts.wrapper.addEventListener('click', function(e) { e.preventDefault(); });   // inside a <label>: it would focus the hidden select and close the dropdown
  el.tomselectsig = tomselectsig(el);
  var mirror = function() {
    ts.wrapper.style.display = el.style.display == 'none' ? 'none' : '';
    if(el.disabled != ts.isDisabled) { el.disabled ? ts.disable() : ts.enable(); }
  };
  mirror();
  el.tomselectattrs = new MutationObserver(mirror);
  el.tomselectattrs.observe(el, {attributes: true, attributeFilter: ['style','disabled']});
}
// options changed in code: redraw them, keeping the value
function tomselectrefresh(el) {
  var sig = tomselectsig(el);
  if(sig == el.tomselectsig) { return; }
  el.tomselectsig = sig;
  var value = el.value, ts = el.tomselect;
  ts.clearOptions();
  ts.sync();
  ts.setValue(value, true);
}
function tomselectwatch(el) {
  if(!el.multiple && !el.tomselect && !el.classList.contains('notomselect')) { tomselectseen.unobserve(el); tomselectseen.observe(el); }   // again: a repeat observe alone never reports
}
function tomselectforget(el) {
  if(el.isConnected) { return; }   // only moved
  tomselectseen.unobserve(el);
  if(el.tomselect && !el.multiple) {   // its listeners on document would stay behind
    el.tomselectattrs.disconnect();
    el.tomselect.destroy();
  }
}
if(typeof IntersectionObserver != 'undefined') {
  var tomselecthookset = $.valHooks.select.set;
  $.valHooks.select.set = function(el, value) {
    var r = tomselecthookset(el, value);
    if(el.tomselect && !el.multiple) {
      tomselectrefresh(el);
      el.tomselect.setValue(el.value, true);
    }
    return r;
  };
  $(function() {
    var each = function(node, fn) {
      if(node.nodeType != 1) { return; }
      if(node.tagName == 'SELECT') { fn(node); } else { node.querySelectorAll('select').forEach(fn); }
    };
    document.querySelectorAll('select').forEach(tomselectwatch);
    new MutationObserver(function(muts) {
      muts.forEach(function(m) {
        var inselect = m.target.closest && m.target.closest('select');
        if(inselect) {   // its options changed
          if(inselect.multiple) { return; }
          if(inselect.tomselect) { tomselectrefresh(inselect); } else { tomselectwatch(inselect); }
          return;
        }
        m.addedNodes.forEach(function(n) { each(n, tomselectwatch); });
        m.removedNodes.forEach(function(n) { each(n, tomselectforget); });
      });
    }).observe(document.documentElement, {childList: true, subtree: true});
    // a form reset moves the select's value, not Tom Select's; after it, so anything set straight after the reset counts
    document.addEventListener('reset', function(e) {
      setTimeout(function() {
        $(e.target).find('select.tomselectauto').each(function() { this.tomselect.setValue(this.value, true); });
      });
    });
    // dropdowns live on body: follow the control when something inside the page scrolls
    window.addEventListener('scroll', function() {
      document.querySelectorAll('.ts-wrapper.tomselectsingle.dropdown-active').forEach(function(w) {
        var el = w.previousElementSibling;
        if(el && el.tomselect) { el.tomselect.positionDropdown(); }
      });
    }, {capture: true, passive: true});
  });
}

function addgametolist(db) {
  var cls = (database == db ? ['menuactive'] : []).concat(gamepreviewonly.includes(db) ? ['gamepreviewonly'] : []);
  $('.gamelist').append('<li'+(cls.length ? ' class="'+cls.join(' ')+'"' : '')+'><a href="#game='+db+'" onclick="return gamepick(\''+db+'\',event);"'+
    (gamepreviewonly.includes(db) ? ' title="Preview only: not in the main site\'s menu yet"' : '')+'><img src="gamelogos/15/'+dbinfo[db].logo+'" alt="'+gamelogoalt(dbinfo[db].name)+'">&nbsp;'+dbinfo[db].name+
    (gamepreviewonly.includes(db) ? '<span class="gamepreviewtag">preview</span>' : '')+'</a></li>');
}


// ****************************** URL / HISTORY ******************************
// The address bar always says what's on screen, so reload, bookmarks and Back/Forward all land in the
// same place: #game=<g>, then one of
//   #search=<qs> | #cardid=N[,#cnprintingid=P] | #listid=N[,#share=<code>] | #publiclists=<qs> | #help=<topic>[,#helpsec=<id>] |
//   #admin=<tab or page>[,#adminitem=<id>] | #admindoc=<name> (ADMINPAGES) |
//   #view=<dir|public|help|settings|admin|search|card|list>
// (the About page is #game alone). Old links (no #game, #quicksearch=, #quicksearchtitle=) still work.
// seturl() is the only place that calls history.*: showview() calls it for every view switch.
var urlready = false;      // false until the page's own url has been read (startup draws don't add history)
var urlrestoring = null;   // view urlparser is drawing: its draw replaces the entry (canonical url) rather than adding one
var urlpendinglist = null; // a #listid link opened before the directory loaded (listinfocallback opens it)

// '#a=1,#b=2' -> {a: '1', b: '2'} (a repeated key gives an array)
function parsehash(hash) {
  hash = hashunescape(hash);
  var matches = hash.match(/#[^#]+/g);
  var matchstruct = {};
  var structpatt = /#(\w+)=?((?:[^,=#])+)?/;
  if(matches) {
    for(i=0;i<matches.length;i++) {
      var matchdetails = structpatt.test(matches[i]);
      if(typeof(matchstruct[RegExp.$1]) == "undefined") {
        matchstruct[RegExp.$1] = RegExp.$2;
      } else if(typeof(matchstruct[RegExp.$1]) == "object") {
        matchstruct[RegExp.$1].push(RegExp.$2);
      } else {
        var oldmatch = matchstruct[RegExp.$1];
        matchstruct[RegExp.$1] = new Array();
        matchstruct[RegExp.$1].push(oldmatch);
        matchstruct[RegExp.$1].push(RegExp.$2);
      }
    }
  }
  if(matchstruct.listid && /^[\w-]+$/.test(matchstruct.share || '')) {
    listsharecodes[matchstruct.listid] = matchstruct.share;
  }
  return matchstruct;
}
// a url hash -> the page it shows: {view, qs, cardid, prid, listid}
function hashstate(hash) {
  var m = parsehash(hash);
  if(m.search !== undefined) {
    return {view: 'search', qs: decodeURIComponent(m.search)};
  } else if(m.quicksearch !== undefined || m.quicksearchtitle !== undefined) {
    return {view: 'search', qs: null};
  } else if(m.cardid !== undefined) {
    return {view: 'card', cardid: m.cardid, prid: m.cnprintingid || null};
  } else if(m.listid !== undefined) {
    return {view: 'list', listid: m.listid};
  } else if(m.publiclists !== undefined) {
    return {view: 'public', pq: decodeURIComponent(m.publiclists)};
  } else if(m.rulebook !== undefined) {
    var mark = rulesmarkparse(m);
    return Object.assign({view: 'rules', book: m.rulebook, page: parseInt(m.page, 10) || (mark.find ? 0 : 1)}, mark);
  } else if(m.shelf !== undefined) {
    return {view: 'rules', shelf: m.shelf};
  } else if(m.help !== undefined) {
    return {view: 'help', topic: m.help, sec: m.helpsec || null};
  } else if(m.thread !== undefined) {
    return {view: 'messages', thread: m.thread};
  } else if(m.tradecard !== undefined) {
    return {view: 'trades', card: m.tradecard};
  } else if(m.admin !== undefined || m.admindoc !== undefined) {
    return Object.assign({view: 'admin'}, adminparse(m));
  } else if(m.view !== undefined) {
    return {view: m.view};
  }
  return {view: 'about'};
}
// the page -> its url hash (views without their content, e.g. the card view before any card, are #view=)
function statehash(state) {
  var h = '#game='+database;
  if(state.view == 'search' && state.qs) {
    return h+',#search='+encodeURIComponent(state.qs);
  } else if(state.view == 'card' && state.cardid) {
    return h+',#cardid='+state.cardid+(state.prid ? ',#cnprintingid='+state.prid : '');
  } else if(state.view == 'list' && state.listid) {
    return h+',#listid='+state.listid+(listsharecodes[state.listid] ? ',#share='+listsharecodes[state.listid] : '');
  } else if(state.view == 'public' && state.pq) {
    return h+',#publiclists='+encodeURIComponent(state.pq);
  } else if(state.view == 'rules' && state.book) {
    return h+',#rulebook='+state.book+(!state.sec && (state.page > 1 || (state.page == 1 && state.find)) ? ',#page='+state.page : '')+rulesmarkhash(state);
  } else if(state.view == 'rules' && state.shelf) {
    return h+',#shelf='+state.shelf;
  } else if(state.view == 'help' && state.topic) {
    return h+',#help='+state.topic+(state.sec ? ',#helpsec='+state.sec : '');
  } else if(state.view == 'messages' && state.thread) {
    return h+',#thread='+state.thread;
  } else if(state.view == 'trades' && state.card) {
    return h+',#tradecard='+state.card;
  } else if(state.view == 'admin' && state.page == 'docs') {
    return h+',#admindoc='+state.item;
  } else if(state.view == 'admin' && state.page) {
    return h+',#admin='+state.page+(state.item ? ',#adminitem='+encodeURIComponent(state.item) : '');
  } else if(state.view == 'admin' && state.tab && state.tab != 'data') {
    return h+',#admin='+state.tab;
  } else if(state.view == 'about') {
    return h;
  }
  return h+',#view='+state.view;
}
// what one of the result views shows now
function viewstate(view) {
  if(view == 'search') {
    return {view: view, qs: $('#lastsearchquery').val() || null};
  } else if(view == 'card') {
    // prid: the printing the card was opened on (search row, deck, printing link), not the default one
    return {view: view, cardid: $('#lastcardid').val() || null, prid: $('#lastcardid').data('prid') || null, qs: $('#lastcardid').data('qs') || null};
  } else if(view == 'list') {
    return {view: view, listid: $('#lastlistid').val() || null};
  } else if(view == 'public') {
    return {view: view, pq: lastpublicquery || null};
  } else if(view == 'admin') {
    // the open page, unless another tab was clicked since
    return adminstate.page && ADMINPAGES[adminstate.page].tab == admintab ? {view: view, tab: admintab, page: adminstate.page, item: adminstate.item} : {view: view, tab: admintab};
  } else if(view == 'help') {
    return {view: view, topic: helpstate.topic, sec: helpstate.sec};
  } else if(view == 'messages') {
    return {view: view, thread: msgstate.thread};
  } else if(view == 'trades') {
    return {view: view, card: tradestate.card};
  } else if(view == 'rules') {
    return {view: view, shelf: rulesstate.shelf, book: rulesstate.book, page: rulesstate.page, find: rulesstate.find, line: rulesstate.line, at: rulesstate.at, sec: rulesstate.sec};
  }
  return {view: view};
}
// point the address bar at state: a new history entry, or the current one when replace (redrawing the
// same view, e.g. card prev/next), when the url already says this, or when it's urlparser's draw
function seturl(state, replace=false) {
  if(!urlready) {
    return;
  }
  var restoring = urlrestoring;
  urlrestoring = null;
  var hash = statehash(state);
  if(statehash(hashstate(location.hash)) == hash || restoring == state.view) {
    replace = true;
  }
  if(replace) {
    history.replaceState(state, '', hash);
  } else {
    history.pushState(state, '', hash);
  }
}

// showview() without touching the url
function showviewkeepurl(view) {
  var ready = urlready;
  urlready = false;
  showview(view);
  urlready = ready;
}

// Back/Forward, and a hash typed in the address bar or set by a link (keyword links): draw what the url says
$(window).on('popstate', function (e) {
  console.log(['popstate',e.originalEvent.state,location.hash]);
  hashrepair();
  // phones: back/forward shows results or a card, so close the search panel; back to the blank start page opens it, as on load
  mobilesearchtoggle(narrowscreen() && !gamenotpicked && !location.hash.replace(/#game=[^#]*/,''));
  // no state: a link or a typed url, which keeps the form's filters (urlparser)
  urlparser(!e.originalEvent.state);
});

// Keyboard navigation inside a list of cards: the arrows, with or without Alt. Alt also works with focus on a link or
// button, and stops the browser's own Alt+Left/Right from going Back or Forward on top of the step. A card with no
// results to step through (opened from a link) leaves them to the browser. Alt in a form field is the browser's too.
$(document).on('keydown', function ( e ) {
    var altstep = e.altKey && (e.key == "ArrowRight" || e.key == "ArrowLeft") && !$(e.target).closest('input, select, textarea, [contenteditable=true]').length;
    if(e.target.nodeName=='BODY' || altstep) {
	// the card editor uses the arrows for its own instances (cardeditor.js), not the card behind it; nor does the
	// Larger image viewer, whose Escape closes only itself
	if($("#resultcard").is(":visible") && !($("#modal").hasClass("cardeditmodal") && $("#modal").is(":visible")) && !$("#cardzoom").hasClass("cardzoomon")) {
	    if(altstep && $("#cardnext").length) {
		e.preventDefault();
	    }
	    if(e.key == "ArrowRight") {
		$("#cardnext").click();
	    }
	    if(e.key == "ArrowLeft") {
		$("#cardprev").click();
	    }
	    if(e.key == "Escape") {
		$("#cardclose").click();
	    }
	}
	console.log(e);
    }
});

// Touch: a sideways swipe on the card view goes to the next (swipe left) or previous (swipe right) result,
// the same as the arrow keys. Passive, so a vertical drag still scrolls; skipped when pinch-zoomed, over a form
// field, inside something that scrolls sideways, or with the card editor or a modal open.
var cardswipe = null;
document.addEventListener('touchstart', function(e) {
    cardswipe = null;
    if(e.touches.length != 1 || !$("#resultcard").is(":visible") || $("#modal").is(":visible") || !gestureon('cardswipetouch')) {
	return;
    }
    if(window.visualViewport && window.visualViewport.scale > 1.05) {
	return;
    }
    var t = $(e.target);
    if(!t.closest('#resultcard').length || t.closest('input, select, textarea, [contenteditable=true]').length) {
	return;
    }
    for(var el = e.target; el && el.id != 'resultcard'; el = el.parentElement) {
	if(el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) {
	    return;
	}
    }
    cardswipe = {x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now()};
}, {passive: true});
document.addEventListener('touchcancel', function() { cardswipe = null; });
document.addEventListener('touchend', function(e) {
    var s = cardswipe;
    cardswipe = null;
    if(!s || e.touches.length || Date.now() - s.t > 800) {
	return;
    }
    var dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
    if(Math.abs(dx) >= 60 && Math.abs(dx) > 2*Math.abs(dy) && !String(window.getSelection() || '')) {
	// the first swipe with a card to go to asks first (gestureprompt)
	var to = $(dx < 0 ? "#cardnext" : "#cardprev");
	if(to.is(':visible')) {
	    gestureprompt('cardswipe', function() { to.click(); });
	} else {
	    to.click();
	}
    }
});

// filters a search link keeps from the form: format (legality), publisher, and the require_
// checkboxes (Paper only). Links from card fields only carry the field clicked.
var keptsearchfilters = /^(field_legality|field_printing_publisher|require_.*)$/;
// adds the form's kept filters to a search link's request (values of the same field are combined)
function keepsearchfilters(fdata) {
  var values = searchformvalues();
  for(var name in values) {
    if(!keptsearchfilters.test(name)) {
      continue;
    }
    var merged = [].concat(fdata[name] === undefined ? [] : fdata[name], values[name]).map(String);
    merged = merged.filter(function(v, i) { return merged.indexOf(v) == i; });
    fdata[name] = merged.length == 1 ? merged[0] : merged;
    var type = $('#searchform [name="'+name.replace(/^field_/,'type_')+'"]').val();
    if(name.startsWith('field_') && type) {
      fdata[name.replace(/^field_/,'type_')] = type;
    }
  }
}

// keepfilters: a search link (clicked, or typed in the address bar) keeps the form's kept filters.
// Page loads and back/forward to a search show that search as it was.
function urlparser(keepfilters=false) {
  // Load bookmarks / shared urls
  var matchstruct = parsehash(location.hash);
  var hstate = history.state || {};
  urlrestoring = null;
  console.log(['matchstruct',matchstruct]);
  if(typeof(matchstruct["game"]) != "undefined") {
    if((matchstruct["game"] != database) && (matchstruct["game"] != "")) {
      cache_session("database",matchstruct["game"]);
      sessionStorage.setItem("tabgame",matchstruct["game"]);
      location.reload();
      return;
    }
  }
  if(typeof(matchstruct["quicksearch"]) != "undefined") {
    console.log("detected quicksearch");
    $("input#qs").val(decodeURIComponent(matchstruct["quicksearch"]));
    urlrestoring = 'search';
    dosearch(0,false,true);
  } else if(typeof(matchstruct["quicksearchtitle"]) != "undefined") {
    console.log("detected quicksearchtitle");
    $("input#field_title").val(decodeURIComponent(matchstruct["quicksearchtitle"]));
    urlrestoring = 'search';
    dosearch(0,false,true);
  } else if(typeof(matchstruct["cardid"]) != "undefined") {
	  console.log("detected card in URL");
	  var cardid = matchstruct["cardid"];
	  var prid = typeof(matchstruct['cnprintingid']) != 'undefined' ? matchstruct['cnprintingid'] : null;
	  // the search it was opened from (prev/next) is kept in the history entry, not the url
	  var qs = hstate.cardid == cardid ? hstate.qs || null : null;
	  if($('#lastcardid').val() == cardid && String($('#lastcardid').data('prid') || '') == String(prid || '')) {
	    showcard();   // already drawn
	  } else {
	    urlrestoring = 'card';
	    if(cache_card_is(cardid)) {
	      docardid(cardid,prid,qs);
	    } else {
	      cardfetch(cardid,prid,qs);
	    }
	  }
  } else if(typeof(matchstruct['listid']) != 'undefined') {
	  console.log(["detected list in URL",matchstruct['listid']]);
	  urlrestoring = 'list';
	  if($('#lastlistid').val() == matchstruct['listid'] && cache_thing("list",matchstruct['listid'])) {
	    showlist();   // already drawn
	  } else if(cache_thing("user","data")) {
	    listloading();
	    listinfo(matchstruct['listid'],true);
	  } else if(signedin()) {
	    listloading();
	    urlpendinglist = matchstruct['listid'];   // opened by listinfocallback once the directory loads
	  } else {
	    listloading();
	    listinfo(matchstruct['listid'],true);   // logged out: a public list, read only (listrequest)
	  }
  } else if(typeof(matchstruct['publiclists']) != 'undefined') {
	  var pq = decodeURIComponent(matchstruct['publiclists']);
	  urlrestoring = 'public';
	  if(pq !== lastpublicquery) {
	    publicsearch(0, pq.replace(/(^|&)page=\d+/,''), true);
	  }
	  showviewkeepurl('resultpublic');
  } else if(typeof(matchstruct['rulebook']) != 'undefined') {
	  var rulesmark = rulesmarkparse(matchstruct);
	  rulesstate.book = matchstruct['rulebook'];
	  rulesstate.page = rulesmark.sec ? 0 : parseInt(matchstruct['page'], 10) || (rulesmark.find ? 0 : 1);
	  Object.assign(rulesstate, rulesmark);
	  urlrestoring = 'rules';
	  rulesshowview();
  } else if(typeof(matchstruct['shelf']) != 'undefined') {
	  rulesstate.book = null;
	  rulesstate.shelf = matchstruct['shelf'];
	  urlrestoring = 'rules';
	  rulesshowview();
  } else if(typeof(matchstruct['help']) != 'undefined') {
	  helpstate = {topic: matchstruct['help'], sec: matchstruct['helpsec'] || null};
	  urlrestoring = 'help';
	  helpshowview();
  } else if(typeof(matchstruct['talk']) != 'undefined') {
	  // a talk link (trade.js talktake): kept across the login, then the inbox connects and opens the conversation
	  if(/^\d+-[0-9a-f]{24}$/.test(matchstruct['talk'])) sessionStorage.setItem('talkpending', matchstruct['talk']);
	  msgstate = {thread: null, other: null, othername: null, context: null};
	  urlrestoring = 'messages';
	  tradeviewshow('resultmessages');
  } else if(typeof(matchstruct['thread']) != 'undefined') {
	  msgstate = {thread: matchstruct['thread'], other: null, othername: null, context: null};
	  urlrestoring = 'messages';
	  tradeviewshow('resultmessages');
  } else if(typeof(matchstruct['tradecard']) != 'undefined') {
	  tradestate.card = parseInt(matchstruct['tradecard'], 10) || null;
	  urlrestoring = 'trades';
	  tradeviewshow('resulttrades');
  } else if(typeof(matchstruct['admin']) != 'undefined' || typeof(matchstruct['admindoc']) != 'undefined' || matchstruct['view'] == 'admin') {
	  urlrestoring = 'admin';
	  adminrestore(adminparse(matchstruct));
  } else if(typeof(matchstruct['view']) != 'undefined') {
	  if(matchstruct['view'] == 'messages' || matchstruct['view'] == 'trades') {
	    if(matchstruct['view'] == 'messages') msgstate = {thread: null, other: null, othername: null, context: null};
	    else tradestate.card = null;
	    urlrestoring = matchstruct['view'];
	    tradeviewshow('result'+matchstruct['view']);
	  } else if(matchstruct['view'] == 'help') {
	    helpstate = {topic: null, sec: null};
	    urlrestoring = 'help';
	    helpshowview();
	  } else if(matchstruct['view'] == 'rules') {
	    rulesstate.book = null;
	    rulesstate.shelf = '';
	    urlrestoring = 'rules';
	    rulesshowview();
	  } else if(matchstruct['view'] == 'settings') {
	    showsettings();
	  } else if($('#result'+matchstruct['view']).length) {
	    showview('result'+matchstruct['view']);
	  }
  } else if(typeof(matchstruct['search']) != 'undefined' && !keepfilters && decodeURIComponent(matchstruct['search']) == $('#lastsearchquery').val()) {
	  showsearch();   // already drawn
  } else if(typeof(matchstruct['search']) != 'undefined') {
	  console.log(["detected search in URL",matchstruct['search']]);
	  urlrestoring = 'search';
	  fdata = renamedsearchfields(uri2json(decodeURIComponent(matchstruct['search'])));
	  if(keepfilters) {
	    keepsearchfilters(fdata);
	  }
	  // the form shows exactly what's searched: cleared, then filled from the url (and the kept filters)
	  if($('#selectsloaded').length) {
	    fillsearchform(fdata);
	  } else {
	    populatecallback.push(function() {fillsearchform(fdata);});
	  }
	  if('sort' in fdata) {
	    setsortfromrequest(fdata['sort'], fdata['sortmode']);
	  }
	  dosearch(0,fdata);
  } else {
    // nothing asked for: the start page (phones: the search form), left as the blank url it is
    showviewkeepurl(narrowscreen() && !gamenotpicked ? 'resultsearch' : 'resultabout');
  }
}

// this builds the search form after all 'select' data is loaded
function initializeform(db) {
  var fdata = $.map(searchables[db],function( value,key ) {
	  console.log(["initialize form: ",key,value]);
	  if(key == "quick") { return ''; }
	  if(value.type == "hidden") { return ''; }
	  var cls = [value.advanced?'advanced':'', value.maint?'maintonly':''].filter(c => c).join(' ');
	  cls = cls ? ' class="'+cls+'"' : '';
	  if(value.type == "require") {
	    // a checkbox that sends require_<field>=<value>: ANDed with the rest of the search,
	    // including the field's own select (ootv-search routes/search.js)
	    var rname = 'require_'+value.field.replace("printing.","printing_");
	    return '<dt'+cls+'>'+labels[db]["short"+key]+'</dt><dd'+cls+'>'+
	      '<label><input type="checkbox" id="'+rname+'" name="'+rname+'" value="'+value.value+'"> '+labels[db]["tag"+key]+'</label></dd>';
	  }
	  var nound = key.replace("printing.","printing_");
	  var nop = key.replace("printing.","").replace("card",'');
	  var ret = '<input type="hidden" name="type_'+nound+'" value="'+value.type+'">'+
	      '<dt'+cls+'>'+labels[db]["short"+nop]+'</dt><dd'+cls+'>';
	  switch(value.type) {
	  case "text":
	    ret += '<input type="text" id="field_'+nound+'" name="field_'+nound+'">';
	    break;
	  case "exists":
	    ret += '<input type="checkbox" id="field_'+nound+'" name="field_'+nound+'" value=1>';
	    break;
	  case "keyword":
	    ret += '<input type="text" id="field_'+nound+'" name="field_'+nound+'">';
	    break;
	  case 'numeric':
	    ret += '<input class="searchnumeric" type="text" size="2" name="field_lower_'+nound+'">&nbsp;to&nbsp;<input class="searchnumeric" type="text" size="2" name="field_upper_'+nound+'">';
	    break;
	  case 'select':
	    ret += selectfield(db,key);
	    break;
	  case 'foil':
	    ret += foilselect(nound);
	    break;
	  }
	  return ret+'</dd>'
  });
  //console.log(["forms initialized",fdata]);
  $('#searchmiddle').html(fdata.join("\n"));
  $('#searchmiddle').append('<input type="hidden" name="selectsloaded" id="selectsloaded" value="1">');
  while (populatecallback.length){
	  populatecallback.shift().call();
  }
  tomselectify();
  $('dd.advanced').hide();
  $('dt.advanced').hide();
  advancedshown = false;
  showmaintonly();
  rendersavedsearches();
  applysearchdefault();
}

// the Foil search (type "foil", every game; ootv-search routes/search.js): fixed choices, ORed
var foilsearch = [['any', 'Any foil'], ['foil', 'Foil only'], ['both', 'Regular and foil'], ['none', 'Not foil']];
function foilselect(nound) {
  return '<select class="tomselect" multiple id="field_'+nound+'" name="field_'+nound+'">'+
    foilsearch.map(function(o) { return '<option value="'+o[0]+'">'+o[1]+'</option>'; }).join('')+'</select>';
}
// a search form select, from the cached values
function selectfield(db,key) {
  var nound = key.replace("printing.","printing_");
  if(searchables[db][key]['sub'] !== undefined) {
    var noundsub = searchables[db][key]['sub'].replace("printing.","printing_");
    var sel = cache_select(key);
    return makeselectarray([''].
                           concat(!Array.isArray(sel)?
                                  Object.keys(sel):
                                  sel.map(function(x){var a = {}; a[Object.keys(x)[0]] = Object.keys(x[Object.keys(x)[0]]); return a;})),
                           {id: 'field_'+nound, name: 'field_'+nound, onchange: "onchangesub('"+key+"','"+nound+"','"+noundsub+"','"+db+"');" });
  }
  return makeselectarray([''].concat(cache_select(key)),{id: 'field_'+nound, name: 'field_'+nound});
}

// changes values for a select chained to another select
function onchangesub(key,nound,noundsub,db) {
  console.log(key,nound,noundsub,db);
  var fval = $('#field_'+noundsub).val();
  tomselectdrop('#field_'+noundsub);
  var newvals = [];
  var sel = cache_select(key);
  if(//!Array.isArray(sel[0])) {
    Array.isArray(sel)) {
    var sel2 = {};
    sel.map(function(x){Object.assign(sel2,x[Object.keys(x)[0]]);});
    sel=sel2;
  }
  console.log(sel);
  if(Array.isArray($('#field_'+nound).val())) {
    if($('#field_'+nound).val().length < 1 ) {
      newvals = cache_select(searchables[db][key]['sub']); 
    } else {
	    $('#field_'+nound).val().forEach(function(q) {
	      newvals = newvals.concat(sel[q]);   // TODO HERE - ugh   [???][q]
	    });
    }
  } else {
	  newvals = $('#field_'+nound).val() ?
	    sel[$('#field_'+nound).val()] :     // HERE   this one too
	    cache_select(searchables[db][key]['sub'])
  }
  $('#field_'+noundsub).replaceWith(
	  makeselectarray([''].concat([...new Set(newvals)].sort()),
			              {id: 'field_'+noundsub, name: 'field_'+noundsub}
		               )
  );
  $('#field_'+noundsub).val(fval);
  tomselectify();
}

// admin login log: newest 50 per page from /loginlog (site admins only).
// cursors_loginlog[n] is the `before` cursor for page n, so Newer can step back.
var cursors_loginlog = [null];
var page_loginlog = 0;
function loadloginlog(page) {
  adminpage('login-log');
  if(page === undefined) { page = 0; }
  if(page === 0) { cursors_loginlog = [null]; }
  $('#admindoc').empty();
  $('#discordadmin').empty();
  $('#artistsadmin').empty();
  $('#fielddescs').empty();
  $('#gameconfigadmin, #templatesadmin, #limitsadmin').empty();
  $('#updatelogpage, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  $('#loginlog').html('Loading login log...');
  var data = { uid: getuid(), limit: 50 };
  if(cursors_loginlog[page]) { data.before = cursors_loginlog[page]; }
  $.ajax({
    type: 'GET',
    url: apiuri+"/loginlog",
    data: data,
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function(raw) {
      page_loginlog = page;
      cursors_loginlog[page+1] = raw.next;
      raw.entries.forEach(function(e) { e.timelocal = new Date(e.time).toLocaleString(); });
      // short name of the viewer's time zone for the Time header (e.g. "CDT"); times are shown in it
      var tz = '';
      try {
        tz = Intl.DateTimeFormat(undefined, {timeZoneName: 'short'}).formatToParts(new Date())
          .find(function(p) { return p.type === 'timeZoneName'; }).value;
      } catch(e) {}
      $('#loginlog').html($.templates("#template-loginlog").render({entries: raw.entries, next: raw.next, page: page, tz: tz}));
    },
    error: function(raw) {
      console.log(['loadloginlog fail',raw]);
      $('#loginlog').text('Could not load the login log: '+((raw.responseJSON && raw.responseJSON.error) || raw.status));
    }
  });
}

// admin Discord bot settings: oracle-all-discord through /discord (site admins only). One row per
// guild + channel, channel "*" being the server's own row; see docs/admin/discord-bot.md.
var discordgames = [], discordcommands = [];
// what each bot command does, shown beside its name (a server can rename them); others show their key
var discordcommandlabels = {card: 'One card', cardtext: 'Card text', rulings: 'Rulings', search: 'Search', rule: 'Rulebook lookup', oraclebug: 'Bug report', oraclehelp: 'Help'};
function loaddiscord(note) {
  adminpage('discord');
  $('#limitsadmin').empty();
  $('#loginlog, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin').empty();
  $('#artistsadmin').empty();
  $('#admindoc').empty();
  $('#updatelogpage').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  if(!note) { $('#discordadmin').text('Loading Discord bot settings...'); }
  $.ajax({
    type: 'GET',
    url: apiuri+"/discord",
    data: { uid: getuid() },
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function(raw) {
      discordgames = raw.games;
      discordcommands = raw.commands;
      renderdiscord(raw.rows);
      if(note) { $('#discordadmin').prepend($('<p class="discordnote">').text(note)); }
    },
    error: function(raw) {
      console.log(['loaddiscord fail',raw]);
      $('#discordadmin').text('Could not load the Discord bot settings: '+((raw.responseJSON && raw.responseJSON.error) || raw.status));
    }
  });
}
// the fields a channel filter can use: the game's select fields (printing.publisher, clan, ...)
function discordfields(game) {
  if(!game || !searchables[game]) { return []; }
  return Object.keys(searchables[game]).filter(function(k) {
    return searchables[game][k] && searchables[game][k].type == 'select';
  });
}
// one line per filter value; a field that isn't a select any more still shows
function discordfilterrows(game, filters) {
  var fields = discordfields(game);
  var rows = [];
  (filters || []).forEach(function(f) {
    [].concat(f.values).forEach(function(v) {
      rows.push({field: f.field, value: v, require: f.require === true,
                 fields: fields.indexOf(f.field) < 0 ? fields.concat([f.field]) : fields});
    });
  });
  return rows;
}
function renderdiscord(rows) {
  var guilds = {};
  rows.forEach(function(r) {
    var g = guilds[r.guild] || (guilds[r.guild] = {guild: r.guild, settings: null, channels: []});
    var row = $.extend({}, r, {filterrows: discordfilterrows(r.game, r.filters)});
    if(r.channel == '*') { g.settings = row; } else { g.channels.push(row); }
  });
  var label = function(r) { return r.name || r.channel || r.guild; };
  var list = Object.keys(guilds).map(function(k) {
    var g = guilds[k];
    if(!g.settings) { g.settings = {guild: g.guild, channel: '*', name: '', filterrows: [], unsaved: true}; }
    g.channels.sort(function(a,b) { return label(a).localeCompare(label(b)); });
    g.newchannel = {guild: g.guild, channel: '', isnew: true, filterrows: []};
    return g;
  }).sort(function(a,b) { return label(a.settings).localeCompare(label(b.settings)); });
  $('#discordadmin').html($.templates("#template-discord").render(
    {guilds: list, newguild: {guild: '', channel: '*', isnew: true, newguild: true, filterrows: []}},
    {games: discordgames, commands: discordcommands, cmdlabels: discordcommandlabels}));
}
function discordgamechange(sel) {
  var fields = discordfields($(sel).val());
  $(sel).closest('tr').find('select[name=ffield]').each(function() {
    var cur = $(this).val();
    $(this).html($.map(fields.indexOf(cur) < 0 && cur ? fields.concat([cur]) : fields, function(f) {
      return $('<option>').val(f).text(f).prop('selected', f == cur);
    }));
  });
}
function discordaddfilter(btn) {
  var tr = $(btn).closest('tr');
  var game = tr.find('select[name=game]').val();
  if(!game) {
    tr.find('.discordmsg').text('Pick a game first: filters apply to searches in that game.');
    return;
  }
  var fields = discordfields(game);
  $(btn).before($.templates("#template-discord-filter").render({field: fields.indexOf('printing.publisher') >= 0 ? 'printing.publisher' : fields[0], value: '', fields: fields}));
}
// suggestions for a filter value: the field's values from /attributes, once per game and field
function discordvalues(input) {
  var tr = $(input).closest('tr');
  var game = tr.find('select[name=game]').val();
  var field = $(input).closest('.discordfilter').find('select[name=ffield]').val();
  if(!game || !field) { return; }
  var id = 'discordvalues-'+game+'-'+field.replace(/[^\w-]/g,'_');
  $(input).attr('list', id);
  if(document.getElementById(id)) { return; }
  var dl = $('<datalist>').attr('id', id).appendTo('#discordadmin');
  $.ajax({
    type: 'POST',
    url: apiuri+"/attributes",
    data: { table: game, lookup: field },
    dataType: 'json',
    success: function(raw) {
      var vals = [];
      [].concat(raw).forEach(function(v) {
        if(v && typeof v === 'object') { Object.keys(v).forEach(function(k) { vals = vals.concat(v[k]); }); }
        else { vals.push(v); }
      });
      dl.html($.map(vals, function(v) { return $('<option>').val(v); }));
    }
  });
}
// the row as /discord takes it; IDs stay strings (jQuery .data() would turn them into numbers)
function discordrowdata(tr) {
  var row = {
    guild: tr.attr('data-guild') || $.trim(tr.find('input[name=guild]').val()),
    channel: tr.attr('data-channel') || $.trim(tr.find('input[name=channel]').val()),
    name: $.trim(tr.find('input[name=name]').val()),
    game: tr.find('select[name=game]').val(),
    filters: []
  };
  // lines for the same field join one filter (any of its values), the required ones another
  tr.find('.discordfilter').each(function() {
    var field = $(this).find('select[name=ffield]').val();
    var value = $.trim($(this).find('input[name=fvalue]').val());
    var require = $(this).find('input[name=frequire]').prop('checked');
    if(!field || !value) { return; }
    var f = row.filters.find(function(x) { return x.field == field && !!x.require == require; });
    if(f) { f.values.push(value); }
    else { row.filters.push(require ? {field: field, values: [value], require: true} : {field: field, values: [value]}); }
  });
  if(row.channel == '*') {
    // every command under its own name is the default, so leave commands out then
    var commands = {}, defaults = true;
    discordcommands.forEach(function(c) {
      var on = tr.find('input[name=cmd_'+c+']').prop('checked');
      var name = $.trim(tr.find('input[name=cmdname_'+c+']').val()).toLowerCase();
      if(on && name) { commands[c] = name; }
      if(!on || name != c) { defaults = false; }
    });
    if(!defaults) { row.commands = commands; }
    if(tr.find('input[name=privateunlisted]').prop('checked')) { row.privateunlisted = true; }
  } else if(tr.find('input[name=private]').prop('checked')) {
    row.private = true;
  }
  return row;
}
function discordpost(tr, data, note) {
  tr.find('.discordmsg').text('Saving...');
  data.uid = getuid();
  $.ajax({
    type: 'POST',
    url: apiuri+"/discord",
    data: JSON.stringify(data),
    contentType: 'application/json',
    dataType: 'json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function() { loaddiscord(note); },
    error: function(raw) {
      console.log(['discordpost fail',raw]);
      tr.find('.discordmsg').text('Not saved: '+((raw.responseJSON && raw.responseJSON.error) || raw.status));
    }
  });
}
function discordsave(btn) {
  var tr = $(btn).closest('tr');
  var row = discordrowdata(tr);
  var note = 'Saved '+(row.name || row.channel)+'. The bot uses it within 5 minutes.';
  if(row.channel == '*') {
    note += ' If this server is new or its commands changed, run scripts/register-commands.js '+row.guild+' in ootv-discord.';
  }
  discordpost(tr, {action: 'put', row: row}, note);
}
function discorddelete(btn) {
  var tr = $(btn).closest('tr');
  var guild = tr.attr('data-guild'), channel = tr.attr('data-channel');
  var what = channel == '*' ? 'the server default row of '+guild+' (its channel rows stay)' : 'channel '+channel;
  if(!confirm('Delete '+what+'?')) { return; }
  discordpost(tr, {action: 'delete', guild: guild, channel: channel}, 'Deleted '+what+'.');
}
// how many cards the row's game and filters leave, through the public /search
function discordtest(btn) {
  var tr = $(btn).closest('tr');
  var row = discordrowdata(tr);
  var out = tr.find('.discordcount');
  if(!row.game) { out.text('no game: every game'); return; }
  var data = { table: row.game, querystring: '*', size: 1 };
  row.filters.forEach(function(f) {
    var name = f.field.replace(/\./g, '_');
    if(f.require) {
      data['require_'+name] = f.values;
      return;
    }
    data['field_'+name] = f.values;
    data['type_'+name] = 'select';
  });
  out.text('counting...');
  $.ajax({
    type: 'POST',
    url: apiuri+"/search",
    data: data,
    traditional: true,
    dataType: 'json',
    success: function(raw) {
      var total = typeof raw.hits.total === 'object' ? raw.hits.total.value : raw.hits.total;
      out.text(total+' '+row.game+' cards');
    },
    error: function(raw) { out.text('search failed: '+raw.status); }
  });
}

// admin docs: docs/admin/<name>.md (published by deploy.yml), rendered with marked loaded on demand.
// Links to another docs/admin .md file open in the same viewer.
var markedurl = 'https://cdnjs.cloudflare.com/ajax/libs/marked/12.0.2/marked.min.js';
function loadadmindoc(name) {
  adminpage('docs', name);
  $('#loginlog, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin').empty();
  $('#discordadmin').empty();
  $('#artistsadmin').empty();
  $('#fielddescs').empty();
  $('#gameconfigadmin, #templatesadmin, #limitsadmin').empty();
  $('#updatelogpage').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  $('#admindoc').text('Loading '+name+'...');
  var loadmarked = window.marked ? $.Deferred().resolve() : $.ajax({url: markedurl, dataType: 'script', cache: true});
  $.when(loadmarked, $.ajax({url: 'docs/admin/'+name+'.md', dataType: 'text', cache: false}))
    .done(function(m, doc) {
      $('#admindoc').html(marked.parse(doc[0]));
      $('#admindoc a[href]').each(function() {
        var href = $(this).attr('href');
        var local = /^(?:\.\/)?([\w-]+)\.md(#.*)?$/.exec(href);
        if(local) {
          $(this).attr('href', '').on('click', function() { loadadmindoc(local[1]); return false; });
        } else if(/^https?:/.test(href)) {
          $(this).attr('target', '_blank');
        }
      });
    })
    .fail(function(raw) {
      console.log(['loadadmindoc fail',raw]);
      $('#admindoc').text('Could not load '+name+': '+(raw.status || raw));
    });
}

// cards linked per updatelog row; matches FETCH_PER_ROW in ootv-search routes/updatelog.js
const updatelogshown = 10;
// the home page's Recent updates: this many rows at a time (each fetches up to updatelogshown cards),
// and what its operations are called there. The admin update log keeps the raw names.
const homeupdatecount = 10;
const homeupdatelabels = {'new': 'New card', 'newinstance': 'New printing', 'remove': 'Card removed',
  'removeinstance': 'Printing removed', 'update': 'Card updated', 'updateinstance': 'Printing updated',
  'upload': 'Image added', 'bulkupdate': 'Cards updated'};
// /updatelog?fetchcards=true -> one template-updatelog row per log entry, newest first.
// Caches the fetched cards. A bulkupdate can list thousands of cards: link only the
// first updatelogshown (the ones the API fetched) and count the rest, so the page
// doesn't build a link per card. Long card lists (and rows with a description and more
// than one card) start collapsed; one card is shown inline, no cards (a mass image upload)
// shows nothing.
function updatelogrows(raw, db) {
  raw.cards.hits.hits.map(x=>x._source).map(preparecard).forEach(function(dataitem) {
    cache_card(dataitem);
  });
  return raw.logs.map(function(uplog) {
    var printlog = JSON.parse(JSON.stringify(uplog));
    printlog.timestamp = new Date(printlog.timestamp).toLocaleString();
    printlog.date = new Date(uplog.timestamp).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'});
    printlog.label = homeupdatelabels[printlog.operation] || printlog.operation;
    var cardids = printlog.cardids || [];
    printlog.total = cardids.length;
    printlog.cards = cardids.slice(0, updatelogshown).map(function(uplogcard) {
      var card = cache_card_fetch(uplogcard);
      return { cardid: uplogcard, database: db,
               title: card.title ? card.title[0] : 'card #'+uplogcard };
    });
    printlog.more = printlog.total - printlog.cards.length;
    printlog.collapse = printlog.total > 5 || (printlog.total > 1 && !!printlog.description);
    return printlog;
  });
}

// older: the next page's maxtime, for the Older updates button
function loadupdates(db,start=null,older=null) {
  // TODO: set timer for start on max last card
  var req = { 
    type: 'GET',
    url: apiuri+"/updatelog",
    data: {
      table: database,
      limit: homeupdatecount,
      fetchcards: true
    },
    contentType: 'application/json',
    dataType: 'json',
    responseType: 'application/json',
    success: function(raw) {
      console.log(['loadupdates success',raw]);
      var updatelogtemplate = $.templates("#template-homeupdate");
      var rows = updatelogrows(raw, database);
      if(older) {
        $('#updatelog').append(rows.map(function(printlog) { return updatelogtemplate.render(printlog); }).join(''));
      } else {
        rows.reverse().forEach(function(printlog) {
          $('#updatelog').prepend(updatelogtemplate.render(printlog));
        });
      }
      if(!start) {
        $('#updatelogolder').data('next', raw.next).toggle(!!raw.next);
      }
    },
    error: function(raw) {
      console.log(['loadupdates fail',raw]);
    }
  };
  if(start) {
    req.data['mintime'] = start;
  }
  if(older) {
    req.data['maxtime'] = older;
    $('#updatelogolder').hide();
  }
  $.ajax(req);
}

// ************* field descriptions *************
// What each card and printing field holds (ootv-search lib/fielddescs.js): the oracle-all-structure
// item <game>/fields, and all/fields for the fields every game shares; a game's own text wins.
// The card editor shows them (label hover, Add field); Admin → Field descriptions edits them.
// fielddescs[db] = {game: item or null, all: item or null}
var fielddescs = {};
function fielddescsload(db,fresh=false) {
  if(fielddescs[db] && !fresh) { return Promise.resolve(fielddescs[db]); }
  var get = d => Promise.resolve($.ajax({url: apiuri+"/structure?database="+d+"&key=fields", dataType: 'json', cache: false}))
    .catch(() => null);  // 404 until the first description is saved
  return Promise.all([get(db), get('all')]).then(r => fielddescs[db] = {game: r[0], all: r[1]});
}
// a field's description: the game's own, else the shared one ('' for none). scope: card or printing
function fielddesc(db,scope,key,which) {
  var d = fielddescs[db];
  var pick = it => (it && it.fields && it.fields[scope] && it.fields[scope][key]) || '';
  if(!d) { return ''; }
  return which ? pick(d[which]) : (pick(d.game) || pick(d.all));
}
// saving needs the fields (or full) permission on the game, or on every game for the shared ones
function fielddescsallowed(target) {
  var user = cache_thing("user","data");
  if(!(user && ("oracle" in user) && ("groups" in user.oracle[0]))) { return false; }
  var groups = user.oracle[0].groups;
  return (target == 'all' ? ['*'] : [target,'*']).some(g => Array.isArray(groups[g]) && (groups[g].includes('*') || groups[g].includes('fields')));
}

// the fields a game uses: those described, its card template, its search fields and the cards
// loaded this session. {card: [...], printing: [...]}, sorted.
function fielddescsknown(db) {
  var known = {card: new Set(), printing: new Set()};
  var skip = {card: ['cardid','printing','printingreverse','printingprimary','updatelog','@timestamp','@SequenceNumber'],
              printing: ['printingid','artvec','artmodel','artimage','arthub','artvector']};
  var add = function(card) {
    Object.keys(card || {}).forEach(k => known.card.add(k));
    [].concat((card && card.printing) || []).forEach(p => Object.keys(p || {}).forEach(k => known.printing.add(k)));
  };
  var d = fielddescs[db] || {};
  [d.game, d.all].forEach(it => ['card','printing'].forEach(s => ['fields','settings'].forEach(part =>
    Object.keys((it && it[part] && it[part][s]) || {}).forEach(k => known[s].add(k)))));
  var structure = cache_thing("structuretemplate",db);
  if(structure && structure.template) { add(structure.template); }
  Object.keys(searchables[db] || {}).filter(k => typeof searchables[db][k] === 'object')
    .forEach(k => k.startsWith('printing.') ? known.printing.add(k.slice(9)) : known.card.add(k));
  if(searchcache[db]) { Object.values(searchcache[db].data || {}).forEach(add); }
  var out = {};
  ['card','printing'].forEach(s => out[s] = [...known[s]].filter(k => !skip[s].includes(k)).sort((a,b) => a.localeCompare(b)));
  return out;
}

// a field's settings in the field list (GAME-TEMPLATES.md §2.2): label, short, search, show, role. which:
// 'game' or 'all' for that item's own, else the game's over the shared ones
function fieldsetting(db,scope,key,which) {
  var d = fielddescs[db] || {};
  var pick = it => (it && it.settings && it.settings[scope] && it.settings[scope][key]) || null;
  return which ? pick(d[which]) : (pick(d.game) || pick(d.all));
}
// settings as one line of JSON for the Settings box, '' for none
function fieldsettingtext(v) {
  return v ? JSON.stringify(v) : '';
}

// Admin → Game config and Admin → Templates (gameconfigadmin.js, loaded on first use): which = 'game' or 'templates'
function loadgameconfigadmin(which) {
  adminpage(which == 'templates' ? 'templates' : 'game-config');
  var open = function() { gcadminopen(which); };
  if(window.gcadminloaded) { open(); return; }
  $.ajax({url: 'gameconfigadmin.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(open)
    .fail(function() { $(which == 'templates' ? '#templatesadmin' : '#gameconfigadmin').html('<span class="error">Could not load the editor.</span>'); });
}

// Admin → Config → Limits (limitsadmin.js, loaded on first use): per-level limits of the photo
// features (all/artphoto); site admins only
function loadlimitsadmin() {
  adminpage('limits');
  $('#loginlog, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin, #discordadmin, #admindoc, #updatelogpage, #fielddescs, #gameconfigadmin, #templatesadmin, #artistsadmin').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  var user = cache_thing("user","data");
  var groups = user && user.oracle && user.oracle[0] && user.oracle[0].groups || {};
  if(!(Array.isArray(groups['*']) && groups['*'].includes('*'))) { $('#limitsadmin').text('The limits need full permission on every game.'); return; }
  if(window.limitsadminloaded) { limitsopen(); return; }
  $('#limitsadmin').text('Loading...');
  $.ajax({url: 'limitsadmin.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(function() { limitsopen(); })
    .fail(function() { $('#limitsadmin').html('<span class="error">Could not load the limits editor.</span>'); });
}

// Admin → Audit → Usage (usageadmin.js, loaded on first use): every use of the photo features,
// from oracle-all-usage; site admins only
function loadusageadmin() {
  adminpage('usage');
  $('#loginlog, #discordadmin, #admindoc, #updatelogpage, #fielddescs, #gameconfigadmin, #templatesadmin, #artistsadmin, #limitsadmin, #patreonadmin, #useradmin, #auditlogadmin').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  var user = cache_thing("user","data");
  var groups = user && user.oracle && user.oracle[0] && user.oracle[0].groups || {};
  if(!(Array.isArray(groups['*']) && groups['*'].includes('*'))) { $('#usageadmin').text('The usage log needs full permission on every game.'); return; }
  if(window.usageadminloaded) { usageopen(); return; }
  $('#usageadmin').text('Loading...');
  $.ajax({url: 'usageadmin.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(function() { usageopen(); })
    .fail(function() { $('#usageadmin').html('<span class="error">Could not load the usage log.</span>'); });
}

// Admin → Audit → Users and Audit log (useradmin.js, loaded on first use; POST /admin): look up and edit
// accounts, and what admins did with other people's data; site admins only. uid / target open one at once.
function useradminload(panel, open) {
  $('#loginlog, #usageadmin, #patreonadmin, #discordadmin, #admindoc, #updatelogpage, #fielddescs, #gameconfigadmin, #templatesadmin, #artistsadmin, #limitsadmin, #useradmin, #auditlogadmin').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  var user = cache_thing("user","data");
  var groups = user && user.oracle && user.oracle[0] && user.oracle[0].groups || {};
  if(!(Array.isArray(groups['*']) && groups['*'].includes('*'))) { $(panel).text('This needs full permission on every game.'); return; }
  if(window.useradminloaded) { open(); return; }
  $(panel).text('Loading...');
  $.ajax({url: 'useradmin.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(function() { open(); })
    .fail(function() { $(panel).html('<span class="error">Could not load the admin page.</span>'); });
}
function loaduseradmin(uid) {
  adminpage('users', uid);
  useradminload('#useradmin', function() { useropen(); if(uid) { userget(uid); } });
}
function loadauditlogadmin(target) {
  adminpage('audit-log', typeof target == 'string' ? target.replace('#','-') : null);
  useradminload('#auditlogadmin', function() { auditopen(typeof target == 'string' ? target : ''); });
}

// Admin → Audit → Patreon supporters (patreonadmin.js, loaded on first use): every Patreon member with
// their Oracle account and Discord user, from oracle-all-patreon; site admins only
function loadpatreonadmin() {
  adminpage('patreon');
  $('#loginlog, #usageadmin, #discordadmin, #admindoc, #updatelogpage, #fielddescs, #gameconfigadmin, #templatesadmin, #artistsadmin, #limitsadmin, #useradmin, #auditlogadmin').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  var user = cache_thing("user","data");
  var groups = user && user.oracle && user.oracle[0] && user.oracle[0].groups || {};
  if(!(Array.isArray(groups['*']) && groups['*'].includes('*'))) { $('#patreonadmin').text('The supporter list needs full permission on every game.'); return; }
  if(window.patreonadminloaded) { patreonopen(); return; }
  $('#patreonadmin').text('Loading...');
  $.ajax({url: 'patreonadmin.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(function() { patreonopen(); })
    .fail(function() { $('#patreonadmin').html('<span class="error">Could not load the supporter list.</span>'); });
}

// Admin → Artists (artistsadmin.js, loaded on first use): the oracle-all-artists entries the artist
// modal shows. name: an entry to open (the modal's Edit link).
function loadartistsadmin(name) {
  adminpage('artists', name);
  $('#loginlog, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin, #discordadmin, #admindoc, #updatelogpage, #fielddescs, #gameconfigadmin, #templatesadmin, #limitsadmin').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  var open = function() { artistsopen(name === undefined ? null : name); };
  if(window.artistsadminloaded) { open(); return; }
  $('#artistsadmin').text('Loading the artist editor...');
  $.ajax({url: 'artistsadmin.js?v='+ootvversion, dataType: 'script', cache: true})
    .done(open)
    .fail(function() { $('#artistsadmin').html('<span class="error">Could not load the editor.</span>'); });
}
// saving artist entries needs the artists (or full) permission on every game (groups['all'] or groups['*']),
// as /update operation artists checks
function artistsallowed() {
  var user = cache_thing("user","data");
  if(!(user && ("oracle" in user) && ("groups" in user.oracle[0]))) { return false; }
  var groups = user.oracle[0].groups || {};
  return ['all','*'].some(g => Array.isArray(groups[g]) && (groups[g].includes('*') || groups[g].includes('artists')));
}

// Admin → Fields: this game's descriptions and field list settings, or the shared ones (target 'all')
var fielddescsview = {target: null, only: false};
function loadfielddescs(target) {
  adminpage('fields', target == 'all' ? 'shared' : null);
  $('#loginlog, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin').empty();
  $('#discordadmin').empty();
  $('#artistsadmin').empty();
  $('#admindoc').empty();
  $('#updatelogpage').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  $('#gameconfigadmin, #templatesadmin, #limitsadmin').empty();
  fielddescsview.target = target || database;
  $('#fielddescs').text('Loading field descriptions...');
  fielddescsload(database,true).then(fielddescsshow);
}

function fielddescsshow() {
  var target = fielddescsview.target, shared = target == 'all';
  var d = fielddescs[database];
  var item = shared ? d.all : d.game;
  var known = fielddescsknown(database);
  var lab = labels[database] || {};
  var allowed = fielddescsallowed(target);
  var html = '<h3>Fields</h3>'+
    '<p><label><input type="radio" name="fielddescstarget" value="'+database+'"'+(shared ? '' : ' checked')+' onchange="loadfielddescs(this.value);" /> '+
    htmlEncode(dbinfo[database].name)+'</label> '+
    '<label><input type="radio" name="fielddescstarget" value="all"'+(shared ? ' checked' : '')+' onchange="loadfielddescs(this.value);" /> Shared by every game</label> '+
    '<label><input type="checkbox" id="fielddescsonly"'+(fielddescsview.only ? ' checked' : '')+' onchange="fielddescsview.only = this.checked; fielddescsfilter();" /> only fields with no description</label> '+
    '<a href="" onclick="loadadmindoc(\'field-descriptions\'); return false">How these work</a></p>'+
    '<p class="fielddescsnote">'+(item ? 'Version '+item.version+', saved '+htmlEncode(new Date(item.updated).toLocaleString())+' by '+htmlEncode(item.uname) : 'None saved yet.')+
    (shared ? ' A game\'s own description or settings replace the shared ones.' : ' An empty box uses the shared description or settings, shown greyed.')+
    ' Settings are JSON: label, short, search ({type, ...} or false), show ("card", "internal" or "hidden": nowhere, e.g. rarity on an LCG), role.'+
    (allowed ? '' : ' <b>Saving needs the fields (or full) permission on '+(shared ? 'every game' : htmlEncode(dbinfo[database].name))+'.</b>')+'</p>';
  [['card','Card fields'],['printing','Printing (instance) fields']].forEach(function(s) {
    html += '<h4>'+s[1]+'</h4><table class="fielddescstable"><tr><th>Field</th><th>Card page label</th><th>Description</th><th>Settings</th></tr>'+
      known[s[0]].map(function(k) {
        var own = fielddesc(database,s[0],k,shared ? 'all' : 'game');
        var fallback = shared ? '' : fielddesc(database,s[0],k,'all');
        var label = [lab['short'+k], lab['tag'+k]].filter((x,i,a) => x && a.indexOf(x) == i).join(' / ');
        return '<tr data-scope="'+s[0]+'" data-field="'+htmlEncode(k)+'"><td><code>'+htmlEncode(k)+'</code></td><td>'+htmlEncode(label)+'</td>'+
          '<td><textarea class="fielddescstext" rows="'+Math.max(1,Math.ceil((own || fallback).length/90))+'"'+
          ' data-old="'+htmlEncode(own).replace(/"/g,'&quot;')+'" placeholder="'+htmlEncode(fallback).replace(/"/g,'&quot;')+'"'+
          (allowed ? '' : ' readonly')+'>'+htmlEncode(own)+'</textarea></td>'+
          fieldsettingcell(s[0],k,shared,allowed)+'</tr>';
      }).join('')+'</table>';
  });
  html += '<p>'+(allowed ? '<input type="button" value="Save" onclick="fielddescssave();" /> ' : '')+
    '<span id="fielddescsstatus"></span></p>';
  $('#fielddescs').html(html);
  fielddescsfilter();
}

function fieldsettingcell(scope,key,shared,allowed) {
  var own = fieldsettingtext(fieldsetting(database,scope,key,shared ? 'all' : 'game'));
  var fallback = shared ? '' : fieldsettingtext(fieldsetting(database,scope,key,'all'));
  var hidden = (JSON.parse(own || fallback || '{}').show == 'hidden');
  return '<td><textarea class="fielddescstext fieldsettingtext'+(hidden ? ' fieldsettinghidden' : '')+'" rows="'+Math.max(1,Math.ceil((own || fallback).length/45))+'"'+
    ' data-old="'+htmlEncode(own).replace(/"/g,'&quot;')+'" placeholder="'+htmlEncode(fallback).replace(/"/g,'&quot;')+'"'+
    (allowed ? '' : ' readonly')+'>'+htmlEncode(own)+'</textarea></td>';
}

function fielddescsfilter() {
  $('#fielddescs tr[data-field]').each(function() {
    var t = $(this).find('textarea').first();
    $(this).toggle(!fielddescsview.only || !(t.val().trim() || t.attr('placeholder')));
  });
}

function fielddescssave() {
  var target = fielddescsview.target;
  var d = fielddescs[database];
  var item = target == 'all' ? d.all : d.game;
  var data = {}, settings = {}, n = 0, bad = [];
  $('#fielddescs tr[data-field]').each(function() {
    var s = $(this).attr('data-scope'), f = $(this).attr('data-field');
    var t = $(this).find('textarea').not('.fieldsettingtext');
    if(t.val().trim() != t.attr('data-old')) {
      (data[s] = data[s] || {})[f] = t.val().trim();
      n++;
    }
    var st = $(this).find('textarea.fieldsettingtext');
    var text = st.val().trim();
    if(text == st.attr('data-old')) { return; }
    var v = null;
    try {
      v = text ? JSON.parse(text) : null;
      if(v !== null && (typeof v != 'object' || Array.isArray(v))) { throw new Error('not an object'); }
    } catch(e) { bad.push(s+'.'+f+': '+e.message); return; }
    if(text && fieldsettingtext(v) == st.attr('data-old')) { return; }   // only the spacing changed
    (settings[s] = settings[s] || {})[f] = v;
    n++;
  });
  if(bad.length) { $('#fielddescsstatus').html('<span class="error">Not saved, the settings must be JSON objects: '+htmlEncode(bad.join('; '))+'</span>'); return; }
  if(!n) { $('#fielddescsstatus').text('No changes to save.'); return; }
  $('#fielddescsstatus').text('Saving '+n+' change'+(n == 1 ? '' : 's')+'...');
  $.ajax({
    type: "POST",
    url: apiuri+"/update",
    contentType: 'application/json',
    dataType: 'json',
    data: JSON.stringify({uid: getuid(), database: target, operation: 'fields', version: item ? item.version : 0, data: data, settings: settings}),
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());},
    success: function() {
      fielddescsload(database,true).then(function() {
        fielddescsshow();
        $('#fielddescsstatus').text('Saved '+n+' change'+(n == 1 ? '' : 's')+'.'+
          (Object.keys(settings).length ? ' Settings reach the site from the next page load (the game config).' : ''));
      });
    },
    error: function(raw) {
      var msg = (raw.responseJSON && raw.responseJSON.error) || raw.status;
      $('#fielddescsstatus').html('<span class="error">Not saved: '+htmlEncode(String(msg))+'</span>'+
        (raw.status == 409 ? ' Copy your text, then <a href="" onclick="loadfielddescs(fielddescsview.target); return false">reload</a>.' : ''));
    }
  });
}

// admin update log: this game's oracle-all-updatelog, newest first, a page at a time, with
// filters (text, name, operation, date range). /updatelog returns at most updatelogpagesize
// rows and `next`, the maxtime of the following (older) page; cursors_updatelog[n] is page
// n's maxtime. The names and operations for the form come once per game (facets).
const updatelogpagesize = 30;
var cursors_updatelog = [null], page_updatelog = 0, updatelogfilter = {}, updatelogfacets = {};
function loadupdatelogpage() {
  adminpage('update-log');
  $('#loginlog, #usageadmin, #patreonadmin, #useradmin, #auditlogadmin').empty();
  $('#discordadmin').empty();
  $('#artistsadmin').empty();
  $('#fielddescs').empty();
  $('#gameconfigadmin, #templatesadmin, #limitsadmin').empty();
  $('#admindoc').empty();
  $('#massimage, #setimport, #importprofiles, #artcheck').hide();
  $('#updatelogpage').html($.templates("#template-updatelogpage").render({name: dbinfo[database].name}));
  updatelogfacetsfill();
  updatelogsearch();
}

// the form -> updatelogfilter, then its first page. Dates are local days: from = since that
// day's midnight, to = through the end of that day (mintime/maxtime are exclusive).
function updatelogsearch() {
  var f = {db: database};
  ['q', 'uname', 'operation'].forEach(function(k) {
    var v = $.trim($('#updatelog-'+k).val() || '');
    if(v) { f[k] = v; }
  });
  var from = $('#updatelog-from').val(), to = $('#updatelog-to').val();
  if(from) { f.mintime = new Date(from+'T00:00:00').getTime() - 1; }
  if(to) { var end = new Date(to+'T00:00:00'); end.setDate(end.getDate()+1); f.maxtime = end.getTime(); }
  updatelogfilter = f;
  cursors_updatelog = [f.maxtime || null];
  updatelogshow(0);
}

function updatelogclear() {
  $('#updatelogform input[type=text], #updatelogform input[type=date], #updatelogform select').val('');
  updatelogsearch();
}

function updatelogfacetsfill() {
  var facets = updatelogfacets[database];
  if(!facets) { return; }
  $('#updatelog-unames').html(facets.unames.map(u => $('<option>').attr('value', u)));
  $('#updatelog-operation').append(facets.operations.map(o => $('<option>').attr('value', o).text(o)));
}

function updatelogshow(page) {
  var f = updatelogfilter, db = f.db;
  if(db != database) { loadupdatelogpage(); return; }   // the game changed under the page
  $('#updatelogresults').html('Loading the update log...');
  var data = { table: db, limit: updatelogpagesize, fetchcards: true };
  ['q', 'uname', 'operation', 'mintime'].forEach(function(k) { if(f[k]) { data[k] = f[k]; } });
  if(cursors_updatelog[page]) { data.maxtime = cursors_updatelog[page]; }
  if(!updatelogfacets[db]) { data.facets = true; }
  $.ajax({
    type: 'GET',
    url: apiuri+"/updatelog",
    data: data,
    dataType: 'json',
    success: function(raw) {
      if(f !== updatelogfilter) { return; }   // a newer search went out meanwhile
      if(raw.facets && !updatelogfacets[db]) { updatelogfacets[db] = raw.facets; updatelogfacetsfill(); }
      page_updatelog = page;
      // an API without `next`: a full page may have more behind it
      var next = 'next' in raw ? raw.next :
                 raw.logs.length == updatelogpagesize ? raw.logs[raw.logs.length-1].timestamp : null;
      cursors_updatelog[page+1] = next;
      $('#updatelogresults').html($.templates("#template-updatelogresults").render(
        {rows: updatelogrows(raw, db), next: next, page: page, filtered: !!(f.q || f.uname || f.operation || f.mintime || f.maxtime)}));
    },
    error: function(raw) {
      console.log(['updatelogshow fail',raw]);
      $('#updatelogresults').text('Could not load the update log: '+((raw.responseJSON && raw.responseJSON.error) || raw.status));
    }
  });
}

function loadselectables(db) {
  $.each(searchables[db],function( key, value ) {
	  if(value.type == 'select' || key.match(/\.(sortregex|derived)$/)) {
	    if(cache_select(key)) {
		    console.log('select cached: '+key);
		    if(!(Date.now() - cache_thing("searchselecttime",key) < selectmaxage)) {
		      refreshselect(db,key);
		    }
	    } else {
		    console.log('load select initiate: '+key);
		    if(searchables[db][key]['sub'] !== undefined) {
		      updateselectmulti(key,searchables[db][key]['sub']);
		    } else {
		      updateselect(key);
		    }
		    searchselectload[key] = 1;
	    }
	  } else {
	    console.log('load select NOT initiate: '+key);
	  }
  });
  // if everything is cached, do updatecallbacks to remove holds
  if(updatecallback[database] !== undefined) {
	  updatecallback[database]();
  } else {
	  updatecallbackgeneral(database);
  }
}

// Cached selects (sets, rarities, legalities, sortregex, ...) are drawn from localStorage straight
// away. One cached longer than selectmaxage (or never timestamped) is refetched in the background,
// and if the data changed, the cache and its form field are updated in place, keeping the selection.
var selectmaxage = 60*60*1000;
function refreshselect(db,key) {
  var sub = searchables[db][key]['sub'];
  $.ajax({
	  type: 'POST',
	  url: apiuri+"/attributes",
	  data: {
	    table: db,
	    lookup: sub !== undefined ? key+":"+sub : key,
      optgroup: 1
	  },
	  contentType: 'application/json',
	  dataType: 'json',
	  responseType: 'application/json',
	  success: function(raw) {
	    if(db != database) { return; }
	    if(JSON.stringify(raw) == JSON.stringify(cache_select(key))) {
		    cache_thing("searchselecttime",key,Date.now());
		    return;
	    }
	    console.log("select changed, refreshing: "+key);
	    cache_select(key,raw);
	    refreshselectfield(db,key);
	    if(key == "legality" || key == "printing.set") {
		    redrawcardforselect();
	    }
	  },
	  error: function(error) {
    	console.log("Epic Fail: select refresh: "+key);
	  }
  });
}
// redraw one search form select from the cache, keeping what is selected
function refreshselectfield(db,key) {
  var nound = key.replace("printing.","printing_");
  if(searchables[db][key].type != 'select' || !$('#field_'+nound).length) {
	  return;   // not a form field, or the form isn't drawn yet (it will draw from the new cache)
  }
  // a select chained from another (rarity from set) is redrawn through its parent, which filters it
  var parent = Object.keys(searchables[db]).find(function(k) { return searchables[db][k]['sub'] == key; });
  if(parent && $('#field_'+parent.replace("printing.","printing_")).length) {
	  onchangesub(parent,parent.replace("printing.","printing_"),nound,db);
	  return;
  }
  var val = $('#field_'+nound).val();
  tomselectdrop('#field_'+nound);
  $('#field_'+nound).replaceWith(selectfield(db,key));
  $('#field_'+nound).val(val);
  tomselectify();
  // the select chained to this one (set -> rarity) takes its values from this one
  if(searchables[db][key]['sub'] !== undefined) {
	  onchangesub(key,nound,searchables[db][key]['sub'].replace("printing.","printing_"),db);
  }
}

function updatecallbackgeneral(db) {
  $.each(searchselectload,function(key,value) {
	  if(cache_select(key)) {
	    console.log("removing select callback: "+key);
	    delete searchselectload[key];
	  }
  });
  if(Object.keys(searchselectload).length<1 && !$('#selectsloaded').length) {
	  console.log("all select callbacks removed");
	  initializeform(db);
  }
}

// ********************** GENERIC HELPERS ************************
function getParameterByName(name, url) {
    if (!url) url = window.location.href;
    console.log("url: " + window.location.href);
    console.log("name: " + name);
    name = name.replace(/[\[\]]/g, "\\$&");
    var regex = new RegExp("[?#&]" + name + "(=([^&#]*)|&|#|$)"),
        results = regex.exec(url);
    console.log("results: " + results);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, " "));
}

// like php htmlspecialchars()
function htmlEncode(value){
  return $('<textarea/>').text(value).html();
}

// list notes as html (they're whatever their owner typed): the text escaped, and each web address in it a link,
// only when it parses as an http(s) URL; the href is the parsed URL, escaped for an attribute, so nothing typed can
// add markup, attributes or another kind of link. This site's links open in place, others in a new tab.
function noteattr(v) {
  return String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function notelinks(text) {
  var out = '', at = 0, rx = /https?:\/\/[^\s<>"'`]+/gi, m;
  text = String(text || '');
  while((m = rx.exec(text))) {
    var raw = m[0].replace(/[.,;:!?)\]]+$/,''), url = null;
    try { url = new URL(raw); } catch(e) {}
    out += htmlEncode(text.slice(at, m.index));
    if(url && /^https?:$/.test(url.protocol)) {
      var here = url.host == location.host || /(^|\.)oracleofthevoid\.com$/.test(url.hostname);
      out += '<a class="notelink" href="'+noteattr(url.href)+'"'+(here ? '' : ' target="_blank" rel="noopener noreferrer nofollow"')+'>'+htmlEncode(raw)+'</a>';
    } else {
      out += htmlEncode(raw);
    }
    at = m.index + raw.length;
    rx.lastIndex = at;
  }
  return out + htmlEncode(text.slice(at));
}
// a link in notes opens, even inside a box being edited or a card that opens on click
$(document).on('click', '.listviewnotes a.notelink, .publicnotes a.notelink', function(e) {
  e.preventDefault();
  e.stopPropagation();
  var url = new URL(this.href);
  if(this.target == '_blank') {
    window.open(url.href, '_blank', 'noopener,noreferrer');
  } else if(e.ctrlKey || e.metaKey || e.shiftKey) {
    // ctrl/cmd/shift-click: a new tab, like any other link; this site's page on the site that's running
    window.open(url.hash ? location.href.split('#')[0] + url.hash : url.href, '_blank');
  } else if(url.hash) {
    location.hash = url.hash;   // this site's page, opened where the site is running (preview, local) too
  } else {
    location.href = url.href;
  }
});

// invert the above
function htmlDecode(value){
  return $('<textarea/>').html(value).text();
}

// parse html into json structure
function uri2json(uri) {
  return uri.split('&').map(function(i) {
	  return i.split('=');
  }).reduce(function(memo, i) {
	  var v = i[1] == '' ? '' : (i[1] == +i[1] ? parseFloat(i[1],10) : decodeURIComponent(i[1]));
	  // a repeated key (two values of a multiple select, e.g. from a Discord bot link) collects
	  // into an array instead of keeping only the last value
	  if(i[0] in memo) {
	    memo[i[0]] = [].concat(memo[i[0]], v);
	  } else {
	    memo[i[0]] = v;
	  }
	  return memo;
  }, {});
}

// make a select with attrs from att.   values and display are identical
function makeselectarray(arr,atts={}) {
  //  console.log(arr);
  var sel = '<select class="tomselect" multiple '+
    $.map(atts,function(v,i){ // atts pair value id=, name=, etc.
      return i+'="'+v+'"';
    }).join(" ")+'>';
  if(((arr[0] !== '') && (typeof arr[0] === 'string')) || ((arr[0] === '') && (typeof arr[1] === 'string')) ) {
    sel += arr.map(x=>'<option value="'+htmlEncode(x)+'">'+x+'</option>').join("");
  } else {
    arr.forEach(function(category) {
      for(let key in category) {
        sel += '<optgroup label="'+htmlEncode(key)+'">';
        if(Array.isArray(category[key])) {
          sel += category[key].map(x=>'<option value="'+htmlEncode(x)+'">'+x+'</option>').join("");
        } else {
          sel += Object.keys(category[key]).map(x=>'<option value="'+htmlEncode(x)+'">'+x+'</option>').join("");
        }
        sel += '</optgroup>';
      }
    });
  }
  sel += '</select>';
  return sel;
}

// *********************** NAVIGATION ******************
function scrollcheck() {
    // window for no jquery layout containers
    //    if($(window).scrollTop() > $(document).height() - $(window).height() - 100) {
    if($('.ui-layout-center').scrollTop() > $('.ui-layout-center')[0].scrollHeight - $('.ui-layout-center').height() - 200) {
	scrollforceload();
    }
}

// load the next page of an existing search, using the request that started it
function searchnextpage(qs) {
    dosearch(searchcache[database]['querydata'][qs].length, $.extend(true, {}, searchcache[database]['queryrequest'][qs]));
}

function scrollforceload() {
    // ajax call get data from server and append to the div
    if($('.more').length) {
	$('.more').remove();
	searchnextpage($('#lastsearchquery').val());
	$("#resultsearch").append(searcherror['moreloading']);
	// if we want transitions
	// new_element.hide().appendTo('.your_div').fadeIn(); $(window).scrollTop($(window).scrollTop()-1);
    }
}

function changeprinting(id,prid,qs,title) {
  //    console.log({id,prid,qs,title});
  // redraw rather than only show its printing block: the text above follows the version (bubbleup)
  if(cache_card_is(id)) {
    docardid(id,prid,qs||null,false,false);
  } else {
    $('.printing').hide();
    $("#lastprintid").val(prid).data("chosen", true);
    $('.printing[data-printingid='+prid+']').show();
    $("#lastcardid").data('prid', prid);
    cardlistbar();
  }
  seturl(viewstate('card'), true);
  // $('.printing').hide();$('.printing[data-printingid={{:printingid}}]').show();
}

// The search a card was opened from, or the list ('listid=N'), for redrawing it where it is
function cardqs() {
    return $('#lastcardid').data('qs') || $('#lastsearchquery').val() || null;
}
// A card opened from the list on screen steps through that list as it's drawn: its qs is 'listid=N' (the views' own
// card links don't say, and Table and Deck pass no qs at all), so the card page's arrows, keys and swipe come with it.
// refreshlist keeps the order here. Two printings of a card are two stops; a regular and a foil copy of one printing are one.
var listcardorder = {};
var listcardspot = 0;   // where the card on screen is, or was before its last copy left the list
function cardqslist(qs) {
    var match = /^listid=(\d+)$/.exec(qs || '');
    return match ? match[1] : null;
}
function listcardsdrawn() {
    var seen = {};
    return $('#resultlist a.deckswipe[data-card]').map(function() {
	var card = {cardid: Number($(this).data('card')), printing: Number($(this).data('printing')) || 0};
	var key = card.cardid+'/'+card.printing, first = !seen[key];
	seen[key] = true;
	return first ? card : null;
    }).get();
}
// the printing it was opened on, else any row of the card (a picked Version needn't be a row of the list)
function listcardindex(listid,id,prid) {
    var order = listcardorder[listid] || [];
    var index = order.findIndex(function(c) { return c.cardid == id && c.printing == (prid || 0); });
    return index < 0 ? order.findIndex(function(c) { return c.cardid == id; }) : index;
}
// docard: the qs to draw this card with
function listcardqs(id,prid,qs,opening) {
    var listid = cardqslist(qs);
    if(!qs && opening && currentresulttab() == 'list' && $('#lastlistid').val()) {
	listid = $('#lastlistid').val();
    }
    var index = listid ? listcardindex(listid, id, prid) : -1;
    if(index >= 0) {
	listcardspot = index;
	return 'listid='+listid;
    }
    // a list's qs with the card not in it: its last copy left (stepping carries on), or a reload, and the list isn't drawn
    return cardqslist(qs) && !(listcardorder[listid] || []).length ? null : qs;
}
function listcardstep(id,qs,step) {
    var listid = cardqslist(qs), order = listcardorder[listid] || [];
    var index = listcardindex(listid, id, $('#lastcardid').data('prid'));
    // left the list: the row after it now sits at its old spot
    var to = order[index < 0 ? listcardspot + Math.min(step, 0) : index + step];
    if(to && cache_card_is(to.cardid)) {
	docardid(to.cardid, to.printing || null, qs);
    } else if(to) {
	cardfetch(to.cardid, to.printing || null, qs);
    }
}

function cardprev(id,qs) {
    if(cardqslist(qs)) {
	listcardstep(id,qs,-1);
	return;
    }
    var index = searchcache[database]['querydata'][qs].indexOf(id);
    if(index>0) {
	docardid(searchcache[database]['querydata'][qs][index-1],null,qs);
    }
}

// TODO: er.. .lastsearchquery is getting messy with being able to load searches?  or will it work...
function cardnext(id,qs) {
    if(cardqslist(qs)) {
	listcardstep(id,qs,1);
	return;
    }
    var index = searchcache[database]['querydata'][qs].indexOf(id);
    if((index >= searchcache[database]['querydata'][qs].length - 5) && (searchcache[database]['querydata'][qs].length < searchpageable(qs))) {
	searchnextpage(qs);
    }
    if(index < searchcache[database]['querydata'][qs].length - 1) {
	docardid(searchcache[database]['querydata'][qs][searchcache[database]['querydata'][qs].indexOf(id)+1],null,qs);
    }
}

// narrow screens (phones): the search sidebar is a slide-over panel, opened from the menubar (body.mobilesearch).
// Phones held sideways count too (coarse pointer, short screen); same query as the phone block in oracle.css.
function narrowscreen() {
    return window.matchMedia('(max-width: 768px), (pointer: coarse) and (max-height: 500px)').matches;
}
function mobilesearchtoggle(open) {
    // start the panel below the menubar (when it's on screen) so the button that toggles it stays reachable. Read before
    // the class changes, so the read doesn't make the browser restyle and lay out the page inside the tap (INP)
    var top = Math.max(0, $('div.menubar')[0].getBoundingClientRect().bottom);
    var shown = $('body').toggleClass('mobilesearch', open).hasClass('mobilesearch');
    $('#sidebar').css('top', top);
    if(shown) {
	$('#sidebar').removeClass('sidebarstowed');
    } else {
	afterpaint(function() { if(!$('body').hasClass('mobilesearch')) { $('#sidebar').addClass('sidebarstowed'); } });
    }
}
// tapping the results while the panel is open closes it
$(document).on('click', '#maincontent', function() {
    mobilesearchtoggle(false);
});
// menubar Search Results button: go to the search results; if they're already on screen, show/hide the search form
// (the slide-over panel on narrow screens, the sidebar collapse on desktop)
function searchviewbutton() {
    if(currentresulttab() != 'search') {
	showview('resultsearch');
	if(narrowscreen() && !$('#lastsearchquery').val()) {
	    mobilesearchtoggle(true); // no search yet: nothing to show but the form
	}
    } else if(narrowscreen()) {
	mobilesearchtoggle();
    } else if($('#sidebar').is(':visible')) {
	sidebarcloser();
    } else {
	sidebaropener();
    }
}
// wide screens: Help, the Bookshelf and Public lists don't use the search form, so it starts collapsed there. Opening or
// closing it by hand holds for those views together, and separately for the others. The phone layout ignores this (oracle.css).
var sidebarnosearch = {resulthelp: true, resultrules: true, resultpublic: true, resulttrades: true, resultmessages: true};
var sidebaropen = {search: true, nosearch: false};
var sidebarview = '';
function sidebarkind() {
    return sidebarnosearch[sidebarview] ? 'nosearch' : 'search';
}
function sidebarfit(view) {
    sidebarview = view;
    $('#sidebar').toggle(sidebaropen[sidebarkind()]);
    $('#sidebaropener').toggle(!sidebaropen[sidebarkind()]);
}
function sidebarcloser() {
    if(narrowscreen()) {
	mobilesearchtoggle(false);
	return;
    }
    sidebaropen[sidebarkind()] = false;
    sidebarfit(sidebarview);
}
function sidebaropener() {
    sidebaropen[sidebarkind()] = true;
    sidebarfit(sidebarview);
}

//TDOO;  maybe ex should go back to search period - maybe scrolling through cards in search should do replacestate
//TODO:  going back to top level should clear search.
//TODO: button to reset/clear search  (escape as a keystroke as well?)
//TODO:  better right/left buttons
//TODO: right after a search, if right arrow is hit before any other keystroke, open first card in the list
//TODO:  keywords in search results clickable to make new search, etc.
//TODO: inside cardtemplate, choose picture corresponding to the search if a particular set

// ********************* CACHING ********************
// ** searchcache could overrun localstorage pretty fast, so cache searches/cards in memory
function cache_card(carddata) {
    searchcache[database]['data'][carddata.cardid] = carddata;
}
function cache_card_remove(cardid) {
  delete searchcache[database]['data'][cardid];
}
function cache_card_fetch(cardid) {
  if(searchcache[database]['data'][cardid]) {
    return     JSON.parse(JSON.stringify(searchcache[database]['data'][cardid]));
  } else {
    return {};
  }

}
function cache_card_is(cardid) {
    return searchcache[database]['data'].hasOwnProperty(cardid);
}

// cache selects, and login info more absolutely
function cache_select(sel,selval=null) {
    if(selval !== null) {
	cache_thing("searchselecttime",sel,Date.now());
    }
    return cache_thing("searchselect",sel,selval);
}
function cache_thing(thing,sel,selval=null,del=false) {
    // query
    if(selval === null && !del) {
	if (typeof(Storage) !== "undefined") {
	    return JSON.parse(window.localStorage.getItem(database+"_"+thing+"_"+sel));
	} else {
	    return nolocalstore[database+"_"+thing+"_"+sel];
	}
    } else {
	// set
	if (typeof(Storage) !== "undefined") {
	    if(del) {
		window.localStorage.removeItem(database+"_"+thing+"_"+sel);
	    } else {
		window.localStorage.setItem(database+"_"+thing+"_"+sel,JSON.stringify(selval));
	    }
	} else {
	    if(del) {
		delete nolocalstore[database+"_"+thing+"_"+sel]
	    } else {
		nolocalstore[database+"_"+thing+"_"+sel] = selval;
	    }
	}
    }
}
function cache_session(thing,selval=null) {
  if(selval === null) {
	  if (typeof(Storage) !== "undefined") {
	    return JSON.parse(window.localStorage.getItem("session_"+thing));
	  } else {
	    return nolocalstore["session_"+thing];
	  }
  } else {
	  // set
	  if (typeof(Storage) !== "undefined") {
	    if(selval === undefined) {
		    window.localStorage.removeItem("session_"+thing);
	    } else {
		    window.localStorage.setItem("session_"+thing,JSON.stringify(selval));
	    }
	  } else {
	    if(selval === undefined) {
		    delete nolocalstore["session_"+thing]
	    } else {
		    nolocalstore["session_"+thing] = selval;
	    }
	  }
  }
}


//**********************************************************  modal window ****************

function modal(title,content) {
    $('#modal').removeData('guard').removeClass('cardeditmodal rulingmodal rulingrefmodal artphotomodal artistmodal');
    $('#modal-title').html(title);
    $('#modal-content').html(content);
    $('#modal').css('display','block');
}

function modalconfirm(title,content,handler,contentafter='') {
  $('#modal').removeData('guard').removeClass('cardeditmodal rulingmodal rulingrefmodal artphotomodal artistmodal');
  $('#modal-title').html(title);
  $('#modal-content').html(content+$('#modalconfirm').html().replace("CONFIRMYES",handler)+contentafter);
  $('#modal').css('display','block');
}

function erasemodal() {
    $('#modal-content').html('');
    $('#modal-title').html('');
}

function nomodal() {
    $('#modal').css('display','none');
}
// the X and a click outside the box: a modal can set a guard (data 'guard') that returns false to stay open
function modalclose() {
    var guard = $('#modal').data('guard');
    if(guard && !guard()) {
	return;
    }
    $('#modal').removeData('guard');
    nomodal();
}
// Links in a card's rulings (the card-level "ruling" field, card details): a rulebook page on the
// Rules shelf (#rulebook=<id>,#page=<n>), an image or a PDF opens in the modal; any other page opens
// in a small window of its own, since most sites refuse to load inside another page.
// Ctrl/Cmd/Shift-click leaves the browser to open it as usual. A rulebook page opens scrolled to the ruling's
// place on it (#find, #line, #at, matched as the Rules viewer does), marked; hovering the link (mouse) shows
// that place in a small popup, like the trait links.
$(document).on('click', 'dd.rulings a[href]', function(e) {
  if(e.metaKey || e.ctrlKey || e.shiftKey || e.button) { return; }
  e.preventDefault();
  $('#traitpop').hide();
  rulingpopup($(this).attr('href'), $(this).text());
});
$(document).on('mouseenter', '#resultcard dd.rulings a[href*="#rulebook="]', function() {
  if(lastpointertype != 'mouse' || $('#traitpop').hasClass('traitpoptouch') && $('#traitpop').is(':visible')) { return; }
  rulingpeek(this, false);
}).on('mouseleave', '#resultcard dd.rulings a[href*="#rulebook="]', function() {
  if(!$('#traitpop').hasClass('traitpoptouch')) { rulingpeeking = null; $('#traitpop').removeData('ruling').hide(); }
});
// the place a ruling's rulebook link points at, in the trait popup: by el on hover (mouse), or after a long-press
// (touch), centred, with Open page and Close (as traitpopshow)
var rulingpeeking = null;   // the link being peeked at, while a #sec link's book loads (the mouse may leave first)
function rulingpeek(el,touch) {
  rulingpeeking = el;
  rulingresolve(rulinglink($(el).attr('href')), function(l) { if(rulingpeeking == el) { rulingpeekshow(el, touch, l); } });
}
function rulingpeekshow(el,touch,l) {
  var label = $(el).text(), w = Math.min(touch ? 420 : 560, window.innerWidth - 16);
  var pop = $('#traitpop');
  if(!pop.length) { pop = $('<div id="traitpop"></div>').appendTo('body'); }
  pop.toggleClass('traitpoptouch', touch).data('ruling', el).html('<div class="traitpophead">'+$('<div>').text(label).html()+'</div>'+
    '<div class="rulingview rulingpeek"><div class="rulingpage"><img src="'+rulingpageurl(l, 'master')+'" alt=""></div></div>'+
    (touch ? '<span class="button gray traitpopopen">Open page '+l.page+'</span><span class="button gray traitpopclose" onclick="$(\'#traitpop\').hide();">Close</span>' :
      '<div class="traitpopfoot">Click to open the page</div>'));
  if(touch) {
    pop.find('.traitpopopen').on('click', function() { pop.hide(); rulingpopup($(el).attr('href'), label); });
  }
  var place = function() {
    if(pop.data('ruling') != el) { return; }
    if(touch) { pop.css({width: w, left: (window.innerWidth - w) / 2, top: '6vh', bottom: 'auto'}).show(); } else { popnear(pop, el, w); }
  };
  place();
  rulingshowplace(pop.find('.rulingview'), l, true, place);
}
// A card's rulings start partly shown: the first rulingsfew, then "Show N more" (and "Show fewer" back). The
// arrow by the label folds the whole list away to "Show N rulings", which opens it again partly shown.
var rulingsfew = 3;
function rulingsfold(where) {
  $(where).find('dd.rulings').each(function() {
    var dd = $(this), n = dd.children('div').length, more = n - rulingsfew;
    var plural = function(k,extra) { return k+' '+(extra ? 'more ' : '')+(k == 1 ? 'ruling' : 'rulings'); };
    dd.prev('dt').prepend('<span class="rulingsfoldbtn" role="button" tabindex="0" aria-expanded="true" title="Hide the rulings">&#9662;</span>');
    dd.append('<span class="rulingsopen" role="button" tabindex="0">Show '+plural(n)+'</span>');
    if(more > 0) {
      dd.addClass('rulingssome').append('<span class="rulingsmore" role="button" tabindex="0" data-more="Show '+plural(more,true)+'">Show '+plural(more,true)+'</span>');
    }
    // only counted so far (a search hit): folded, and opening fetches them (rulingsfill)
    if(dd.find('.rulingpending').length) {
      dd.addClass('rulingsnone').prev('dt').find('.rulingsfoldbtn').html('&#9656;')
        .attr({'aria-expanded': 'false', title: 'Show the rulings'});
    }
  });
}
// a folded card's rulings, fetched when opened: drawn in place, then folded as a card drawn with them is (partly shown)
function rulingsfill(dd) {
  if(dd.data('loading')) { return; }
  dd.data('loading', true);
  var open = dd.find('.rulingsopen').text('Loading...');
  cardextras(dd.find('.rulingpending').first().data('cardid'), function(card) {
    dd.data('loading', false);
    if(!card) {
      open.text('Could not load the rulings. Try again');
      return;
    }
    var where = dd.parent();
    dd.prev('dt').find('.rulingsfoldbtn').remove();
    dd.removeClass('rulingsnone rulingssome rulingsall').html([].concat(card.ruling || []).map(function(r) { return '<div>'+r+'</div>'; }).join(''));
    rulingsfold(where);
  });
}
$(document).on('click keydown', 'dt .rulingsfoldbtn, dd.rulings .rulingsopen', function(e) {
  if(e.type == 'keydown' && e.key != 'Enter' && e.key != ' ') { return; }
  e.preventDefault();
  var dd = $(this).closest('dt').next('dd.rulings').add($(this).closest('dd.rulings')), open = dd.hasClass('rulingsnone');
  if(open && dd.find('.rulingpending').length) { rulingsfill(dd); return; }
  dd.toggleClass('rulingsnone', !open);
  if(open && dd.hasClass('rulingsall')) { dd.find('.rulingsmore').trigger('click'); }   // opens partly shown again
  dd.prev('dt').find('.rulingsfoldbtn').html(open ? '&#9662;' : '&#9656;')
    .attr({'aria-expanded': open ? 'true' : 'false', title: open ? 'Hide the rulings' : 'Show the rulings'});
});
$(document).on('click keydown', 'dd.rulings .rulingsmore', function(e) {
  if(e.type == 'keydown' && e.key != 'Enter' && e.key != ' ') { return; }
  e.preventDefault();
  var dd = $(this).closest('dd'), all = dd.hasClass('rulingssome');
  dd.toggleClass('rulingssome', !all).toggleClass('rulingsall', all);
  $(this).text(all ? 'Show fewer' : $(this).data('more'));
});
var rulingmark = {};   // the place on the page a rulebook link in a ruling points at (#find, #line, #at, #sec), for Open in the Bookshelf
// a ruling's rulebook link: {book, page, mark: {find, line, at, sec} as written in the link}, or null
function rulinglink(href) {
  var m = /#rulebook=([^,#]+)(?:,#page=(\d+))?/.exec(href || '');
  if(!m) { return null; }
  var mark = {};
  href.replace(/#(find|line|at|sec)=([^,#]*)/g, function(all, k, v) { mark[k] = v; });
  return {book: decodeURIComponent(m[1]), page: parseInt(m[2],10) || 1, mark: mark};
}
// a #sec link's page and place, from the book's section map: done(l) with page, mark.at and mark.sec (the key
// found) filled in; a section the book lacks drops sec and keeps the link's page
var rulingbooks = {};   // book.json url -> its request
function rulingresolve(l,done) {
  if(!l.mark.sec) { done(l); return; }
  var url = dbinfo[database].imageuri+'rulebooks/'+encodeURIComponent(l.book)+'/book.json';
  rulingbooks[url] = rulingbooks[url] || $.ajax({url: url, dataType: 'json', cache: true});
  rulingbooks[url].always(function(book) {
    var place = rulessecplace(book && book.sections, decodeURIComponent(l.mark.sec));
    if(!place) {
      delete l.mark.sec;
      done(l);
      return;
    }
    Object.assign(l, {page: place.page});
    Object.assign(l.mark, {sec: place.key, at: place.at});
    if(l.mark.find && !rulessecfindok(decodeURIComponent(l.mark.find))) { delete l.mark.find; }
    if(!l.mark.find) { done(l); return; }
    rulessecfind(l.book, place, decodeURIComponent(l.mark.find), function(p) {   // the phrase's page; else the section's heading
      if(p) { l.page = p; } else { delete l.mark.find; }
      if(p && p != place.page) { l.mark.at = 0; }   // past the section's page: from the top
      done(l);
    });
  });
}
function rulingpageurl(l,size) {
  return dbinfo[database].imageuri+'rulebooks/'+encodeURIComponent(l.book)+'/'+String(l.page).padStart(3,'0')+'_'+size+'.webp';
}
// the place a link points at on its page: done({y, bands, x: [left, right] of its lines}) in 1/10000ths of the
// page, or done(null)
var rulinglines = {};   // lines/<NNN>.json url -> its request
function rulingplace(l,done) {
  var mark = rulesmarkparse(l.mark);
  if(mark.at && !mark.sec && !mark.find) { done({y: mark.at * 100, bands: [], x: [0, 10000]}); return; }
  if(!mark.find && !mark.line && !mark.sec) { done(null); return; }
  var url = dbinfo[database].imageuri+'rulebooks/'+encodeURIComponent(l.book)+'/lines/'+String(l.page).padStart(3,'0')+'.json';
  rulinglines[url] = rulinglines[url] || $.ajax({url: url, dataType: 'json', cache: true});
  rulinglines[url].done(function(lines) {
    var words = rulesmarkwords(lines, mark);
    if(!words.length) { done(null); return; }
    var whole = [];   // every word of the lines the place is on
    words.forEach(function(lw) { lines[lw[0]][1].forEach(function(w, j) { whole.push([lw[0], j]); }); });
    var full = rulesmarkbands(lines, whole);
    done({y: lines[words[0][0]][1][words[0][1]][1], bands: rulesmarkbands(lines, words),
          x: [Math.min.apply(null, full.map(b => b[0])), Math.max.apply(null, full.map(b => b[2]))]});
  }).fail(function() { done(null); });
}
// mark the place in view (.rulingview holding .rulingpage > img) and scroll it a third of the way down; peek (the
// hover popup): zoomed to the width of the place's lines, a short window onto it. done() once drawn
function rulingshowplace(view,l,peek,done) {
  var img = view.find('img');
  rulingplace(l, function(place) {
    var tries = 0;
    var draw = function() {
      if(!place || !view.closest('body').length) { if(done) { done(); } return; }
      var page = view.find('.rulingpage');
      if(!page.height() || !view.innerHeight()) {   // not laid out yet (the modal still opening)
        if(++tries < 40) { setTimeout(draw, 50); }
        return;
      }
      page.find('.rulesmark').remove();
      page.append(place.bands.map(function(b) { return rulesmarkdiv('rulesmarkplace', b); }).join(''));
      if(peek) {   // the lines' width (plus a margin) fills the popup, at most 2x
        var span = Math.min(1, Math.max(.5, (place.x[1] - place.x[0]) / 10000 + .06));
        page.css('width', (100 / span)+'%');
        view.scrollLeft(Math.max(0, (place.x[0] / 10000 - .03) * page.width()));
      }
      view.scrollTop(place.y / 10000 * page.height() - view.innerHeight() / 3);
      if(done) { done(); }
    };
    if(img[0].complete && img[0].naturalWidth) { draw(); } else { img.one('load', draw); }
  });
}
function rulingpopup(href,label) {
  var l = rulinglink(href);
  if(l) { rulingresolve(l, function(l) { rulingpopupshow(href, label, l); }); } else { rulingpopupshow(href, label, null); }
}
function rulingpopupshow(href,label,l) {
  var esc = s => $('<div>').text(s).html();
  var title = esc(label || 'Ruling');
  if(l) {
    rulingmark = l.mark;
    modal(title,'<div class="rulingview"><div class="rulingpage"><img src="'+esc(rulingpageurl(l, 'master'))+'" alt="'+title+'"></div></div>'+
      '<p><span class="button gray" onclick="rulingopenrules(\''+addslashes(l.book)+'\','+l.page+');">Open in the Bookshelf</span></p>');
    $('#modal').addClass('rulingmodal');   // first: it makes the view scroll
    rulingshowplace($('#modal .rulingview'), l, false);
  } else if(/\.(png|jpe?g|gif|webp)(\?|$)/i.test(href)) {
    modal(title,'<div class="rulingview"><img src="'+esc(href)+'" alt="'+title+'"></div>'+
      '<p><a class="button gray" href="'+esc(href)+'" target="_blank" rel="noopener">Open in a new tab</a></p>');
  } else if(/\.pdf(#|\?|$)/i.test(href)) {
    modal(title,'<iframe class="rulingview" src="'+esc(href)+'"></iframe>'+
      '<p><a class="button gray" href="'+esc(href)+'" target="_blank" rel="noopener">Open in a new tab</a></p>');
  } else {
    var w = window.open(href, 'ootvruling', 'popup,width=900,height=700');
    if(w) { w.focus(); } else { window.open(href, '_blank', 'noopener'); }
    return;
  }
  $('#modal').addClass('rulingmodal');
}
// Rules Q&A on a card (the card-level "rulingref" field: answers from the rules team, each ending in a link to its
// place in a copy of the digest it came from): card details show a button with the count, which opens the list in
// the modal. A click on an answer opens its digest there, scrolled to the answer, with Back to the list;
// Ctrl/Cmd/Shift-click opens the digest in a new tab.
function rulingrefs(el) {
  var holder = $(el).siblings('.rulingreflist');
  if(holder.find('.rulingpending').length) {
    // only counted so far (a search hit): fetch them, then open (cardextras)
    if($(el).data('loading')) { return; }
    $(el).data('loading', true).addClass('loading');
    cardextras(holder.find('.rulingpending').first().data('cardid'), function(card) {
      $(el).data('loading', false).removeClass('loading');
      if(!card) { return; }
      holder.html([].concat(card.rulingref || []).map(function(r) { return '<div class="rulingref">'+r+'</div>'; }).join(''));
      rulingrefs(el);
    });
    return;
  }
  var title = $('<div>').text('Rules Q&A: '+($(el).data('title') || '')).html();
  var list = $(el).siblings('.rulingreflist').html();
  modal(title, '<div class="rulingreflist">'+list+'</div>');
  $('#modal').addClass('rulingmodal rulingrefmodal').data('rulingrefs', {title: title, list: list});
}
$(document).on('click', '#modal .rulingreflist .rulingref', function(e) {
  var a = $(this).find('a[href]').last();
  if(!a.length || $(e.target).closest('a').length && $(e.target).closest('a')[0] != a[0]) { return; }
  e.preventDefault();
  if(e.metaKey || e.ctrlKey || e.shiftKey) { window.open(a.attr('href'), '_blank', 'noopener'); return; }
  var back = $('#modal').data('rulingrefs');
  $('#modal-title').text(a.text());
  $('#modal-content').html('<iframe class="rulingview" src="'+$('<div>').text(a.attr('href')).html()+'"></iframe>'+
    '<p><span class="button gray rulingrefback">Back to the list</span> '+
    '<a class="button gray" href="'+$('<div>').text(a.attr('href')).html()+'" target="_blank" rel="noopener">Open in a new tab</a></p>');
  $('#modal .rulingrefback').on('click', function() {
    $('#modal-title').html(back.title);
    $('#modal-content').html('<div class="rulingreflist">'+back.list+'</div>');
  });
});
function rulingopenrules(book,page) {
  nomodal();
  rulesstate.book = book;
  rulesstate.page = page;
  rulesstate.q = '';
  Object.assign(rulesstate, rulesmarkparse(rulingmark));   // opens zoomed to the ruling's place, marked
  rulesshowview();
}

// ******************** TRAIT LINKS ********************
// Traits with rules (Cavalry, Kharmic, ...) in Card Details lead to where the books on the Rulebooks shelf
// define them: hovering one shows the rule's text, clicking it opens the book at that place (or, with more
// than one book, a choice of them). From the structure item <game>/traits (ootv-import SCRIPTS/rulebook-traits.py,
// docs/admin/rulebooks.md "Trait links"): books {<id>: {title, year, arc, order}}, editions {<legality>: [book
// ids, the one to prefer first]}, sets {<printing.set>: <legality>}, traits {<trait>: {<book id>: {page, find, text}}},
// textskip [traits marked in the keywords only], arclabel (optional, "printed in %s": the reason an arc's book shows).
// The game's card rows mark where to look: ddclass cardkeywords (L5R keywords, LBS traits) and cardtext.
// A trait's books on a card: the edition of the printing shown, the newest book that defines it, and the last
// complete rules of each arc whose bug the card has; one book only once. A printing's arc is its legality and the
// arc its set was printed in (sets), so a printing with no legality there (a ban, KYD cards) still gets that arc's book.
var traitsdata = {};   // game -> the traits item, false when it has none, or the pending request
function traitsload(done) {
  var game = database, have = traitsdata[game];
  if(have === undefined) {
    have = traitsdata[game] = $.ajax({url: apiuri+'/structure?database='+game+'&key=traits', dataType: 'json'})
      .then(function(data) { traitsdata[game] = (data && data.traits) ? data : false; },
            function() { traitsdata[game] = false; });
  }
  if(have && have.then) { have.always(function() { done(traitsdata[game]); }); } else { done(have); }
}
// the trait a keyword or a word in the text is, or null: tags and &nbsp; dropped, a number after the trait
// dropped (Experienced 2, Experienced 3KYD, Yu 3, Yu *), a plural's s dropped
function traitname(data,word) {
  var w = selectplaintext(word), base = w.replace(/\s+(\d|\*).*$/, '');
  if(data.traits[base]) { w = base; }
  return data.traits[w] ? w : (/s$/.test(w) && data.traits[w.slice(0,-1)]) ? w.slice(0,-1) : null;
}
function traitfanmade(book) {
  return (book.tags || []).indexOf('Fan Made') >= 0;
}
// the books for trait on a card: legal {card, printing: legalities (plain or with &nbsp;), set: the shown printing's
// sets, sets: every printing's}: [{id, why: [...]}] in book order
function traitbooks(data,trait,legal) {
  var defined = data.traits[trait] || {}, out = {};
  var add = function(id, why) {
    if(!defined[id]) { return; }
    out[id] = out[id] || {id: id, why: []};
    if(out[id].why.indexOf(why) < 0) { out[id].why.push(why); }
  };
  var edition = function(legality) {
    return (data.editions[selectplaintext(legality)] || []).find(function(id) { return defined[id]; });
  };
  var printed = function(sets) { return sets.map(function(s) { return (data.sets || {})[s]; }).filter(Boolean); };
  legal.printing.concat(printed(legal.set)).forEach(function(l) { add(edition(l), 'this printing'); });
  var bynewest = Object.keys(defined).sort(function(a,b) { return (data.books[b].order ?? 0) - (data.books[a].order ?? 0); });
  add(bynewest[0], 'newest rules');
  if(traitfanmade(data.books[bynewest[0]])) {   // the fan rules changed AEG's: show AEG's newest beside them
    add(bynewest.find(function(id) { return !traitfanmade(data.books[id]); }), 'newest AEG rules');
  }
  // why an arc's book shows: the item's arclabel ("%s" is the arc; LBS "printed in %s"), else L5R's "<arc> bug"
  legal.card.concat(printed(legal.sets)).forEach(function(l) { add(edition(l), (data.arclabel || '%s bug').replace('%s', selectplaintext(l))); });
  return Object.values(out).sort(function(a,b) { return (data.books[a.id].order ?? 0) - (data.books[b.id].order ?? 0); });
}
// mark the traits in a card's keywords (a book after each) and the first time each is named in its text
function traitsmark(scope,cardid,legal) {
  traitsload(function(data) {
    var area = $(scope);
    if(!data || $("#lastcardid").val() != cardid) { return; }
    area.data('traits', legal);
    if(area.find('[data-trait]').length) { return; }   // already marked (the card drawn once, two calls)
    area.find('dd.cardkeywords a').each(function() {
      var trait = traitname(data, $(this).html());
      if(trait) {
        $(this).attr('data-trait', trait).after(' <span class="traitbook" data-trait="'+trait+'" title=""><svg class="feather"><use xlink:href="res/feather-sprite.svg#book-open"></svg></span>');
      }
    });
    // textskip: traits the text mostly names as something else (Honor: gaining and losing Honor), keywords only
    var names = Object.keys(data.traits).filter(function(n) { return (data.textskip || []).indexOf(n) < 0; })
      .sort(function(a,b) { return b.length - a.length; });
    if(!names.length) { return; }
    var re = new RegExp('\\b('+names.map(function(n) { return n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|')+')s?\\b(?![-\u2010\u2011]\\w)', 'g');   // not part of a name (Utaku Yu-Pan)
    area.find('dd.cardtext').each(function() {
      var seen = {}, nodes = [], walk = document.createTreeWalker(this, NodeFilter.SHOW_TEXT);
      while(walk.nextNode()) {
        if(!$(walk.currentNode).closest('a').length) { nodes.push(walk.currentNode); }
      }
      nodes.forEach(function(node) {
        var text = node.nodeValue, html = '', last = 0, m;
        re.lastIndex = 0;
        while((m = re.exec(text))) {
          if(seen[m[1]]) { continue; }
          seen[m[1]] = true;
          html += $('<div>').text(text.slice(last, m.index)).html()+'<span class="traitword" data-trait="'+m[1]+'">'+$('<div>').text(m[0]).html()+'</span>';
          last = m.index + m[0].length;
        }
        if(last) { $(node).replaceWith(html+$('<div>').text(text.slice(last)).html()); }
      });
    });
  });
}
function traitesc(s) {
  return $('<div>').text(s == null ? '' : String(s)).html();
}
function traitbooktitle(book) {
  return traitesc(book.title)+(book.subtitle ? ' '+traitesc(book.subtitle) : '')+(book.year ? ' ('+book.year+')' : '')+
    (traitfanmade(book) ? ' <span class="traitfan">Fan Made</span>' : '');
}
// why a book is listed: "this printing" as a mark first (like Fan Made), the other reasons after it
function traitwhy(why) {
  var rest = why.filter(function(w) { return w != 'this printing'; });
  return (rest.length < why.length ? '<span class="traitprint">this printing</span>'+(rest.length ? ' ' : '') : '')+traitesc(rest.join(', '));
}
// the books for a marked trait in the card shown
function traitcandidates(el) {
  var data = traitsdata[database], legal = $(el).closest('#resultcard').data('traits');
  return (data && legal) ? traitbooks(data, $(el).data('trait'), legal) : [];
}
// a rule cut for the hover, at the last sentence end before about 420 characters (as rulebook-traits.py does)
function traitshort(text) {
  if(text.length <= 420) { return text; }
  var cut = text.slice(0, 420), i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('.) '));
  return i > 120 ? cut.slice(0, i + 1)+' …' : cut.replace(/\s+\S*$/, '')+'…';
}
// the trait's rule from each of its books, by el: on hover (mouse), or after a long-press (touch), when it
// takes taps: an Open button per book and Close (a tap outside closes it too)
function traitpopshow(el,touch) {
  var data = traitsdata[database], trait = $(el).data('trait'), books = traitcandidates(el);
  if(!books.length) { return; }
  // on hover, only the printing's own book (else the first) shows a long rule whole, so the popup fits the screen
  var whole = touch ? null : (books.find(function(b) { return b.why.indexOf('this printing') >= 0; }) || books[0]).id;
  var pop = $('#traitpop');
  if(!pop.length) { pop = $('<div id="traitpop"></div>').appendTo('body'); }
  pop.toggleClass('traitpoptouch', touch).html('<div class="traitpophead">'+traitesc(trait)+'</div>'+books.map(function(b) {
    var open = touch ? '<span class="button gray traitpopopen" onclick="traitopen(\''+addslashes(b.id)+'\',\''+addslashes(trait)+'\');">Open page '+
      data.traits[trait][b.id].page+'</span>' : '';
    return '<div class="traitpopbook"><b>'+traitbooktitle(data.books[b.id])+'</b> <span class="traitwhy">'+traitwhy(b.why)+
      '</span><div>'+traitesc(touch || b.id == whole ? data.traits[trait][b.id].text : traitshort(data.traits[trait][b.id].text))+'</div>'+open+'</div>';
  }).join('')+(touch ? '<span class="button gray traitpopclose" onclick="$(\'#traitpop\').hide();">Close</span>' :
    '<div class="traitpopfoot">'+($(el).is('a') ? 'Click <svg class="feather"><use xlink:href="res/feather-sprite.svg#book-open"></svg> to open the rulebook' : books.length > 1 ? 'Click to choose a book' : 'Click to open the page')+'</div>'));
  var w = Math.min(420, window.innerWidth - 16);
  if(touch) {   // centred on the screen, scrolling inside, so Close is always in reach
    pop.css({width: w, left: (window.innerWidth - w) / 2, top: '6vh', bottom: 'auto'}).show().scrollTop(0);
    return;
  }
  popnear(pop, el, w);
}
// show a hover popup w wide under el, or above it when there's no room below
function popnear(pop,el,w) {
  var r = el.getBoundingClientRect();
  pop.css({width: w, left: Math.max(8, Math.min(r.left, window.innerWidth - w - 8)), top: r.bottom + 4, bottom: 'auto'}).show();
  if(r.bottom + 4 + pop.outerHeight() > window.innerHeight && r.top > window.innerHeight / 2) {   // no room below: above it
    pop.css({top: 'auto', bottom: window.innerHeight - r.top + 4});
  }
}
$(document).on('mouseenter', '#resultcard [data-trait]', function(e) {
  if(lastpointertype != 'mouse' || $('#traitpop').hasClass('traitpoptouch') && $('#traitpop').is(':visible')) { return; }
  traitpopshow(this, false);
}).on('mouseleave', '#resultcard [data-trait]', function() {
  if(!$('#traitpop').hasClass('traitpoptouch')) { $('#traitpop').hide(); }
});
$(document).on('mouseenter', '.helpq', function() {
  if(lastpointertype != 'mouse' || $('#traitpop').hasClass('traitpoptouch') && $('#traitpop').is(':visible')) { return; }
  var el = this;
  helpload(function() { helppeek(el, false); });
}).on('mouseleave', '.helpq', function() {
  if(!$('#traitpop').hasClass('traitpoptouch')) { $('#traitpop').removeData('help').hide(); }
});
// touch: a long-press shows it (instead of the browser's link menu); the tap that ends the press does nothing.
// The same for a ruling's rulebook link (rulingpeek)
// and for a "?" help link (helppeek, help.js)
var POPTARGETS = '#resultcard [data-trait], #resultcard dd.rulings a[href*="#rulebook="], .helpq';
function poptargetshow(el,touch) {
  if($(el).is('.helpq')) { helpload(function() { helppeek(el, touch); }); return; }
  if($(el).is('[data-trait]')) { traitpopshow(el, touch); } else { rulingpeek(el, touch); }
}
var traitpress = null, traitpressed = 0;
$(document).on('pointerdown', POPTARGETS, function(e) {
  if(e.originalEvent.pointerType == 'mouse') { return; }
  var el = this;
  clearTimeout(traitpress);
  traitpress = setTimeout(function() { traitpressed = Date.now(); poptargetshow(el, true); }, 500);
}).on('pointerup pointercancel pointerleave', POPTARGETS, function() {
  clearTimeout(traitpress);
}).on('contextmenu', POPTARGETS, function(e) {
  if(lastpointertype != 'mouse') { e.preventDefault(); }
}).on('pointerdown', function(e) {
  if($('#traitpop').is(':visible') && !$(e.target).closest('#traitpop, '+POPTARGETS).length) { $('#traitpop').hide(); }
});
document.addEventListener('click', function(e) {   // capture: before a keyword link's own onclick
  if(Date.now() - traitpressed < 1000) {   // the long-press's own tap, wherever it lands (the popup may be under it)
    traitpressed = 0;
    e.preventDefault();
    e.stopPropagation();
  }
}, true);
// click: one book opens at the trait's place; more than one, a choice (each with its text)
$(document).on('click', '#resultcard .traitbook, #resultcard .traitword', function(e) {
  e.preventDefault();
  $('#traitpop').hide();
  var data = traitsdata[database], trait = $(this).data('trait'), books = traitcandidates(this);
  if(books.length == 1) {
    traitopen(books[0].id, trait);
  } else if(books.length) {
    modal(traitesc(trait)+' in the rulebooks', books.map(function(b) {
      return '<div class="traitchoice"><p><span class="button gray" onclick="traitopen(\''+addslashes(b.id)+'\',\''+addslashes(trait)+'\');">'+
        traitbooktitle(data.books[b.id])+', page '+data.traits[trait][b.id].page+'</span></p><p class="traitwhy">'+traitwhy(b.why)+
        '</p><p>'+traitesc(data.traits[trait][b.id].text)+'</p></div>';
    }).join(''));
  }
});
function traitopen(book,trait) {
  var place = traitsdata[database].traits[trait][book];
  $('#traitpop').hide();
  nomodal();
  Object.assign(rulesstate, {book: book, page: place.page, q: ''}, rulesmarkparse({find: encodeURIComponent(place.find)}));
  rulesshowview();
}
function generalnomodal(div,event) {
    if(event.target == div) {
	modalclose();
    }
}

// ******************** PUBLIC LISTS ********************
// The Public lists view (#view=public, #publiclists=<query>): every list someone marked public, searched
// through ootv-search GET /publiclists (an OpenSearch index of the lists with their cards' titles and,
// for l5r, stronghold, clan and the formats all the deck's cards are legal in). A result opens in the
// list view like a shared deck link (listinfo: /list when logged in, else /publiclist).
// The query is the form's fields plus cardid (card view link) and owner ("more by this player").
// Decks shows only decks; someone's other lists (collections, haves, wants) show under them (an owner filter,
// from People or "by ..."), where the type select appears. Formats counts decks only (server side).
// Most played (group=cards) ranks the cards of the decks found, by how many decks play each or by copies.
// Decks, People and Most played load publicpagesize at a time; scrolling to the end loads more (publicloadmore).
// My lists (the form's mine select, logged in): the same search over your own lists, private ones too, through
// /list action=search (the same index, always filtered on you); every list type, and no People view.
// The Card box takes a title, or a card's number (#1234) for exactly that card (two cards can share a title).
// The statistics views (Formats, Most played) also have All decks in the mine select (everyone, logged in or not:
// every deck, private ones too, as counts; ootv-search /publiclists scope=all, which drops the name search and owner),
// their default (the user, 2026-11-16): entering them from another view picks it, and Public lists there is mine=public
// in the URL
// and Legal decks only (on by default: legal=1, illegal decks left out; off is legal=0 in the URL).
var publicpagesize = 24;
var lastpublicquery = null;   // the query on screen (null: never searched)
var publicshown = 0;          // results on screen for it
var publicmoretotal = 0;      // how many it has in all (more to load while publicshown is less)
var publicseq = 0;            // each new search's number: answers to an older one (a slow view switch) are dropped
var publicxhr = null;         // the request on its way (a new search aborts it)
var publicextra = {};         // cardid / owner filters, with the label their chip shows
var publicsearching = false;  // a search is on its way (showview doesn't start another)
// where a deck's format came from (derived.formatsource), when it isn't the owner's own setting
var publicformatnote = {'name': ['from the name', 'The owner didn\'t set a format; this one starts the deck\'s name'],
                        'cards': ['guessed', 'The owner didn\'t set a format; guessed from where all the cards are legal']};

// the search is over your own lists (My lists), not the public ones
function publicmine() {
  return $('#publicform [name="mine"]').val() == '1' && listloggedin();
}
// Formats and Most played: the views All decks and Legal decks only apply to
function publicstatsview(group) {
  return group == 'formats' || group == 'cards';
}
// the statistics are over every deck, private ones too (All decks)
function publicall() {
  return $('#publicform [name="mine"]').val() == 'all' && publicstatsview($('#publicform [name="group"]').val() || '');
}
// the form's parts that depend on the view and login: All decks only in the statistics views (else Public lists),
// My lists only logged in, the select whenever it has a choice, Legal decks only in the statistics views, and no
// name search over All decks
function publicformstate() {
  var stats = publicstatsview($('#publicform [name="group"]').val() || '');
  var sel = $('#publicform [name="mine"]');
  if((sel.val() == 'all' && !stats) || (sel.val() == '1' && !listloggedin())) {
    sel.val('');
  }
  sel.find('option[value="1"]').prop('hidden', !listloggedin());
  sel.find('option[value="all"]').prop('hidden', !stats);
  sel.toggle(listloggedin() || stats);
  $('#publicform .publiclegal').toggle(stats);
  $('#publicform [name="q"]').toggle(!publicall());
}
// the form (and extra filters) -> query string, empty fields left out
function publicquery() {
  publicformstate();
  var parts = [];
  $("#publicform").serializeArray().forEach(function(f) {
    if(f.value.trim() !== '') {
      parts.push(encodeURIComponent(f.name)+'='+encodeURIComponent(f.value.trim()));
    }
  });
  if(!$('#publicform [name="legal"]').prop('checked')) {
    parts.push('legal=0');   // on by default, so off is the one kept
  }
  if(publicstatsview($('#publicform [name="group"]').val() || '') && !$('#publicform [name="mine"]').val()) {
    parts.push('mine=public');   // All decks is the statistics' default, so Public lists is the one kept
  }
  ['cardid','owner'].forEach(function(k) {
    if(publicextra[k] && !(k == 'owner' && (publicmine() || publicall()))) {   // My lists: always yours; All decks: nobody's
      parts.push(k+'='+encodeURIComponent(publicextra[k].value));
    }
  });
  // with the card in it: at least one copy, as Most played and the card page's count count it
  if(publicextra.cardid) {
    parts.push('minqty=1');
  }
  return parts.join('&');
}
// what's sent: the query, plus decks only in the Decks view unless it's one person's lists
function publicrequest(query) {
  var mine = publicmine();
  if(mine) {
    delete publicextra.owner;
    if($('#publicform [name="group"]').val() == 'people') {   // no People view of your own lists
      $('#publicform [name="group"]').val('');
      query = query.replace(/(^|&)group=people/g,'');
    }
  }
  var all = publicall();
  query = query.replace(/(^|&)mine=[^&]*/g,'');
  var group = $('#publicform [name="group"]').val() || '';
  // the statistics: legal=1 when checked (legal=0 is the URL's), All decks without the name search
  query = query.replace(publicstatsview(group) ? /(^|&)legal=0/g : /(^|&)legal=[^&]*/g, '');
  if(all) {
    delete publicextra.owner;   // nobody's: counts only
    query = query.replace(/(^|&)q=[^&]*/g,'') + '&scope=all';
  }
  var deckonly = !group && !publicextra.owner && !mine;
  $('#publicform [name="type"]').toggle(!deckonly && group != 'formats' && group != 'cards');
  // Most played: its own order and card type; the list sort means nothing there
  // each pulldown sits in a span with its sort funnel (publicsortpick), shown with it
  $('#publicform [name="order"], #publicform [name="csv"], #publicform .publicsorticon[data-for="order"]').toggle(group == 'cards');
  $('#publicform [name="order"]').closest('.publicsortpick').toggle(group == 'cards');
  $('#publicform [name="sort"], #publicform .publicsorticon[data-for="sort"]').toggle(group != 'cards');
  $('#publicform [name="sort"]').closest('.publicsortpick').toggle(group != 'cards');
  if(group != 'cards') {
    $('#publicform [name="cardtype"]').hide();
  }
  if(group == 'cards') {
    query = query.replace(/(^|&)sort=[^&]*/g,'');
  } else {
    query = query.replace(/(^|&)(order|cardtype)=[^&]*/g,'');
  }
  query = query.replace(/^&/,'');
  return query.replace(/(^|&)type=[^&]*/g,'') + (deckonly ? (query ? '&' : '')+'type=deck' : '');
}
// a query string -> the form and extra filters
function publicfillform(qs) {
  var q = uri2json(qs || '');
  // links from before 2026-11-16 name the home card filters clan= and stronghold=
  if(q.align === undefined && q.clan !== undefined) { q.align = q.clan; }
  if(q.home === undefined && q.stronghold !== undefined) { q.home = q.stronghold; }
  $("#publicform")[0].reset();
  $('#publicform [name="winner"]').prop('checked', q.winner == 1);
  $('#publicform [name="precon"]').prop('checked', q.precon == 1);
  $('#publicform [name="group"]').val(q.group || '');
  // the statistics views: All decks unless the URL says otherwise
  $('#publicform [name="mine"]').val(q.mine == 1 ? '1' : (q.mine == 'all' || (q.mine === undefined && publicstatsview(q.group || '')) ? 'all' : ''));
  $('#publicform [name="legal"]').prop('checked', q.legal != '0');
  ['q','card','type','align','format','home','sort','cardtype','order'].forEach(function(k) {
    var el = $('#publicform [name="'+k+'"]');
    if(q[k] === undefined) {
      return;
    }
    if(el.is('select') && !el.find('option').filter(function() { return this.value == q[k]; }).length) {
      el.append($('<option>').val(q[k]).text(q[k]));   // facet options arrive with the results
    }
    el.val(q[k]);
  });
  ['cardid','owner'].forEach(function(k) {
    if(q[k] === undefined) {
      delete publicextra[k];
    } else if(!publicextra[k] || publicextra[k].value != q[k]) {
      publicextra[k] = {value: q[k], label: k == 'cardid' ? 'card #'+q[k] : 'one player'};
    }
  });
}
// search from the form (from the first result). qs: run this query instead (url, back/forward). replace: don't add history
function publicsearch(page=0, qs=null, replace=false) {
  if(qs !== null) {
    publicfillform(qs);
  }
  var query = publicquery();
  publicfacetsearly();
  $("#publicstatus").text('Searching...').toggleClass('publicstatuscards', ($('#publicform [name="group"]').val() || '') == 'cards');
  publicseq++;
  publicfetch(query, 0, function(data) {
    lastpublicquery = query;
    publicshown = 0;
    updatepublicbuttons();
    $("#publicresults").html('');
    publicrender(data, false);
    seturl(viewstate('public'), replace);
  });
}
// the next publicpagesize results of the query on screen, added at the end
function publicloadmore() {
  if(publicsearching || lastpublicquery === null || publicshown >= publicmoretotal) {
    return;
  }
  $("#publicmore").text('Loading more...');
  publicfetch(lastpublicquery, publicshown, function(data) { publicrender(data, true); });
}
function publicfetch(query, from, done) {
  var request = publicrequest(query);
  var seq = publicseq;
  if(publicxhr) {
    publicxhr.abort();
  }
  publicsearching = true;
  var tail = (request ? '&'+request : '')+'&from='+from+'&size='+publicpagesize;
  publicxhr = $.ajax(Object.assign(publicmine() ? publicminerequest(tail) : {
    url: apiuri+'/publiclists?game='+encodeURIComponent(database)+tail
  }, {
    dataType: 'json',
    success: function(data) {
      if(seq == publicseq) done(data);
    },
    error: function(xhr, status) {
      if(seq == publicseq && status != 'abort') {
        $("#publicstatus").text('Search failed'+(xhr.responseJSON && xhr.responseJSON.error ? ': '+xhr.responseJSON.error : ''));
      }
    },
    complete: function() {
      if(seq != publicseq) return;
      publicxhr = null;
      publicsearching = false;
      publicmorecheck();
    }
  }));
}
// My lists: the same search over your own lists (ootv-search /list action=search; tail: the query string)
function publicminerequest(tail) {
  return {
    url: apiuri+"/list?uid="+getuid()+"&database="+encodeURIComponent(database)+"&action=search"+tail,
    contentType: 'application/json',
    beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());}
  };
}
// "public decks", "of your lists": what the results are, for the status line
function publicnoun(n, deckonly) {
  var noun = deckonly ? (n == 1 ? 'deck' : 'decks') : (n == 1 ? 'list' : 'lists');
  if(publicall()) {
    return noun+' (public and private)';
  }
  return publicmine() ? 'of your '+noun : 'public '+noun;
}
function publicrender(data, append) {
  if(data.groups) {
    renderpublicgroups(data, append);
    var paged = data.group == 'people' || data.group == 'cards';
    publicshown = paged ? data.from + data.groups.length : data.groups.length;
    publicmoretotal = paged ? data.groupstotal : data.groups.length;
  } else {
    renderpublic(data, append);
    publicshown = data.from + data.hits.length;
    publicmoretotal = data.total;
  }
  $("#publicmore").html(publicshown < publicmoretotal ?
    '<button class="button gray" onclick="publicloadmore();">Load more</button>' : '');
}
// infinite scroll: the end of the results coming into view loads more
var publicmoreobserver = null;
function publicmorecheck() {
  if(!window.IntersectionObserver || !document.getElementById('publicmore')) {
    return;
  }
  if(!publicmoreobserver) {
    publicmoreobserver = new IntersectionObserver(function(entries) {
      if(entries.some(function(e) { return e.isIntersecting; }) && $('#resultpublic').is(':visible')) {
        publicloadmore();
      }
    }, {rootMargin: '400px'});
    publicmoreobserver.observe(document.getElementById('publicmore'));
  }
}
// the values of each filter with no filter on: the pulldowns keep them under the ones in these results, so another format
// is one pick away, not a trip through Any format. Fetched once per game and whose lists; the answer redraws the pulldowns
var publicfacetbase = {}, publicfacetlast = {};
function publicfacetbasekey() {
  var mine = publicmine(), all = publicall(), owner = !mine && !all && publicextra.owner ? publicextra.owner.value : '';
  if(all) {   // scope=all answers the statistics only: Most played's facets
    return {key: database+'|all', tail: '&scope=all&group=cards&from=0&size=1'};
  }
  return {key: database+'|'+(mine ? 'mine' : owner), tail: (owner ? '&owner='+encodeURIComponent(owner) : (mine ? '' : '&type=deck'))+'&from=0&size=1'};
}
function publicfacetbasefetch() {
  var b = publicfacetbasekey();
  if(publicfacetbase[b.key]) { return publicfacetbase[b.key]; }
  publicfacetbase[b.key] = {};   // on its way: one request, and nothing to add until it answers
  $.ajax(Object.assign(publicmine() ? publicminerequest(b.tail) : {url: apiuri+'/publiclists?game='+encodeURIComponent(database)+b.tail}, {
    dataType: 'json',
    success: function(data) {
      publicfacetbase[b.key] = data.facets || {};
      if(publicfacetbasekey().key == b.key) {
        Object.keys(publicfacetlast).forEach(function(name) { publicfacetoptions(name, publicfacetlast[name].facet, publicfacetlast[name].label); });
      }
    },
    error: function() { delete publicfacetbase[b.key]; }
  }));
  return publicfacetbase[b.key];
}
function publicfacetoptions(name, facet, label) {
  publicfacetlast[name] = {facet: facet, label: label};
  var el = $('#publicform [name="'+name+'"]');
  var current = el.val();
  var option = function(value, count) {
    var text = (name == 'format' && value == 'none') ? 'No format' : htmlEncode(value);
    return '<option value="'+htmlEncode(value).replace(/"/g,'&quot;')+'">'+text+(count === undefined ? '' : ' ('+count+')')+'</option>';
  };
  var found = (facet || []).map(function(f) { return f.value; });
  var here = (facet || []).map(function(f) { return option(f.value, f.count); }).join('');
  if(current && !found.includes(current)) {
    here += option(current, 0);
    found.push(current);
  }
  var rest = (publicfacetbasefetch()[name] || []).map(function(f) { return f.value; }).filter(function(v) { return !found.includes(v); }).sort();
  var opts = '<option value="">'+label+'</option>';
  opts += !rest.length ? here :
    (here ? '<optgroup label="In these results">'+here+'</optgroup>' : '')+'<optgroup label="Others">'+rest.map(function(v) { return option(v); }).join('')+'</optgroup>';
  el.html(opts).val(current || '');
  // Type is shown or not by publicquery, per view; Card type on Most played only. publicfacetbasefetch redraws every
  // pulldown drawn before, so showing them here would put one in the wrong view, for a frame at least (a layout shift)
  if(name != 'type') {
    el.toggle(name == 'cardtype' && publicfacetkey().indexOf('cards') != 0 ? false : !!current || found.length > 0 || rest.length > 0);
  }
}
// the filter pulldowns and counts from a result's facets. The last ones drawn are kept per game and view
// (publicfacetkey), and publicsearch draws them before its request goes out: the form has its final rows from the
// first paint, not ~85px more once the results arrive (the home card filters and Format appearing), a layout shift (CLS)
function publicfacetkey() {
  var group = $('#publicform [name="group"]').val() || '';
  return (group == 'cards' ? 'cards' : group ? 'groups' : 'decks') + (publicmine() ? '-mine' : '');
}
function publicfacetsdraw(facets, cards) {
  if(!cards) {
    publicfacetoptions('type', (facets.type || []).map(function(f) { return {value: f.value, count: f.count}; }), 'Any type');
    $('#publicform [name="type"] option').each(function() {
      if(this.value && listtypes[this.value]) {
        $(this).text($(this).text().replace(this.value, listtypes[this.value]));
      }
    });
  }
  // the home card filters (game config publiclists.home {type, align}; ootv-search deriveHome): the deck's one card of
  // that type (home), and its align field (align), each named by the game's own words
  var home = (((gameconfig[database] || {}).game || {}).publiclists || {}).home || {};
  var anyof = function(word) { return 'Any '+String(word || '').toLowerCase(); };
  publicfacetoptions('align', home.align ? facets.align : [], anyof((labels[database] || {})['tag'+home.align] || home.align));
  publicfacetoptions('home', home.type ? facets.home : [], anyof(home.type));
  publicfacetoptions('format', facets.format, 'Any format');
  if(cards) {
    publicfacetoptions('cardtype', facets.cardtype, 'Any card type');
  }
  $("#publicwinnercount").text(facets.winner ? '('+facets.winner+')' : '');
  $("#publicpreconcount").text(facets.precon ? '('+facets.precon+')' : '');
}
function publicfacetsremember(facets) {
  try { cache_thing("publicfacets", publicfacetkey(), facets); } catch(e) {}   // a full localStorage: only the shift comes back
}
var publicfacetsdrawn = {};   // per publicfacetkey: drawn this page load (from the cache or a result), so the cache isn't drawn over newer ones
function publicfacetsearly() {
  var key = publicfacetkey();
  if(publicfacetsdrawn[key]) {
    return;
  }
  publicfacetsdrawn[key] = true;
  var cards = key.indexOf('cards') == 0;
  var facets = cache_thing("publicfacets", key);
  if(facets) {
    publicfacetsdraw(facets, cards);
    return;
  }
  // nothing remembered (a first visit): the pulldowns a result brings, empty but in place, so the form doesn't grow
  // when it arrives: the home card filters the game config names, Format, and Card type on Most played
  var home = (((gameconfig[database] || {}).game || {}).publiclists || {}).home || {};
  publicfacetsdraw({}, cards);
  $('#publicform [name="format"]').show();
  $('#publicform [name="align"]').toggle(!!home.align);
  $('#publicform [name="home"]').toggle(!!home.type);
  if(cards) {
    $('#publicform [name="cardtype"]').show();
  }
}
function renderpublic(data, append) {
  publicfacetsdraw(data.facets, false);
  publicfacetsremember(data.facets);
  var chips = Object.keys(publicextra).map(function(k) {
    return '<span class="publicchip">'+htmlEncode(publicextra[k].label)+' <a href="" onclick="delete publicextra[\''+k+'\']; publicsearch(0); return false;">&times;</a></span>';
  }).join(' ');
  var deckonly = !publicextra.owner && !publicmine();
  var mine = publicmine();
  $("#publicstatus").html(chips+' '+data.total+' '+publicnoun(data.total, deckonly));
  var html = data.hits.map(function(h) {
    var d = h.derived || {};
    var meta = [listtypes[h.type] || h.type];
    if(d.align) meta.push(d.align);
    if(d.home) meta.push(d.home.title);
    meta = meta.map(htmlEncode);
    if(d.align) { meta[1] = clanmon(d.align)+meta[1]; }
    var counts = deckcounthtml(d.fatecount || d.dynastycount ? [{"name": "Dynasty", "copies": d.dynastycount}, {"name": "Fate", "copies": d.fatecount}] : [],
			       h.totalcount || 0, h.buildbad)+deckbuildownmark(h)+similarbadge(h.similar, h.listid, mine);
    var when = String(h.modified || h.created || '').slice(0,10);
    var format = d.format ? '<div class="dircardmeta">Format: <b>'+legalitybug(d.format)+htmlEncode(d.format)+'</b>'+
      (publicformatnote[d.formatsource] ? ' <span class="publicformatsource" title="'+publicformatnote[d.formatsource][1]+'">('+publicformatnote[d.formatsource][0]+')</span>' : '')+'</div>' : '';
    var formats = (d.cardslegal || []).length ? '<div class="publicformats" title="Every card in this deck is legal in these formats (the deck itself isn\'t checked: size, MRPs, ban limits)">All cards legal for: '+
      d.cardslegal.map(function(f) { return '<span>'+legalitybug(f)+htmlEncode(f)+'</span>'; }).join('')+'</div>' : '';
    var precon = h.precon ? '<div class="publicprecon"><svg class="feather"><use xlink:href="res/feather-sprite.svg#package"></svg> Pre-constructed: '+htmlEncode(h.precon.product || '')+(h.precon.year ? ' ('+htmlEncode(h.precon.year)+')' : '')+'</div>' : '';
    var award = h.award ? '<div class="publicaward"><svg class="feather"><use xlink:href="res/feather-sprite.svg#award"></svg> '+htmlEncode(h.award.result || 'Tournament')+': '+htmlEncode(h.award.event || '')+(h.award.year ? ' ('+htmlEncode(h.award.year)+')' : '')+'</div>' : '';
    return '<div class="directorycard publiccard" data-open="list" data-listid="'+h.listid+'">'+
      '<div class="dircardhead"><a class="dircardname" href="#game='+database+',#listid='+h.listid+'" onclick="openpubliclist('+h.listid+'); return false;">'+(d.clan ? clanmon(d.clan) : '')+htmlEncode(h.name || 'Unnamed list')+'</a></div>'+
      '<div class="dircardbody">'+
        award+precon+
        '<div class="dircardmeta">'+meta.join(' &middot; ')+'</div>'+
        format+
        '<div class="dircardmeta">'+counts+(h.card ? ' &middot; <b>'+h.card.quantity+'&times;</b> the card' : '')+'</div>'+
        '<div class="dircardmeta">'+(mine ? (h.public ? 'Public' : (h.unlisted ? 'Unlisted' : 'Private')) :
          'by <a href="" onclick="publicbyowner('+parseInt(h.owner)+',this); return false;">'+htmlEncode(h.ownername || 'another player')+'</a>')+(when ? ' &middot; '+when : '')+'</div>'+
        formats+
        (h.notes ? '<div class="publicnotes">'+notelinks(h.notes)+'</div>' : '')+
      '</div></div>';
  }).join('');
  if(append) {
    $("#publicresults").append(html);
  } else {
    $("#publicresults").html(html || '<div class="randarea">'+(mine ? 'None of your lists match.' : 'No public lists match.')+'</div>');
  }
}
// the menubar's view buttons on the Public lists tab: Decks (layers), People (user), Formats (list), Most played
// (bar-chart-2), in place
// of the search ones, as the directory has its own (updatedirbuttons)
function updatepublicbuttons() {
  var onpublic = currentresulttab() == 'public';
  var group = $('#publicform [name="group"]').val() || '';
  var mine = publicmine();
  $("#templatebuttons button[data-publicview]").each(function() {
    var view = String($(this).data("publicview"));
    $(this).toggle(onpublic && !(mine && view == 'people')).toggleClass("searchviewactive", view == group);
  });
}
// the People / Formats views: one card per owner or deck format, over the same filters (/publiclists group=)
function publicgroup(group) {
  // into the statistics from another view: All decks, their default (a pick made in one of them stays)
  if(publicstatsview(group) && !publicstatsview($('#publicform [name="group"]').val() || '') && !$('#publicform [name="mine"]').val()) {
    $('#publicform [name="mine"]').val('all');
  }
  $('#publicform [name="group"]').val(group);
  if(group != 'cards') {
    $('#publicform [name="cardtype"], #publicform [name="order"]').val('');
  }
  publicsearch(0);
}
// People: a person's public lists by type (Decks first), then pre-constructed and tournament results
var publictypeplural = {'deck': 'decks', 'collection': 'collections', 'have': 'haves', 'want': 'wants', 'other': 'other lists'};
// people: counts by type link to that person's lists of the type
function publicgroupcounts(g, people=false) {
  var parts = [];
  if(g.types) {
    Object.keys(publictypeplural).concat(Object.keys(g.types).filter(function(t) { return !publictypeplural[t]; })).forEach(function(t) {
      var n = g.types[t];
      if(!n) return;
      var text = n+' '+(n == 1 ? (listtypes[t] || t).toLowerCase() : (publictypeplural[t] || t));
      parts.push(people ? '<a href="" onclick="publicopen({owner: '+parseInt(g.owner)+', type: \''+publicjs(t)+'\'}, this); return false;">'+htmlEncode(text)+'</a>' : htmlEncode(text));
    });
  } else {
    parts.push(g.lists+' '+(g.lists == 1 ? 'deck' : 'decks'));
  }
  if(g.precon) parts.push(g.precon+' pre-constructed');
  if(g.tournament) parts.push(g.tournament+' tournament result'+(g.tournament==1?'':'s')+(g.wins ? ' ('+g.wins+' win'+(g.wins==1?'':'s')+')' : ''));
  return parts.join(' &middot; ');
}
function renderpublicgroups(data, append) {
  if(data.group == 'cards') {
    renderpubliccards(data, append);
    return;
  }
  var chips = Object.keys(publicextra).map(function(k) {
    return '<span class="publicchip">'+htmlEncode(publicextra[k].label)+' <a href="" onclick="delete publicextra[\''+k+'\']; publicsearch(0); return false;">&times;</a></span>';
  }).join(' ');
  var people = data.group == 'people';
  $("#publicwinnercount, #publicpreconcount").text('');   // facet counts come with the Decks view only
  $("#publicstatus").html(chips+' '+(people ? data.groupstotal+' people with '+data.total+' public lists' :
    data.groups.length+' formats over '+data.total+' '+publicnoun(data.total, true)));
  var html = data.groups.map(function(g) {
    var when = g.latest ? String(g.latest).slice(0,10) : '';
    if(people) {
      var who = g.ownername || 'another player';
      return '<div class="directorycard publiccard" data-open="owner" data-owner="'+parseInt(g.owner)+'" data-ownername="'+publicattr(who)+'">'+
	'<div class="dircardhead"><a class="dircardname" href="" onclick="publicopen({owner: '+parseInt(g.owner)+'}, this); return false;">'+htmlEncode(who)+'</a></div>'+
	'<div class="dircardbody">'+
	  '<div class="dircardmeta">'+publicgroupcounts(g, true)+'</div>'+
	  (g.formats.length ? '<div class="publicformats">Formats: '+g.formats.map(function(f) {
	    return '<a href="" class="publicformatlink" data-format="'+publicattr(f.value)+'" onclick="publicopen({owner: '+parseInt(g.owner)+', format: $(this).data(\'format\')}, this); return false;">'+legalitybug(f.value)+htmlEncode(f.value)+' '+f.count+'</a>';
	  }).join('')+'</div>' : '')+
	  (when ? '<div class="dircardmeta">Last updated '+when+'</div>' : '')+
	'</div></div>';
    }
    var src = g.source || {};
    var guessed = (src.name || 0) + (src.cards || 0);
    var fmt = g.format || 'none';
    return '<div class="directorycard publiccard" data-open="format" data-format="'+publicattr(fmt)+'">'+
      '<div class="dircardhead"><a class="dircardname" href="" onclick="publicopen({format: \''+publicjs(fmt)+'\'}); return false;">'+(g.format ? legalitybug(g.format)+htmlEncode(g.format) : 'No format')+'</a></div>'+
      '<div class="dircardbody">'+
	'<div class="dircardmeta">'+publicgroupcounts(g)+'</div>'+
	'<div class="dircardmeta"><a href="" onclick="publicopen({group: \'people\', format: \''+publicjs(fmt)+'\'}); return false;" title="The people with decks in this format">'+g.people+' '+(g.people==1 ? 'person' : 'people')+'</a>'+(guessed ? ' &middot; '+(src.owner || 0)+' set by owner, '+guessed+' guessed' : '')+'</div>'+
	(when ? '<div class="dircardmeta">Last updated '+when+'</div>' : '')+
      '</div></div>';
  }).join('');
  if(append) {
    $("#publicresults").append(html);
  } else {
    $("#publicresults").html(html || '<div class="randarea">'+(publicmine() ? 'None of your lists match.' : (publicall() ? 'No decks match.' : 'No public lists match.'))+'</div>');
  }
}
// Most played: one card per row, its rank, how many of the decks found play it and the average copies in those decks.
// Sorted by anything but Most decks, the API orders only the top 100 in the most decks (data.top).
// The images come from the search index for the cards not cached yet (publiccardimages, listprefetch).
var publiccardorders = {'decks': 'played in the most decks first', 'copies': 'most copies first',
                        'name': 'by name', 'cardtype': 'by card type'};
// the average copies in the decks that play the card, to one decimal
function publiccardavg(g) {
  return g.decks ? (g.copies/g.decks).toFixed(1) : '0.0';
}
function renderpubliccards(data, append) {
  var chips = Object.keys(publicextra).map(function(k) {
    return '<span class="publicchip">'+htmlEncode(publicextra[k].label)+' <a href="" onclick="delete publicextra[\''+k+'\']; publicsearch(0); return false;">&times;</a></span>';
  }).join(' ');
  publicfacetsdraw(data.facets, true);
  publicfacetsremember(data.facets);
  $("#publicstatus").html(chips+' '+(data.top ? 'the '+data.groupstotal+' cards played in the most decks (of '+data.total+' '+publicnoun(data.total, true)+'; the numbers rank them by decks)' :
    data.groupstotal+' different cards in '+data.total+' '+publicnoun(data.total, true))+
    ', '+(publiccardorders[data.order] || publiccardorders.decks)+' <span class="helpq" data-help="public-lists#most-played" aria-label="Help: most played cards">?</span>');
  var html = data.groups.map(function(g, n) {
    var pct = data.total ? Math.round(100*g.decks/data.total) : 0;
    var title = g.title || 'card #'+g.cardid;
    return '<div class="directorycard publiccard publiccardrow" data-open="card" data-cardid="'+parseInt(g.cardid)+'">'+
      '<div class="dircardhead"><span class="publicrank"'+(data.top ? ' title="Its place by most decks"' : '')+'>'+(g.rank || data.from+n+1)+'</span> <a class="dircardname" href="#game='+database+',#cardid='+parseInt(g.cardid)+'" onclick="docardid('+parseInt(g.cardid)+'); return false;">'+htmlEncode(title)+'</a></div>'+
      '<div class="publiccardmain">'+
	'<img class="publiccardimg" data-cardid="'+parseInt(g.cardid)+'" src="'+missingimage['select']+'" alt="">'+
	'<div class="dircardbody">'+
	  '<div class="dircardmeta">'+htmlEncode((g.type || []).join(', '))+'</div>'+
	  '<div class="dircardmeta"><a href="" data-title="'+publicattr(title)+'" onclick="publicdeckswith('+parseInt(g.cardid)+', $(this).data(\'title\')); return false;" title="The decks that play this card">In <b>'+g.decks+'</b> '+(g.decks == 1 ? 'deck' : 'decks')+'</a> ('+pct+'%) &middot; <span class="publicavg" title="'+g.copies+' '+(g.copies == 1 ? 'copy' : 'copies')+' over those decks">avg: <b>'+publiccardavg(g)+'</b> copies</span></div>'+
	  '<div class="publicbar"><span style="width:'+pct+'%"></span></div>'+
	'</div></div></div>';
  }).join('');
  if(append) {
    $("#publicresults").append(html);
  } else {
    $("#publicresults").html(html || '<div class="randarea">'+(publicmine() ? 'None of your decks match.' : (publicall() ? 'No decks match.' : 'No public decks match.'))+'</div>');
  }
  publiccardimages(data.groups.map(function(g) { return g.cardid; }));
}
// the Most played rows' images: cached cards at once, the rest from the search index (listprefetch: /search cardid=)
function publiccardimages(cardids) {
  var fill = function() {
    cardids.forEach(function(id) {
      if(cache_card_is(id)) {
        $('#publicresults img.publiccardimg[data-cardid="'+id+'"]').attr('src', templatefetchimage(cache_card_fetch(id), 'select'));
      }
    });
  };
  var missing = cardids.filter(function(id) { return !cache_card_is(id); });
  fill();
  if(missing.length) {
    listprefetch(missing, [fill]);
  }
}
// Most played's CSV button: the statistics on screen as a CSV file, every row at once (export=1: every card found,
// or the top 100 for a sort other than Most decks), in the order shown
function publiccsvfield(v) {
  v = String(v === undefined || v === null ? '' : v);
  return /[",\r\n]/.test(v) || /^[=+\-@]/.test(v) ? '"'+(/^[=+\-@]/.test(v) ? "'" : '')+v.replace(/"/g,'""')+'"' : v;
}
function publiccardscsv(button) {
  if(lastpublicquery === null) {
    return;
  }
  var tail = '&'+publicrequest(lastpublicquery)+'&export=1';
  $(button).prop('disabled', true);
  $.ajax(Object.assign(publicmine() ? publicminerequest(tail) : {url: apiuri+'/publiclists?game='+encodeURIComponent(database)+tail}, {
    dataType: 'json',
    success: function(data) {
      var rows = [['Rank by decks', 'Card ID', 'Title', 'Type', 'Decks', 'Deck %', 'Copies', 'Avg copies']];
      (data.groups || []).forEach(function(g, n) {
        rows.push([g.rank || n+1, g.cardid, g.title || '', (g.type || []).join(', '), g.decks,
                   data.total ? (100*g.decks/data.total).toFixed(1) : '0.0', g.copies, publiccardavg(g)]);
      });
      var csv = rows.map(function(r) { return r.map(publiccsvfield).join(','); }).join('\r\n')+'\r\n';
      var day = new Date().toISOString().slice(0,10);
      listdownload(new Blob(['\ufeff'+csv], {type: 'text/csv;charset=utf-8'}), database+'-most-played-'+(data.order || 'decks')+'-'+day+'.csv');
    },
    error: function(xhr) {
      alert('CSV export failed'+(xhr.responseJSON && xhr.responseJSON.error ? ': '+xhr.responseJSON.error : ''));
    },
    complete: function() { $(button).prop('disabled', false); }
  }));
}
// a Most played row's deck count: the Decks view with that card
function publicdeckswith(cardid, title) {
  publicextra = {cardid: {value: cardid, label: 'with '+(title || 'card #'+cardid)}};
  $('#publicform [name="group"]').val('');
  publicsearch(0);
}
// the card view's folder link, next to the globe (logged in): your own lists with the card (My lists), with
// how many hold at least one copy. Not cached: your lists change while you look (the count follows a save
// within seconds, through the index's stream).
function mycardcount(cardid) {
  var globe = $('#resultcard a.cardpubliclists');
  $('#resultcard a.cardmylists').remove();
  if(!globe.length || !listloggedin()) {
    return;
  }
  var link = $('<a class="cardmylists" href="" title="Your lists with this card"><svg class="feather"><use xlink:href="res/feather-sprite.svg#folder"></svg></a>');
  link.on('click', function() { publicwithcard(cardid, true); return false; });
  $('#resultcard a.cardpubliclists, #resultcard a.cardtraders').last().after(link);   // after the other card-page links
  $.ajax(Object.assign(publicminerequest('&cardid='+parseInt(cardid)+'&minqty=1&size=0'), {
    dataType: 'json',
    success: function(data) {
      var n = data.total || 0;
      if(String($("#lastcardid").val()) != String(cardid) || !n) {
        return;
      }
      link.attr('title', 'In '+n+' of your lists (your lists with this card)');
      link.append('<span class="cardpubliccount">'+n+'</span>');
    }
  }));
}
// the card view's family link, after the globe and folder: how many cards are linked to this one through versions
// and souls (Experienced, Soul of, countsas: ootv-search lib/family.js), shown only when there are others. A click
// is the search family=<cardid>. Kept for the visit, per game and card: { n, souls } (the card's soul links).
// The card's keywords also gain "<Name>'s Soul" for each soul of it (cardsouls), linked to that soul's card.
// Both come with the card (its counts: family and souls, from the counts job, ootv-search counts/job.js), so the card
// page asks nothing; only a card counted before souls were (no counts.souls) asks the family search for its tree.
var cardfamilies = {};
var cardfamilytitles = {};   // cardid -> title, for the search's summary line
function cardfamily(cardid, title) {
  var key = database+'/'+cardid;
  var known = cardcountsof(cardid);
  if(known && !(key in cardfamilies)) {
    if((known.family || 1) <= 1) {
      cardfamilies[key] = {n: 1, souls: []};   // no family: no link, nothing to ask
    } else if(Array.isArray(known.souls)) {
      cardfamilies[key] = {n: known.family, souls: known.souls};
    }
  }
  cardfamilytitles[cardid] = title;
  var show = function(got) {
    var n = got.n;
    $('#resultcard a.cardfamily, #resultcard a.cardfamilykw, #resultcard .cardsoulkw').remove();
    if(String($("#lastcardid").val()) != String(cardid) || !(n > 1)) {
      return;
    }
    cardsouls(cardid, got.souls);
    var icon = function(cls, count) {
      var link = $('<a class="'+cls+'" href="" title="Family: '+n+' cards linked by versions and souls (Experienced, Soul of)">'+
                   '<svg class="feather"><use xlink:href="res/feather-sprite.svg#git-branch"></svg><span class="'+count+'">'+n+'</span></a>');
      link.on('click', function() { cardfamilysearch(cardid); return false; });
      return link;
    };
    var after = $('#resultcard a.cardpubliclists, #resultcard a.cardtraders, #resultcard a.cardmylists').last();
    if(after.length) {
      after.after(icon('cardfamily', 'cardpubliccount'));
    }
    // and after the card's Experienced / Soul of keywords, the links to the card they name (keywordtitle)
    $('#resultcard a[id*="field_title"]').filter(function() {
      return /^(Soul\s+of\s|(In)?[Ee]xperienced\b)/.test($(this).text().replace(/\u00a0/g,' ').trim());
    }).each(function() {
      // after its rulebook link (traitsmark), which, drawn later, goes straight after the keyword, so in either order
      var book = $(this).next('span.traitbook');
      (book.length ? book : $(this)).after(icon('cardfamilykw', 'cardfamilykwcount'));
    });
  };
  if(key in cardfamilies) {
    if(cardfamilies[key] !== null) { show(cardfamilies[key]); }   // null: still coming, and shows itself then
    return;
  }
  cardfamilies[key] = null;
  $.ajax({
    type: 'POST',
    url: apiuri+'/search',
    contentType: 'application/json',
    dataType: 'json',
    data: JSON.stringify({table: database, family: String(cardid), size: 0}),
    success: function(data) {
      var total = data.hits ? (typeof data.hits.total === 'object' ? data.hits.total.value : data.hits.total) : 0;
      cardfamilies[key] = {n: total || 0, souls: soulsfromtree(cardid, data.family)};
      show(cardfamilies[key]);
    },
    error: function() { delete cardfamilies[key]; }
  });
}
// a family search's tree, above its results: the characters (a card and its experienced versions) with each soul
// under the one it is a soul of (the API's family: ootv-search lib/family.js familyTree). Every card links to its
// card view, with its legality bugs; the card the search started from is outlined. Kept per search, so a cached search draws it too.
var familytrees = {};
function familytreepanel(qs, fam) {
  if(fam) { familytrees[database+'/'+qs] = fam; }
  fam = familytrees[database+'/'+qs];
  $('#resultsearch .familytree').remove();
  if(!fam || !fam.tree) {
    return;
  }
  var short = function(level) { return String(level || '').replace(/^Experienced\b/, 'Exp').replace(/^Inexperienced\b/, 'Inexp'); };
  var cardlink = function(c, text, cls) {
    return '<a class="'+(cls || '')+(c.cardid == fam.cardid ? ' familycurrent' : '')+'" href="#game='+database+',#cardid='+parseInt(c.cardid)+'"'+
      ' onclick="cardopen('+parseInt(c.cardid)+'); return false;" title="'+htmlEncode(c.title+(c.level ? ' ('+c.level+')' : ''))+'">'+text+'</a>';
  };
  var node = function(n) {
    var html = '<li><span class="familyname">'+htmlEncode(n.name)+'</span>';
    // whose soul this character is, as the keyword says it, linked to that exact card when it names a level
    var soul = n.cards.filter(function(c) { return c.soulof; })[0];
    if(soul) {
      var parentcard = soul.soulof.cardid ? findcard(fam, soul.soulof.cardid) : null;
      html += ' <span class="familysoul">Soul of '+(parentcard ? cardlink(parentcard, htmlEncode(soul.soulof.name+' '+parentcard.level)) : htmlEncode(soul.soulof.name))+'</span>';
    }
    html += '<span class="familycards">'+n.cards.map(function(c) {
      var text = c.level ? short(c.level) : 'Base';
      if(c.title.toLowerCase() != n.name.toLowerCase()) { text = htmlEncode(c.title)+(c.level ? ' <small>'+htmlEncode(short(c.level))+'</small>' : ''); }
      // the card's arc bugs, in arc order, inside its bubble (legalitybug; none for a game without them)
      var bugs = templatesortlegality([].concat(c.legality || [])).map(function(l) { return legalitybug(l, true); }).filter(Boolean);
      return cardlink(c, text+(bugs.length ? '<span class="familybugs">'+bugs.join('')+'</span>' : ''), 'familycard');
    }).join('')+'</span>';
    if(n.children.length) { html += '<ul>'+n.children.map(node).join('')+'</ul>'; }
    return html+'</li>';
  };
  var findcard = function(f, id) {
    var found = null;
    var walk = function(n) { n.cards.forEach(function(c) { if(c.cardid == id) { found = c; } }); n.children.forEach(walk); };
    [f.tree].concat(f.others || []).forEach(walk);
    return found;
  };
  var html = '<details class="familytree" open><summary><svg class="feather"><use xlink:href="res/feather-sprite.svg#git-branch"></svg> Family tree</summary>'+
    '<ul>'+[fam.tree].concat(fam.others || []).map(node).join('')+'</ul></details>';
  $('#resultsearch').prepend(html);
}
// open a card by id from a link: docardid needs it cached (a search's results), else fetch it, as a #cardid url does
function cardopen(id) {
  if(cache_card_is(id)) {
    docardid(id);
  } else {
    cardfetch(id);
  }
}
// the reverse of "Soul of": on a card that others are a soul of, "<Name>'s Soul" after its keywords, linked to the
// soul's card (Matsu Gohei: Matsu Aoiko's Soul, Matsu Hachiro's Soul): every soul whose target is this card's
// character, on each of its versions when the soul names no level (Soul of Matsu Gohei), else only on the version it
// names (Akodo Kobi: Soul of Ginawa Experienced 3). souls: [{cardid, title, name, of}], the card's counts.souls
// (ootv-search lib/family.js soulLinks), or soulsfromtree's from a family search.
function soulsfromtree(cardid, fam) {
  if(!fam || !fam.tree) {
    return [];
  }
  var all = [], mine = null;
  var walk = function(n) { all.push(n); n.cards.forEach(function(c) { if(c.cardid == cardid) { mine = n; } }); n.children.forEach(walk); };
  [fam.tree].concat(fam.others || []).forEach(walk);
  if(!mine) {
    return [];
  }
  var out = [];
  all.forEach(function(n) {
    n.cards.forEach(function(c) {
      if(c.soulof && c.soulof.name == mine.name && (c.soulof.cardid === null || c.soulof.cardid == cardid) && n !== mine) {
        out.push({cardid: c.cardid, title: c.title, name: n.name, of: mine.name});
      }
    });
  });
  return out;
}
function cardsouls(cardid, souls) {
  var links = (souls || []).map(function(c) {
    return '<span class="cardsoulkw"> &bull; <a href="#game='+database+',#cardid='+parseInt(c.cardid)+'" onclick="cardopen('+
      parseInt(c.cardid)+'); return false;" title="'+htmlEncode(c.title)+' is a Soul of '+htmlEncode(c.of)+'">'+
      htmlEncode(c.name)+'\'s Soul</a></span>';
  });
  var dd = $('#resultcard dd.cardkeywords').first();
  if(links.length && dd.length) {
    dd.append(links.join(''));
  }
}
function cardfamilysearch(cardid) {
  window.location.hash = statehash({'view': 'search', 'qs': $.param({'table': database, 'family': cardid})});
}
// the Detail search results get the card view's globe, with how many public decks play each card (only cards
// in a deck). Every card's count comes in one /publiclists group=cardcounts call per game, kept for the visit:
// a call per row would cost a Lambda and a search each, on every results page. With exactly one Legality searched,
// only decks of that format count, as in the API's Public decks sort (not with Banned, where it names a ban).
var publicgamecounts = {};
var publiccountsshown = '';
function searchdecklegality(qs) {
  var request = (searchcache[database]['queryrequest'] || {})[qs] || {};
  var picked = [].concat(request['field_legality'] || []).filter(function(v) { return v; });
  return (picked.length == 1 && !request['field_banned']) ? String(picked[0]) : '';
}
// rows: a selector for the rows to do (searchdrawpieces adds rows a piece at a time), else every row
function searchdeckcounts(qs, rows=null) {
  var game = database;
  if(templates[game]['active']['search'] != 'search') {
    return;
  }
  var legality = searchdecklegality(qs);
  var key = game+'|'+legality;
  publiccountsshown = key;
  var fill = function(rows) {
    var answer = publicgamecounts[key];
    if(database != game || publiccountsshown != key || !answer || templates[game]['active']['search'] != 'search') {
      return;
    }
    var counts = answer.counts || {};
    var format = answer.format || '';   // the API's name for the legality's decks: Hidden Emperor (Jade) is Jade
    (rows ? $(rows).filter('.listitem') : $('#resultsearch .listitem')).each(function() {
      var head = $(this).find('.listhead').first();
      var cardid = parseInt($(this).find('.deckswipe').first().data('card'));
      var n = counts[cardid] || 0;
      if(!n || !head.length || head.find('a.cardpubliclists').length) {
        return;
      }
      var link = $('<a class="cardpubliclists" href="" title="In '+n+' public '+(format ? htmlEncode(format)+' ' : '')+(n == 1 ? 'deck' : 'decks')+' (public lists with this card)"><svg class="feather"><use xlink:href="res/feather-sprite.svg#globe"></svg><span class="cardpubliccount">'+n+'</span></a>');
      link.on('click', function() { publicwithcard(cardid, false, format); return false; });
      head.children('a').first().after(' ', link);
    });
  };
  if(key in publicgamecounts) {
    fill(rows);   // still loading (null): the answer fills every row on screen then
    return;
  }
  publicgamecounts[key] = null;
  $.ajax({
    url: apiuri+'/publiclists?game='+encodeURIComponent(game)+'&group=cardcounts'+(legality ? '&legality='+encodeURIComponent(legality) : ''),
    dataType: 'json',
    success: function(data) {
      publicgamecounts[key] = data;
      fill();
    },
    error: function() {
      delete publicgamecounts[key];
    }
  });
}
// A card's counts as its search document has them (ootv-search counts/, every 15 minutes: decks, have, want, family;
// ootv-claude projects/card-counts.md). The globe, trade and family links draw from them with no requests; a card
// without them (not counted yet, or loaded from a list) asks as before. Kept per game and card when a card is drawn
// (docard), since the whole card from /oracle-fetch (rulings) doesn't carry them.
var cardcountsseen = {};
function cardcountsnote(card) {
  if(card && card.cardid && card.counts && typeof card.counts === 'object') {
    cardcountsseen[database+'/'+card.cardid] = card.counts;
  }
}
function cardcountsof(cardid) {
  return cardcountsseen[database+'/'+cardid] || null;
}
// the card view's globe link gets how many public decks play the card (at least one copy)
var publiccardcounts = {};
function publiccardcount(cardid) {
  var key = database+'/'+cardid;
  var known = cardcountsof(cardid);
  if(known) {
    publiccardcounts[key] = known.decks || 0;
  }
  var show = function(n) {
    var link = $('#resultcard a.cardpubliclists');
    if(String($("#lastcardid").val()) != String(cardid) || !link.length) {
      return;
    }
    link.find('.cardpubliccount').remove();
    link.attr('title', n ? 'In '+n+' public '+(n == 1 ? 'deck' : 'decks')+' (public lists with this card)' : 'Public lists with this card');
    if(n) {
      link.append('<span class="cardpubliccount">'+n+'</span>');
    }
  };
  if(key in publiccardcounts) {
    // null: already asked (the card drawn again while the answer is out); its answer shows it
    if(publiccardcounts[key] !== null) {
      show(publiccardcounts[key]);
    }
    return;
  }
  publiccardcounts[key] = null;
  $.ajax({
    url: apiuri+'/publiclists?game='+encodeURIComponent(database)+'&cardid='+parseInt(cardid)+'&minqty=1&type=deck&size=0',
    dataType: 'json',
    success: function(data) {
      publiccardcounts[key] = data.total || 0;
      show(publiccardcounts[key]);
    },
    error: function() { delete publiccardcounts[key]; }
  });
}
// the card view: a link to the players with this card open to trade (beside the public lists globe), with
// how many have it; only shown when someone has or wants it (GET /trade mode=counts: both sides in one call)
var cardtradercounts = {};
function cardtraders(cardid) {
  var key = database+'/'+cardid;
  var known = cardcountsof(cardid);
  if(known) {
    cardtradercounts[key] = {have: known.have || 0, want: known.want || 0};
  }
  var show = function(c) {
    var globe = $('#resultcard a.cardpubliclists');
    if(String($("#lastcardid").val()) != String(cardid) || !globe.length) {
      return;
    }
    $('#resultcard a.cardtraders').remove();
    if(!c.have && !c.want) {
      return;
    }
    var title = [c.have ? c.have+' '+(c.have == 1 ? 'player has' : 'players have')+' it' : '', c.want ? c.want+' '+(c.want == 1 ? 'wants' : 'want')+' it' : '']
      .filter(function(x) { return x; }).join(', ')+' (open to trade)';
    $('<a class="cardtraders" href="#game='+database+',#tradecard='+parseInt(cardid)+'"></a>')
      .attr('title', title).attr('aria-label', title)
      .html('<svg class="feather"><use xlink:href="res/feather-sprite.svg#repeat"></svg><span class="cardpubliccount">'+(c.have || 0)+'/'+(c.want || 0)+'</span>')
      .on('click', function() { tradestate.card = parseInt(cardid); tradeviewshow('resulttrades'); return false; })
      .insertAfter(globe);
  };
  if(key in cardtradercounts) {
    // null: already asked (the card drawn again while the answer is out); its answer shows it
    if(cardtradercounts[key] !== null) {
      show(cardtradercounts[key]);
    }
    return;
  }
  cardtradercounts[key] = null;
  $.ajax({
    url: apiuri+'/trade?mode=counts&game='+encodeURIComponent(database)+'&cardid='+parseInt(cardid),
    dataType: 'json',
    success: function(data) {
      cardtradercounts[key] = {have: (data && data.have) || 0, want: (data && data.want) || 0};
      show(cardtradercounts[key]);
    },
    error: function() { delete cardtradercounts[key]; }
  });
}
function publicattr(v) {
  return htmlEncode(String(v)).replace(/"/g,'&quot;');
}
// a value inside a single-quoted onclick string, in a double-quoted attribute
function publicjs(v) {
  return publicattr(String(v).replace(/\\/g,'\\\\').replace(/'/g,"\\'"));
}
// a drill-down from a People / Formats card: {group, owner, format, type}. el: an element in the person's
// card (their name labels the owner chip). Anything not given is cleared, except the search box filters.
function publicopen(o, el=null) {
  $('#publicform [name="group"]').val(o.group || '');
  delete publicextra.owner;
  if(o.owner) {
    var name = el ? $(el).closest('.publiccard').data('ownername') : '';
    publicextra.owner = {value: o.owner, label: 'by '+(name || 'one player')};
  }
  ['format','type'].forEach(function(k) {
    var el2 = $('#publicform [name="'+k+'"]');
    var v = o[k] || '';
    if(v && !el2.find('option').filter(function() { return this.value == v; }).length) {
      el2.append($('<option>').val(v).text(k == 'format' && v == 'none' ? 'No format' : (k == 'type' ? (listtypes[v] || v) : v)));
    }
    el2.val(v);
  });
  publicsearch(0);
}
// a click on a result card outside its links and buttons opens it: the list, the person's lists, the format's decks
$(document).on('click', '#publicresults .publiccard', function(e) {
  if($(e.target).closest('a, button, input, select, label').length) {
    return;
  }
  var card = $(this), open = card.data('open');
  if(open == 'list') {
    openpubliclist(card.data('listid'));
  } else if(open == 'owner') {
    publicopen({owner: card.data('owner')}, this);
  } else if(open == 'format') {
    publicopen({format: String(card.data('format'))});
  } else if(open == 'card') {
    docardid(card.data('cardid'));
  }
});
function openpubliclist(listid) {
  listinfo(String(listid), true);
}

// Same, Close and Similar decks (ootv-search lib/similar.js; ootv-claude projects/similar-decks.md). Two decks compare
// by card, copies counted, printing ignored: the copies they share over the copies in either one. Same is every copy
// alike, Close 90% or more, Similar 78% or more (the user, 2026-11-06), and only public decks are ever named. The lists
// index keeps each list's matches ({listid, band, score}); the names come from GET /publiclists?similarto=<listid> (a
// public list) or /list action=similar (one of your own, private too). Shown in a deck's statistics box as its own
// Similar decks part (listsimilar, template-liststatssim), as a
// count in public results and My lists (similarbadge, the decks listed on hover), explained in Help, Public lists,
// whose sections each word's hover shows.
var SIMILARBANDS = [['same', 'Same'], ['close', 'Close'], ['similar', 'Similar']];
var SIMILARAGE = 60000;     // a list's matches are asked again after this long (a save reaches the index in seconds)
var similarcache = {};      // listid -> {at, promise of [match]}
function similarfetch(listid, mine) {
  var key = parseInt(listid);
  var c = similarcache[key];
  if(c && Date.now() - c.at < SIMILARAGE) { return c.promise; }
  var pub = function() { return Promise.resolve($.ajax({url: apiuri+'/publiclists?similarto='+key})); };
  var promise = (mine && listloggedin() ? Promise.resolve($.ajax({
      url: apiuri+"/list?uid="+getuid()+"&database="+encodeURIComponent(database)+"&action=similar&similar="+key,
      contentType: 'application/json',
      beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());}
    })).catch(pub) : pub())   // an admin editing someone else's list: theirs isn't "mine" to the API
    .then(function(d) { return (d && d.similar) || []; })
    .catch(function() { delete similarcache[key]; return []; });
  similarcache[key] = {at: Date.now(), promise: promise};
  return promise;
}
// a band word: hovering it shows its Help section, a click opens Help there
function similarword(band) {
  var b = SIMILARBANDS.find(function(x) { return x[0] == band; });
  return '<span class="helpq similarword" data-help="public-lists#similar-'+band+'" aria-label="Help: '+b[1]+' decks">'+b[1]+'</span>';
}
function similardiff(m) {
  var n = (m.missing || 0)+(m.extra || 0);
  return n ? n+(n == 1 ? ' card' : ' cards')+' different' : 'identical';
}
// the matches grouped by band: Same: a, b · Close: c
function similarhtml(matches, linkclass) {
  return SIMILARBANDS.map(function(b) {
    var these = matches.filter(function(m) { return m.band == b[0]; });
    if(!these.length) { return ''; }
    return '<div class="similarband">'+similarword(b[0])+': '+these.map(function(m) {
      return '<a class="'+(linkclass || '')+'" href="#game='+database+',#listid='+parseInt(m.listid)+'" onclick="similarclose(); openpubliclist('+parseInt(m.listid)+'); return false;">'+
	htmlEncode(m.name || 'Unnamed list')+'</a> <span class="similarby">('+htmlEncode(m.ownername || 'another player')+', '+similardiff(m)+')</span>';
    }).join('; ')+'</div>';
  }).join('');
}
// a deck's Similar decks part of the statistics box: '' until its matches come (and with none), then drawn in its slot.
// Starts open, and stays the way it was last left this session.
function listsimilarsection(matches) {
  var bands = SIMILARBANDS.map(function(b) {
    return {word: similarword(b[0]), name: b[1], matches: matches.filter(function(m) { return m.band == b[0]; }).map(function(m) {
      return {listid: parseInt(m.listid), name: m.name || 'Unnamed list', owner: m.ownername || 'another player', diff: similardiff(m)};
    })};
  }).filter(function(b) { return b.matches.length; });
  if(!bands.length) { return ''; }
  return $.templates("#template-liststatssim").render({bands: bands, database: database,
    counts: bands.map(function(b) { return b.matches.length+' '+b.name; }).join(', '), open: cache_session("liststatssimopen") !== false});
}
var listsimilarmatches = {};   // listid -> {at, matches}
function listsimilar(listid, mine) {
  listid = parseInt(listid);
  var c = listsimilarmatches[listid];
  if(!c || Date.now() - c.at > SIMILARAGE) {
    listsimilarmatches[listid] = {at: Date.now(), matches: c ? c.matches : []};
    similarfetch(listid, mine).then(function(matches) {
      var was = JSON.stringify(listsimilarmatches[listid].matches);
      listsimilarmatches[listid] = {at: Date.now(), matches: matches};
      var slot = $('.liststatssimslot[data-list="'+listid+'"]');
      if(slot.length && (was != JSON.stringify(matches) || slot.is(':empty'))) {
        slot.html(listsimilarsection(matches));
        deckviewfit();
      }
    });
  }
  return listsimilarsection(listsimilarmatches[listid].matches);
}
// the count of a list's matches ('' with none); the names on hover
function similarbadge(entries, listid, mine) {
  entries = entries || [];
  if(!entries.length) { return ''; }
  var counts = SIMILARBANDS.map(function(b) {
    var n = entries.filter(function(e) { return e.band == b[0]; }).length;
    return n ? n+' '+b[1] : '';
  }).filter(function(x) { return x; }).join(', ');
  return ' <span class="similarbadge" tabindex="0" data-similar="'+parseInt(listid)+'"'+(mine ? ' data-mine="1"' : '')+' aria-label="Same, Close or Similar public decks: '+counts+'">'+
    '<svg class="feather"><use xlink:href="res/feather-sprite.svg#copy"></svg>'+entries.length+'</span>';
}
// My lists: every own list's matches, one call per game, again after SIMILARAGE; the slots fill in when it comes
var dirsimilardata = {};    // game -> {at, lists: {listid: [entry]}}
function dirsimilar(listid) {
  if(!dirsimilardata[database]) {
    // another tab's answer, if it's recent (stored below)
    var kept = cache_thing("list","similarcounts");
    if(kept && kept.at && Date.now() - kept.at < SIMILARAGE) { dirsimilardata[database] = kept; }
  }
  var d = dirsimilardata[database];
  if(listloggedin() && (!d || (Date.now() - d.at > SIMILARAGE && !d.asking))) {
    var game = database;
    dirsimilardata[game] = d = {at: Date.now(), lists: d ? d.lists : {}, asking: true};
    $.ajax({
      url: apiuri+"/list?uid="+getuid()+"&database="+encodeURIComponent(game)+"&action=similarcounts",
      contentType: 'application/json',
      beforeSend: function(xhr){xhr.setRequestHeader('Authorization', getidtoken());}
    }).done(function(r) {
      dirsimilardata[game] = {at: Date.now(), lists: (r && r.lists) || {}};
      if(game != database) { return; }
      cache_thing("list","similarcounts",dirsimilardata[game]);
      $('.similarslot').each(function() {
	var id = $(this).attr('data-list');
	$(this).html(similarbadge(dirsimilardata[game].lists[id], id, true));
      });
    }).fail(function() { dirsimilardata[game].asking = false; });
  }
  return (d && d.lists[listid]) || [];
}
// the hover list: the badge's decks by band, fetched on the first hover
function similarclose() {
  $('#similarpop').remove();
}
function similaropen(el) {
  var badge = $(el);
  var id = badge.attr('data-similar');
  if($('#similarpop').attr('data-similar') == id) { return; }
  similarclose();
  var pop = $('<div id="similarpop" role="tooltip">').attr('data-similar', id).html('<div class="similarband">Loading…</div>').appendTo('body');
  var place = function() {
    var r = el.getBoundingClientRect();
    var w = pop.outerWidth();
    var left = Math.max(8, Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - w - 8));
    pop.css({left: left, top: r.bottom + window.scrollY + 4});
  };
  place();
  similarfetch(id, badge.attr('data-mine') == '1').then(function(matches) {
    if($('#similarpop').attr('data-similar') != id) { return; }
    pop.html(matches.length ? similarhtml(matches) : '<div class="similarband">No matching public decks now.</div>');
    place();
  });
}
var similarhide = null;
$(document).on('mouseenter focusin', '.similarbadge', function() { clearTimeout(similarhide); similaropen(this); })
  .on('mouseleave focusout', '.similarbadge, #similarpop', function() { similarhide = setTimeout(similarclose, 300); })
  .on('mouseenter focusin', '#similarpop', function() { clearTimeout(similarhide); })
  .on('click', '.similarbadge', function(e) { e.preventDefault(); e.stopPropagation(); similaropen(this); })
  .on('keydown', function(e) { if(e.key == 'Escape') { similarclose(); } });
// Reset: every filter cleared (form, person, card), staying in the view on screen
function publicreset() {
  var group = $('#publicform [name="group"]').val() || '';
  $("#publicform")[0].reset();
  $('#publicform select').val('');
  $('#publicform [name="group"]').val(group);
  if(publicstatsview(group)) {
    $('#publicform [name="mine"]').val('all');   // the statistics' default
  }
  publicextra = {};
  publicsearch(0);
}
// "by <name>" on a deck card: that person's lists
function publicbyowner(uid, el) {
  publicextra.owner = {value: uid, label: 'by '+$(el).text()};
  $('#publicform [name="group"]').val('');
  publicsearch(0);
}
// the card view's links: public lists with this card (the globe), or with mine, your own lists (the folder)
function publicwithcard(cardid, mine=false, format='') {
  var cached = cache_card_is(cardid) ? cache_card_fetch(cardid) : null;
  var title = cached && cached.title ? $('<div>').html([].concat(cached.title).join(', ')).text() : 'card #'+cardid;
  publicextra = {cardid: {value: cardid, label: 'with '+title}};
  $("#publicform")[0].reset();
  $('#publicform [name="mine"]').val(mine ? '1' : '');
  if(format) {
    var formatsel = $('#publicform [name="format"]');
    if(!formatsel.find('option').filter(function() { return this.value == format; }).length) {
      formatsel.append($('<option>').val(format).text(format));   // facet options arrive with the results
    }
    formatsel.val(format);
  }
  showviewkeepurl('resultpublic');
  publicsearch(0);
}
