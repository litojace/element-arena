import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { MOONLIT } from "../../ultimate-fx/full-moon";
import type { MoveFx } from "../move";
import { flourKnocked, flouredFan } from "./dough";
import { BARREL, mallet } from "./mallet";

/**
 * Mallet Bop: "A bonk with the mochi mallet." It swings the mallet round in
 * front, level with the waist, to the very end of its reach: the flour on it
 * hangs in the air behind it. Whoever it bonks gives off a puff.
 */
const SWINGS = 0.15,
  LASTS = 0.32;

const cast: MoveFx["cast"] = (scene, a, x, y, angle, color, shot, at) => {
  const fx = fxFor(scene),
    start = at?.() ?? { x, y },
    spread = Math.acos(a.arc ?? 0.3),
    r = a.range - BARREL.wide;
  shot(LASTS * 1000, (k) => {
    const t = k * LASTS,
      here = at?.() ?? start,
      waist = { x: here.x, y: here.y + 5 },
      swung = fx.reduced ? 0.5 : smoothstep(-0.04, SWINGS, t),
      to = angle - spread + 2 * spread * swung,
      on = (way: number, far: number) => ({
        x: waist.x + Math.cos(way) * far,
        y: waist.y + Math.sin(way) * far,
      }),
      alpha = smoothstep(-0.03, 0.02, t) * (1 - smoothstep(0.17, 0.27, t)),
      hangs = 1 - smoothstep(0.14, LASTS, t);
    flouredFan(fx, waist, a.range, angle, spread, color, hangs * 0.5);
    if (!fx.reduced) {
      // The flour's trail: a crescent, thin where the swing began.
      const n = 16,
        from = angle - spread + 2 * spread * smoothstep(0.05, LASTS, t),
        side = (s: number, grow: number) =>
          Array.from({ length: n + 1 }, (_, i) => {
            const u = i / n;
            return on(
              from + (to - from) * u,
              r + s * (BARREL.wide * 0.62 * u * hangs + grow),
            );
          }),
        trail = (grow: number) => [
          ...side(1, grow),
          ...side(-1, grow).reverse(),
        ];
      if (to - from > 0.06) {
        fx.solid
          .fillStyle(MOONLIT.ink, 0.5 * hangs)
          .fillPoints(trail(1.4), true);
        fx.solid.fillStyle(0xfffaf2, 0.92 * hangs).fillPoints(trail(0), true);
      }
    }
    mallet(fx.solid, on(to, 20), on(to, r), to + Math.PI / 2, color, alpha);
  });
};

export const malletBop: MoveFx = { cast, hit: flourKnocked };
