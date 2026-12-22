# How to merge the new speech bubbles (claude/story-bubbles)

Merge `origin/claude/story-bubbles` into your chapter's branch (it holds
claude/story-ch1-panels up to 77984e6c, chapter 1's new pages and player
included; the final commit is 70ada95a). Your panels work as they are.

Tried on 22 Dec, 7:45 PM UTC, against each chapter's branch: chapter 1 merges
clean. The others have 14 to 34 files in conflict, but nearly all of them are
the shared player's own (merging claude/story-ch1-panels alone gives 11 to 33):
only those below are the bubbles'. Merging claude/story-ch1-panels first, then
this branch, keeps the two apart.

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
