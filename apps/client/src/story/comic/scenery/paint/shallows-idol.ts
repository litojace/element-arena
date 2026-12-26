/**
 * Tidelotl's idol (world-art/lagoon-parts.ts `idol`, seen from the shore):
 * a carved axolotl head in a socket on a stepped plinth, frills like a
 * crown, moss on its crown, the pearl set in its brow.
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hazed,
  ink,
  mix,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { mossed } from "./shallows-moss";
import { SHALLOWS } from "./shallows-palette";
import type { Pts } from "./shallows-wood";

/** Where the idol stands on the reef, as a part of the width. */
export const IDOL_X = 0.535;

/** How big the idol looks (`idol`'s `s`) from each place that sees it. */
export const IDOL_FROM = {
  driftdock: 62,
  wreck: 78,
  marsh: 88,
  court: 128,
} as const;

const opaque = (col: RGB) => [...col, 255] as [number, number, number, number];
const far$ = (col: RGB, far: number) => hazed(col, far, SHALLOWS.haze);

/** One carved piece of it, `s` half its head's width, `far` in the haze. */
const stoneCutter =
  (c: Ctx, s: number, far: number) =>
  (pts: Pts, light: number, seed: number) => {
    // Close up its moss has soft edges; from the shore, a patch is a few dots.
    const near = s > 100;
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

/** The whole idol out on the water, its lowest step's foot at (x, y). */
export function idol(c: Ctx, x: number, y: number, s: number, far: number) {
  const stone = stoneCutter(c, s, far);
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
  idolHead(c, x, y - tread * 5.2, s, far);
}

/** The head in its socket, which stands at (x, foot). */
export function idolHead(
  c: Ctx,
  x: number,
  foot: number,
  s: number,
  far: number,
) {
  const near = s > 100;
  const stone = stoneCutter(c, s, far);
  // The chin goes down into the socket.
  const by = foot - s * 0.05;
  // The frills: three carved plumes a side, spread like a crown: each a
  // leaf of stone, broad in the middle, its barbs cut in along both edges.
  for (const side of [-1, 1] as const)
    for (let i = 2; i >= 0; i--) {
      const a = -0.02 - i * 0.52;
      const bx = x + side * s * (0.72 - i * 0.14),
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
      by - s * 0.48,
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
  c.moveTo(x - s * 0.34, by - s * 0.32);
  c.quadraticCurveTo(x, by - s * 0.1, x + s * 0.34, by - s * 0.32);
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
  // The socket it is set in: a cup of stone, its rim round the chin.
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x, foot - s * 0.16, s * 0.66, s * 0.05, 0, 0, Math.PI * 2);
      g.fill();
    },
    s * 0.04,
  );
  const rim: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const u = (i / 12) * 2 - 1;
    rim.push([x + u * s * 0.72, foot - s * (0.15 + 0.1 * u * u)]);
  }
  stone(
    [...rim, [x + s * 0.8, foot + s * 0.02], [x - s * 0.8, foot + s * 0.02]],
    -0.02,
    74,
  );
}
