## What changed

On the finale's last two pages the newcomer stood taller than you, and Fawnfare as tall. The newcomer, seen close, was also soft: a villager was painted at one fixed size and blown up 2.2 times there.

- **Sizes** (`chapters/finale-last-page.ts`): the newcomer 0.62 of your height, Fawnfare 0.7, as on the pages before. The suitcase, the ring of stars, the notes and the bump (now brow to brow) follow. You and the crowd keep their size.
- **The first of them:** the camera starts on the whole square and comes a little closer. The crowd stands in three knots, so that no shape of screen cuts a face where the camera rests. The fountain's top jet is lower, and the gem over it is clear of the caption.
- **Sharp up close:** a comic's villager is painted from four fifths of the pixels it fills at its biggest, never fewer than today. It is the film's own switch (`Sharpness.guests`), now a share and not a yes or no; the film keeps all of them. By sums it costs 1.8 MB in the heaviest comic, 0.2 MB in this one.

No line changes.

## Lane

Into `claude/game-2-0`, never `main`. Checked locally on the joined head, `[skip ci]`.

## Design check

- **Colour, ink boxes (rules 2 to 4):** none change.
- **Looked at, marks at 3x:** both pages at 667×375, 844×390, 852×393 and 1440×900, in Vietnamese and Spanish, on Low and with Reduce motion at 852×393.

## Checked

On 02da3a9b8 (joined with 2.0 at 4434eed915):

- story, comic and film unit tests: 266 files, 5,032 passed; lint and both type checks clean;
- `story-comic-rig-game.spec.ts`: 334 passed;
- `story-finale-evening.spec.ts`: 6 passed; `story-finale-budget.spec.ts`, alone on one worker: 4 passed;
- `story-comics-every.spec.ts`, the fifth of chapter 8 that holds these pages, six languages at 667×375 and Spanish or Vietnamese at 844×390, 852×393 and 1440×900: 10 passed.

- `story-comic-sizes.test.ts` holds the two sizes, `story-comic-rig-game.spec.ts` the paint (4.75 px a unit needed, 3.2 without the fix). Both fail without the change.

Not run: the whole visual suite.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJqaQGcAxNvN8drZ2eC
