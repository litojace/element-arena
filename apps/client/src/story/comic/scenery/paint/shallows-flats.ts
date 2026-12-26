/**
 * The Flats at low tide (docs/story/chapter-2.md, panel 1): wet sand in
 * ripple marks, tide pools holding the sky, what the sea left lying there;
 * and Driftdock's boardwalk in front, which the cast stands on.
 *
 * The ground is drawn in true perspective from the frame's horizon, so its
 * ripples and pools close up and flatten with distance.
 */
import { FRAME, HORIZON, ROAD_BOTTOM, ROAD_TOP } from "../vale-frame";
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  hazed,
  ink,
  mix,
  rng,
  texture,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { SHALLOWS } from "./shallows-palette";
import { barnacle, boards, post, slackRope, type Pt } from "./shallows-wood";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
export const DECK_TOP = H * ROAD_TOP;
export const DECK_FOOT = H * ROAD_BOTTOM;

/** Where the sand meets the sea at x: a low, wandering shoreline. */
export const shoreAt = (x: number) =>
  HY + 58 + (fbm(x / 420, 0.3, 81, 3) - 0.5) * 34;

/** How far the eye stands from the picture, px: how fast the ground recedes. */
const EYE_FAR = 1500;
/** The ground under (x, y): X across and Z away, in one world unit. */
export const ground = (x: number, y: number): Pt => {
  const depth = 60 / Math.max(6, y - HY);
  return [(x - W / 2) * depth, depth * EYE_FAR];
};

/** How far a pool's water reaches here: over 0 is water, rim just under 0. */
const poolAt = (x: number, y: number) => {
  const [X, Z] = ground(x, y);
  return (
    fbm(X / 74 + 40, Z / 58, 83, 3) * 0.86 +
    fbm(X / 14, Z / 12, 82, 2) * 0.14 -
    0.56
  );
};

/** The sky as still water shows it, from the horizon up. */
export interface MirroredSky {
  low: RGB;
  mid: RGB;
  high: RGB;
}
const AFTERNOON: MirroredSky = {
  low: SHALLOWS.skyLow,
  mid: SHALLOWS.skyMid,
  high: SHALLOWS.skyHigh,
};

/** What the sky shows in still water at y: the horizon's light first. */
export const mirrored = (y: number, sky = AFTERNOON): RGB => {
  const up = clamp01((y - HY) / (DECK_TOP - HY));
  return mix(
    mix(sky.low, sky.mid, clamp01(up * 2.2)),
    sky.high,
    clamp01(up * 1.3 - 0.25),
  );
};

/**
 * How much wetter (over 0) or drier the sand lies at (x, y) than the tide
 * alone leaves it: a scene's own ground, on `poolAt`'s scale.
 */
export type Lay = (x: number, y: number) => number;
/** A scene's Flats: how its ground lies, and the sky over its pools. */
export interface Ground {
  lay?: Lay;
  sky?: MirroredSky;
}
const LEVEL: Lay = () => 0;

/** Wet rippled sand and its pools, per texel. */
function flatsAt(
  x: number,
  y: number,
  { lay = LEVEL, sky = AFTERNOON }: Ground,
): [number, number, number, number] {
  const shore = shoreAt(x);
  if (y < shore) return [0, 0, 0, 0];
  const [X, Z] = ground(x, y);
  const near = clamp01((y - HY) / (H - HY));
  // Broad banks: dry crests, wet hollows.
  const bank = fbm(X / 120, Z / 80, 84, 3);
  let col = mix(
    SHALLOWS.sandWet,
    SHALLOWS.sandDry,
    clamp01((bank - 0.34) * 2.8),
  );
  // Ripple marks: crests across the wind, forking where the noise bends
  // them, sharper toward the eye and lost with distance.
  const warp = (fbm(X / 34, Z / 30, 85, 3) - 0.5) * 7;
  const wave = Math.sin((Z / 11 + warp + X / 90) * Math.PI);
  const strength = clamp01((y - HY - 70) / 120) * (0.5 + bank * 0.6);
  col = tone(col, wave * 0.15 * strength);
  if (wave < -0.6)
    col = mix(col, mirrored(y, sky), (-wave - 0.6) * 0.5 * strength);
  col = tone(col, (fbm(X / 9, Z / 9, 80, 2) - 0.5) * 0.16);
  col = tone(col, (valueNoise(x / 1.7, y / 1.7, 86) - 0.5) * 0.12 * near);
  const pool = poolAt(x, y) + lay(x, y);
  if (pool > -0.05 && pool <= 0)
    // The damp rim, darkest at the water.
    col = mix(col, SHALLOWS.sandDeep, (1 + pool / 0.05) ** 2 * 0.6);
  else if (pool > 0) {
    // Still water: the sky in it, its bed showing where it is shallow.
    const depth = clamp01(pool / 0.07);
    const shiver = fbm(x / 90, y / 3.4, 87, 2) - 0.5;
    const water = tone(
      mix(
        mix(SHALLOWS.sandWet, SHALLOWS.shoal, 0.5),
        mix(mirrored(y, sky), SHALLOWS.lagoon, sky === AFTERNOON ? 0.3 : 0.12),
        0.4 + depth * 0.55,
      ),
      shiver * 0.2,
    );
    // Its edge melts into the damp over a texel or two, never a jag: as
    // wide as the pool's own slope here, steep where the ground recedes.
    const melt = Math.max(
      0.006,
      Math.abs(poolAt(x, y + 1) + lay(x, y + 1) - pool) * 2,
    );
    col = mix(mix(col, SHALLOWS.sandDeep, 0.6), water, clamp01(pool / melt));
    // Light catching the lip of the water.
    const lip = 1 - Math.abs(pool - 0.012) / 0.007;
    if (lip > 0) col = mix(col, SHALLOWS.foam, lip * 0.5);
  }
  // The last of the ebb: a thin wash and foam lace along the shore.
  const wash = y - shore;
  const lace = fbm(x / 50, wash / 3, 89, 3);
  if (wash < 26)
    col = mix(
      col,
      mix(SHALLOWS.shoal, mirrored(y, sky), 0.4),
      (1 - wash / 26) * 0.75,
    );
  if (wash < 4 + lace * 7 && lace > 0.4) col = mix(col, SHALLOWS.foam, 0.85);
  col = hazed(col, clamp01(0.34 - near * 1.1), SHALLOWS.haze);
  return [...col, 255] as [number, number, number, number];
}

/** The whole of the Flats, from the shoreline to the frame's foot. */
export function flats(c: Ctx, ground: Ground = {}) {
  texture(c, 0, HY + 20, W, H - HY - 20, 1, (x, y) => flatsAt(x, y, ground));
}

/** Whether (x, y) is dry enough to leave a thing lying on. */
export const drySand = (x: number, y: number, lay = LEVEL) =>
  poolAt(x, y) + lay(x, y) < -0.05;

/** A starfish lying on the sand, foreshortened. */
export function seaStar(c: Ctx, x: number, y: number, s: number, seed: number) {
  const col = SHALLOWS.corals[seed % 3];
  const turn = hash01(seed) * 2;
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + turn;
    const rad = i % 2 ? s * 0.42 : s;
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.42]);
  }
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + s * 0.08, y + s * 0.16, s, s * 0.38, 0, 0, Math.PI * 2);
      g.fill();
    },
    3,
  );
  c.beginPath();
  pts.forEach(([px, py], i) => {
    const [nx, ny] = pts[(i + 1) % 10];
    if (!i) c.moveTo((px + nx) / 2, (py + ny) / 2);
    const [ax, ay] = pts[(i + 1) % 10],
      [bx, by] = pts[(i + 2) % 10];
    c.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2);
  });
  c.closePath();
  c.fillStyle = css(col);
  c.fill();
  ink(c, 1.6, 0.6);
  for (let i = 0; i < 5; i++) {
    const a = ((i * 2) / 10) * Math.PI * 2 + turn;
    c.fillStyle = css(tone(col, 0.4), 0.8);
    for (let k = 1; k < 4; k++) {
      c.beginPath();
      c.arc(
        x + Math.cos(a) * s * 0.2 * k,
        y + Math.sin(a) * s * 0.085 * k,
        Math.max(0.8, s * 0.055),
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  }
}

/** A scallop shell on the sand, its ribs fanning from the hinge. */
export function scallop(c: Ctx, x: number, y: number, s: number, seed: number) {
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(
        x + s * 0.08,
        y + s * 0.08,
        s * 0.95,
        s * 0.22,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
    },
    3,
  );
  const col = mix(SHALLOWS.shell, SHALLOWS.corals[seed % 3], 0.3);
  const fan = () => {
    c.beginPath();
    c.moveTo(x - s * 0.14, y);
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + (i / 6) * Math.PI;
      c.quadraticCurveTo(
        x + Math.cos(a - 0.26) * s * 1.02,
        y - s * 0.12 + Math.sin(a - 0.26) * s * 0.84,
        x + Math.cos(a) * s * 0.92,
        y - s * 0.12 + Math.sin(a) * s * 0.74,
      );
    }
    c.lineTo(x + s * 0.14, y);
    c.closePath();
  };
  fan();
  c.fillStyle = css(col);
  c.fill();
  for (let i = 1; i < 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    c.beginPath();
    c.moveTo(x, y - s * 0.06);
    c.lineTo(x + Math.cos(a) * s * 0.84, y - s * 0.12 + Math.sin(a) * s * 0.66);
    ink(c, 1, 0.35);
  }
  fan();
  ink(c, 1.6, 0.65);
}

/**
 * What the tide left on the Flats: stars, shells, weed, pebbles, from the
 * shore down to `foot`.
 */
export function strandline(
  c: Ctx,
  seed: number,
  { foot = DECK_TOP, lay = LEVEL }: { foot?: number; lay?: Lay } = {},
) {
  const r = rng(seed);
  for (let i = 0; i < 70; i++) {
    const x = r() * W,
      y = HY + 92 + r() ** 0.8 * (foot - HY - 104);
    if (!drySand(x, y, lay)) continue;
    const near = (y - HY) / (DECK_TOP - HY);
    const kind = r();
    if (kind < 0.2) seaStar(c, x, y, 7 + near * 9, i);
    else if (kind < 0.42) scallop(c, x, y, 5 + near * 8, i);
    else if (kind < 0.7) weedClump(c, x, y, 12 + near * 22, i);
    else {
      pebble(c, x, y, 2 + near * 4, tone(SHALLOWS.reef, 0.2 + r() * 0.2), i);
    }
  }
}

/** A pebble half in the sand, no two the same round, its top catching light. */
function pebble(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  col: RGB,
  seed: number,
) {
  contact(c, x, y + s * 0.5, s * 1.5, s * 0.5);
  const round = (k: number, up: number) => {
    const pts: Pt[] = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const bump = 0.86 + 0.28 * fbm(i / 3, seed, 482, 2);
      // Flat underneath, where the sand holds it.
      const v = Math.sin(a) * (Math.sin(a) > 0 ? 0.45 : 0.95);
      pts.push([
        x + Math.cos(a) * s * 1.4 * bump * k,
        y + s * (v * bump * k - up),
      ]);
    }
    return pts;
  };
  flat(c, round(1, 0), tone(col, -0.16), 1.2, 0.6);
  trace(c, round(0.62, 0.24));
  c.fillStyle = css(tone(col, 0.22), 0.8);
  c.fill();
}

/** A drift of weed lying flat, ribbons combed one way by the ebb. */
export function weedClump(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
) {
  const r = rng(seed * 7 + 5);
  for (let i = 0; i < 9; i++) {
    const len = s * (0.6 + r() * 0.8);
    const y0 = y + (r() - 0.5) * s * 0.3,
      x0 = x + (r() - 0.5) * s * 0.5;
    const bend = (r() - 0.5) * s * 0.35;
    const wid = Math.max(0.9, s * 0.05);
    c.beginPath();
    c.moveTo(x0, y0 - wid);
    c.quadraticCurveTo(
      x0 + len * 0.5,
      y0 + bend - wid,
      x0 + len,
      y0 + bend * 0.3,
    );
    c.quadraticCurveTo(x0 + len * 0.5, y0 + bend + wid * 1.4, x0, y0 + wid);
    c.closePath();
    c.fillStyle = css(
      tone(i % 3 ? SHALLOWS.weed : SHALLOWS.moss, (r() - 0.5) * 0.4),
      0.95,
    );
    c.fill();
  }
}

/** Where a plank's seam at `x` on the deck's middle line runs at height y. */
export const seamX = (x: number, y: number) => {
  const v = (y - DECK_TOP) / (DECK_FOOT - DECK_TOP) - 0.5;
  return x + (x - W / 2) * v * SPREAD;
};
/** How much the planks fan out from the far edge to the near one. */
const SPREAD = 0.2;

/**
 * The boardwalk the cast stands on: planks laid across, running away from
 * the eye, bleached down the middle where feet go, damp by the edges; its
 * front beam on barnacled posts, the wet sand in shade underneath.
 */
export function boardwalk(c: Ctx) {
  // Under it: shade on the sand, deepest right below the deck.
  const under = c.createLinearGradient(0, DECK_FOOT, 0, H);
  under.addColorStop(0, css(SHALLOWS.woodDeep, 0.86));
  under.addColorStop(0.55, css(SHALLOWS.woodDeep, 0.5));
  under.addColorStop(1, css(SHALLOWS.woodDeep, 0.12));
  c.fillStyle = under;
  c.fillRect(0, DECK_FOOT, W, H - DECK_FOOT);
  // Its posts, from under the beam to the sand below the frame.
  for (let i = 0; i < 13; i++) {
    const x = 90 + i * 286 + (hash01(i, 5) - 0.5) * 30;
    post(c, x, DECK_FOOT + 6, H + 20, 40, {
      seed: 100 + i,
      wet: 62,
      cap: false,
    });
  }
  // Each plank by itself: its own tone and length of overhang, nailed.
  const wide = 34;
  const r = rng(91);
  const planks: { x0: number; x1: number; i: number; over: number }[] = [];
  for (let x = -420, i = 0; x < W + 420; i++) {
    const w = wide * (0.86 + r() * 0.3);
    // Each reaches the front beam (4 px down), some a little past it.
    planks.push({ x0: x, x1: x + w, i, over: 5 + r() * 3 });
    x += w;
  }
  const from = DECK_TOP,
    to = DECK_FOOT;
  texture(c, 0, from - 6, W, to - from + 14, 1.1, (x, y) => {
    const v = clamp01((y - from) / (to - from));
    // Undo the perspective to find which plank this is.
    const X = (x + (W / 2) * (v - 0.5) * SPREAD) / (1 + (v - 0.5) * SPREAD);
    const guess = Math.floor((X + 420) / wide);
    let p = planks[Math.min(planks.length - 1, Math.max(0, guess))];
    for (let k = guess - 6; k <= guess + 6; k++) {
      const q = planks[k];
      if (q && X >= q.x0 && X < q.x1) {
        p = q;
        break;
      }
    }
    if (y < from - p.over * 0.4 || y > to + p.over) return [0, 0, 0, 0];
    const into = (X - p.x0) / (p.x1 - p.x0);
    const streak = fbm(into * 5 + p.i * 7, y / 46, 92, 3) - 0.5;
    let col = tone(
      mix(SHALLOWS.wood, SHALLOWS.woodLit, 0.3 + hash01(p.i, 3) * 0.4),
      streak * 0.42 + (hash01(p.i, 4) - 0.5) * 0.18,
    );
    // Bleached where feet go; damp patches the last flood left.
    col = tone(col, clamp01(0.55 - Math.abs(v - 0.5)) * 0.22);
    const damp = fbm(x / 260, y / 46, 93, 3);
    col = mix(col, SHALLOWS.woodShade, clamp01((damp - 0.55) * 3.2) * 0.42);
    // A knot.
    if (hash01(p.i, 8) > 0.6) {
      const d = Math.hypot(
        (into - 0.3 - hash01(p.i, 9) * 0.4) * 34,
        (y - from - hash01(p.i, 10) * (to - from)) / 1.9,
      );
      if (d < 4) col = tone(col, -0.36 * (1 - d / 4.4));
    }
    // This plank's lit shoulder and shaded one, beside the gap.
    const px = into * (p.x1 - p.x0);
    if (px < 5) col = tone(col, 0.2 * (1 - px / 5));
    else if ((1 - into) * (p.x1 - p.x0) < 4) col = tone(col, -0.16);
    if (y < from + 5) col = tone(col, 0.14);
    return [...col, 255] as [number, number, number, number];
  });
  // The gaps between them, drawn with the pen so they run clean.
  for (const p of planks) {
    c.beginPath();
    c.moveTo(seamX(p.x0, from), from - 1);
    c.lineTo(seamX(p.x0, to), to + 4);
    ink(c, 2.6, 0.82);
  }
  // Nail heads, two rows, over the beams the planks lie on.
  for (const p of planks)
    for (const v of [0.13, 0.86]) {
      const y = from + v * (to - from),
        x = seamX((p.x0 + p.x1) / 2, y);
      if (x < -10 || x > W + 10) continue;
      c.beginPath();
      c.ellipse(x, y, 2, 1.4, 0, 0, Math.PI * 2);
      c.fillStyle = css(SHALLOWS.woodDeep, 0.75);
      c.fill();
    }
  // The far edge's line.
  c.beginPath();
  c.moveTo(0, from - 1);
  c.lineTo(W, from - 1);
  ink(c, 2, 0.55);
  // The front beam under the planks' ends.
  boards(
    c,
    [
      [-10, to + 4],
      [W + 10, to + 4],
      [W + 10, to + 26],
      [-10, to + 26],
    ],
    { seed: 95, width: 24, light: -0.2 },
  );
  const lip = c.createLinearGradient(0, to + 2, 0, to + 14);
  lip.addColorStop(0, css(SHALLOWS.woodDeep, 0.6));
  lip.addColorStop(1, css(SHALLOWS.woodDeep, 0));
  c.fillStyle = lip;
  c.fillRect(0, to + 2, W, 12);
  for (let i = 0; i < 80; i++)
    if (hash01(i, 97) > 0.5)
      barnacle(
        c,
        hash01(i, 98) * W,
        to + 18 + hash01(i, 99) * 9,
        2 + hash01(i, 96) * 2.4,
      );
}

/**
 * Low mooring posts along the deck's far edge with a rope slung between
 * them: knee-high to the cast, so nothing tall stands behind a head.
 * Without `shade` the sun has gone.
 */
export function moorings(
  c: Ctx,
  xs: readonly number[],
  { shade = true }: { shade?: boolean } = {},
) {
  const y = DECK_TOP + 2;
  for (const x of shade ? xs : [])
    castShade(c, (s) => {
      s.beginPath();
      s.moveTo(x - 6, y);
      s.lineTo(x + 70, y + 26);
      s.lineTo(x + 84, y + 24);
      s.lineTo(x + 10, y - 3);
      s.closePath();
      s.fill();
    });
  for (let i = 0; i < xs.length - 1; i++)
    if (xs[i + 1] - xs[i] < 420)
      slackRope(c, [xs[i], y - 46], [xs[i + 1], y - 46], 20, 6);
  xs.forEach((x, i) => {
    post(c, x, y - 62, y + 3, 22, { seed: 120 + i });
    // The rope's turns round the post.
    for (const k of [0, 1])
      slackRope(c, [x - 12, y - 49 + k * 7], [x + 12, y - 49 + k * 7], 2, 6);
  });
}

/** A darker, blurred contact shade where a thing meets the ground. */
export const contact = (c: Ctx, x: number, y: number, rx: number, ry: number) =>
  blob(c, x, y, rx, ry, [52, 36, 24], 0.42);

/** Fill a closed path with a flat colour and the pen round it. */
export function flat(c: Ctx, pts: readonly Pt[], col: RGB, line = 2, a = 0.8) {
  trace(c, pts);
  c.fillStyle = css(col);
  c.fill();
  trace(c, pts);
  ink(c, line, a);
}
