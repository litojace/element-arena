# The Titles page, 2.0: two directions (phase 1)

The Profile's TITLES tab, redrawn so the 209 titles of 2.0 stay easy to wear,
enjoy and chase. This is a proposal: nothing here is in the game. The drafts
run in the real Profile panel (`scripts/title-page-drafts/`); the pictures are
in [titles-page-2-0/](titles-page-2-0/).

**Recommended: direction A, and Titles stays in the Profile.**

## Direction A: kinds, list, and your fighter wearing it

| Left                                                                                                                                                                                    | Middle                                             | Right                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Mine, Nearly there, All, Own badge, then by place: Arena, Raid, Spire, Story, Plaza and pond, Champions, Friends, Level and collection, Seasons and events, Secret. Owned/total on each | The titles, highest tier first, with tier headings | The chosen title over your own fighter in a fight, its badge, one sentence, how far you are, the badge before your name in the Lobby, one button |

- **Wear another title:** one tap on it, one on WEAR. The page opens on Mine,
  with what is new first, because changing title is what people come for.
- **What next:** one tap on Nearly there: the twelve closest to being won.
  That replaces a sort control.
- **Enjoy it:** a tap on the fight picture opens it large in a fight, in the
  Plaza and in the Lobby.
- **Badges are always shown**, before every title. A Legendary or Mythical
  says "Own badge" with a star, also before it is owned, and has its own
  filter. A secret's badge is a closed box.
- Not owned: dimmed, with a progress line and a button to the place it is won.
  A story title not yet won says only that it waits in Story mode.
- Secret: "???", a hint and no button. Limited and over: last, under a heading
  that says so, with a kind sentence and no button. Those you don't own don't
  count in the totals, so every kind can be finished.
- New: the game's NEW mark. No gift is claimed here.
- A new player sees the three easiest titles instead of an empty list.

## Direction B: a wall of badges

Big badges, the chosen title in a bar below, and a page to try it on. Prettier
at a glance on an iPad. On a phone the bar leaves under two rows in sight, the
letters' own looks are hidden until a tap, and all Epic titles share one badge,
so the tiles look alike.

## Beside Achievements

Titles stays in the Profile, with what else you wear. Achievements is where
you claim. A title won by a medal has SEE THE MEDAL, and the medal's card names
its title and opens it here. Neither page lists the other's things.

## Measured

`list-cost.spec.ts`, 220 rows, 667×375, CPU slowed six times, middle of two
rounds, in the cloud container (not a real phone):

|                                     | Opens in | Scroll through all in 2 s    |
| ----------------------------------- | -------- | ---------------------------- |
| Every row drawn at once             | 843 ms   | 53 fps, longest frame 517 ms |
| In sight first, scrolled at once    | 153 ms   | 25 fps, longest frame 183 ms |
| In sight first, after a few seconds | 158 ms   | 61 fps, longest frame 33 ms  |

A first version drew and removed rows one by one and ran at 6 fps: each
insertion restyles the whole page. Rows now go in by twenties, the rest while
the list is at rest, and stay.

`checks.spec.ts` is clean in Vietnamese, Spanish and English at 667×375:
contrast, room round stacked words, 44 px taps, no cut word, no title past its
picture. Words on a picture stand in ink and are left out of its contrast
measure, and it doesn't see the dimming of a title not owned.

## Design check

- Gold: WEAR only. Cream: the chosen kind, WORN. No red: nothing leaves here.
- Color: tiers (`--r-*`) on headings, badges, letters and progress lines.
- Taking a title off is underlined words beside WORN.
- No ink box behind words that are only read, except the Lobby picture, which
  is the Lobby's own name card.
- Looked at: 667×375 (Vietnamese, Spanish), 852×393 with the island, iPad
  1180×820, desktop 1440×900; at 3–4×: badges, crown, wings, laurels, the NEW
  square and tag, check, star, expand mark, secret box, label ends.

## Stand-ins

- **Badges:** the Rankings drafts' badges by tier and place. The Achievements
  session draws the real ones; only `badge.ts` changes.
- 21 titles have their own letters (the Achievements branch); other Legendary
  and Mythical ones wear their tier's look.
- The player and the secrets' hints are made up.

## Phase 2, once a direction is chosen

Build it in the client with words in six languages, the real badges, the
server's found secrets, and both links with Achievements. Check on a real weak
phone.
