import { mixColour } from "../animation/colour-cycle";
import type { Fx } from "../fx-engine";
import { hash, type G } from "../fx-kits";
import type { Pt } from "./solids";

/**
 * A breaking wave for Tidefin's ultimate: a wall of water with a dark back, a
 * clear face the light comes through, and a lip of foam that curls over in
 * front. It is a real solid, cut in slices along the wall, so it looks right
 * whichever way it rolls. Tools only.
 */
export const WATER = {
  ink: 0x083048,
  deep: 0x0b5f86,
  /** Light through the thin water under the lip. */
  glass: 0x7ff0dc,
  foam: 0xe9fbff,
  white: 0xffffff,
};

/** A lane it rolls along. */
export interface Lane {
  x: number;
  y: number;
  angle: number;
  /** Half its width. */
  half: number;
}
/** A spot `along` the lane and `across` it, on the floor. */
export const onLane = (l: Lane, along: number, across: number): Pt => ({
  x: l.x + Math.cos(l.angle) * along - Math.sin(l.angle) * across,
  y: l.y + Math.sin(l.angle) * along + Math.cos(l.angle) * across,
});

export interface WavePose {
  /** Where its foot is along the lane. */
  front: number;
  /** Height of its crest. */
  high: number;
  /** 0 stands up straight, 1 has thrown its lip over. */
  curl: number;
  /** Seconds, for the chop and the laces. */
  time: number;
  seed: number;
}

/** Its outline from behind, over the crest, to the lip and down the face. */
const STANDING: [number, number][] = [
  [-78, 0],
  [-64, 0.2],
  [-50, 0.48],
  [-36, 0.78],
  [-24, 0.96],
  [-15, 1.02],
  [-12, 1],
  [-13, 0.93],
  [-18, 0.8],
  [-22, 0.6],
  [-20, 0.34],
  [-8, 0],
];
const CURLED: [number, number][] = [
  [-78, 0],
  [-64, 0.24],
  [-50, 0.56],
  [-35, 0.86],
  [-18, 1],
  [-2, 0.95],
  [9, 0.76],
  [10, 0.52],
  [0, 0.66],
  [-15, 0.62],
  [-19, 0.32],
  [-6, 0],
];
/** The points of the outline that are the lip's own edge. */
const TIP = 7;
const LAST = STANDING.length - 1;

type Shade = (color: number) => number;
/** Each strip's water, back foot first. */
const STRIPS: Shade[] = [
  (c) => mixColour(c, WATER.deep, 0.85),
  (c) => mixColour(c, WATER.deep, 0.6),
  (c) => mixColour(c, WATER.deep, 0.25),
  (c) => mixColour(c, WATER.white, 0.12),
  (c) => mixColour(c, WATER.white, 0.5),
  () => WATER.foam,
  () => WATER.white,
  () => mixColour(WATER.foam, WATER.glass, 0.4),
  () => WATER.glass,
  (c) => mixColour(c, WATER.glass, 0.35),
  (c) => mixColour(c, WATER.deep, 0.7),
];

interface Slice {
  across: number;
  pts: { x: number; y: number; ground: number; v: number }[];
}
function slice(lane: Lane, pose: WavePose, share: number, i: number): Slice {
  const across = (share * 2 - 1) * lane.half,
    // It bows forward in the middle and thins toward its two ends.
    bow = 10 * Math.cos((share - 0.5) * Math.PI) - 10,
    thin = 0.62 + 0.38 * Math.sin(Math.PI * (0.12 + 0.76 * share)),
    chop =
      1 +
      0.07 * Math.sin(share * 15 + pose.time * 7 + pose.seed) +
      0.05 * Math.sin(share * 31 - pose.time * 11),
    // A low swell is no deeper than it is high.
    deep = Math.min(1, 0.3 + pose.high / 90),
    drip = 0.13 * Math.sin(i * 2.4 + pose.seed + pose.time * 5);
  return {
    across,
    pts: STANDING.map(([u0, v0], n) => {
      const [u1, v1] = CURLED[n],
        u = u0 + (u1 - u0) * pose.curl,
        // The lip hangs in fingers of its own length.
        v =
          v0 +
          (v1 - v0) * pose.curl -
          (n === TIP || n === TIP - 1 ? drip * pose.curl : 0),
        at = onLane(lane, pose.front + u * deep + bow, across),
        up = v * pose.high * thin * chop;
      return { x: at.x, y: at.y - up, ground: at.y, v: up };
    }),
  };
}

/**
 * The wall of water, its foot at `pose.front` along the lane. Whoever it
 * rolls over is drawn before it as long as they are within its height: a
 * fighter is never lost inside it.
 */
export function breakingWave(
  fx: Fx,
  lane: Lane,
  pose: WavePose,
  color: number,
  alpha: number,
) {
  if (alpha <= 0 || pose.high < 1) return;
  const n = fx.lavish ? 20 : 11,
    slices = Array.from({ length: n + 1 }, (_, i) =>
      slice(lane, pose, i / n, i),
    ),
    // From the far end to the near one.
    order = Array.from({ length: n }, (_, i) => i);
  if (Math.cos(lane.angle) < 0) order.reverse();
  // Rolling toward the camera its face shows; away from it, its back does.
  const strips = Array.from({ length: LAST }, (_, i) => i),
    toward = Math.sin(lane.angle),
    tones = STRIPS.map((tone) => tone(color));
  if (toward < -0.05) strips.reverse();
  for (const i of order) {
    const a = slices[i],
      b = slices[i + 1],
      ground = (a.pts[LAST].ground + b.pts[LAST].ground) / 2,
      g = fx.stand(ground - pose.high);
    // Under the lip first, then the lip and the back over it.
    for (const s of strips) {
      const [p, q, r, t] = [a.pts[s], b.pts[s], b.pts[s + 1], a.pts[s + 1]],
        // Broad lights that slide along it, never a facet of its own.
        light = 0.13 * Math.sin(i * 0.8 + s * 0.35 + pose.time * 4 + pose.seed);
      g.fillStyle(
        mixColour(
          tones[s],
          light > 0 ? WATER.white : WATER.deep,
          Math.abs(light),
        ),
        alpha,
      )
        .fillTriangle(p.x, p.y, q.x, q.y, r.x, r.y)
        .fillTriangle(p.x, p.y, r.x, r.y, t.x, t.y);
    }
    if (fx.lavish) laces(g, a, b, i, pose, alpha);
    rims(g, a, b, toward, alpha);
    if (toward > -0.5) lipFoam(g, a, b, i, pose, alpha);
  }
  // The near end, cut across: the hollow under its lip.
  const near = slices[Math.cos(lane.angle) < 0 ? 0 : n],
    g = fx.stand(near.pts[LAST].ground - pose.high + 1);
  if (Math.abs(toward) < 0.9) endCap(g, near, color, alpha);
}

/** Threads of foam drawn up its back and its face as it feeds the lip. */
function laces(
  g: G,
  a: Slice,
  b: Slice,
  i: number,
  pose: WavePose,
  alpha: number,
) {
  for (const [from, to, share] of [
    [0, 4, 0.55],
    [LAST, 8, 0.7],
  ] as const) {
    const k = (pose.time * 1.6 + hash(i * 3.7 + from)) % 1,
      at = from + (to - from) * k,
      n = Math.min(LAST - 1, Math.floor(at)),
      f = at - n,
      on = (s: Slice, shift: number) => {
        const m = Math.max(0, Math.min(LAST - 1, n + shift)),
          p = s.pts[m],
          q = s.pts[m + 1];
        return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f };
      },
      l = on(a, 0),
      r = on(b, i % 2 ? 1 : 0);
    g.lineStyle(
      2.2,
      WATER.foam,
      share * Math.sin(k * Math.PI) * alpha,
    ).lineBetween(l.x, l.y, r.x, r.y);
  }
}

/** The lip breaks into foam: round heads of it, tumbling over the edge. */
function lipFoam(
  g: G,
  a: Slice,
  b: Slice,
  i: number,
  pose: WavePose,
  alpha: number,
) {
  const size = pose.high * (0.45 + 0.55 * pose.curl);
  if (size < 14) return;
  const heads = [0.15, 0.65].map((f, j) => {
    const k = (pose.time * 2.2 + hash(i * 5.1 + j)) % 1,
      p = a.pts[TIP - 1],
      q = b.pts[TIP - 1],
      down = (a.pts[TIP].y - p.y) * k;
    return {
      x: p.x + (q.x - p.x) * f + (a.pts[TIP].x - p.x) * k,
      y: p.y + (q.y - p.y) * f + down,
      r: size * (0.095 + 0.07 * hash(i * 2.3 + j)) * (1.1 - 0.35 * k),
    };
  });
  for (const h of heads)
    g.fillStyle(WATER.ink, alpha).fillCircle(h.x, h.y, h.r + 1.8);
  for (const h of heads)
    g.fillStyle(mixColour(WATER.foam, WATER.glass, 0.45), alpha).fillCircle(
      h.x,
      h.y,
      h.r,
    );
  for (const h of heads)
    g.fillStyle(WATER.white, alpha).fillCircle(
      h.x - h.r * 0.2,
      h.y - h.r * 0.25,
      h.r * 0.72,
    );
}

/** Ink where it meets the air and the floor. */
function rims(g: G, a: Slice, b: Slice, toward: number, alpha: number) {
  const edge = (i: number, width: number) =>
    g
      .lineStyle(width, WATER.ink, alpha)
      .lineBetween(a.pts[i].x, a.pts[i].y, b.pts[i].x, b.pts[i].y);
  edge(0, 2.4);
  if (toward > 0.3) edge(LAST, 2.4);
  // Its crest against the sky, when it is seen from in front or behind.
  if (Math.abs(toward) > 0.6) edge(toward > 0 ? 4 : 6, 2);
}

/**
 * The near end, cut across: dark water behind, and the hollow under the lip,
 * lit green through it.
 */
function endCap(g: G, s: Slice, color: number, alpha: number) {
  const pts = s.pts,
    body = [...pts.slice(0, 5), pts[9], pts[10], pts[LAST]];
  g.lineStyle(4.4, WATER.ink, alpha).strokePoints(pts, true, true);
  g.fillStyle(mixColour(color, WATER.deep, 0.5), alpha).fillPoints(body, true);
  g.fillStyle(WATER.glass, alpha).fillPoints(
    [pts[4], pts[5], pts[8], pts[9]],
    true,
  );
  g.fillStyle(WATER.foam, alpha).fillPoints(
    [pts[4], pts[5], pts[6], pts[7], pts[8]],
    true,
  );
  // The lip's foam, seen from its end.
  const high = pts[LAST].y - pts[4].y;
  for (const [m, r] of [
    [5, 0.1],
    [6, 0.13],
    [7, 0.1],
  ]) {
    g.fillStyle(WATER.ink, alpha).fillCircle(
      pts[m].x,
      pts[m].y,
      high * r + 1.8,
    );
    g.fillStyle(WATER.white, alpha).fillCircle(pts[m].x, pts[m].y, high * r);
  }
  // The water turning up its back into the lip.
  for (const [from, share] of [
    [0.3, 0.8],
    [0.6, 0.6],
  ]) {
    const on = (m: number, n: number) => ({
      x: pts[m].x + (pts[n].x - pts[m].x) * from,
      y: pts[m].y + (pts[n].y - pts[m].y) * from,
    });
    g.lineStyle(2, WATER.foam, share * alpha).strokePoints(
      [on(1, LAST), on(2, 10), on(3, 9), on(4, 8), on(5, 7)],
      false,
    );
  }
}
