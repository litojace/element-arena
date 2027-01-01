import { describe, expect, it } from "vitest";
import {
  wrongWays,
  type MeantWay,
  type Turned,
  type WaysFrame,
  type WaysShot,
} from "../../scripts/series/continuity/ways";
import { WAYS } from "../../scripts/series/episodes/ep2/plan/ways";

const PLACED = { crew: 800, oven: 100, customer: 300 };
const turned = (more: Partial<Turned> = {}): Turned => ({
  ...{ who: "crew", facing: "down", arms: {} },
  ...more,
});
const frame = (
  who: readonly Turned[],
  x: Record<string, number> = {},
): WaysFrame => ({
  camera: "wall",
  who,
  x: { ...PLACED, ...x },
  stillX: { ...PLACED, ...x },
});
const shot = (name: string, ...frames: WaysFrame[]): WaysShot => ({
  shot: name,
  frames,
});
const row = (more: Partial<MeantWay> = {}): MeantWay => ({
  ...{ shot: "1", who: "crew", does: "faces", toward: "customer" },
  ...more,
});
const told = (rows: readonly MeantWay[], ...shots: WaysShot[]) =>
  wrongWays(rows, shots).map(({ what }) => what);

describe("everybody in a shot knows the same place", () => {
  it("is told who faces away from what it turns to", () => {
    const away = shot("1", frame([turned({ facing: "right" })]));
    expect(told([row()], away)).toEqual([
      "faces toward customer: it is to the left, drawn to the right",
    ]);
    const toward = shot("1", frame([turned({ facing: "left" })]));
    expect(told([row()], toward)).toEqual([]);
  });
  it("is told of eyes and of a paw as well", () => {
    const looks = shot("1", frame([turned({ gaze: "up-right" })]));
    expect(told([row({ does: "looks", toward: "oven" })], looks)).toHaveLength(
      1,
    );
    const points = shot("1", frame([turned({ arms: { armR: 90 } })]));
    expect(
      told([row({ does: "reaches", toward: "oven", arm: "armR" })], points),
    ).toHaveLength(1);
    expect(
      told([row({ does: "reaches", toward: "crew", arm: "armR" })], points),
    ).toEqual([]);
  });
  it("asks for a word on everybody turned to a side", () => {
    expect(told([], shot("1", frame([turned({ facing: "left" })])))).toEqual([
      "faces to the left: toward what? The table has no word",
    ]);
  });
  it("doesn't take a row that nothing in the picture bears out", () => {
    const still = shot("1", frame([turned()]));
    expect(told([row()], still)).toEqual([
      "faces toward customer: no frame shows it",
    ]);
    expect(told([row({ toward: "moon" })], still)).toEqual([
      "faces toward moon: there is no such thing or place",
    ]);
  });
  it("is told who goes backward, unless it means to", () => {
    const back = shot(
      "1",
      frame([turned({ facing: "left" })]),
      frame([turned({ facing: "left" })], { crew: 860 }),
    );
    expect(told([row()], back)).toEqual([
      "faces to the left and goes to the right",
    ]);
    expect(told([row({ backs: true })], back)).toEqual([]);
  });
  it("is told who goes the other way", () => {
    const goes = shot("1", frame([turned()]), frame([turned()], { crew: 900 }));
    expect(told([row({ does: "goes", toward: "oven" })], goes)).toEqual([
      "goes toward oven: it is to the left, drawn to the right",
    ]);
  });
  it("is told of two that change sides over a cut of one camera", () => {
    const both = [turned(), turned({ who: "customer" })],
      before = shot("1", frame(both)),
      after = frame(both, { customer: 1000 });
    expect(told([], before, shot("2", after))).toEqual([
      "change sides over the cut from 1",
    ]);
    expect(told([], before, shot("2", { ...after, camera: "oven" }))).toEqual(
      [],
    );
  });
});

describe("episode 2's table of ways", () => {
  it("says why wherever it doesn't hold the picture to a row", () => {
    for (const { shot, who, meant } of WAYS)
      expect(meant, `${shot}: ${who}`).not.toBe("");
  });
  it("offers the box to its customer, and counts for its customer", () => {
    const has = (shot: string, who: string, does: string, toward: string) =>
      WAYS.some(
        (it) =>
          [it.shot, it.who, it.does, it.toward].join() ===
          [shot, who, does, toward].join(),
      );
    expect(has("17", "voltkit", "faces", "customer")).toBe(true);
    expect(has("18", "pyranda", "reaches", "oven")).toBe(true);
  });
});
