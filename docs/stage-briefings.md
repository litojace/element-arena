# Stage briefings

The page before a raid, a Spire floor or a story stage fought in a raid or
Spire room: the place, who stands on which side, what wins it, and _I'm
ready_. A PvP match has the Reveal instead
(`apps/client/src/battle/vs-reveal.ts`).

## Who does what

Everything is in `apps/client/src/briefing/`:

| File              | Its job                                                      |
| ----------------- | ------------------------------------------------------------ |
| `cast.ts`         | Who stands on each side, from the snapshot                   |
| `words.ts`        | What the page says: title, goal, waves, notes, stars, reward |
| `page.ts`         | The markup, and the _How to play_ guide over it              |
| `stage-places.ts` | Each story stage's painted place                             |
| `place.ts`        | The place of any room, and where its open floor is           |
| `place-light.ts`  | Each place's own colors, for the page's first frame          |
| `line-up.ts`      | A side's rows on that floor, measured in champions' heights  |
| `panels.ts`       | Both sides at one size, laid out as one comic panel          |
| `scene.ts`        | Draws the place, then the cast, with the comic's own kit     |
| `show.ts`         | Keeps one page's pictures while it is up, fades it off after |

`raid-ui.ts` puts the page on the overlay; its looks are
`themes/poster/briefing.css`.

## A new stage

A stage needs nothing of its own: it stands on the picture of the court it is
fought on. To give it its comic's place, add it to `STAGE_PLACES`. The
backdrop then needs a `floor` (`story/comic/backdrops/backdrop.ts`): its eye
line, the foot of its wall, and each thing that stands on it, all in percent
of the picture's height. Without one it throws, and
`tests/unit/briefing-place.test.ts` fails. A place with no floor wide enough
for two sides (a bridge, a stair) stays on its court.

Then measure its colors, which the page opens on while the picture loads:
`LIGHT=1 npx playwright test --config
scripts/stage-briefings/playwright.config.ts light` (a new court or Spire zone
too; `tests/unit/briefing-light.test.ts`).

## A place painted anew

Whoever repaints a backdrop a briefing stands on (`STAGE_PLACES`), a court or
a Spire zone does three things in the same pull request:

1. **Measure its colors again**, only that one:
   `LIGHT=1 npx playwright test --config
scripts/stage-briefings/playwright.config.ts light -g "sky-terrace"` (the
   place's name; `"raid somnara"` or `"spire 2"` for a court). The others keep
   theirs. Commit `briefing/place-light.json`.
2. **Write its `floor` from the new picture:** the foot of its wall, and each
   thing that stands on it.
3. **Look at its briefing** at 667×375 and 1440×900
   (`scripts/stage-briefings/shots.spec.ts`): every foot on the open floor,
   nobody inside or behind a thing. Where a step or a deck's edge lies in
   front of the floor the two sides share, give `floor.near`, or
   `STANDS_FROM` if the comics stand on both.

## What it never does

- **Guess a face.** The server picks the Echoes and sends them while the
  briefing is up (`StorySnapshot.foes`, an optional field). Without it the
  page shows only the foes the stage's own row names
  (`tests/unit/briefing-cast.test.ts`).
- **Cover a face.** The rows stop under the goal panel and over the buttons,
  measured on the page as it is laid out.
- **Draw one champion bigger than another.** You, your party and every Echo
  have one size, the tallest at which both sides stand whole, with the front
  rows on one line. A row behind is smaller only by its depth, never under 88%.
  Only a captain (1.25 times) and a Keeper (1.6) are bigger
  (`tests/unit/briefing-sizes.test.ts`).
- **Hold up a fight.** The gold button is ready when the arena is, whether the
  picture is or not (`tests/visual/briefing-pictures.spec.ts`). The place comes
  first; the cast is drawn once the arena has loaded and fades in over a button
  that already works. Whoever taps early goes, and the drawing stops. Measure
  with `scripts/stage-briefings/opening.spec.ts`.

## What the gold button says

_I'm ready_, its loading percent, or that it waits for the others. Beside
_How to play_ on a 667 px phone there is room for about 14 letters, so these
lines are short (`tests/visual/briefing-buttons.spec.ts`, six languages).

## Pictures of every one

```bash
npx playwright test --config scripts/stage-briefings/playwright.config.ts shots
```

takes each briefing of `scripts/stage-briefings/briefings.ts` in the real client.
