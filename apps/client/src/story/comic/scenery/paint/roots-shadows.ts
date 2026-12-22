/**
 * The shade of what stands in the Roots' hall, in two parts:
 *
 * - `footShade`: the dark where a thing meets the floor. It is painted in:
 *   it is there in any light.
 * - `thrownShades`: their shadows along the floor, away from the hall's
 *   one light. A picture of its own (`roots-shade`), shown as strong as the
 *   light burns (backdrops/roots.ts `lamplit`): a dim hall has none.
 */
import { HALL } from "../roots-frame";
import { ROOTS } from "./roots-palette";
import { reaches } from "./roots-light";
import { bloom, shadowLayer, trace, type Ctx } from "./brush";
import type { Point } from "./roots-wood";

export const footShade = (c: Ctx, x: number, y: number, rx: number, a = 0.5) =>
  bloom(
    c,
    x,
    y,
    rx,
    rx * 0.16,
    ROOTS.earthDeep,
    a * (0.6 + reaches(x, y) * 0.4),
  );

/** What throws a shadow: where it meets the floor, and how high it stands. */
export interface Caster {
  /** Along its foot, end to end (one point: a thing `wide` across). */
  foot: readonly Point[];
  wide: number;
  tall: number;
}

/** Shadow for each px of height: the light is low, so they are long. */
const LONG = 1.5;
const LONGEST = 380;
/** The hall's dark, for a shadow (paint-kit.ts shadowLayer's tint). */
const ROOTS_SHADE = "28,18,24";

/** The outline of a caster's shadow, `share` of its full length. */
function shadowOf({ foot, wide, tall }: Caster, share: number): Point[] {
  const { light } = HALL;
  const long = Math.min(LONGEST, tall * LONG) * share;
  const away = ([x, y]: Point): Point => {
    const dx = x - light.x,
      dy = y - light.y,
      d = Math.hypot(dx, dy) || 1;
    return [x + (dx / d) * long, y + (dy / d) * long];
  };
  if (foot.length > 1) return [...foot, ...foot.map(away).reverse()];
  // Round its foot, from its two sides out to a rounded end, a little wider.
  const [[x, y]] = foot;
  const way = Math.sign(x - light.x) || 1;
  const arc = (from: number, by: number, r: number, [cx, cy]: Point) =>
    Array.from({ length: 13 }, (_, i): Point => {
      const a = from + (i / 12) * by;
      return [cx + Math.cos(a) * r * way, cy + Math.sin(a) * r * 0.24];
    });
  return [
    ...arc(Math.PI / 2, Math.PI, wide / 2, [x, y]),
    ...arc(
      -Math.PI / 2,
      Math.PI,
      (wide / 2) * (1 + 0.25 * share),
      away([x, y]),
    ),
  ];
}

/**
 * Every caster's shadow, one shade however many overlap: firm near its foot,
 * softer and paler the further it falls.
 */
export function thrownShades(c: Ctx, casters: readonly Caster[]) {
  for (const [share, alpha, blur] of [
    [1, 0.34, 15],
    [0.62, 0.26, 9],
    [0.3, 0.22, 5],
  ] as const)
    shadowLayer(
      c,
      (layer) => {
        for (const caster of casters) {
          trace(layer, shadowOf(caster, share));
          layer.fill();
        }
      },
      alpha,
      blur,
      ROOTS_SHADE,
    );
}
