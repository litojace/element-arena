import type { Ability } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { WATER, foamBank } from "../../fx-bits/water";
import { fxFor, type Fx } from "../../fx-engine";
import { hash, type Follow, type G } from "../../fx-kits";
import { INTERPOLATION } from "../../networking/interpolation";
import type { Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { soaked } from "./splat";

/**
 * River Dash: "Dash along your aim, straight through enemies." He goes as a
 * boat does: a wave folds back from his chest on both sides, knee high, and
 * a strip of river lies behind him, foam in pieces along its banks. It dries
 * from where he left.
 */
const DRIES = 0.5;
/** Half the river's width, and how high the bow wave stands. */
const HALF = 17,
  HIGH = 17;
/** From a fighter's own spot down to its feet. */
const FEET = 17;

/** The way he goes: a spot `along` it from `at`, `across` to its side. */
const spot = (at: Pt, angle: number, along: number, across: number): Pt => ({
  x: at.x + Math.cos(angle) * along - Math.sin(angle) * across,
  y: at.y + Math.sin(angle) * along + Math.cos(angle) * across,
});

/** Half the river's width `d` px in from its nearer end: both ends are round. */
const rounded = (d: number) =>
  d >= HALF ? 1 : Math.sqrt(Math.max(0, 1 - (1 - Math.max(0, d) / HALF) ** 2));

/** The strip of river from `from`, `long` px, `dry` 0 to 1 of the way dry. */
function river(
  fx: Fx,
  from: Pt,
  angle: number,
  long: number,
  dry: number,
  color: number,
) {
  const start = long * smoothstep(0, 1.15, dry) * 0.92,
    alpha = 1 - smoothstep(0.5, 1, dry),
    runs = long - start;
  if (runs < 10 || alpha <= 0) return;
  // Under the fighters' shadows and rings, as water lying on a floor is.
  const g = fx.ground,
    n = Math.max(6, Math.ceil(runs / 9)),
    // Stations along it, closer together round its two ends.
    ends = [0, 0.04, 0.15, 0.4, 0.75].map((d) => d * HALF),
    stations = [
      ...ends.map((d) => start + d),
      ...Array.from({ length: n - 1 }, (_, i) => start + (runs * (i + 1)) / n),
      ...ends.map((d) => long - d),
    ].sort((p, q) => p - q),
    // How far its bank stands out at `s`: uneven, as water lies on a floor.
    bank = (s: number, side: number) =>
      HALF *
      (1 - 0.3 * dry) *
      rounded(Math.min(s - start, long - s)) *
      (0.92 +
        0.1 * Math.sin(s * 0.09 + side * 2.1) +
        0.07 * Math.sin(s * 0.21 + side)),
    edge = (side: number, share: number) =>
      stations.map((s) => spot(from, angle, s, side * share * bank(s, side))),
    band = (share: number) => [...edge(-1, share), ...edge(1, share).reverse()];
  g.lineStyle(3, WATER.ink, 0.55 * alpha).strokePoints(band(1), true, true);
  g.fillStyle(mixColour(color, WATER.deep, 0.55), 0.8 * alpha).fillPoints(
    band(1),
    true,
  );
  g.fillStyle(mixColour(color, WATER.deep, 0.12), 0.8 * alpha).fillPoints(
    band(0.72),
    true,
  );
  // Foam along both banks: a thin line of it, in clots here and there.
  g.lineStyle(1.6, WATER.foam, 0.9 * alpha);
  for (const side of [-1, 1]) g.strokePoints(edge(side, 0.88), false);
  g.fillStyle(WATER.foam, 0.95 * alpha);
  for (const side of [-1, 1])
    for (let i = 0; i * 19 < long; i++) {
      const s = i * 19 + 14 * hash(i + side * 9);
      if (s < start + 8 || s > long - 8) continue;
      const at = spot(from, angle, s, side * 0.84 * bank(s, side)),
        r = 1.6 + 2.2 * hash(i * 5 + side);
      g.fillEllipse(at.x, at.y, r * 3.4, r * 1.7, 10);
    }
  if (fx.reduced) return;
  // The current he leaves: long low ripples sliding after him.
  const slides = (fx.time / 1000) * 70;
  for (let i = 0; i * 46 < long; i++) {
    const s = (i * 46 + slides) % Math.max(46, long),
      piece = 22 + 12 * hash(i + 4),
      ends =
        smoothstep(start, start + 22, s) *
        (1 - smoothstep(long - 34, long - 16, s + piece * 0.4));
    foamLine(g, 1.8, 0.6 * alpha * ends, s, piece, (at) =>
      spot(
        from,
        angle,
        at,
        (((i % 3) - 1) * 6 + 1.8 * Math.sin(at * 0.16 + i)) * (1 - 0.3 * dry),
      ),
    );
  }
}

/** A line of foam along the river from `s`, `piece` px long. */
function foamLine(
  g: G,
  width: number,
  alpha: number,
  s: number,
  piece: number,
  at: (along: number) => Pt,
) {
  if (piece < 3 || alpha <= 0.02) return;
  g.lineStyle(width, WATER.foam, alpha).strokePoints(
    Array.from({ length: 5 }, (_, i) => at(s + (piece * i) / 4)),
    false,
  );
}

/**
 * One side of the bow wave: water heaped up ahead of him that runs back past
 * his feet, lower and lower, foam tumbling where it is highest.
 */
function bowSide(
  fx: Fx,
  at: Pt,
  angle: number,
  side: number,
  high: number,
  spread: number,
  color: number,
  alpha: number,
  time: number,
) {
  const n = 9,
    line = Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n,
        foot = spot(
          at,
          angle,
          23 + 6 * spread - 46 * u ** 1.25,
          side * (19 + 7 * spread) * u ** 0.5,
        ),
        up = high * (1 - u ** 1.6) * (0.9 + 0.1 * Math.sin(time * 19 - u * 8)),
        // Its crest leans the way he goes, over the front.
        lean = spot({ x: 0, y: 0 }, angle, 4 * (1 - u), side * 6 * u * (1 - u));
      return { foot, top: { x: foot.x + lean.x, y: foot.y + lean.y - up } };
    }),
    g = fx.stand((line[0].foot.y + line[n].foot.y) / 2 - (side < 0 ? 3 : 0)),
    strip = (from: number, to: number) => {
      const row = (t: number) =>
        line.map(({ foot, top }) => ({
          x: foot.x + (top.x - foot.x) * t,
          y: foot.y + (top.y - foot.y) * t,
        }));
      return [...row(from), ...row(to).reverse()];
    };
  g.lineStyle(3.2, WATER.ink, alpha).strokePoints(strip(0, 1), true, true);
  g.fillStyle(mixColour(color, WATER.deep, 0.5), alpha).fillPoints(
    strip(0, 0.45),
    true,
  );
  g.fillStyle(mixColour(color, WATER.glass, 0.35), alpha).fillPoints(
    strip(0.4, 1),
    true,
  );
  foamBank(
    g,
    Array.from({ length: 9 }, (_, i) => {
      const u = (i / 8) * 0.68,
        on = line[Math.round(u * n)].top,
        own = hash(i * 3 + side);
      return {
        x: on.x + 3 * (own - 0.5) + 1.3 * Math.sin(time * 21 + i * 2),
        y: on.y + 3 * (hash(i + 5) - 0.6) + Math.cos(time * 17 + i),
        r: (3.6 - 2.6 * u) * (0.65 + 0.7 * own),
      };
    }),
    alpha,
  );
}

/**
 * Longest he is still followed after his run should be over, in seconds: an
 * opponent is drawn up to `INTERPOLATION.max` behind his cast.
 */
const LATE = INTERPOLATION.max + 0.05;
/**
 * Follows him until he has come to a stop, which the clock can't tell: a slow
 * frame can swallow the end of his run, and an opponent is drawn a moment
 * behind his cast. Called with each frame's time; says where his run has got to and
 * how long ago it ended.
 */
function runOf(a: Ability, start: Pt, angle: number, at?: Follow) {
  const runs = a.range / Math.max(1, a.speed);
  let end = start,
    before = 0,
    stopped: number | undefined;
  return (t: number) => {
    if (stopped === undefined) {
      const gone = Math.min(a.range, t * a.speed),
        // Out of sight, his run ends where he was last seen.
        now = at ? (at() ?? end) : spot(start, angle, gone, 0),
        moved = Math.hypot(now.x - end.x, now.y - end.y),
        // Faster than anyone walks: still dashing.
        dashes = moved > 0.5 * a.speed * (t - before);
      end = now;
      if (t >= runs && (!dashes || t >= runs + LATE)) stopped = t;
    }
    before = t;
    return { end, after: stopped === undefined ? 0 : t - stopped };
  };
}

const cast: MoveFx["cast"] = (scene, a, x, y, angle, color, shot, at) => {
  const fx = fxFor(scene),
    lasts = a.range / Math.max(1, a.speed) + LATE + DRIES,
    from = { x, y: y + FEET },
    run = runOf(a, { x, y }, angle, at);
  shot(lasts * 1000, (k) => {
    const t = k * lasts,
      { end, after } = run(t),
      long = Math.hypot(end.x - x, end.y - y),
      // The way he really went, once he has gone far enough to tell.
      way = long > 24 ? Math.atan2(end.y - y, end.x - x) : angle;
    river(fx, from, way, long, after / DRIES, color);
    // The bow wave rises as he sets off, and falls forward as he stops.
    const fall = smoothstep(0, 0.2, after),
      high = HIGH * smoothstep(-0.03, 0.05, t) * (1 - fall);
    if (high < 1) return;
    const foot = { x: end.x, y: end.y + FEET },
      time = fx.reduced ? 0 : fx.time / 1000,
      sides = Math.cos(way) > 0 ? [-1, 1] : [1, -1];
    for (const side of sides)
      bowSide(
        fx,
        foot,
        way,
        side,
        high,
        fall,
        color,
        1 - smoothstep(0.5, 1, fall),
        time,
      );
  });
};

export const riverDash: MoveFx = {
  cast,
  hit: soaked(24),
};
