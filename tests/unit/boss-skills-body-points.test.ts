// An attack leaves the body where the body is drawn, whichever one it is:
// its rig says where (boss-anchors.ts), not a number in the attack's file.
import { describe, expect, it } from "vitest";
import {
  type BossAnchors,
  noteBossAnchors,
} from "../../apps/client/src/boss-anchors/boss-anchors";
import { trunkOf } from "../../apps/client/src/boss-skills/snoozaku/clouds";
import {
  chestOf,
  chestsOf,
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

describe("where an attack leaves the body", () => {
  it("is the end of Snoozaku's trunk as it is drawn", () => {
    pictured(false, { boss: "somnara" }, (stage) => {
      const mouth = { x: stage.boss.x - 31, y: stage.boss.y - 17 };
      noteBossAnchors(stage.fx.scene, "somnara", body({ mouth }));
      const { x, ground, up } = trunkOf(stage);
      expect({ x, y: ground - up }).toEqual(mouth);
    });
  });
  it("is each twin's own chest, today's until a rig says where", () => {
    const twins = [
        { id: "raid-boss", raidBoss: true, hp: 1, x: 800, y: 450 },
        { id: "crackle", raidBoss: true, hp: 1, x: 900, y: 430 },
      ],
      check = (stage: Stage) => {
        expect(chestsOf(stage)).toEqual([64, 64]);
        for (const [seat, up] of [50, 80].entries())
          noteBossAnchors(
            stage.fx.scene,
            "storm-twins",
            body({ core: { x: 0, y: twins[seat].y + TWIN_FEET - up } }),
            seat,
          );
        expect(chestsOf(stage)).toEqual([50, 80]);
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
});
