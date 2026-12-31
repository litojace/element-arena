import { mix } from "../../../pets/pet-colour";
import { deep, fill, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import { buckle, coil, felt, LEATHER, mat } from "../climber-kit";
import type { LookDraw, SkinLook } from "../look";
import { roundDome } from "./around-dome";
import {
  CROWN,
  domeOf,
  HAT_AT,
  isBehind,
  onDome,
  overDome,
  pastShell,
} from "./dome";

/** Tiny Climber: its shell is the pack, the mat on top, the coil at its side. */
const draw: LookDraw = (p, view) => {
  const { x, top } = domeOf(view);
  const at = CROWN[view];
  const canvas = p.c.accent;
  const flap = "M8 20H92V47Q84 55 74 51Q62 58 50 54.6Q38 58 26 51Q16 55 8 47Z";
  const strap = (d: string) => stroke(d, p.line, 6.4) + stroke(d, LEATHER, 4);
  const coils = roundDome(view, [
    {
      lon: 90,
      down: 19,
      out: 0.96,
      flat: true,
      size: 0.94,
      draw: () => coil(p),
    },
  ]);
  return {
    body: {
      shell: {
        dome: mix(canvas, p.c.body, 0.16),
        smooth: true,
        on:
          overDome(
            view,
            stroke("M50 56V80M10 64Q50 72 90 64", deep(canvas), 1.7, 0.6) +
              fill(flap, mix(canvas, p.c.body, 0.5)) +
              oval(37, 38, 12, 6, "#fff", 0.3, -20) +
              stroke(flap, p.line, 1.9) +
              `<path d="${flap}" transform="translate(0 -3.4)" fill="none" stroke="${lit(p.c.body, 0.6)}" stroke-width="1.2" stroke-dasharray="3 2.6"/>` +
              strap("M33 24Q28 42 28 80") +
              strap("M67 24Q72 42 72 80"),
          ) +
          onDome(view, buckle(p), 28.6, 55) +
          onDome(view, buckle(p), 71.4, 55),
        rim: LEATHER,
      },
    },
    behind: pastShell(view, felt(p, view), 6),
    hat:
      at && put(felt(p, view), at.x, at.y - 1, { turn: -5, sx: at.k * 0.96 }),
    on: {
      body:
        // From behind the coil hangs over the middle of the pack.
        (isBehind(view)
          ? onDome(view, coil(p), 50, 56, { size: 0.86 })
          : coils.near) + put(mat(p, view), x, top + 2.6),
    },
  };
};
export const shellkinClimber: SkinLook = { draw, hatAt: HAT_AT };
