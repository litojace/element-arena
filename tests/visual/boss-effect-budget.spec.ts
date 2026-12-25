import { expect, test } from "@playwright/test";
import type { RaidAttack } from "../../packages/shared/src/raid";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import {
  RaidPlayer,
  FPS,
  type FrameCost,
  type Level,
  type Recording,
} from "../../scripts/boss-skills/raid-player";
import { bossFight } from "./boss-attack-fights";
import { FLAT, limitOf } from "./boss-effect-limits";

/**
 * Effect budget of the raid bosses' attacks as drawn anew (boss-skills/): what
 * effect-budget.spec.ts is for the champions. Each boss casts all it has, the
 * Ascendant's moves too, in its last chapter, at four raiders who stand still:
 * their own skills are the champions' budget, and none of theirs is in here.
 *
 * Counted as work, not time, on a clock that stands still between frames and
 * with the same rolls for a frame each time (raid-player.ts), so runs read the
 * same to about 0.003: how much of the screen its glow, smoke and
 * painted pictures cover, and its flat color (scripts/boss-skills/
 * flat-cover.ts). The limits: boss-effect-limits.ts.
 *
 * BOSS_BUDGET_MEASURE=new prints every attack's numbers and judges none; =today
 * does so for the drawings the game had before.
 */
const MEASURE = process.env.BOSS_BUDGET_MEASURE;
/** A boss takes about 100 s in the cloud container; CI is up to 2.5 times slower. */
const BUDGET_MS = 600_000;

const cover = (f: FrameCost) => f.glow + f.smoke + f.pictures;
const most = (frames: FrameCost[], of: (f: FrameCost) => number) =>
  Math.max(...frames.map(of));

/** Every attack that was on its way between two moments. */
const kindsSeen = ({ snaps }: Recording, from: number, to: number) =>
  new Set(
    (snaps as { raid: { warnings: { kind: string }[] } }[])
      .slice(Math.round(from * FPS), Math.round(to * FPS))
      .flatMap(({ raid }) => raid.warnings.map((w) => w.kind)),
  );

/** Medium draws what High does, so it is held to High's limits. */
const limitAt = (level: Level, ...attack: Parameters<typeof limitOf>) =>
  limitOf(...attack)[level === "low" ? "low" : "high"];

for (const boss of RAID_BOSS_ORDER)
  for (const level of ["high", "medium", "low"] as const)
    test(`${boss}'s attacks stay within their budget at ${level}`, async ({
      browser,
    }) => {
      test.setTimeout(BUDGET_MS);
      const fight = bossFight(boss, {
        variant: "ascendant",
        size: 4,
        chapter: 3,
      });
      const context = await browser.newContext({
        viewport: { width: 844, height: 390 },
        isMobile: true,
        hasTouch: true,
      });
      try {
        const page = await context.newPage(),
          raid = await RaidPlayer.on(
            page,
            fight,
            level,
            true,
            MEASURE !== "today",
          );
        for (const { id, from, to } of fight.skills) {
          const frames: FrameCost[] = [];
          for (let f = Math.round(from * FPS); f < Math.round(to * FPS); f++)
            frames.push(await raid.step(f));
          const covered = most(frames, cover),
            flat = most(frames, (f) => f.flat);
          if (MEASURE) {
            const particles = most(frames, (f) => f.particles);
            console.log(
              [
                boss,
                level,
                id,
                covered.toFixed(3),
                flat.toFixed(2),
                particles,
              ].join(" "),
            );
            continue;
          }
          const seen = kindsSeen(fight, from, to);
          expect
            .soft(covered, `${id}: glow, smoke and pictures, in screens`)
            .toBeLessThanOrEqual(limitAt(level, boss, id as RaidAttack, seen));
          expect
            .soft(flat, `${id}: flat color, in screens`)
            .toBeLessThanOrEqual(FLAT);
        }
        expect(await raid.level()).toBe(level);
      } finally {
        await context.close();
      }
    });
