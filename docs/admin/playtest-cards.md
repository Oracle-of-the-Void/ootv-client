# Playtest cards

Last updated 2026-12-21.

A playtest card sits in its game with every other card, but only its playtest group can see it. It
has the card field **`playtest`**, a list of group names:

```json
"playtest": ["onyx-team"]
```

Any card with that field is hidden. Remove the field and the card is public.

## Who sees one

- Members of a group named on the card.
- Anyone with full permission (`*`) on the game or on every game.

For everybody else the card doesn't exist: not in search, by its card number, in the select lists, on the
browse pages, in the public update log or in the Discord bot. People with other staff permissions
(`update`, `artcheck`, ...) need the group too.

**Admin → Audit → Users**, *Playtest groups*, sets a person's groups, one line per game: `l5r: onyx-team`.
A group is only a name (lowercase letters, digits and `-`): it exists once it's on a card and a person. It
isn't a staff permission and gives no other rights. They see the cards after reloading the page.

## Adding one

1. Insert a new card and tick **Playtest card** at the top *before the first Commit*, then type the group's
   name. A card saved without it is public at once.
2. Commit, then upload the image from the editor. The suggested file name ends in a random piece: keep it.
   Anyone with an image's address can open it, so the name must not be one that can be guessed.
   **Mass image upload** has a Playtest cards tick that does the same.

**A whole set**: Admin → Data → Set import has a *Playtest group* answer in step 1 that hides every card of the import. See
[Set import](set-import.md).

It is per card, not per printing. To playtest a change to an existing card, add a separate playtest
card; the field on the live card would hide it from everyone.

## Decks

Playtesters put these cards in lists like any other. A list with one on it stays **Private**: it can't be made
Public or Unlisted or opened to trade, and a shared list won't take one.

## On the play table

A saved deck with playtest cards loads for a player who may see them; for anyone else those cards are left out, and
the log says so by number. A card with no play code is played by hand, like any other.

- The opponent sees a playtest card once it's played or shown, even outside the group. Before that they aren't told of it.
- When the game is over, both players can open the whole game, with both decks: play only people you'd show the cards.
- Such a game can't be made public.
- A pasted decklist finds public cards only: use a saved deck.

## Releasing one

Open it in the card editor, remove the `playtest` field and Commit. The editor asks first. It shows in search
within a few seconds. Its image keeps its address, and its update history from playtesting becomes
visible with it.
