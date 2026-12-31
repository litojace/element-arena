// Tidal Wave: a curling wave the whole width of the lagoon. Its foam toe
// runs on the front edge of what hits and its back ends on the back edge.
// The low one washes over the islands, where it hits too; the high one breaks
// round them, since a dry island is what saves you from it.
import type {
  RaidIsland,
  RaidWave,
} from "../../../../../packages/shared/src/raid";
import { hash } from "../kit/motion";
import { LYING, type Stage, UNDER_PIECES } from "../kit/stage";

/** How long the pictures' stretches are (scripts/boss-skills/paint/waves.ts). */
const SPAN = { near: 382, far: 382, side: 414 };
/** The court inside its border, where a wave runs. */
export const COURT = { left: 36, right: 1564, top: 36, bottom: 864 };
const FOAM = 0xf2ffff,
  DANGER = 0xff4d5e;

export type Span = [from: number, to: number];
/** What is left of a line across the court once the dry islands are cut out. */
export function roundIslands(
  [from, to]: Span,
  at: number,
  across: boolean,
  islands: readonly RaidIsland[],
): Span[] {
  const cuts = islands
    .filter((i) => !i.sunk && !i.gone)
    .map((i) => {
      const off = at - (across ? i.x : i.y),
        half = Math.sqrt(Math.max(0, i.radius ** 2 - off ** 2)),
        mid = across ? i.y : i.x;
      return [mid - half, mid + half] as Span;
    })
    .filter(([a, b]) => b > a)
    .sort((a, b) => a[0] - b[0]);
  const spans: Span[] = [];
  let start = from;
  for (const [a, b] of cuts) {
    if (start >= to) break;
    if (a > start) spans.push([start, Math.min(a, to)]);
    start = Math.max(start, b);
  }
  if (start < to) spans.push([start, to]);
  return spans;
}
/** What is on screen along the wave, so nothing is placed that no one sees. */
export function seen(stage: Stage, across: boolean) {
  const view = stage.fx.scene.cameras.main.worldView;
  if (!view?.width) return [-Infinity, Infinity];
  return across
    ? [view.y - 90, view.y + view.height + 90]
    : [view.x - 20, view.x + view.width + 20];
}

export function drawWave(stage: Stage, wave: RaidWave) {
  const across = wave.axis === "x",
    [from, to] = across ? [COURT.top, COURT.bottom] : [COURT.left, COURT.right],
    way = across ? "side" : wave.dir > 0 ? "near" : "far",
    // A whole number of stretches, so it ends at the court's border.
    n = Math.round((to - from) / SPAN[way]),
    step = (to - from) / n,
    height = !wave.high ? "low" : stage.low && !across ? "short" : "high",
    // One moment for the whole wave, or its stretches would not meet.
    piece = `wave-${way}-${height}-${Math.floor(stage.sway * 9) % 3}`,
    [first, last] = seen(stage, across),
    islands = wave.high ? (stage.state.raid!.islands ?? []) : [],
    // High Tide's water lies over the islands' floor: the wave runs on top of
    // it, and the islands show through.
    flooded = (stage.state.raid!.floodUntil ?? 0) > stage.time,
    under = wave.high && !flooded ? UNDER_PIECES : LYING,
    alpha = wave.high && flooded ? 0.75 : 1;
  wake(stage, wave, (at) => roundIslands([from, to], at, across, islands));
  for (let i = 0; i < n; i++) {
    const mid = from + (i + 0.5) * step;
    if (mid + step / 2 < first || mid - step / 2 > last) continue;
    stage.put(piece, across ? wave.pos : mid, across ? mid : wave.pos, 0, {
      // Stretched a hair to meet the next one.
      scale: step / SPAN[way] + 0.003,
      flip: across && wave.dir < 0,
      alpha,
      depth: under + (across ? mid / 1e7 : 0),
    });
  }
  if (wave.high)
    dangerEdges(stage, wave, (at) =>
      roundIslands([from, to], at, across, islands),
    );
}
/** Its exact edges in the danger color: this one can't be jumped. */
export function dangerEdges(
  stage: Stage,
  wave: RaidWave,
  wet: (at: number) => readonly Span[],
) {
  stage.fx.essential(() => {
    for (const side of [-1, 1]) {
      const at = wave.pos + (side * wave.width) / 2;
      stage.fx.floorSolid.lineStyle(4, DANGER, 0.95);
      for (const [a, b] of wet(at))
        if (wave.axis === "x") stage.fx.floorSolid.lineBetween(at, a, at, b);
        else stage.fx.floorSolid.lineBetween(a, at, b, at);
    }
  });
}
/** Foam left on the water behind it, breaking up. `wet`: where it ran. */
export function wake(
  stage: Stage,
  wave: RaidWave,
  wet: (at: number) => readonly Span[],
) {
  const across = wave.axis === "x",
    [from, to] = across ? [COURT.top, COURT.bottom] : [COURT.left, COURT.right],
    [first, last] = seen(stage, across),
    g = stage.fx.floorSolid,
    gap = stage.low ? 58 : 26,
    back = wave.pos - (wave.dir * wave.width) / 2,
    // The rows stay where the wave left them.
    row = 34,
    // Low: two rows, and fewer corners to each fleck.
    [rows, corners] = stage.low ? [2, 8] : [4, 16];
  for (let k = 0; k < rows; k++) {
    const line = Math.floor((back * wave.dir) / row) - k,
      at = line * row * wave.dir,
      behind = (back - at) * wave.dir;
    if (behind < 0) continue;
    const fade = 1 - behind / (row * (rows + 0.2));
    if (fade <= 0) continue;
    g.fillStyle(FOAM, 0.6 * fade);
    const ran = wet(at);
    for (let s = Math.max(from, first); s < Math.min(to, last); s += gap) {
      const i = Math.floor(s / gap),
        h = hash(line * 31 + i * 7);
      if (h < 0.3) continue;
      const along = (i + hash(i + line)) * gap,
        off = at + (hash(i * 3 + line) - 0.5) * row,
        long = gap * (0.35 + 0.6 * h) * fade,
        thick = 2 + 3.5 * h * fade;
      if (!ran.some(([a, b]) => along > a && along < b)) continue;
      if (across) g.fillEllipse(off, along, thick, long, corners);
      else g.fillEllipse(along, off, long, thick, corners);
    }
  }
}
