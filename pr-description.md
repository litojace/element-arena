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
- **Looked at:** all 78 pages in Vietnamese and English at 667×375, and the last page in six languages. All of them in Vietnamese at 1440×900 too, and the clips at 844×390. With main merged in: all of them in Vietnamese at 852×393 with the Dynamic Island (`31-island/`), and at 667×375 against the approved pictures, where only breathing, clouds and glints differ. The Notebook with its sixteen comics at 667×375 and 852×393.
- **Reduce motion:** words, faces and shadows stay; the camera and the cast keep still. Every page was looked at with it on, beside the same page without it (`29-reduce-motion/`): nothing a line speaks of is missing. The nine pictures changed since were looked at again, with it on and at Low.
- **Low graphics:** the cast are stills there; a figure a line speaks of stays until it leaves (`leaves.inStills`), and `story-comic-calm.test.ts` holds every comic to both.
- **Pictures:** `26-whole-chapter/`, `25-last-page/` and the clips in `27-clips/`, on `claude/story-ch1-pictures` (never merged).

## README

No change: story mode is off, so nothing here shows in its pictures or words.

## Tests

- At `8c7028ff2`, one test's fix before the head, with main `5e3ba5b07` (#1596) in: typecheck clean and all unit tests green (9,580 passed, 1 skipped).
- At `e8bb2db21`, before that fix: all 862 integration tests, the build, and 713 visual tests (every `story-*` spec, the sit, the rigs, the costumes, still cosmetics). 698 passed; the other 15 were the Notebook's, whose test filled chapter 1 up as if it had one comic. It has the finale session's fix now (f9941c731) and all 15 pass at `0fe33f3a8`.
- At `e363b87d3` (the head), after chapter 4's session mended the comic's painter (on a 120 Hz screen a comic could open with nobody in it; an empty cast is painted once more, and the log names the page): typecheck, the comic unit tests, and every comic, opening, end card and Encore spec, 161 passed.
- At `69372118c`, with main `c75d392b1` (the comic stickers, #1578) merged in and the stickers painted again on the comics' kit: typecheck, 9,660 unit and 863 integration tests, and the build pass. The visual specs this merge touches (stickers, secret packs, the Keeper, the Notebook, the map, results, trail, the comics, the marks check): 565 passed; `match-nothing-loads` and `battle-style-budget`, on one worker: 14 passed. The stickers' session looked at all 20 pictures and found them right.
- At `0f1b93868` (the head of the full run), main `b6a42b5c9` in (#1621, #1623, #1659, #1660, #1663, #1668), no conflicts. On main `a51ab71a2`, before the tests-only #1663: typecheck, 10,709 unit and integration tests, the build and 132 story visual tests pass. After it: typecheck, and the first 47 of 73 comic, marks and Encore tests, none failing (stopped by my own time limit; CI runs them all).
- **First full run, on `0f1b93868` (51607094504): 26 shards green, 7 red, each explained and mended** (the table is in a comment below). Five were this branch's:
  - **1:** on CI's browser, whose letters are a little narrower, a bubble's tail lay over Pangrove's sprout. The bubble moved and the camera sits 2 to 4% lower on that page. Every page is now read again on the phones with its letters 2% narrower and wider (`comic-bubble-widths.ts`), which fails without the mend.
  - **13:** `keeper-art.spec.ts` compared two Chromium versions' smoothing to 4 levels. It allows the few edge dots now, and still fails on a line 0.2 px thinner or a colour 6 levels off.
  - **2, 12, 19:** the desktop reading tests ran out of time; nothing hung. They read 20 pages each instead of 40.
  - **15, 25** were main's, mended there (#1674, #1672) and merged in.
- **`tests/visual/durations.json`** has a time for 4,041 of 4,075 tests, from that run's logs; it had 977, so the shards were planned at 37 minutes and took 44 to 66. 41 of the times are estimates, for the re-cut reading tests.
- **Main's Keeper mend is joined** (#1676). In `cragmuffCues` two rules hold: Terradon's line waits for the first meteor that marks Terradon (#1676), and an ally who is down says nothing (this branch). The story's server and cue tests pass on the merge (102).
- **Local round:** all 724 story, keeper-art, share-card, Plaza controls and Lobby stage visual tests at `ef7695b73`; then, with main `c135b47b7` (#1664, #1677) in, typecheck, lint, the build and 10,730 unit and integration tests (1 skipped).
- **At the head, `e00f3b105`,** with main `b1c43616a` (the chapter stamp, #1554) in: typecheck, lint on the story files that merge brought, the build, 10,743 unit and integration tests (1 skipped), and the stamp, map, trail and "so far" visual specs (101 passed).
- **A name beside a caption:** measured on 76 of the 78 pages (the other two follow a second reply), in vi, es and en at 667×375 and vi at 852×393 with the Dynamic Island: none stands against one.
- **Apps 1.0 and 1.1 (584), both in players' hands, keep working:** no migration, no route or message changes. On the server only Cragmuff's story fight changes (which ally says its line, and the lines' words), and a story stage can't be opened while `STORY_ENABLED` is off. Read in the code; the old apps were not run against this server.
- On one worker: `effect-budget`, `match-nothing-loads`, `battle-style-budget` and `cosmetic-displays`, 20 passed.
- The Spanish word test learns the noun "terquedad".
- **Not checked:** a real iPhone. The whole chapter and its Keeper's stage are played on one before the story is turned on.

## When it merges

Its full run 51646523415 on `e00f3b105` is green: `verify` and all 30 visual shards. Please merge it with a merge commit, not a squash: some commits say `[skip ci]`, and chapters 2 to 4 are built on this branch.

## Lane

FULL: the visual harness, the champions' rig, the server's story fight, the shared story lines, and far more than 25 files.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJssAsxk7Q9wFahp9KZ
