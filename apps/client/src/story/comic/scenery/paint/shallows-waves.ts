/**
 * Pearlwater Shallows' water standing up (chapter 2): the column over the idol
 * (panel 2), and the clear ice of a stopped wave (shallows-court.ts). The
 * waves themselves move: story/comic/water.
 */
import { crabIdol } from "../../../../world-art/crab-idol";
import {
  blob,
  clamp01,
  css,
  fbm,
  hash01,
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
import { SHALLOWS } from "./shallows-palette";

type Texel = [number, number, number, number];
const texel = (col: RGB, a = 1): Texel => [...col, 255 * clamp01(a)] as Texel;

export const COLUMN_SIZE = { w: 380, h: 392 } as const;

/**
 * The Keeper from very far, only its shape, dark against the water (panel
 * 2): its own carving in one colour (world-art/crab-idol.ts), the claws up,
 * the castle on its back with its flag, the pearl alight.
 */
function farKing(c: Ctx, x: number, y: number, s: number) {
  const dark = mix(SHALLOWS.seaDeep, SHALLOWS.dark, 0.55);
  crabIdol(c, rng(273), x, y, s, {
    stone: [dark, dark],
    sand: null,
    growth: false,
    solid: true,
  });
  // The flag on the keep, blown to the right with the spray.
  const top = y - s * 1.36;
  trace(c, [
    [x - s * 0.02, top],
    [x - s * 0.02, top - s * 0.42],
    [x + s * 0.34, top - s * 0.32],
    [x + s * 0.03, top - s * 0.19],
    [x + s * 0.03, top],
  ]);
  c.fillStyle = css(dark);
  c.fill();
  const pearl = y - s * 0.87;
  blob(c, x, pearl, s * 0.5, s * 0.5, SHALLOWS.sunGlow, 0.85);
  c.beginPath();
  c.arc(x, pearl, s * 0.15, 0, Math.PI * 2);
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
  farKing(c, cx, h - 8, 38);
}

/** Which way the water ran at (x, y) before it stopped: along a curl's bend. */
const flowAt = (x: number, y: number) =>
  Math.hypot((x - 420) * 0.92, (y - 420) * 1.15);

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
