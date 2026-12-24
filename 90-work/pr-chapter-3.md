# Story chapter 3: Inkwell Gardens (draft, fill the ⟨⟩ after merging main)

Story mode's third chapter, off for every player: `STORY_MODE_ON` and `STORY_ENABLED` are untouched and `STORY_RELEASES` stays empty.

## What it adds
- **Eight stages and the Keeper, Inkpurr** (raid id `gloomshade`), with rules, star goals, allies' hints and lines in six languages.
- **The phase "Lights On"**, which can be lost and restarted, and its last moment (Inkpurr with one shadow) before the results.
- **Its comics**, each at its place on the trail, with painted scenery, recorded sounds (credits: ⟨file⟩) and all words in six languages.

## Shared parts it extends
- `KeeperView.plateBelow` and `KeeperView.ending`; `endingPause` in `battle/knockout-pause.ts` (duels, 2v2 and free-for-all keep their timing)
- `TWIN_LINES`: a champion's own opening lines on a stage against its double
- Comic player: `silhouette`, `lamp` (cast-shadow.ts), one room per figure on a still sheet
- The visual test "a stage's card says its rule" runs over every chapter's ruled stages

## The raid outside story mode
126 seeded raids (all seven bosses, normal and Ascendant, 1, 2 and 4 players, three seeds each) give the same state hash on this branch (0c293066f) as on main (d2df85ffa); ⟨again after the 1.1 train⟩.

## Balance

Bot runs, 72 fights a cell, 22 Dec: how often a bot wins, then the third
star. Raw output: branch `claude/story-chapter-3-balance`. Run one again with
`scripts/balance/story-stages.ts`.

| Stage          | Easy wins | Normal wins | Human-like wins | Third star                    | Normal gets it |
| -------------- | --------- | ----------- | --------------- | ----------------------------- | -------------- |
| T1             | 50%       | 89%         | 100%            | hit by Ghostfire once at most | 24%            |
| T2             | 53%       | 90%         | 100%            | win a round above 80% health  | 18%            |
| T4             | 82%       | 92%         | 100%            | under 35 s                    | 10%            |
| T5             | 69%       | 92%         | 100%            | win a round above 70% health  | 15%            |
| T7             | 40–49%    | 43–64%      | 100%            | under 50 s                    | 10–24%         |
| S1             | 58%       | 69%         | 100%            | unchanged                     | 10%            |
| S2             | 78%       | 86%         | 100%            | unchanged                     | 11%            |
| T8, the Keeper | 100%      | 99%         | 100%            | unchanged                     | 15%            |

T8 is measured without a raid trait, as a first clear plays it (22 Dec).
T7 moves the most from run to run. If real players get stuck, ease it first.

The Encores aim at 55–70% for the human-like bot: T1 66, T2 64, T4 57, T5 54,
T7 69, S1 64, S2 63, T8 66 (142 of 216, 23 Dec, on main's new raid health). The Hard bot wins 81% of T1's and 56% of T7's
(144 fights each). Nobody at full health falls to one hit in them;
the hardest is T8's lunge, 115 of 132 health.

## Design check
- No new button and no new colour: the player, the cards and the trail keep their own. Words are ink or cream.
- Ink boxes dropped: ⟨none new / list⟩
- Looked at: all ten comics in six languages at 667x375, 844x390, 852x393 and 1440x900 (box check: 2,160 pages with the final bubbles, no faults), films of each in Vietnamese and English, stage cards and results sheets in six languages. Zoomed 3–4x: ⟨crops⟩.
- Pictures and films: branch `claude/story-chapter-3-shots`.

## Tests
⟨verify, visual specs, effect-budget, match-nothing-loads, on the merged tree⟩. Not measured: a real phone.

**Lane: ⟨script's answer; FULL expected⟩**

Refs #320

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJrenxeHbSpuZMekJ7U

<!-- TODO at the merge with main (not PR text):
- Low graphics: `leaves: {…, inStills: true}` (bb99f677e, claude/story-ch1-panels) on chapter-3-yard "boo" Shadopus, chapter-3-wick unlit Wick, chapter-3-workshop shadow off the wall; look at the 3 pages on Low. Not goesHome.
- gardens-boat-wake (ch3.opening/gardens) and gardens-yawn (ch3.yawn/nobody-finished) go on story-comic-calm.test.ts's list; delete story-c3-calm.test.ts.
-->
