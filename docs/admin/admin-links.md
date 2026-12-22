# Links to admin pages

Last updated 2026-12-21.

Every admin page has its own address, so it can be bookmarked or sent to another admin, and Back and Forward
work between them. The address bar shows it when you open a page; you can also copy it from a link on the Admin page, or
open the link in a new tab.

A link gives nobody any rights: whoever opens it sees only what their own permissions allow. Logged out, the page asks them to
log in and then opens. The guides open for anyone.

## Addresses

After `https://oracleofthevoid.com/`, with the game's table for `l5r`:

| Page | Address |
|---|---|
| New card | `#game=l5r,#admin=new-card` |
| Mass image upload | `#game=l5r,#admin=mass-image-upload` |
| Set import | `#game=l5r,#admin=set-import` |
| Artists | `#game=l5r,#admin=artists` |
| Artist check | `#game=l5r,#admin=artist-check` |
| Fields | `#game=l5r,#admin=fields` |
| Game config | `#game=l5r,#admin=game-config` |
| Templates | `#game=l5r,#admin=templates` |
| Import profiles | `#game=l5r,#admin=import-profiles` |
| Discord bot | `#game=l5r,#admin=discord` |
| Limits | `#game=l5r,#admin=limits` |
| Update log | `#game=l5r,#admin=update-log` |
| Login log | `#game=l5r,#admin=login-log` |
| Usage | `#game=l5r,#admin=usage` |
| Patreon supporters | `#game=l5r,#admin=patreon` |
| Users | `#game=l5r,#admin=users` |
| Audit log | `#game=l5r,#admin=audit-log` |
| A guide | `#game=l5r,#admindoc=playtest-cards` (its file name in `docs/admin/`) |
| A tab | `#game=l5r,#admin=config` (or `data`, `audit`, `docs`) |

Four of them can open on one thing with `,#adminitem=`:

| Page | Item | Example |
|---|---|---|
| Users | a uid | `#admin=users,#adminitem=123` |
| Artists | the credit | `#admin=artists,#adminitem=Jarreau%20Wimberly` |
| Audit log | a list or user | `#admin=audit-log,#adminitem=list-123` or `user-123` |
| Fields | the shared ones | `#admin=fields,#adminitem=shared` |

Opening a user by link is an account lookup like any other: it goes in the audit log.

A new admin page goes in `ADMINPAGES` in `oracle.js`.
