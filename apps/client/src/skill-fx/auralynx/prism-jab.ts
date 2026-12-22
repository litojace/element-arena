import { smoothstep } from "../../animation/fade-curves";
import { shard } from "../../fx-bits/crystal";
import { fxFor } from "../../fx-engine";
import { hash } from "../../fx-kits";
import { leaf } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { facetTones, splinters } from "./splinters";

/**
 * Prism Jab: three points of crystal grown over her paw, jabbed once to the
 * end of her reach, where they splinter.
 */
/** Her front paw on the front art. */
const PAW = [128, 148] as const;
/** Seconds: out to full reach, breaking, and the last splinter gone. */
const OUT = 0.05,
  BREAKS = 0.13,
  LASTS = 0.42;
/** The three points: how far back, how long, how wide, turned how much. */
const POINTS = [
  { back: 13, long: 22, half: 4.4, turn: -0.34 },
  { back: 12, long: 20, half: 4.2, turn: 0.36 },
  { back: 0, long: 38, half: 6.4, turn: 0 },
];

const cast: MoveFx["cast"] = (scene, a, x, y, angle, color, shot, at) => {
  const fx = fxFor(scene),
    start = at?.() ?? { x, y },
    seed = hash(x + y * 3) * 50,
    [dx, dy] = [Math.cos(angle), Math.sin(angle)];
  shot(LASTS * 1000, (k) => {
    const t = k * LASTS,
      here = at?.() ?? start,
      paw = at?.part?.("armR", ...PAW) ?? {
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
      whole = 1 - smoothstep(BREAKS - 0.02, BREAKS + 0.02, t);
    if (whole > 0) {
      fx.floorSolid
        .fillStyle(0x2c2358, 0.22 * whole)
        .fillEllipse(nose.x - dx * 15, nose.y + 12, 30, 7);
      // Where it came through, thin and gone before it breaks.
      const fades = 1 - smoothstep(0.04, BREAKS, t);
      for (let i = 0; i < 3; i++)
        leaf(
          fx.solid,
          {
            x: paw.x - dy * (i - 1) * 4,
            y: paw.y + dx * (i - 1) * 4,
          },
          { x: nose.x - dx * 24, y: nose.y - dy * 24 },
          2,
          facetTones(color, i).core,
          0.75 * fades,
        );
      POINTS.forEach(({ back, long, half, turn }, i) =>
        shard(
          fx.solid,
          {
            x: nose.x - dx * (back + long * 0.62) - dy * turn * 22,
            y: nose.y - dy * (back + long * 0.62) + dx * turn * 22,
          },
          angle + turn,
          long,
          half,
          0.5 - i * 0.2,
          facetTones(color, i),
          whole,
        ),
      );
    }
    if (t > BREAKS)
      splinters(
        fx,
        { x: nose.x - dx * 12, y: nose.y - dy * 12 },
        10,
        fx.lavish ? 2 : 1,
        fx.reduced ? 8 : 22,
        8,
        t - BREAKS,
        LASTS - BREAKS,
        seed,
        color,
      );
  });
};

export const prismJab: MoveFx = { cast, hit: () => undefined };
