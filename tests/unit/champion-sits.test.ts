import { describe, expect, it, vi } from "vitest";
import { FIGHTER_IDS, type CharacterId } from "@arena/shared";
import {
  AnimationController,
  type AnimationPose,
} from "../../apps/client/src/animation/controller";
import { rigAssets, rigKey } from "../../apps/client/src/animation/assets";
import {
  floatOf,
  SEAT_GROUND,
  seatOf,
} from "../../apps/client/src/animation/champion-sits";
import { seatedAssets } from "../../apps/client/src/animation/seat-cloth";
import { SEAT_LIFTS } from "../../apps/client/src/animation/seat-lifts";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { posedRig } from "../helpers/rig-scene";

vi.mock("phaser", () => ({ default: {} }));

/**
 * Sitting (champion-sits.ts), which the story comics use: every champion
 * can, "you" being any of them. How it looks, whole and on the ground, is
 * tests/visual/champion-sits.spec.ts.
 */
const standing = { hp: 100, speed: 0, angle: 0, dash: false, jump: false };

describe("champions sitting", () => {
  it("every champion has a sit, from every side", () => {
    for (const id of FIGHTER_IDS) {
      for (const facing of ["down", "left", "right", "up"] as const)
        expect(
          Number.isFinite(seatOf(id, facing).drop),
          `${id} ${facing}`,
        ).toBe(true);
    }
  });
  it("lifts what only costumes in the game hold", () => {
    for (const skin of Object.keys(SEAT_LIFTS))
      expect(SKIN_ART[skin], skin).toBeDefined();
  });
  // Owner, 31 Dec, on tails and feet: on the ground is on one line. Its breath
  // filled the whole body, seat and all, and so moved it in the ground.
  it("sits still while it breathes: only the chest fills", () => {
    for (const id of FIGHTER_IDS) {
      const { rig, part } = posedRig(id, rigAssets(id)),
        { drop } = seatOf(id, "down"),
        joint = rigAssets(id).find(
          ({ key }) => key === rigKey(id, "down", "body"),
        )!.y,
        seats: number[] = [],
        chests: number[] = [];
      for (let f = 0; f < 200; f++) {
        const now = 50_000 + f * 16,
          sits = { ...standing, angle: Math.PI / 2, sit: true };
        rig.render(sits, 200, 174, now, 1, false);
        if (f < 60) continue;
        const { y, scaleY } = part("body"),
          // (So far under its joint, at the scale its art is drawn.)
          at = (under: number) => y + (under * scaleY) / 0.5;
        seats.push(at(SEAT_GROUND - drop - joint));
        chests.push(at(-10));
      }
      const moves = (all: number[]) => Math.max(...all) - Math.min(...all);
      expect(moves(seats), id).toBeLessThan(0.4);
      expect(moves(chests), `${id}'s chest`).toBeGreaterThanOrEqual(
        moves(seats),
      );
    }
  });
  it("is held while the pose asks for it, and ends when it stops", () => {
    const c = new AnimationController();
    expect(c.update({ ...standing, sit: true }, 1000, 60)).toBe("sit");
    expect(c.update({ ...standing, sit: true }, 9000, 60)).toBe("sit");
    expect(c.started).toBe(1000);
    expect(c.update(standing, 9016, 60)).toBe("idle");
  });
  it("gives way to walking and to being hit", () => {
    const c = new AnimationController();
    c.update({ ...standing, sit: true }, 1000, 60);
    expect(c.update({ ...standing, sit: true, speed: 40 }, 1016, 60)).toBe(
      "walk",
    );
    c.update({ ...standing, sit: true }, 1032, 60);
    c.trigger("hurt", 1048, 300);
    expect(c.update({ ...standing, sit: true }, 1064, 60)).toBe("hurt");
  });
  // Wombolder's legs went from sitting to standing between two frames of
  // chapter 1's plan A (22 Dec).
  it.each(["idle", "victory", "walk"] as const)(
    "gets up over a few frames, into %s",
    (next) => {
      for (const id of FIGHTER_IDS) {
        const { rig, part } = posedRig(id, rigAssets(id));
        const legs = [part("legL"), part("legR")];
        const at = (now: number, asked: object, x = 200) => {
          rig.render(
            { ...standing, angle: Math.PI / 2, ...asked },
            x,
            174,
            now,
            1,
            false,
          );
          return legs.map((leg) => leg.rotation);
        };
        for (let f = 0; f < 60; f++) at(50_000 + f * 16, { sit: true });
        let before = at(50_960, { sit: true });
        // As it leaves the seat: a victory's own steps are quick later on.
        for (let f = 1; f < 9; f++) {
          const now =
            next === "walk"
              ? at(50_960 + f * 16, { speed: 60, moveAngle: 0 }, 200 + f)
              : at(50_960 + f * 16, { victory: next === "victory" });
          now.forEach((angle, i) =>
            expect(
              Math.abs(angle - before[i]),
              `${id}, leg ${i}, frame ${f}`,
            ).toBeLessThan(0.2),
          );
          before = now;
        }
      }
    },
  );
  it("lowers a bird and Shadopus onto the feet they stand on", () => {
    for (const id of ["mystowl", "halcyra", "shadopus"] as const) {
      const { rig, part } = posedRig(id, rigAssets(id));
      const at = (now: number, sit: boolean) => {
        rig.render({ ...standing, angle: 0, sit }, 200, 174, now, 1, false);
        const { y, rotation } = part("legR");
        return { y, rotation };
      };
      const stands = at(50_000, false);
      for (let f = 1; f < 60; f++) at(50_000 + f * 16, true);
      const sits = at(50_976, true);
      expect(Math.abs(sits.rotation - stands.rotation), id).toBeLessThan(0.1);
      // The body comes down by its drop; the feet go up in it as much.
      const { drop } = seatOf(id, "right");
      expect(drop, id).toBeGreaterThan(0);
      expect(Math.abs(stands.y - sits.y - drop), id).toBeLessThan(1);
    }
  });
  // Owner, 31 Dec: Auralynx floats and meditates on its own hanging legs. Flat
  // on the ground it sits as the others do, seen from the side; from the front
  // and behind its short legs stay spread to both sides.
  it("floats Auralynx, and nobody else", () => {
    for (const id of FIGHTER_IDS)
      expect(floatOf(id) > 0, id).toBe(id === "auralynx");
  });
  it("comes down from meditating without a jerk, from every side", () => {
    for (const angle of [0, Math.PI / 2, -Math.PI / 2]) {
      const { rig, part } = posedRig("auralynx", rigAssets("auralynx"));
      const at = (now: number, asked: Partial<AnimationPose>) => {
        rig.render({ ...standing, angle, ...asked }, 200, 174, now, 1, false);
        return [part("legL").rotation, part("legR").rotation];
      };
      const meditates = { sit: true, meditates: true };
      let before: number[] = [];
      for (let f = 0; f < 60; f++) before = at(50_000 + f * 16, meditates);
      for (let f = 60; f < 90; f++) {
        const now = at(50_000 + f * 16, {});
        now.forEach((turn, i) =>
          expect(
            Math.abs(turn - before[i]!),
            `${angle}, leg ${i}, frame ${f - 60}`,
          ).toBeLessThan(0.2),
        );
        before = now;
      }
    }
  });
  it("has legs drawn for Auralynx's seat from the side only", () => {
    const seated = seatedAssets(rigAssets("auralynx"))
      .map(({ key }) => /-(up|down|left|right)-(leg[LR])/.exec(key))
      .flatMap((found) => (found ? [`${found[1]} ${found[2]}`] : []));
    expect(seated.sort()).toEqual(
      ["left legL", "left legR", "right legL", "right legR"].sort(),
    );
  });
  it("meditates over the ground on its own legs, and sits on it on drawn ones", () => {
    const seat = (asked: Partial<AnimationPose>) => {
      const own = rigAssets("auralynx");
      const { rig, part } = posedRig("auralynx", [
        ...own,
        ...seatedAssets(own),
      ]);
      for (let f = 0; f < 60; f++)
        rig.render(
          { ...standing, angle: 0, ...asked },
          200,
          174,
          50_000 + f * 16,
          1,
          false,
        );
      return {
        ownLegs: part("legR").alpha,
        turned: Math.abs(part("legR").rotation),
        height: rig.root.y,
      };
    };
    const onGround = seat({ sit: true }),
      inTheAir = seat({ sit: true, meditates: true });
    expect(seat({}).ownLegs).toBe(1);
    expect(onGround.ownLegs).toBe(0);
    expect(inTheAir.ownLegs).toBe(1);
    expect(inTheAir.turned).toBeLessThan(0.02);
    expect(onGround.height - inTheAir.height).toBeGreaterThan(
      floatOf("auralynx"),
    );
  });
});
