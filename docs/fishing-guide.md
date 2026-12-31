# The fishing guide

Four cards with pictures that teach fishing at the Plaza's pond (owner,
27 Dec 2026, who had to ask what "n/30" on the fishing screen means). They
are one guide in two places:

- **A popup before the first cast.** It opens when a player goes fishing
  with an empty Fish book on a device that hasn't shown it. It closes at any
  card (×, Escape, Android's Back, the gold START FISHING on the last card)
  and never opens by itself again. Leave stays uncovered and in use.
- **The Fish book's third tab**, to look at again at any time.

| Card    | Says                                                        | Read from                             |
| ------- | ----------------------------------------------------------- | ------------------------------------- |
| `cast`  | Cast, then wait; a nibble isn't a bite                      | `plaza-fishing.ts`                    |
| `bite`  | The bobber dips, "!" shows: tap within about a second       | `PLAZA_FISHING.windowMs`              |
| `fight` | Keep the marker in the green; red snaps, too loose loses it | `plaza-fight.ts` (the gauge plays it) |
| `day`   | The first 30 a day count; after that only a new kind does   | `PLAZA_FISHING.perDay`, midnight PT   |

## Where things are

In `apps/client/src/plaza/fishing-guide/`:

- `cards.ts`: the cards and their words, with the numbers from the shared
  rules. Change a rule there and the guide says the new number.
- `colored-words.ts`: the key words in color. Each translation marks its own
  words (`Stay in [ok]the green[/ok]`), the same things in every language
  (`tests/unit/fishing-guide.test.ts`). A color means one thing on all four
  cards: `cast` the Cast button's blue (`--pz-act`), `hot` right now or too
  tight (`--tx-hot`), `warn` the fish gets away (`--sev-warn`), `ok` good
  (`--tx-ok`), `coin` rewards (`--tx-coin`), `new` a new kind (`--tx-new`).
  Three marks at most in a card's text; the rest stays cream.
- `guide-icons.ts`: the icon before each heading, and what the day's fish
  count for.
- `guide-view.ts`: the cards with Back and Next, used by both places.
- `guide-popup.ts`: the popup, its keys, and when it opens
  (`first-time.ts`: the device's `ea-fishing-guide`, and the book).
- `gauge-demo.ts`: the game's own gauge (`fight/gauge.ts`) over a real fight
  (`packages/shared/src/plaza-fight.ts`) reeled in by a steady hand. With
  Reduce motion it stands still in the green.
- `guide-pictures.ts`, `painted/`: the pictures.

The round button and the "1/30 today" on the pictures are the fishing
screen's own, live and translated (`plaza/fish-hud-parts.ts`), so the
pictures hold no words.

A player whose progress hasn't arrived yet isn't shown the popup, nor is one
whose browser blocks storage: it couldn't remember that it was shown.

## The pictures

They are taken from the Plaza itself:

```bash
npx playwright test --config scripts/fishing-guide/paint.config.ts
```

`OUT=<folder>` saves them there instead, to look at first. Take them again
when the pond, its water, the dock, the rod, the bobber, the bite sign or the
close-up's scene changes, and commit `painted/` in the same PR.
