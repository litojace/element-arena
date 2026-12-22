The iPhone app's build (`--mode ios`) leaves story mode's content out while `STORY_MODE_ON` is false (#1551). It missed one place: the lines a story room sends, in `packages/shared/src/story/`. Nine of chapter 1's English lines were still in the build. Every chapter would have added its own.

#1549 gives each chapter's lines a file of their own (`packages/shared/src/story/lines/c<n>.ts`), so the cut can now take them by path like the rest.

## What changes

- `apps/client/build-tools/story-cut.ts`: `shared/src/story/lines/c<n>.ts` is story content. In the iOS build it becomes an empty record under the same name (`C1_LINES`). The stand-ins are one function now.
- `tests/unit/story-cut.test.ts`: the lines are in a build without the cut and gone with it. It fails without this change.
- `docs/ios-app.md`: names the folder.

The website and the Android app don't change. No switch changes.

## Checked

- An iOS build made from this code on main with #1549: 0 of 536 story lines, 0 of 19 story pictures and sounds. One reward title stays, "Cragmuff's Bestie", in the reward rows of `packages/shared/src/story/chapters/c1.ts`.
- Typecheck, eslint, and the whole unit and integration suite.

## Lane

@@LANE@@

Refs #320

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJqUgE8YGagQfu5NpdC
