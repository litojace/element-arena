# The light of skills, side by side

What a move looks like with its light (`apps/client/src/skill-light/`), beside
the same fight without it. The light is on for every player (2.0; the owner
tried it on an iPhone 17 Pro Max on Dec 31 and found it smooth). `?light=0` in
the address leaves it out, `LIGHT=0` does for a film.

1. Film the same fight without and with it. `SEED` makes the sparks alike:

   ```bash
   for light in 0 1; do
     LIGHT=$light SEED=7 OUT=/tmp/light/$([ $light = 1 ] && echo on || echo off) CHAMPIONS=voltkit \
       SEQUENCE=basic,0,1,2,ult COURT=lantern-yard START=600,450 DUMMY=820,440 \
       npx playwright test --config scripts/ult-video/playwright.config.ts --trace off
   done
   ```

2. Lay them side by side with `compare.py`, as a picture of one frame at a
   phone's own size and enlarged, or as a clip.

`tests/visual/effect-budget.spec.ts` judges moves with their light; with
`EFFECT_BUDGET_LIGHT=0 EFFECT_BUDGET_MEASURE=1` it prints them without, and
`frame-cost.spec.ts` here times the frames.

## A crowded fight

`crowd.spec.ts` stages six fighters, two of them Cindrake, all holding their
basic attack, without and with the light: stills of the same moments, and how
much light lay on the floor. A basic gives the least light of its champion's
moves (`skill-light/basic-light.ts`), since it comes with every attack. As the
tables had them, six fighters' basics lit 15.5% of the screen on average (28% at
most); held down, about 4.2% (6.5% at most), with four fifths less light in all.
High and Low alike.

## What it costs a frame

`frame-cost.spec.ts`, four kits casting at once, four rounds, each setting in
every place equally often. "Error" is the fight without light measured twice:
what lies within it means nothing. "Without the budget" is every pool of light
at full strength (`skill-light/floor-budget.ts` is the budget).

| Level, squad                               | With the budget | Without the budget | Error | Area drawn: no light, with, without (screens) |
| ------------------------------------------ | --------------- | ------------------ | ----- | --------------------------------------------- |
| High: Astrabun, Mossloth, Mystowl, Lumoth  | +4.5%           | +20.0%             | ±0.3% | 0.06, 0.29, 0.87                              |
| High: Pyranda, Cindrake, Terradon, Sunbara | -0.5%           | +14.8%             | ±0.2% | 0.27, 0.55, 1.34                              |
| Low: Astrabun, Mossloth, Mystowl, Lumoth   | +5.7%           | +6.4%              | ±1.1% | 0.04, 0.25, 0.29                              |
| Low: Pyranda, Cindrake, Terradon, Sunbara  | +0.6%           | +1.0%              | ±0.8% | 0.17, 0.43, 0.50                              |

Measured in the cloud container, not on a phone. Older frame times (+28%, +8%,
+15%) came from a method that made even a control drawing nothing 4 to 10%
slower: they are wrong, don't quote them.

## Bosses

A boss's strike lights the floor too (`skill-light/boss-lights.ts`, drawn by
`boss-skills/strike-light.ts`): four attacks of three bosses, below. Only once it has struck, never while it winds up, and it
makes way for any other warning that reaches into it. A light earns its cost
only if it is seen at real speed on that boss's floor: on a floor that stays
whole it is one wide pool, in the same floor budget; where the strike breaks a
pale floor, as the Slam does, a pool is lost, so the light comes up through the
cracks and on the slabs that face them (`seamLight`). It counts in
`boss-effect-budget.spec.ts`, whose limits it does not raise.

Every boss was tried on its own floor (the new coliseum and Sun Atrium, today's
floors for the rest):

| Boss        | Light                      | Why not the others                                                                              |
| ----------- | -------------------------- | ----------------------------------------------------------------------------------------------- |
| Cragmuff    | Ground Slam, in its cracks |                                                                                                 |
| Storm Twins | Thunderclap, Chain         |                                                                                                 |
| Lumiwick    | Dive Bomb                  | Heat Mark is at its glow limit                                                                  |
| Crabalot    | none                       | not seen on its pale water; geysers come so close together that each must make way for the next |
| Snoozaku    | none                       | falling stars light their whole circle already; more isn't seen on the pale floor               |
| Inkpurr     | none                       | light on the floor is a lantern's, a safe place; on a splash of ink it only washes the ink out  |
| Prismell    | none                       | Halo Crush's pool looks like the skylight the relay starts from                                 |

Cragmuff's and Prismell's arenas are the new ones. When another boss's arena is
painted anew, look at that boss again, those with no light too.

Cost of a frame in the 0.8 s after the hit, against the same fight without the
light, with four raiders standing still and with all four firing everything
they have (their own skills' light going too). One run each in the cloud
container, not on a phone; the same fight measured twice differs by up to 3%:

| Attack          | Low   | High  | Low, all firing | High, all firing |
| --------------- | ----- | ----- | --------------- | ---------------- |
| Ground Slam     | +2.2% | +2.9% | +1.4%           | +1.6%            |
| Thunderclap     | +2.7% | +3.8% | +0.3%           | +0.4%            |
| Dive Bomb       | +4.0% | +2.3% | +3.1%           | +3.1%            |
| Chain Lightning | +1.3% | +1.3% | +1.4%           | +0.9%            |

Ground Slam's two with the raiders still were taken when its light lasted 0.9 s;
it lasts 0.5 s now.
