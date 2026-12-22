import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, hash } from "../../fx-kits";
import type { CrystalTones } from "../../ultimate-fx/crystal";
import { hold, type Moment } from "../../ultimate-fx/held";
import type { Pt } from "../../ultimate-fx/solids";
import type { LastingFx, MoveFx } from "../move";
import { facetTones } from "./splinters";

/**
 * Facet Guard: six panes of cut crystal stand round her at the waist and
 * turn while the guard holds, catching the light in turn. The moment it is
 * over they stop, drop flat and fade. They stay under her chin.
 */
const PANES = 6;
/** Half the ring they walk, across and down; their middle under hers. */
const WIDE = 34,
  DEEP = 14,
  WAIST = 9;
const HIGH = 18,
  HALF = 10;
/** Seconds to drop and fade, and to turn once round. */
const GOES = 0.38,
  ROUND = 2.6;

/** One pane on its foot at `at`: `face` is how much of it we see. */
function pane(
  fx: Fx,
  at: Pt,
  face: number,
  high: number,
  shine: number,
  tones: CrystalTones,
  alpha: number,
) {
  const g = fx.stand(at.y),
    half = HALF * (0.28 + 0.72 * Math.abs(face)),
    spot = (u: number, v: number): Pt => ({
      x: at.x + u * half,
      y: at.y - v * high + u * face * 1.5,
    }),
    edge = [
      spot(-1, 0.26),
      spot(-1, 0.76),
      spot(-0.45, 1),
      spot(0.45, 1),
      spot(1, 0.76),
      spot(1, 0.26),
      spot(0.4, 0),
      spot(-0.4, 0),
    ];
  g.lineStyle(2.8, tones.ink, alpha).strokePoints(edge, true, true);
  g.fillStyle(tones.mid, 0.94 * alpha).fillPoints(edge, true);
  g.fillStyle(tones.lit, 0.94 * alpha).fillPoints(
    [edge[0], edge[1], edge[2], spot(-0.3, 0.7), spot(-0.3, 0.3), edge[7]],
    true,
  );
  g.fillStyle(tones.shade, 0.94 * alpha).fillPoints(
    [edge[4], edge[5], edge[6], spot(0.4, 0.3), spot(0.4, 0.7)],
    true,
  );
  if (shine > 0.02)
    g.fillStyle(tones.core, shine * alpha).fillPoints(edge, true);
  g.lineStyle(1.3, tones.core, 0.95 * alpha).strokePoints(
    [edge[1], edge[2], edge[3]],
    false,
  );
}

interface Guard {
  at: Pt;
  color: number;
}
function drawGuard(fx: Fx, { held, age, gone }: Moment<Guard>) {
  // Up at once: it guards from the first moment.
  const up = smoothstep(-0.04, 0.1, age),
    // They stop turning as it ends.
    turned = fx.reduced ? 0.4 : age - gone * GOES,
    drop = smoothstep(0, 0.45, gone),
    alpha = up * (1 - smoothstep(0.55, 1, gone)),
    { at, color } = held;
  Array.from({ length: PANES }, (_, i) => {
    const a = (i / PANES + turned / ROUND) * TAU;
    return { i, a, near: Math.sin(a) };
  })
    .sort((p, q) => p.near - q.near)
    .forEach(({ i, a, near }) => {
      const out = 1.25 - 0.25 * up + 0.12 * drop,
        lands = 9 * drop,
        // A gleam passes over whichever faces the light.
        shine = 0.75 * Math.max(0, Math.cos(a - Math.PI * 1.15)) ** 8;
      pane(
        fx,
        {
          x: at.x + Math.cos(a) * WIDE * out,
          y: at.y + WAIST + HIGH * 0.5 + near * DEEP * out + lands * 0.4,
        },
        near,
        HIGH * up * (1 - 0.82 * drop) + 2 * hash(i),
        shine * (1 - drop),
        facetTones(color, i),
        alpha,
      );
    });
}

const lasting: LastingFx = (scene, { id, x, y, color }) =>
  hold<Guard>(
    scene,
    `facet-guard:${id}`,
    { at: { x, y }, color },
    GOES,
    drawGuard,
  );

/** Nothing of its own: the panes are there from the first frame. */
const cast: MoveFx["cast"] = (scene, _a, x, y, _angle, color) =>
  fxFor(scene).burst({
    x,
    y: y + WAIST,
    z: 8,
    count: 5,
    kind: "debris",
    color: [facetTones(color, 0).lit, facetTones(color, 1).lit],
    speed: [40, 110],
    up: [40, 110],
    life: [0.3, 0.45],
    size: [1.6, 2.6],
    grav: 900,
  });

export const facetGuard: MoveFx = { cast, lasting };
