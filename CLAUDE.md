# ootv-client

Static front end for oracleofthevoid.com. It has no build step, bundler, package.json
or tests. The files in this directory are exactly what gets served.

## Layout

- `index.html` is the single page. It loads jQuery and lodash from CDNs, plus local
  `tom-select.complete.min.js`/`tom-select.min.css` (vendored Tom Select 2.6.2, the search form's multiple selects: `tomselectify` in `oracle.js`; after setting a select's value in code, call its `tomselect.setValue`, not `sync()`, which loses the optgroups once options are picked; its `checkbox_options` boxes are reset from the picks on every drawing of the dropdown (a hook on `refreshOptions`), since the plugin only follows pick events and a box could stay ticked with nothing picked; a dropdown is as wide as its longest option, over the page, capped at the window's right edge by `--tsdropdownmax`, set on opening). Every other select with more than two options becomes a single-pick Tom Select by itself when it first scrolls into view (`tomselectauto`; `.notomselect` opts out): code keeps using the select, `.val()`, new options and hide/show/disabled are passed on, but `.value =` isn't, and the control sits right after the select, so use `.nextAll(sel)`, not `.next()`, `jsviews.min.js` and `amazon-cognito-auth.min.js`. No game has files of its own (below).
- Search engines: `index.html`'s `<title>`, description, canonical and Open Graph tags and the About page's game list are
  what crawlers and link previews see first; `pagetitle()` in `oracle.js` retitles the page per game, card and deck
  (called from `showview`, `drawcard`, `refreshlist`, `gameconfigapply`). `robots.txt` allows everything and names the sitemap. `/browse/` (card, set and deck pages, a page per part of the tool, the help topics, plus `browse/sitemap.xml`, for
  search engines) isn't in this repo: ootv-search `browse/` (Lambda `prod-ootv-browse`) builds and uploads it daily, and the deploy's `--delete` sync
  excludes it. The About page's game list links each game in the app (`#game=<game>`), and `homegamesdraw` replaces it with the logos once the page runs; the Card lists line at the bottom of that page links each `/browse/<game>` and the About the tools line under it each tool page, so crawlers get a visible link from the home page as well as the sitemap. The deploy
  adds `<meta name="robots" content="noindex">` to preview's `index.html` (dev branch only) and replaces its `robots.txt` with `Disallow: /`. Plan and findings:
  ootv-claude `issues/ootv-client/TODO.md`, "Search engine tuning".
- `oracle.js` (~2500 lines, global functions and `var`s) holds all app logic: Cognito
  login, search (`dosearch`), card view (`docard`), lists/decks (`listinfo`,
  `addlistitem`, `renderlist`), PDF proxies (`createpdf`),
  URL routing (`urlparser`), and template switching (`activatetemplate`, `changesort`).
  `changesort` is the Sort menu's click: picking the current sort again flips A–Z/Z–A. Anything that
  restores a search (url, back/forward, game switch) sets the sort with `setsortfromrequest` instead,
  which turns the request's `"desc"` sort back into its menu key plus `sortdir` and never toggles (#585).
  The API base is `apiuri`: `https://api.oracleofthevoid.com` (prod Lambda) on the live
  site, `https://api-dev.oracleofthevoid.com` (dev Lambda) on preview and localhost. Both
  share the same DynamoDB tables and Elasticsearch, so writes are always live.
- **Game config from structure** (ootv-claude `GAME-TEMPLATES.md` §2, every game since 2026-10-23):
  each game is drawn from `GET /gameconfig`: its `<game>/game` item in `oracle-all-structure`, the
  `settings` of `<game>/fields`, and the master views in `all/templates`. `gameconfigapply()` in
  `oracle.js` fills the globals `dbinfo`, `databasesort`, `headerize`, `searchables`, `labels`,
  `templates`, `updates` (symbols) and `blurb` from it; no game has files here. The game menu comes from
  `all/games`. A new game gets structure items, not files. They're edited in Admin → Fields (the field
  list's `settings`, `show: "hidden"`), Game config and Templates (`gameconfigadmin.js`, loaded on first
  use; guide `docs/admin/game-config.md`). **A small change (one key, one flag, one mon) is a conditional
  `update_item` of only that path on the live item: ootv-tools `structure/set.py` (version check,
  `version + 1` + history entry), or the Admin editor: never push.py** (workspace `CLAUDE.md`, the user 2026-10-28). Only real bulk edits (many
  settings, a restructure, a new game's first items) go as JSON: `python3 docs/gameconfig/push.py pull DIR
  [game]`, edit, then `push.py DIR` (dry run) and `--go` (production); it refuses any item saved since the
  pull (`DIR/versions.json`). A master template that fails to
  compile or draw falls back to its newest working version from the item's history (`templatesafe`). The card
  page's shared pieces (`card-top`, `-middle`, `-bottom`, `textversion`, `textversionbutton`,
  `decklistcontrols`) are `all/templates` `partials`, put into `#all_template` by `templatepartials()`;
  nothing view-related is left in `index.html`. The old `templates/` directory (per-game `.js`, per-game
  and generic `.html` views) is gone: ootv-claude `DEPRECATED.md`.
- Layout shift (Search Console's mobile CLS, 0.54 on `/` when first tracked 2026-10-29; one page plus a tapped search
  measured 3.46 throttled, 0.05 after): anything drawn late must take its room first. Result thumbnails (`_select`) reserve 150×210 and sit
  top-aligned with a block image (`a.deckswipe:has(> img[src*="_select."])`, `oracle.css`); the search form hides its
  Advanced-only buttons and holds `#searchbottom` invisible until `#selectsloaded`; `html.bootabout` (top of `oracle.js`,
  cleared by `showview`) hides the view buttons on a load that opens the About page, and `html.bootresults` (any other load)
  makes `updateviewbuttons` leave them alone through the load's placeholder About (with `afterpaint`, it hid them for a frame); `index.html`'s game list is already
  the logo tiles `homegamesdraw` draws, and their logos keep a 64px box. The menubar is drawn as the load will end it before its first paint (`menubarboot`, run by an inline script in `index.html` right after the menubar): the game logo with its size from `logoshape`, Log In when no Cognito tokens are kept, and on a `#cardid` url the view row as the card view shows it (no sort or template buttons; size buttons only for `cardlargegames`, or what the stored game config says). On phones a wide logo and Log In arriving with the config wrapped the row a line down and back (0.42–0.48 on wide-logo games' card links). A new game's logo needs its line in `logoshape`. `updateviewbuttons` hides the whole row when nothing in it is shown. The card page's big picture holds a portrait `_details`
  box while it loads (`imagesreserve` in `drawcard`, `img.imgloading`); search results and lists do the same for `_select` and `_details`
  pictures (`resultimagesreserve`; both by `aspect-ratio`, as the phones' `#maincontent img` rule sets `height: auto`, which beats a height and is 0 until the picture's size is known): without it the Deck view's stacks and Visual Large grew as each picture's size arrived.
  Google's real-user CLS (CrUX, 2026-11-16: 0.54 phone, 0.18 desktop) comes mostly from **using** the app, not from loads (0.000–0.014):
  anything that changes the page after a request or a slow re-draw counts once it lands more than 0.5s after the tap. So what a
  response will add is drawn before the request goes out where it can be known: the Public lists filters are the last ones drawn
  for that game and view (`publicfacetsearly`, `publicfacetsremember`), and on a first visit the ones the game config promises, empty (Format, `publiclists.home`'s, Card type), at one fixed width, with room held for the Pre-constructed/Tournament counts; a deck's "All cards legal for" formats come from the
  browser's day-old copy of `/cardslegal` (`cardslegalstored`), and on phones fold to a fixed-width "n formats" a tap opens (`liststatslegalfold`), so a first-opened deck's answer adds no rows; a logged-in user's saved views apply before the first draw, from
  another game's cached user if this game has none (`usercacheseed`). Measure with Playwright on a phone at 4× CPU (and 10×) and a
  slow network, a `layout-shift` PerformanceObserver, after load *and* after taps through the views (search, Visual, Large, Deck view,
  Public lists, Most played), with the API delayed ~1.5s by `page.route` to see what a slow response moves.
- The search form's rows (`initializeform` in `oracle.js`): each label is a floated 30px `dt`, so a `dd` must be at least 30px tall or the labels drift from their fields down the form (#552). A new field type shorter than that needs the same `min-height` as the checkbox rows.
- The search sidebar on wide screens (`sidebarfit` in `oracle.js`, called from `showview`): the views in `sidebarnosearch` (Help, Bookshelf,
  Public lists) start with it collapsed; opening or closing it by hand holds for those views together, and separately for the others
  (`sidebaropen`). The ad and links under the form hide with it. The phone layout's `!important` rules ignore this. On phones it's the slide-over panel (`body.mobilesearch`, `mobilesearchtoggle`): always laid out, moved off the screen while closed (a tap only moves it; from `display: none` the first open laid out the whole form inside the tap, 129 ms at 10× CPU), and `sidebarstowed` hides the closed panel from focus and screen readers after the closing paint. A new view with no use for the form goes in `sidebarnosearch`.
- Link color: `--link` on `:root`, applied by `:where(a[href])` in `oracle.css`, which any other link rule beats.
- Dark mode (the menu's Theme: Auto, Light, Dark; "Theme" block in `oracle.js`, the script at the top of `index.html`, `settings.all.theme` when logged in): `html[data-theme=dark]` swaps the `:root` variables at the top of `oracle.css`. **A new color goes in as a variable with a value in both blocks**; only colors on something that never changes (charcoal bars, gold buttons, card art, book pages, the black or white numbers on the card stat icons, which must set their own color: `.gc`, `.fo` and friends) stay literal. A menu inside a charcoal title bar sits on `--panel`, so it resets the bar's white text to `--text`, not to a literal (`ul.dirlistmenu`).
- Which game a load opens (top of `oracle.js`, "Default game" block): each tab has its own game. A `#game=` url says itself; a tab in use stays on its game (`tabgame` in `sessionStorage`); a newly opened tab starts on the default (`session_favoritegame`, the copy of `settings.all.game`, then `session_gamedefault`), then the last game this browser used (`session_database`). Anything that changes a tab's game sets both `tabgame` and `session_database`. With none of these `gamenotpicked` is set: L5R loads behind the front page's logos, with no Recent updates. `homegamesdraw` draws the logos from the game menu over `index.html`'s plain `.homegames` links, which stay for crawlers. A click on a logo or in the game menu goes through `gamepick`, which offers to make it the default unless `gamenoask()` (`settings.all.gamenoask`, `session_gamenoask`). Logging out and Clear Cache keep `session_gamedefault` and `session_gamenoask`.
- The home page's Recent updates (`loadupdates`): `homeupdatecount` rows at a time with an Older updates button, and each
  row fetches up to 10 whole cards, so keep the count low (30 rows was 1.7 MB). It draws `#template-homeupdate`, with plain
  labels from `homeupdatelabels`; a new operation needs one there. The admin update log keeps `#template-updatelog` and the raw names.
- Sun and Moon codes (for the S&M text export and ootv-search's `/import`): set codes are the
  `oracle-all-structure` item `l5r/snm` (`sets`), which `oracle.js` loads through `/structure` on
  the first S&M export; a printing S&M files under another edition carries its own code in the
  printing field `snmsetcode` (`docs/data.md`), which wins, and one S&M files under another card
  name ("Market Place") its `titletextsnm` (`snmlistnames`). No static copy is served.
  `docs/snm/snm-map.py` rebuilds both into `docs/snm/l5r-snm.json` after S&M updates its
  database (it reads `../SnM/.../database.xml` and the l5r export in `../ootv-backups`); then
  `python3 docs/snm/snm-push.py --go` writes the changed set codes (only those, each conditioned on its old value) and ootv-tools `printings/snm-printings.py`
  the printing codes and names. The Admin set import adds a new set's code to the item.
- `res/` and `gamelogos/` hold images, built in ootv-assets `logos/` (copy its outputs here): the site logo `res/logo.png` (300×231, shown at 75×58, also the og:image), `logo-square.png` and `favicon.ico` (16/32/48) come from `logos/ootv/make-logo.py --circle`, out of AEG's layered PSD (2026-11-04, #590). `*.min.js` and `pdfkit*.js` are vendored
  third-party code, so don't edit them. `pica.min.js` (pica 10.0.3, image resizing)
  isn't in `index.html`: the card editor's image upload (`uploadimagetrigger`) and the Admin
  mass image upload (`massimagetrigger`) load it on demand. Nor are `pdfkit.min.js` (~1.9 MB)
  and `blob-stream.min.js`: `createpdf` loads them on the first PDF (`loadpdfkit`).
- Card backs (2026-10-29, #22): the "CARD BACKS" block in `oracle.js`. `printingsides()` pairs a printing's fronts with
  their own printed backs (image `side: "back"`, or `doublesided`); fronts without one get `printing.back` or the first
  game config `cardbacks` rule that fits (`cardbackstandard`); back cards are fetched on demand (`cardbacksfetch`). The
  card page draws them through `~cardsides` in the `card-top` partial (extra fronts as "Print n of m", backs only as
  thumbnails that flip the big image), and `createpdf` uses them for Backs: Duplex. Docs: `docs/data.md`, admin
  `game-config.md` (`cardbacks`), help `cards#backs`.
- Tap speed (Interaction to Next Paint; Search Console flagged phones at 341 ms on 2026-11-05): a tap's handler shows its answer, then hands the slow drawing to `afterpaint(fn)` (after the next paint). `showview` defers `pagetitle`, `updateviewbuttons` and the Help, Bookshelf and Public lists loaders; `viewbutton` lights the button and redraws after; `docardid` from a click draws the card after; `defaultcard` (a search's first card, behind the scenes) waits too and skips if another card was drawn since (`carddrawcount`); `tomselectauto` conversions are queued (`tomselectdrain`, ~30 ms a task). Code that needs one of these done straight after calling it has to call it itself. Keep `console.log` out of anything run once per card. `setlargeview` redraws after the paint too. Ask which view is on screen with `currentresulttab()` / `resultviewid()` (they read `display`), never jQuery `:visible` on the views, and don't `blur()`/`focus()` or read sizes straight after showing or redrawing a view: each lays the whole page out inside the tap. The first Tom Select opened warms its search table after the paint (`tomselectwarm`). Search results are drawn in pieces (`drawlater`): every row goes into `#resultsearch` at once, the rows past the first screenful carry `.drawlater` (`display: none`) and are shown a dozen a frame, only when the page is at the top (`drawlaterok`); code that measures result rows straight after a draw must allow for hidden ones. A fresh search's answer (from the top of the page) and a view or size button's redraw (`searchdrawsplit`) go further: `searchdrawpieces` renders the template for 4 cards, then as many more as their height says will fill the screen and half again, puts them in with everything they need (symbols, image boxes, deck globes, the count and buttons; for a view button after the button's paint), and renders and appends the rest 8 cards a task (`SEARCHPIECE`) 20 ms after each paint (`searchpiecelater`), then the "more" link (while the results view is off the screen, the pieces wait for idle time); a later `dosearch` or a game switch stops it. The 20 ms matter: a tap's touchend and click reach the page one after the other, and with a piece straight after each paint the click waited behind several pieces (~220 ms delay at 10x vs ~110 with the gap). That works only because no search template compares a card with its neighbours (their `#index` counts printings or active lists): the pieces' html adds up to exactly one render of all of them (checked for every live game, 2026-11-30), so a template that looks at the card before or after must not be used there. A piece's trailing white space goes in with the next piece (Chrome counted it as a layout shift in the Visual grid). The view button's redraw keeps the card view's card when it came from the same search (no `defaultcard`). Every other caller of `dosearch` (paging, `refreshactivelistviews`, url loads, art/photo and family searches when not at the top) still gets every row drawn before it returns; a new path that waits for the rows can't use the pieces. The card view's trait marks are the feather `book-open` icon, not the 📖 emoji (the user, 2026-11-30): an emoji in a view makes its first layout load the colour emoji font, ~450-650 ms at 10x CPU on Linux Chromium, which landed in `cardwarm` or in a tapped card's first frame (whose late `updateviewbuttons` then counted as a layout shift); keep emoji out of the views. `gamesymbols` writes back only the rows it changed. Lists hide and show rows the same way (`drawlater`) in `refreshlist`, but only for a draw from `dolist` (opening a list, a view or size button; `listdrawpieces`): edits, saves, refetches and `redrawtextversion` call `renderlist(..., false)` and get every row at once, so a list being edited never has rows waiting. The rows are `div.listlayoutcards`' children; the Deck view and the Table are never deferred (`listnopieces`: `deckviewflow`/`deckviewfit` measure the decks, and an auto-width table's columns would widen as rows arrived); Detailed and Visual Large show 4 rows a frame (`listpiecerows`, tall rows). `dolist` has the draw show the list view first (`listdrawshow`, same task), so it measures the list on screen. A view or size button's list redraw, and a list opened from another view, is split like the search's, in steps (`insteps`): the data (cards, sort, printings), the stats and header (`info`), the template (`render`), the page built off screen with its symbols (`build`, a detached `div`), then shown and put in the page after the next frame (`draw`; `listdrawsplit`, `listdrawcount`: a later draw wins). A step waits for a frame only once its task has run `LISTSTEPMS` (12 ms), so a phone gets five short tasks and a desktop one, as before; edits and refetches run all of it in one task. A list opened from another view doesn't even start in the tap: `dolist` hands the whole of it to `afterpaint` (so nothing may rely on the list being drawn, or the view shown, when `dolist`/`listinfo` returns), and `build` empties the hidden view's old list, which showing the view would otherwise lay out just to replace. A step added to the list's post-draw chain goes inside `draw` in `refreshlist`; one that only changes the rows' html belongs in `build`, before anything is laid out. `drawlater` shows its rows 20 ms after each paint (`searchpiecelater`), for the same reason the search's pieces do (2026-12-02: a tap just after a Detailed list opened waited ~150 ms behind back-to-back frames of rows, ~65 ms with the gap). `drawlater` must not ask the layout before it hides rows (it checks the views' inline `display` instead): that lays out every row. `selectorder` keeps its result while the cached select's stored text is the same (templates call it per card). `showview` shows a view by clearing its `display`, not `fadeIn` (whose style read forced the view's layout inside the tap); a card drawn into the hidden card view is laid out once off the screen in idle time (`cardwarm`), so the first use of the game's fonts isn't paid in the card view tap. The search form's button and Enter go through `dosearchform`: a search that's already loaded is redrawn from the top in pieces (`searchdrawpieces`) instead of every loaded card inside the tap (2.9 s on one real phone); a next page still on its way joins the pieces (`searchpieces`, `searchpageloading`). Measuring: ootv-claude `issues/ootv-client/TODO.md`, "Mobile INP". Real phones: the "TAP SPEED REPORTS" block in `oracle.js` beacons each visit's slowest tap and layout shift to `POST /vitals` when the page is hidden (`docs/API.md`; queries in ootv-search `CLAUDE.md`, "Tap speed reports"): nothing personal goes in it, and keep it that way. Since payload `v` 2 it also sends the worst 5 s window of shifts (`clsw`, Google's CLS; `cls` sums the whole visit) and the biggest single shift with what moved (`sv`, `sat`, `sn`, `sy`, `stab`, `stag`/`sid`/`sclasses`). An image in the menubar needs its size before it loads (the `::after` arrows have theirs in `oracle.css`): the game chooser growing 7px when its arrow arrived wrapped the view icons on some phone widths and moved the whole page (0.395, 2026-12-03).
- The card page's count (`cardlistbar` in `oracle.js`, `#cardlistbar`, under the card's name): a − n + per active list, for the printing showing, through `deckswipeapply` like a swipe. `drawcard` draws it, not a partial; the `card-bottom` partial's rows still do every printing. `cardlistcounts` updates it in place (from `listedited`), so a button keeps its focus.
- List header notes start at three lines (`listnotesclosed`, 4.05em in `oracle.css`); `listnotesfit` shows Show more / Show less only when they don't fit, re-measured by a `ResizeObserver` on `#resultlist`, and needs calling after a header is redrawn without `#resultlist` changing size. `listnotesopen` keeps them open per list through redraws until reload; focus opens them.
- Card swipes (`deckswipe*` in `oracle.js`, `swipedirs`/`swipedefaults`, Settings → Gestures): `a.deckswipe` in search and list views, plus the Card Details picture for a mouse only (`deckswipelink`, needs an active list). On touch, Card Details keeps the previous/next swipe (`cardswipe`), by decision. Down-right and down-left default to Nothing, and scroll until given an action. First use asks (`gestureprompt`, `gesturefamilies` in `oracle.js`: `deckswipe` = the touch and mouse count swipes, `cardswipe` = the card view's prev/next swipe): the gesture is held while a question offers Use swipes or Turn off, once per family, kept in `gestures.seen`; a new gesture that changes data or surprises gets a family there and calls `gestureprompt(family, held)`.
- Public deck counts in search: the Sort menu's Public decks (`publicdeckssort`, the API ranks it) and the Detail rows' globes (`searchdeckcounts`, `publicgamecounts` keyed by game and legality) count every public deck, or with exactly one Legality searched and no Banned (`searchdecklegality`), only that format's decks; the API names the format (`group=cardcounts&legality=`). The card page's count is always every deck. Guide `docs/admin/most-played.md`.
- Stepping through results (`cardprev`/`cardnext`): a card's `qs` is the search it was opened from, or `listid=N` for a card opened with the list view on screen (`listcardqs`, in `docard`: the views' links don't say, and Table and Deck pass no qs), whose order is what `refreshlist` last drew (`listcardorder`, read from the rows' `a.deckswipe`). Anything redrawing a card takes `cardqs()`, not `#lastsearchquery`, or a list's card loses its arrows. Keys: Alt+Left/Right step too, with `preventDefault` so the browser doesn't also go Back or Forward.
- Foil when adding from outside the list view (`listaddfoil*` in `oracle.js`, help `lists#active`): each active list's **Adding** switch (Regular / Foil / on want lists Foil or not, `~listaddfoilpick` in `#template-listactive`, kept per game in `sessionStorage` `listaddfoil`). `addlistitem` and `listquantity` with no foil argument use it (`listaddfoilfor`: regular for a version or card never printed in foil), so the shared search/Visual/card templates' +/- need no change; the list view's rows always pass their entry's foil (`''` = regular). A span.listqty without `data-foil` counts the picked kind.
- Version menu (`versionmenu*` in `oracle.js`, `listversionchange`; help `lists#versions`, Settings → Gestures `versionmenumouse`/`versionmenutouch`): right-click or long-press a card's image, title or version in the list view, on a list you can edit. On touch it shares card peek's press and takes it on these rows; the menu shows the image, and a tap on it is the full-size peek. Shift, selected text and the switch leave the browser's menu. The rows come from what the templates already draw (`versionmenutarget`: `a.deckswipe`, `.listqty[data-foil]`, the `editquantity` id), so no template change; the Deck view can't tell a regular entry from a foil one of the same printing, so both move. Versions that fit the list's legality come first (`versionmenufits`: `printingfits`, gated by `cardderived` for derived formats).
- Which list the List view shows (`listinfo` in `oracle.js`): a list someone asked for (`#listid` link, directory click) is
  `listopening` until it arrives, and background loads (the directory's first list, restored active lists, card fetches
  finishing late) only fill the cache, never the view: `liststale`, checked in `refreshlist` and `dolist`. Test: `docs/TESTING.md`.
- Trades and Messages (`trade.js`, loaded on first use by `tradeload`; `#view=trades`, `#tradecard=`, `#view=messages`, `#thread=`; help `trading`, admin guide `trade-lists`): both views are in `sidebarnosearch`. The cards they name usually aren't cached, so their links open through `tradeopencard`, not `docardid`. The card page's traders link is `cardtraders`, drawn again when a search hit's full card redraws the page. No gestures of their own: entries are plain links, with no swipe or peek.
- List edits and tabs: the cached list (`cache_thing`) is `localStorage`, shared by every tab, while `updatepending` and `listsaving` (`listunsaved`) are one tab's memory. So every edit also stamps `listdirty` (shared; `listdirtymark`), and refetches (`listinfo`, `listrevalidate`) leave the cached copy alone while it's set: without it, another tab's refetch replaced a copy with edits waiting, and the save then wrote the old cards over the server's, with no 409 (#551). The save that covered the stamp clears it; if the stamp changed during the save, another tab edited, and the cache stays. It runs out after `LISTDIRTYMS` (3 minutes), for a tab closed before saving. A new path that replaces the cached list needs the same check.
- List saves (`listinfoupdate`): a `POST /list` with the parameters as a JSON body, never a GET with them in the URL: a big
  list as `updatevalue` was over API Gateway's URL limit and never reached the server (ootv-claude `issues/ootv-search/PROBLEMS.md` #26,
  2026-11-03). A failed save (not a 409) shows a red **Not saved** in the list's Modified spot, the reason in its title. Other `/list`
  calls are still GETs; anything that can grow with the list goes as POST too.
- Import files as new lists (`importfiles` in `oracle.js`, `#template-importfiles`): a folder's upload button, the path bar's
  Import files (the open folder), or files dropped on the directory (`dirfiledrag`; on a folder, into it). Each file goes
  through `/import`, then `newlist` with its cards, one file at a time. `newlist` POSTs `/list` (`listid=new`, `json`) since 2026-11-10,
  as a list made with its cards can be longer than a URL. Help `lists#folders`.
- Export files (`exportfiles` in `oracle.js`, `#template-exportfiles`): a folder's download button, or the path bar's Export
  files (the open folder). Each picked list goes through the same `listinfo(listid,false,listoutput)` its Download menu uses, one
  at a time; every export ends in `listfileout` (file made), `listfilefail` (none) or `listfilenote` (made, with a problem),
  which hand it to `listbatch` while an export runs, else download or alert. One list: its own file; more: one `pdfzip`,
  subfolders as folders. PDF formats open the PDF dialog with `pdfdialogstate.batch`; `pdfgenerate` hands its options back
  to `exportfilesstart`. A new export format, or a new early return in one, must end in one of the three. Help `lists#folders`.
- A list's cards (`listprefetch`): `/oracle-fetch` 50 at a time (`LISTPREFETCHCHUNK`), the chunks together, the list drawn once all
  answered. One request for a ~460-card collection was over Lambda's 6 MB answer limit (413) and the list never drew.
- Directory changes (`listdir*` in `oracle.js`): the server reads the directory through a DynamoDB index that lags writes, and a
  directory read already out when a list is created answers without it. So a directory read asked for during a create, copy or
  remove waits until it's done (`listdirbusy`, `listdirdone`), and for `LISTDIRLAGMS` (a minute) every directory answer keeps this
  tab's new lists and drops its removed ones (`listdirapply`). A new path that creates or removes a list does the same.
- Public lists filters (`publicfacetoptions` in `oracle.js`): the choices in the results first with counts, then **Others**, from one unfiltered `/publiclists` request per game and whose lists (`publicfacetbase`). The API's facets are narrowed by every filter, the pulldown's own included.
- List ids: the API's items hold numbers (`list.listid`), while `activelists` and anything from a template's `onclick` hold strings, so compare with `String(listid)` (#542). `showlisttoggle` draws a list's toggle, and `renderlisteditarea` keeps the list view's in step with the Active Lists bar.
- List counts (`40/40 (80 total)`, Pre-Game only in the total): `deckcounthtml` in `oracle.js`, for the directory (`dircount`, from the saved `summary`), the Active Lists bar (`activelistcount`: a deck's from its loaded cards on every edit, `activelistcheck`, else from the last draw, `listdeckdrawn`, redrawn by `refreshlist`; the total alone when the decks don't add up. After a deck's count there, a green/red # by its construction rules and a legality shield: `activelistmarks`, its own `/cardslegal` per card set, debounced, kept in `liststatslegalcache`) and a deck's header (`#template-listcheck`, before All cards legal for). Only the directory and public listing show the red Illegal next to it.
- Deck statistics (`liststats` in `oracle.js`, template `#template-liststats`): type counts, shares and averages
  (`liststatsavgs`; the hover shows the working). In a deck, card numbers are the deck's own (`deckcontext`,
  `deckstatvalue`: card `conditionalvalues` on the Stronghold clan, Sensei, Stronghold; `docs/data.md`), in the averages
  and the Table view (`span.deckvalue`). L5R Deck GP and Gold:Cost ratio GC: `liststatsgoldcost`. Help `lists#stats`.
- Deck construction check (`deckbuild*` in `oracle.js`, panel `listbuildform`): the game's rules, overlaid by the deck's
  legality, the deck's own changes and its cards'. The **Special** legality (`decklegalityspecial`) is a deck-only value in
  every game, added by the `deckLegalitySelect` converter (`listLegalitySelect` is the plain list, also used by import): no
  card has it, and it starts with no rules. A card not legal in the deck's legality fails the check too (`liststatslegal`,
  from `/cardslegal`), so a deck's `summary` is saved there, after that answer, not in `liststats` (`listsummaryheld`).
  A rule with `cap` (a legality's, or the panel's "cards can't change it" box) is out of cards' reach. Anything a deck changes shows: the header (`deckbuildownhtml`), the directory and public listing's Own rules (`deckbuildownmark`).
  A deck with no legality is checked again by the regular arc `/cardslegal` infers (`listbuildinferred`, `inferred`), and a card's `deckconstruction.legality` changes its own `max`, `skip`, `rules` per legality (Isawa Osugi, Oni no Kamu: not Unique in Imperial).
  Guide `docs/admin/deck-construction.md`, help `lists#stats`.
- The card editor is `cardeditor.js`, loaded on first use by `cardeditor()` in `oracle.js`: the
  whole card in memory (regular / HTML / JSON views), saved by Commit as a sequence of `/update`
  calls. Its image upload is `uploadimagetrigger` in `oracle.js`, in its own box over the editor
  (`#cardeditupload`, filled by `cardedituploadopen`). The image zoom panel's foot deletes an image and
  reorders them by dragging thumbnails (`cardeditzoomfoot`). User guide: `docs/admin/card-editor.md`.
- The Bookshelf (the Rules section until 2026-10-23; menubar book button, `#view=rules`, a shelf
  `#shelf=<key>`; a page is `#rulebook=<id>,#page=<n>`, whatever shelf the book is on) is
  `rules.js`, loaded on first use by `rulesshow()`; `rulesstate` in `oracle.js` is what the url
  says. Its shelves (Rulebooks, Newsletters) are listed by the structure item `<game>/bookshelf`, each
  shelf's books in `<game>/<key>`. The books are static files on the images bucket (`<imageuri>rulebooks/`, every shelf's), built and
  uploaded by ootv-import `SCRIPTS/rulebook-convert.py`, so adding one needs no deploy. Guide:
  `docs/admin/rulebooks.md`.
- Help (menubar ? button, `#view=help`; a section is `#help=<topic>,#helpsec=<id>`) is `help.js`,
  loaded on first use by `helpload()`; the topics are `docs/help/<topic>.md`, and `.helpq` "?"
  links next to controls show a section on hover or long-press (`helpstate` in `oracle.js` is
  what the url says). A new feature gets its help section, and a "?" where people will look for
  it. How to write them: `docs/HELP-AUTHORING.md`.
- Admin editing of someone else's list (`listadminopen` / `adminediting` in `oracle.js`): read only until
  **Edit as admin** and its popup (text version `ADMINEDITWARNING`: bump it when the wording changes), then the
  owner's controls under the red banner, with the list already active (`listadminaccept`); a save empties the list's cache until the refetch answers, so `listadminedit` holds through that gap on `listeditpermission()` alone; saves send `adminedit=1&notify=`, so **Stop editing** (`listadminstop`) waits for card saves still pending. `listsummarysave` saves the list's `summary` too, with `adminedit=1` and no `notify`, since an owner may never open the list again. Admin → Audit → Users and Audit log
  are `useradmin.js` (`POST /admin`, loaded on first use). Who may: `listeditpermission()` (explicit `listedit`
  or a site admin). Guides `docs/admin/admin-editing.md`, `docs/admin/users.md`; ootv-claude `ADMIN-EDIT-AUDIT.md`.
- Admin → Set import and Import profiles: `setimport-etl.js` (the CSV → card engine, driven by an
  import profile; also run by ootv-import `SCRIPTS/etl-compare.js` under Node) and `setimport.js`
  (the page). Both load on demand (`loadsetimport`); `setimport-preview.html` is the empty page
  the card preview's "Open in another window" opens, which `setimport.js` draws into. The server is ootv-search's `ootv-admin`
  Lambda (`/setimport`) and `/setimportverify`; the admin guide is `docs/admin/set-import.md`.
- `docs/API.md` is the API contract with ootv-search (routes, inputs, outputs).
  `docs/data.md` describes the card JSON. `oracle.api` holds scratch notes on the search
  request format.
- `docs/admin/*.md` are admin docs on site structures (first: `derived-legality.md`, the L5R
  derived legality rules and ban exceptions). The admin page links each one; `loadadmindoc()`
  in `oracle.js` fetches it and renders it with marked (loaded on demand from cdnjs). **Keep
  them current:** when you change something a doc describes (e.g. a derived rule, a ban
  exception, a count), update the doc and its "Last updated" line in the same piece of work.
  A new doc needs a link in the admin list in `index.html`. Doc-only changes still go through
  a branch → `dev` → PR to `master`, like code.
- Admin page addresses (`#admin=<page|tab>[,#adminitem=]`, `#admindoc=<name>`; guide `admin-links`): `ADMINPAGES` in `oracle.js`. A new admin page
  needs its entry there, a `data-adminpage` link in `index.html`, and `adminpage('<page>')` as its loader's first line.
- The issue index and cache live in the workspace repo, at
  `../ootv-claude/issues/ootv-client/` (`INDEX.md`, `issues.json`), not here. Update them
  there; don't commit issue bookkeeping to this repo. Put `Fixes #N` in the feature
  branch → `master` PR body so GitHub closes the issue when the PR merges.

## Conventions

- Match the existing style: jQuery, global functions, `$.ajax` callbacks, 4-space or
  tab indentation (it is mixed, so follow the surrounding lines). Don't introduce
  modules, frameworks or a build.
- Card fields are arrays (`a.title.join()`). Templates must guard against missing fields.
- balloon.css sets `position: relative` on every `[aria-label][data-balloon-pos]`, which beats a
  plain class selector: a positioned element with a balloon tooltip needs a more specific
  selector, or use `title` (as the list stats **Above** / **To the side** button does).

## Deploy

`.github/workflows/deploy.yml` runs `aws s3 sync --delete` of the repo root:
- `master` → `oracleofthevoid.com` (CloudFront `E6ECGAAP7LNKR`), on every push to `master` except one of only `.md`
  files outside `docs/admin/` and `docs/help/`. Its first step posts the push to Discord (the old `discord-push`
  workflow), so a push that starts no run posts nothing.
- `dev` → `preview.oracleofthevoid.com` (CloudFront `E2S43UTDKL45NF`), on every push to `dev` (same `.md` rule; a
  newer run cancels the one in flight). This repo is public, so the runs cost nothing. When it is faster,
  `ootv-claude/hand-deploy/deploy-client.sh dev --go` deploys the same commit from this machine, unasked; doing both
  is fine.

To wait for a prod deploy, watch the run (`gh run list --workflow deploy.yml`), then check `version.json`. Make sure the run's `headSha` is the new commit (a run can start minutes late) and never request `oracle.js?v=<new sha>` or `oracle.css?v=<new sha>` before it has finished: CloudFront then stores the old file under the new address, `immutable` for a year, and the release isn't live until the next deploy changes the address (2026-12-04, `b6f02f935b75`).

Browsers pick up a deploy without a hard reload. `.github/stamp-version.sh` stamps the
checkout with the commit: local `.js`/`.css` refs in the top-level `*.html` get `?v=<sha>`,
`var ootvversion` in `index.html` gets the sha, and it writes `version.json` (the sha plus a UTC
`timestamp`, shown on the admin page with when this browser cached each select). `.js` and `.css` are then served `immutable` for a year;
the pages and `docs/admin`/`docs/help` on prod as `max-age=0, s-maxage=3600, stale-while-revalidate=86400` (browsers check
every load, CloudFront keeps them an hour, then answers from its copy while fetching a fresh one: no trip to S3 per
visit), on preview `no-cache` (changes show at once: "caching is for prod", the user, 2026-11-18);
`version.json` as `no-cache`; images for a day. CloudFront gzips text files on both distributions (`Compress` on the default
cache behavior, since 2026-10-30; no brotli, which would need a cache policy instead of the legacy cache settings). So anything new that `oracle.js` loads at runtime from
this repo needs `'?v='+ootvversion` on its URL (see the cardeditor.js, help.js and pica loads), or
browsers keep a stale copy for a year. Prod CloudFront's cache key includes the `v` query string (2026-11-18), so a
new version is a new object and **the deploy never invalidates** (#666; the user, 2026-11-18: no invalidation without
their expressed intent). One is a manual Deploy run (Actions → Deploy → Run workflow) with `invalidate` = `index`
(`/` and `/index.html`) or `all` (`/*`), only when the user asks. Assets go up first, pages last. After a deploy a
visitor can get the old page for up to about an hour (fine, the user's call). **A change to `index.html` itself:** the
user does an `index` invalidation (the user, 2026-11-18: "If index.html ever changes, we will do an invalidation for
index.html only"), so a PR that touches it says so. A tab left open across a deploy checks `version.json` when it comes
back into view (`checkversion`) and offers a reload. Locally `ootvversion` is `'dev'` and
the check is off.

`*.md`, `*.drawio`, dotfiles and `docs/` are excluded from the sync, except `docs/admin/`
(published so the admin page can show those docs; the repo is public anyway, so nothing secret goes there). Any other new file at the
top level gets published, so keep scratch files out of the repo.

## Branch workflow

1. Do each feature or fix on its own branch, cut from `master` (e.g. `pdf-options`,
   `fix/<thing>`), and push that branch to GitHub.
2. Merge the branch into `dev` and push `dev` to test it on preview (the push deploys; Deploy, above).
   Several features can sit on `dev` at once. Don't commit features directly on `dev`.
3. When a feature is ready, open a PR from **its own branch** to `master` (not
   `dev` → `master`), so features ship individually. Merging to `master` deploys prod,
   so ask the user first.
4. After a merge to `master`, merge `master` back into `dev` and push, to keep `dev`
   in sync.

Pushing feature branches and `dev` doesn't need confirmation; pushing or merging to
`master` does, **except for `.md`-only changes** (`CLAUDE.md`, `docs/**/*.md`).
Commit those straight to `master` and push without asking or opening a PR, then merge
`master` into `dev` and push `dev`. If a commit touches any non-`.md` file, the normal
workflow applies. `docs/admin/*.md` is the one `.md` path that is published to the site.

## Testing

There are no automated tests. To check a change, serve the directory locally (e.g.
`python3 -m http.server`) and load `index.html`. It talks to the live prod API, so
read-only browsing is safe, but editing cards or lists while logged in writes real data.

For headless checks, use Playwright with Chromium (installed globally; see the workspace
`CLAUDE.md`). Run scripts with `NODE_PATH=$(npm root -g) node script.js` against
`http://localhost:<port>/#game=l5r,#cardid=...` or preview. Use a fresh browser context
to reproduce a first visit: selects are cached in `localStorage`, so a reload behaves
differently from a cold load. `page.route()` can delay `/attributes` to force that race.

Handy in scripts: `viewbutton('<template>')` switches the results/list view (`search`, `visual`, `list`
= Simple List, `visual-deck`, `table`), and a long-press is CDP `Input.dispatchTouchEvent` touchStart, a wait,
touchEnd, in a `devices['Pixel 7']` context. A list template's `img` `src` can start with blank lines (the
`{{if}}` around `fetchimage`): compare `img.src`, not `getAttribute('src')`.

**Every UI change: check it in WebKit too**, not only Chromium: `webkit.launch()` with
`devices['iPhone 13']` and `devices['Desktop Safari']`, alongside the phone-size and desktop
Chromium checks. Many users are on iPhone/Safari, and Safari-only breakage has shipped before
(#473: iOS Discord hands Safari deck links with the second `#` escaped as `%23`). WebKit setup,
including the no-sudo libraries: the workspace `ootv-claude/ENVIRONMENT.md`, Playwright section.
WebKit doesn't run on extreme6 (no Playwright build for Ubuntu 18.04): there, say the WebKit check is still
to do, and do it on another machine or a real iPhone.

`docs/MOBILE.md` lists the remaining mobile/touch work and what still needs a real-phone check.
`docs/TESTING.md` has the detailed techniques: faking login and admin groups, mocking
API writes, early vs late login timing, fake lists, and per-game differences to cover.
