import { mixColour } from "../animation/colour-cycle";
import { hash, type G } from "../fx-kits";
import { GARDEN } from "./garden-tones";
import { fillPetals } from "./petals";
import type { Pt } from "./solids";

/** What grows in Mossloth's garden (overgrowth.ts): grass, ferns, flowers. */
const { ink: INK, turf: TURF, leaf: LEAF, lit: LIT, coral: CORAL } = GARDEN;

/** A blade of grass, a frond: broad at its foot, bent by `lean`. */
function blade(
  g: G,
  at: Pt,
  w: number,
  h: number,
  lean: number,
  color: number,
  alpha: number,
) {
  const { x, y } = at,
    // Its two shoulders, the left one a little higher.
    lx = x - w * 0.7 + lean * 0.3,
    ly = y - h * 0.55,
    rx = x + w * 0.7 + lean * 0.3,
    ry = y - h * 0.5;
  // Hundreds are drawn a frame: triangles, where a path would have to be cut.
  g.fillStyle(color, alpha)
    .fillTriangle(x - w, y, lx, ly, x + w, y)
    .fillTriangle(lx, ly, rx, ry, x + w, y)
    .fillTriangle(lx, ly, x + lean, y - h, rx, ry);
}

export function tuft(
  g: G,
  at: Pt,
  n: number,
  up: number,
  sway: number,
  alpha = 1,
) {
  const h = (11 + hash(n) * 7) * up,
    tone = mixColour(TURF, LEAF, hash(n * 3));
  blade(g, { x: at.x, y: at.y + 1 }, 6, h + 2, sway, INK, 0.45 * alpha);
  blade(g, { x: at.x - 3, y: at.y }, 2.6, h * 0.8, sway - 5, tone, alpha);
  blade(g, { x: at.x + 3, y: at.y }, 2.6, h * 0.75, sway + 6, tone, alpha);
  blade(g, at, 2.6, h, sway, mixColour(tone, LIT, 0.45), alpha);
}

export function fern(
  g: G,
  at: Pt,
  n: number,
  up: number,
  sway: number,
  alpha = 1,
) {
  for (const [side, high] of [
    [-1.5, 0.55],
    [1.5, 0.55],
    [-0.8, 0.85],
    [0.8, 0.85],
    [0, 1],
  ]) {
    const h = (30 + hash(n) * 8) * high * up,
      lean = side * 17 * up + sway;
    blade(g, at, 5.4, h + 2.5, lean * 1.05, INK, 0.75 * alpha);
    blade(
      g,
      at,
      3.8,
      h,
      lean,
      mixColour(TURF, LIT, 0.25 + 0.2 * (side < 0 ? 1 : 0)),
      alpha,
    );
  }
}

/** Half a flower's width, `open` 0 a bud to 1 in full bloom. */
export const flowerWidth = (open: number) => 3.5 + 8.5 * open;
/** The flower itself, `r` wide, its middle at `top`. */
export function flowerHead(
  g: G,
  top: Pt,
  n: number,
  r: number,
  open: number,
  alpha: number,
) {
  const petals = (grow: number, color: number, dy: number) =>
    fillPetals(
      g.fillStyle(color, alpha),
      { x: top.x, y: top.y + dy },
      { count: 6, turn: n, wide: r * 0.62, high: r * 0.5, r: r * 0.46 + grow },
    );
  petals(1.8, 0x6d2436, 0.6);
  petals(0, mixColour(CORAL, 0x9c3350, 0.35), 0.8);
  petals(-0.6, CORAL, -0.7);
  if (open > 0.3) {
    g.fillStyle(0x8a4a1c, alpha).fillEllipse(
      top.x,
      top.y,
      r * 0.82,
      r * 0.66,
      16,
    );
    g.fillStyle(0xffd65a, alpha).fillEllipse(
      top.x - 0.5,
      top.y - 0.8,
      r * 0.64,
      r * 0.5,
      16,
    );
  }
}
