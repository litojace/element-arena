import { describe, expect, it } from "vitest";
import { sticker, type Ctx } from "../../scripts/app-store/compose";
import {
  ACTS,
  actor,
  clearOfSeams,
  floorTop,
  seamMedallion,
  startShot,
} from "../../scripts/app-store/figures";

// The App Store set's guards (docs/app-store-screenshots.md, "The champions
// round the screens"): a figure's floor shadow lies whole on the floor, in
// sight, and nothing lies on a seam's medallion (owner's LEAD, 16 Dec: a
// jumper's shadow hid under a medallion, a sticker sat on one).
const ipad = (index: number): Ctx => ({
  shot: "",
  width: 2752,
  height: 2064,
  u: 20.64,
  ipad: true,
  index,
  count: 10,
});

describe("clearOfSeams", () => {
  it("throws on a box over a medallion, naming the seam", () => {
    const c = ipad(1);
    // Seam 1 (between shots 1 and 2) is this shot's left edge.
    const m = seamMedallion(c, 0);
    const y = m.y;
    expect(() =>
      clearOfSeams(c, "a box", { x0: 10, x1: 200, y0: y - 50, y1: y + 50 }),
    ).toThrow(/overlaps the medallion on seam 1/);
  });
  it("passes a box in the middle of the shot", () => {
    const c = ipad(1);
    expect(() =>
      clearOfSeams(c, "a box", { x0: 1200, x1: 1500, y0: 900, y1: 1100 }),
    ).not.toThrow();
  });
});

describe("a sticker", () => {
  it("throws on a seam's medallion", () => {
    const c = ipad(1);
    startShot(c);
    expect(() => sticker(c, "Best of five", { x: 0.1, y: 0.1 })).toThrow(
      /"Best of five" sticker .* overlaps the medallion/,
    );
  });
});

describe("a champion", () => {
  it("throws when the picture's side would cut it", () => {
    const c = ipad(0);
    startShot(c);
    // Terradon on the story's first draft, 1 Jan: half of it past the right side.
    expect(() =>
      actor(c, "terradon", { x: 1, y: 0.96, h: 22, pose: ACTS.chill }),
    ).toThrow(/terradon at x 1\.000 is cut by the picture's side/);
  });
});

describe("a champion's shadow", () => {
  it("throws when it would climb above the floor's horizon", () => {
    const c = ipad(4);
    startShot(c);
    expect(() =>
      actor(c, "coilemur", {
        x: 0.5,
        y: floorTop(c) + 0.01,
        h: 20,
        pose: ACTS.leap,
        mood: "focus",
        air: 10,
      }),
    ).toThrow(/coilemur's shadow reaches .* above the floor's horizon/);
  });
  it("throws when it would lie under a seam's medallion", () => {
    const c = ipad(4);
    startShot(c);
    // Seam 4 (shot 5's left edge) sits low, by the floor: a figure over it, its
    // shadow on it.
    expect(() =>
      actor(c, "coilemur", {
        x: 0.1,
        y: 0.93,
        h: 34,
        pose: ACTS.leap,
        mood: "focus",
        air: 20,
      }),
    ).toThrow(/coilemur's shadow .* overlaps the medallion on seam 4/);
  });
  it("throws when the figure is too high above it to read as its own", () => {
    const c = ipad(4);
    startShot(c);
    // Sunbara on the FFA shot, round 9: 34 u up at 20 u tall.
    expect(() =>
      actor(c, "sunbara", {
        x: 0.91,
        y: 0.93,
        h: 20,
        pose: ACTS.tuck,
        mood: "happy",
        air: 34,
      }),
    ).toThrow(/sunbara is 1\.70 of its height above its shadow/);
  });
  it("throws when a jump leaves the shadow behind on the floor", () => {
    const c = ipad(4);
    startShot(c);
    // Coilemur on the FFA shot, 1 Jan: 14 u up at 18 u tall.
    expect(() =>
      actor(c, "coilemur", {
        x: 0.5,
        y: 0.93,
        h: 18,
        pose: ACTS.leap,
        mood: "focus",
        air: 14,
      }),
    ).toThrow(/coilemur is 0\.78 of its height above its shadow/);
  });
  it("draws one whole on the open floor", () => {
    const c = ipad(4);
    startShot(c);
    expect(
      actor(c, "coilemur", {
        x: 0.5,
        y: 0.93,
        h: 20,
        pose: ACTS.leap,
        mood: "focus",
        air: 8,
      }),
    ).toContain("<");
  });
});
