import type { Ability } from "@arena/shared";
import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { ease, type Follow, type Shot } from "../../fx-kits";
import { fillBetween } from "../../graphics-list/band-shape";
import { clamp01 } from "../../skins/fx-timing";
import { onRing, SQ, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { plate, plateHit, plateOf } from "./plate";

/**
 * Scale Swipe: three overlapping plates rake round in front of Pangrove and
 * leave three cuts in the floor, side by side.
 */
const FEET = WORLD_ART.fighterFeet;
const LASTS = 300;
/** They are across by this moment (ms): the hit is at the start. */
const RAKES = 110;
/** Each plate: how far out along the reach, how long, how far behind. */
const PLATES = [
  { out: 0.5, long: 44, late: 0 },
  { out: 0.7, long: 48, late: 0.08 },
  { out: 0.88, long: 44, late: 0.17 },
];

/** How far either side of the aim it reaches (the server's arc). */
export const swipeHalf = (a: Ability) => Math.acos(a.arc ?? 0.3);

function swipe(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = plateOf(color),
    half = swipeHalf(a),
    // Turned the way it faces, so it always comes round from behind.
    turn = Math.cos(angle) < 0 ? -1 : 1,
    way = (t: number) => angle + turn * half * (t * 2 - 1);
  shot(LASTS, (k) => {
    const { x, y } = at?.() ?? { x: x0, y: y0 },
      foot = y + FEET - 8,
      ms = k * LASTS,
      fade = 1 - smoothstep(0.45, 1, k);
    for (const p of PLATES) {
      const r = a.range * p.out,
        t = fx.reduced ? 1 : ease(clamp01(ms / RAKES - p.late)),
        n = Math.max(3, Math.ceil(t * 14));
      if (t <= 0.03) continue;
      // Its cut: thin where it began, widest behind the plate.
      const cut = (side: number): Pt[] =>
          Array.from({ length: n + 1 }, (_, i) => {
            const s = i / n,
              wide = 4.4 * Math.sin(Math.min(1, s * 1.25) * Math.PI * 0.62);
            return onRing(x, foot, r + side * wide, way(s * t * 0.97 + 0.015));
          }),
        outer = cut(1),
        inner = cut(-1),
        floor = fx.floorSolid;
      // Lit along its lower lip.
      fillBetween(floor.fillStyle(tones.lit, 0.55 * fade), outer, inner, 1.8);
      fillBetween(floor.fillStyle(tones.ink, 0.62 * fade), outer, inner);
      // The plate itself, edge down in the cut, leaning into the swing.
      const a1 = way(t),
        q = onRing(x, foot, r, a1),
        tx = -Math.sin(a1) * turn,
        ty = Math.cos(a1) * turn * SQ,
        gone = 1 - smoothstep(RAKES + 20, RAKES + 110, ms);
      plate(
        fx.stand(q.y + 3),
        q.x - tx * 4,
        q.y - 14 - ty * 4,
        { x: tx * p.long, y: ty * p.long + 10 },
        {
          x: Math.cos(a1) * p.long * 0.36,
          y: Math.sin(a1) * p.long * 0.36 * SQ - 9,
        },
        tones,
        gone,
      );
    }
  });
}

export const scaleSwipe: MoveFx = { cast: swipe, hit: plateHit };
