import type { Zone } from "@arena/shared";
import type Phaser from "phaser";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { hash, shotOn, type G } from "../../fx-kits";
import { PLATE, platesNear } from "../../fx-bits/broken-floor";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import {
  fireTones,
  flameTongue,
  type FireTones,
} from "../../ultimate-fx/flames";
import { edgeLeft, floorEdge } from "../../ultimate-fx/floor-edge";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { scorched } from "../scorched";

/**
 * Cindrake · Heat Cracks: the court's floor splits into plates of crust with
 * fire in the gaps, wherever its reach is. The plates are the court's own:
 * the gaps open as the edge comes to them and close, dark, when it has left. On
 * every beat (when it burns) the light swells and small flames spit out.
 */
/** Seconds the floor it has left stays cracked, dark and closing. */
const CLOSES = 0.45,
  /** A beat's light, from its swell to its rest. */
  BEAT = 0.3,
  SETTLES = 420;

/** Where its reach has been, and when (ms): what is cracked behind it. */
interface Been extends Pt {
  at: number;
}
/** How far it goes before the floor behind it is kept as another. */
const APART = 22;
function walked(path: Been[], z: Zone, now: number) {
  const last = path[path.length - 1];
  if (!last || Math.hypot(z.x - last.x, z.y - last.y) > APART)
    path.push({ x: z.x, y: z.y, at: now });
  else last.at = now;
  while (path.length && now - path[0].at > CLOSES * 1000) path.shift();
}

/** How many steps a gap is drawn in: it is cut at the edge by leaving out
 * those past it, so it never bends as the edge goes by. */
const STEPS = 10;
/** The gap from corner `q` to `s`, a kink in it, as far as it is in reach. */
function gapWithin(q: Pt, s: Pt, at: Pt, r: number): Pt[] {
  const n = Math.round(q.x * 1.3 + s.y),
    kink = 0.35 + 0.3 * hash(n),
    m = {
      x: q.x + (s.x - q.x) * kink + (hash(n + 1) - 0.5) * 11,
      y: q.y + (s.y - q.y) * kink + (hash(n + 2) - 0.5) * 9,
    };
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const k = (i / STEPS) * 2,
      [a, b, u] = k < 1 ? [q, m, k] : [m, s, k - 1];
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
  }).filter((p) => Math.hypot(p.x - at.x, (p.y - at.y) / SQ) < r);
}

/** How the floor is cracked inside a reach. */
interface Cracks {
  /** How wide the gaps are: 0 shut, 1 open. */
  open: number;
  /** The fire in them: 0 out, 1 at rest, 2 on the beat. */
  heat: number;
}
/** The gaps between the plates within `r` of `at`, cut off at that edge. */
function cracks(
  fx: Fx,
  at: Pt,
  r: number,
  { open, heat }: Cracks,
  tones: FireTones,
) {
  const g = fx.floorSolid,
    fire = Math.min(1, heat);
  for (const { corners } of platesNear(at.x, at.y, r + PLATE))
    // Three of a plate's sides: the others are its neighbours'.
    for (let i = 0; i < 3; i++) {
      const [q, s] = [corners[i], corners[i + 1]],
        line = gapWithin(q, s, at, r);
      if (line.length < 3) continue;
      const wide = open * (0.7 + 0.3 * heat) * (0.8 + 0.4 * hash(q.x + s.y)),
        seam = (across: number, tone: number, alpha: number) =>
          g.lineStyle(across * wide, tone, alpha).strokePoints(line, false);
      if (heat <= 0) {
        seam(7, tones.ink, 0.45 * open);
        continue;
      }
      seam(11, tones.ink, 0.9 * open);
      seam(7.5, tones.deep, open * fire);
      seam(4.6, tones.body, open * fire);
      seam(2.2, tones.gold, open * fire);
      if (heat > 1) seam(3.4, tones.pale, open * (heat - 1));
    }
}
/** The floor it has left: the same gaps, dark, closing behind it. */
function leftBehind(fx: Fx, path: Been[], r: number, tones: FireTones) {
  for (const p of path) {
    const open = 1 - (fx.time - p.at) / (CLOSES * 1000);
    if (open < 1) cracks(fx, p, r, { open: 0.75 * open, heat: 0 }, tones);
  }
}

/** Flames spit from corners between the plates on the beat. */
function spits(fx: Fx, z: Zone, beat: number, turn: number, tones: FireTones) {
  const up = smoothstep(0, 0.08, beat) * (1 - smoothstep(0.14, 0.42, beat));
  if (up <= 0) return;
  const spots = platesNear(z.x, z.y, z.radius)
    .map(({ corners, seed }) => corners[(((seed + turn) % 6) + 6) % 6])
    .filter((p) => Math.hypot(p.x - z.x, (p.y - z.y) / SQ) < z.radius - 12)
    .slice(0, fx.lavish ? 8 : 4);
  for (const [i, p] of spots.entries())
    flameTongue(
      fx.stand(p.y),
      p.x,
      p.y + 2,
      6 + 4 * hash(i + turn),
      (26 + 18 * hash(i * 3 + turn)) * up,
      fx.reduced ? i : beat * 12 + i * 2,
      1,
      { tones },
    );
}

const edge = (fx: Fx, z: Zone, tones: FireTones, alpha: number) =>
  floorEdge(
    fx,
    z.x,
    z.y,
    z.radius,
    { width: 3.5, color: tones.body, ink: tones.ink },
    alpha,
  );

const splitFloors = drawnMemory<Zone, Been[]>(
  (z) => String(z.id),
  () => [],
  // It is over: the fire goes out of the gaps and they close.
  (scene, z, path) =>
    shotOn(scene)(SETTLES, (k) => {
      const fx = fxFor(scene),
        tones = fireTones(z.color),
        heat = edgeLeft((k * SETTLES) / 1000);
      leftBehind(fx, path, z.radius, tones);
      cracks(fx, z, z.radius, { open: 1 - smoothstep(0.1, 1, k), heat }, tones);
      edge(fx, z, tones, heat);
    }),
);

function burning(g: G, z: Zone, progress: number) {
  const fx = fxFor(g.scene),
    a = z.ability,
    tones = fireTones(z.color),
    every = a.tickInterval ?? 0.4,
    age = progress * (a.duration || 2.5),
    since = age - (a.tickDelay ?? 0.2),
    beat = since < 0 ? Infinity : since % every,
    path = splitFloors.of(g.scene, z),
    // It runs out from under Cindrake as it splits.
    splits = fx.reduced ? 1 : smoothstep(-0.2, 1, age / 0.16),
    swell = smoothstep(0, 0.06, beat) * (1 - smoothstep(0.08, BEAT, beat));
  walked(path, z, fx.time);
  leftBehind(fx, path, z.radius, tones);
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(tones.deep, 0.13 + 0.08 * swell)
      .fillEllipse(z.x, z.y, z.radius * 2, z.radius * 2 * SQ, 56);
    cracks(
      fx,
      z,
      (z.radius - 3) * splits,
      { open: splits, heat: 1 + (fx.reduced ? 0.4 : swell) },
      tones,
    );
    edge(fx, z, tones, Math.min(1, age / 0.06));
  });
  fx.glow(z.x, z.y, z.radius * 0.7, tones.body, 0.22 + 0.25 * swell, true);
  if (since >= 0) spits(fx, z, beat, Math.floor(since / every), tones);
}

/** The first split, under its feet. */
const splits = (scene: Phaser.Scene, _a: unknown, x: number, y: number) => {
  const fx = fxFor(scene);
  fx.shake(140, 0.004);
  fx.burst({
    x,
    y: y + 12,
    z: 4,
    count: fx.lavish ? 9 : 5,
    kind: "debris",
    color: [0x6e4032, 0x3f2018, 0xa8705a],
    speed: [90, 240],
    up: [120, 280],
    life: [0.4, 0.8],
    size: [2, 4.2],
    grav: 1000,
    bounce: 0.3,
  });
};

export const heatCracks: MoveFx = {
  cast: splits,
  zone: burning,
  hit: scorched(2),
};
