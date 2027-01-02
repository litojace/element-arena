import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import { bentAside } from "../../apps/client/src/animation/bent-picture";
import { ownSway } from "../../apps/client/src/animation/tail-act";
import { stackedRig, VIEWS } from "./stacked-rig";

vi.mock("phaser", () => ({ default: {} }));

/** How far the top of its tail is pushed aside, over `frames` of a pose. */
function swing(
  id: CharacterId,
  pose: Partial<AnimationPose>,
  { frames = 200, from = 0 } = {},
) {
  const r = stackedRig(id);
  const tail: any = r.rig.picture("tail");
  Object.assign(tail, { height: 100, originY: 1 });
  const at: number[] = [];
  for (let i = 0; i < frames; i++) {
    r.draw(pose);
    if (i >= from) at.push(bentAside(tail, -100));
  }
  return at;
}
const most = (at: number[]) => Math.max(...at.map(Math.abs));

describe("a soft tail on its rig", () => {
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.5));

  it.each(Object.entries(VIEWS))(
    "bends standing and walking: %s",
    (_, angle) => {
      for (const speed of [0, 200])
        expect(most(swing("pyranda", { angle, speed }))).toBeGreaterThan(5);
    },
  );

  it("is seen from its left as from its right, mirrored", () => {
    const right = swing("pyranda", { angle: VIEWS.right }),
      left = swing("pyranda", { angle: VIEWS.left });
    right.forEach((aside, i) => expect(left[i]).toBeCloseTo(-aside, 9));
  });

  it("lies still once it is knocked out", () => {
    expect(most(swing("pyranda", { hp: 0 }, { from: 180 }))).toBeLessThan(0.05);
  });

  it("leaves a stiff one as it was", () => {
    for (const id of ["terradon", "mystowl", "astrabun", "duskveil"] as const)
      expect(most(swing(id, {}))).toBe(0);
  });

  // A story comic's two stuck by their tails, and the one dragged by its own.
  it("holds straight where something has hold of it", () => {
    const acting = {
      ...{ lean: 0, shoulders: 0, sink: 0, nod: 0, tuck: 0, ears: 0, tail: 0 },
      trails: 0.8,
    };
    expect(most(swing("voltkit", {}))).toBeGreaterThan(2);
    expect(most(swing("voltkit", { tailHeld: 0 }))).toBe(0);
    expect(most(swing("voltkit", { acting }))).toBe(0);
  });

  it("gives up its own swing as it lights up, a magnet at work", () => {
    expect([0, 0.25, 1].map((tailCharge) => ownSway({ tailCharge }))).toEqual([
      1, 0.75, 0,
    ]);
  });
});
