import { mix } from "../fx-timing";
import {
  drawsTriangles,
  glint,
  glow,
  nearness,
  SHADE,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type Pt,
} from "./aura-kit";
import {
  deg,
  farBody,
  lightInside,
  NECK,
  nearBody,
  R,
  tailTuft,
} from "./dragon-body";
import { sleepingHead } from "./dragon-head";
import { LIGHT } from "./dragon-paper";
import { still } from "./still-part";

/**
 * Ember Festival (Epic, a season's): a paper festival dragon curled up asleep
 * all the way round the fighter, its chin on its own tail. It stays where it
 * lies: it breathes, and a warm light wanders along inside its paper.
 */

/** Milliseconds from one breath to the next. */
const BREATH = 3000;

const shades = still((g, s) => {
  // What it throws on the floor: a dark band a little to the right and down.
  const n = drawsTriangles(g) ? 9 : 26,
    ring = (r: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const p = spot(s, (i / n) * TAU, r);
        return { x: p.x + 2, y: p.y + 1.6 };
      });
  strip(g, ring(R + 8), ring(R - 2), SHADE, 0.3);
});
/** The light it lets fall on the floor in front, as each of the two inside it
 *  comes by. */
function lightOnFloor(s: AuraStage) {
  for (const half of [0, 0.5]) {
    const a = NECK + turnAt(s) + half * TAU,
      k = nearness(a);
    if (k > 0)
      glow(s.back, spot(s, a, R), mix(10, 19, k), 0xffa733, 0.75 * k, s.flat);
  }
}
/** A spark that leaves its nose with every breath out. */
function spark(s: AuraStage, chin: Pt) {
  const k = (((s.t / BREATH) % 1) + 1) % 1,
    up = Math.sin(Math.min(1, k * 1.25) * Math.PI);
  glint(
    s.front,
    { x: chin.x + 13 + k * 5, y: chin.y + 2 - k * 13 },
    3.4,
    up,
    LIGHT,
  );
}

export function drawSeasonEmber(s: AuraStage) {
  const chin = spot(s, deg(130), R + 1, 16);
  shades(s.back, s);
  if (s.lavish) lightOnFloor(s);
  farBody(s.back, s);
  nearBody(s.front, s);
  lightInside(s);
  tailTuft(s.front, s);
  const breath = 0.5 + 0.5 * swing(s, BREATH);
  sleepingHead(s.front, s, { x: chin.x, y: chin.y - breath });
  if (s.lavish && !s.reduced) spark(s, chin);
}
