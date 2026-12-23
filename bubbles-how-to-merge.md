# How to merge the new speech bubbles (claude/story-bubbles)

Merge `origin/claude/story-bubbles` into your chapter's branch. The final
commit is **b51fe845** (on top of 36268bbd, never rebased). Your panels work
as they are.

Tried on 23 Dec, 04:41 UTC, against each branch's latest commit: chapter 1
(f1a23260), 2 (44650aec), 4 (0e87c203), 6 (91fc1fa6) and the finale (2ca9d321)
merge clean. Chapter 3 (2ca9af86): one file, `bubbles/panel-map.ts`; take the
shared one. A branch that holds claude/story-line-breaks or -2: take the shared
`bubbles/line-breaks.ts` and `tests/unit/comic-bubbles.test.ts`. Chapter 7
(70855715, tried with 36268bbd) had 24 files in conflict; what they are was
not looked at. Chapter 5 was not tried.

## New since 36268bbd

- One check of the reading order (`tests/visual/comic-reading-order.ts`), from
  three; the bubbles are placed by the same rule.
- A check for a head a bubble hides while somebody is still moving
  (`tests/visual/comic-on-the-way.ts`): a tenth of it, for a second or more.
- A no-break space holds, a plan keeps its letter, more Japanese and Chinese
  words stay whole, and a line may always break after 、.
- Japanese and Chinese words no line may break inside: one table,
  `bubbles/whole-words.ts`. Add a word there when you see one cut.
- A dark crowd in a scenery layer is scenery; a shadow on the stage itself is
  kept in sight.

## New since 70ada95a

- A tail goes to the real speaker, never to an Echo of it, so `from` isn't
  needed for Echoes. It goes to the head as it is turned when the page is
  still, and tails never cross.
- One who spoke and left is pointed at where it stood (the finale's `shownIn`).
- A page's replies come once its last bubble is up, with Reduce motion too; a
  tap brings everything up. On a page answered before they are there at once.
  Their room is kept from the start.
- A long name stays inside the panel and off the next bubble.
- Pages ahead are placed in short slices while the current one plays.
- One Chinese sign and its mark stay with the words they end.

## How much a panel holds (667x375, Spanish and Vietnamese)

- Comfortably: four bubbles of up to 60 characters, or three of up to 80
  (about 240 in all, counted in your longest language). Three in a row by one
  speaker is fine.
- At most: five of 60, which fills the panel with paper.
- More: split it into two pages. The player doesn't page by itself, and a
  bubble with `until` keeps its room.
- Whoever speaks first stands left of who answers.

The table: how many of 3 different texts came out with no fault, by scene.

| Bubbles x characters | 3x80 | 4x60 | 4x80 | 5x60 | 5x80 | 6x40 | 6x60 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Close-up, es / vi | 3 / 3 | 3 / 3 | 3 / 3 | 3 / 3 | 3 / 3 | 3 / 3 | 3 / 1 |
| One speaker, es / vi | 3 / 3 | 3 / 3 | 3 / 3 | 3 / 2 | 1 / 2 | 3 / 2 | 0 / 0 |
| Two, es / vi | 3 / 3 | 3 / 3 | 3 / 3 | 3 / 3 | 2 / 3 | 3 / 3 | 3 / 3 |
| Three, es / vi | 3 / 3 | 3 / 3 | 3 / 1 | 3 / 3 | 0 / 1 | 3 / 3 | 3 / 3 |

`sheet-ch2.jpg` shows chapter 2's pages in English, Spanish and Vietnamese;
`sheet-ch2-zoom-3x.png` is six crops of it, three times as large.

## Conflicts, and what to keep

- `comic/comic-panel.ts`: keep all your own additions (lamps, shades, rings,
  layers, `until`, `data-actor` and so on). Drop these, which now live in
  `comic/bubbles/`: `bubble()`, `speakerX`, `speakerOf`, `sameSpeaker` and
  their imports; the panel ends with `figure.append(...bubblesLayer(panel.bubbles))`.
  Keep the figure's `data-who`, `data-actor`, `data-over`, `data-face` and
  `data-faceless`: the bubbles are placed by them.
- `comic/comic-bubbles.ts`: take the shared one whole.
  `fitLettering` is now in `comic/comic-lettering.ts`.
- `comic/comic-types.ts`: keep your own fields; take the shared `ComicBubble`
  and `BubbleVoice`.
- `comic/cast/index.ts` and `cast/villagers.ts`: keep every guest of both.
- `themes/poster/story.css`: take the shared `.sc-bubble`, `.sc-who`,
  `.sc-words` and `.sc-part` rules; keep your other ones.
- `tests/visual/comic-reading.ts`: take the shared one, then add back what
  your chapter added. It calls `comic-bubble-problems.ts` for the bubbles.
- `cast/index.ts` also: keep `shadowAside` beside `isKeeper`, `isFaceless` and
  `faceOf`.
- `i18n/areas/story/c1-*.ts` and `docs/story-server.md`: chapter 1's. Take the
  shared ones.
- Finale: `aimShades(layer)` goes in the `keepFitted` callback, after
  `bubbles.refit(...)`. `loud: true` becomes `voice: "shout"`.

## What your chapter sets

- Your Keeper's guest needs `keeper: true`. One with ribbons, gills or a face
  that isn't at its top also needs `face`, or the tail stops at the ribbon:
  - Tidelotl, front and side: `{ left: 0.22, right: 0.78, top: 0.12, bottom: 0.95 }`
  - Lumiwick, front and side: `{ left: 0.26, right: 0.74, top: 0.06, bottom: 0.88 }`
- A pet guest: `face: petFace(skin)`, as in `villagers.ts`.
- A guest that is a thing (chapter 7's ribbon): `faceless: true`.
- Chapter 3's `opening/boo`: the second copy goes to Duskveil's other side
  (`spot: { x: 20, bottom: 53, height: 17 }`, `facing: "right"`). Beside
  Duskveil it keeps the bubble over 100 px away on a long phone (844x390).
- The finale's `opening/boulder`: Wombolder's wish `left: 34, right: 40`, or
  Pangrove's second line lands before the first in Vietnamese. `opening/road`:
  Voltkit's wish `left: 34, right: 40, top: 62`, or the tail passes your face.
- Voices, line by line, are yours to choose: `voice: "shout" | "whisper" |
  "small" | "grand" | "speech"`. Without one a Keeper is `grand` and anyone
  else is `speech`. Also optional: `offstage`, `with`, `from`, `until`
  (docs/story-comics.md, "Bubbles").

## The voices tried in the pictures (a start, not a decision)

| Chapter | Line | Voice |
| --- | --- | --- |
| 2 | idol.halt, slide.again | shout |
| 2 | tide.whenOut, tide.everybodyLeaves | whisper |
| 3 | quips.duskveil.boo, yard.boo | shout |
| 3 | shadow.whichWasI | whisper |
| 4 | evening.theWrongNote, nest.oneMore, nest.theyCanRest | whisper |
| 6 | canyon.sayThat, canyon.noThankYou, opening.youCant | shout |
| 6 | canyon.twelve, square.onlyFortySix, opening.inAdvance | small |
| 6 | festival.dontLetThem, landing.didntGoOut, landing.whereYouStarted | whisper |
| 6 | landing.neitherWillTheOwl (the Keeper, plain) | speech |
| 7 | answer.didSo, listen.itsYou, ring.weKnow | shout |
| 7 | listen.sigh, ring.tellFizz (with: crackle), yard.shush | small |
| Finale | every line that had `loud` | shout |

## After merging

`npx vitest run tests/unit/comic-bubbles.test.ts` and your chapter in
`tests/visual/story-comics-every.spec.ts`: they check, in every language, that
each tail ends by its own speaker, that no face is covered, and the reading
order. If one panel fails, move its figures or its bubble's `left`/`right`
wish, or shorten the line.

Known and not the bubbles': `story-map.spec.ts` expects 17 stops on the trail
and finds 24. It fails the same on claude/story-ch1-panels alone.
