import { smoothstep } from "../../animation/fade-curves";
import { aimedLayer } from "../../fx-bits/aimed";
import { shard } from "../../fx-bits/crystal";
import { landmark } from "../../fx-bits/landmarks";
import { fxFor } from "../../fx-engine";
import { hash } from "../../fx-kits";
import { PRISM } from "../../ultimate-fx/crystal";
import { leaf } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { facetTones, splinters } from "./splinters";

/**
 * Prism Jab: three points of crystal grown over her paw, jabbed once to the
 * end of her reach, where they splinter.
 */
/** Seconds: out to full reach, breaking, and the last splinter gone. */
const OUT = 0.05,
  BREAKS = 0.16,
  LASTS = 0.46;
/** The three points: how far back, how long, how wide, turned how much, which light. */
const POINTS = [
  { back: 17, long: 31, half: 6.4, turn: -0.38, hue: 0 },
  { back: 16, long: 28, half: 6, turn: 0.4, hue: 2 },
  { back: 0, long: 52, half: 9, turn: 0, hue: 1 },
];

const cast: MoveFx["cast"] = (scene, a, x, y, angle, color, shot, at) => {
  const fx = fxFor(scene),
    start = at?.() ?? { x, y },
    seed = hash(x + y * 3) * 50,
    [dx, dy] = [Math.cos(angle), Math.sin(angle)];
  shot(LASTS * 1000, (k) => {
    const t = k * LASTS,
      here = at?.() ?? start,
      paw = landmark(at, "auralynx", "paw") ?? {
        x: here.x + dx * 14,
        y: here.y + dy * 14 + 4,
      },
      out = smoothstep(-OUT, OUT, t),
      tip = { x: here.x + dx * a.range, y: here.y + dy * a.range + 7 },
      // The nose of the long point is what reaches the end.
      from = { x: paw.x + dx * 30, y: paw.y + dy * 30 },
      nose = {
        x: from.x + (tip.x - from.x) * out,
        y: from.y + (tip.y - from.y) * out,
      },
      whole = 1 - smoothstep(BREAKS - 0.02, BREAKS + 0.02, t),
      g = aimedLayer(fx, here, angle);
    if (whole > 0) {
      fx.floorSolid
        .fillStyle(0x2c2358, 0.22 * whole)
        .fillEllipse(nose.x - dx * 15, nose.y + 12, 42, 9);
      // Where it came through: light fanned from her paw, thin, and gone
      // before it breaks.
      const fades = 1 - smoothstep(0.04, BREAKS, t);
      for (let i = 0; i < 3; i++)
        leaf(
          g,
          {
            x: paw.x - dy * (i - 1) * 2,
            y: paw.y + dx * (i - 1) * 2,
          },
          {
            x: nose.x - dx * 34 - dy * (i - 1) * 5,
            y: nose.y - dy * 34 + dx * (i - 1) * 5,
          },
          4,
          PRISM[i],
          0.8 * fades,
          0,
        );
      POINTS.forEach(({ back, long, half, turn, hue }, i) =>
        shard(
          g,
          {
            x: nose.x - dx * (back + long * 0.62) - dy * turn * 22,
            y: nose.y - dy * (back + long * 0.62) + dx * turn * 22,
          },
          angle + turn,
          long,
          half,
          0.5 - i * 0.2,
          facetTones(color, hue),
          whole,
        ),
      );
    }
    if (t > BREAKS)
      splinters(
        fx,
        { x: nose.x - dx * 12, y: nose.y - dy * 12 },
        10,
        fx.lavish ? 3 : 2,
        fx.reduced ? 10 : 30,
        11,
        t - BREAKS,
        LASTS - BREAKS,
        seed,
        color,
      );
  });
};

export const prismJab: MoveFx = { cast, hit: () => undefined };
