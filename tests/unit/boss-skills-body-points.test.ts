// An attack leaves the body where the body is drawn, whichever one it is:
// its rig says where (boss-anchors.ts), not a number in the attack's file.
import { describe, expect, it } from "vitest";
import {
  type BossAnchors,
  noteBossAnchors,
} from "../../apps/client/src/boss-anchors/boss-anchors";
import { drawBreastplate } from "../../apps/client/src/boss-skills/cragmuff/armor";
import {
  breastOf,
  stampOf,
} from "../../apps/client/src/boss-skills/cragmuff/body";
import {
  blowWarning,
  drawBlow,
} from "../../apps/client/src/boss-skills/snoozaku/bubbles";
import { curseWarning } from "../../apps/client/src/boss-skills/inkpurr/curse";
import {
  heartOf,
  mouthOf,
} from "../../apps/client/src/boss-skills/snoozaku/clouds";
import {
  chestOf,
  tiesOf,
  TWIN_FEET,
} from "../../apps/client/src/boss-skills/storm-twins/twins";
import type { Stage } from "../../apps/client/src/boss-skills/kit/stage";
import { pictured } from "./boss-skills-stage";

const body = (at: Partial<BossAnchors>): BossAnchors => ({
  head: { x: 0, y: 0 },
  core: { x: 0, y: 0 },
  facing: 0,
  ...at,
});

const BOSS = { x: 800, y: 450 };

describe("where an attack leaves the body", () => {
  it("is the floor under Cragmuff's front hooves, one lifted or not", () => {
    pictured(false, {}, (stage) => {
      expect(stampOf(stage).x).toBe(BOSS.x);
      const stamps = [0, -30].map((lifted) => {
        noteBossAnchors(
          stage.fx.scene,
          "grumblecrag",
          body({
            fists: [
              { x: BOSS.x + 28, y: BOSS.y + 45 },
              { x: BOSS.x + 30, y: BOSS.y + 45 + lifted },
            ],
          }),
        );
        return stampOf(stage);
      });
      expect(stamps[0]).toEqual({ x: BOSS.x + 29, y: BOSS.y + 45 });
      expect(stamps[1]).toEqual(stamps[0]);
    });
  });
  it("is Cragmuff's breast: what breaks off it falls from there, behind it when it looks away", () => {
    const falls = (at?: Partial<BossAnchors>) => {
      let behindBoss = 0;
      const placed = pictured(false, {}, (stage) => {
        behindBoss = stage.behindBoss();
        if (at) noteBossAnchors(stage.fx.scene, "grumblecrag", body(at));
        drawBreastplate(stage, breastOf(stage), 0.02, 1);
      });
      return {
        x: (placed[0].x + placed[1].x) / 2,
        hidden: placed.every((p) => p.depth! < behindBoss + 1e-7),
      };
    };
    const core = { x: BOSS.x + 44, y: BOSS.y + 5 };
    expect(falls()).toEqual({ x: BOSS.x, hidden: false });
    expect(falls({ core, facing: 2 })).toEqual({ x: core.x, hidden: false });
    expect(falls({ core, facing: 4 })).toEqual({ x: core.x, hidden: true });
  });
  it("is the gem on every one of Inkpurr's brows alike", () => {
    const bodies = [
        { id: 0, x: 500, y: 300 },
        { id: 2, x: 900, y: 300 },
      ],
      curse = {
        id: 1,
        kind: "curse",
        x: 700,
        y: 600,
        startedAt: 10,
        at: 12,
      } as never,
      ghosts = (gem?: { x: number; y: number }) =>
        pictured(false, { boss: "gloomshade" }, (stage) => {
          if (gem)
            for (const { id, x, y } of bodies)
              noteBossAnchors(
                stage.fx.scene,
                "gloomshade",
                body({ gem: { x: x + gem.x, y: y + gem.y } }),
                `shade-${id}`,
              );
          curseWarning(stage, curse, bodies);
        }).map((p, i) => [p.x - bodies[i].x, p.y - bodies[i].y]);
    // (Version 1's drawing has no gem from behind.)
    expect(ghosts()).toEqual([
      [0, -25],
      [0, -25],
    ]);
    expect(ghosts({ x: 36, y: -93 })).toEqual([
      [36, -93],
      [36, -93],
    ]);
  });
  it("is Snoozaku's star-heart, for the stars of a solved dream", () => {
    pictured(false, { boss: "somnara" }, (stage) => {
      expect(heartOf(stage)).toMatchObject({ x: BOSS.x, up: 46 });
      const core = { x: BOSS.x + 62, y: BOSS.y - 12 };
      for (const facing of [2, 4]) {
        noteBossAnchors(stage.fx.scene, "somnara", body({ core, facing }));
        const { x, ground, up, body: side } = heartOf(stage);
        expect({ x, y: ground - up }).toEqual(core);
        expect(side).toBe(facing === 4 ? "behind" : "over");
      }
    });
  });
  it("is Snoozaku's mouth as it is drawn", () => {
    pictured(false, { boss: "somnara" }, (stage) => {
      const mouth = { x: stage.boss.x - 31, y: stage.boss.y - 17 };
      noteBossAnchors(stage.fx.scene, "somnara", body({ mouth }));
      const { x, ground, up } = mouthOf(stage);
      expect({ x, y: ground - up }).toEqual(mouth);
    });
  });
  it("is each twin's own chest, today's until a rig says where", () => {
    const twins = [
        { id: "raid-boss", raidBoss: true, hp: 1, x: 800, y: 450 },
        { id: "crackle", raidBoss: true, hp: 1, x: 900, y: 430 },
      ],
      check = (stage: Stage) => {
        expect(tiesOf(stage).map(({ up }) => up)).toEqual([64, 64]);
        for (const [seat, up] of [50, 80].entries())
          noteBossAnchors(
            stage.fx.scene,
            "storm-twins",
            body({ core: { x: 0, y: twins[seat].y + TWIN_FEET - up } }),
            seat,
          );
        expect(tiesOf(stage).map(({ up }) => up)).toEqual([50, 80]);
        expect(chestOf(stage)).toBe(50);
      };
    pictured(
      false,
      {
        boss: "storm-twins",
        others: [twins[1]],
        raid: { twins: twins.map(({ id }) => ({ id })) },
      },
      check,
    );
  });
  it("swells a dream bubble over Snoozaku's net, from every side", () => {
    const net = { x: BOSS.x + 4, y: BOSS.y - 96 },
      mouth = { x: BOSS.x + 40, y: BOSS.y - 20 };
    for (const facing of [0, 2, 4]) {
      let over = 0;
      const placed = pictured(false, { boss: "somnara" }, (stage) => {
        noteBossAnchors(
          stage.fx.scene,
          "somnara",
          body({ mouth, net, facing }),
        );
        over = stage.beforeBoss();
        blowWarning(stage, {
          id: 1,
          kind: "dream-bubbles",
          startedAt: 9,
          at: 10.5,
        } as never);
      });
      expect(placed.length).toBeGreaterThan(0);
      for (const p of placed) {
        expect(Math.hypot(p.x - net.x, p.y - net.y)).toBeLessThan(30);
        expect(p.depth).toBeGreaterThanOrEqual(over);
      }
    }
  });
  it("keeps a dream bubble over Snoozaku's mouth, or behind it when it looks away", () => {
    const mouth = { x: BOSS.x + 40, y: BOSS.y - 60 };
    for (const facing of [0, 2, 4]) {
      let over = 0,
        under = 0;
      const placed = pictured(false, { boss: "somnara" }, (stage) => {
        noteBossAnchors(stage.fx.scene, "somnara", body({ mouth, facing }));
        over = stage.beforeBoss();
        under = stage.behindBoss();
        blowWarning(stage, {
          id: 1,
          kind: "dream-bubbles",
          startedAt: 9,
          at: 10.5,
        } as never);
        drawBlow(stage, { age: 0.1 } as never);
      });
      // Its bubble, the sheep in it, and the cloud it bursts into.
      expect(placed).toHaveLength(3);
      for (const p of placed) {
        expect(p.x).toBeCloseTo(mouth.x, -2);
        expect(Math.abs(p.y - mouth.y)).toBeLessThan(30);
        if (facing === 4) expect(p.depth).toBeLessThanOrEqual(under + 1e-7);
        else expect(p.depth).toBeGreaterThanOrEqual(over);
      }
    }
  });
});
