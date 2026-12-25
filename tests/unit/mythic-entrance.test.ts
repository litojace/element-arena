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
  auraLight,
  entrancePose,
  entranceRing,
  entranceSprites,
  entranceTop,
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

  it("Aurora Bloom's flower folds into a bud, then opens wide, and rests as it was", () => {
    const at = (e: number) => entranceTop("aurora-rise", e);
    expect(at(0)).toEqual({ sx: 1, sy: 1 });
    expect(at(ENTRANCE_SECONDS).sx).toBeCloseTo(1, 6);
    expect(at(ENTRANCE_SECONDS).sy).toBeCloseTo(1, 6);
    // A bud: a third as wide as the flower; then past its size.
    expect(at(0.35).sx).toBeLessThan(0.35);
    expect(at(0.85).sx).toBeGreaterThan(1.15);
    // No other's ornament changes.
    for (const { mythic } of mythicals)
      if (mythic!.entrance !== "aurora-rise")
        expect(entranceTop(mythic!.entrance, 0.35)).toEqual({ sx: 1, sy: 1 });
  });

  it("Nebula Shell's ring is away in the warp, then snaps round it with one pulse", () => {
    const at = (e: number) => entranceRing("warp", e);
    expect(at(0)).toEqual({ reach: 1, alpha: 1 });
    expect(at(0.3).alpha).toBe(0);
    expect(at(0.55).reach).toBeGreaterThan(1.2);
    expect(at(0.75)).toEqual({ reach: 1, alpha: 1 });
    const nebula = mythicals.find((s) => s.mythic!.entrance === "warp")!;
    // Its orbits: the ring's two halves, and the pulse's two.
    const pulses = [];
    for (let e = 0; e < ENTRANCE_SECONDS; e += 1 / 60) {
      const orbits = mythicSprites(
        nebula,
        e,
        { view: "front", moving: false, orbit: true, entranceT: e },
        [],
      ).filter((s) => s.kind === "orbit");
      expect(orbits).toHaveLength(4);
      pulses.push(orbits[2]!.alpha);
      // Its near half goes under its head, as the ring's does.
      expect(orbits[3]!.after).toBe("body");
    }
    const peaks = pulses.filter(
      (a, i) => a > (pulses[i - 1] ?? 0) && a >= (pulses[i + 1] ?? 0),
    );
    expect(peaks).toHaveLength(1);
  });

  it("the curtain and the warp fade in and out, never switching on or off", () => {
    for (const skin of mythicals) {
      if (!["aurora-rise", "warp"].includes(skin.mythic!.entrance)) continue;
      let before = new Map<string, number>();
      for (let e = 0; e <= ENTRANCE_SECONDS; e += 1 / 60) {
        const now = new Map<string, number>();
        const p = entrancePose(skin.mythic!.entrance, e);
        for (const s of mythicSprites(
          skin,
          e,
          { view: "front", moving: false, orbit: true, entranceT: e },
          [],
        ).filter((s) => ["sweep", "orbit"].includes(s.kind)))
          now.set(`${s.kind}${now.size}`, s.alpha);
        for (const [k, a] of now) {
          // (The ring's pulse starts on the ring itself, at its size.)
          if (k === "orbit2" || k === "orbit3") continue;
          const was = before.get(k) ?? a;
          expect(Math.abs(a - was), `${skin.id} ${k} ${e}`).toBeLessThan(0.2);
        }
        expect(p.sx).toBeGreaterThan(0.7);
        before = now;
      }
    }
  });

  it("on the stage its aura and head sparks fade in over the still pet, its ring there all along", () => {
    for (const skin of mythicals) {
      const at = (e: number, light?: number) =>
        mythicSprites(
          skin,
          e,
          { view: "front", moving: false, orbit: true, light },
          [],
        );
      // Nothing the picture before didn't have, on its first frame.
      for (const s of at(0, auraLight(0)))
        expect(s.alpha, `${skin.id} ${s.kind}`).toBe(
          s.kind === "orbit" ? 1 : 0,
        );
      // Then up a little a frame, whole from a quarter of a second on.
      let before = 0;
      for (let e = 0; e < 0.3; e += 1 / 60) {
        const sigil = at(e, auraLight(e)).find((s) => s.kind === "sigil")!;
        expect(sigil.alpha - before, `${skin.id} ${e}`).toBeLessThan(0.1);
        before = sigil.alpha;
      }
      expect(at(0.25, auraLight(0.25))).toEqual(at(0.25));
    }
    expect(auraLight(null)).toBe(1);
  });

  it("its rings fade in and out, never on or off in a frame", () => {
    for (const skin of mythicals) {
      let before: number[] = [];
      for (let e = 0; e <= ENTRANCE_SECONDS + 0.05; e += 1 / 60) {
        const out: ReturnType<typeof mythicSprites> = [];
        entranceSprites(
          skin,
          skin.mythic!.entrance,
          e,
          "front",
          [50, 30],
          (kind, layer, x, y, r, a, alpha, color) => {
            const s = { kind, layer, x, y, r, a, alpha, color };
            out.push(s);
            return s;
          },
        );
        const rings = out
          .filter((s) => s.kind === "ring" || s.kind === "arc")
          .map((s) => s.alpha);
        for (let i = 0; i < Math.max(rings.length, before.length); i++)
          expect(
            Math.abs((rings[i] ?? 0) - (before[i] ?? 0)),
            `${skin.id} ring ${i} at ${e.toFixed(2)} s`,
          ).toBeLessThan(0.2);
        before = rings;
      }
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
    expect(stage).toContain("light: auraLight(entering)");
    expect(fight).not.toContain("entrance");
  });
});
