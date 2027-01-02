// A raid boss half turned or from the side: its eyes and mouth sit where its
// head carries them, as measured in Blender (docs/bosses-turned-faces).
import { beforeAll, describe, expect, it, vi } from "vitest";
import * as ram from "../../apps/client/src/boss-redesign/cragmuff-crowned/features";
import * as cat from "../../apps/client/src/boss-redesign/inkpurr-pot/eyes";
import { mouthAt as catMouth } from "../../apps/client/src/boss-redesign/inkpurr-pot/muzzle";
import {
  BentPath,
  shownAt,
} from "../../apps/client/src/boss-redesign/kit/bent";
import { eyesAt as balloonEyes } from "../../apps/client/src/boss-redesign/lumiwick-balloon/eyes";
import { mouthAt as balloonMouth } from "../../apps/client/src/boss-redesign/lumiwick-balloon/mouth";
import { eyeOn } from "../../apps/client/src/boss-redesign/prismell-disco/eyes";
import { EYEBALL } from "../../apps/client/src/boss-redesign/prismell-disco/solids";
import {
  browLine,
  eyesIn as moonEyes,
} from "../../apps/client/src/boss-redesign/snoozaku-moon/features";

const HALF = 1,
  SIDE = 2;
const byX = (a: { at: { x: number } }, b: { at: { x: number } }) =>
  a.at.x - b.at.x;

describe("the bosses' turned faces", () => {
  it("shows both of Snoozaku's eyes until he looks away, apart and narrower", () => {
    const front = moonEyes(0);
    for (const view of [HALF, SIDE]) {
      const eyes = [...moonEyes(view)].sort(byX);
      expect(eyes, `view ${view}`).toHaveLength(2);
      const [near, far] = eyes;
      expect(far.at.x - far.w, `view ${view}`).toBeGreaterThan(
        near.at.x + near.w,
      );
      for (const eye of eyes) expect(eye.w).toBeLessThan(front[0].w);
    }
  });

  // The owner, 2 Jan 2027: the far eye belongs higher, on the line that runs
  // round his curved body. The irises' middles in the Blender render
  // (face-blender, the game's own camera); in front an iris lies 3.3 lower
  // than its eye's own middle.
  it("sets Snoozaku's eyes and brows on the line round his body", () => {
    const IRIS = 3.3,
      MODEL = {
        [HALF]: { near: [-8, -78.5], far: [59.5, -91] },
        [SIDE]: { near: [22.5, -79], far: [56.5, -98.2] },
      };
    for (const view of [HALF, SIDE] as const) {
      const [far, near] = moonEyes(view);
      for (const [eye, [x, y]] of [
        [near, MODEL[view].near],
        [far, MODEL[view].far],
      ] as const) {
        expect(Math.abs(eye.at.x - x), `view ${view}, x`).toBeLessThan(1.5);
        expect(Math.abs(eye.at.y + IRIS - y), `view ${view}, y`).toBeLessThan(
          1,
        );
      }
      const [nearBrow, farBrow] = ([-1, 1] as const).map(
        (side) => browLine(view, side, { down: 13, up: 0 })[1].y,
      );
      expect(nearBrow - farBrow, `view ${view}, brows`).toBeGreaterThan(8);
    }
  });

  it("draws an eye on both of Prismell's balls, whole, looking one way", () => {
    for (const view of [HALF, SIDE]) {
      const eyes = ([-1, 1] as const).map((side) => eyeOn(view, side)!);
      for (const eye of eyes) {
        expect(eye, `view ${view}`).toBeDefined();
        expect(eye.at.x).toBeGreaterThan(0);
        expect(eye.at.x + eye.w, `view ${view}`).toBeLessThanOrEqual(
          EYEBALL.x + 1,
        );
      }
      // As far round on their balls as each other, or they squint.
      expect(Math.abs(eyes[0].at.x - eyes[1].at.x)).toBeLessThan(2);
    }
  });

  it("carries Inkpurr's and Lumiwick's mouths round with their eyes", () => {
    for (const [mouth, name] of [
      [catMouth, "Inkpurr"],
      [balloonMouth, "Lumiwick"],
    ] as const) {
      expect(mouth(HALF).x, name).toBeGreaterThan(mouth(0).x + 15);
      expect(mouth(SIDE).x, name).toBeGreaterThan(mouth(HALF).x);
    }
    expect(balloonMouth(SIDE).y).toBeCloseTo(balloonMouth(0).y, 0);
    // From the side: one eye, nearer to us than the mouth on Inkpurr's snout.
    const [eye, ...more] = cat.eyesAt(SIDE);
    expect(more).toEqual([]);
    expect(eye.x).toBeLessThan(catMouth(SIDE).x);
    expect(balloonEyes(SIDE)).toHaveLength(1);
  });

  // Each eye and mouth where the Blender render has it, as the front face goes
  // round a body the camera looks down on (face-blender, in the head's units).
  it("carries Inkpurr's far eye up, on the line round his head", () => {
    const [near, far] = cat.eyesAt(HALF);
    expect(near.y - far.y).toBeGreaterThan(8);
    expect(near.y - far.y).toBeLessThan(11);
    expect(catMouth(SIDE).y).toBeLessThan(catMouth(0).y - 8);
  });

  it("keeps Cragmuff's far eye on his head", () => {
    const [far, near] = ram.eyesIn(HALF);
    expect(far.side).toBe(1);
    expect(far.w).toBeLessThan(near.w * 0.8);
    // Its lash would stand out past his cheek.
    expect(far.lashes).toEqual([]);
  });
});

describe("a flat drawing bent round a head", () => {
  const calls: [string, ...number[]][] = [];
  beforeAll(() => {
    class Path {
      moveTo = (...a: number[]) => calls.push(["move", ...a]);
      lineTo = (...a: number[]) => calls.push(["line", ...a]);
      quadraticCurveTo = (...a: number[]) => calls.push(["quad", ...a]);
      bezierCurveTo = (...a: number[]) => calls.push(["bezier", ...a]);
      closePath = () => calls.push(["close"]);
    }
    vi.stubGlobal("Path2D", Path);
  });

  it("is the plain path where nothing turns", () => {
    calls.length = 0;
    const p = new BentPath();
    p.moveTo(0, 1);
    p.quadraticCurveTo(2, 3, 4, 5);
    p.bezierCurveTo(1, 2, 3, 4, 5, 6);
    p.closePath();
    expect(calls).toEqual([
      ["move", 0, 1],
      ["quad", 2, 3, 4, 5],
      ["bezier", 1, 2, 3, 4, 5, 6],
      ["close"],
    ]);
  });

  it("ends each curve where the bend puts its end", () => {
    calls.length = 0;
    const bend = ({ x, y }: { x: number; y: number }) => ({
        x: x / 2,
        y: y + 1,
      }),
      p = new BentPath(bend);
    p.moveTo(0, 0);
    p.quadraticCurveTo(5, 5, 10, 0);
    p.lineTo(20, 4);
    expect(calls[0]).toEqual(["move", 0, 1]);
    expect(calls[14]).toEqual(["line", 5, 1]);
    expect(calls.at(-1)).toEqual(["line", 10, 5]);
    expect(shownAt(bend, { x: 3, y: 0 })).toBeCloseTo(0.5);
    expect(shownAt(undefined, { x: 3, y: 0 })).toBe(1);
  });
});
