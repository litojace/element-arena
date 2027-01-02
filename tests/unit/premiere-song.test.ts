/**
 * The premiere's song is cut to its film: scripts/music/cut-premiere.py has
 * the film's times in it, and the file it made is as long as film and title.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TIMES } from "../../apps/client/src/story/premiere/timing";
import { fileSeconds } from "../../scripts/sounds/m4a-seconds";

const script = readFileSync("scripts/music/cut-premiere.py", "utf8");
const [wrong, back, length] = script
  .match(/^WRONG, BACK, LENGTH = (.+), (.+), (.+)$/m)!
  .slice(1)
  .map(Number);

/** When a picture comes, s. */
const comes = (picture: keyof typeof TIMES) => {
  let at = 0;
  for (const [name, { ms = 0 }] of Object.entries(TIMES) as [
    string,
    { ms?: number },
  ][]) {
    if (name === picture) break;
    at += ms;
  }
  return at / 1000;
};

describe("the premiere's song", () => {
  it("stops at the wrong note and is back as you look at the sheep", () => {
    expect(wrong).toBe(comes("wrong") + TIMES.wrong.at / 1000);
    expect(back).toBe(comes("suspect"));
  });

  it("is home with the title's last note, and rings on past it", () => {
    const home = comes("title") + TIMES.title.do / 1000;
    expect(length).toBeGreaterThan(home + 3);
    expect(fileSeconds("apps/client/src/music/premiere.m4a")).toBeCloseTo(
      length,
      1,
    );
  });
});
