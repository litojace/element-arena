/**
 * The waves of Pearlwater Shallows that a panel moves (chapter 2): the
 * long surge that rolls over the Flats and the column it throws up at the
 * idol (panel 2); the tea-time wave curling at the Wreck, and the same wave
 * frozen into a slide (panel 6). Water and ice are one outline, so a panel
 * fades from one to the other and nothing shifts.
 */
import {
  blob,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { SHALLOWS } from "./shallows-palette";

type Texel = [number, number, number, number];
const texel = (col: RGB, a = 1): Texel => [...col, 255 * clamp01(a)] as Texel;

// ── Panel 2: the surge, rolling at the camera ──

export const SURGE_SIZE = { w: 3600, h: 330 } as const;
/** The surge's crest at x, px from the picture's top. */
const crestAt = (x: number) =>
  44 +
  (fbm(x / 520, 0.4, 260, 3) - 0.5) * 96 +
  (fbm(x / 70, 0.7, 261, 3) - 0.5) * 34;

/** One long wave seen from in front: foam on its lip, its face in shade. */
export function surge(c: Ctx) {
  const { w, h } = SURGE_SIZE;
  texture(c, 0, 0, w, h, 1.1, (x, y) => {
    const d = y - crestAt(x);
    if (d < 0) return [0, 0, 0, 0];
    const v = d / (h - crestAt(x));
    // The face: water drawn up it in long streaks, clear green near the top
    // where the light comes through, dark at the foot.
    const streak = fbm(x / 15 + v * 2.2, d / 120, 262, 3) - 0.5;
    const body = fbm(x / 210, d / 90, 263, 3) - 0.5;
    let col = mix(SHALLOWS.shoal, SHALLOWS.sea, clamp01(v * 2.2));
    col = mix(col, SHALLOWS.seaDeep, clamp01((v - 0.35) * 1.5));
    col = tone(col, streak * 0.5 + body * 0.3);
    // The lip: foam spilling down in fingers.
    const spill = 4 + fbm(x / 90, 0.2, 264, 3) ** 3 * 210;
    const lace = fbm(x / 13 + d / 30, d / 12, 265, 3);
    const foam =
      clamp01((spill - d) / 26 + (lace - 0.44) * 3.4) *
      clamp01((spill * 2.4 + 16 - d) / 20);
    col = mix(col, SHALLOWS.foam, foam);
    // Churned white where it meets the sand, then nothing.
    const churn = clamp01(
      (v - 0.7) * 4 + (fbm(x / 34, d / 13, 266, 3) - 0.5) * 2,
    );
    col = mix(col, SHALLOWS.foam, churn * 0.85);
    const foot = clamp01((1 - v) * 9 + (fbm(x / 40, 0.9, 267, 2) - 0.6) * 3);
    // Its top is torn spray, never a ruled edge.
    const torn = (d - 7 * lace) / 5;
    return texel(col, Math.min(torn, foot));
  });
}

export const COLUMN_SIZE = { w: 380, h: 392 } as const;

/**
 * Tidelotl from very far, only its shape, dark against the water (panel 2):
 * a round head with three frills a side, small arms up, the pearl alight.
 */
function farKing(c: Ctx, x: number, y: number, s: number) {
  const dark = css(mix(SHALLOWS.seaDeep, SHALLOWS.dark, 0.55));
  c.fillStyle = dark;
  c.strokeStyle = dark;
  c.lineCap = "round";
  for (const side of [-1, 1]) {
    // Three frills, broad soft leaves fanned from the side of the head.
    for (let i = 0; i < 3; i++) {
      const a = 0.18 - i * 0.58;
      c.beginPath();
      c.ellipse(
        x + side * s * (0.72 + Math.cos(a) * 0.34),
        y - s * (1.2 + i * 0.1) + Math.sin(a) * s * 0.34,
        s * 0.42,
        s * 0.17,
        side * a,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    // An arm, thrown up, stubby.
    c.beginPath();
    c.moveTo(x + side * s * 0.3, y - s * 0.42);
    c.lineTo(x + side * s * 0.66, y - s * 0.6);
    c.lineWidth = pen(s * 0.4);
    c.stroke();
  }
  c.beginPath();
  c.ellipse(x, y - s * 0.4, s * 0.52, s * 0.48, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(x, y - s * 1.16, s * 0.84, s * 0.6, 0, 0, Math.PI * 2);
  c.fill();
  blob(c, x, y - s * 1.42, s * 0.5, s * 0.5, SHALLOWS.sunGlow, 0.85);
  c.beginPath();
  c.arc(x, y - s * 1.42, s * 0.15, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.pearl);
  c.fill();
}

/** The column over the idol: water twisting up, swelling into one bubble. */
export function column(c: Ctx) {
  const { w, h } = COLUMN_SIZE;
  const cx = w / 2,
    by = 118,
    R = 110;
  const half = (y: number) => {
    const v = clamp01((y - by - R * 0.7) / (h - by - R * 0.7));
    return 34 + 56 * (1 - v) ** 2.2 + 46 * v ** 4;
  };
  texture(c, 0, by + 70, w, h - by - 70, 1, (x, y) => {
    const u = (x - cx - Math.sin(y / 40) * 5) / half(y);
    const rag = (fbm(x / 9, y / 26, 270, 3) - 0.5) * 0.4;
    const edge = 1 - Math.abs(u) + rag;
    if (edge <= 0) return [0, 0, 0, 0];
    // Ropes of water winding up it.
    const wind = Math.sin(
      u * 3.4 + y / 15 + (fbm(x / 22, y / 30, 271, 2) - 0.5) * 5,
    );
    let col = mix(SHALLOWS.lagoon, SHALLOWS.sea, clamp01(u * 0.6 + 0.4));
    col =
      wind > 0 ? mix(col, SHALLOWS.foam, wind * 0.6) : tone(col, wind * 0.18);
    col = mix(col, SHALLOWS.foam, clamp01((y - h + 60) / 60) * 0.7);
    return texel(col, Math.min(edge * 9, (y - by - 70) / 30, (h - y) / 24));
  });
  // The bubble: clear in the middle, the sea's colours gathered at its rim.
  texture(c, cx - R - 4, by - R - 4, R * 2 + 8, R * 2 + 8, 1, (x, y) => {
    const u = (x - cx) / R,
      v = (y - by) / R;
    const d = Math.hypot(u, v) + (fbm(u * 2 + 5, v * 2, 272, 2) - 0.5) * 0.03;
    if (d > 1) return [0, 0, 0, 0];
    const rim = d ** 5;
    let col = mix(SHALLOWS.shoal, SHALLOWS.sea, rim * 0.8 + clamp01(v) * 0.25);
    const film = fbm(u * 3 + d * 2, v * 3, 273, 3);
    if (rim > 0.3)
      col = mix(col, SHALLOWS.corals[2], clamp01((film - 0.55) * 4) * 0.5);
    return texel(
      col,
      Math.min(0.34 + rim * 0.62 + clamp01(v - 0.2) * 0.2, (1 - d) * 60),
    );
  });
  c.beginPath();
  c.arc(cx, by, R - 1, 0, Math.PI * 2);
  ink(c, 1.8, 0.4);
  // The sun on it: a curved window high on the left, a small one opposite.
  c.lineCap = "round";
  c.beginPath();
  c.arc(cx, by, R * 0.8, Math.PI * 1.1, Math.PI * 1.36);
  c.lineWidth = pen(17);
  c.strokeStyle = css(SHALLOWS.foam, 0.9);
  c.stroke();
  c.beginPath();
  c.arc(cx, by, R * 0.84, Math.PI * 0.16, Math.PI * 0.3);
  c.lineWidth = pen(6);
  c.strokeStyle = css(SHALLOWS.foam, 0.7);
  c.stroke();
  farKing(c, cx, h - 6, 33);
}

// ── Panel 6: the tea-time wave and the slide it becomes ──

export const WAVE_SIZE = { w: 1900, h: 700 } as const;
const FOOT = 660;

/** The curling wave's outline, breaking to the left, its long back right. */
function waveOutline(c: Ctx) {
  c.beginPath();
  c.moveTo(150, FOOT);
  // The hollow of the curl, up from the foot and round under the lip.
  c.bezierCurveTo(400, 640, 566, 500, 548, 352);
  c.bezierCurveTo(538, 268, 440, 246, 356, 330);
  // Over the lip and the crest.
  c.bezierCurveTo(352, 190, 470, 66, 640, 66);
  // The back: one long easy slope to the sand.
  c.bezierCurveTo(900, 66, 1080, 430, 1420, 566);
  c.bezierCurveTo(1560, 620, 1700, 650, 1860, FOOT);
  c.closePath();
}

/** The pen round the wave where it meets the air, never along the sand. */
function waveEdge(c: Ctx) {
  c.save();
  c.beginPath();
  c.rect(0, 0, WAVE_SIZE.w, FOOT - 26);
  c.clip();
  waveOutline(c);
  ink(c, 2.4, 0.6);
  c.restore();
}

/** White water pushed along the sand at the wave's foot, ragged and soft. */
function footFoam(c: Ctx) {
  const r = rng(288);
  for (let i = 0; i < 150; i++) {
    const t = r();
    const x = 120 + t * 1740;
    const heap = 1 - Math.abs(t - 0.28) * 1.1;
    const s = 8 + r() * 24 * heap;
    const y = FOOT - 4 - r() * 26 * heap;
    blob(c, x, y + s * 0.3, s * 1.8, s * 0.7, SHALLOWS.shoal, 0.6);
    blob(c, x, y, s * 1.6, s * 0.6, SHALLOWS.foam, 0.92);
  }
}

/** How high over the foot the wave's back runs at x (its own curve's y). */
function backAt(x: number) {
  // Walk the first back curve; past its end, the second's gentle foot.
  const cubic = (a: number, b: number, d: number, e: number, t: number) =>
    a * (1 - t) ** 3 +
    3 * b * (1 - t) ** 2 * t +
    3 * d * (1 - t) * t * t +
    e * t ** 3;
  const legs = [
    [640, 66, 900, 66, 1080, 430, 1420, 566],
    [1420, 566, 1560, 620, 1700, 650, 1860, FOOT],
  ];
  for (const [ax, ay, bx, by, dx, dy, ex, ey] of legs) {
    if (x > ex) continue;
    let lo = 0,
      hi = 1;
    for (let i = 0; i < 18; i++) {
      const t = (lo + hi) / 2;
      if (cubic(ax, bx, dx, ex, t) < x) lo = t;
      else hi = t;
    }
    return cubic(ay, by, dy, ey, lo);
  }
  return FOOT;
}

const WAVE_BOX = { x: 100, y: 40, w: WAVE_SIZE.w - 100, h: FOOT - 30 };

/** Which way the water runs at (x, y): along the curl's bend, px. */
const flowAt = (x: number, y: number) =>
  Math.hypot((x - 420) * 0.92, (y - 420) * 1.15);

export function wave(c: Ctx) {
  waveOutline(c);
  c.fillStyle = css(SHALLOWS.sea);
  c.fill();
  waveOutline(c);
  grain(c, WAVE_BOX, 1, (x, y) => {
    const ring = flowAt(x, y);
    const bend = Math.atan2(y - 420, x - 420);
    const rope = fbm(ring / 15, bend * 2.4, 280, 3) - 0.5;
    const up = clamp01((FOOT - y) / 560);
    let col = mix(SHALLOWS.seaDeep, SHALLOWS.lagoon, up * 1.1);
    // Light through the thin top of the curl.
    col = mix(col, SHALLOWS.shoal, clamp01(1 - (ring - 140) / 260) * up * 0.8);
    col = tone(col, rope * 0.62);
    if (rope > 0.17) col = mix(col, SHALLOWS.foam, (rope - 0.17) * 3.4);
    // Foam breaking down the back, thick at the crest.
    const down = x > 600 ? y - backAt(x) : 999;
    const lace = fbm(x / 20, y / 14, 281, 3);
    const cap = clamp01((34 - down) / 26 + (lace - 0.52) * 3);
    if (down < 80) col = mix(col, SHALLOWS.foam, cap * 0.9);
    // White at the foot, where it takes the sand up with it.
    const churn = clamp01((y - FOOT + 74) / 60 + (lace - 0.55) * 3);
    if (y > FOOT - 110) col = mix(col, SHALLOWS.foam, churn * 0.9);
    return texel(col);
  });
  waveEdge(c);
  lipFoam(c);
  footFoam(c);
}

/** Foam torn off the lip, falling into the hollow. */
function lipFoam(c: Ctx) {
  const r = rng(282);
  for (let i = 0; i < 60; i++) {
    const t = r();
    const x = 348 + t * 250 + (r() - 0.5) * 24,
      y = 330 - Math.sin(t * 1.45) * 268 + (r() - 0.5) * 26;
    const s = 9 + r() * 20;
    blob(c, x, y + s * 0.35, s * 1.1, s * 0.9, SHALLOWS.shoal, 0.8);
    blob(c, x, y, s, s * 0.75, SHALLOWS.foam, 0.95);
  }
  // Drops falling off it, long, each on its own.
  for (let i = 0; i < 15; i++) {
    const s = 2.4 + r() * 4;
    const x = 318 + (r() - 0.5) * 100,
      y = 372 + r() * 130;
    c.beginPath();
    c.moveTo(x + s * 0.9, y - s * 3.4);
    c.quadraticCurveTo(x + s * 1.3, y - s, x + s * 0.7, y + s * 0.3);
    c.arc(x, y, s, 0.4, Math.PI + 0.2);
    c.quadraticCurveTo(x - s * 0.3, y - s * 1.6, x + s * 0.9, y - s * 3.4);
    c.closePath();
    c.fillStyle = css(mix(SHALLOWS.foam, SHALLOWS.shoal, r() * 0.7));
    c.fill();
    ink(c, 1.1, 0.3);
  }
}

/**
 * A wave stopped by Glacelle, inside: clear blue ice at (x, y) of the wave's
 * picture, `up` of the way from its foot (0, deep) to its top (1).
 */
export function clearIce(x: number, y: number, up: number): RGB {
  const { ice, iceLit, iceDeep } = SHALLOWS;
  const ring = flowAt(x, y);
  const bend = Math.atan2(y - 420, x - 420);
  let col = mix(iceDeep, ice, 0.25 + up * 0.75);
  // The water's own ropes, stopped inside it.
  const rope = fbm(ring / 15, bend * 2.4, 280, 3) - 0.5;
  col =
    rope > 0 ? mix(col, iceLit, rope * 1.1) : mix(col, iceDeep, -rope * 0.9);
  // Broad flat facets, each with its own light.
  const facet = hash01(
    Math.floor((x + y * 0.6 + fbm(x / 90, y / 90, 283, 2) * 90) / 118),
    Math.floor((y - x * 0.35 + fbm(x / 80, y / 80, 284, 2) * 90) / 96),
  );
  col = mix(col, facet > 0.5 ? iceLit : iceDeep, Math.abs(facet - 0.5) * 0.55);
  // Light laid long and soft inside it, following the curl.
  const sheen = fbm(ring / 60, bend * 1.1, 289, 2);
  col = mix(col, SHALLOWS.foam, clamp01((sheen - 0.58) * 5) * 0.55);
  return col;
}

/** The same wave, still: clear blue ice, its back worn smooth as a slide. */
export function slide(c: Ctx) {
  const { ice, iceLit, iceDeep } = SHALLOWS;
  waveOutline(c);
  c.fillStyle = css(ice);
  c.fill();
  waveOutline(c);
  grain(c, WAVE_BOX, 1, (x, y) => {
    let col = clearIce(x, y, clamp01((FOOT - y) / 560));
    // The slide: a smooth bright band down the whole back, starting softly
    // under the snow on the crest.
    const down = x > 560 ? y - (x > 640 ? backAt(x) : 66) : 999;
    if (down < 46) {
      const across = down / 46;
      let track = mix(iceLit, ice, across ** 2 * 0.8);
      if (Math.abs(across - 0.3) < 0.07) track = SHALLOWS.foam;
      if (across > 0.9) track = mix(track, iceDeep, 0.6);
      col = mix(col, track, clamp01((x - 600) / 170));
    }
    // Rime, white and dry: a cap on the crest, thinning as the back falls
    // away, and snow drifted along the foot.
    const rime = fbm(x / 16, y / 11, 285, 3) - 0.5;
    const cap = 120 - y - Math.max(0, x - 600) * 0.5;
    const drift = y - FOOT + 40;
    const snow = Math.max(cap, drift);
    if (snow > -30)
      col = mix(col, SHALLOWS.foam, clamp01(snow / 34 + rime * 2.2) * 0.94);
    return texel(col);
  });
  waveEdge(c);
  cracks(c);
  icicles(c);
}

/** A few fine cracks, running out from where the cold took hold. */
function cracks(c: Ctx) {
  const r = rng(286);
  c.save();
  waveOutline(c);
  c.clip();
  for (const [x0, y0] of [
    [640, 260],
    [760, 420],
    [905, 340],
    [1010, 545],
  ]) {
    let x = x0,
      y = y0;
    let a = 0.5 + r() * 1.2;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      a += (r() - 0.5) * 1.3;
      x += Math.cos(a) * (18 + r() * 26);
      y += Math.sin(a) * (14 + r() * 22);
      c.lineTo(x, y);
    }
    c.lineWidth = pen(2.4);
    c.strokeStyle = css(SHALLOWS.foam, 0.8);
    c.stroke();
  }
  c.restore();
}

/** Icicles off the lip, hanging plumb, in two uneven clumps: [t, long, half]. */
const ICICLES: readonly (readonly [number, number, number])[] = [
  [0.02, 92, 13],
  [0.09, 38, 8],
  [0.2, 58, 9],
  [0.52, 24, 7],
  [0.6, 46, 10],
];
function icicles(c: Ctx) {
  for (const [t, len, half] of ICICLES) {
    // Along the underside of the curl, from the lip's tip.
    const x = 362 + t * 168,
      y = 322 - Math.sin(t * Math.PI * 0.62) * 60 + t * 30;
    c.beginPath();
    c.moveTo(x - half, y - 8);
    c.bezierCurveTo(
      x - half * 0.7,
      y + len * 0.3,
      x - 2,
      y + len * 0.6,
      x,
      y + len,
    );
    c.bezierCurveTo(
      x + 2,
      y + len * 0.6,
      x + half * 0.8,
      y + len * 0.3,
      x + half,
      y - 8,
    );
    c.closePath();
    const g = c.createLinearGradient(x - half, 0, x + half, 0);
    g.addColorStop(0, css(SHALLOWS.foam));
    g.addColorStop(0.5, css(SHALLOWS.iceLit));
    g.addColorStop(1, css(SHALLOWS.ice));
    c.fillStyle = g;
    c.fill();
    ink(c, 1.5, 0.5);
  }
}
