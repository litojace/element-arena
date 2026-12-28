/**
 * Tidelotl's idol, seen from the shore: the crab king as the raid's lagoon
 * has it (world-art/crab-idol.ts, one carving for both), here in the
 * Shallows' own stone, set in a socket on a stepped plinth out of the
 * water, the pearl in its brow. That file is art borrowed from elsewhere
 * (scripts/story-paint/inputs.mjs): after changing it, paint these pictures
 * and the trail's again.
 */
import { crabIdol } from "../../../../world-art/crab-idol";
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hazed,
  ink,
  mix,
  pen,
  rng,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { onLayer } from "./shallows-light";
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

/** One carved piece of it, `s` half its shell's width, `far` in the haze. */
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
  idolKing(c, x, y - tread * 5.2, s, far);
}

/** The carving's marks, in shares of `s` from its foot
 *  (docs/bosses-own-design/tidelotl-pictures.md, "The carved idol"). */
const PEARL = { up: 0.87, r: 0.14 } as const;
/** How far up out of its socket it stands. */
const RAISED = 0.1;
/** Its stone, from the deepest cut to where the light falls. */
const STONE: RGB[] = [
  tone(SHALLOWS.ruinDeep, -0.45),
  SHALLOWS.ruinDeep,
  SHALLOWS.ruinShade,
  mix(SHALLOWS.ruinShade, SHALLOWS.ruin, 0.6),
  SHALLOWS.ruin,
  mix(SHALLOWS.ruin, SHALLOWS.ruinLit, 0.5),
  SHALLOWS.ruinLit,
];

/** Years of weather on what `c` has so far: its grain, and moss where it
 *  holds. */
function weathered(c: Ctx, x: number, by: number, s: number) {
  // Close up its moss has soft edges; from the shore, a patch is a few dots.
  const near = s >= 100;
  c.save();
  c.globalCompositeOperation = "source-atop";
  const box = [x - s * 1.4, by - s * 1.6, s * 2.8, s * 1.8] as const;
  texture(c, ...box, 1, (tx, ty) => {
    // Close up, broad faint stains with a fine grain; from the shore, dots.
    const n = near
      ? (fbm(tx / 34, ty / 22, 71, 3) - 0.5) * 0.7 +
        (fbm(tx / 3, ty / 3, 72, 2) - 0.5) * 0.5
      : (fbm(tx / 9, ty / 7, 71, 3) - 0.5) * 1.3;
    return opaqueness(
      n > 0 ? SHALLOWS.ruinLit : SHALLOWS.ruinDeep,
      Math.abs(n),
    );
  });
  texture(c, ...box, 1, (tx, ty) => {
    const grown =
      fbm(tx / (near ? 44 : 20), ty / (near ? 26 : 12), 73, 4) +
      (near ? (fbm(tx / 5, ty / 4, 74, 2) - 0.5) * 0.22 : 0);
    // Most where rain stands: the castle's tops and the shell's shoulders.
    const high = clamp01((by - ty) / s - 0.35) * 0.08;
    return opaqueness(SHALLOWS.moss, clamp01((grown + high - 0.56) * 5) * 0.55);
  });
  c.restore();
}
const opaqueness = (col: RGB, a: number) =>
  [...col, 255 * clamp01(a)] as [number, number, number, number];

/** The one thing on it that is still smooth, and no stone. */
function pearl(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r * 1.22, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.ruinDeep);
  c.fill();
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = css(mix(SHALLOWS.pearl, SHALLOWS.shoal, 0.25));
  c.fill();
  c.beginPath();
  c.arc(x - r * 0.3, y - r * 0.3, r * 0.45, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.pearl);
  c.fill();
}

/** The carved king in its socket, which stands at (x, foot). */
export function idolKing(
  c: Ctx,
  x: number,
  foot: number,
  s: number,
  far: number,
) {
  const by = foot - s * RAISED;
  onLayer(c, (l) => {
    crabIdol(l, rng(421), x, by, s, {
      stone: STONE,
      sand: null,
      growth: false,
      solid: true,
      // The pen's own outline, however big it is drawn.
      line: Math.min(1.4, (pen(3.4) * 100) / (1.9 * s)),
    });
    weathered(l, x, by, s);
    pearl(l, x, by - s * PEARL.up, s * PEARL.r);
    if (!far) return;
    l.save();
    l.globalCompositeOperation = "source-atop";
    l.fillStyle = css(SHALLOWS.haze, far);
    l.fillRect(x - s * 2, by - s * 2, s * 4, s * 3);
    l.restore();
  });
  // The socket it is set in: a cup of stone, its rim round the shell.
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x, foot - s * 0.1, s * 0.9, s * 0.05, 0, 0, Math.PI * 2);
      g.fill();
    },
    s * 0.04,
  );
  const rim: [number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const u = (i / 12) * 2 - 1;
    rim.push([x + u * s * 0.92, foot - s * (0.07 + 0.09 * u * u)]);
  }
  stoneCutter(c, s, far)(
    [...rim, [x + s * 1, foot + s * 0.02], [x - s * 1, foot + s * 0.02]],
    -0.02,
    74,
  );
}
