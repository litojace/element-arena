import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import {
  TAU,
  ease,
  hash,
  shotOn,
  type Follow,
  type G,
  type Shot,
} from "../../fx-kits";
import { landmark } from "../../fx-bits/landmarks";
import { healPlus } from "../../fx-bits/light";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import { SQ, floorArc, onRing, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { fruitTones, yuzu } from "./yuzu";

/**
 * Sunbara · Warm Spring: a hot bath in the floor. Flat stones roll out into a
 * rim on its true edge, half under milky green water, and yuzu bob in the
 * steam. A ripple crosses it with every heal. At the end it all sinks away.
 */
const RIM = 30,
  /** The pebbles are down and the water is in by then (s). */
  LAID = 0.3,
  FILLS = 0.42,
  SINKS = 560,
  /** How long it is there if its data doesn't say (s). */
  LASTS = 3.5,
  /** The moment its steam stands at under Reduce motion (s). */
  STILL = 0.4;
const WATER = {
    ink: 0x1d4d49,
    deep: 0x4fae9d,
    body: 0x8fd9c4,
    milk: 0xc9f3e2,
    foam: 0xffffff,
  },
  STONE = { ink: 0x3a332e, wet: 0x6b625c, body: 0xa79b8d, lit: 0xd8cdbb },
  LEAF = 0x7ccf5a;

interface Stone extends Pt {
  /** Its angle on the rim, and its half sizes. */
  way: number;
  w: number;
  h: number;
  tone: number;
}
/** The rim: flat stones side by side, none reaching past the true edge. */
const rimOf = (z: Zone): Stone[] =>
  Array.from({ length: RIM }, (_, i) => {
    const way = ((i + 0.35 * (hash(z.id + i) - 0.5)) / RIM) * TAU,
      w = 12.5 + 3 * hash(z.id + i * 3);
    return {
      ...onRing(z.x, z.y, z.radius - w * 0.8, way),
      way,
      w,
      h: w * 0.56,
      tone: hash(z.id + i * 7) * 0.5,
    };
  }).sort((a, b) => a.y - b.y);

/** How far into the bath its water comes: to the middle of the stones. */
const shore = (z: Zone) => z.radius - 11;

/**
 * The rim, `out` of the way from the middle to its place. The stones lie in
 * the floor, lower than the feet of whoever crosses: no side to see, a dark
 * wet edge toward the water and the light on their upper left.
 */
function stones(
  g: G,
  z: Zone,
  rim: Stone[],
  out: (p: Stone) => number,
  alpha: number,
) {
  for (const p of rim) {
    const k = out(p);
    if (k <= 0) continue;
    const x = z.x + (p.x - z.x) * k,
      y = z.y + (p.y - z.y) * k - 10 * Math.sin(Math.PI * k),
      flat = (tone: number, grow: number, dx = 0, dy = 0) =>
        g
          .fillStyle(tone, alpha)
          .fillEllipse(x + dx, y + dy, 2 * p.w * grow, 2 * p.h * grow, 18),
      dry = { x: Math.cos(p.way) * 2.6, y: Math.sin(p.way) * 2.6 };
    flat(STONE.ink, 1.09);
    flat(STONE.wet, 1);
    flat(mixColour(STONE.body, STONE.wet, p.tone), 0.8, dry.x, dry.y);
    flat(STONE.lit, 0.34, dry.x - p.w * 0.26, dry.y - p.h * 0.3);
  }
}

/** The water, `full` of its width; `ripple` 0..1 is a wave going out. */
function water(
  fx: Fx,
  z: Zone,
  full: number,
  ripple: number,
  time: number,
  alpha: number,
) {
  if (full <= 0 || alpha <= 0) return;
  const g = fx.ground,
    r = shore(z) * full,
    disc = (d: number, dy: number, tone: number, strength: number) =>
      g
        .fillStyle(tone, strength * alpha)
        .fillEllipse(z.x, z.y + dy, 2 * d, 2 * d * SQ, 56);
  g.lineStyle(2.4, WATER.ink, 0.6 * alpha).strokeEllipse(
    z.x,
    z.y,
    2 * r,
    2 * r * SQ,
    56,
  );
  // The stones show through it by the shore, where it is shallow.
  disc(r, 0, WATER.deep, 0.7);
  disc(r - 12, 0, WATER.deep, 0.9);
  // The far bank's shade lies on the water, so it is lower than the floor.
  disc(r * 0.88, r * 0.03, WATER.body, 0.95);
  disc(r * 0.68, r * 0.06, WATER.milk, 0.6);
  if (ripple > 0 && ripple < 1)
    for (const [d, wide] of [
      [0.94, 4],
      [0.72, 2.4],
    ])
      floorArc(
        g,
        z.x,
        z.y,
        r * d * ease(ripple),
        0,
        TAU,
        wide,
        WATER.foam,
        0.9 * (1 - ripple) * alpha,
      );
  // Light on the water: short curls that drift.
  for (let i = 0; i < 8; i++) {
    const at = i * 2.4 + z.id + time * 0.1 * (i % 2 ? 1 : -1),
      d = r * (0.3 + 0.55 * hash(i * 5 + z.id));
    floorArc(g, z.x, z.y, d, at, at + 0.42, 2.6, WATER.foam, 0.75 * alpha);
  }
}

/** The yuzu in it: low in the water, a ring where each breaks it. */
function floating(fx: Fx, z: Zone, time: number, full: number, alpha: number) {
  if (full < 0.5) return;
  const g = fx.ground,
    tones = fruitTones(z.color),
    size = 13 * smoothstep(0.5, 1, full);
  for (let i = 0; i < 3; i++) {
    const way = z.id + (i / 3) * TAU + time * 0.12,
      p = onRing(z.x, z.y, z.radius * (0.52 + 0.1 * (i % 2)), way),
      bob = 1.8 * Math.sin(time * 2.6 + i * 2);
    g.fillStyle(WATER.deep, 0.6 * alpha).fillEllipse(
      p.x + 2,
      p.y + size * 0.75,
      size * 2.7,
      size * 1.2,
    );
    yuzu(
      g,
      p.x,
      p.y + bob,
      size,
      (i - 1) * 0.35 + 0.2 * Math.sin(time + i),
      tones,
      alpha,
    );
    floorArc(
      g,
      p.x,
      p.y + size * 0.55,
      size * 1.15,
      0.2,
      Math.PI - 0.2,
      3.4,
      WATER.milk,
      alpha,
      5,
    );
  }
}

/** Steam: soft curls that rise off it, behind whoever stands lower. */
function steam(fx: Fx, z: Zone, time: number, alpha: number) {
  for (let i = 0; i < (fx.lavish ? 5 : 3); i++) {
    const turn = time * 0.5 + i * 0.37,
      k = turn % 1,
      s = Math.floor(turn) * 7 + i * 3 + z.id,
      p = onRing(
        z.x,
        z.y,
        z.radius * 0.72 * Math.sqrt(hash(s)),
        hash(s + 1) * TAU,
      ),
      g = fx.stand(p.y),
      show = 0.34 * fadeInOut(k, 0.3, 0.6) * alpha;
    for (let n = 0; n < 6; n++) {
      const up = n / 5;
      g.fillStyle(WATER.foam, show * (1 - 0.6 * up)).fillCircle(
        p.x + 7 * Math.sin(up * 4 + k * 3 + s),
        p.y - 8 - 34 * k - 26 * up,
        6.5 - 3.5 * up + 3 * k,
      );
    }
  }
}

const springs = drawnMemory<Zone, Stone[]>(
  (z) => String(z.id),
  rimOf,
  // The water sinks and the stones go with it.
  (scene, z, rim) =>
    shotOn(scene)(SINKS, (k) => {
      const fx = fxFor(scene),
        left = 1 - smoothstep(0.1, 1, k);
      stones(fx.ground, z, rim, () => 1, left);
      water(fx, z, 1 - 0.14 * ease(k), 0, 0, left);
      floating(fx, z, fx.reduced ? 0 : z.ability.duration, 1, left);
      // What steam is up thins out where it is.
      const ends = z.ability.duration || LASTS;
      steam(fx, z, fx.reduced ? STILL : ends + (k * SINKS) / 1000, left);
    }),
);

function bath(g: G, z: Zone, progress: number) {
  const fx = fxFor(g.scene),
    a = z.ability,
    age = progress * (a.duration || LASTS),
    time = fx.reduced ? 0 : age,
    rim = springs.of(g.scene, z),
    since = age - (a.tickDelay ?? 0.25),
    every = a.tickInterval ?? 0.5,
    beat = since < 0 ? 0 : (since % every) / every,
    full = fx.reduced ? 1 : ease(smoothstep(0.08, FILLS, age)),
    shows = smoothstep(0, 0.06, age);
  fx.essential(() => {
    stones(
      fx.ground,
      z,
      rim,
      (p) =>
        fx.reduced
          ? 1
          : smoothstep(0, 0.16, age - (LAID - 0.16) * hash(p.way * 9 + z.id)),
      shows,
    );
    water(fx, z, full, beat, time, shows);
  });
  floating(fx, z, time, full, shows);
  steam(fx, z, fx.reduced ? STILL : age, full);
  if (since >= 0) healing(fx, z, Math.floor(since / every), beat);
}

/** What each heal gives, rising off the water. */
function healing(fx: Fx, z: Zone, tick: number, k: number) {
  for (let i = 0; i < 4; i++) {
    const s = z.id * 13 + tick * 7 + i,
      p = onRing(
        z.x,
        z.y,
        z.radius * 0.75 * Math.sqrt(hash(s)),
        hash(s + 3) * TAU,
      );
    healPlus(
      fx,
      p.x,
      p.y - 14 - 44 * k,
      6.5 + 2.5 * hash(s + 5),
      i % 2 ? LEAF : z.color,
      fadeInOut(k, 0.15, 0.7),
    );
  }
}

/** The cast: warm light lifts off the yuzu on its head. */
const CALLS = 320;
function called(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene);
  shot(CALLS, (k) => {
    const head = landmark(at, "sunbara", "yuzu") ?? { x, y: y - 38 },
      show = fadeInOut(k, 0.2, 0.6);
    fx.glow(head.x, head.y, 36, color, 0.65 * show);
    for (const side of [-1, 1])
      fx.solid.lineStyle(4, WATER.milk, 0.9 * show).strokePoints(
        Array.from({ length: 7 }, (_, i) => ({
          x: head.x + side * (9 + 2.5 * Math.sin(i * 1.1 + k * 5)),
          y: head.y - 14 - i * 3.4 - 12 * k,
        })),
      );
  });
}

export const warmSpring: MoveFx = { cast: called, zone: bath };
