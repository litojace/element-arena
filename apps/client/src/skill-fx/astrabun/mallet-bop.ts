import { smoothstep } from "../../animation/fade-curves";
import { aimedLayer } from "../../fx-bits/aimed";
import { fxFor } from "../../fx-engine";
import type { MoveFx } from "../move";
import { flourKnocked, flouredFan } from "./dough";
import { BARREL, flourTrail, grip, mallet } from "./mallet";

/**
 * Mallet Bop: "A bonk with the mochi mallet." The mallet swings round in
 * front, level with the waist, to the very end of its reach. It is dead ahead
 * the moment it hurts, the flour of the first half already in the air. Whoever it bonks gives off a puff.
 */
const /** Seconds from dead ahead to the end of the swing. */
  SWINGS = 0.16,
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
      swung = fx.reduced ? 0.5 : smoothstep(-SWINGS, SWINGS, t),
      to = angle - spread + 2 * spread * swung,
      on = (way: number, far: number) => ({
        x: waist.x + Math.cos(way) * far,
        y: waist.y + Math.sin(way) * far,
      }),
      alpha = smoothstep(-0.04, 0.01, t) * (1 - smoothstep(0.17, 0.27, t)),
      hangs = 1 - smoothstep(0.14, LASTS, t);
    flouredFan(fx, waist, a.range, angle, spread, color, hangs * 0.5);
    if (!fx.reduced)
      flourTrail(
        fx.solid,
        on,
        angle - spread + 2 * spread * smoothstep(0.05, LASTS, t),
        to,
        r,
        hangs,
      );
    if (alpha > 0.5) at?.swings?.();
    mallet(
      // Swung above its waist it is behind the rabbit: never over a face.
      aimedLayer(fx, here, to),
      grip(at, here, to),
      on(to, r),
      to + Math.PI / 2,
      color,
      alpha,
    );
  });
};

export const malletBop: MoveFx = { cast, hit: flourKnocked };
