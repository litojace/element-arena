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

A drawing can use a picture the fight draws from (Thunderstorm's cloud,
`skill-things/storm-fog.ts`): `<image href="src/….webp"/>`, a path from
`apps/client`. The painter puts the file in, and the tile is painted again when
that picture changes.

## In the game

- `abilityIcon(name)` gives a skill's tile everywhere: the fight's buttons,
  the roster, the pick room, Settings, the guides and the rite cards.
- `bossAttackTile(id)` gives a boss attack's on its Raids pages (the Attacks
  tab and the strip on Overview).
- The drawings never reach the game: it loads the pictures only (the same
  test checks it).
- A fight loads none: the loading screen waits for your champion's five
  (`matchWarm`, `battle/battle-renderer.ts`).
- The service worker keeps them in a cache of their own (`arena-tiles-v1`).

## Picking a rite

PvP (`battle/pvp-rites.ts`), raids (`raid-rite-cards.ts`) and the Spire
(`spire-ui.ts`) show the same card, `ui/choice-card.ts`, styled in `themes/poster/choice-card.css`. A PvP
rite shows the tile of the skill it changes, a badge for the kind of change,
and the number before and after (`rite-change.ts`, read from the rite's data).
