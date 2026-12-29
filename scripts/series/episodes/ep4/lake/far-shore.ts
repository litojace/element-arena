/** What is behind the lake: snow peaks, wooded hills and a line of pines, each
 *  row further, paler and simpler. Painted flat in cm, foot down. */
import {
  clamp01,
  css,
  fbm,
  hex,
  mix,
  rng,
  valueNoise,
  type RGB,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { spruce } from "../../../props/spruce";
import { facingUs, painted } from "../../ep2/kitchen/surfaces";
import type { Lens } from "../../ep2/kitchen/lens";
import type { Piece } from "../../ep3/roof/pieces";
import { FAR } from "./map";

/** Units across every row, and pixels a unit: they are far and soft. */
const WIDE = 150,
  DENSE = 26;
const row = (tall: number, paint: (c: CanvasRenderingContext2D) => void) =>
  painted(WIDE, tall, DENSE, paint);

const PEAKS = { tall: 34, mean: 13 } as const;
/** How high the ridge is at `x`, in units. */
const ridge = (x: number, seed: number, mean: number, wide: number) => {
  const slow = fbm(x / wide, 3.1, seed, 3),
    // (Sharp tops: a noise folded at its middle.)
    fold = 1 - Math.abs(valueNoise(x / (wide * 0.42), 9.7, seed + 3) * 2 - 1);
  return mean * (0.25 + slow * 1.05 + fold * 0.55);
};
function paintPeaks() {
  return row(PEAKS.tall, (c) => {
    const { canvas } = c,
      image = c.createImageData(canvas.width, canvas.height),
      lit = hex("#eef4fb"),
      shade = hex("#8ba2c8"),
      rock = hex("#6d7fa6");
    for (let px = 0; px < canvas.width; px++) {
      const x = px / DENSE,
        top = ridge(x, 41, PEAKS.mean, 21);
      for (let py = 0; py < canvas.height; py++) {
        const up = PEAKS.tall - py / DENSE;
        if (up > top) continue;
        const deep = top - up;
        // Ribs run down from the ridge: one flank faces the light at the left.
        const rib = fbm(x / 1.9 + deep * 0.32, deep / 5.5, 57, 4),
          next = fbm((x + 0.35) / 1.9 + deep * 0.32, deep / 5.5, 57, 4),
          face = clamp01(0.5 + (rib - next) * 5.5);
        const bare = clamp01((fbm(x / 1.1, up / 0.8, 63, 3) - 0.55) * 5);
        let color: RGB = mix(shade, lit, face);
        color = mix(color, rock, bare * 0.55 * clamp01(deep / 3));
        const at = (py * canvas.width + px) * 4;
        for (let k = 0; k < 3; k++) image.data[at + k] = color[k];
        image.data[at + 3] = 255 * clamp01(deep * DENSE);
      }
    }
    c.putImageData(image, 0, 0);
  });
}
const HILLS = { tall: 15 } as const;
/** Hills with woods on them: each a crowd of small dark tips, snow between. */
function paintHills() {
  return row(HILLS.tall, (c) => {
    const r = rng(19),
      top = (x: number) => 0.8 * ridge(x, 88, 6.2, 26);
    c.fillStyle = "#b7c8e0";
    c.beginPath();
    c.moveTo(0, HILLS.tall);
    for (let x = 0; x <= WIDE; x += 0.25) c.lineTo(x, HILLS.tall - top(x));
    c.lineTo(WIDE, HILLS.tall);
    c.fill();
    const trees = Array.from({ length: 5200 }, () => {
      const x = r() * WIDE;
      return { x, up: top(x) * r() ** 0.8, tall: 0.55 + r() * 0.6, tone: r() };
    }).sort((a, b) => b.up - a.up);
    for (const { x, up, tall, tone } of trees) {
      if (fbm(x / 7, up / 3, 71, 3) < 0.45) continue;
      const y = HILLS.tall - up;
      c.fillStyle = css(mix(hex("#40597f"), hex("#6a83a8"), tone));
      c.beginPath();
      c.moveTo(x - tall * 0.24, y);
      c.lineTo(x, y - tall);
      c.lineTo(x + tall * 0.24, y);
      c.fill();
      c.fillStyle = "rgba(232,241,251,.55)";
      c.beginPath();
      c.moveTo(x - tall * 0.2, y - tall * 0.12);
      c.lineTo(x, y - tall);
      c.lineTo(x - tall * 0.02, y - tall * 0.3);
      c.fill();
    }
  });
}
const PINE_LINE = { tall: 9 } as const;
function paintPineLine() {
  return row(PINE_LINE.tall, (c) => {
    const r = rng(7);
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (let x = -1; x < WIDE + 1; x += 0.7 + r() * 1.5) {
      const tall = (2.6 + r() * 3.4) * (0.72 + 0.5 * fbm(x / 9, 1, 5, 2));
      spruce(
        c,
        {
          ...{ x: x * DENSE, y: PINE_LINE.tall * DENSE },
          ...{ tall: tall * DENSE, seed: Math.floor(r() * 1e6) },
        },
        {
          deep: mix(hex("#1f3a50"), hex("#33526b"), r()),
          lit: mix(hex("#8fabc6"), hex("#dbe7f3"), r()),
        },
      );
    }
    // Their feet stand in a low bank of snow.
    c.scale(DENSE, DENSE);
    c.fillStyle = "#dfe9f5";
    c.beginPath();
    c.moveTo(0, PINE_LINE.tall);
    for (let x = 0; x <= WIDE; x += 0.4)
      c.lineTo(x, PINE_LINE.tall - 0.22 - 0.36 * fbm(x / 3, 2, 31, 3));
    c.lineTo(WIDE, PINE_LINE.tall);
    c.fill();
  });
}
export interface FarShore {
  peaks: HTMLCanvasElement;
  hills: HTMLCanvasElement;
  pines: HTMLCanvasElement;
}
export const paintFarShore = (): FarShore => ({
  ...{ peaks: paintPeaks(), hills: paintHills(), pines: paintPineLine() },
});
/** Each with the haze before it, the furthest first. They follow the eye's side: so far
 *  away nothing moves against the sky. */
export function farRows(
  { eye }: Lens,
  art: FarShore,
): (Piece & { haze: number })[] {
  const at = (
    canvas: HTMLCanvasElement,
    y: number,
    tall: number,
    haze: number,
  ) => ({
    ...{ art: canvas, near: y, haze },
    corners: facingUs([eye.x - WIDE / 2, eye.x + WIDE / 2], y, [0, tall]),
  });
  return [
    at(art.peaks, FAR.peaks, PEAKS.tall, 0.46),
    at(art.hills, FAR.hills, HILLS.tall, 0.52),
    at(art.pines, FAR.pines, PINE_LINE.tall, 0.4),
  ];
}
