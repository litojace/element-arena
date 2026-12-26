import { describe, expect, it } from "vitest";
import { TEAMUP, type Fighter } from "../../packages/shared/src/index";
import type { Viewer } from "../../apps/client/src/battle/stealth";
import { TeamLinks } from "../../apps/client/src/battle/team-link";

/*
 * The 2v2 team-up link came and went in one frame as partners crossed its
 * range (seen on a film, 26 Dec).
 */
const FRAME = 16;
const fighter = (id: string, x: number, more = {}) =>
  ({ id, x, y: 0, hp: 100, statuses: [], ...more }) as unknown as Fighter;
const foes: Viewer = { id: "me", allied: () => false };
const HIDDEN = { statuses: [{ kind: "stealth", until: 9 }] };

/** The link's strength on each frame, partners `apart` from each other. */
function shown() {
  const links = new TeamLinks();
  let now = 1000;
  return (apart: number, frames = 1, more = {}, playing = true) =>
    Array.from({ length: frames }, () => {
      const side = [fighter("a", 0), fighter("b", apart, more)];
      now += FRAME;
      return links.step(0, foes, side, playing, now)?.lit ?? 0;
    });
}
const biggestStep = (lit: number[]) =>
  Math.max(...lit.slice(1).map((v, i) => Math.abs(v - lit[i])));

describe("the 2v2 team-up link", () => {
  it("fades in and out as partners meet and part", () => {
    const at = shown(),
      lit = [...at(400), ...at(100, 14), ...at(400, 14)];
    expect(Math.max(...lit)).toBe(1);
    expect(lit.at(-1)).toBe(0);
    expect(biggestStep(lit)).toBeLessThan(0.2);
  });

  it("comes on as soon as they are in the server's range, and leaves past it", () => {
    const at = shown(),
      R = TEAMUP.range;
    at(400, 20);
    // On its way at the first frame in range, whole after its fade.
    expect(at(R, 2).at(-1)).toBeGreaterThan(0);
    expect(at(R, 40).at(-1)).toBe(1);
    const leaving = at(R + 1, 11);
    expect(leaving[1]).toBeLessThan(1);
    expect(leaving.at(-1)).toBe(0);
  });

  it("doesn't flutter as they step in and out at the very edge", () => {
    const at = shown(),
      R = TEAMUP.range,
      lit: number[] = [];
    for (let i = 0; i < 60; i++) lit.push(...at(i % 2 ? R + 1 : R - 1, 2));
    // How often it turns from coming to going or back, in about 2 s.
    const steps = lit.slice(1).map((v, i) => Math.sign(v - lit[i])),
      moving = steps.filter((s) => s !== 0),
      turns = moving.filter((s, i) => i > 0 && s !== moving[i - 1]).length;
    expect(turns).toBeLessThanOrEqual(8);
    expect(biggestStep(lit)).toBeLessThan(0.2);
  });

  it("lets go of a partner who falls just after they met", () => {
    const at = shown();
    at(400, 20);
    at(100, 5);
    expect(at(100, 12, { hp: 0 }).at(-1)).toBe(0);
  });

  it("goes as one of them falls, or the round ends", () => {
    for (const end of [
      (at: ReturnType<typeof shown>) => at(100, 14, { hp: 0 }),
      (at: ReturnType<typeof shown>) => at(100, 14, {}, false),
    ]) {
      const at = shown(),
        lit = [...at(100, 14), ...end(at)];
      expect(lit.at(-1)).toBe(0);
      expect(biggestStep(lit)).toBeLessThan(0.2);
    }
  });

  it("is gone at once when an enemy goes into stealth", () => {
    const at = shown();
    expect(at(100, 14).at(-1)).toBe(1);
    expect(at(100, 1, HIDDEN)).toEqual([0]);
  });

  it("needs two partners", () => {
    const links = new TeamLinks(),
      side = [fighter("a", 0), fighter("b", 50), fighter("c", 90)];
    for (const some of [side, side.slice(0, 1), []])
      expect(links.step(0, foes, some, true, 1000)).toBeUndefined();
  });
});
