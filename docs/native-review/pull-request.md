# The words pull request: handover

One pull request with the game's and the website's words, for version 1.1. It
goes on a fresh branch from main, `claude/native-words`. Written 23 December;
main was 9c8fa80f. Ask the story languages session about any line.

- **What changes in all six languages:** [six-languages.md](six-languages.md),
  each with its reason, its files and the six lines.
- **What changes in one language:** the branches below.

## Sources

| Language | Take                                                                                   | State                                                                                                                                                                       |
| -------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| es       | `claude/native-read-es` cb829a6a                                                       | settled between both readers                                                                                                                                                |
| zh-Hans  | `claude/native-read-zh` d64b6820                                                       | settled between both readers                                                                                                                                                |
| ko       | `docs/native-review/ko-agreed.md` on `claude/native-review-ko` c6e4244d, parts 2 and 3 | settled; a list, not code: 378 game lines, 27 website lines                                                                                                                 |
| vi       | `claude/native-read-vi` 0fd81a92                                                       | settled between both readers; "sát thương" everywhere, no "dame" left. Two small fixes in code come with it, each with a test: `screens/match-history.css`, `share-card.ts` |
| ja       | `docs/native-review/ja-agreed.json` on `claude/native-review-ja` 2fb02e1e              | settled between both readers; a list, not code: 401 game lines, 22 website lines, each as key, today, new                                                                   |

All five are settled. The Korean and Japanese lists were made beside
six-languages.md, not on top of it. In Japanese, these keys take
six-languages.md's line and not the list's, or are only there:
`raid.how.prismatail.3.action`, `raid.reward.feather-fall.goal`,
`raid.reward.rainbow-fan.goal`, `raid.chapter.emberwing.3.objective`,
`raid.how.tidewyrm.avoid.solo` and `.team` (first sentence),
`quips.auralynx.reflect`. Read each commit at its source before taking it.

## Order of commits

1. The code changes and the English, with their tests.
2. One commit per language: its game lines, its line of each table in
   six-languages.md, its website table, then the website's pages for it.
3. The docs: the glossary in `docs/localization.md`, the README if a changed
   word is in it.

Where a language's branch and six-languages.md both change a key, take
six-languages.md. The two should agree; tell the story languages session if not.

## Code changes

| What                                            | Where                                                                                                                                                                                                  | Test                                                                                                                    |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| A raid's tricks name a skill as its button does | `perkSkillName` in `apps/client/src/raid-words.ts` reads `skills.name.*`; the copied `raid.skill.*` lines go                                                                                           | `tests/unit/i18n-raid.test.ts` now asks for every `raid.skill.*` line (lines 113–114): it changes to the five that stay |
| One thing has one name                          | new unit test: the same English name of a skill or a boss attack has one translation in every area                                                                                                     | it must fail on today's lines first                                                                                     |
| Lumiwick's brazier: 2 s                         | `raid.art.standInside` takes `{s}`, filled from `EMBERWING.lightSeconds` in `raid-guide-art.ts`                                                                                                        | the drawing's number equals the constant                                                                                |
| Polished in meters                              | `raid.buff.polished.unit` and the value in `raid-rite-art.ts`, in the same commit                                                                                                                      | both speak of meters                                                                                                    |
| Rarity in the player's language                 | `tier-chip.ts`, already done on the Spanish branch                                                                                                                                                     | `tests/unit/tier-chip.test.ts`, on that branch                                                                          |
| Solo test's target                              | the client shows its own line for the fighter whose id starts with `target-`; the server stays                                                                                                         | the name in a language that isn't English                                                                               |
| The website and words with two meanings         | `gameLines` in `apps/site/tools/site-i18n.ts` keeps the first line with the same English; it should fail when two of the game's lines with one English line differ and the site's table doesn't choose | a made-up pair fails; the real pages build                                                                              |

Notes:

- **"Close" and "Support" on the website:** a champion's words are read by the
  game's keys. The table's "Support" is only the footer's help link. #1625
  reads the range by its key too, and drops Mid and Long.
- **Undertow** is Tidelotl's attack. Tidefin's skill in the tip
  (`raid.attack.scorched-earth.tip`) is River Dash.
- **The frames** (Void Knights, Cyber Mechas, Element Master) say no number in
  any language, so they can't go stale. The English is also in
  `packages/shared/src/journey.ts`, which `i18n-shop.test.ts` compares.
- English that also lives in `packages/shared` (raid.ts, spire.ts, journey.ts,
  index.ts) changes there in the same commit.

## Leave out

- **`storymap.*`, `server.story.*`** and every other story line, though six-languages.md and the
  Chinese branch hold some: they reach main with the story's own pull requests
  (#1596 and the chapters), which take them from
  `docs/story/read-through/shared-words.txt`. Story mode is off.
- **Account 2's keys** on `claude/clear-errors-and-titles`: `raid.hall.problem`
  (the Spanish branch changes it: skip that one), `shop.title.wingbreaker`,
  `shop.title.lone-phoenix`, `welcome.fit.shopFailed`, `welcome.pets.failed`,
  `welcome.requestFailed`, `welcome.raids.unavailable`,
  `welcome.journey.unavailable`, `welcome.missions.unavailable`,
  `progress.pets.unavailable.text`, `results.pending.unavailable`.
- **#1592's Settings lines:** `settings.graphics.lowered.battle`,
  `settings.graphics.lowered.plaza`, `settings.graphics.note.auto`,
  `settings.graphics.note.low`, `settings.motion.note` (the Vietnamese branch
  changes the last one: skip it, and offer the line to #1592).

## Other pull requests on the same files

| Pull request               | Shared files                                                                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| #1625 website              | `apps/site/` (tables, generated pages, tools) and `roster-view.ts`, which the Spanish branch changes too. Whoever is second builds the pages again |
| #1623 winning with friends | `fighters`, `party` and `shop` lines; `packages/shared`                                                                                            |
| #1626 Shop scenes          | `shop` lines; `packages/shared`                                                                                                                    |
| #1592 cosmetics            | `settings` lines                                                                                                                                   |
| #1578 stickers             | `server` lines; `docs/localization.md`                                                                                                             |
| #1587, #1596 story kit     | `server` lines; `screens.css`; `packages/shared`; `docs/localization.md`                                                                           |

New lines in #1623 and #1626 were not read by the native readers. Their names
for things should follow the new glossary.

## Look at these on a screen

At 667×375 in all five languages, box by box:

- the Collections tab, the placement chips, the Lobby's rooms, raid callouts in
  a fight
- the raid's reward cards and their window: the two feats get longer, and the
  progress ("0 / 3") already breaks over several lines beside a long goal
- the raid's how-to cards (Tidelotl's "Jump low waves…")
- the Spire's `spire.zone.*.bossLead` and long boss texts, and the Ascendant
  raid details: the longest texts, not seen by the Chinese or Korean reader
- es: the Lobby's "Luchadores" tab (0.7 px too wide today; six-languages.md
  says which rule)
- zh-Hans: Getting started's heading, cut by a pixel on main too
- ko: the lines in the table at the end of `ko-agreed.md`, at least a fifth
  wider than today's
- the website's champion panel, in every language

Run the language specs, `i18n-*.test.ts`, `site-i18n.test.ts`, and
`match-nothing-loads.spec.ts` if a fight draws a new word.

## Lobby lines the comics quote

The story's word files quote 23 `quips.*` lines word for word. If one changes in
the pull request, tell the story languages session, which changes the files.
