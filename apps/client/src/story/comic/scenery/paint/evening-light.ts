/**
 * The light of a fine evening over Coilworks (chapter 7, Superpup's memory):
 * what the town's painters draw for a stormy night, seen again under a low
 * sun, with the long shades that sun throws toward the eye.
 */
import { css, clamp01, mix, type Ctx, type RGB } from "./brush";

/** How an evening turns night's colours: by how light each one is. */
export interface EveningGrade {
  /** What the darkest, the middle and the lightest turn toward. */
  shade: RGB;
  body: RGB;
  lit: RGB;
  /** How far: 0 the night's own colour, 1 the evening's alone. */
  strength: number;
  /** How much lighter everything is than at night. */
  gain: number;
}

/** A canvas the size of `c`'s, drawing in the same units. */
function sheetLike(c: Ctx): Ctx {
  const sheet = document.createElement("canvas");
  sheet.width = c.canvas.width;
  sheet.height = c.canvas.height;
  const s = sheet.getContext("2d", { willReadFrequently: true });
  if (!s) throw new Error("evening-light: no 2D context for a sheet");
  s.setTransform(c.getTransform());
  return s;
}

/** Lay a sheet over `c`, pixel on pixel, and let its memory go. */
function lay(c: Ctx, s: Ctx, a = 1) {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = a;
  c.drawImage(s.canvas, 0, 0);
  c.restore();
  s.canvas.width = s.canvas.height = 0;
}

/** What `paint` draws, its colours turned to the evening's. */
export function inEvening(
  c: Ctx,
  { shade, body, lit, strength, gain }: EveningGrade,
  paint: (c: Ctx) => void,
) {
  const s = sheetLike(c);
  paint(s);
  const { width: w, height: h } = s.canvas;
  const picture = s.getImageData(0, 0, w, h);
  const d = picture.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const from: RGB = [d[i] * gain, d[i + 1] * gain, d[i + 2] * gain];
    const light = clamp01(
      (from[0] * 0.3 + from[1] * 0.59 + from[2] * 0.11) / 255,
    );
    const to =
      light < 0.5
        ? mix(shade, body, light * 2)
        : mix(body, lit, (light - 0.5) * 2);
    const [r, g, b] = mix(from, to, strength);
    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
  }
  s.putImageData(picture, 0, 0);
  lay(c, s);
}

/** Where the low sun stands in the frame, behind everything. */
export interface LowSun {
  x: number;
  y: number;
}

/**
 * The long shades of things standing on one line of ground: each thing's own
 * outline, laid down toward the eye and away from the sun behind it.
 */
export function longShades(
  c: Ctx,
  sun: LowSun,
  things: readonly { x: number; foot: number; draw: (c: Ctx) => void }[],
  { long, dark, col }: { long: number; dark: number; col: RGB },
) {
  const all = sheetLike(c);
  const unit = all.getTransform();
  for (const { x, foot, draw } of things) {
    const one = sheetLike(c);
    draw(one);
    // A point `h` over the foot lands `h * long` nearer, and that much
    // further from the sun's own line.
    const slant = ((x - sun.x) / Math.max(1, foot - sun.y)) * long;
    all.setTransform(
      unit.multiply(
        new DOMMatrix([1, 0, -slant, -long, foot * slant, foot * (1 + long)]),
      ),
    );
    all.drawImage(
      one.canvas,
      0,
      0,
      one.canvas.width / unit.a,
      one.canvas.height / unit.d,
    );
    one.canvas.width = one.canvas.height = 0;
  }
  all.setTransform(1, 0, 0, 1, 0, 0);
  all.globalCompositeOperation = "source-in";
  all.fillStyle = css(col);
  all.fillRect(0, 0, all.canvas.width, all.canvas.height);
  c.save();
  c.filter = "blur(4px)";
  lay(c, all, dark);
  c.restore();
}
