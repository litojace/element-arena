Chapter 1's motion comic, from after the first tussle to the cliffhanger. Before this, only its opening was in the game. It comes after the story kit (#1596). Refs #320.

Story mode stays off (`STORY_MODE_ON` is untouched), so players see none of it yet.

## What it adds

- **Fifteen comics more,** sixteen with the opening: 78 pages, in six languages. Each is a file in `story/comic/chapters/`, one line in `comics.ts`, and holds its own place on the trail.
- **Figures that act:** they walk, turn, sit, sleep, carry a thing, fade, and stand on one line with the shadow their place throws. An Echo is violet and see-through, whoever it copies; nobody else is.
- **`sit`** for every champion, whole from the front, the side and the back (`animation/champion-sits.ts`). A costume's long cloth folds away under it (`skins/drape.ts`, `animation/seat-cloth.ts`).
- **Guests:** Cragmuff in its story look, Mayor Plod, Coach Cocoa, Sir Prickle and Acorn.
- **Painted places,** made by a script and shipped as pictures (docs/story-scenery.md).
- **Recorded sounds,** each in the credits file, at the levels the owner approved.
- **Bubbles that place themselves:** clear of faces, in reading order, their tails at the one who speaks.
- **The last page** says chapter 2 is "Coming soon", or "Next" once the player can open it.

## What it touches outside the comics

- **The champions' rig** (`animation/`): the new pose, parts painted many to a sheet, a rig shown late that no longer opens on a blink.
- **Skins** (`skins/`): the drape in the costume files, and effects that a still picture leaves out.
- **Chapter 1's Keeper fight** (`apps/server/src/story/keepers/cragmuff.ts`, `lines/c1.ts`): the agreed words, and an ally who is down says nothing.
- **The world map and trail:** the comics' stops, and a repainted trail for them.

No migration, no new dependency.

## Design check

- **Buttons and colours:** gold is the way on (Next), replies and Back are the dark ink buttons the comic already had. A trail stop's picked ring is gold. No new hex in the UI.
- **Ink boxes:** none added. Captions, sound words and names are bare words.
- **Whole marks:** every clip was gone through as strips of frames 0.2 s apart (`28-strips/`), and what they showed was mended: stones that stopped in the air, words that brushed a face, a page that left with a jump, two bubbles that came before the camera did.
- **Looked at:** all 78 pages in Vietnamese and English at 667×375, and the last page in six languages. All of them in Vietnamese at 1440×900 too, and the clips at 844×390. @@ISLAND@@
- **Reduce motion:** words, faces and shadows stay; the camera and the cast keep still. Every page was looked at with it on, beside the same page without it (`29-reduce-motion/`): nothing a line speaks of is missing.
- **Low graphics:** the cast are stills there; a figure a line speaks of stays until it leaves (`leaves.inStills`), and `story-comic-calm.test.ts` holds every comic to both.
- **Pictures:** `26-whole-chapter/`, `25-last-page/` and the clips in `27-clips/`, on `claude/story-ch1-pictures` (never merged).

## README

No change: story mode is off, so nothing here shows in its pictures or words.

## Tests

- @@TESTS@@
- **Not checked:** a real iPhone. The whole chapter and its Keeper's stage are played on one before the story is turned on.

## Lane

FULL: the visual harness, the champions' rig, the server's story fight, the shared story lines, and far more than 25 files.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJssAsxk7Q9wFahp9KZ
