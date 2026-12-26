// Snuffing Gale (Ascendant): a great brass candle snuffer comes down over its
// lane and slides the length of it. The warmth goes out of the air under it.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth, swell } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { LANTERN } from "./palette";

export const GALE_LIFE = 1.2;
/** How long it takes to slide down its lane (s). */
const SLIDES = 0.42;
/** The bell as painted, half across (px). */
const BELL = 46;
interface Lane {
  x: number;
  y: number;
  tx: number;
  ty: number;
  radius: number;
}
function drawSnuffer(
  stage: Stage,
  l: Lane,
  at: number,
  up: number,
  alpha: number,
) {
  // Its handle trails behind it.
  const flip = l.tx > l.x;
  stage.put("snuffer-0", mix(l.x, l.tx, at), mix(l.y, l.ty, at), up, {
    scale: (l.radius * 0.94) / BELL,
    alpha,
    flip,
  });
}
export function galeWarning(stage: Stage, w: RaidWarning) {
  const k = stage.progress(w),
    // Down from above, a breath held, then set down to go.
    comes = easeOut(k / 0.45),
    sets = smooth((k - 0.82) / 0.18);
  drawSnuffer(
    stage,
    w,
    0.07,
    mix(mix(150, 34, comes), 2, sets) +
      Math.sin(stage.sway * 3) * 3 * (1 - sets),
    smooth(k * 6),
  );
}
export function drawGale(stage: Stage, hit: Landing) {
  const { cast: c, age } = hit,
    k = clamp(age / SLIDES),
    at = smooth(k) * 0.93 + 0.07,
    left = leftOf(age, clearsAt(hit, stage.state)),
    g = stage.fx.floorSolid,
    dx = c.tx - c.x,
    dy = c.ty - c.y,
    long = Math.hypot(dx, dy) || 1,
    ux = dx / long,
    uy = dy / long,
    lane = (from: number, to: number, half: number) =>
      [
        [from, half],
        [to, half],
        [to, -half],
        [from, -half],
      ].map(([d, s]) => ({
        x: c.x + ux * d - uy * s,
        y: c.y + uy * d + ux * s,
      }));
  // The whole lane goes cold at once: it all hits together.
  const cold = smooth(age / 0.05) * (1 - smooth((age - 0.3) / 0.6)) * left;
  if (cold > 0.01) {
    g.fillStyle(LANTERN.cold[0], 0.6 * cold).fillPoints(
      lane(0, long, c.radius),
      true,
    );
    g.fillStyle(LANTERN.cold[1], 0.35 * cold).fillPoints(
      lane(0, long, c.radius * 0.66),
      true,
    );
    // Streaks of it, long and thin, drawn after the bell.
    for (let i = 0; i < (stage.low ? 7 : 16); i++) {
      const s = c.id + i * 7,
        off = (hash(s) - 0.5) * 1.8 * c.radius,
        from = hash(s + 1) * 0.86 * long,
        run = Math.min(
          long,
          from + (60 + 120 * hash(s + 2)) * smooth(age / 0.5),
        );
      if (from > at * long) continue;
      g.lineStyle(3.4, LANTERN.cold[2], 0.9 * cold).lineBetween(
        c.x + ux * from - uy * off,
        c.y + uy * from + ux * off,
        c.x + ux * run - uy * off,
        c.y + uy * run + ux * off,
      );
    }
  }
  const away = smooth((age - SLIDES) / 0.3);
  if (away < 1) drawSnuffer(stage, c, at, 2 + 60 * away, 1 - away);
  // A curl of smoke wherever a flame might have been: down the lane's middle.
  for (let i = 0; i < (stage.low ? 3 : 6); i++) {
    const d = (i + 0.6) / 6.4,
      since = age - d * SLIDES;
    if (since <= 0 || since > 0.75) continue;
    const show = swell(since, 0.75, 0.1, 0.4) * left;
    stage.stand(c.y + dy * d, (pen) => {
      const x = c.x + dx * d,
        y = c.y + dy * d,
        curl = Array.from({ length: 9 }, (_, j) => ({
          x: x + Math.sin(j * 0.9 + since * 4 + i) * (2 + j * 1.3),
          y: y - j * 7 * smooth(since * 3) - since * 26,
        }));
      pen.lineStyle(5, LANTERN.soot, 0.35 * show).strokePoints(curl);
      pen.lineStyle(2.6, 0xd9d2cc, 0.85 * show).strokePoints(curl);
    });
  }
}
