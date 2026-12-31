/**
 * Drawing the water's pieces: a moment of a loop, rings, a wake, a sliver of
 * light. Every place with water uses these, each with its own angle, size
 * and light (plaza/plaza-water.ts from above, plaza/fight/fight-water.ts
 * from the jetty).
 */
import { riseThenThin } from "../animation/fade-curves";
import { hash } from "./swell";
import { LOOP, SHEETS, frameAt, type SheetName, type Tone } from "./sheets";
import type { Rows } from "./water-layer";
import { waterPiece } from "./water-pictures";

type G = CanvasRenderingContext2D;
/** Where a picture goes: x, y, width, height. */
export type Box = readonly [number, number, number, number];

/** How fast the water goes: nearly still with Reduce motion. */
export const waterClock = (time: number, calm: boolean) =>
  calm ? time * 0.25 : time;

/** Draw by day, and over it by night as far as it is night (0..1). */
export function bothTones(g: G, night: number, draw: (tone: Tone) => void) {
  const a0 = g.globalAlpha;
  if (night < 1) {
    g.globalAlpha = a0 * (1 - night);
    draw("day");
  }
  if (night > 0) {
    g.globalAlpha = a0 * night;
    draw("night");
  }
  g.globalAlpha = a0;
}

/** Lay a piece with plain smoothing: it is soft, and with the fine one a
 * browser makes smaller copies of a piece again at each new size. */
function stamp(g: G, cv: HTMLCanvasElement, ...box: Box) {
  const fine = g.imageSmoothingQuality;
  g.imageSmoothingQuality = "low";
  g.drawImage(cv, ...box);
  g.imageSmoothingQuality = fine;
}

/** Draw a moment of a loop into each box, one frame melting into the next.
 * Boxes that miss `rows` (heights on `g`) are left out. */
export function drawLoop(
  g: G,
  name: SheetName,
  time: number,
  boxes: readonly Box[],
  rows: Rows,
) {
  const cv = waterPiece(name);
  if (!cv) return;
  const { w, h, frames } = SHEETS[name],
    at = ((((time / LOOP) % 1) + 1) % 1) * frames,
    f = Math.floor(at),
    k = at - f,
    a0 = g.globalAlpha,
    seen = boxes.filter(([, y, , tall]) => y < rows.end && y + tall > rows.top);
  for (const [i, a] of [
    [f, 1 - k],
    [(f + 1) % frames, k],
  ]) {
    if (a < 0.02) continue;
    g.globalAlpha = a0 * a;
    const { column, row } = frameAt(i);
    for (const box of seen) g.drawImage(cv, column * w, row * h, w, h, ...box);
  }
  g.globalAlpha = a0;
}

/** Pixels across under which a ring is the one painted small. */
const SMALL_RING = 150;
/**
 * Rings spreading from something in the water, `k` 0..1 through their life:
 * quick at first, then slower, thinning until they are gone.
 */
export function drawRings(
  g: G,
  tone: Tone,
  x: number,
  y: number,
  from: number,
  to: number,
  flat: number,
  k: number,
  strong = 1,
) {
  if (k <= 0 || k >= 1) return;
  const out = 1 - (1 - k) ** 1.8,
    r = from + (to - from) * out,
    a0 = g.globalAlpha,
    small = r * 2 * g.getTransform().a < SMALL_RING,
    cv = waterPiece(`${small ? "ringlet" : "ring"}-${tone}`);
  if (!cv) return;
  g.globalAlpha = Math.min(1, a0 * strong * riseThenThin(k, 0.12) ** 0.85);
  stamp(g, cv, x - r, y - r * flat, r * 2, r * 2 * flat);
  g.globalAlpha = a0;
}

/** The wake behind what swims from (x, y) toward `angle`, seen flattened. */
export function drawWake(
  g: G,
  tone: Tone,
  x: number,
  y: number,
  angle: number,
  long: number,
  flat: number,
  strong = 1,
) {
  const a0 = g.globalAlpha,
    { w, h } = SHEETS["wake-day"],
    wide = (long * h) / w,
    cv = waterPiece(`wake-${tone}`);
  if (!cv) return;
  g.save();
  g.globalAlpha = a0 * strong;
  g.translate(x, y);
  g.scale(1, flat);
  g.rotate(angle);
  stamp(g, cv, -long, -wide / 2, long, wide);
  g.restore();
}

/** Sliver of light `i` of a set this moment: its place (each 0..1, new each
 * time it rises), and how much of it is up. */
export function sliverAt(i: number, time: number) {
  const p = time / (1.6 + hash(i, 40) * 1.5) + hash(i, 41),
    life = Math.floor(p);
  return {
    u: hash(i, life + 50),
    v: hash(i + 90, life + 50),
    up: Math.sin(Math.PI * (p - life)) ** 2,
  };
}
/** Draw a sliver of the sun's, the moon's or a lamp's light, `wide` px each way. */
export function drawSliver(
  g: G,
  light: "sun" | "moon" | "lamp",
  x: number,
  y: number,
  wide: number,
  tall: number,
  strong: number,
) {
  const cv = waterPiece(`glint-${light}`);
  if (!cv || strong < 0.02) return;
  const a0 = g.globalAlpha;
  g.globalAlpha = Math.min(1, a0 * strong);
  stamp(g, cv, x - wide, y - tall / 2, wide * 2, tall);
  g.globalAlpha = a0;
}
