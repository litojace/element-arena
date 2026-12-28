// Lullaby Rings: ribbons of night roll out from it, ruled like a stave, with
// its notes riding on them. The ribbon is exactly as wide as what it hits.
import {
  SOMNARA,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { drawBand } from "../kit/band";
import type { Landing } from "../kit/landings";
import { hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawBreath, drawPuff } from "./clouds";
import { DREAM } from "./palette";
import type { Gone, Thing } from "../kit/vanished";

export const LULLABY_LIFE = 1.3;
const WIDE = SOMNARA.lullaby.width;
/** Notes are this far apart along a ring, and never more than this many (px). */
const APART = 215,
  MOST = 12;
/** Its notes come up as it leaves the body, from here to here: none stands before its face (px). */
const PAST_IT = [108, 160] as const;
/** The five lines of its stave: how far apart, from the ribbon's middle out (px). */
const LINES = [-2, -1, 0, 1, 2].map((n) => n * 0.44 * WIDE);

/** The first notes leave by the side of its mouth. */
export function lullabyWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w);
  drawBreath(stage, u * 1.1, {
    picture: (i) => `note-${i % 2}`,
    count: 3,
    far: 24,
    high: 70,
    life: 1.5,
    scale: 0.6,
  });
}
export function drawLullaby(stage: Stage, { age }: Landing) {
  drawBreath(stage, age, {
    picture: (i) => `note-${i % 2}`,
    count: stage.low ? 3 : 5,
    far: 60,
    high: 90,
    life: 0.95,
    scale: 0.75,
  });
}
/** The ribbon of night, its edge and the five lines ruled on it. */
function ribbon(stage: Stage, x: number, y: number, r: number, a: number) {
  const g = stage.fx.floorSolid,
    inner = Math.max(0, r - WIDE);
  if (inner) drawBand(stage, x, y, r, WIDE * 2, DREAM.night[1], 0.72 * a);
  else g.fillStyle(DREAM.night[1], 0.72 * a).fillCircle(x, y, r + WIDE);
  for (const line of LINES)
    if (r + line > 4)
      g.lineStyle(1.1, DREAM.cloud[2], 0.5 * a).strokeCircle(x, y, r + line);
  g.lineStyle(4, DREAM.cloud[2], a).strokeCircle(x, y, r + WIDE - 2);
}
/** A bar line: across the five lines, and no further. */
function bar(
  { fx }: Stage,
  x: number,
  y: number,
  r: number,
  at: number,
  a: number,
) {
  const c = Math.cos(at),
    s = Math.sin(at),
    inner = r + LINES[0],
    outer = r + LINES[LINES.length - 1];
  fx.floorSolid
    .lineStyle(2, DREAM.cloud[2], 0.7 * a)
    .lineBetween(x + c * inner, y + s * inner, x + c * outer, y + s * outer);
}
/** How strong a ring is `r` px out: it thins as it comes to its end. */
const strengthAt = (r: number) =>
  1 - 0.5 * smooth((r - SOMNARA.lullaby.radius + 60) / 60);
/** The rings out now, to tell when one is spent. */
export const ringsNow = (stage: Stage): Thing[] =>
  (stage.state.raid!.dreamRings ?? []).map(({ id, x, y, radius }) => ({
    key: `ring-${id}`,
    kind: "ring",
    x,
    y,
    radius,
  }));
/** How long a spent ring takes to go (s). */
export const RING_GONE = 0.3;
/** Spent: the ribbon fades where it stopped. */
export const drawRingGone = (stage: Stage, g: Gone) =>
  ribbon(
    stage,
    g.x,
    g.y,
    g.radius,
    strengthAt(g.radius) * (1 - smooth(g.age / RING_GONE)),
  );
export function drawRings(stage: Stage) {
  for (const ring of stage.state.raid!.dreamRings ?? []) {
    if (ring.startedAt > stage.time) continue;
    const { x, y, radius: r } = ring,
      show = smooth((stage.time - ring.startedAt) / 0.1) * strengthAt(r);
    ribbon(stage, x, y, r, show);
    if (r < 40) continue;
    const notes = show * smooth((r - PAST_IT[0]) / (PAST_IT[1] - PAST_IT[0]));
    const count = Math.min(
        stage.low ? MOST / 2 : MOST,
        Math.max(4, Math.round((r * TAU) / APART)),
      ),
      // They keep their places as the ring grows: more come in between.
      spin = hash(ring.id) * TAU + stage.sway * 0.12,
      bars = Math.max(1, Math.round(count / 4));
    for (let i = 0; i < bars; i++)
      bar(stage, x, y, r, spin + ((i + 0.12) / bars) * TAU, show);
    for (let i = 0; i < count; i++) {
      if (notes <= 0.01) break;
      const a = spin + (i / count) * TAU,
        nx = x + Math.cos(a) * r,
        ny = y + Math.sin(a) * r;
      if (!stage.sees(nx, ny, 40, 60)) continue;
      const beat = Math.abs(Math.sin(stage.sway * 5.2 + i * 1.3));
      stage.put(`note-${i % 2}`, nx, ny + 4, 4 + 9 * beat, {
        scale: 0.92,
        tall: 0.94 + 0.12 * beat,
        turn: 0.16 * Math.sin(stage.sway * 5.2 + i * 2),
        alpha: notes,
      });
    }
    if (stage.low) continue;
    // Shreds of cloud it has torn off the floor, left behind.
    for (let i = 0; i < count; i++) {
      const s = ring.id + i * 5,
        a = spin + ((i + 0.5) / count) * TAU,
        life = (stage.sway * 1.5 + hash(s)) % 1,
        far = r - WIDE - 8 - 44 * life;
      if (far > 30)
        drawPuff(stage, x + Math.cos(a) * far, y + Math.sin(a) * far, 0, s, {
          scale: 0.34 * (1 - life),
          alpha: 0.9 * show * (1 - life),
        });
    }
  }
}
