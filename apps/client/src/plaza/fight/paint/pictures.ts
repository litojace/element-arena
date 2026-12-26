/**
 * The close-up's pictures: what each is, how big, and how it is composed.
 * Painted lit from the left and saved mirrored (build.ts).
 */
import { HY, LAND_FOOT, VIEW } from "../scene-frame";
import { PIECES } from "../pieces";
import { asNight, blob, type Ctx } from "./brush";
import {
  clouds,
  daySky,
  land,
  nightSky,
  rowboat,
  type FarPlan,
} from "./far-side";
import { jetty, lily, nearReeds, nearStones } from "./near-side";
import { WATER_H, water } from "./water";

export type Time = "day" | "night";
type Canvas = HTMLCanvasElement;

function canvas(w: number, h: number, paint: (c: Ctx) => void) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d", { willReadFrequently: true });
  if (!c) throw new Error(`fishing-scene: no 2D context for ${w}×${h}`);
  paint(c);
  return cv;
}
const over = (w: number, h: number, ...layers: Canvas[]) =>
  canvas(w, h, (c) => layers.forEach((l) => c.drawImage(l, 0, 0)));

/** Where the rowboat floats, a little out from the bank. */
const BOAT = { x: 1110, y: 17, k: 0.95 } as const;
/** The boat stands in the water itself, so its reflection is its own. */
function boatMirrored(c: Ctx) {
  const boat = canvas(VIEW.w, 80, (b) => rowboat(b, BOAT.x, 60, BOAT.k));
  c.save();
  c.globalAlpha = 0.72;
  // Row by row down from its waterline: each shows the boat's row as far
  // above it, a little aside, as the ripples break it.
  for (let y = 0; y < 52; y += 2) {
    c.globalAlpha = 0.72 - (y / 52) * 0.3;
    c.drawImage(
      boat,
      0,
      58 - y,
      VIEW.w,
      2,
      Math.sin(y * 1.1) * (0.6 + y * 0.07),
      BOAT.y + y,
      VIEW.w,
      2.2,
    );
  }
  c.restore();
}

/** The far side in both lights: sky, land and the water that mirrors them. */
export function paintFar(plan: FarPlan): Record<string, Canvas> {
  const out: Record<string, Canvas> = {};
  const far = canvas(VIEW.w, HY + LAND_FOOT, (c) => {
    land(c, plan);
    rowboat(c, BOAT.x, HY + BOAT.y, BOAT.k);
  });
  for (const time of ["day", "night"] as const) {
    const sky = canvas(VIEW.w, HY, time === "day" ? daySky : nightSky);
    const stand = over(far.width, far.height, far);
    if (time === "night") asNight(stand);
    out[`sky-${time}`] = sky;
    out[`land-${time}`] = stand;
    // The water by day mirrors the day; by night, the same water darkened
    // over the night's own mirror.
    out[`water-${time}`] = canvas(VIEW.w, WATER_H, (c) => {
      water(
        c,
        over(
          VIEW.w,
          HY,
          time === "day" ? sky : canvas(VIEW.w, HY, daySky),
          far,
        ),
      );
      boatMirrored(c);
    });
    if (time === "night") {
      asNight(out["water-night"], 0.12);
      // The paler sky low over the hills, in the water below them.
      blob(
        out["water-night"].getContext("2d")!,
        VIEW.w / 2,
        200,
        VIEW.w * 0.6,
        220,
        [96, 136, 200],
        0.16,
      );
    }
  }
  return out;
}

/** The near pieces, by day; the build makes each one's night. */
export const NEAR: Record<
  keyof typeof PIECES,
  (c: Ctx, w: number, h: number) => void
> = {
  stones: (c, w, h) => nearStones(c, w, h, 3),
  reeds: (c, w, h) => nearReeds(c, w, h, 4),
  jetty,
  lily: (c, w, h) => lily(c, w / 2, h * 0.62, w * 0.46, 0.5, true),
  pad: (c, w, h) => lily(c, w / 2, h * 0.5, w * 0.46, 2.5, false),
  clouds,
};

export { canvas };
