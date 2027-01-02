## What changed

On five pages of the finale's comics, those on the hall's farther rows stood in profile and looked along their own row, past the one the page is about. They look at it now.

- **Farther rows** (`everybody`, `sat-down`, `seven-names`, `deep-breath`): seen from the front, eyes and head down to the one in front of them. `watchesNearer`, `bentTo` and `allEyesOn` in `chapters/hall-rows.ts` say it once for every page. Small figures look with a wider reach of the eye (`far-down-left`, `far-down-right` in `art/story-faces.ts`); every other look is as it was.
- **`seven-names`:** Coilemur sat with its back to the middle, and faces it. **`dont-snuff`:** Cindrake turns to whom it answers.
- **Places:** on `everybody` 15 of 17 stand up to 1.8% aside, so that an eye of each is seen. (Four of the far row moved right again after the pages were approved, by 0.3 to 1.1%: Wombolder's feet had come to stand in the Long Root.) On `deep-breath` Astrabun and Tidefin change places and Crackle stands 2.5% to the right: nobody hides behind Prismell's neck on a squarer screen, and Crackle's words hang near it. (This place changed after the pages were approved; every pose, look and line stayed.)
- **Bug mended:** a `mirrored` figure's `gaze` and `headLean` came out the wrong way round, as the picture is turned over after it is drawn (`turnedOver`, `drawnGazeAt`). Of the 107 comics only Pyranda on `everybody` has both, so no other page changes. `tests/unit/story-comic-mirrored.test.ts` fails without it.
- `tests/unit/story-finale-looks.test.ts` holds each page's crowd to whom it watches.

- **Notes renewed, no picture changed:** two painted sets name `art/story-faces.ts` among their inputs (`cragmuff-crowned-story.txt`, the stickers' `inputs.json`).

No line, timing, backdrop or size changes.

## Lane

Into `claude/game-2-0`, never `main`. FULL (`art/story-faces.ts` counts as battle art; a fight asks for no gaze): checked locally on the joined head, `[skip ci]`.

## Design check

- **Colour, ink boxes (rules 2 to 4):** none change.
- **Looked at, every face enlarged:** the five pages at 852×393 and 1440×900 in Vietnamese, 667×375 in Spanish, and at 852×393 on Low and with Reduce motion.

## Checked

On `6635e882d`, joined with 2.0 at `6cdbcd510`:

- All unit and integration tests: 27,387 passed, 1 skipped. Lint, typecheck and build clean.
- `story-comics-every.spec.ts`, every finale comic (`c8`) at 667×375 in six languages and at 852×393 in Vietnamese: 35 passed.

Then joined with 2.0 at `7e576137f` (one file in common, `stickers/painted/inputs.json`, joined by git without a conflict). On that head:

- The client's typecheck, ESLint on the changed files, and the 509 unit files on the story, stickers, painted pictures and bosses: 9,266 passed, 1 skipped.
- The first two parts of the finale's comics again at 852×393: 2 passed.

Not run: the whole visual suite.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJqaQGcAxNvN8drZ2eC
