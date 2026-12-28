# Story chapter 6: Come Down (Lumiwick), behind the story switches

Refs #320.

Chapter 6 of the story, from `docs/story/chapter-6.md`. No player sees it yet:
the story's switches stay off and the chapter is not released.

**What is in it**
- Eight stages with Pyranda and Cindrake, and Lumiwick's own phase, "A Place to
  Land": three of you light and hold three braziers until it dares to land.
- Its comics in six languages, with two "Previously" pages, their scenery,
  villagers and sounds; its trail, whose braziers light once Lumiwick is won;
  its prizes (title, stickers, frame), and its friendship hearts: Pyranda (T8,
  T4) and Cindrake (T8, T2).
- Phones: the view holds all three rings during the phase
  (`docs/raid-viewport.md`).
- Chapter 7's 25 recordings with their credits, as their own commit
  (7095c1d5d), so both chapters' sounds come in once.

**Raids**: a raid's Wing Gust still asks for a dash; only the story's gale holds
you when you walk into it (`walkInto`, optional).

**Lane**: FULL (battle, the raid server, shared rules, more than 25 files).

**What players of 1.0 to 1.2 see**: nothing new. The story stays off and chapter
6 is not released. No migration.

## Design check
- Colors: tokens only. Gold PLAY, red back, the chapter in the fire element's
  color. No new button and no new ink box; captions are bare cream words with an
  ink edge.
- Looked at: every page at 667x375 (English), 844x390 (English, Vietnamese,
  Spanish), 852x393 with the island (Vietnamese) and 1440x900 (Spanish); the
  phase and the trail before and after; flames, chests, string, bowl and marks
  at 3x.
- README: no picture shows the story yet, so none was retaken.

## Checked on this machine
On this branch joined with main 99a5101f9 (8307ffd5c), but for the last line:
- Typecheck and build clean; unit and integration 12,613 passed, 1 skipped.
- Chapter 6's comics read whole: six languages at 667x375, Vietnamese at 852x393,
  Spanish at 1440x900, Vietnamese and Spanish at 844x390, each with its letters
  2% narrower and wider too (60 passed).
- The story's comic, map, trail, Notebook, results and Keeper's phase specs: 626
  tests, one timed out with four workers sharing the machine
  (`story-comic-lets-go`, a chapter 1 comic) and passes alone, 3 of 3, in about
  30 s of its 90.
- Before that join (6426b247d): the raids' specs (67 passed) and the Encores with
  the human-like bot, 72 games a stage: 60 to 67% won (target 55 to 70%). On
  7c17c864c, joined with an earlier main: `match-nothing-loads` and
  `battle-style-budget` (14 passed).

## Left out
- Lumiwick's drawing is today's: 2.0 gives it a new body, and its pages are
  painted again then.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01GGURqTsGzubMivv4HuAVLb
