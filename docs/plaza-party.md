# Your party at the Plaza

The Lobby's party comes along to the Plaza (owner, 1 Jan 2027: "tính năng
party nên được đem qua bên plaza luôn từ lobby"). It is the same party, with
the same bar, and it stands in one and the same copy of the Plaza.

## The bar

One part, two screens. `party/party-bar.ts` is the bar itself (its markup,
folding and unfolding, what it shows), `party/party-bar-view.ts` turns the
party into what it shows, and `themes/poster/party-bar.css` is its look. Each
screen adds only the place: `lobby-party.css` and the Lobby's rule in
`party-bar.css`; `plaza-party.css` for the Plaza, with
`plaza/plaza-party.ts` to mount it. Change the bar once and both change.

- **Folded**, a chip: the party's icon, the faces, how many of four. A tap
  unfolds it: the Party sheet, and Leave party in red.
- **Who is here:** a member who isn't at the Plaza has a gray, dim face, and
  the Party sheet says "At the Plaza" for the ones who are.
- **No party yet:** an Invite button stands in the same place.
- **What is said at the top of a phone** (Auto's line, a toast over the open
  keys) keeps clear of it: under the whole row, or no wider than the chip
  leaves it (`themes/poster/plaza.css`, `plaza/plaza.css`).
- **Where it stands:** under the player card on a computer or tablet; on a
  phone beside Today, clear of the walk stick, chat and the action buttons.
  With the keys open it keeps its icon and count. While you fish or Today's
  list is open it is hidden.
- **Joining a party** while you are at the Plaza leaves you there
  (`showPartyScene`, `lobby/hub.ts`). From any other screen it opens the Lobby,
  where the party stands.

The server says who is at the Plaza (`plaza` on each member of the `party`
event, `party-view.ts`) and sends the party again when a member arrives or
leaves. A server that doesn't say marks nobody away.

## One copy for a party

`PlazaSeats` (`apps/server/src/plaza-seats.ts`) gives out the places. A copy
of the Plaza holds `PLAZA.capacity` people.

| Who comes                        | Where they stand                                     |
| -------------------------------- | ---------------------------------------------------- |
| Somebody whose party is here     | with the party                                       |
| The first of a party             | the first copy with room for all of it               |
| A friend of somebody here        | with the friend, if a place is free                  |
| Anyone else                      | the first copy with a place past the `PLACES_KEPT` 6 |
| A party that no longer fits      | goes whole to the first copy with room               |
| A party formed across two copies | comes together where most of it is, if the rest fits |

Places for members still to come are kept as well. Every decision is made in
one step from the copies as they are at that moment, so two members who arrive
together land together.

Whoever is moved keeps their spot on the map. They are sent the new copy's orbs
and gift boxes, and `plaza-moved`, which the game answers with a word about why
the crowd changed. The people, the townsfolk and the ball come with the next
snapshot, as always.

## Who hears what you play

On the keys' tray you pick Party or Whole Plaza: [keeper-notes.md](keeper-notes.md),
"Who hears them".

## Older apps

Nothing is asked of them. They ignore `plaza-moved`, `plaza-note-seen` and the
`plaza` on a member (the party's schema drops fields it doesn't know), and a
note sent without `who` is for the whole Plaza, as it was. A party with an
older app in it still shares one copy.

What a member on an older app (1.0 to 1.2, which have no notes) sees when
friends play: the friends standing by the fountain, and nothing else. No note
over a head or on the rim, no sound, no jets, and their song plays on. Nothing
breaks and no message appears.

## Tests

`tests/unit/plaza-seats.test.ts` (who stands where),
`tests/multiplayer/plaza-party-network.test.ts` (over the real server: who hears,
blocked players, one copy, two arriving at once),
`tests/visual/plaza-party.spec.ts` (the bar, Invite and the tray's choice at
each size and language).

To see and hear it, from two in a party and a stranger on the real server:
[scripts/plaza-party-clip](../scripts/plaza-party-clip/README.md).
