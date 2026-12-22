// Lullaby Rings: ribbons of night roll out from it, ruled like a stave, with
// its notes riding on them. The ribbon is exactly as wide as what it hits.
import {
  SOMNARA,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawPuff, drawRising, trunkOf } from "./clouds";
import { DREAM } from "./palette";

export const LULLABY_LIFE = 1.3;
const WIDE = SOMNARA.lullaby.width;
/** Notes are this far apart along a ring, and never more than this many (px). */
const APART = 190,
  MOST = 14;

/** The first notes gather at its trunk. */
export function lullabyWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w);
  drawRising(stage, trunkOf(stage), u * 1.1, {
    picture: (i) => `note-${i % 2}`,
    count: 3,
    high: 46,
    out: 34,
    life: 1.5,
    scale: 0.6,
    way: stage.boss.angle ?? 0,
  });
}
export function drawLullaby(stage: Stage, { age }: Landing) {
  drawRising(stage, trunkOf(stage), age, {
    picture: (i) => `note-${i % 2}`,
    count: stage.low ? 3 : 5,
    high: 60,
    out: 90,
    life: 0.95,
    scale: 0.75,
    way: stage.boss.angle ?? 0,
  });
}
/** The ribbon of night, its two edges and the lines ruled on it. */
function ribbon(
  { fx, low }: Stage,
  x: number,
  y: number,
  r: number,
  a: number,
) {
  const g = fx.floorSolid,
    inner = Math.max(0, r - WIDE);
  if (inner)
    g.lineStyle(WIDE * 2, DREAM.night[1], 0.72 * a).strokeCircle(x, y, r);
  else g.fillStyle(DREAM.night[1], 0.72 * a).fillCircle(x, y, r + WIDE);
  for (const line of low ? [0] : [-11, 0, 11])
    if (r + line > 4)
      g.lineStyle(1.6, DREAM.cloud[1], 0.75 * a).strokeCircle(x, y, r + line);
  g.lineStyle(4.5, DREAM.cloud[2], a).strokeCircle(x, y, r + WIDE - 2);
  if (inner) g.lineStyle(3, DREAM.cloud[1], a).strokeCircle(x, y, inner + 1.5);
}
export function drawRings(stage: Stage) {
  for (const ring of stage.state.raid!.dreamRings ?? []) {
    if (ring.startedAt > stage.time) continue;
    const { x, y, radius: r } = ring,
      show =
        smooth((stage.time - ring.startedAt) / 0.1) *
        (1 - 0.5 * smooth((r - SOMNARA.lullaby.radius + 60) / 60));
    ribbon(stage, x, y, r, show);
    if (r < 40) continue;
    const count = Math.min(
        stage.low ? MOST / 2 : MOST,
        Math.max(4, Math.round((r * TAU) / APART)),
      ),
      // They keep their places as the ring grows: more come in between.
      spin = hash(ring.id) * TAU + stage.time * 0.12;
    for (let i = 0; i < count; i++) {
      const a = spin + (i / count) * TAU,
        nx = x + Math.cos(a) * r,
        ny = y + Math.sin(a) * r;
      if (!stage.sees(nx, ny, 40, 60)) continue;
      const beat = Math.abs(Math.sin(stage.time * 5.2 + i * 1.3));
      stage.put(`note-${i % 2}`, nx, ny + 4, 4 + 9 * beat, {
        scale: 0.72,
        tall: 0.94 + 0.12 * beat,
        turn: 0.16 * Math.sin(stage.time * 5.2 + i * 2),
        alpha: show,
      });
    }
    if (stage.low) continue;
    // Shreds of cloud it has torn off the floor, left behind.
    for (let i = 0; i < count; i++) {
      const s = ring.id + i * 5,
        a = spin + ((i + 0.5) / count) * TAU,
        life = (stage.time * 1.5 + hash(s)) % 1,
        far = r - WIDE - 8 - 44 * life;
      if (far > 30)
        drawPuff(stage, x + Math.cos(a) * far, y + Math.sin(a) * far, 0, s, {
          scale: 0.34 * (1 - life),
          alpha: 0.9 * show * (1 - life),
        });
    }
  }
}
