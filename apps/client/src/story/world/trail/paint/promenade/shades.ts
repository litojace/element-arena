/**
 * Every shade on the Promenade falls one way: from the light at its end,
 * the Keeper's doors, so west of what stands before them and east of what
 * stands past them. (The lamp by the first stage stands east of all it
 * lights by night, so it agrees.) What goes back from the eye, the gate
 * and the glasshouses, shades from its own footprint.
 */
import {
  trace,
  type castShade,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import type { Placement } from "../trail-placement";
import { gateFoot } from "./gate";
import {
  ART_BOXES,
  COLONNADE,
  PROMENADE_SHAPES,
  type PromenadeKind,
} from "./shapes";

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

/** What stands on the ground: each column of the colonnade by itself. */
function feet(p: Placement): { x: number; half: number }[] {
  const { w, foot = 0.86 } = PROMENADE_SHAPES[p.kind as PromenadeKind];
  if (p.kind !== "colonnade") return [{ x: p.x, half: (w * p.k * foot) / 2 }];
  const k = (w * p.k) / ART_BOXES.colonnade.w;
  const { columns, gap, r } = COLONNADE;
  return Array.from({ length: columns }, (_, i) => ({
    x: p.x + (i - (columns - 1) / 2) * gap * k,
    half: r * 1.5 * k,
  }));
}

/** From its foot `way`, at most `far`, longer the taller it stands. */
function standing(g: Ctx, p: Placement, way: number, far: number) {
  const { h, backdrop } = PROMENADE_SHAPES[p.kind as PromenadeKind];
  for (const { x, half } of feet(p)) {
    const reach = backdrop ? 0 : Math.min(far, h * p.k * 0.3, half * 2.6);
    g.beginPath();
    g.ellipse(
      x + (way * reach) / 2,
      p.y - 1,
      half * 0.94 + reach / 2,
      Math.max(3.4, Math.min(8, half * 0.17)),
      0,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
}

export function promenadeShades(
  c: Ctx,
  placements: readonly Placement[],
  light: number,
  cast: typeof castShade,
) {
  const wayOf = (p: Placement) => (p.x > light ? 1 : -1);
  const lay = (off: number, blur: number) =>
    cast(
      c,
      (g) => {
        for (const p of placements)
          for (const foot of footprints(p)) {
            trace(
              g,
              foot.map(([x, y]): P => [x + wayOf(p) * off, y + 2.5]),
            );
            g.fill();
          }
      },
      blur,
    );
  lay(13, 7);
  lay(2, 2.5);
  const layStanding = (far: number, blur: number) =>
    cast(
      c,
      (g) => {
        for (const p of placements)
          if (!footprints(p).length) standing(g, p, wayOf(p), far);
      },
      blur,
    );
  layStanding(46, 4.3);
  layStanding(4, 1.8);
}
