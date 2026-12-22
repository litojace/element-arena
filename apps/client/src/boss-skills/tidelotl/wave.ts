// Tidal Wave: a curling wave the whole width of the lagoon. Its foam toe
// runs on the front edge of what hits and its back ends on the back edge.
import type { RaidWave } from "../../../../../packages/shared/src/raid";
import { hash } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";

/** The pictures' stretch, and how deep (front to back) they are drawn. */
const SPAN = 216,
  DEPTH = 70;
/** The court inside its border, where a wave runs. */
const COURT = { left: 36, right: 1564, top: 36, bottom: 864 };
const FOAM = 0xf2ffff,
  DANGER = 0xff4d5e;

/** What is on screen along the wave, so nothing is placed that no one sees. */
function seen(stage: Stage, across: boolean) {
  const view = stage.fx.scene.cameras.main.worldView;
  if (!view?.width) return [-Infinity, Infinity];
  return across
    ? [view.y - 90, view.y + view.height + 90]
    : [view.x - 20, view.x + view.width + 20];
}

export function drawWave(stage: Stage, wave: RaidWave) {
  const across = wave.axis === "x",
    [from, to] = across ? [COURT.top, COURT.bottom] : [COURT.left, COURT.right],
    scale = wave.width / DEPTH,
    // A whole number of stretches, so it ends at the court's border.
    n = Math.max(1, Math.round((to - from) / (SPAN * scale))),
    step = (to - from) / n,
    way = across ? "side" : wave.dir > 0 ? "near" : "far",
    piece = `wave-${way}-${wave.high ? "high" : "low"}`,
    moment = Math.floor(stage.time * 9),
    [first, last] = seen(stage, across);
  wake(stage, wave, from, to, across, first, last);
  for (let i = 0; i < n; i++) {
    const mid = from + (i + 0.5) * step;
    if (mid + step / 2 < first || mid - step / 2 > last) continue;
    stage.put(
      `${piece}-${(moment + i) % 3}`,
      across ? wave.pos : mid,
      across ? mid : wave.pos,
      0,
      {
        // Stretched a hair to meet the next one.
        scale: step / SPAN + 0.003,
        flip: across && wave.dir < 0,
        depth: LYING + (across ? mid / 1e7 : 0),
      },
    );
  }
  // The high one can't be jumped: its exact edges in the danger color.
  if (wave.high)
    stage.fx.essential(() => {
      for (const side of [-1, 1]) {
        const at = wave.pos + (side * wave.width) / 2;
        stage.fx.floorSolid.lineStyle(4, DANGER, 0.95);
        if (across) stage.fx.floorSolid.lineBetween(at, from, at, to);
        else stage.fx.floorSolid.lineBetween(from, at, to, at);
      }
    });
}
/** Foam left on the water behind it, breaking up. */
function wake(
  stage: Stage,
  wave: RaidWave,
  from: number,
  to: number,
  across: boolean,
  first: number,
  last: number,
) {
  const g = stage.fx.floorSolid,
    gap = stage.low ? 58 : 26,
    back = wave.pos - (wave.dir * wave.width) / 2,
    // The rows stay where the wave left them.
    row = 34;
  for (let k = 0; k < 4; k++) {
    const line = Math.floor((back * wave.dir) / row) - k,
      at = line * row * wave.dir,
      behind = (back - at) * wave.dir;
    if (behind < 0) continue;
    const fade = 1 - behind / (row * 4.2);
    if (fade <= 0) continue;
    g.fillStyle(FOAM, 0.6 * fade);
    for (let s = Math.max(from, first); s < Math.min(to, last); s += gap) {
      const i = Math.floor(s / gap),
        h = hash(line * 31 + i * 7);
      if (h < 0.3) continue;
      const along = (i + hash(i + line)) * gap,
        off = at + (hash(i * 3 + line) - 0.5) * row,
        long = gap * (0.35 + 0.6 * h) * fade,
        thick = 2 + 3.5 * h * fade;
      if (along < from || along > to) continue;
      if (across) g.fillEllipse(off, along, thick, long);
      else g.fillEllipse(along, off, long, thick);
    }
  }
}
