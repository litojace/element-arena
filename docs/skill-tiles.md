# Skill, rite, blessing and boss attack tiles

Every skill (18 champions × 5), every raid rite, every blessing of the Spire
and every raid boss's attack has one square tile. It is drawn in code, painted once by a script, and shipped as a picture.

| What                     | Where                                                            |
| ------------------------ | ---------------------------------------------------------------- |
| The drawings             | `apps/client/src/skill-things/<champion>.ts`                     |
| The raid rites' drawings | `apps/client/src/skill-things/raid-rites.ts`                     |
| The Spire's blessings'   | `apps/client/src/skill-things/blessings.ts`, `blessing-rares.ts` |
| The bosses' attacks'     | `apps/client/src/skill-things/boss-<id>.ts`, `boss-attacks.ts`   |
| The painted pictures     | `apps/client/src/skill-things/painted/`                          |
| The painter              | `scripts/skill-tiles/paint.mts`                                  |
| What the game loads      | `apps/client/src/skill-tiles.ts`                                 |
| How to draw one          | [rites-2-0/drawing-tiles.md](rites-2-0/drawing-tiles.md)         |

## After changing a drawing

```bash
npx tsx scripts/skill-tiles/paint.mts
```

(`PW_CHROMIUM=<path>` picks another Chromium.) It paints only the tiles whose
drawing changed. Commit `painted/` in the same PR. The drawings call the
fight's own effect code, so a change to an effect can change its tile too:
`tests/unit/skill-tiles.test.ts` fails until the tiles are painted again.

## In the game

- `abilityIcon(name)` gives a skill's tile everywhere: the fight's buttons,
  the roster, the pick room, Settings, the guides and the rite cards.
- `bossAttackTile(id)` gives a boss attack's on its Raids pages (the Attacks
  tab and the strip on Overview).
- The drawings never reach the game: it loads the pictures only (the same
  test checks it).
- A fight loads none: the loading screen waits for your champion's five
  (`matchWarm`, `battle/battle-renderer.ts`).
- The rest are downloaded as the game stands idle, from a second after the
  loading screen: "Downloaded early, decoded when shown", below.
- The service worker keeps them in a cache of their own (`arena-tiles-v1`).

## Downloaded early, decoded when shown

Nobody should see a tile flash in, so all of them are downloaded once the
first screen stands: twelve at a time, the champions' moves first
(`fetchSkillTiles`, `art/pictures-at-hand.ts`), in the line of all that is
downloaded ahead (`art/ahead-line.ts`), behind the pictures of the open screen. They are
kept as files, and the browser decodes one when it is first drawn, in the same
frame as its panel (tried with 5, 12 and 60 at once). None is downloaded
during a match, its breaks included (`app/between-matches.ts`): a player can
open the game again in the middle of one, or start a climb before all are in.
At its end they wait for the results to come in: the words, stars and bars,
the winner's celebration, and the saving with what it brings
(`results/screen/entrance.ts`, one signal for every kind of match;
`tests/visual/results-loading.spec.ts`).
A match asks for its own ahead of the rest, decoded, behind its loading screen.
`tests/visual/tiles-early-fight.spec.ts` starts one before they are in.

They used to come all at once, each decoded. Chromium at a phone's size with
the processor slowed 4x, two runs each (1 Jan 2027):

| How the 173 come            | Longest frame | Memory kept |
| --------------------------- | ------------- | ----------- |
| all at once, decoded        | 250 ms        | 74-78 MB    |
| all at once, as files       | 200 ms        | 7-10 MB     |
| 3 or 6 at a time, decoded   | 17 ms         | 70-73 MB    |
| 12 at a time, as files (is) | 17 ms         | 1-7 MB      |

## Picking a rite

PvP (`battle/pvp-rites.ts`), raids (`raid-rite-cards.ts`) and the Spire
(`spire-ui.ts`) show the same card, `ui/choice-card.ts`, styled in `themes/poster/choice-card.css`. A PvP
rite shows the tile of the skill it changes, a badge for the kind of change,
and the number before and after (`rite-change.ts`, read from the rite's data).
