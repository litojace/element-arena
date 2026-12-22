/**
 * The lantern festival's kiosk (chapter 6, after the first side stage): a
 * stall by the Wish Wall where the year's lanterns wait, taken down and
 * stood in rows on its counter and shelves, so not one wish is creased.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  trace,
  veil,
  type Ctx,
  type RGB,
} from "./brush";
import { fadeAcross, planksAt } from "./peaks-houses";
import {
  DAWN,
  PEAKS,
  ROOFS,
  aired,
  peaksShade,
  type PeaksLight,
} from "./peaks-light";
import { paperLantern } from "./peaks-props";
import type { ScenerySet } from "./scene-picture";

export const KIOSK = { w: 900, h: 760 } as const;
/** Where it stands in its picture. */
const X = 450,
  FOOT = 716;
/** Half the counter's width, its top, and the shelves over it. */
const HALF = 300,
  COUNTER = 508,
  SHELVES = [398, 292] as const;
const EAVE = 196;

/** A post or a rail, its grain along it. */
function timber(
  c: Ctx,
  b: { x: number; y: number; w: number; h: number },
  seed: number,
  light: PeaksLight,
  k = 0,
) {
  const { x, y, w, h } = b;
  const upright = h > w;
  const box = () => {
    c.beginPath();
    c.roundRect(x, y, w, h, 3);
  };
  box();
  grain(c, b, 1.2, (px, py) => {
    const [along, across] = upright ? [py - y, px - x] : [px - x, py - y];
    const wide = Math.min(w, h);
    const v = across / wide;
    const ring = fbm(along / 70, across / 3.4, seed, 3) - 0.5;
    // Lit along its top or its west face; the other side in its own shade.
    const turn = upright ? 0.3 - v * 0.62 : 0.34 - v * 0.7;
    return [...aired(light, PEAKS.woodLit, k + turn + ring * 0.62), 255];
  });
  box();
  ink(c, 2.4, 0.85);
}

/** A row of lanterns stood on a board at `y`, shoulder to shoulder. */
function row(
  c: Ctx,
  o: { y: number; n: number; s: number; half: number; seed: number },
  light: PeaksLight,
) {
  const { y, n, s, half, seed } = o;
  const at = Array.from({ length: n }, (_, i) => ({
    x: X - half + ((i + 0.5) / n) * half * 2 + (hash01(i, seed) - 0.5) * 7,
    s: s * (0.88 + hash01(i, seed + 1) * 0.18),
    i,
  }));
  peaksShade(
    c,
    (g) => {
      for (const l of at) {
        g.beginPath();
        g.ellipse(l.x + 7, y - 1, l.s * 0.3, 5, 0, 0, Math.PI * 2);
        g.fill();
      }
    },
    0.7,
    3,
  );
  for (const l of at) standing(c, l.x, y, l.s, seed * 9 + l.i, light);
}

/** One lantern stood on its foot, its cord slack over its shoulder. */
export function standing(
  c: Ctx,
  x: number,
  foot: number,
  s: number,
  seed: number,
  light: PeaksLight,
) {
  // Its body's foot, less the tassel, which lies out on the board.
  const y = foot - s * 0.915;
  c.save();
  c.beginPath();
  c.rect(x - s, y + s * 0.12, s * 2, s * 0.8);
  c.clip();
  paperLantern(c, x, y, s, seed, light);
  c.restore();
  const e = hash01(seed, 9) < 0.5 ? -1 : 1;
  c.beginPath();
  c.moveTo(x, y + s * 0.13);
  c.bezierCurveTo(
    x + e * s * 0.06,
    y - s * 0.02,
    x + e * s * 0.26,
    y + s * 0.02,
    x + e * s * 0.33,
    y + s * 0.3,
  );
  c.lineCap = "round";
  ink(c, 2.6, 0.8);
  c.lineWidth = pen(1.5);
  c.strokeStyle = css(aired(light, PEAKS.cord, 0.2));
  c.stroke();
}

/** The counter: a plank front, a thick top, its shade on the ground. */
function counter(c: Ctx, light: PeaksLight) {
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(X + 34, FOOT, HALF + 46, 20, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.62,
    9,
  );
  const front = () => {
    c.beginPath();
    c.rect(X - HALF, COUNTER, HALF * 2, FOOT - COUNTER);
  };
  front();
  grain(
    c,
    { x: X - HALF, y: COUNTER, w: HALF * 2, h: FOOT - COUNTER },
    1.3,
    (x, y) => {
      const v = (y - COUNTER) / (FOOT - COUNTER);
      // Ash has blown against its foot.
      const ash = clamp01((v - 0.84 - fbm(x / 60, 2, 21, 2) * 0.12) * 9);
      const wood = planksAt(
        x,
        y,
        50,
        22,
        PEAKS.wood,
        0.12 - ((x - X) / HALF) * 0.16 - clamp01(1 - v * 7) * 0.4 - v * 0.12,
        light,
        0,
      );
      return [...mix(wood, aired(light, PEAKS.ash, -0.1), ash * 0.6), 255];
    },
  );
  front();
  ink(c, 2.8, 0.88);
  timber(
    c,
    { x: X - HALF - 20, y: COUNTER - 16, w: HALF * 2 + 40, h: 24 },
    23,
    light,
    0.1,
  );
}

/** Back wall of slats, the shelves and what stands on them. */
function shelves(c: Ctx, light: PeaksLight) {
  c.beginPath();
  c.rect(X - HALF + 14, EAVE, HALF * 2 - 28, COUNTER - EAVE);
  grain(
    c,
    { x: X - HALF, y: EAVE, w: HALF * 2, h: COUNTER - EAVE },
    1.5,
    (x, y) => [
      ...planksAt(
        x,
        y,
        38,
        24,
        PEAKS.woodShade,
        -0.02 - clamp01(1 - (y - EAVE) / 120) * 0.42,
        light,
        0,
      ),
      255,
    ],
  );
  SHELVES.forEach((y, i) => {
    peaksShade(
      c,
      (g) => g.fillRect(X - HALF + 18, y + 12, HALF * 2 - 36, 16),
      0.6,
      5,
    );
    timber(
      c,
      { x: X - HALF + 12, y, w: HALF * 2 - 24, h: 13 },
      25 + i,
      light,
      -0.06,
    );
    row(
      c,
      { y: y + 2, n: 8 - (i ? 0 : 1), s: 88, half: 262, seed: 31 + i },
      light,
    );
  });
}

const posts = (c: Ctx, light: PeaksLight) => {
  for (const e of [-1, 1])
    timber(
      c,
      { x: X + e * (HALF - 4) - 14, y: EAVE - 10, w: 28, h: FOOT - EAVE + 10 },
      27 + e,
      light,
      e < 0 ? 0.08 : -0.12,
    );
};

/** A: a little hipped roof of the village's own glazed tiles. */
function tiledRoof(c: Ctx, light: PeaksLight) {
  const top = 46,
    out = HALF + 74,
    in_ = HALF - 96;
  const shape = () =>
    trace(c, [
      [X - in_, top],
      [X + in_, top],
      [X + out, EAVE + 6],
      [X - out, EAVE + 6],
    ]);
  shape();
  c.fillStyle = css(aired(light, ROOFS.plum, -0.45));
  c.fill();
  c.save();
  c.clip();
  const rows = 6;
  for (let r = 0; r < rows; r++) {
    const y0 = top + ((EAVE + 6 - top) * r) / rows,
      y1 = top + ((EAVE + 6 - top) * (r + 1)) / rows;
    const half = in_ + (out - in_) * ((r + 1) / rows);
    const n = 15;
    for (let i = -1; i <= n; i++) {
      const w = (half * 2) / n;
      const x = X - half + (i + 0.5 + (r % 2) * 0.5) * w;
      const own = hash01(i + 20, r + 41) - 0.5;
      const u = (x - X) / out;
      c.beginPath();
      c.moveTo(x - w / 2, y0 - 6);
      c.lineTo(x - w / 2, y1 - 6);
      c.quadraticCurveTo(x - w / 2, y1 + 7, x, y1 + 8);
      c.quadraticCurveTo(x + w / 2, y1 + 7, x + w / 2, y1 - 6);
      c.lineTo(x + w / 2, y0 - 6);
      c.closePath();
      const g = c.createLinearGradient(x - w / 2, y0, x + w / 2, y1);
      const k = 0.24 + own * 0.3 - u * 0.24;
      g.addColorStop(0, css(aired(light, ROOFS.plum, k + 0.12)));
      g.addColorStop(0.6, css(aired(light, ROOFS.plum, k - 0.12)));
      g.addColorStop(1, css(aired(light, ROOFS.plum, k - 0.36)));
      c.fillStyle = g;
      c.fill();
      ink(c, 1.7, 0.6);
      // Its glaze, along the upper west.
      c.beginPath();
      c.moveTo(x - w * 0.3, y1 - 14);
      c.lineTo(x - w * 0.3, y1 - 3);
      c.lineCap = "round";
      c.lineWidth = pen(3);
      c.strokeStyle = css(aired(light, PEAKS.waxLit, 0.4), 0.34);
      c.stroke();
    }
  }
  // Rows run up under the ridge into its shade.
  veil(c, X - out, out * 2, top, top + 40, light.shade, 0.36, 0);
  c.restore();
  shape();
  ink(c, 2.8, 0.88);
  timber(
    c,
    { x: X - in_ - 14, y: top - 10, w: in_ * 2 + 28, h: 20 },
    28,
    light,
    0.16,
  );
}

/** B: a cloth awning in the festival's red and cream, on the same posts. */
function awning(c: Ctx, light: PeaksLight) {
  const top = 74,
    out = HALF + 62,
    n = 10;
  const w = (out * 2) / n;
  const colours: RGB[] = [PEAKS.cord, PEAKS.paper];
  for (let i = 0; i < n; i++) {
    const x0 = X - out + i * w,
      x1 = x0 + w;
    const lean = (x: number) => X + (x - X) * 0.82;
    const panel = () => {
      c.beginPath();
      c.moveTo(lean(x0), top);
      c.lineTo(lean(x1), top);
      c.lineTo(x1, EAVE - 8);
      c.lineTo(x1, EAVE + 20);
      c.quadraticCurveTo((x0 + x1) / 2, EAVE + 52, x0, EAVE + 20);
      c.lineTo(x0, EAVE - 8);
      c.closePath();
    };
    panel();
    grain(
      c,
      { x: x0 - 30, y: top, w: w + 60, h: EAVE + 50 - top },
      1.4,
      (x, y) => {
        const v = (y - top) / (EAVE - 8 - top);
        // It sags between its battens; the valance hangs in its own shade.
        const u = (x - x0) / w;
        const sag = Math.sin(clamp01(u) * Math.PI);
        const weave = (fbm(x / 5, y / 5, 51, 2) - 0.5) * 0.12;
        const k =
          v < 1
            ? 0.42 - v * 0.2 - sag * 0.16 - ((x - X) / out) * 0.16
            : -0.02 - sag * 0.06 - ((x - X) / out) * 0.18;
        return [...aired(light, colours[i % 2], k + weave), 255];
      },
    );
    panel();
    ink(c, 2.2, 0.8);
  }
  c.beginPath();
  c.moveTo(X - out, EAVE - 8);
  c.lineTo(X + out, EAVE - 8);
  ink(c, 2, 0.55);
  timber(
    c,
    { x: X - out * 0.82 - 12, y: top - 12, w: out * 1.64 + 24, h: 17 },
    29,
    light,
    0.16,
  );
}

export function kiosk(c: Ctx, light: PeaksLight, roof: "tiles" | "cloth") {
  shelves(c, light);
  posts(c, light);
  // Under the roof, its shade falls on all of it.
  peaksShade(c, (g) => g.fillRect(X - HALF, EAVE, HALF * 2, 44), 0.5, 12);
  if (roof === "tiles") tiledRoof(c, light);
  else awning(c, light);
  counter(c, light);
  row(c, { y: COUNTER - 12, n: 6, s: 112, half: 272, seed: 33 }, light);
}

export const KIOSK_SET = {
  id: "festival-kiosk",
  pictures: {
    "festival-kiosk-a": { ...KIOSK, paint: (c) => kiosk(c, DAWN, "tiles") },
    "festival-kiosk-b": { ...KIOSK, paint: (c) => kiosk(c, DAWN, "cloth") },
  },
} satisfies ScenerySet;
void fadeAcross;
