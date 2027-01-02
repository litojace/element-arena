// An arm that bends at its elbow (animation/arm-bend.ts): as long in every
// pose and on the way there, its elbow folding one way.
import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  bentHeadings,
  placesOf,
  STEP,
  type ArmBend,
} from "../../apps/client/src/animation/arm-bend";
import { raisedInSleeve } from "../../apps/client/src/animation/bent-arms";
import { reachOf, slicesOf } from "../../apps/client/src/animation/arm-strip";
import { armRun, type ArmRun } from "../../apps/client/src/animation/arm-lines";
import {
  GESTURES,
  gestureOf,
  type GestureName,
} from "../../apps/client/src/story/comic/acting/gestures";

vi.mock("phaser", () => ({ default: {} }));

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const POSES = (Object.keys(GESTURES) as GestureName[]).flatMap((name) => {
  const { front = {}, side: { body: _, scrapes = {}, ...side } = {} } =
    gestureOf(name);
  return [
    ...Object.values(front).map((arm) => ({ name, dir: "down", arm })),
    ...[...Object.values(side), ...Object.values(scrapes)].map((arm) => ({
      name,
      dir: "left",
      arm,
    })),
  ] as { name: string; dir: "down" | "left"; arm: typeof LAP }[];
});
const LAP = { upper: 0, fore: 0 };
const runs = (dir: "down" | "left"): [CharacterId, ArmRun][] =>
  (Object.keys(CHARACTERS) as CharacterId[]).flatMap((id) => {
    const run = armRun(id, dir, "armR", false);
    return run ? [[id, run] as [CharacterId, ArmRun]] : [];
  });
const bentBy = (
  { upper, fore }: typeof LAP,
  came: ArmBend["came"],
): ArmBend => ({ upper: rad(upper), fore: rad(fore), came });

describe("an arm that bends", () => {
  it("is measured for most champions", () => {
    expect(runs("down").length).toBeGreaterThan(10);
  });
  it("is as long in every gesture, and on every picture on the way", () => {
    for (const { name, dir, arm } of POSES)
      for (const [id, { line, out }] of runs(dir))
        for (const k of [0, 0.3, 0.7, 1]) {
          const places = placesOf(
            line,
            bentHeadings(line, bentBy(arm, { upper: k, fore: k * k })),
            out,
          );
          expect(places).toHaveLength(line.headings.length);
          for (let i = 1; i < places.length; i++)
            expect(
              Math.hypot(
                places[i].x - places[i - 1].x,
                places[i].y - places[i - 1].y,
              ),
              `${id} ${name}`,
            ).toBeCloseTo(STEP, 6);
        }
  });
  it("turns about its shoulder, which stays where it is", () => {
    for (const { dir, arm } of POSES)
      for (const [id, { line, out }] of runs(dir)) {
        const places = placesOf(
            line,
            bentHeadings(line, bentBy(arm, { upper: 1, fore: 1 })),
            out,
          ),
          at = places[line.jointAt];
        expect(at.x, id).toBeCloseTo(line.joint[0], 6);
        expect(at.y, id).toBeCloseTo(line.joint[1], 6);
      }
  });
  it("stays in its picture to the tips of its claws", () => {
    for (const { name, dir, arm } of POSES)
      for (const [id, { line, out }] of runs(dir)) {
        const bend = bentBy(arm, { upper: 1, fore: 1 }),
          places = slicesOf(placesOf(line, bentHeadings(line, bend), out), out),
          [x, y] = line.joint;
        for (const p of places)
          expect(
            Math.max(Math.abs(p.x - x), Math.abs(p.y - y)),
            `${id} ${name}`,
          ).toBeLessThanOrEqual(reachOf(line));
      }
  });
  it("is as it was drawn before it sets off", () => {
    for (const [, { line }] of runs("down"))
      expect(
        bentHeadings(line, bentBy({ upper: 60, fore: 90 }, LAP_CAME)),
      ).toEqual(line.headings);
  });
  // Bent at its shoulder, as a resting arm is, a raised drawing lost the line
  // along its upper side and showed its faded root over the torso (2 Jan 2027).
  it("turns the shoulder of a raised drawing whole, as the rig does", () => {
    for (const id of Object.keys(CHARACTERS) as CharacterId[])
      for (const arm of ["armL", "armR"] as const) {
        const { line } = armRun(id, "down", arm, true)!,
          bent = bentHeadings(
            line,
            bentBy({ upper: 70, fore: 120 }, { upper: 1, fore: 1 }),
          );
        for (const heading of bent.slice(0, line.jointAt + 10))
          expect(heading, `${id} ${arm}`).toBeCloseTo(rad(70), 6);
      }
  });
  it("in a raised sleeve folds little, its paw where it pointed", () => {
    for (const { dir, arm } of POSES) {
      if (dir !== "down") continue;
      const pose = bentBy(arm, { upper: 1, fore: 1 }),
        up = raisedInSleeve(pose);
      expect(up.fore).toBe(pose.fore);
      expect(up.upper).toBeGreaterThanOrEqual(pose.upper);
      // (Folded by 0.5 its hem was a spike.)
      expect(up.fore - up.upper).toBeLessThan(0.3);
    }
  });
  it("from the side, no elbow folds backwards", () => {
    for (const { name, dir, arm } of POSES)
      if (dir === "left") expect(arm.fore, name).toBeGreaterThan(arm.upper);
  });
});
const LAP_CAME = { upper: 0, fore: 0 };
