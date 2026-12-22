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

To playtest a change to an existing card, add a separate playtest card and leave the live one alone.

## Restrictions

### Cards

- The field is for the whole card, never one printing. Putting it on a live card hides that card from everyone, and
  the public decks it's on can't be saved until they're made Private or the card comes off. Don't.
- The field needs at least one group. An empty one is refused.
- To edit a playtest card, a person needs the `update` permission *and* the group (or full permission).
- Nothing in search results or lists marks a card as a playtest card. The card's own page does.
- These show public cards only, to playtesters too: browse pages, card counts, most played, the update log and the Discord bot.

### Decks and lists

- A list with a playtest card on it stays **Private**. It can't be made Public or Unlisted or opened to trade, and a new list can't
  start out Public with one on it.
- A Public or Unlisted list can't have one added: make the list Private first. This goes for admins editing someone's list too.
- A pasted or imported decklist finds public cards only. Add playtest cards from the site.

### Play table

- Only a saved deck brings playtest cards, and only for a player who may see them. For anyone else they're left out, and the log
  says so by number. A card with no play code is played by hand, like any other.
- The opponent sees a playtest card once it's played or shown, even outside the group. Before that they aren't told of it.
- Once the game is over, **both players can open the whole game, with both decks**, cards that never came up included.
  Play only people you'd show the cards to.
- A game with playtest cards can't be made public.

### Images

- **An image isn't protected, only hard to find.** Anyone who has its address can open it, so don't pass addresses on.
- Keep the random piece in the file name. A name like the set's initials and a number can be guessed.

### Whole sets

- Don't register the set (order, arc, Sun and Moon code) before release: that makes its name public.
- Rows never become printings of public cards; each is a card of its own.
- An ordinary import ignores playtest cards when it looks for reprints.

## Releasing one

Open it in the card editor, remove the `playtest` field and Commit. The editor asks first. It shows in search
within a few seconds. Its image keeps its address, and its update history from playtesting becomes
visible with it.

**A whole set: ask Don when you're ready to release it.** There's no button for it, and it isn't done card by card in the
editor: the field comes off every card together and the set gets registered.

Decks don't change by themselves: their owners can make them Public once every card on them is.
