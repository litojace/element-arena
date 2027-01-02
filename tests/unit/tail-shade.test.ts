import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { rigLooks } from "../../apps/client/src/animation/rig-drawings";
import {
  stillTailShade,
  tailShade,
  type TailPlace,
} from "../../apps/client/src/animation/tail-shade";
import { HOVERING } from "../../apps/client/src/creature-design";
import { LiveShade, shadeRim } from "../../apps/client/src/art/stage-shade";
import { fakeRig } from "./fake-rig";

const RIM = 21.5;
const IDS = Object.keys(CHARACTERS) as CharacterId[];
/** Voltkit's tail, its lowest near the floor. */
const PLACE: TailPlace = {
  id: "voltkit",
  suffix: "",
  tail: { x: 15, y: 3.5, rotation: 0 },
  floor: 23.5,
  turn: 0,
  stands: 1,
};
const frames = (id: CharacterId, move?: string) => {
  const { rig } = fakeRig(id) as any,
    pose = { hp: 100, speed: 0, angle: Math.PI / 2, dash: false, jump: false },
    seen: number[] = [];
  for (let f = 1; f <= 200; f++) {
    const now = 5000 + (f * 1000) / 60;
    if (move && f === 30) rig.trigger(move, now, 1400);
    rig.render(pose, 0, 0, now, 1, false, 0);
    if (f > 28) seen.push(rig.tailShade(RIM));
  }
  return seen;
};

describe("the shadow under a tail", () => {
  it("goes on past the end of a tail on the floor", () => {
    for (const id of ["cindrake", "voltkit", "pyranda", "tidefin"] as const)
      expect(Math.min(...frames(id)), id).toBeGreaterThan(10);
  });
  it("is round for who floats and who has no tail", () => {
    for (const id of [...HOVERING, "sunbara", "wombolder", "mossloth"] as const)
      expect(stillTailShade(id, null, RIM), id).toBe(0);
    for (const id of HOVERING) expect(Math.max(...frames(id)), id).toBe(0);
  });
  it("is round in the air, and as the tail is held up", () => {
    const stood = tailShade(PLACE, RIM);
    expect(stood).toBeGreaterThan(5);
    expect(tailShade({ ...PLACE, stands: 0 }, RIM)).toBe(0);
    expect(tailShade({ ...PLACE, floor: 36 }, RIM)).toBe(0);
    const up = { ...PLACE.tail, y: PLACE.tail.y - 20 };
    expect(tailShade({ ...PLACE, tail: up }, RIM)).toBe(0);
    expect(Math.min(...frames("voltkit", "victory"))).toBe(0);
  });
  it("has no jump in it as a resting tail sways", () => {
    for (const id of IDS) {
      const seen = frames(id);
      for (const [i, at] of seen.slice(1).entries())
        expect(Math.abs(at - seen[i]!), id).toBeLessThan(0.5);
    }
  });
  it("never reaches the next one's in a row of four", () => {
    // The results' row stands closest: a place every 72 rig units.
    for (const { id, look } of rigLooks()) {
      const rim = shadeRim("results", id);
      expect(rim + stillTailShade(id, look, rim), id).toBeLessThan(72 - 19);
    }
  });
  it("goes out and back over a few frames, and is not written at rest", () => {
    const written: number[] = [],
      element = {
        style: { setProperty: (_: string, v: string) => written.push(+v) },
      } as unknown as HTMLElement,
      shade = new LiveShade(element, "lobby", "voltkit"),
      follow = (reach: number) =>
        shade.follow({ tailShade: () => reach }, 1 / 60);
    follow(16);
    for (let i = 0; i < 30; i++) follow(16 + Math.sin(i) * 0.4);
    expect(written).toHaveLength(1);
    for (let i = 0; i < 20; i++) follow(0);
    expect(written.at(-1)).toBe(0);
    for (const [i, at] of written.slice(1).entries())
      expect((written[i]! - at) * RIM).toBeLessThan(2.6);
  });
});
