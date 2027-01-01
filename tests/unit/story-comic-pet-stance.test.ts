// A villager's tricks in a comic, whose page stays up as long as it is read.
import { describe, expect, it, vi } from "vitest";
import {
  STANDING,
  leanOnFeet,
  petStance,
  sitDown,
} from "../../apps/client/src/story/comic/cast/pet-stance";
import {
  IDENTITY,
  PET_TRICK_SECONDS,
  type PetAnimator,
} from "../../apps/client/src/pets/pet-rig";
import { GUESTS, isGuest } from "../../apps/client/src/story/comic/cast";
import { COMICS } from "../../apps/client/src/story/comic/comics";

vi.mock("phaser", () => ({ default: {} }));

const FRAME = 1 / 60;
/** A held trick's stances, frame by frame, for ten seconds. */
const held = (species: "shellkin" | "sproutling", trick: "cheer" | "dance") =>
  Array.from({ length: 600 }, (_, i) => {
    const seconds = i * FRAME;
    const p = (seconds / PET_TRICK_SECONDS[trick]) % 1;
    return { seconds, ...petStance(species, trick, seconds, p) };
  });

describe("a villager's held move", () => {
  // Owner, 25 Dec: Puddle's wave was one endless hop, high over its shadow.
  it("leaves the ground once, as it begins, and never again", () => {
    for (const species of ["shellkin", "sproutling"] as const)
      for (const trick of ["cheer", "dance"] as const) {
        const up = held(species, trick).filter((s) => s.lift > 0.01);
        expect(up.length, `${species} ${trick} hops`).toBeGreaterThan(10);
        expect(up.at(-1)!.seconds).toBeLessThan(0.75);
      }
  });

  it("comes down with no jump, in its lift, lean and stretch", () => {
    for (const trick of ["cheer", "dance"] as const) {
      const all = held("sproutling", trick);
      all.slice(1).forEach((s, i) => {
        const was = all[i]!;
        expect(Math.abs(s.lift - was.lift)).toBeLessThan(1.5);
        expect(Math.abs(s.tilt - was.tilt)).toBeLessThan(0.01);
        expect(Math.abs(s.sy - was.sy)).toBeLessThan(0.01);
      });
    }
  });

  it("is a low, heavy hop for a turtle", () => {
    const highest = (species: "shellkin" | "sproutling") =>
      Math.max(...held(species, "cheer").map((s) => s.lift));
    expect(highest("shellkin")).toBeLessThan(7);
    expect(highest("sproutling")).toBeGreaterThan(2 * highest("shellkin"));
  });

  it("stands once a trick is over", () => {
    expect(petStance("quillpup", "hop", 0.9, 0)).toEqual(STANDING);
  });
});

// 31 Dec: one asleep on its feet was turned whole, a foot in the air.
describe("a villager that leans on its feet", () => {
  const parts = [
    { layer: "footL", x: 38, y: 86, w: 8 },
    { layer: "footR", x: 54, y: 86, w: 8 },
    { layer: "body", x: 30, y: 40, w: 40 },
  ] as const;

  it("keeps its feet flat, and turns the rest about its hips", () => {
    const lean = leanOnFeet(parts, 0.2)!;
    expect(lean("footL")).toEqual(IDENTITY);
    expect(lean("footR")).toEqual(IDENTITY);
    const [a, b, c, d, e, f] = lean("body");
    const at = (x: number, y: number) => [a * x + c * y + e, b * x + d * y + f];
    const [hipX, hipY] = at(50, 86);
    expect(hipX).toBeCloseTo(50);
    expect(hipY).toBeCloseTo(86);
    // Its crown goes to the right, for a lean over 0.
    expect(at(50, 40)[0]).toBeGreaterThan(55);
  });
  it("is upright without a lean", () => {
    expect(leanOnFeet(parts, 0)).toBeUndefined();
  });
  it("is never tilted whole instead, in any comic, unless it floats", () => {
    for (const comic of COMICS)
      for (const page of comic.pages)
        for (const panel of page.panels)
          for (const { who, tilt = 0, afloat, floats } of panel.actors ?? [])
            if (isGuest(who) && "carries" in GUESTS[who] && !afloat && !floats)
              expect(
                tilt === 0 || Math.abs(tilt) >= 45,
                `${comic.id}: ${who} tilted ${tilt}`,
              ).toBe(true);
  });
});

it("a turtle sits with its shell let down, its feet where they were", () => {
  const body = { y: 0 },
    footL = { y: 0 };
  const bones = { body, footL } as unknown as PetAnimator["pose"];
  sitDown(bones, "shellkin");
  expect(body.y).toBeGreaterThan(5);
  expect(footL.y).toBe(0);
});
