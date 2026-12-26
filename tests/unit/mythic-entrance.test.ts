import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PET_SKINS } from "../../packages/shared/src/pets";
import { PET_VIEWS } from "../../apps/client/src/pets/pet-art";
import {
  AURA_MAX,
  MYTHIC_AURA_MAX,
  HEAD_MAX,
  mythicSprites,
} from "../../apps/client/src/pets/mythic-fx";
import {
  ENTER_MAX,
  ENTRANCE_SECONDS,
  entrancePose,
  withEntrance,
} from "../../apps/client/src/pets/mythic-entrance";

// A Mythical's entrance (docs/pets/mythic.md, step 6).
const mythicals = PET_SKINS.filter((s) => s.rarity === "mythical");
const REST = { lift: 0, tilt: 0, sx: 1, sy: 1 };

describe("a Mythical's entrance", () => {
  it("each Mythical has its own", () => {
    const ents = mythicals.map((s) => s.mythic!.entrance);
    expect(new Set(ents).size).toBe(ents.length);
  });

  it("starts and ends at rest: it is there from the first frame, never popping", () => {
    for (const skin of mythicals)
      for (const e of [0, ENTRANCE_SECONDS]) {
        const p = entrancePose(skin.mythic!.entrance, e);
        expect(p.lift, `${skin.id} ${e}`).toBeCloseTo(0, 6);
        expect(p.tilt, `${skin.id} ${e}`).toBeCloseTo(0, 6);
        expect(p.sx, `${skin.id} ${e}`).toBeCloseTo(1, 6);
        expect(p.sy, `${skin.id} ${e}`).toBeCloseTo(1, 6);
      }
  });

  it("moves it midway, and stays close to its size", () => {
    for (const skin of mythicals) {
      let moved = false;
      for (let e = 0.05; e < ENTRANCE_SECONDS; e += 0.05) {
        const p = entrancePose(skin.mythic!.entrance, e);
        moved ||= Math.abs(p.lift) > 1 || Math.abs(p.sy - 1) > 0.03;
        expect(p.sx, skin.id).toBeGreaterThan(0.7);
        expect(p.sy, skin.id).toBeGreaterThan(0.7);
        expect(Math.abs(p.lift), skin.id).toBeLessThan(12);
      }
      expect(moved, skin.id).toBe(true);
    }
  });

  it("lays over a trick's pose, and leaves it alone once done or for others", () => {
    const pose = { lift: 3, tilt: 0.1, sx: 1.1, sy: 0.9 };
    const out = { ...REST };
    expect(withEntrance(pose, "starfall", null, out)).toEqual(pose);
    expect(withEntrance(pose, undefined, 0.4, out)).toEqual(pose);
    expect(withEntrance(pose, "starfall", ENTRANCE_SECONDS, out)).toEqual(pose);
    const mid = withEntrance(pose, "starfall", 0.5, out);
    const w = entrancePose("starfall", 0.5);
    expect(mid.lift).toBeCloseTo(3 + w.lift, 9);
    expect(mid.sy).toBeCloseTo(0.9 * w.sy, 9);
  });

  it("draws its own sprites while it arrives, within the budget, then none", () => {
    for (const skin of mythicals)
      for (const view of PET_VIEWS) {
        const base = mythicSprites(skin, 2, { view, moving: false }, []);
        let extra = 0;
        for (let e = 0; e < ENTRANCE_SECONDS; e += 0.1) {
          const s = mythicSprites(
            skin,
            2,
            { view, moving: false, entranceT: e },
            [],
          );
          expect(
            s.length - base.length,
            `${skin.id} ${view} ${e}`,
          ).toBeLessThanOrEqual(ENTER_MAX);
          expect(s.length).toBeLessThanOrEqual(
            AURA_MAX + MYTHIC_AURA_MAX + HEAD_MAX + ENTER_MAX,
          );
          extra += s.filter((x) => x.alpha > 0.05).length - base.length;
        }
        expect(extra, `${skin.id} ${view}`).toBeGreaterThan(0);
        expect(
          mythicSprites(
            skin,
            2,
            { view, moving: false, entranceT: ENTRANCE_SECONDS },
            [],
          ).length,
        ).toBe(base.length);
      }
  });

  it("plays in the Lobby and on the stage, as its parts take over; never in a fight", () => {
    const lobby = readFileSync("apps/client/src/pets/lobby-pet-rig.ts", "utf8");
    const stage = readFileSync(
      "apps/client/src/screens/pet-stage-rig.ts",
      "utf8",
    );
    const fight = readFileSync("apps/client/src/pets/pet-follow.ts", "utf8");
    expect(lobby).toContain("entranceT: entering");
    expect(stage).toContain("entranceT: entering");
    expect(fight).not.toContain("entrance");
  });
});
