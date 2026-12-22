/**
 * The shade of what goes back from the eye on the Promenade, the gate and
 * the glasshouses: its own footprint, moved west, away from the doors'
 * light, where the shared round shade (prop-paint.ts) would leave it afloat.
 */
import {
  trace,
  type castShade,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import type { Placement } from "../trail-placement";
import { gateFoot } from "./gate";
import { ART_BOXES, PROMENADE_SHAPES } from "./shapes";

type P = [number, number];

/** Where a glasshouse's walls stand in its box (draw.ts's view of it). */
const WALLS: readonly P[] = [
  [290, 0],
  [1050, 0],
  [1050, -100],
  [24, -100],
];

function houseFoot(p: Placement): P[] {
  const box = ART_BOXES.peachGlasshouse;
  const k = (PROMENADE_SHAPES.peachGlasshouse.w * p.k) / box.w;
  return WALLS.map(([x, y]) => [
    p.x + (x - box.w / 2) * k * (p.flip ? -1 : 1),
    p.y + (y - 8) * k,
  ]);
}

const footprints = (p: Placement): P[][] =>
  p.kind === "westGate"
    ? gateFoot(p)
    : p.kind.endsWith("Glasshouse")
      ? [houseFoot(p)]
      : [];

export function footprintShades(
  c: Ctx,
  placements: readonly Placement[],
  cast: typeof castShade,
) {
  const feet = placements.flatMap(footprints);
  const lay = (dx: number, dy: number, blur: number) =>
    cast(
      c,
      (g) => {
        g.translate(dx, dy);
        for (const foot of feet) {
          trace(g, foot);
          g.fill();
        }
      },
      blur,
    );
  lay(-13, 3, 7);
  lay(-2, 2, 2.5);
}
