import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { BandShape } from "../graphics-list/band-shape";
import { SmoothLine } from "../graphics-list/smooth-line";
import { fxFor, type Fx } from "../fx-engine";
import {
  TAU,
  ease,
  hash,
  lifeOf,
  skyOver,
  type FxKit,
  type G,
  type Shot,
} from "../fx-kits";
import { floorEdge } from "./floor-edge";
import { SQ, onRing } from "./solids";
import { mothWings, type WingLook } from "./moth-wings";

/**
 * Lumoth · Radiant Flare: "A flare at your aim draws nearby enemies in for 2
 * seconds, then bursts and stuns." The flare is a moth-lantern: a paper
 * lantern with a moth's wings, hung in the air over the spot. Bands of light
 * curl in to it over the floor, small moths fly to it, and when it bursts it
 * opens its wings over exactly the floor it hits.
 *
 * What players must read is in `fx.essential` and at the server's sizes: the
 * floor it pulls from (`radius`), the floor it bursts over (`explosion`),
 * and how soon (the wing-scales closing on that edge).
 */
const SUN = 0xfff3b0,
  WHITE = 0xffffff,
  INK = 0x3a2208,
  GOLD = 0xffc23d;
const PAPER = { deep: 0xd9711c, mid: 0xffa93a, lit: 0xffd873, core: 0xfff6cf };
const WOOD = { base: 0x7a3f1d, lit: 0xc9823f };
/** How high the lantern's middle hangs: over a name and health bar, lower
 * only where the screen ends. */
const HANG = 158,
  HANG_LOW = 118;
const hangAt = (scene: Phaser.Scene, y: number) =>
  skyOver(scene, y, HANG, HANG_LOW);

const wingLook = (color: number): WingLook => ({
  ink: INK,
  wing: color,
  light: WHITE,
  gold: GOLD,
});
/** Where the ability's aim puts it (the server clamps it the same way). */
function aimSpot(
  a: Ability,
  x: number,
  y: number,
  angle: number,
  aimX: number,
  aimY: number,
) {
  const d = Math.min(a.range, Math.hypot(aimX - x, aimY - y));
  return { x: x + Math.cos(angle) * d, y: y + Math.sin(angle) * d };
}

const line = new SmoothLine();
/** The outer edge, where the pull begins: short dashes turning inward. */
function pullEdge(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  turn: number,
  alpha: number,
) {
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + turn,
      p = (k: number, d: number) => ({
        x: x + Math.cos(a + k) * r * d,
        y: y + Math.sin(a + k) * r * d * SQ,
      });
    line.begin();
    for (const q of [0, 0.25, 0.5, 0.75, 1]) {
      const at = p(0.19 * q, 1 - 0.04 * q * q);
      line.add(at.x, at.y);
    }
    line.fill(fx.floorSolid.fillStyle(INK, 0.35 * alpha), 6);
    line.fill(fx.floorSolid.fillStyle(color, alpha), 3.2);
  }
}

const LIGHT_STEPS = 12;
const wide = new BandShape(),
  bright = new BandShape();
/** Ribbons of light on the floor, curling in to the middle, thin to broad. */
function lightBands(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  turn: number,
  alpha: number,
) {
  const arms = fx.lavish ? 5 : 3,
    g = fx.floorSolid;
  for (let arm = 0; arm < arms; arm++) {
    wide.begin();
    bright.begin();
    for (let i = 0; i <= LIGHT_STEPS; i++) {
      const k = i / LIGHT_STEPS,
        d = r * (0.97 - 0.82 * k),
        mid = (arm / arms) * TAU + turn + k * 1.9,
        // It ends in points: sin's own is a hair under 0, which has no power.
        aside = 0.15 * Math.max(0, Math.sin(k * Math.PI)) ** 0.8,
        near = onRing(x, y, d, mid + aside),
        far = onRing(x, y, d, mid - aside),
        lit = onRing(x, y, d, mid + 0.35 * aside);
      wide.add(near.x, near.y, far.x, far.y);
      bright.add(near.x, near.y, lit.x, lit.y);
    }
    g.fillStyle(color, 0.3 * alpha);
    wide.fill(g);
    g.fillStyle(SUN, 0.5 * alpha);
    bright.fill(g);
  }
}

/**
 * A small moth flying in along a curl, its shadow on the floor under it. On
 * the layer under the fighters: it passes behind a face, never over one.
 */
function smallMoth(
  fx: Fx,
  x: number,
  y: number,
  high: number,
  beat: number,
  look: WingLook,
  alpha: number,
) {
  fx.floorSolid.fillStyle(INK, 0.28 * alpha).fillEllipse(x, y, 13, 6);
  const top = y - high;
  mothWings(
    fx.floorSolid,
    x,
    top,
    9.5,
    0.35 + 0.65 * Math.abs(beat),
    look,
    alpha,
  );
  fx.floorSolid.fillStyle(INK, alpha).fillEllipse(x, top, 3.4, 9);
}

/**
 * The lantern at (x, y): ribbed paper lit from inside, dark wood caps, a
 * tassel and feelers, a moth's wings behind it. `size` 1 is 44 px across.
 */
function lantern(
  fx: Fx,
  x: number,
  y: number,
  size: number,
  open: number,
  light: number,
  look: WingLook,
  alpha: number,
) {
  const g = fx.solid,
    w = 22 * size,
    h = 25 * size;
  mothWings(g, x, y - 2 * size, 58 * size, open, look, alpha);
  // Feelers, feathered and curling out over the cap.
  for (const side of [-1, 1]) {
    const curl = [0, 0.35, 0.7, 1].map((k) => ({
      x: x + side * (3 + 17 * k) * size,
      y: y - h - (6 + 17 * Math.sin(k * 2.2)) * size,
    }));
    g.lineStyle(3.6 * size, INK, alpha).strokePoints(curl);
    g.lineStyle(1.5 * size, GOLD, alpha).strokePoints(curl);
    g.fillStyle(GOLD, alpha).fillCircle(curl[3].x, curl[3].y, 2.6 * size);
  }
  // The tassel under it.
  g.lineStyle(3 * size, INK, alpha).lineBetween(x, y + h, x, y + h + 8 * size);
  g.fillStyle(INK, alpha).fillTriangle(
    x - 6 * size,
    y + h + 21 * size,
    x + 6 * size,
    y + h + 21 * size,
    x,
    y + h + 5 * size,
  );
  g.fillStyle(PAPER.deep, alpha).fillTriangle(
    x - 3.8 * size,
    y + h + 19 * size,
    x + 3.8 * size,
    y + h + 19 * size,
    x,
    y + h + 7 * size,
  );
  // The paper: brighter toward its middle, in shade at its sides and foot.
  g.fillStyle(INK, alpha).fillEllipse(x, y, 2 * w + 6, 2 * h + 6);
  g.fillStyle(PAPER.deep, alpha).fillEllipse(x, y, 2 * w, 2 * h);
  g.fillStyle(PAPER.mid, alpha).fillEllipse(x, y - 1, 1.72 * w, 1.84 * h);
  g.fillStyle(PAPER.lit, alpha).fillEllipse(
    x,
    y,
    (1 + 0.4 * light) * w,
    (1.2 + 0.4 * light) * h,
  );
  g.fillStyle(PAPER.core, alpha).fillEllipse(
    x,
    y + 2 * size,
    (0.45 + 0.55 * light) * w,
    (0.6 + 0.6 * light) * h,
  );
  // Its ribs, bowed round it.
  for (const k of [-0.55, 0, 0.55]) {
    const ry = y + k * h,
      half = w * Math.sqrt(1 - k * k);
    g.lineStyle(1.7 * size, PAPER.deep, 0.75 * alpha).strokePoints(
      [-1, -0.6, 0, 0.6, 1].map((u) => ({
        x: x + u * half,
        y: ry + 3.4 * size * (1 - u * u),
      })),
    );
  }
  // Wood caps, lit along their tops.
  for (const [cy, cw] of [
    [y - h + 1, 13],
    [y + h - 1, 11],
  ]) {
    g.fillStyle(INK, alpha).fillEllipse(x, cy, (cw * 2 + 5) * size, 12 * size);
    g.fillStyle(WOOD.base, alpha).fillEllipse(x, cy, cw * 2 * size, 8 * size);
    g.fillStyle(WOOD.lit, alpha).fillEllipse(
      x - 2 * size,
      cy - 1.6 * size,
      cw * 1.3 * size,
      3 * size,
    );
  }
}

/** Charging: where it will hang, and all the floor it will pull from. */
function windup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  aimX: number,
  aimY: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    spot = aimSpot(a, x, y, angle, aimX, aimY),
    look = wingLook(color);
  fx.glow(x, y - 30, 20 + k * 26, SUN, 0.3 + k * 0.4);
  fx.floorSolid
    .fillStyle(color, 0.08 + k * 0.1)
    .fillEllipse(spot.x, spot.y, a.radius * 2, a.radius * 2 * SQ);
  pullEdge(fx, spot.x, spot.y, a.radius, color, now / 1400, 0.4 + 0.5 * k);
  // The lantern gathers over it, its wings still shut.
  lantern(
    fx,
    spot.x,
    hangAt(g.scene, spot.y),
    0.35 + 0.45 * ease(k),
    0.14 + 0.12 * k,
    0.1,
    look,
    Math.min(1, k * 2.5),
  );
}

/** Let go: Lumoth's own wings open in light behind it. */
const cast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
  _angle,
  color,
  shot,
) => {
  const fx = fxFor(scene);
  fx.ultimate(SUN);
  shot(fx.reduced ? 160 : 420, (k) => {
    mothWings(
      fx.floorSolid,
      x,
      y - 22,
      46 + 22 * ease(k),
      ease(Math.min(1, k * 2.2)),
      wingLook(color),
      0.9 * (1 - k),
    );
  });
  fx.burst({
    x,
    y: y - 30,
    z: 30,
    count: 10,
    kind: "mote",
    color: [SUN, color],
    speed: [40, 120],
    up: [60, 140],
    life: [0.5, 0.9],
    size: [1.2, 2.2],
    drag: 1.5,
  });
};

/**
 * How far a flare's burst reaches. A snapshot names a zone's ability by id,
 * so its burst comes at the usual size; the zone's own radius is the real
 * one, and a Kindled flare draws in and bursts wider by the same share.
 */
const burstOf = (z: Zone) =>
  ((z.ability.explosion ?? 160) * z.radius) / z.ability.radius;
/** How wide each hanging flare will burst: the burst's event says no size. */
const hanging = new WeakMap<
  Phaser.Scene,
  { x: number; y: number; burst: number }[]
>();
/** The zone's place is rounded on its way here, and the event's apart. */
const SAME_SPOT = 6;
function noteBurst(scene: Phaser.Scene, z: Zone, burst: number) {
  const others = (hanging.get(scene) ?? []).filter(
    (f) => Math.hypot(f.x - z.x, f.y - z.y) > SAME_SPOT,
  );
  hanging.set(scene, [...others, { x: z.x, y: z.y, burst }].slice(-8));
}
const burstAt = (scene: Phaser.Scene, a: Ability, x: number, y: number) =>
  hanging.get(scene)?.find((f) => Math.hypot(f.x - x, f.y - y) <= SAME_SPOT)
    ?.burst ??
  a.explosion ??
  160;

/** The lure: the lantern hangs, fills with light and opens its wings. */
function lure(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    k = lifeOf(z, progress),
    burst = burstOf(z),
    look = wingLook(z.color),
    tick = fx.reduced ? 0 : now;
  noteBurst(g.scene, z, burst);
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(GOLD, 0.1 + k * 0.16)
      .fillEllipse(z.x, z.y, burst * 2, burst * 2 * SQ);
    pullEdge(fx, z.x, z.y, z.radius, z.color, tick / 1400, 0.85);
    floorEdge(
      fx,
      z.x,
      z.y,
      burst,
      { width: 3 + k * 2.5, color: GOLD, ink: INK },
      0.65 + k * 0.35,
    );
    // Wing-scales closing on the burst's edge: they touch it as it goes.
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12,
        d = burst * (1.24 - k * 0.22),
        p = (da: number, dd: number) => ({
          x: z.x + Math.cos(a + da) * (d + dd),
          y: z.y + Math.sin(a + da) * (d + dd) * SQ,
        }),
        scale = [
          p(0, -12),
          p(0.034, -3),
          p(0.04, 5),
          p(0.02, 11),
          p(-0.02, 11),
          p(-0.04, 5),
          p(-0.034, -3),
        ];
      line.begin();
      for (const p of scale) line.add(p.x, p.y);
      line.fill(fx.floorSolid.fillStyle(INK, 0.7), 3.4, true);
      fx.floorSolid.fillStyle(SUN, 0.6 + k * 0.4).fillPoints(scale, true);
    }
  });
  lightBands(fx, z.x, z.y, z.radius, z.color, tick / 900, 0.6 + 0.4 * k);
  // Its light on the floor, and falling from it.
  fx.glow(z.x, z.y, burst * 0.55, GOLD, 0.16 + k * 0.2, true);
  const sway = Math.sin(tick / 420) * 3,
    y = hangAt(g.scene, z.y) + Math.sin(tick / 300) * 3,
    size = 0.8 + 0.3 * k + 0.04 * k * Math.sin(tick / 90),
    flap = 0.5 + 0.4 * k + 0.09 * Math.sin(tick / 150);
  // The cone of its light, round where it meets the floor.
  const cone = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * Math.PI;
    return {
      x: z.x + Math.cos(a) * burst * 0.36,
      y: z.y + Math.sin(a) * burst * 0.36 * SQ,
    };
  });
  fx.floor
    .fillStyle(SUN, 0.06 + k * 0.05)
    .fillPoints([{ x: z.x + sway, y }, ...cone], true);
  const moths = fx.lavish ? 7 : 3;
  for (let i = 0; i < moths; i++) {
    const t = (((tick / 1500 + hash(i * 3 + z.id)) % 1) + 1) % 1,
      a = hash(i * 7 + z.id) * TAU + t * 1.9,
      d = z.radius * 0.95 * (1 - t);
    smallMoth(
      fx,
      z.x + Math.cos(a) * d,
      z.y + Math.sin(a) * d * SQ,
      18 + (z.y - y - 24) * t * t,
      Math.sin(tick / 55 + i * 2),
      look,
      Math.min(1, t * 6, (1 - t) * 6),
    );
  }
  fx.essential(() => fx.glow(z.x + sway, y, 46 + k * 30, GOLD, 0.35 + k * 0.3));
  lantern(fx, z.x + sway, y, size, flap, k, look, 1);
}

/** The burst: wings of light open over the floor it hits, to its edge. */
function burstOpen(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = burstAt(scene, a, x, y),
    look = wingLook(color),
    top = hangAt(scene, y);
  fx.burst({
    x,
    y: y - 20,
    z: 60,
    count: 34,
    kind: "mote",
    color: [SUN, GOLD, color],
    speed: [120, 420],
    up: [60, 260],
    life: [0.4, 0.9],
    size: [1.4, 2.6],
    drag: 1.6,
  });
  fx.shake(200, 0.005);
  shot(fx.reduced ? 260 : 620, (k) => {
    const out = ease(Math.min(1, k * 4.5)),
      gone = Math.min(1, (1 - k) * 2.2);
    fx.glow(x, y - 30, 56, WHITE, 0.6 * Math.max(0, 1 - k / 0.16));
    fx.glow(x, y, r * 0.9, GOLD, 0.35 * (1 - k), true);
    // All it hits lights up at the hit: the wings unfold inside it.
    fx.essential(() => {
      fx.floorSolid
        .fillStyle(GOLD, 0.3 * gone)
        .fillEllipse(x, y, r * 2, r * 2 * SQ);
      floorEdge(fx, x, y, r, { width: 6, color: SUN, ink: INK }, gone);
    });
    mothWings(fx.floorSolid, x, y, r * 0.93 * out, out, look, 0.92 * gone, SQ);
    if (!fx.lavish) return;
    // The paper it was, torn and drifting out and down.
    for (let i = 0; i < 9; i++) {
      const way = hash(i + 3) * TAU,
        d = (18 + 60 * hash(i + 11)) * ease(k),
        px = x + Math.cos(way) * d,
        py = y - (y - top) * (1 - k * k) + Math.sin(way) * d * 0.5,
        spin = way + k * 7,
        s = 6 + 5 * hash(i + 20);
      const scrap = [0, 1.9, 3.3, 4.7].map((q) => ({
        x: px + Math.cos(spin + q) * s,
        y: py + Math.sin(spin + q) * s * 0.7,
      }));
      fx.solid.lineStyle(2.6, INK, gone).strokePoints(scrap, true);
      fx.solid
        .fillStyle(i % 2 ? PAPER.mid : PAPER.lit, gone)
        .fillPoints(scrap, true);
    }
  });
}

export const RADIANT_FLARE = { windup, cast, lure, burst: burstOpen };
