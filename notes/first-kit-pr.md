The rules and star goals chapters 2–7 need and main doesn't have (docs/story/08-missing-rules.md on `claude/story-design`: R1–R7, R10, R11 and G1–G11), and a Keeper's phase that can be lost. General capabilities: no chapter's rows are in here. Everything stays behind the story switches. Refs #320.

**Lane: FULL** (the game server's rooms and the shared rules).

## Rules

| | A row can now ask for | How |
| --- | --- | --- |
| R1 | a champion beside you in a Spire room | the ally is company: the floor's Echoes, clock and strength stay a solo player's, and it stands up again on its own |
| R2 | a mutator in a Spire room | `turbo`, `glass`, `orbs`, `speed`; one that does nothing there is refused, not ignored |
| R3 | Orb Rush with bots who play it | they split the loose gems, leave you the ones you are nearer to, and carry home at two |
| R4 | someone to keep alive (`escort`) | chapter 4's mortar or the finale's Fawnfare, rows of `STORY_ESCORTS`: its own health, some of the Echoes go for it, nothing pushes it, the stage is lost with it. Fawnfare follows, calms and mends beside a player who stands still. |
| R5 | Crown Chase on the Sky Terrace | the Conductor Ring's hill path |
| R6 | a foe who is the player's own champion | `champion: "you"` |
| R7 | Echo Captains in a match room | a Spire captain's size; takes ×0.85 |
| R10 | a stage with no Encore | `encore: null`; asking for one is refused |

## Star goals

`skill-hits`, `bank-gems`, `orbs-taken`, `no-dash`, `kos-within`, `round-elements`, `answer-borrowed`, `keeper-feat`, `first-try`, `escort-above`; `hazard-hits` and `hazard-on-enemy` now count the court's own hazards too. Each has its words in six languages, and `pillars` says each Keeper's own signature. The catalog's check now refuses a goal its stage's room could never count (`goal-fit.ts`): a star nobody can win.

A chapter's no-ultimate line is its own (`story.rule.noUltimate.c1` keeps chapter 1's words); a chapter without one shows the plain rule.

## A Keeper's phase that can be lost

`phaseInGoes` (`keepers/phase-goes.ts`) is what chapters 2–7's phases share: a lost go gives an ally's line and the next starts a second later from the phase's beginning, clean; it eases after three; the player's health stops at 1; the boss bar fills with the count ("4/9"). Works in all seven raid rooms (tested in each). Chapter 1's phase doesn't use it and hasn't changed. `docs/story-server.md` has the example a chapter starts from.

## A stage's own opening (R11)

A player who skipped a stage's comic, or comes back another day, hears a few of its lines in the room before the clock starts (`story/openings/`): the comic's own keys, a tap each, once a session, never after reading the comic to its end. Chapter 1's T1 has the first row (Wombolder's line and your "Bring it."). Every briefing's ready button now goes through one function, `sayReady`; outside a story room it sends what it sent.

## Asked for by the chapters while this was written

- A phase may say who the bots on its court go for and what a hit is worth (`targetWeight`, `hitWorth`; chapter 4). Asked only while it holds.
- The escort's snapshot says what it is doing (`stand`, `follow`, `calm`), since when, and when it was last hit. An escort can have a scene before the first wave (`ESCORT_OPENINGS`; the finale fills it).

## Fixed: a stage that is first to 2 said "BO5"

Four of chapter 1's stages are first to 2, but the bar and the briefing counted from the usual 3: the room never told the screens its length. It now does, in the snapshot's `introRounds`, as a new player's short match does. The room's own `introRounds` stays empty, because the First Win XP is paid by it (tested).

## Nothing else moves

- **Rooms outside story mode:** the same seeded fights on main and here, one of each, their state hashed at the end or after 100–150 s: duels (Easy, Hard, Expert, human-like), teams and free-for-alls (Easy, Hard), each with no rule, Orb Rush, Crown Hill and Orb rain; the three arcade events; all seven raids for 1 and 3; the Spire for 1 and 4. All identical. (Teams and free-for-alls were not replayed with Expert or human-like bots.)
- **Chapter 1:** 26 fights over its eight stages, normal and Encore. Every fight ends at the same tick with the same stars, and every compared snapshot is the same but for one field: the four first-to-2 stages (T1, T2, T4, T5) now carry `introRounds: 2`, the fix above.

What changed outside `story/`: a `Fighter` can be a `body`, someone on the court who is no raider and can't be pushed, slowed or carried (only a stage's escort is one); bots' target weights are told who asks; `simulation.ts` has one empty hook (`orbTaken`), `raid.ts` counts answers beside the hits it already counted, `raid-tidewyrm.ts` and `spire.ts` say who popped a bubble, cancelled a mark or hit a landed captain.

## Measured

Two captains (chapter 7's draft T6: you and Coilemur, a half-damage ally, against two captains at Normal, first to two rounds, 36–54 games each), stage won by the bot in the player's seat:

| A captain takes | Normal | Human-like | Hard |
| --- | --- | --- | --- |
| ×1 | 65% | 97% | 94% |
| **×0.85 (used)** | 31% | 78% | 81% |
| ×0.75 | 20% | 78% | 74% |

With the captains at Hard, as the draft row has them, ×0.85 leaves a Hard bot 13% and even ×1 leaves 28%: the row wants Normal. That is chapter 7's to decide. Expert was not measured: this is a stage's difficulty, not a champion's balance.

The mortar's draft row (chapter 4's T7), stage won by the bot in the player's seat, at the mortar's whole health:

| Health | Human-like | Hard |
| --- | --- | --- |
| 300 (the design's) | 7 of 24 | 8 of 24 |
| 450 | 20 of 36 | 19 of 36 |
| **600 (used)** | 24 of 36 | 23 of 36 |

At 750 the human-like bot won 19 of 24. A bot never thinks of the mortar, as a person would. Fawnfare's draft row (the finale's T3, two allies) was won 24 of 24 by Normal, human-like and Hard at its 300 health.

## Checks

- Unit + integration: 8,154 passed, 1 skipped, 0 failed (681 files). Typecheck, lint.
- Visual: the opening strip (9), the count bar (4), the goals on the results sheet and map; reveal, raid briefing, battle loading and cover, solo warning and Spire checkpoint (37).
- @@AFTER MAIN IS MERGED IN: re-run and update@@

## Design check

- **Opening strip** (new): ink words on a paper panel over any court, the speaker's name and shadow in its element's token. Next is gold; the reply is the comic's own ink button with the gold ▸. No red: nothing leaves.
- **Count bar:** the boss bar fills in `--tx-ok`, the answer arrow's green, in place of its health.
- **Results sheet:** Play again's gold gets the kit's room; two wrapped goals no longer read as one.
- No ink box dropped; no new hex.
- Looked at 667×375, 844×390, 852×393 with the island and desktop: the strip in Spanish and Vietnamese, the bar in Vietnamese. Zoomed 3–4×: the strip's portrait, name tag, ▸ and both ends; the bar's label and right end.

## Not in here

The finale's rooms (R8, R9: its session builds them), and drawing the mortar and Fawnfare on the court (their chapters').

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01DkYiJqUgE8YGagQfu5NpdC
