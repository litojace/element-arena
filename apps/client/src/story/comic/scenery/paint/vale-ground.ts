/**
 * The Vale's ground (docs/story-scenery.md): rolling hills of woolly pale
 * grass under the far land, the plain, the packed-sand road east with its
 * ruts, prints and pebbles, the verge in front of it, and the near tuft
 * that frames the opening shot (03-chapter-1.md, panel 1).
 */
import { FRAME, HORIZON, ROAD_BOTTOM, ROAD_TOP } from "../vale-frame";
import {
  clamp01,
  css,
  fbm,
  grain,
  hazed,
  ink,
  mix,
  rng,
  tone,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";
import { pebble } from "./vale-props";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
export const RT = H * ROAD_TOP;
export const RB = H * ROAD_BOTTOM;

/** One hill of a row: its centre, half its width, how high it rises. */
export interface Hill {
  x: number;
  w: number;
  h: number;
}

/** Where a row of overlapping hills tops out at x (the highest one there). */
export const rowTop = (base: number, row: readonly Hill[]) => (x: number) => {
  let top = base;
  for (const { x: cx, w, h } of row) {
    const u = (x - cx) / w;
    if (Math.abs(u) < 1)
      top = Math.min(top, base - h * Math.cos((u * Math.PI) / 2) ** 1.4);
  }
  return top;
};

/** A row of hills: `n` of them, seeded, from x 0 to the frame's width. */
export function hillsOf(n: number, seed: number, h: number): Hill[] {
  const r = rng(seed);
  const out: Hill[] = [];
  for (let i = 0; i < n; i++)
    out.push({
      x: ((i + 0.5 + (r() - 0.5) * 0.6) / n) * W,
      w: (W / n) * (0.75 + r() * 0.7),
      h: h * (0.55 + r() * 0.6),
    });
  return out;
}

/**
 * Woolly grass, per texel: soft clumps in rows (the Vale's "len", wool),
 * lighter tips, greener in the hollows. `fine` sets the clumps' size
 * (smaller with distance), `far` pales it toward the haze.
 */
export function grassAt(
  x: number,
  y: number,
  seed: number,
  fine: number,
  far: number,
  base: RGB = VALE.grass,
): RGB {
  const rows = fbm(x / (fine * 2.4), y / (fine * 0.8), seed, 4);
  const detail = fbm(
    (x * 0.8 + y * 0.6) / (fine * 0.6),
    (y * 0.8 - x * 0.6) / (fine * 0.6),
    seed + 1,
    3,
  );
  const v = rows * 0.62 + detail * 0.38;
  const patch = fbm(x / 340, y / 120, seed + 3, 3);
  let col = mix(base, VALE.grassGreen, clamp01((patch - 0.48) * 1.8));
  col = tone(col, (v - 0.5) * 0.7);
  return hazed(col, far, VALE.haze);
}

/**
 * A row of hills from their tops down to `to`: woolly grass, each slope lit
 * where it faces the low western sun and in shade where it turns east, the
 * crest catching the light, the hollows between the hills darker.
 */
export function hillRow(
  c: Ctx,
  base: number,
  row: readonly Hill[],
  to: number,
  seed: number,
  far: number,
  fine: number,
) {
  const top = rowTop(base, row);
  const outline = () => {
    c.beginPath();
    c.moveTo(0, to);
    for (let x = 0; x <= W + 4; x += 4) c.lineTo(x, top(x));
    c.lineTo(W, to);
    c.closePath();
  };
  outline();
  c.fillStyle = css(hazed(VALE.hillMid, far, VALE.haze));
  c.fill();
  outline();
  const highest = Math.min(...row.map((hl) => base - hl.h)) - 4;
  grain(c, { x: 0, y: highest, w: W, h: to - highest }, 2, (x, y) => {
    const t = top(x);
    const slope = top(x + 10) - top(x - 10);
    const below = y - t;
    const face = clamp01(0.5 - slope * 0.035);
    const light =
      (face - 0.5) * 0.55 * Math.exp(-below / 90) +
      clamp01(1 - below / 10) * 0.16 -
      clamp01((below - 30) / 120) * 0.1;
    const col = tone(grassAt(x, y, seed, fine, 0, VALE.hillFar), light);
    return [...hazed(col, far, VALE.haze), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
  return top;
}

/**
 * Grass blades in tufts at random over a band, never on the road: fine
 * filled slivers, a dark one behind and lit ones in front.
 */
export function tufts(
  c: Ctx,
  y0: number,
  y1: number,
  n: number,
  seed: number,
  size: number,
  far = 0,
) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W,
      y = y0 + r() * (y1 - y0);
    if (y > RT + 6 && y < RB - 6) continue;
    const near = clamp01((y - HY) / (H - HY));
    const len = size * (0.4 + near * 0.8) * (0.6 + r() * 0.7);
    const blades = 3 + Math.floor(r() * 4);
    const hue = r();
    for (let b = 0; b < blades; b++) {
      const lean =
        (b / Math.max(1, blades - 1) - 0.5) * 0.9 + (r() - 0.5) * 0.35 + 0.12;
      const base =
        hue < 0.3 ? VALE.grassGreen : hue < 0.75 ? VALE.grass : VALE.grassLit;
      const col = hazed(
        tone(base, b === 0 ? -0.35 : (r() - 0.3) * 0.35),
        far,
        VALE.haze,
      );
      const tipX = x + Math.sin(lean) * len,
        tipY = y - Math.cos(lean) * len;
      const foot = Math.max(0.7, len * 0.06);
      c.beginPath();
      c.moveTo(x - foot, y);
      c.quadraticCurveTo(
        x + (tipX - x) * 0.25 - foot * 0.3,
        y - len * 0.6,
        tipX,
        tipY,
      );
      c.quadraticCurveTo(
        x + (tipX - x) * 0.25 + foot * 0.3,
        y - len * 0.6,
        x + foot,
        y,
      );
      c.closePath();
      c.fillStyle = css(col, 0.92);
      c.fill();
    }
  }
}

/** The road's edge at x, top or bottom: worn, never a ruled line. */
const edge = (x: number, at: number, seed: number) =>
  at + (fbm(x / 90, at, seed, 3) - 0.5) * 14;

/**
 * The road east: packed sand, paler where feet and wheels have worn it,
 * two cart ruts, paw prints wandering east, pebbles with their shade,
 * grass spilling over both edges.
 */
export function road(c: Ctx) {
  const outline = () => {
    c.beginPath();
    for (let x = 0; x <= W + 6; x += 6)
      x ? c.lineTo(x, edge(x, RT, 1)) : c.moveTo(x, edge(x, RT, 1));
    for (let x = W + 6; x >= 0; x -= 6) c.lineTo(x, edge(x, RB, 2));
    c.closePath();
  };
  outline();
  c.fillStyle = css(VALE.road);
  c.fill();
  outline();
  const ruts = [RT + (RB - RT) * 0.3, RT + (RB - RT) * 0.7];
  grain(c, { x: 0, y: RT - 12, w: W, h: RB - RT + 24 }, 1.5, (x, y) => {
    const v = (y - RT) / (RB - RT);
    // Worn paler down the middle where feet go, sun on the packed sand.
    let col = mix(
      VALE.road,
      VALE.roadLit,
      clamp01(0.7 - Math.abs(v - 0.5) * 1.6),
    );
    for (const ry of ruts) {
      const off = y - ry - (fbm(x / 300, ry, 5, 2) - 0.5) * 8;
      const d = Math.abs(off);
      // Each rut a soft trough: shade on its north wall, light on its south.
      if (d < 9) col = mix(col, VALE.roadRut, (1 - d / 9) ** 1.5 * 0.7);
      if (off > 4 && off < 10) col = tone(col, 0.1);
      if (off < -9 && off > -13) col = tone(col, -0.08);
    }
    // Sand and grit at three sizes.
    col = tone(col, (fbm(x / 60, y / 14, 11, 3) - 0.5) * 0.3);
    col = tone(col, (fbm(x / 9, y / 4, 12, 2) - 0.5) * 0.2);
    col = tone(col, (valueNoise(x / 1.6, y / 1.6, 13) - 0.5) * 0.22);
    // Darker toward the edges, where grass and grit gather.
    col = tone(col, -clamp01(Math.abs(v - 0.5) * 2 - 0.7) * 0.7);
    return [...col, 255] as [number, number, number, number];
  });
  // A soft darker line where the road meets the grass.
  outline();
  ink(c, 1.4, 0.25);
  prints(c);
  const r = rng(17);
  for (let i = 0; i < 90; i++) {
    const x = r() * W,
      y = RT + 8 + r() * (RB - RT - 16);
    pebble(c, x, y, 1.6 + r() * 3.2, 400 + i);
  }
}

/**
 * Paw prints wandering east along the road (someone came this way): a
 * pad and four toes ahead of it, pressed into the sand, squashed by the
 * low view, left and right in turn.
 */
function prints(c: Ctx) {
  const r = rng(29);
  const lane = RT + (RB - RT) * 0.5;
  const press = (x: number, y: number, s: number) => {
    // The pressed hollow's shade, then its lit far rim.
    c.fillStyle = css(VALE.roadRut, 0.6);
    c.beginPath();
    c.ellipse(x, y, s, s * 0.42, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = css(VALE.roadLit, 0.7);
    c.beginPath();
    c.ellipse(x + s * 0.15, y + s * 0.3, s * 0.8, s * 0.14, 0, 0, Math.PI * 2);
    c.fill();
  };
  for (let x = 40, k = 0; x < W; x += 34 + r() * 8, k++) {
    // The trail comes and goes, as prints do on packed sand.
    if (fbm(x / 500, 0, 37, 2) < 0.45) continue;
    const y = lane + (k % 2 ? 7 : -7) + (fbm(x / 600, 0, 31, 2) - 0.5) * 40;
    press(x, y, 5);
    for (let t = 0; t < 4; t++) press(x + 6.5, y + (t - 1.5) * 2.6, 1.7);
  }
}

/**
 * The plain from `from` down to the frame's foot: woolly grass, its clumps
 * bigger and its colour deeper nearer the eye, paler toward the hills. A
 * place with no road is one `meadow` right to the foot: it deepens
 * gradually and melts into the hills behind, with no strip across it.
 */
export function plain(c: Ctx, from: number, meadow = false) {
  if (!meadow) {
    c.fillStyle = css(VALE.grass);
    c.fillRect(0, from, W, H - from);
  }
  c.beginPath();
  c.rect(0, from, W, H - from);
  grain(c, { x: 0, y: from, w: W, h: H - from }, 2, (x, y) => {
    const near = clamp01((y - from) / (H - from));
    const fine = 5 + near * 18;
    let col = grassAt(x, y, 23, fine, clamp01(0.22 - near * 0.4));
    // The verge in front of the road: deeper, richer, a touch greener.
    const verge = meadow
      ? clamp01((y - RT) / (H - RT) + (fbm(x / 160, y / 40, 29, 2) - 0.5) * 0.4)
      : y > RB
        ? 1
        : 0;
    if (verge > 0)
      col = tone(
        mix(col, VALE.grassGreen, 0.25 * verge),
        (-0.12 - near * 0.1) * verge,
      );
    const edge = meadow ? clamp01((y - from) / 34) : 1;
    return [...col, 255 * edge] as [number, number, number, number];
  });
}

/** Flowers in the verge: small five-petal heads on the grass. */
export function verge(c: Ctx) {
  const r = rng(61);
  for (let i = 0; i < 160; i++) {
    const x = r() * W,
      y = RB + 12 + r() * (H - RB - 12);
    const s = 2 + ((y - RB) / (H - RB)) * 3.5;
    const col = VALE.flowers[Math.floor(r() * VALE.flowers.length)];
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      c.fillStyle = css(k < 2 ? tone(col, 0.2) : col);
      c.beginPath();
      c.arc(
        x + Math.cos(a) * s * 0.7,
        y + Math.sin(a) * s * 0.5,
        s * 0.55,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.fillStyle = css(VALE.amber);
    c.beginPath();
    c.arc(x, y, s * 0.35, 0, Math.PI * 2);
    c.fill();
  }
}

/** The near tuft's picture size (anchored to the panel's left foot). */
export const NEAR_SIZE = { w: 800, h: 900 } as const;

/**
 * Near: a big tuft of woolly grass, a few seed heads and flowers, bottom
 * left, framing the opening shot. Close to the eye, so it is drawn big and
 * a little deeper in tone than the lit plain behind. Its own picture, so
 * it can sway.
 */
export function nearTuft(c: Ctx) {
  const r = rng(7);
  const foot = NEAR_SIZE.h + 6;
  // In from the picture's left edge by more than any blade leans, so no
  // blade is cut by it when the camera slides the near layer.
  const x0 = 150;
  const blade = (
    x: number,
    len: number,
    lean: number,
    wid: number,
    base: RGB,
  ) => {
    const tipX = x + Math.sin(lean) * len,
      tipY = foot - Math.cos(lean) * len * 0.96;
    const mx = x + Math.sin(lean) * len * 0.35,
      my = foot - Math.cos(lean) * len * 0.6;
    const shape = () => {
      c.beginPath();
      c.moveTo(x - wid, foot);
      c.quadraticCurveTo(mx - wid * 0.5, my, tipX, tipY);
      c.quadraticCurveTo(mx + wid * 0.5, my, x + wid, foot);
      c.closePath();
    };
    shape();
    // Lit on its west edge, its tip catching the light, its foot in shade.
    const g = c.createLinearGradient(0, foot, 0, tipY);
    g.addColorStop(0, css(tone(base, -0.35)));
    g.addColorStop(0.6, css(base));
    g.addColorStop(1, css(tone(base, 0.3)));
    c.fillStyle = g;
    c.fill();
    c.save();
    shape();
    c.clip();
    c.fillStyle = css(tone(base, -0.25), 0.6);
    c.beginPath();
    c.moveTo(x, foot);
    c.quadraticCurveTo(mx + wid * 0.1, my, tipX, tipY);
    c.lineTo(x + wid * 2, foot);
    c.closePath();
    c.fill();
    c.restore();
    shape();
    ink(c, 1.6, 0.55);
  };
  // Blades, back to front: deeper behind, golden-green in front.
  const bases = [VALE.grassDeep, VALE.grassGreen, VALE.grass];
  for (let layer = 0; layer < 3; layer++)
    for (let i = 0; i < 30; i++) {
      const x = x0 + r() * 420;
      const len = 130 + r() * 190 - layer * 25;
      const lean = (r() - 0.4) * 1.0;
      blade(x, len, lean, 6 + r() * 6, tone(bases[layer], (r() - 0.5) * 0.25));
    }
  // Two seed heads: fine stems nodding east, loose spikelets.
  for (let i = 0; i < 2; i++) {
    const x = x0 + 120 + i * 120,
      top = foot - 330 - i * 60;
    c.beginPath();
    c.moveTo(x, foot);
    c.quadraticCurveTo(x + 6, (foot + top) / 2, x + 26, top);
    ink(c, 2.2, 0.75);
    for (let k = 0; k < 9; k++) {
      const sx = x + 26 + k * 2.4 + (k % 2 ? 6 : -4),
        sy = top + k * 6;
      c.beginPath();
      c.ellipse(sx, sy, 3.2, 6.5, k % 2 ? 0.7 : -0.4, 0, Math.PI * 2);
      c.fillStyle = css(tone(VALE.grassLit, k % 2 ? 0.25 : 0));
      c.fill();
      ink(c, 1, 0.5);
    }
  }
  // Flowers on long stems among the blades.
  for (let i = 0; i < 4; i++) {
    const x = x0 + 30 + i * 70 + r() * 20,
      fy = foot - 180 - (i % 2) * 70 - r() * 30;
    c.beginPath();
    c.moveTo(x, foot);
    c.quadraticCurveTo(x + 12, (foot + fy) / 2, x, fy);
    ink(c, 2.6, 0.6);
    const col = VALE.flowers[i % VALE.flowers.length];
    const pr = 11;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      c.beginPath();
      c.ellipse(
        x + Math.cos(a) * pr,
        fy + Math.sin(a) * pr,
        pr * 0.72,
        pr * 0.6,
        a,
        0,
        Math.PI * 2,
      );
      c.fillStyle = css(k === 3 || k === 4 ? tone(col, -0.12) : tone(col, 0.1));
      c.fill();
      ink(c, 1.4, 0.55);
    }
    c.beginPath();
    c.arc(x, fy, pr * 0.5, 0, Math.PI * 2);
    c.fillStyle = css(VALE.amber);
    c.fill();
    ink(c, 1.2, 0.6);
  }
}

/** Clods' picture size: the burst panel's dirt in the air. */
export const CLODS_SIZE = { w: 2000, h: 900 } as const;

/** Near (the burst): clods of soil and grass flung across the frame. */
export function clods(c: Ctx) {
  const r = rng(31);
  for (let i = 0; i < 14; i++) {
    const x = CLODS_SIZE.w * (0.06 + r() * 0.88),
      y = CLODS_SIZE.h * (0.12 + r() * 0.6),
      s = 14 + r() * 40;
    const pts: [number, number][] = [];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + r() * 0.4;
      const rr = s * (0.7 + r() * 0.45);
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85]);
    }
    const shape = () => {
      c.beginPath();
      pts.forEach(([px, py], k) => (k ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.closePath();
    };
    shape();
    c.fillStyle = css(VALE.soil);
    c.fill();
    shape();
    grain(
      c,
      { x: x - s * 1.3, y: y - s * 1.3, w: s * 2.6, h: s * 2.6 },
      1,
      (tx, ty) => {
        const light = 0.25 - ((tx - x) / s) * 0.35 - ((ty - y) / s) * 0.35;
        const col = tone(
          mix(VALE.soil, VALE.soilDeep, fbm(tx / 7, ty / 7, i, 3)),
          light,
        );
        return [...col, 255] as [number, number, number, number];
      },
    );
    // Grass still rooted on some clods.
    if (r() < 0.5) {
      for (let b = 0; b < 4; b++) {
        const bx = x - s * 0.4 + b * s * 0.25;
        c.beginPath();
        c.moveTo(bx - 2, y - s * 0.6);
        c.quadraticCurveTo(bx, y - s * 1.2, bx + 6 + b * 2, y - s * 1.5);
        c.quadraticCurveTo(bx + 3, y - s * 1.1, bx + 3, y - s * 0.6);
        c.closePath();
        c.fillStyle = css(b % 2 ? VALE.grassLit : VALE.grass);
        c.fill();
      }
    }
    shape();
    ink(c, 2.4, 0.85);
  }
  // Grit and small stones in between.
  for (let i = 0; i < 40; i++)
    pebble(
      c,
      r() * CLODS_SIZE.w,
      CLODS_SIZE.h * (0.1 + r() * 0.7),
      2 + r() * 4,
      800 + i,
    );
}
