// Hot Gust: a handful of paper streamers whipped out from under its hem to
// the cone's full length. They fall slack, alight, and burn back to nothing.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { drawFlame, drawScraps, hemOf } from "./lantern";
import { LANTERN } from "./palette";

export const GUST_LIFE = 1.3;
/** How long they take to crack out (s), and when they start to burn back. */
const CRACKS = 0.17,
  BURNS = 0.42;
interface Streamer {
  angle: number;
  long: number;
  /** How much it waves, and where in its wave it is. */
  wave: number;
  phase: number;
  width: number;
  color: number;
}
const between = (
  stage: Stage,
  spread: number,
  id: number,
  angle: number,
): Streamer[] => {
  const n = stage.low ? 5 : 8;
  return Array.from({ length: n }, (_, i) => ({
    // The outer two run along the cone's own edges.
    angle: angle + (i / (n - 1) - 0.5) * 2 * spread * 0.95,
    long: 0.86 + 0.14 * (i % 2 ? hash(id + i) : 1),
    wave: 9 + 9 * hash(id + i * 3),
    phase: hash(id + i * 5) * 6,
    width: 15 + 5 * hash(id + i * 7),
    color: i % 3,
  }));
};
/** A streamer from `root` out: a twisting ribbon with a front and a back. */
function drawStreamer(
  stage: Stage,
  root: { x: number; y: number },
  s: Streamer,
  [from, to]: [number, number],
  look: { wave: number; at: number; alpha: number },
) {
  const g = stage.fx.floorSolid,
    steps = Math.max(2, Math.round((to - from) / (stage.low ? 30 : 20))),
    cos = Math.cos(s.angle),
    sin = Math.sin(s.angle),
    [front, back] = s.color
      ? [LANTERN.paper[s.color + 1], LANTERN.paper[s.color]]
      : [LANTERN.ribbon[1], LANTERN.ribbon[0]];
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const d = mix(from, to, i / steps),
      off =
        Math.sin(d / 46 - look.at * 13 + s.phase) *
        s.wave *
        look.wave *
        clamp(d / 120);
    return {
      x: root.x + cos * d - sin * off,
      y: root.y + sin * d + cos * off,
      // Its two edges cross where it twists.
      w:
        Math.cos(d / 62 - look.at * 7 + s.phase) *
        s.width *
        clamp(d / 60, 0.35, 1) *
        0.5,
    };
  });
  const quad = (a: (typeof points)[0], b: (typeof points)[0], grow: number) =>
    [
      [a, 1],
      [b, 1],
      [b, -1],
      [a, -1],
    ].map(([p, side]) => {
      const { x, y, w } = p as (typeof points)[0],
        half = (Math.abs(w) + 2.4 + grow) * (side as number);
      return { x: x - sin * half, y: y + cos * half };
    });
  // The shadow under them, their dark edge, then the paper itself.
  for (let i = 0; i < steps; i++)
    g.fillStyle(LANTERN.line, 0.92 * look.alpha).fillPoints(
      quad(points[i], points[i + 1], 1.7),
      true,
    );
  for (let i = 0; i < steps; i++)
    g.fillStyle(
      points[i].w + points[i + 1].w > 0 ? front : back,
      look.alpha,
    ).fillPoints(quad(points[i], points[i + 1], 0), true);
  return points[steps];
}
/** Where the cone starts, and how far its hem is from there. */
const rootOf = (c: { x: number; y: number }) => ({ x: c.x, y: c.y });

export function gustWarning(stage: Stage, w: RaidWarning) {
  const k = smooth(stage.progress(w)),
    hem = hemOf(stage),
    angle = Math.atan2(w.ty - w.y, w.tx - w.x);
  // Their ends come out from under its hem and tremble, drawn back to throw.
  for (const s of between(stage, w.spread ?? 0.6, w.id, angle + Math.PI))
    drawStreamer(
      stage,
      { x: hem.x, y: mix(hem.y, w.y, 0.5) },
      s,
      [0, 30 + 62 * k * s.long],
      {
        wave: 0.5,
        at: stage.sway,
        alpha: smooth(k * 4) * smooth((1 - k) * 8 + 0.2),
      },
    );
}
export function drawGust(stage: Stage, hit: Landing) {
  const { cast: c, age } = hit,
    spread = c.spread ?? 0.6,
    left = leftOf(age, clearsAt(hit, stage.state)),
    out = easeOut(age / CRACKS),
    burnt = smooth((age - BURNS) / (GUST_LIFE - BURNS)),
    g = stage.fx.floorSolid;
  // The warm air fills all of the cone at once.
  const air = smooth(age / 0.05) * (1 - smooth((age - 0.1) / 0.4));
  if (air > 0.01)
    g.fillStyle(LANTERN.paper[4], 0.4 * air).fillPoints(
      [
        { x: c.x, y: c.y },
        ...Array.from({ length: 17 }, (_, i) => {
          const a = c.angle + (i / 8 - 1) * spread;
          return {
            x: c.x + Math.cos(a) * c.radius,
            y: c.y + Math.sin(a) * c.radius,
          };
        }),
      ],
      true,
    );
  const ends = between(stage, spread, c.id, c.angle).map((s, i) => {
    const long = c.radius * s.long * out,
      to = long * (1 - burnt);
    const end =
      to > 24 &&
      drawStreamer(stage, rootOf(c), s, [0, to], {
        // Taut as they crack, slack after.
        wave: 0.35 + 1.1 * smooth((age - CRACKS) / 0.3),
        at: Math.min(age, 0.8),
        alpha: left,
      });
    return { end, s, i };
  });
  const lit = smooth((age - CRACKS) / 0.12) * left;
  for (const { end, s, i } of ends)
    if (end && lit > 0.02)
      drawFlame(stage, end.x, end.y + 5, 0, {
        size: 0.62 * lit,
        lean: Math.cos(s.angle) * 0.5,
        seed: i,
      });
  drawScraps(
    stage,
    ends.slice(0, stage.low ? 3 : 8).map(({ s, i }) => ({
      from: {
        x: c.x + Math.cos(s.angle) * c.radius * 0.75,
        y: c.y + Math.sin(s.angle) * c.radius * 0.75,
      },
      angle: s.angle,
      speed: 160,
      up: 150,
      seed: c.id + i * 11,
    })),
    age - CRACKS,
    0.95,
  );
}
