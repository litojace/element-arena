/**
 * The lake's ice and the shore's snow, as one floor, painted for the part a
 * lens sees. Clear ice is partly see-through: what it mirrors, and what is
 * under it, shines up through it (lake.ts).
 */
import {
  clamp01,
  fbm,
  hash01,
  hex,
  mix,
  valueNoise,
  type RGB,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { newCanvas } from "../../../engine/paint";
import { CM } from "../../ep2/kitchen/surfaces";
import { BLACK_ICE, DARK_FROM, roughFrom, shoreAt } from "./map";
import { drawInIce } from "./in-ice";

/** A part of the floor, in units, and pixels a cm. */
export interface Part {
  across: readonly [number, number];
  deep: readonly [number, number];
  dense: number;
}
/** Clear ice where the map has none: its middle and its half sizes, in units. */
export interface Clearing {
  x: number;
  y: number;
  rx: number;
  ry: number;
}
/** How clear that is there, with a soft wet edge that wanders a little. */
function clearedAt(x: number, y: number, { rx, ry, ...at }: Clearing) {
  const off =
    Math.hypot((x - at.x) / rx, (y - at.y) / ry) +
    (fbm(x * 3, y * 3, 61, 3) - 0.5) * 0.22;
  return smooth(clamp01((1.04 - off) * 9));
}
const smooth = (k: number) => k * k * (3 - 2 * k);
/** How clear the ice is there: 0 white with frost, 1 black. */
export function clearAt(x: number, y: number) {
  let most = clamp01((x - DARK_FROM) / 3) * (1 - clamp01(x - roughFrom(y)));
  for (const it of BLACK_ICE) {
    const off = Math.hypot((x - it.x) / it.rx, (y - it.y) / it.ry);
    if (off < 1.6) most = Math.max(most, it.clear * clamp01((1.25 - off) * 2));
  }
  if (most <= 0) return 0;
  // Its edge wanders, and wind has left long tongues of snow over it.
  const drift = fbm(x * 0.55, y * 1.7, 13, 4);
  return smooth(clamp01(most * 1.5 - (drift - 0.3) * 1.5));
}

const COLORS = {
  black: hex("#123048"),
  teal: hex("#3f86a0"),
  frost: hex("#c4dcea"),
  snow: hex("#f4f8fd"),
  shade: hex("#93acd2"),
} as const;
/** How much of what is under it a spot hides. */
const HIDES = { clear: 0.34, frost: 0.985 } as const;

/** Slow noises, read once every few pixels. */
interface Slow {
  clear: number;
  cloud: number;
  drift: number;
  /** Units inside the snow; over the ice below 0. */
  ashore: number;
}
const slowAt = (x: number, y: number, melted?: Clearing): Slow => ({
  clear: Math.max(clearAt(x, y), melted ? clearedAt(x, y, melted) : 0),
  cloud: fbm(x * 1.3, y * 1.6, 27, 4),
  drift: fbm(x * 0.85 + y * 0.3, y * 1.25 - x * 0.15, 33, 5),
  ashore: shoreAt(y) - x + (fbm(x * 2.2, y * 2.2, 71, 3) - 0.5) * 0.24,
});
function iceColor({ clear, cloud, drift }: Slow, grit: number) {
  const body = mix(COLORS.black, COLORS.teal, clamp01(cloud * 1.2 - 0.3) * 0.6),
    rime = mix(COLORS.frost, COLORS.snow, clamp01((drift - 0.4) * 2.6));
  let color: RGB = mix(rime, body, clear);
  const blue = clamp01((cloud - 0.5) * 3) * (1 - clear);
  color = mix(color, COLORS.teal, blue * 0.34);
  color = mix(color, COLORS.snow, Math.max(0, grit) * 0.3 * (1 - clear));
  return {
    color,
    alpha: HIDES.frost + (HIDES.clear - HIDES.frost) * clear,
  };
}
function snowColor({ ashore, drift, cloud }: Slow, grit: number): RGB {
  // Light from the upper left: hollows and the lip toward the ice are blue.
  const lip = clamp01(1 - ashore / 0.3),
    hollow = clamp01((0.56 - drift) * 2.4) * 0.6 + (cloud - 0.5) * 0.3;
  const color = mix(COLORS.snow, COLORS.shade, clamp01(hollow + lip * 0.62));
  return mix(color, [255, 255, 255], Math.max(0, grit - 0.32) * 1.6);
}
const STEP = 4;
export function paintGround({ across, deep, dense }: Part, melted?: Clearing) {
  const [x0, x1] = across,
    [back, front] = deep,
    a = CM * dense,
    { canvas, c } = newCanvas((x1 - x0) * a, (front - back) * a),
    { width, height } = canvas,
    image = c.createImageData(width, height),
    cells = Math.ceil(width / STEP) + 2;
  const line = (row: number) =>
    Array.from({ length: cells }, (_, i) =>
      slowAt(x0 + (i * STEP) / a, back + (row * STEP) / a, melted),
    );
  let above: Slow[] = [],
    below = line(0);
  for (let py = 0; py < height; py++) {
    if (py % STEP === 0) {
      above = below;
      below = line(py / STEP + 1);
    }
    const ky = (py % STEP) / STEP;
    for (let px = 0; px < width; px++) {
      const i = Math.floor(px / STEP),
        kx = (px % STEP) / STEP,
        read = (what: keyof Slow) =>
          (above[i][what] * (1 - kx) + above[i + 1][what] * kx) * (1 - ky) +
          (below[i][what] * (1 - kx) + below[i + 1][what] * kx) * ky;
      const slow: Slow = {
        ...{ clear: read("clear"), cloud: read("cloud") },
        ...{ drift: read("drift"), ashore: read("ashore") },
      };
      const x = x0 + px / a,
        y = back + py / a,
        grit =
          (hash01(px, py) - 0.5) * 0.5 +
          (valueNoise(x * 62, y * 62, 5) - 0.5) * 0.9;
      const ice = iceColor(slow, grit);
      let { color, alpha } = ice;
      const snow = clamp01(slow.ashore * 26 + 0.5);
      if (snow > 0) {
        color = mix(color, snowColor(slow, grit), snow);
        alpha += (1 - alpha) * snow;
      } else if (slow.ashore > -0.3) {
        // The shade of the bank on the ice, and rime close to it.
        const near = 1 + slow.ashore / 0.3;
        color = mix(color, COLORS.shade, near * 0.5);
        alpha += (0.9 - alpha) * near;
      }
      const at = (py * width + px) * 4;
      for (let k = 0; k < 3; k++) image.data[at + k] = color[k];
      image.data[at + 3] = alpha * 255;
    }
  }
  c.putImageData(image, 0, 0);
  c.scale(a, a);
  c.translate(-x0, -back);
  drawInIce(c, { across, deep, dense });
  return canvas;
}
