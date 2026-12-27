// A villager's tricks in a comic, whose page stays up as long as it is read.
import { describe, expect, it } from "vitest";
import {
  STANDING,
  petStance,
} from "../../apps/client/src/story/comic/cast/pet-stance";
import { PET_TRICK_SECONDS } from "../../apps/client/src/pets/pet-rig";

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
