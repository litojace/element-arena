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
import { mouthAt as snailMouth } from "../../apps/client/src/boss-redesign/prismell-disco/mouth";
import { EYEBALL } from "../../apps/client/src/boss-redesign/prismell-disco/solids";
import {
  browLine,
  eyesIn as moonEyes,
  shutEyesIn as moonLids,
} from "../../apps/client/src/boss-redesign/snoozaku-moon/features";
import * as crab from "../../apps/client/src/boss-redesign/tidelotl-castle/face";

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

  // The owner, 2 Jan 2027: shut, the two pointed corners by his nose sit at
  // the same height.
  it("levels the inner corners of Snoozaku's shut eyes", () => {
    // How far a lid may be from its open eye: shutting, neither eye jumps.
    const NEAR = { [HALF]: 0, [SIDE]: 6 };
    for (const view of [HALF, SIDE] as const)
      for (const shut of ["asleep", "hurt"] as const) {
        const what = `view ${view}, ${shut}`,
          lids = moonLids(view, shut),
          [far, near] = lids;
        expect(far.tip.y, what).toBeCloseTo(near.tip.y, 5);
        expect(far.tip.x, what).toBeGreaterThan(near.tip.x);
        expect(far.at.y, what).toBeLessThan(near.at.y);
        for (const [i, open] of moonEyes(view).entries()) {
          expect(lids[i].at.x, what).toBe(open.at.x);
          expect(Math.abs(lids[i].at.y - open.at.y), what).toBeLessThanOrEqual(
            NEAR[view] + 1e-9,
          );
        }
      }
  });

  it("draws both of Prismell's eyes, each whole on its ball, looking one way", () => {
    for (const view of [HALF, SIDE]) {
      const [left, right] = ([-1, 1] as const).map((side) =>
        eyeOn(view, side)!,
      );
      // As far round on their balls as each other, or they squint.
      expect(left.on, `view ${view}`).toEqual(right.on);
      const { x, across } = left.on;
      expect(x).toBeGreaterThan(0);
      expect(x + left.eye.w * across.x, `view ${view}`).toBeLessThanOrEqual(
        EYEBALL.x + 1,
      );
    }
  });

  // The owner, 2 Jan 2027: the far eye's socket lines up with the near one's.
  it("keeps both eyes of a level head on one line", () => {
    const line = (eyes: { y: number }[], name: string) => {
      expect(eyes, name).toHaveLength(2);
      expect(eyes[0].y, name).toBeCloseTo(eyes[1].y, 1);
    };
    line(
      ram.eyesIn(HALF).map(({ on }) => on),
      "Cragmuff",
    );
    line(balloonEyes(HALF), "Lumiwick");
    line(
      crab.eyesIn(HALF).map(({ on }) => on),
      "Crabalot",
    );
  });

  // Middles in the Blender render of each head (face-blender), its face as far
  // round as the view takes it.
  it("sets each mouth where the head carries it", () => {
    const MODEL = {
      Lumiwick: { at: balloonMouth, half: 53.2, side: 76 },
      Prismell: { at: snailMouth, half: 16, side: 22.2 },
    };
    for (const [name, { at, half, side }] of Object.entries(MODEL)) {
      // Its lip's middle is nearer the far corner than its shape's middle is.
      expect(Math.abs(at(HALF).x - half), name).toBeLessThan(2);
      expect(Math.abs(at(SIDE).x - side), name).toBeLessThan(4);
    }
  });

  it("turns Crabalot's eyes with his mouth, and no wider than their balls", () => {
    for (const view of [HALF, SIDE])
      for (const { ball, on } of crab.eyesIn(view)) {
        expect(on.x, `view ${view}`).toBeGreaterThan(ball.x);
        expect(on.across.x, `view ${view}`).toBeLessThan(0.9);
      }
    expect(crab.eyesIn(SIDE)).toHaveLength(1);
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
    expect(far.on.across.x).toBeLessThan(near.on.across.x * 0.8);
    // Its lash would stand out past his cheek.
    expect(far.eye.lashes).toEqual([]);
    // From the side only a sliver of it would show.
    expect(ram.eyesIn(SIDE).map(({ side }) => side)).toEqual([-1]);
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
