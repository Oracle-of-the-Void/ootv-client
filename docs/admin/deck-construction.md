# Deck construction rules

Last updated: 2026-12-03 (Kyuden Bayushi: two different Winds); 2026-11-11 (a `(...)` title ending is part of the card's name; `countsas` on 11 versions and souls); 2026-11-04 (the Active Lists bar shows the check live: a green or red #, a legality shield); 2026-11-02 (a deck with no Legality uses the arc it's inferred as; a card's `legality`: Isawa Osugi, Oni no Kamu; `countsas` keeps Hida Yakamo (Oni) apart from the Hero; `cap` on any rule, a deck's "cards can't change it" boxes; decks with their own rules are marked); 2026-10-31 (Emperor Extended; a card not legal in the deck's format breaks its construction; an admin's edit saves the summary too); 2026-10-30 (the Special legality; `titles`: Eternal Victory Dojo); 2026-10-29 (the check moved to the list header; Strength Remains, Forgotten Legacy; `cap`: BigDeck 80/80 and Modern 50/50 hold every card to one copy; `add`: Coastal Lane, Hato-gurama)

A soft check of a deck as a whole: deck sizes, copy limits, Pre-Game limits, and every card being legal in the
deck's Legality. The result shows at the
foot of the deck's list header, under "All cards legal for" ("Deck construction: ..."). Nothing is blocked; a
deck that breaks a rule saves as before. Lists of type Deck (or with no type) are checked.

## Where it lives

Four layers, each overlaying the one before rule by rule:

| Layer | Where | Edited in |
|---|---|---|
| The game's rules | `oracle-all-structure` `<game>/game`, `deckconstruction.rules` | Admin → Game config |
| A legality's changes | the same item, `deckconstruction.legality["<legality>"]`, keyed by the value the deck's Legality menu stores (`Imperial`, `BigDeck`: the `legality.sortregex` and derived names, not the cards' `Clan Wars (Imperial)`), plain spaces | Admin → Game config |
| A deck's changes | the list's `deckconstruction` field: `{"rules": {...}, "pick": {...}}` | the deck's **Construction rules** panel (owner) |
| A card's own limit, or its change to the rules while it's in the deck | the card field `deckconstruction` | the card editor |

In an overlay a rule id maps to the parts that change (`{"fate": {"min": 45}}`) or to `null`, which
switches the rule off (`{"copies": null}`). A rule id the game doesn't have adds a whole rule.
`add` changes a number already there instead of setting it (`{"dynasty": {"add": {"min": 2}}}`: the
minimum the layers before set, plus two), so one overlay works in every legality.

A deck with no Legality uses the format the public listing shows for it when that's a regular arc (the deck's name, else its
cards; `/cardslegal` answers `inferred`), so an old 30/30 deck whose cards all fit Imperial is checked as Imperial, and the hover
says "inferred from the deck". An inferred BigDeck, Extended or eternal format changes nothing: those are guesses, and their
limits would mark decks nobody built for them (the user, 2026-11-02).

A legality with no entry in `deckconstruction.legality` uses the game's rules as they stand. That's most of them,
Emperor and Emperor Extended among them, so those two build the same way.

**Special** (every game, last in the deck's Legality menu; `decklegalityspecial` in `oracle.js`) is a value only a
list can have: no card, search filter, import arc or `legality.sortregex` knows it, and `/cardslegal` doesn't check
cards against it. It starts from **no rules** rather than the game's, so the check says "no limits". A later layer
that names a rule brings the whole rule back from `deckconstruction.rules`: the deck's panel lists the game's rules
unticked for the owner to tick, and `deckconstruction.legality["Special"]` would give a game's Special decks some by
default (no game has one). A card's `rules` change only the rules a Special deck has; they don't add any
(Forgotten Legacy's Holdings rule stays out). The public listing shows Special as the deck's format, like any owner's
legality; the search-engine deck pages (ootv-search `browse/`) leave it out of "legal in".

**A deck's own rules show:** the header lists them ("This deck's own rules: ...", `deckbuildownhtml`), and the directory
and public listing show **Own rules** by the Count, with the list on hover (`deckbuildownmark`; the lists index keeps the
field in `_source`). Any change to `rules` or `pick` counts.

A broken rule shows in red on the Deck construction line, part of the list header
(`template-listcheck`), which also says "Breaks the deck construction rules" just before the not-legal cards.
**A card not legal in the deck's Legality breaks the deck's construction like a broken rule** (the user, 2026-10-31):
`/cardslegal` answers that for L5R, the only game with formats there, leaving out Proxy cards. A deck with no Legality,
or with Special, has no cards to fail this way. The red line and the "Not legal in" cards show, and the
"meets the rules" line doesn't.

The check's answer, rules and cards together, is also saved on the list (`summary.buildbad`, with the copies per deck) whenever the owner
opens it or an admin edits it (`listsummarysave()`, once `/cardslegal` answers: `liststatslegal()`): the directory's Count and the public deck listing show a red Illegal from it.

**The Active Lists bar shows the check live** while cards go in from search or the card page (`activelistcheck()` in
`oracle.js`, redone on every edit from the deck's loaded cards): a # after the deck's count is green when it meets the rules and red
when not (the hover lists the broken rules), and a shield after that is green when every card is legal in the deck's
Legality, red (crossed out) when some aren't (the hover names them), grey with no Legality or one `/cardslegal` doesn't
check. A game with no rules has no #; a list that isn't a deck has neither. It saves nothing: the summary is still
saved from the list view.
Every list was backfilled on 2026-10-29 (ootv-tools `lists/list-summary.py`, 18,681 lists; it runs the site's
own check in a headless browser), and again on 2026-10-31 for the cards' legality (216 lists). **After changing a rule or a card's legality, rerun that script** (scan, compute, write): a deck
keeps the answer from its last draw until its owner opens it or an admin edits it, and some owners never come
back (the Kempy archive decks), so don't count on a visit to clear a mark. Its public listing mark follows through the
lists index (at once, or the nightly rebuild).

Code: ootv-client `oracle.js`, `deckbuild*` (`deckbuildcheck`, `deckbuildidentity`) and the panel
`listbuildform`/`listbuildsave`; ootv-search `/list` stores the deck's field (`updatefield=deckconstruction`,
a JSON object, empty removes it).

## Rules

`deckconstruction` in `<game>/game`:

```json
{
  "decks": ["Pre-Game", "Fate", "Dynasty"],
  "rules": {
    "pregametypes": {"order": 1, "label": "Pre-Game", "check": "pertype", "deck": "Pre-Game", "max": 1, "except": ["Holding"]},
    "stronghold":   {"order": 2, "label": "Stronghold", "check": "type", "deck": "Pre-Game", "type": "Stronghold", "min": 1},
    "fate":         {"order": 3, "label": "Fate deck", "check": "size", "deck": "Fate", "min": 40},
    "dynasty":      {"order": 4, "label": "Dynasty deck", "check": "size", "deck": "Dynasty", "min": 40},
    "unique":       {"order": 5, "label": "Unique", "check": "copies", "when": {"keywords": "^Unique$"}, "max": 1},
    "copies":       {"order": 6, "label": "Copies", "check": "copies", "max": 3}
  },
  "legality": {
    "Imperial": {"fate": {"min": 30}, "dynasty": {"min": 30}},
    "BigDeck":  {"fate": {"min": 80}, "dynasty": {"min": 80}, "copies": {"max": 1, "cap": true}},
    "Modern":   {"fate": {"min": 50}, "dynasty": {"min": 50}, "copies": {"max": 1, "cap": true}}
  },
  "choices": {
    "sensei": {"label": "Sensei", "field": "deck", "when": {"type": "^Sensei$"}, "values": ["Pre-Game", "Fate"]},
    "bkbh": {"label": "Border Keep and Bamboo Harvesters", "field": "deck",
             "when": {"title": "^(Border Keep|Bamboo Harvesters)$"}, "values": ["Pre-Game", "Dynasty"]}
  }
}
```

| Part | Meaning |
|---|---|
| `decks` | The decks copy limits count in (cards in any other deck, L5R `Other`, aren't counted). A `copies` rule can set its own `decks`. |
| `label` | What the stats line and the panel call the rule. |
| `order` | Order shown; then by id. |
| `cap` | On any rule, from a legality or a deck's **cards can't change it** box (`false` undoes a legality's): a card's `rules` and `skip` leave this rule alone. A deck's `{"cap": true, "label": "..."}` on a rule only a card adds keeps that rule out (**cards can't add it**; the box shows while such a card is in the deck, and the part with no `check` tests nothing). A card's `countsas` still applies. |
| `deck` | The deck the rule looks at, as the deck view groups the card (after `sort.pick` and the deck's picks). |
| `check: size` | Copies in `deck`: `min`, `max`. |
| `check: type` | Copies of `type` in `deck`: `min`, `max`. |
| `check: pertype` | Copies of each type in `deck`, less `except`: `max`. Type Proxy is never counted as a type. |
| `check: copies` | Copies of one card (below) across `decks`: `max`. A rule with `when` (`{field: regex}` on the plain values, any card of that card matching) wins over one without; between two that both apply, the lower `max`. With `cap: true` the rule's `max` holds every card it applies to, even one with its own `max` or a rule added by a card (BigDeck, Modern: one copy of any card, "up to six" cards and Depths of the Shinomen's Ratlings too; see `cap` below). With `titles: n` only n different cards may go past the limit they'd have without this rule; more than that is a problem naming them all, since the check can't tell which ones the player meant (Eternal Victory Dojo). |

Values are compared without HTML and with plain spaces (`<b>Unique</b>` is `Unique`).

**One card, for copy limits:** the title, a `(...)` ending included: cards that share a name and differ only by
it are different cards (`Isawa Tanaka (IG2)` and `Isawa Tanaka (PoH)`, `Hida Kisada (Emperor)` and `Hida Kisada (Imperial)`;
the user, 2026-11-11). At its experience level from keywords (`Experienced`, `Experienced 2`, `Inexperienced`); each
level is its own card. An experienced card titled `Name, epithet` is Name (`Hida Kisada, Clan Champion`
is Hida Kisada Experienced 2); `Experienced 4 Ginawa` names the card. A `Soul of Name [Experienced n]`
keyword makes the card count as Name at that level. A version or soul whose title or keyword names the bare name of a
`(...)` card says which one with the card field `countsas` (`deckconstruction.countsas`, written 2026-11-11 by ootv-tools
`bulk/field-fixes.py l5r-paren-countsas`):

| Cards | `countsas` |
|---|---|
| Isawa Mochiko (Soul of Isawa Tanaka) | Isawa Tanaka (IG2) |
| Hida Yakamo Experienced 2, 3, 3KYD; Hida Yakamo, Seven Thunder (2CW) | Hida Yakamo (Hero) |
| Utaku Keyo Experienced | Utaku Keyo (LE) |
| Hida Kisada Inexperienced and Experienced (printed before Emperor) | Hida Kisada (Imperial) |
| Hida Kisada, the Little Bear; Hida Kisada, Clan Champion; The Little Bear (printed after Emperor) | Hida Kisada (Emperor) |

`Hida Yakamo (Oni)` (3240, 3241) still has `{"countsas": "Hida Yakamo (Oni)"}` from 2026-11-02, from when the `(...)`
was dropped; it now says the same as its title. `(Bio)` cards are type Other, never in a deck. The decklist import
(ootv-search `/import`) reads a `(...)` on a line on its own and isn't changed by this.

**Choices** (`choices`): which deck a card goes in, for a deck's owner to set (`pick` in the deck's
field: `{"sensei": "Fate"}`). A pick beats the game config `sort.pick` rules and moves (docs:
game-config.md). Public list counts (Fate/Dynasty counts) follow it too.

## The card field

`deckconstruction` on a card, an object:

| Key | Meaning |
|---|---|
| `max` | This card's copy limit, in place of the rule's; `null` = any number. A `cap` rule's lower `max` still wins (BigDeck and Modern: one copy, period; the user, 2026-10-29). |
| `countsas` | The title this card counts as for copy limits. |
| `skip` | Rule ids this card isn't counted in (e.g. a card that doesn't count toward deck size). |
| `rules` | While this card is in the deck, an overlay on the deck's rules (as a legality's), for cards that change the limits of others. |
| `legality` | `{"<legality>": {max, skip, rules}}`: those keys in place of the card's own, in decks of that Legality (or inferred arc). `countsas` isn't read from here. |

Isawa Osugi 3887 wasn't Unique when printed for Imperial (Anvil of Despair; Jade Edition adds it): `{"legality": {"Imperial": {"skip": ["unique"]}}}`, so three copies there, one elsewhere. Oni no Kamu 5737 the same (its Shadowlands printing has no Unique). A sweep of every Imperial-legal printing of the Unique cards, 2026-11-02, found no others; Events, Rings and experienced Personalities were Unique by rule until Emperor Edition, printed or not (the user).

E.g. Achirin ("You may include up to six copies") `{"max": 6}`; Lesser Oni `{"max": null}`; Depths of the
Shinomen ("Your deck may include four copies of any non-unique Ratling card")
`{"rules": {"ratling4": {"label": "Ratling (Depths of the Shinomen)", "check": "copies", "when": {"keywords": "^Ratling$"}, "max": 4}}}`.
A Unique Ratling still stops at one: both `when` rules apply to it, and the lower max wins.
Coastal Lane ("Your minimum Dynasty deck size is increased by two") `{"rules": {"dynasty": {"add": {"min": 2}}}}`;
Hato-gurama ("Your minimum Fate deck size is decreased by one") `{"rules": {"fate": {"add": {"min": -1}}}}`: 40 → 42 /
39, BigDeck 80 → 82 / 79, Modern 50 → 52 / 49, Imperial 30 → 32 / 29.
A card's `rules` apply once per copy, so each copy's `add` counts (three Coastal Lanes: Dynasty minimum +6; the
user, 2026-10-29).
Strength Remains ("Your minimum Fate deck size is increased by two") `{"rules": {"fate": {"add": {"min": 2}}}}`.
Forgotten Legacy ("You must have at least 16 Holdings in your deck construction") adds a rule of its own:
`{"rules": {"legacyholdings": {"order": 7, "label": "Holdings (Forgotten Legacy)", "check": "type", "deck": "Dynasty", "type": "Holding", "min": 16}}}`.
It sets a number rather than adding one, so more copies still mean 16. Only Dynasty Holdings count (the user,
2026-10-29), so a Celestial deck's Pre-Game Border Keep and Bamboo Harvesters don't.
Kyuden Bayushi 4634 ("You may begin the game controlling two different Winds") takes Winds out of the one-per-type
Pre-Game rule and adds two of its own: at most two Winds, and no two copies of one Wind (Winds aren't keyworded Unique):
`{"rules": {"pregametypes": {"except": ["Holding", "Wind"]}, "kbwinds": {"order": 1, "label": "Winds (Kyuden Bayushi)", "check": "type", "deck": "Pre-Game", "type": "Wind", "max": 2}, "kbwindsdiff": {"order": 1, "label": "Different Winds (Kyuden Bayushi)", "check": "copies", "when": {"type": "^Wind$"}, "max": 1}}}`.
`except` replaces the game's list, so it names Holding again. Written 2026-12-03; the 44 decks holding it were
rechecked (5 lost a wrong Illegal mark).
Eternal Victory Dojo ("Your deck may include four copies each of one or two non-Unique Strategies with Battle abilities"):
`{"rules": {"battlestrategy4": {"label": "Battle Strategies (Eternal Victory Dojo)", "check": "copies", "when": {"type": "^Strategy$", "text": "Battle(/[A-Za-z]+)?(, :[A-Za-z0-9*]+:)?\\s*:"}, "max": 4, "titles": 2}}}`.
A third title at four is a problem; any number at three is fine. `when` reads the card's own `text` when the check runs
(nothing is stored on the list), and the regex finds a Battle ability's heading (`Battle:`, `Battle/Open:`, `Battle, :g2::`),
so a Strategy that only mentions Battle ("After your Battle action resolves") stays at three. Checked against all 3,370
L5R Strategies, 2026-10-30: it finds all 1,933 with a bold Battle heading but Discovering the Shakuhachi of Air
(Battle/Open only for a Unicorn player), plus The Lesson of Earth, whose heading isn't bold in our data.
