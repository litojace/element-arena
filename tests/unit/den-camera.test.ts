import { describe, expect, it } from "vitest";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import {
  DEN_BOUNDS,
  DEN_ZOOM,
  PHONE_VIEW,
  STILL_CAMERA,
  cameraTransform,
  denCamera,
  denScale,
  denView,
  type DenCamera,
} from "../../apps/client/src/lobby-dens/camera";
import { DEN_FLOOR } from "../../apps/client/src/lobby-dens/floors";

type Screen = { w: number; h: number };
/** Where a drawing point lands on screen under a camera (origin: bottom middle). */
const project = ({ w, h }: Screen, c: DenCamera) => {
  const s = denScale(w, h) * c.z;
  return (x: number, y: number) => ({
    x: w / 2 + c.dx + (x - 800) * s,
    y: h + c.dy + (y - 720) * s,
  });
};
/** The drawing's area the screen shows. */
const seen = ({ w, h }: Screen, c: DenCamera) => {
  const s = denScale(w, h) * c.z;
  const at = (x: number, y: number) => ({
    x: 800 + (x - w / 2 - c.dx) / s,
    y: 720 + (y - h - c.dy) / s,
  });
  const from = at(0, 0),
    to = at(w, h);
  return { x0: from.x, x1: to.x, y0: from.y, y1: to.y };
};

// Feet as the Lobby measures them, one fighter's and a party's of four.
const SCREENS = [
  { w: 667, h: 375, alone: 278, feet: 238 },
  { w: 844, h: 390, alone: 292, feet: 249 },
  { w: 852, h: 393, alone: 288, feet: 251 },
  { w: 915, h: 412, alone: 313, feet: 262 },
  { w: 1024, h: 768, alone: 642, feet: 660 },
  { w: 1366, h: 1024, alone: 885, feet: 903 },
  { w: 1440, h: 900, alone: 761, feet: 777 },
  { w: 2560, h: 1080, alone: 941, feet: 945 },
];
/** The feet come up in even steps as the fighters shrink. */
const feetOf = (s: (typeof SCREENS)[number], count: number) =>
  s.alone + ((s.feet - s.alone) * (count - 1)) / 3;
const cameraFor = (
  s: (typeof SCREENS)[number],
  count: number,
  floor = DEN_FLOOR.club,
  x = s.w / 2,
) =>
  denCamera({ w: s.w, h: s.h, feet: { x, y: feetOf(s, count) }, count }, floor);

describe("the den's camera", () => {
  it("leaves the den as drawn until there is a stage to measure", () => {
    expect(
      denCamera({ w: 0, h: 0, feet: { x: 0, y: 0 }, count: 4 }, DEN_FLOOR.club),
    ).toEqual(STILL_CAMERA);
    expect(cameraTransform({ z: 0.8, dx: -4, dy: 12.5 })).toBe(
      "translate(-4px, 12.5px) scale(0.8)",
    );
  });

  for (const s of SCREENS)
    it(`puts the rug's middle under the party's feet, one to four, and shows only drawn room (${s.w}x${s.h})`, () => {
      for (const den of DEN_IDS)
        // The party's middle leans a little when a spot to invite is shown.
        for (const x of [s.w / 2, s.w / 2 - 0.06 * s.w, s.w / 2 + 0.06 * s.w]) {
          let last = 1;
          for (const count of [1, 2, 3, 4]) {
            const floor = DEN_FLOOR[den];
            const c = cameraFor(s, count, floor, x);
            // Pulls back further as the party grows, never zooms in.
            expect(c.z).toBeLessThanOrEqual(last);
            last = c.z;
            const at = project(s, c)(floor.x, floor.y);
            expect(Math.abs(at.x - x)).toBeLessThan(0.1);
            expect(Math.abs(at.y - feetOf(s, count))).toBeLessThan(0.1);
            // Never past what each den draws.
            const v = seen(s, c);
            expect(v.x0).toBeGreaterThanOrEqual(DEN_BOUNDS.x0 - 0.5);
            expect(v.x1).toBeLessThanOrEqual(DEN_BOUNDS.x1 + 0.5);
            expect(v.y0).toBeGreaterThanOrEqual(DEN_BOUNDS.y0 - 0.5);
            expect(v.y1).toBeLessThanOrEqual(DEN_BOUNDS.y1 + 0.5);
          }
          expect(last).toBeLessThan(0.83);
        }
    });

  it("alone on a phone stands back rather than cut the wall's top", () => {
    for (const s of SCREENS.slice(0, 4)) {
      const c = cameraFor(s, 1);
      expect(c.z).toBeLessThan(1);
      expect(c.z).toBeGreaterThan(DEN_ZOOM[4]);
      expect(Math.abs(seen(s, c).y0)).toBeLessThan(2);
    }
  });

  it("zooms out less than it would where the drawing ends", () => {
    // A tall stage: the floor below the feet would run out at 0.8.
    const s = { w: 1000, h: 700, alone: 380, feet: 380 };
    const c = cameraFor(s, 4);
    expect(c.z).toBeGreaterThan(DEN_ZOOM[4]);
    expect(seen(s, c).y1).toBeLessThanOrEqual(DEN_BOUNDS.y1 + 0.5);
  });

  it("tells what the stage shows of the den: its top edge and whole width (the dojo's petals)", () => {
    for (const s of SCREENS)
      for (const count of [1, 2, 3, 4]) {
        const c = cameraFor(s, count, DEN_FLOOR.dojo, s.w * 0.47);
        const v = denView(s.w, s.h, c),
          want = seen(s, c);
        expect(Math.abs(v.top - want.y0)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(v.left - want.x0)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(v.left + v.width - want.x1)).toBeLessThanOrEqual(1);
      }
    // Never past what the den draws; unmeasured, a phone's view.
    const wide = denView(4000, 400, { z: 0.5, dx: 0, dy: -400 });
    expect(wide.left).toBeGreaterThanOrEqual(DEN_BOUNDS.x0);
    expect(wide.left + wide.width).toBeLessThanOrEqual(DEN_BOUNDS.x1);
    expect(wide.top).toBeGreaterThanOrEqual(DEN_BOUNDS.y0);
    expect(denView(0, 0, STILL_CAMERA)).toEqual(PHONE_VIEW);
    // The party's span, px across the stage, comes back in drawing units.
    const s = SCREENS[2];
    const c = cameraFor(s, 3, DEN_FLOOR.dojo, 380);
    const v = denView(s.w, s.h, c, { l: 300, r: 552 });
    const at = project(s, c);
    expect(Math.abs(at(v.laneLeft, 600).x - 300)).toBeLessThan(1.5);
    expect(Math.abs(at(v.laneRight, 600).x - 552)).toBeLessThan(1.5);
    expect(denView(s.w, s.h, c, null).laneLeft).toBe(PHONE_VIEW.laneLeft);
  });
});
