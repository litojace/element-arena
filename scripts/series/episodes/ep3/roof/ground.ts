/**
 * The roof's floor: worn pavers, damp seams and puddles. It is partly
 * see-through, wetter where it is more so: the mirrored roof shines up
 * through it (roof.ts).
 */
import {
  clamp01,
  css,
  fbm,
  hash01,
  hex,
  mix,
  valueNoise,
  type RGB,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { newCanvas } from "../../../engine/paint";
import { CM } from "../../ep2/kitchen/surfaces";
import { ROOF } from "../roof-map";

/** One paver, cm. */
const PAVER = { w: 92, h: 80 } as const;
/** Pixels a cm. */
const DENSE = 2.6;

/** Puddles: middle and half sizes, in units. None where a paw is planted. From
 *  a low eye they are seen very flat: each is deep enough to hold a whole head
 *  or a lit window, never a sliver of one. */
const PUDDLES = [
  [-6.6, 1.25, 1.05, 0.62],
  [-3.1, 1.3, 1.1, 0.66],
  [-0.3, 1.5, 1.2, 0.72],
  [3.4, 1.35, 1.1, 0.66],
  [7.5, 1.3, 1.1, 0.66],
  [1.4, 3.4, 1.2, 0.4],
  [-5.2, 3.8, 1, 0.36],
  [6.2, 4, 1.2, 0.4],
] as const;
/** Over how thin a rim it gets deep: less is a softer shore. */
const SHORE = 2.4;
/** Over 0 inside a puddle, to 1 at its middle; its edge wanders. */
function inPuddle(x: number, y: number) {
  let most = 0;
  for (const [px, py, rx, ry] of PUDDLES) {
    const dx = (x - px) / rx,
      dy = (y - py) / ry,
      far = Math.hypot(dx, dy);
    if (far > 1.5) continue;
    const wander = (valueNoise(x * 4.2, y * 7, 31) - 0.5) * 0.6;
    most = Math.max(most, 1 - far + wander);
  }
  return clamp01(most * SHORE);
}

/** From `back` to `front`, in units. */
export function paintFloor(back: number, front: number) {
  const wide = (ROOF.x1 - ROOF.x0) * CM,
    deep = (front - back) * CM;
  const { canvas, c } = newCanvas(wide * DENSE, deep * DENSE);
  const image = c.createImageData(canvas.width, canvas.height);
  const cold = hex("#7d82a0"),
    dark = hex("#5c607e"),
    pale = hex("#a3a7c0"),
    seam = hex("#2c2b42"),
    moss = hex("#5b7052"),
    water = hex("#2b2c4c");
  // Slow noises once a few pixels: the eye can't tell, the clock can.
  const STEP = 4,
    across = Math.ceil(canvas.width / STEP) + 2;
  let above: Float32Array[] = [];
  const slow = (row: number) => {
    const cloud = new Float32Array(across),
      stain = new Float32Array(across),
      wet = new Float32Array(across);
    const y = back * CM + (row * STEP) / DENSE;
    for (let i = 0; i < across; i++) {
      const x = ROOF.x0 * CM + (i * STEP) / DENSE;
      cloud[i] = fbm(x / 60, y / 46, 11, 4);
      stain[i] = fbm(x / 130, y / 90, 23, 3);
      wet[i] = inPuddle(x / CM, y / CM);
    }
    return [cloud, stain, wet];
  };
  let below = slow(0);
  for (let py = 0; py < canvas.height; py++) {
    if (py % STEP === 0) {
      above = below;
      below = slow(py / STEP + 1);
    }
    const ky = (py % STEP) / STEP,
      y = back * CM + py / DENSE,
      row = Math.floor(y / PAVER.h),
      inRow = y - row * PAVER.h;
    for (let px = 0; px < canvas.width; px++) {
      const i = Math.floor(px / STEP),
        kx = (px % STEP) / STEP;
      const read = (k: number) => {
        const a = above[k],
          b = below[k];
        return (
          (a[i] + (a[i + 1] - a[i]) * kx) * (1 - ky) +
          (b[i] + (b[i + 1] - b[i]) * kx) * ky
        );
      };
      const x = ROOF.x0 * CM + px / DENSE,
        shifted = x + (row & 1) * PAVER.w * 0.5,
        col = Math.floor(shifted / PAVER.w),
        inCol = shifted - col * PAVER.w;
      const cloud = read(0),
        stain = read(1),
        wet = read(2),
        own = hash01(col, row),
        grit = hash01(px, py) - 0.5;
      const toSeam = Math.min(inCol, PAVER.w - inCol, inRow, PAVER.h - inRow);
      let color: RGB = mix(dark, cold, clamp01(own * 0.5 + cloud * 0.75));
      color = mix(color, pale, clamp01((cloud - 0.52) * 1.6) * 0.5);
      color = mix(
        color,
        [color[0] * 0.6, color[1] * 0.6, color[2] * 0.68],
        clamp01((stain - 0.5) * 3) * 0.55,
      );
      let alpha = 0.9 - 0.13 * clamp01((stain - 0.4) * 3);
      if (toSeam < 1.5)
        color = mix(seam, moss, clamp01((cloud - 0.55) * 5) * 0.6);
      else if (inRow < 3.4) color = mix(color, pale, 0.35);
      else if (PAVER.h - inRow < 3.4) color = mix(color, seam, 0.35);
      if (wet > 0) {
        color = mix(color, water, wet * 0.78);
        alpha += (0.42 - alpha) * wet;
        // The water's rim catches the sky.
        if (wet > 0.04 && wet < 0.3) color = mix(color, pale, 0.3);
      }
      const at = (py * canvas.width + px) * 4,
        light = 1 + grit * 0.1 * (1 - wet);
      for (let k = 0; k < 3; k++) image.data[at + k] = color[k] * light;
      image.data[at + 3] = alpha * 255;
    }
  }
  c.putImageData(image, 0, 0);
  // Cracks, and the painted yellow border of the court, worn away in places.
  c.scale(DENSE, DENSE);
  c.translate(-ROOF.x0 * CM, -back * CM);
  c.strokeStyle = css(seam, 0.6);
  c.lineWidth = 0.8;
  for (let n = 0; n < 26; n++) {
    let x = (ROOF.x0 + hash01(n, 3) * (ROOF.x1 - ROOF.x0)) * CM,
      y = (ROOF.back + 0.4 + hash01(n, 4) * 7) * CM;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += (hash01(n, k + 9) - 0.5) * 34;
      y += 5 + hash01(n, k + 19) * 12;
      c.lineTo(x, y);
    }
    c.stroke();
  }
  return canvas;
}

/** The puddles alone: `paint` gives each spot's color and how much of it
 *  there is, 0 to 1, by how deep in a puddle it is. */
function paintPuddles(
  dense: number,
  paint: (wet: number, x: number, y: number) => { color: RGB; alpha: number },
) {
  const wide = (ROOF.x1 - ROOF.x0) * CM,
    deep = (ROOF.front - ROOF.back) * CM,
    { canvas, c } = newCanvas(wide * dense, deep * dense),
    image = c.createImageData(canvas.width, canvas.height);
  for (let py = 0; py < canvas.height; py++)
    for (let px = 0; px < canvas.width; px++) {
      const x = ROOF.x0 + px / dense / CM,
        y = ROOF.back + py / dense / CM,
        wet = inPuddle(x, y);
      if (wet <= 0) continue;
      const { color, alpha } = paint(wet, x, y),
        at = (py * canvas.width + px) * 4;
      for (let k = 0; k < 3; k++) image.data[at + k] = color[k];
      image.data[at + 3] = alpha * 255;
    }
  c.putImageData(image, 0, 0);
  return canvas;
}
/** The morning in them: only what the water shows of the pale sky. */
export function paintPuddleSky() {
  const [far, near] = [hex("#b9afc3"), hex("#99a2c1")];
  return paintPuddles(0.8, (wet, x, y) => ({
    color: mix(far, near, clamp01(fbm(x * 1.6, y * 5, 57, 3) * 1.5 - 0.2)),
    alpha: (wet ** 1.5 * 140) / 255,
  }));
}
/** Where the water stands still, and mirrors as glass does. */
export const paintStillWater = () =>
  paintPuddles(1, (wet) => ({ color: hex("#ffffff"), alpha: wet }));
