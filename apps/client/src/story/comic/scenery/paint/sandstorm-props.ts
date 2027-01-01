/** What stands on Sandstorm Canyon's sand: dry grass, saguaros, a skull. */
import { css, hash01, hex, ink, pen, type Ctx, type RGB } from "./brush";
import { PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";

const CACTUS: RGB = hex("#5a7046");
const STRAW: RGB = hex("#b08f4f");
const BONE: RGB = hex("#e4d7bc");

/** A tuft of dry grass: blades from one root, bent by the wind to the right. */
export function tuft(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  light: PeaksLight,
) {
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + s * 0.3, y, s * 0.6, s * 0.09, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.4,
    s * 0.06,
  );
  const n = 13;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) - 0.5;
    const tall = s * (0.6 + hash01(i, seed) * 0.5) * (1 - Math.abs(u) * 0.6);
    const tip = [x + u * s * 1.3 + s * 0.22, y - tall] as const;
    const blade = () => {
      c.beginPath();
      c.moveTo(x + u * s * 0.2, y);
      c.quadraticCurveTo(x + u * s * 0.5, y - tall * 0.7, ...tip);
    };
    blade();
    ink(c, 3, 0.7);
    blade();
    c.lineWidth = pen(1.9);
    c.strokeStyle = css(
      aired(light, STRAW, 0.24 - u * 0.5 + hash01(i, seed + 1) * 0.1),
    );
    c.stroke();
  }
}

/** A saguaro, `h` tall: a ribbed trunk, two arms turned up. */
export function saguaro(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  light: PeaksLight,
  far = 0,
) {
  const w = h * 0.13;
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + w * 1.8, y, w * 2.6, w * 0.3, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.45 * (1 - far),
    w * 0.2,
  );
  // A limb: a line with round ends; its ribs follow it.
  const limb = (path: () => void, wide: number) => {
    path();
    c.lineCap = "round";
    c.lineJoin = "round";
    c.lineWidth = pen(wide / pen(1) + 4.4);
    c.strokeStyle = css(PEAKS.basaltDeep, 0.85 * (1 - far));
    c.stroke();
    const ribs = 5;
    for (let i = 0; i < ribs; i++) {
      const u = i / (ribs - 1);
      path();
      c.lineWidth = pen((wide / pen(1)) * (1 - u * 0.92));
      c.strokeStyle = css(aired(light, CACTUS, -0.42 + u * 0.72, far));
      c.save();
      c.translate(-wide * 0.2 * u, 0);
      c.stroke();
      c.restore();
    }
  };
  const arm = (e: -1 | 1, from: number, out: number, up: number) =>
    limb(() => {
      c.beginPath();
      c.moveTo(x, y - h * from);
      c.lineTo(x + e * out * 0.6, y - h * from);
      c.quadraticCurveTo(
        x + e * out,
        y - h * from,
        x + e * out,
        y - h * from - out * 0.4,
      );
      c.lineTo(x + e * out, y - h * up);
    }, w * 0.68);
  arm(-1, 0.4, h * 0.2, 0.68);
  arm(1, 0.5, h * 0.19, 0.8);
  limb(() => {
    c.beginPath();
    c.moveTo(x, y - w * 0.3);
    c.lineTo(x, y - h + w / 2);
  }, w);
  // Spines: pale ticks up the ribs.
  c.beginPath();
  for (let i = 0; i < h / 9; i++) {
    const sy = y - h * 0.06 - i * 8.4;
    for (const u of [-0.26, 0.04, 0.3]) {
      c.moveTo(x + u * w, sy + u * 9);
      c.lineTo(x + u * w + 3, sy + u * 9 - 3);
    }
  }
  c.lineWidth = pen(1.1);
  c.strokeStyle = css(aired(light, BONE, 0.1, far), 0.7);
  c.stroke();
}
