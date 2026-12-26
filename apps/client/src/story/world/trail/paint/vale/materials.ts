/**
 * The materials trail props are built from, in the Vale's light (a low sun
 * in the west: lit faces look left, shade falls east; docs/story-scenery.md,
 * "The look"): fitted stone in courses with moss low in its joints,
 * weathered planks with their grain, knots and gaps, red rock in beds with
 * varnish streaks, and amber crystals. Each takes `haze`, how much of the
 * air lies between it and the eye (trail-camera.ts).
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hazed,
  ink,
  mix,
  pen,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";

export type Pts = readonly (readonly [number, number])[];

const boxOf = (pts: Pts, pad = 2) => {
  const xs = pts.map(([x]) => x);
  const ys = pts.map(([, y]) => y);
  return {
    x: Math.min(...xs) - pad,
    y: Math.min(...ys) - pad,
    w: Math.max(...xs) - Math.min(...xs) + pad * 2,
    h: Math.max(...ys) - Math.min(...ys) + pad * 2,
  };
};
const px = (col: RGB) => [...col, 255] as [number, number, number, number];

/**
 * A face of fitted stone: blocks in courses, each a touch different,
 * mortar joints, lit as it turns to the west (`lit` 0..1), moss low in the
 * joints.
 */
export function stoneFace(
  c: Ctx,
  pts: Pts,
  o: { seed: number; lit: number; course?: number; base?: RGB; haze?: number },
) {
  const box = boxOf(pts);
  const course = o.course ?? 16;
  const base = o.base ?? VALE.stone;
  const haze = o.haze ?? 0;
  trace(c, pts);
  c.fillStyle = css(hazed(base, haze, VALE.haze));
  c.fill();
  trace(c, pts);
  grain(c, box, 1.5, (x, y) => {
    const row = Math.floor(y / course);
    const off = (row % 2) * course * 0.9;
    const block = Math.floor((x + off) / (course * 1.8));
    const bx = (x + off) % (course * 1.8);
    const by = y % course;
    let col = tone(base, (o.lit - 0.5) * 0.5);
    col = tone(col, (valueNoise(block, row, o.seed) - 0.5) * 0.22);
    col = tone(col, (fbm(x / 7, y / 7, o.seed + 3, 3) - 0.5) * 0.18);
    if (by < 1.6 || bx < 1.6) {
      col = tone(col, -0.32);
      if (y > box.y + box.h * 0.6 && fbm(x / 30, y / 30, o.seed + 7, 2) > 0.55)
        col = mix(col, VALE.moss, 0.6);
    }
    return px(hazed(col, haze, VALE.haze));
  });
  trace(c, pts);
  ink(c, 2.4);
}

/** Weathered planks across `pts`: grain, a knot now and then, the gaps. */
export function planks(
  c: Ctx,
  pts: Pts,
  o: { seed: number; vertical?: boolean; base?: RGB; haze?: number },
) {
  const box = boxOf(pts, 0);
  const base = o.base ?? VALE.wood;
  const haze = o.haze ?? 0;
  trace(c, pts);
  c.fillStyle = css(hazed(base, haze, VALE.haze));
  c.fill();
  trace(c, pts);
  grain(c, box, 1, (x, y) => {
    const along = o.vertical ? y : x;
    const across = (o.vertical ? x - box.x : y - box.y) + 0.001;
    const board = Math.floor(across / 9);
    let col = tone(base, (valueNoise(board, 0, o.seed) - 0.5) * 0.3);
    col = tone(
      col,
      (fbm(along / 40, across / 2.2, o.seed + board, 3) - 0.5) * 0.35,
    );
    if (valueNoise(along / 26, board * 3.1, o.seed + 9) > 0.86)
      col = tone(col, -0.3);
    if (across % 9 < 1.2) col = tone(col, -0.45);
    return px(hazed(col, haze, VALE.haze));
  });
  trace(c, pts);
  ink(c, 2.2);
}

/**
 * Red rock in beds: lit on its west face, in shade on its east, bands of
 * lighter and darker rock, joints with dark varnish streaks below them.
 * `ridge(x)` is the face's top line, `split` where its west face turns to
 * the east one.
 */
export function redRock(
  c: Ctx,
  pts: Pts,
  o: { seed: number; haze?: number; split?: number },
) {
  const box = boxOf(pts);
  const haze = o.haze ?? 0;
  const split = o.split ?? box.x + box.w * 0.45;
  trace(c, pts);
  c.fillStyle = css(hazed(VALE.rockMid, haze, VALE.haze));
  c.fill();
  trace(c, pts);
  grain(c, box, 1.5, (x, y) => {
    const v = (y - box.y) / box.h;
    const lit = x < split + (fbm(y / 40, 0, o.seed, 2) - 0.5) * 18;
    let col = lit ? VALE.rockLit : VALE.rockShade;
    col = mix(col, VALE.rockDeep, clamp01(v - 0.6) * 0.5);
    const bed = Math.sin((y + (fbm(x / 120, 0, o.seed, 2) - 0.5) * 20) / 9);
    col = tone(col, bed * 0.07);
    if (bed > 0.85) col = mix(col, VALE.rockBand, 0.3);
    // Joints, and the varnish streaks run down from them.
    if (fbm(x / 12, y / 90, o.seed + 2, 2) > 0.64) col = tone(col, -0.26);
    col = tone(col, (fbm(x / 6, y / 6, o.seed + 4, 2) - 0.5) * 0.16);
    // Its foot in the haze more than its top: air gathers low.
    return px(hazed(col, haze * (0.7 + v * 0.5), VALE.haze));
  });
  // The beds drawn in: thin dark lines across the face, gently wavy, and a
  // lit band under its cap where the morning catches the top.
  c.save();
  trace(c, pts);
  c.clip();
  const beds = Math.max(3, Math.round(box.h / 22));
  for (let b = 1; b < beds; b++) {
    const by = box.y + (box.h * b) / beds;
    c.beginPath();
    for (let x = box.x; x <= box.x + box.w; x += 6) {
      const wy = by + (fbm(x / 60, b, o.seed + 11, 2) - 0.5) * 8;
      if (x === box.x) c.moveTo(x, wy);
      else c.lineTo(x, wy);
    }
    c.lineWidth = pen(2);
    c.strokeStyle = css(hazed(VALE.rockDeep, haze, VALE.haze), 0.45);
    c.stroke();
  }
  c.fillStyle = css(hazed(VALE.rockBand, haze, VALE.haze), 0.55);
  c.fillRect(box.x, box.y, box.w, Math.max(3, box.h * 0.08));
  c.restore();
  trace(c, pts);
  ink(c, 2.6);
}

/** Amber crystals growing from (x, y): faceted, lit west. */
export function amber(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  haze = 0,
) {
  const col = hazed(VALE.amber, haze, VALE.haze);
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * s * 0.55;
    const h = s * (0.9 + valueNoise(i, seed, 5) * 0.9) * (i === 1 ? 1.4 : 1);
    const lean = (i - 1) * 0.25;
    const w = s * 0.26;
    const tip: [number, number] = [x + dx + Math.sin(lean) * h, y - h];
    const body: Pts = [
      [x + dx - w, y],
      [tip[0] - w * 0.9, tip[1] + w * 1.2],
      tip,
      [tip[0] + w * 0.9, tip[1] + w * 1.2],
      [x + dx + w, y],
    ];
    trace(c, body);
    c.fillStyle = css(col);
    c.fill();
    trace(c, [body[0], body[1], body[2], [x + dx, y]]);
    c.fillStyle = css(tone(col, 0.4), 0.85);
    c.fill();
    trace(c, body);
    ink(c, 1.8);
  }
}
