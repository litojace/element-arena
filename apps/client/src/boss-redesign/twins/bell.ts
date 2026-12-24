// A twin's bell: a clear dome with a scalloped rim.
import { clamp, smooth, type Paint } from "../kit/color";
import type { Ctx } from "../kit/brush";
import { paintLathe } from "../kit/lathe";
import { blend } from "../kit/solid";
import { glass } from "./glass";
import { COLORS, type Mood } from "./palette";
import { bellOf, creaseAt, frillOf, FRONT, type Pre } from "./shape";

export const BELL_BOX: [number, number, number, number] = [-52, -44, 52, 46];

/** Between two scallops, where only the frill under them shows. */
const CLEAR: Paint = [0, 0, 0, 0];

export function paintBell(ctx: Ctx, pre: Pre, mood: Mood) {
  const shape = bellOf(pre),
    m = COLORS[pre],
    g = m.glass[mood];
  paintLathe(ctx, shape, FRONT, (at) => {
    if (at.within) return CLEAR;
    const above = at.p.y - shape.hem!(at.around),
      // Its storm shines up from below, brightest behind the face.
      pool = smooth(26, -10, at.p.y) * clamp(at.seen.z) ** 1.5 * 0.75,
      c = glass({ ...at, pool, fold: creaseAt(pre, at.p, at.around) }, g),
      // Each scallop has a bright lip.
      lip = 1 - smooth(0.8, 5, above),
      [r, gr, b] = blend([c[0], c[1], c[2]], g.edge, lip * 0.75);
    return [r, gr, b, Math.max(c[3] ?? 1, lip)];
  });
}
export function paintFrill(ctx: Ctx, pre: Pre, mood: Mood) {
  const shape = frillOf(pre),
    g = COLORS[pre].under[mood];
  paintLathe(ctx, shape, FRONT, (at) => {
    if (at.within) return CLEAR;
    const above = at.p.y - shape.hem!(at.around),
      c = glass({ ...at, pool: smooth(-14, -34, at.p.y) * 0.4 }, g),
      // In the bell's shade above, bright at its lip.
      shade = smooth(-30, -20, at.p.y) * 0.5,
      lip = 1 - smooth(0.6, 3, above),
      dim = blend([c[0], c[1], c[2]], g.deep, shade),
      [r, gr, b] = blend(dim, g.edge, lip * 0.7);
    return [r, gr, b, Math.max(c[3] ?? 1, lip)];
  });
}
