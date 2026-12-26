import { describe, expect, it } from "vitest";
import {
  DEN_BOUNDS,
  DEN_ZOOM,
  FLOOR_Y,
  PHONE_VIEW,
  cameraTransform,
  denCamera,
  denView,
} from "../../apps/client/src/lobby-dens/camera";

/** Where a drawing point lands on screen under a camera (origin: bottom middle). */
function project(w: number, h: number, c: { z: number; dy: number }) {
  const s0 = Math.max(w / 1600, h / 720);
  return (x: number, y: number) => ({
    x: w / 2 + (x - 800) * s0 * c.z,
    y: h + c.dy + (y - 720) * s0 * c.z,
  });
}
/** The drawing's area the screen shows. */
function seen(w: number, h: number, c: { z: number; dy: number }) {
  const s0 = Math.max(w / 1600, h / 720);
  const s = s0 * c.z;
  return {
    x0: 800 - w / 2 / s,
    x1: 800 + w / 2 / s,
    y0: 720 - (h + c.dy) / s,
    y1: 720 - c.dy / s,
  };
}

// Feet as the Lobby measures them (lobby-floor-camera.spec.ts).
const SCREENS = [
  { w: 667, h: 375, feet: 238 },
  { w: 844, h: 390, feet: 249 },
  { w: 852, h: 393, feet: 251 },
  { w: 915, h: 412, feet: 262 },
  { w: 1440, h: 900, feet: 760 },
];

describe("the den's camera", () => {
  it("leaves the den as drawn alone or unmeasured", () => {
    expect(denCamera(852, 393, null, 1)).toEqual({ z: 1, dy: 0 });
    expect(denCamera(852, 393, 250, 1)).toEqual({ z: 1, dy: 0 });
    expect(denCamera(852, 393, null, 4)).toEqual({ z: 1, dy: 0 });
    expect(denCamera(0, 0, 250, 4)).toEqual({ z: 1, dy: 0 });
    expect(cameraTransform({ z: 1, dy: 0 })).toBe("");
  });

  for (const s of SCREENS)
    it(`stands a party's feet on the floor and shows only drawn room (${s.w}x${s.h})`, () => {
      let last = 1;
      for (const count of [2, 3, 4]) {
        const c = denCamera(s.w, s.h, s.feet, count);
        // Pulls back further as the party grows, never zooms in.
        expect(c.z).toBeLessThanOrEqual(last);
        expect(c.z).toBeGreaterThanOrEqual(DEN_ZOOM[count]);
        last = c.z;
        // The feet land on the floor line, in front of the wall (460) and
        // of the props standing at it (feet at 500 at most).
        const at = project(s.w, s.h, c);
        expect(Math.abs(at(800, FLOOR_Y).y - s.feet)).toBeLessThan(0.5);
        expect(at(800, 500).y).toBeLessThan(s.feet - 20);
        // Never past what each den draws.
        const v = seen(s.w, s.h, c);
        expect(v.x0).toBeGreaterThanOrEqual(DEN_BOUNDS.x0 - 0.5);
        expect(v.x1).toBeLessThanOrEqual(DEN_BOUNDS.x1 + 0.5);
        expect(v.y0).toBeGreaterThanOrEqual(DEN_BOUNDS.y0 - 0.5);
        expect(v.y1).toBeLessThanOrEqual(DEN_BOUNDS.y1 + 0.5);
      }
      expect(last).toBeLessThan(1);
    });

  it("zooms out less than it would where the drawing ends", () => {
    // A tall stage: the floor below the feet would run out at 0.8.
    const c = denCamera(1000, 700, 380, 4);
    const v = seen(1000, 700, c);
    expect(c.z).toBeGreaterThan(DEN_ZOOM[4]);
    expect(v.y1).toBeLessThanOrEqual(DEN_BOUNDS.y1 + 0.5);
  });

  it("tells what the stage shows of the den: its top edge and whole width (the dojo's petals)", () => {
    for (const s of SCREENS)
      for (const count of [1, 2, 3, 4]) {
        const c = denCamera(s.w, s.h, s.feet, count);
        const v = denView(s.w, s.h, c),
          want = seen(s.w, s.h, c);
        // The screen's own edges, where the drawing reaches them.
        expect(Math.abs(v.top - want.y0)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(v.left - want.x0)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(v.left + v.width - want.x1)).toBeLessThanOrEqual(1);
        // Projected back: the top edge on the screen's top, the sides on
        // its sides.
        const at = project(s.w, s.h, c);
        expect(Math.abs(at(v.left, v.top).y)).toBeLessThan(2);
        expect(Math.abs(at(v.left, v.top).x)).toBeLessThan(2);
        expect(Math.abs(at(v.left + v.width, v.top).x - s.w)).toBeLessThan(2);
      }
    // A party of four on a phone shows more of the room than one alone:
    // wider, and higher up on a desktop.
    const alone = denView(852, 393, denCamera(852, 393, 251, 1)),
      four = denView(852, 393, denCamera(852, 393, 251, 4));
    expect(four.width).toBeGreaterThan(alone.width + 300);
    const deskAlone = denView(1440, 900, denCamera(1440, 900, 760, 1)),
      deskFour = denView(1440, 900, denCamera(1440, 900, 760, 4));
    expect(deskFour.top).toBeLessThan(deskAlone.top - 100);
    // Never past what the den draws; unmeasured, a phone's view.
    const wide = denView(4000, 400, { z: 0.5, dy: -400 });
    expect(wide.left).toBeGreaterThanOrEqual(DEN_BOUNDS.x0);
    expect(wide.left + wide.width).toBeLessThanOrEqual(DEN_BOUNDS.x1);
    expect(wide.top).toBeGreaterThanOrEqual(DEN_BOUNDS.y0);
    expect(denView(0, 0, { z: 1, dy: 0 })).toEqual(PHONE_VIEW);
    // The party's span, px across the stage, comes back in drawing units:
    // the middle of the stage is x 800 at any camera.
    const c = denCamera(852, 393, 251, 4);
    const v = denView(852, 393, c, { l: 300, r: 552 });
    const at = project(852, 393, c);
    expect(Math.abs(at(v.laneLeft, 600).x - 300)).toBeLessThan(1.5);
    expect(Math.abs(at(v.laneRight, 600).x - 552)).toBeLessThan(1.5);
    expect(denView(852, 393, c, null).laneLeft).toBe(PHONE_VIEW.laneLeft);
  });
});
