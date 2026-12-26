import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import {
  TAU,
  hash,
  shotOn,
  type Follow,
  type G,
  type Shot,
} from "../../fx-kits";
import { dust, rocks } from "../../fx-bits/earth";
import {
  PLATE,
  cutAtEdge,
  platesNear,
  type Corner,
  type Plate,
} from "../../fx-bits/broken-floor";
import { levelness, twoToneLine } from "../../fx-bits/two-tone";
import { stoneOf, type StoneTones } from "../../fx-bits/stone";
import type { MoveFx } from "../move";
import { stoneHit } from "../stone-hit";
import { clamp01 } from "../../skins/fx-timing";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import { floorEdge } from "../../ultimate-fx/floor-edge";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import { CRACKED } from "../../floor-marks/looks/stone";

/**
 * Aftershock: "The ground around you shakes for 3 seconds." The floor inside
 * the reach is broken into loose plates, and on every beat (when whoever
 * moved is hurt) a jolt runs out through them: each hops, its dark hole shows,
 * and it drops back. The plates are the court's own: they stay where they are
 * while Terradon walks, broken only where its reach is.
 */
/** How high the jolt throws a plate, and how long it is up (seconds). */
const HOP = 10;
const UP = 0.15;
/** The jolt takes this long to reach the edge (seconds). */
const RUN = 0.24;
/** The floor breaks open in this long, and settles in this long after. */
const OPENS = 0.24;
const SETTLES = 420;
/** How wide a crack the last jolt leaves, of its reach. */
const LEAVES = 0.34;
/** The edge cuts a gap down to a stub: shorter than this it is a speck. */
const STUB = 14;

/**
 * The gaps round a plate: three of its sides, the others are neighbours'.
 * `jolted`, 0 to 1: thin and faint between beats, open as the jolt goes by.
 */
function gaps(
  g: G,
  p: Plate,
  c: Corner[],
  tones: StoneTones,
  alpha: number,
  jolted: number,
) {
  const strong = (0.27 + 0.33 * jolted) * alpha;
  for (let i = 0; i < 3; i++) {
    const q = c[i],
      s = c[i + 1];
    // Some stay shut, so it is a broken floor and not a honeycomb.
    if ((q.cut && s.cut) || hash(p.seed * 5 + i) < 0.16) continue;
    if (Math.hypot(s.x - q.x, s.y - q.y) < STUB) continue;
    // The crack, and its lit lip below it: less of a lip the steeper it runs.
    const level = levelness(q, s),
      half = 1.1 + jolted;
    twoToneLine(
      g,
      q,
      s,
      { out: half, color: tones.ink, alpha: strong * 1.5 },
      {
        out: Math.max(half, (1.8 + jolted) * level + 0.55),
        color: mixColour(tones.ink, tones.pale, level),
        alpha: strong,
      },
    );
  }
}

/**
 * A plate thrown `hop` up: the court shows through its top, so it is this
 * floor that jumps; its broken side and the dark under it show below.
 */
function thrown(
  g: G,
  p: Plate,
  c: Corner[],
  from: Pt,
  hop: number,
  tones: StoneTones,
  alpha: number,
  /** Pale light on its top: a wide thing to paint, so not on Low. */
  lit: boolean,
) {
  const out = Math.atan2((p.at.y - from.y) / SQ, p.at.x - from.x),
    // The side nearer Terradon is thrown higher.
    top = c.map((q) => {
      const inner =
        -(
          (q.x - p.at.x) * Math.cos(out) +
          ((q.y - p.at.y) / SQ) * Math.sin(out)
        ) / PLATE;
      return { x: q.x, y: q.y - hop * (0.8 + 0.4 * inner) };
    }),
    shown = Math.min(1, hop / 4) * alpha;
  if (lit) g.fillStyle(tones.pale, 0.3 * shown).fillPoints(top, true);
  // Its sides toward the camera: broken stone, and the dark hole under it. The
  // stone is as strong as if the dark lay under it too, which it needn't.
  const dark = 0.95 * shown,
    solid = dark * (2 - dark),
    stone = mixColour(tones.ink, tones.shade, 1 / (2 - dark));
  for (let i = 0; i < c.length; i++) {
    const j = (i + 1) % c.length,
      [a, b, up, across] = [c[i], c[j], top[i], top[j]];
    if (a.x <= b.x + 2) {
      // Turned away: its rim is all there is to see.
      g.lineStyle(1.6, tones.ink, 0.6 * shown).lineBetween(
        up.x,
        up.y,
        across.x,
        across.y,
      );
      continue;
    }
    const deep = Math.max(a.y - up.y, b.y - across.y),
      thick = Math.min(4.5, a.y - up.y, b.y - across.y),
      band = (color: number, strong: number, from: number, to: number) =>
        g.fillStyle(color, strong).fillPoints(
          [
            { x: up.x, y: up.y + from },
            { x: across.x, y: across.y + from },
            { x: across.x, y: across.y + to },
            { x: up.x, y: up.y + to },
          ],
          true,
        );
    band(stone, solid, 0, thick);
    if (deep > thick) band(tones.ink, dark, thick, deep);
    // Its lit rim, and the ink under that.
    twoToneLine(
      g,
      up,
      across,
      {
        out: 1.4 * levelness(up, across) + 0.9,
        color: tones.pale,
        alpha: 0.95 * shown,
      },
      { out: 0.8, color: tones.ink, alpha: 0.8 * shown },
    );
  }
}

/** The broken floor `age` seconds in; `beat` is the time since the last jolt. */
function brokenFloor(
  fx: Fx,
  z: Zone,
  age: number,
  beat: number,
  tones: StoneTones,
  alpha: number,
) {
  const r = z.radius,
    g = fx.floorSolid,
    open = fx.reduced ? 1 : clamp01(age / OPENS);
  for (const p of platesNear(z.x, z.y, r + PLATE)) {
    const d = Math.hypot(p.at.x - z.x, (p.at.y - z.y) / SQ) / r,
      broken = alpha * smoothstep(d * 0.7, d * 0.7 + 0.2, open);
    if (broken <= 0.01) continue;
    const c = cutAtEdge(p.corners, z, r - 3);
    if (c.every((q) => q.cut)) continue;
    const t = (beat - d * RUN) / UP;
    gaps(
      g,
      p,
      c,
      tones,
      broken,
      fx.reduced || t <= 0 ? 0 : smoothstep(0, 0.4, t) - smoothstep(0.9, 2, t),
    );
    // A plate cut off by the edge only trembles.
    if (fx.reduced || t <= 0 || t >= 1 || d > 0.95) continue;
    thrown(
      g,
      p,
      c,
      z,
      Math.sin(t * Math.PI) * HOP * (0.7 + 0.5 * hash(p.seed)) * broken,
      tones,
      broken,
      fx.lavish,
    );
  }
}

/** The true edge of what shakes. */
const edge = (fx: Fx, z: Zone, tones: StoneTones, alpha: number) =>
  floorEdge(
    fx,
    z.x,
    z.y,
    z.radius,
    // The strongest line of the move, on a pale court too.
    { width: 4.4, color: tones.pale, ink: tones.ink },
    alpha,
  );

/**
 * What is left when the shaking stops. The last beat hurts in that very
 * moment, so its jolt still runs out as the plates settle back into a floor.
 */
const quakes = drawnMemory<Zone, null>(
  (z) => String(z.id),
  () => null,
  (scene, z) => {
    // The last jolt leaves its crack where it began, quieter than the shaking.
    fxFor(scene).mark({ look: CRACKED, x: z.x, y: z.y, r: z.radius * LEAVES });
    shotOn(scene)(SETTLES, (k) => {
      const fx = fxFor(scene),
        tones = stoneOf(z.color),
        left = 1 - smoothstep(0.2, 1, k);
      brokenFloor(fx, z, OPENS, (k * SETTLES) / 1000, tones, left);
      edge(fx, z, tones, 1 - smoothstep(0, 0.6, k));
    });
  },
);

function shaking(g: G, z: Zone, progress: number) {
  const fx = fxFor(g.scene),
    a = z.ability,
    tones = stoneOf(z.color),
    every = a.tickInterval ?? 0.5,
    age = progress * (a.duration || 3),
    beat = age % every;
  quakes.of(g.scene, z);
  brokenFloor(fx, z, age, beat, tones, 1);
  // There at once, and until the last beat has landed.
  edge(fx, z, tones, Math.min(1, progress / 0.05));
  fx.trail(`quake${z.id}`, 0.12, () => {
    const way = Math.random() * TAU,
      d = z.radius * (0.3 + Math.random() * 0.65);
    dust(
      fx,
      z.x + Math.cos(way) * d,
      z.y + Math.sin(way) * d * SQ,
      1,
      [10, 40],
      { size: [7, 11] },
    );
  });
}

/** The cast: a stamp that breaks the floor under it. */
function stamp(
  scene: Phaser.Scene,
  _a: Ability,
  x0: number,
  y0: number,
  _angle: number,
  _color: number,
  _shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    { x, y } = at?.() ?? { x: x0, y: y0 };
  rocks(fx, x, y + 14, 14, [120, 340], [180, 420], { size: [2.5, 5.5] });
  dust(fx, x, y + 14, 9, [150, 300], { size: [12, 19] });
  fx.shake(240, 0.007);
}

export const aftershock: MoveFx = {
  cast: stamp,
  zone: shaking,
  hit: stoneHit,
};
