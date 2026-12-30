import { describe, expect, it } from "vitest";
import {
  standFirm,
  type Firm,
  type Part,
  type Rig,
} from "../../scripts/series/engine/stands-firm";

/** A rig as the game poses it, in units of its own: over its feet by so much,
 *  its torso's joint, and how far its bottom and its soles are from there. */
const OVER = 21,
  TORSO = { joint: { x: 0, y: 4 }, under: 16 },
  HIP = { x: 6, y: 12 },
  LEG = 12;
interface Pose {
  /** Of the whole figure: wider and higher, how it leans, and its hop. */
  wide?: number;
  high?: number;
  leans?: number;
  hops?: number;
  /** Of its torso alone. */
  swells?: number;
  sinks?: number;
  /** How far a leg is turned out. */
  out?: number;
}
function posed({
  wide = 1,
  high = 1,
  leans = 0,
  hops = 0,
  swells = 1,
  sinks = 0,
  out = 0,
}: Pose): Rig {
  const part = (it: Partial<Part>): Part => ({
    ...{ x: 0, y: 0, rotation: 0, scaleX: 0.5, scaleY: 0.5 },
    ...it,
  });
  return {
    root: part({
      ...{ y: -hops + OVER * (1 - high), rotation: leans },
      ...{ scaleX: wide, scaleY: high },
    }),
    body: part({ y: TORSO.joint.y + sinks, scaleY: 0.5 * swells }),
    legs: [part({ ...HIP, rotation: out })],
    ...{ carried: false, put: { x: 0, y: 0, scale: 1 }, over: OVER },
    torso: TORSO,
  };
}
/** Where a spot `down` a part's own length is in the picture. */
function spotOf({ root }: Rig, part: Part, down: number) {
  const turned = (x: number, y: number, by: number) => [
      x * Math.cos(by) - y * Math.sin(by),
      x * Math.sin(by) + y * Math.cos(by),
    ],
    [px, py] = turned(0, down * (part.scaleY / 0.5), part.rotation),
    [x, y] = turned(
      (part.x + px) * root.scaleX,
      (part.y + py) * root.scaleY,
      root.rotation,
    );
  return { x: root.x + x, y: root.y + y };
}
function onFloor(pose: Pose, firm: Firm) {
  const rig = posed(pose);
  standFirm(rig, firm);
  return {
    sole: spotOf(rig, rig.legs[0], LEG),
    seat: spotOf(rig, rig.body, TORSO.under),
    neck: spotOf(rig, rig.body, 0),
  };
}
const same = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  expect(a.x).toBeCloseTo(b.x, 6);
  expect(a.y).toBeCloseTo(b.y, 6);
};
const BREATHES: Pose = { wide: 0.985, high: 1.02, swells: 1.018, sinks: 0.5 };

describe("whoever is on the floor stays on its spot", () => {
  it("stands: no breath and no shift of its weight moves a foot", () => {
    for (const out of [0, 1.15])
      same(
        onFloor({ ...BREATHES, leans: 0.028, out }, { sways: 0.028, sits: 0 })
          .sole,
        onFloor({ out }, { sways: 0, sits: 0 }).sole,
      );
  });
  it("sits: its seat stays, and the breath is above it", () => {
    const seated = { wide: 1.05, high: 0.93 },
      still = onFloor(seated, { sways: 0, sits: 1 }),
      full = onFloor(
        { ...BREATHES, wide: 1.05 * 0.985, high: 0.93 * 1.02 },
        { sways: 0, sits: 1 },
      );
    same(full.seat, still.seat);
    expect(full.neck.y).toBeLessThan(still.neck.y - 0.2);
  });
  it("hops and leans as its clip tells it, feet and all", () => {
    const { sole } = onFloor({ hops: 4 }, { sways: 0, sits: 0 }),
      stands = onFloor({}, { sways: 0, sits: 0 }).sole;
    expect(sole.y).toBeCloseTo(stands.y - 4, 6);
    const leans = onFloor({ leans: 0.2 }, { sways: 0, sits: 0 }).sole;
    expect(Math.abs(leans.x - stands.x)).toBeGreaterThan(2);
  });
  it("lets go again, for the rig to ease on from where it was", () => {
    const rig = posed({ ...BREATHES, leans: 0.028 }),
      was = structuredClone(rig);
    standFirm(rig, { sways: 0.028, sits: 1 })();
    expect(rig).toEqual(was);
  });
});
