import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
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
import { stoneOf, type StoneTones } from "../../fx-bits/stone";
import type { MoveFx } from "../move";
import { stoneHit } from "../stone-hit";
import { clamp01 } from "../../skins/fx-timing";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import { floorEdge } from "../../ultimate-fx/floor-edge";
import { SQ, type Pt } from "../../ultimate-fx/solids";

/**
 * Aftershock: "The ground around you shakes for 3 seconds." The floor inside
 * the reach is broken into loose plates, and on every beat (when whoever
 * moved is hurt) a jolt runs out through them: each hops, its dark hole shows,
 * and it drops back. The plates are the court's own: they stay where they are
 * while Terradon walks, broken only where its reach is.
 */
/** Half a plate across. */
const PLATE = 54;
/** How high the jolt throws a plate, and how long it is up (seconds). */
const HOP = 10;
const UP = 0.15;
/** The jolt takes this long to reach the edge (seconds). */
const RUN = 0.24;
/** The floor breaks open in this long, and settles in this long after. */
const OPENS = 0.24;
const SETTLES = 420;
/** The edge cuts a gap down to a stub: shorter than this it is a speck. */
const STUB = 14;

interface Plate {
  /** Its own number, for what differs from plate to plate. */
  seed: number;
  at: Pt;
  corners: Pt[];
}
const plates = new Map<number, Plate>();

/** The court's plate in this row and column, always the same one. */
function plateAt(row: number, col: number): Plate {
  const seed = row * 997 + col,
    known = plates.get(seed);
  if (known) return known;
  const at = {
      x: PLATE * Math.sqrt(3) * (col + (row & 1) / 2),
      y: PLATE * 1.5 * row * SQ,
    },
    corners = Array.from({ length: 6 }, (_, i) => {
      const a = Math.PI / 6 + (i * TAU) / 6,
        x = at.x + Math.cos(a) * PLATE,
        y = at.y + Math.sin(a) * PLATE * SQ,
        // Pushed about by where it is, so neighbours share the corner.
        n = Math.round(x) * 3.1 + Math.round(y) * 7.7;
      return {
        x: x + (hash(n) - 0.5) * PLATE * 0.62,
        y: y + (hash(n + 1.7) - 0.5) * PLATE * 0.62 * SQ,
      };
    }),
    made = { seed, at, corners };
  plates.set(seed, made);
  return made;
}

/** The plates within `r` of (x, y), those further back first. */
function platesNear(x: number, y: number, r: number): Plate[] {
  const high = PLATE * 1.5 * SQ,
    wide = PLATE * Math.sqrt(3),
    near: Plate[] = [];
  for (
    let row = Math.ceil((y - r * SQ) / high);
    row <= (y + r * SQ) / high;
    row++
  )
    for (let col = Math.floor((x - r) / wide); col <= (x + r) / wide; col++)
      near.push(plateAt(row, col));
  return near;
}

/** A corner of a plate, cut off at the edge of what shakes. */
interface Corner extends Pt {
  cut: boolean;
}
function cutAtEdge(corners: Pt[], from: Pt, r: number): Corner[] {
  return corners.map((q) => {
    const dx = q.x - from.x,
      dy = (q.y - from.y) / SQ,
      d = Math.hypot(dx, dy) / r;
    return d <= 1
      ? { ...q, cut: false }
      : { x: from.x + dx / d, y: from.y + (dy / d) * SQ, cut: true };
  });
}

/** The gaps round a plate: three of its sides, the others are neighbours'. */
function gaps(g: G, p: Plate, c: Corner[], tones: StoneTones, alpha: number) {
  for (let i = 0; i < 3; i++) {
    const q = c[i],
      s = c[i + 1];
    // Some stay shut, so it is a broken floor and not a honeycomb.
    if ((q.cut && s.cut) || hash(p.seed * 5 + i) < 0.16) continue;
    if (Math.hypot(s.x - q.x, s.y - q.y) < STUB) continue;
    g.lineStyle(4, tones.ink, 0.55 * alpha).lineBetween(q.x, q.y, s.x, s.y);
    g.lineStyle(1.3, tones.pale, 0.55 * alpha).lineBetween(
      q.x,
      q.y + 2.6,
      s.x,
      s.y + 2.6,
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
  g.fillStyle(tones.pale, 0.3 * shown).fillPoints(top, true);
  // Its sides toward the camera: broken stone, and the dark hole under it.
  for (let i = 0; i < c.length; i++) {
    const j = (i + 1) % c.length,
      [a, b, up, across] = [c[i], c[j], top[i], top[j]];
    if (a.x <= b.x + 2) continue;
    const thick = Math.min(4.5, a.y - up.y, b.y - across.y),
      quad = (color: number, high: number) =>
        g
          .fillStyle(color, 0.95 * shown)
          .fillPoints(
            [
              up,
              across,
              { x: across.x, y: across.y + high },
              { x: up.x, y: up.y + high },
            ],
            true,
          );
    quad(tones.ink, Math.max(a.y - up.y, b.y - across.y));
    quad(tones.shade, thick);
    g.lineStyle(1.8, tones.pale, 0.9 * shown).lineBetween(
      up.x,
      up.y - 1.4,
      across.x,
      across.y - 1.4,
    );
  }
  g.lineStyle(1.6, tones.ink, 0.6 * shown).strokePoints(top, true);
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
    gaps(g, p, c, tones, broken);
    const t = (beat - d * RUN) / UP;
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
    { width: 3, color: tones.pale, ink: tones.ink },
    0.85 * alpha,
  );

/**
 * What is left when the shaking stops. The last beat hurts in that very
 * moment, so its jolt still runs out as the plates settle back into a floor.
 */
const quakes = drawnMemory<Zone, null>(
  (z) => String(z.id),
  () => null,
  (scene, z) =>
    shotOn(scene)(SETTLES, (k) => {
      const fx = fxFor(scene),
        tones = stoneOf(z.color),
        left = 1 - smoothstep(0.2, 1, k);
      brokenFloor(fx, z, OPENS, (k * SETTLES) / 1000, tones, left);
      edge(fx, z, tones, 1 - smoothstep(0, 0.6, k));
    }),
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
