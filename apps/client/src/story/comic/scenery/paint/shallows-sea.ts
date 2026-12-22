/**
 * What lies far off from Pearlwater Shallows (docs/story/chapter-2.md,
 * panel 1): the afternoon sky, a bank of cloud, the open sea with the
 * Lagoon's reef turning it turquoise, and, on a rock out in it, Tidelotl's
 * stone idol on its steps with the pearl at its brow.
 */
import { cumulus } from "../../../../lobby-dens/scenery";
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  blob,
  clamp01,
  css,
  fbm,
  grain,
  hazed,
  ink,
  mix,
  rng,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { mossed } from "./shallows-moss";
import { SHALLOWS } from "./shallows-palette";
import type { Pts } from "./shallows-wood";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
const opaque = (col: RGB) => [...col, 255] as [number, number, number, number];
const far$ = (col: RGB, far: number) => hazed(col, far, SHALLOWS.haze);

/** The mid-afternoon sky, the sun off the frame's upper left. */
export function shallowsSky(c: Ctx) {
  const g = c.createLinearGradient(0, 0, 0, HY);
  g.addColorStop(0, css(SHALLOWS.zenith));
  g.addColorStop(0.4, css(SHALLOWS.skyHigh));
  g.addColorStop(0.8, css(SHALLOWS.skyMid));
  g.addColorStop(1, css(SHALLOWS.skyLow));
  c.fillStyle = g;
  c.fillRect(0, 0, W, HY + 4);
  bloom(c, 100, -80, W * 0.34, H * 0.62, SHALLOWS.sunCore, 0.62);
  texture(c, 0, 0, W, HY, 6, (x, y) => {
    const n = fbm(x / 520, y / 120, 17, 3) - 0.5;
    return [255, 250, 240, Math.max(0, n) * 60];
  });
  farClouds(c);
  // The air over the water, so the clouds' feet melt into it.
  const mist = c.createLinearGradient(0, HY - 90, 0, HY);
  mist.addColorStop(0, css(SHALLOWS.skyLow, 0));
  mist.addColorStop(1, css(SHALLOWS.skyLow, 0.75));
  c.fillStyle = mist;
  c.fillRect(0, HY - 90, W, 92);
}

/**
 * Far cloud standing along the sea's edge, pale with distance: a few banks
 * placed by hand, each its own build (a tower with one low shoulder, a long
 * flat raft, two heads), so none reads as another's copy. Each puff: across
 * the width (0..1), above the horizon, size, width and height of itself.
 */
const FAR_BANKS: readonly (readonly [
  x: number,
  up: number,
  size: number,
  wide: number,
  tall: number,
])[] = [
  // A tower leaning on a low shoulder, by the Wreck.
  [0.045, 52, 46, 1.5, 0.9],
  [0.07, 74, 40, -0.9, 1.5],
  [0.23, 40, 30, 2.3, 0.7],
  // One long raft with a single head off its middle.
  [0.36, 38, 34, 3.1, 0.62],
  [0.385, 62, 34, -1.1, 1.15],
  // Small, alone.
  [0.462, 36, 20, 1.5, 0.8],
  // Past the idol: two heads, the farther one lower.
  [0.606, 46, 32, -1.7, 0.95],
  [0.628, 38, 24, 1.8, 0.8],
  [0.8, 60, 48, 1.7, 1.1],
  [0.88, 40, 30, -2.4, 0.7],
];
function farClouds(c: Ctx) {
  FAR_BANKS.forEach(([x, up, size, wide, tall], i) => {
    c.save();
    c.translate(x * W, HY - up);
    c.scale(wide, tall);
    cumulus(c, 0, 0, size, 500 + i * 29, {
      lit: mix(SHALLOWS.cloudLit, SHALLOWS.haze, 0.22),
      shade: mix(SHALLOWS.cloudShade, SHALLOWS.haze, 0.45),
      belly: mix(SHALLOWS.cloudBelly, SHALLOWS.haze, 0.5),
    });
    c.restore();
  });
}

/** The near cotton clouds, a picture of their own that drifts. */
export function shallowsClouds(c: Ctx) {
  const at: readonly [number, number, number][] = [
    [0.13, 0.19, 0.8],
    [0.3, 0.09, 1.1],
    [0.47, 0.2, 0.7],
    [0.64, 0.1, 1.2],
    [0.8, 0.17, 0.75],
    [0.93, 0.08, 1],
  ];
  at.forEach(([fx, fy, k], i) => {
    const x = fx * W,
      y = fy * H + 50,
      s = 56 * k;
    blob(
      c,
      x + s * 0.4,
      y + s * 0.12,
      s * 1.7,
      s * 0.4,
      SHALLOWS.cloudBelly,
      0.4,
    );
    cumulus(c, x, y, s, 1300 + i * 41, {
      lit: SHALLOWS.cloudLit,
      shade: SHALLOWS.cloudShade,
      belly: SHALLOWS.cloudBelly,
    });
  });
}

/** How far below the horizon the reef's flat top breaks the swell. */
const REEF_Y = HY + 26;

/**
 * The sea down to the flats: deep blue at the horizon, the reef's line of
 * white water, and inside it the Lagoon's turquoise shoaling to pale green.
 */
export function shallowsSea(c: Ctx, to: number) {
  c.fillStyle = css(SHALLOWS.lagoon);
  c.fillRect(0, HY, W, to - HY);
  texture(c, 0, HY, W, to - HY, 1.5, (x, y) => {
    const d = y - HY;
    const reef = REEF_Y - HY + (fbm(x / 260, 0, 61, 3) - 0.5) * 16;
    const deep = clamp01((reef - d) / 14);
    const shoal = clamp01((d - reef) / (to - HY - reef));
    let col = mix(
      SHALLOWS.lagoon,
      SHALLOWS.shoal,
      clamp01(shoal * 0.9 + (fbm(x / 340, y / 26, 62, 3) - 0.5) * 0.9),
    );
    // Dark patches: weed and coral heads under the clear water.
    const patch = fbm(x / 120, y / 9, 63, 3);
    if (d > reef)
      col = mix(col, SHALLOWS.sea, clamp01((patch - 0.52) * 4) * 0.7);
    col = mix(
      col,
      mix(SHALLOWS.seaDeep, SHALLOWS.seaFar, clamp01(1 - d / 20)),
      deep,
    );
    // Swell: long lit backs and dark troughs, finer with distance.
    const near = clamp01(d / (to - HY));
    const swell =
      fbm(x / (26 + near * 60), y / (1.8 + near * 3.4), 64, 3) - 0.5;
    col = tone(col, swell * (0.4 + near * 0.2));
    // The afternoon's glitter, under the sun on the left.
    const track = Math.exp(-(((x - W * 0.16) / (W * 0.13)) ** 2));
    const glint = fbm(x / 5, y / 1.4, 65, 2);
    if (glint > 0.62) col = mix(col, SHALLOWS.foam, track * (glint - 0.62) * 4);
    // White water where the swell meets the reef, broken into lengths,
    // each thinning to nothing at its ends.
    const run = clamp01((fbm(x / 70, 1, 67, 2) - 0.42) * 7);
    const b = Math.abs(d - reef) / (run * (2.4 + fbm(x / 40, 0, 66, 2) * 3.4));
    if (b < 1) col = mix(col, SHALLOWS.foam, (1 - b) * 0.95);
    return opaque(col);
  });
  // A bright thin edge where the sea meets the sky.
  c.fillStyle = css(SHALLOWS.foam, 0.45);
  c.fillRect(0, HY - 0.8, W, 1.6);
}

/** Reef rock standing out of the water: low, faceted, lit on the left. */
export function reefRock(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  far: number,
) {
  const r = rng(seed);
  const n = 9;
  const pts: [number, number][] = [[x - w / 2, y]];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    pts.push([
      x - w / 2 + t * w,
      y - h * Math.sin(t * Math.PI) ** 0.7 * (0.65 + r() * 0.45),
    ]);
  }
  pts.push([x + w / 2, y]);
  trace(c, pts);
  c.fillStyle = css(far$(SHALLOWS.reef, far));
  c.fill();
  trace(c, pts);
  grain(c, { x: x - w / 2, y: y - h * 1.2, w, h: h * 1.25 }, 1, (tx, ty) => {
    const facet = fbm(tx / (w * 0.09), ty / (h * 0.35), seed + 1, 2) - 0.5;
    const u = (tx - x) / w;
    let col = tone(SHALLOWS.reef, 0.18 - u * 0.7 + facet * 0.9);
    const up = (y - ty) / h;
    // Weed and wet at the waterline, a coral blush over it.
    if (up < 0.22) col = mix(col, SHALLOWS.reefDeep, 0.6);
    else if (fbm(tx / 14, ty / 8, seed + 2, 2) > 0.6)
      col = mix(col, SHALLOWS.corals[seed % 3], 0.5);
    return opaque(far$(col, far));
  });
  trace(c, pts);
  ink(c, 1.8, 0.6 * (1 - far));
  // Foam round its foot.
  for (let i = 0; i < Math.round(w / 9); i++)
    blob(
      c,
      x - w * 0.55 + r() * w * 1.1,
      y + (r() - 0.3) * 4,
      5 + r() * 8,
      1.6 + r() * 1.6,
      SHALLOWS.foam,
      0.75,
    );
}

/**
 * Tidelotl's idol (world-art/lagoon-parts.ts `idol`, seen from the shore):
 * a carved axolotl head on a stepped plinth, frills like a crown, moss on
 * its crown, the pearl set in its brow. `s` is half the head's width.
 */
export function idol(c: Ctx, x: number, y: number, s: number, far: number) {
  // Close up its moss has soft edges; from the shore, a patch is a few dots.
  const near = s > 100;
  const stone = (pts: Pts, light: number, seed: number) => {
    trace(c, pts);
    c.fillStyle = css(far$(SHALLOWS.ruin, far));
    c.fill();
    trace(c, pts);
    const xs = pts.map(([px]) => px),
      ys = pts.map(([, py]) => py);
    const x0 = Math.min(...xs),
      y0 = Math.min(...ys);
    grain(
      c,
      { x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0 },
      1,
      (tx, ty) => {
        let col = tone(
          SHALLOWS.ruin,
          light + (fbm(tx / 9, ty / 6, seed, 3) - 0.5) * 0.5,
        );
        if (near) col = mossed(col, tx / 40, ty / 24, seed + 3, 0.5);
        else if (fbm(tx / 18, ty / 9, seed + 3, 2) > 0.6)
          col = mix(col, SHALLOWS.moss, 0.4);
        return opaque(far$(col, far));
      },
    );
    trace(c, pts);
    ink(c, 1.6, 0.6 * (1 - far));
  };
  // The steps: five broad treads up out of the water, lit tops, dark risers.
  const tread = s * 0.2;
  for (let i = 0; i < 5; i++) {
    const hw = s * (2.35 - i * 0.28),
      top = y - tread * (i + 1);
    stone(
      [
        [x - hw, top + tread + 1],
        [x - hw, top],
        [x + hw, top],
        [x + hw, top + tread + 1],
      ],
      -0.16,
      30 + i,
    );
    stone(
      [
        [x - hw, top],
        [x - hw + s * 0.14, top - tread * 0.34],
        [x + hw - s * 0.14, top - tread * 0.34],
        [x + hw, top],
      ],
      0.3,
      40 + i,
    );
  }
  const by = y - tread * 5.2;
  // The frills: three carved plumes a side, spread like a crown: each a
  // leaf of stone, broad in the middle, its barbs cut in along both edges.
  for (const side of [-1, 1] as const)
    for (let i = 2; i >= 0; i--) {
      const a = -0.02 - i * 0.52;
      const bx = x + side * s * (0.82 - i * 0.12),
        fy = by - s * (0.5 + i * 0.2);
      const len = s * (1.02 - i * 0.04),
        wide = s * 0.2;
      const dx = side * Math.cos(a),
        dy = Math.sin(a);
      const at = (t: number, off: number): [number, number] => [
        bx + dx * len * t - dy * off * side,
        fy + dy * len * t + dx * off * side - s * 0.16 * t * t,
      ];
      const leaf: [number, number][] = [];
      const teeth = 5;
      for (const edge of [-1, 1])
        for (let k = 0; k <= teeth; k++) {
          const t = edge < 0 ? k / teeth : 1 - k / teeth;
          const half = wide * Math.sin(Math.PI * (0.14 + t * 0.8)) ** 0.7;
          leaf.push(at(t, edge * half));
          if (k < teeth)
            leaf.push(at(t + (edge < 0 ? 0.13 : -0.05), edge * half * 0.62));
        }
      stone(leaf, side < 0 ? 0.2 - i * 0.04 : -0.16 + i * 0.05, 60 + i);
      c.beginPath();
      c.moveTo(...at(0.05, 0));
      c.lineTo(...at(0.86, 0));
      ink(c, 1.4, 0.5 * (1 - far));
    }
  // The head: a broad dome, lit from the upper left.
  const head = () => {
    c.beginPath();
    c.moveTo(x - s * 0.98, by - s * 0.42);
    c.bezierCurveTo(
      x - s * 0.98,
      by - s * 1.3,
      x + s * 0.98,
      by - s * 1.3,
      x + s * 0.98,
      by - s * 0.42,
    );
    c.bezierCurveTo(
      x + s * 0.98,
      by + s * 0.1,
      x - s * 0.98,
      by + s * 0.1,
      x - s * 0.98,
      by - s * 0.42,
    );
    c.closePath();
  };
  head();
  c.fillStyle = css(far$(SHALLOWS.ruin, far));
  c.fill();
  head();
  grain(c, { x: x - s, y: by - s * 1.2, w: s * 2, h: s * 1.3 }, 1, (tx, ty) => {
    const u = (tx - x) / s,
      v = (ty - (by - s * 0.5)) / (s * 0.6);
    const lit = 0.24 - u * 0.36 - v * 0.34;
    let col = tone(
      SHALLOWS.ruin,
      lit + (fbm(tx / 8, ty / 7, 71, 3) - 0.5) * 0.36,
    );
    const cap = -0.55 + (fbm(tx / (near ? 30 : 12), 0, 72, 2) - 0.5) * 0.8 - v;
    if (near)
      col = mix(
        col,
        SHALLOWS.moss,
        clamp01(cap * 5 + fbm(tx / 7, ty / 6, 73, 3) - 0.3) * 0.55,
      );
    else if (cap > 0) col = mix(col, SHALLOWS.moss, 0.55);
    if (v > 0.6) col = mix(col, SHALLOWS.weed, 0.35);
    return opaque(far$(col, far));
  });
  head();
  ink(c, 2, 0.7 * (1 - far));
  // Carved eyes and the smug little smile.
  const carve = css(far$(SHALLOWS.ruinDeep, far));
  for (const side of [-1, 1]) {
    c.beginPath();
    c.ellipse(
      x + side * s * 0.46,
      by - s * 0.42,
      s * 0.12,
      s * 0.14,
      0,
      0,
      Math.PI * 2,
    );
    c.fillStyle = carve;
    c.fill();
  }
  c.beginPath();
  c.moveTo(x - s * 0.34, by - s * 0.2);
  c.quadraticCurveTo(x, by + s * 0.02, x + s * 0.34, by - s * 0.2);
  ink(c, 1.8, 0.7 * (1 - far));
  // The pearl, in its socket.
  const py = by - s * 0.8;
  c.beginPath();
  c.arc(x, py, s * 0.2, 0, Math.PI * 2);
  c.fillStyle = carve;
  c.fill();
  c.beginPath();
  c.arc(x, py, s * 0.155, 0, Math.PI * 2);
  c.fillStyle = css(mix(SHALLOWS.pearl, SHALLOWS.shoal, 0.25));
  c.fill();
  c.beginPath();
  c.arc(x - s * 0.05, py - s * 0.05, s * 0.07, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.pearl);
  c.fill();
}
