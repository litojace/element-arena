import { describe, expect, it } from "vitest";
import {
  COLLAR,
  OUTLETS,
} from "../../apps/client/src/boss-redesign/twins-plug/shape";
import {
  bladeOf,
  CAPS,
  CRACKLE,
  FIZZ,
  PLATES,
  SLOTS,
} from "../../apps/client/src/skins/signature/twin-forms";
import {
  innerTip,
  plugTwin,
  type Pose,
} from "../../apps/client/src/skins/signature/plug-twins";
import { stageAt, type G } from "../../apps/client/src/skins/signature/shapes";
import { recorder } from "./fx-recorder";

/** The little Storm Twins of an entrance and a victory are the raid's pair. */
const SOLIDS = { fz: COLLAR.field, ck: OUTLETS[0].field };
const POSE: Pose = {
  at: { x: 0, y: -60 },
  size: 1,
  lean: 0,
  hit: 0,
  mood: "ready",
  shown: 1,
};
const boundsOf = (draw: (g: G) => void) => {
  const r = recorder(0.5);
  draw(r.g as unknown as G);
  return r.bounds();
};

describe("the little plug and outlet", () => {
  it.each(["fz", "ck"] as const)("%s wears the boss's own cap", (pre) => {
    const { at, radius, half, tip } = PLATES[pre],
      [s, c] = [Math.sin(tip), Math.cos(tip)],
      solid = SOLIDS[pre];
    // The middle of its face, and its edge each way, lie on the solid.
    expect(solid(at.x, at.y + c * half, at.z + s * half)).toBeCloseTo(0, 5);
    expect(solid(at.x + radius, at.y, at.z)).toBeCloseTo(0, 5);
    expect(solid(at.x, at.y + s * radius, at.z - c * radius)).toBeCloseTo(0, 5);
  });

  it("goes into the slots: the prongs shorten to stubs, whole when out", () => {
    const high = (sunk: number) => {
      const ys = bladeOf(1, sunk).map((p) => p.y);
      return Math.max(...ys) - Math.min(...ys);
    };
    expect(high(1)).toBeLessThan(high(0) * 0.25);
    // A prong is as far out as a slot, or it would miss.
    const slot = CAPS.ck.on(SLOTS.x, SLOTS.up).x,
      xs = bladeOf(1, 0).map((p) => p.x);
    expect(Math.min(...xs)).toBeLessThan(slot + 2);
  });

  it.each([FIZZ, CRACKLE])("$pre reaches what it holds", (o) => {
    const s = stageAt(0, 0, 1),
      free = innerTip(o, POSE, 0.4),
      holds = { x: -o.way * 60, y: -70 },
      seen = boundsOf((g) => plugTwin(g, s, o, { ...POSE, holds }, 0.4, false)),
      far = o.way < 0 ? seen.maxX : -seen.minX;
    expect(Math.abs(free.x)).toBeLessThan(50);
    // Its copper end is round what it holds, a line's width past it.
    expect(far).toBeGreaterThan(60);
    expect(far).toBeLessThan(66);
  });
});
