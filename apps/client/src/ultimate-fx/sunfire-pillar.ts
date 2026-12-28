import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, STAND_STEP, type Fx } from "../fx-engine";
import {
  TAU,
  ease,
  lifeOf,
  shotOn,
  skyOver,
  type FxKit,
  type G,
} from "../fx-kits";
import { fireColumn } from "../fire/burning";
import { fireRing } from "../fire/ring";
import { fireDrake } from "./fire-drake";
import { standHidingNoOne } from "./fighter-spots";
import { FIRE } from "../fire/tones";
import { flameTongue } from "./flames";
import { edgeLeft, floorEdge, warnedAt } from "./floor-edge";
import { BURNT_DENT, SCORCH } from "../floor-marks/looks/fire";
import { leftBurnt } from "../fire/left-burnt";
import { lavaFloor } from "./lava-floor";
import { onRing, type Pt } from "./solids";
import { drawnMemory } from "./drawn-memory";
import { viewTop } from "./view-top";

/**
 * Cindrake · Sunfire Pillar: "A pillar of fire that follows your aim." A sun
 * carved in the floor lights ray by ray; the pillar lands, a drake of fire
 * winds up round it into the sky, and the floor under it melts. When it is
 * spent it is drawn back up, and the lava crusts over.
 *
 * What players must read is in `fx.essential`, at the zone's own radius: the
 * edge of the floor it burns, and the sun filling before it lands.
 */
const GOLD = 0xffc65a,
  WHITE = 0xffffff,
  INK = 0x3a1408,
  LAVA = 0xff6a1c;
const RAYS = 12;
/**
 * The pillar's half width, and how far in front of the middle its foot is
 * drawn, as shares of the radius: its base is round, so the tongues round it
 * lie about the very middle of the lava.
 */
const WIDE = 0.42,
  FOOT = 0.1;
/**
 * How far from the middle the drake winds (share of the radius): clear of the
 * flames at the column's sides, so where it turns in behind them it is the fire
 * that covers it, bit by bit.
 */
const WINDS = 0.8;
const footOf = (z: Zone) => z.y + z.radius * FOOT;
/**
 * The drake's climb after it lands, and the pillar's going (seconds): it
 * stands until its last burn, 0.27 s before it is over.
 */
const CLIMB = 0.95,
  LEAVE = 0.26;
/**
 * The pillar comes down out of the sky in the last of its warning and lands
 * with its first hit; then the floor melts, from the sun to lava (seconds).
 */
const FALLS = 0.08,
  MELTS = 0.08;
/**
 * Seconds the lava takes to go dark once it no longer burns, and to be gone:
 * floor that is over must not look as if it still hits.
 */
const COOLS = 0.3,
  CRUSTED = 0.95;
/** How much of the sun is lit when the cast lets go. */
const CARVED = 0.35;

/** Its true edge, the same while it is called, burns and goes out. */
const goldRim = (fx: Fx, x: number, y: number, r: number, alpha: number) =>
  floorEdge(fx, x, y, r, { width: 4, color: GOLD, ink: INK }, alpha);

/** The sun cut in the floor: `k` of its rays are lit. */
function carvedSun(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  k: number,
  alpha: number,
) {
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(color, (0.1 + 0.16 * k) * alpha)
      .fillEllipse(x, y, r * 2, r * 2, 48);
    goldRim(fx, x, y, r, alpha);
    const ray = (i: number, grow: number) => {
      const a = (i * TAU) / RAYS - Math.PI / 2,
        // Its ink is as wide past its two sides as past its foot.
        half = 0.17 + (grow * 1.3) / (r * 0.5);
      return [
        onRing(x, y, r * 0.5 - grow, a - half),
        onRing(x, y, r * 0.9 + grow * 2, a),
        onRing(x, y, r * 0.5 - grow, a + half),
      ];
    };
    for (let i = 0; i < RAYS; i++) {
      // Each ray fills in its turn, from the top round.
      const lit = smoothstep(i / RAYS, (i + 1.4) / RAYS, k);
      fx.floorSolid.fillStyle(INK, 0.62 * alpha).fillPoints(ray(i, 3), true);
      if (lit > 0)
        fx.floorSolid
          .fillStyle(mixColour(LAVA, FIRE.gold, lit), lit * alpha)
          .fillPoints(ray(i, 0), true);
    }
    const heart = r * 0.42;
    fx.floorSolid
      .fillStyle(INK, 0.62 * alpha)
      .fillEllipse(x, y, heart * 2 + 5, heart * 2 + 5, 30);
    fx.floorSolid
      .fillStyle(mixColour(LAVA, FIRE.gold, k), alpha)
      .fillEllipse(x, y, heart * 2 * k, heart * 2 * k, 30);
  });
}

/** One low wall of fire round the edge: it marks what burns. */
const flameLip = (fx: Fx, z: Zone, high: number, time: number) =>
  fireRing(fx, {
    x: z.x,
    y: z.y,
    r: z.radius,
    tall: 46,
    high,
    apart: 46,
    seed: z.id,
    time,
    tones: FIRE,
  });

/** Landed: what it throws up, once. */
function landing(fx: Fx, z: Zone) {
  const r = z.radius;
  fx.ultimate(z.color, 900);
  fx.shake(260, 0.008);
  fx.burst({
    x: z.x,
    y: z.y,
    z: 10,
    count: 14,
    kind: "debris",
    color: [0x6b4a38, 0x4a2b20, LAVA],
    speed: [120, 300],
    up: [220, 460],
    life: [0.7, 1.2],
    size: [3, 5.5],
    grav: 1100,
    bounce: 0.3,
  });
  fx.burst({
    x: z.x,
    y: z.y,
    z: 20,
    count: 26,
    kind: "ember",
    color: [GOLD, z.color, WHITE],
    speed: [40, r * 1.6],
    up: [260, 560],
    life: [0.8, 1.5],
    size: [1, 2],
    grav: 260,
    drag: 1.1,
  });
}

/**
 * How far out it burns the floor (shares of its radius): where it last stood,
 * and in the spots along its way, that far apart, one wide and one narrow.
 */
const BURNT = { stood: 0.98, spots: [0.56, 0.44], apart: 0.62 };
/** It scorches the floor it leaves behind; `last` is where it last did. */
function walkedOn(fx: Fx, z: Zone, last: Pt) {
  if (Math.hypot(z.x - last.x, z.y - last.y) < z.radius * BURNT.apart) return;
  const nth = Math.round((z.x + z.y) / (z.radius * BURNT.apart));
  // Under the pillar as it goes: no smoke, and by the time it has moved on
  // its embers are out.
  fx.mark({
    look: SCORCH,
    color: FIRE.body,
    ...last,
    r: z.radius * BURNT.spots[Math.abs(nth) % BURNT.spots.length],
  });
  last.x = z.x;
  last.y = z.y;
}

/** What the floor keeps when the pillar has gone: it crusts and goes out. */
const pillars = drawnMemory(
  (z: Zone) => `${z.owner}:${z.id}`,
  (z) => ({ landed: false, burnt: { x: z.x, y: z.y } }),
  (scene, z, kept) => {
    if (!kept.landed) return;
    const fx = fxFor(scene),
      seconds = fx.reduced ? 0.5 : CRUSTED,
      { x, y, radius: r, id } = z;
    leftBurnt(fx, BURNT_DENT, FIRE, { x, y, r: r * BURNT.stood });
    shotOn(scene)(seconds * 1000, (k) => {
      lavaFloor(
        fx,
        x,
        y,
        r,
        1 - smoothstep(0, COOLS, k * seconds),
        1 - smoothstep(0.55, 1, k),
        id,
        // Once it is dark its crust melts into it, before all of it fades.
        { crust: 1 - smoothstep(0.25, 0.55, k) },
      );
      fx.essential(() => goldRim(fx, x, y, r, edgeLeft(k * seconds)));
    });
  },
);

function zone(g: G, z: Zone, progress: number, now: number) {
  const scene = g.scene,
    fx = fxFor(scene),
    r = z.radius,
    life = Math.max(0.1, z.until - (z.born ?? z.until - z.ability.duration)),
    t = lifeOf(z, progress) * life,
    waits = z.ability.tickDelay ?? 0.25,
    kept = pillars.of(scene, z);
  if (t < waits) {
    const k = t / waits;
    // As strong as the cast left it: a warning never dips.
    carvedSun(fx, z.x, z.y, r, z.color, CARVED + (1 - CARVED) * k, 1);
    fx.glow(z.x, z.y, r * (0.5 + 0.5 * k), z.color, 0.2 + 0.3 * k, true);
    if (fx.lavish) sunbeam(fx, scene, z, k);
    comingDown(fx, scene, z, 1 - (waits - t) / FALLS, now);
    return;
  }
  if (!kept.landed) {
    kept.landed = true;
    landing(fx, z);
  }
  walkedOn(fx, z, kept.burnt);
  burning(fx, scene, z, t - waits, life - t, now);
}
/** Where the pillar stands: whoever is behind it is seen in front of it. */
const standsAt = (fx: Fx, z: Zone, top: number, half: number) => {
  const foot = footOf(z);
  return standHidingNoOne(fx.fighters(), foot, {
    left: z.x - half,
    right: z.x + half,
    top,
    bottom: foot,
  });
};
/** The pillar on its way down, `k` of the way to the floor. */
function comingDown(
  fx: Fx,
  scene: Phaser.Scene,
  z: Zone,
  k: number,
  now: number,
) {
  if (k <= 0 || fx.reduced) return;
  const r = z.radius,
    top = viewTop(scene, z.y);
  fireColumn(fx, {
    x: z.x,
    foot: top + (footOf(z) - top) * k * k,
    top,
    half: r * WIDE * 0.5,
    time: now,
    tones: FIRE,
    loose: true,
    depth: fx.standDepth(standsAt(fx, z, top, r * 0.7)),
  });
}
/** Sunlight narrows onto the carved sun before the fire comes down it. */
function sunbeam(fx: Fx, scene: Phaser.Scene, z: Zone, k: number) {
  const top = viewTop(scene, z.y),
    foot = footOf(z),
    g = fx.stand(standsAt(fx, z, top, z.radius * 1.1));
  for (const [share, a] of [
    [1, 0.16],
    [0.6, 0.22],
    [0.28, 0.4],
  ]) {
    const w = z.radius * (1.1 - 0.65 * k) * share;
    g.fillStyle(FIRE.pale, a * k).fillPoints(
      [
        { x: z.x - w * 0.8, y: top },
        { x: z.x + w * 0.8, y: top },
        { x: z.x + w, y: foot },
        { x: z.x, y: foot + w * 0.3 },
        { x: z.x - w, y: foot },
      ],
      true,
    );
  }
}

function burning(
  fx: Fx,
  scene: Phaser.Scene,
  z: Zone,
  t: number,
  left: number,
  now: number,
) {
  const r = z.radius,
    time = fx.reduced ? 0 : now,
    top = viewTop(scene, z.y),
    foot = footOf(z),
    grown = ease(Math.min(1, t / 0.16)),
    // It is drawn back up into the sky, from the foot.
    go = smoothstep(0, 1, 1 - left / LEAVE),
    // The floor burns to the last moment, so its flames stay.
    lip = smoothstep(0, 0.12, left);
  const melted = fx.reduced ? 1 : smoothstep(0, MELTS, t + 1 / 60);
  if (melted < 1) carvedSun(fx, z.x, z.y, r, z.color, 1, 1);
  lavaFloor(fx, z.x, z.y, r, 1, melted, z.id);
  fx.essential(() => goldRim(fx, z.x, z.y, r, 1));
  fx.glow(z.x, z.y, r * 1.25, z.color, 0.4 * (1 - go), true);
  flameLip(fx, z, grown * lip, time);
  const round = r * WINDS,
    size = (1.12 * r) / 90,
    // As wide as the drake's coils.
    stands = standsAt(fx, z, top, round + 14 * size),
    path = {
      x: z.x,
      foot: foot + 6,
      top: Math.max(top, skyOver(scene, z.y, 420, 200) - 60),
      round,
      turns: 2.4,
      start: Math.PI,
    },
    // Far enough for its tail to be gone into the sky as well.
    head = 0.04 + 1.74 * ease(Math.min(1, t / CLIMB)) ** 1.15,
    drake = fx.lavish && t < CLIMB,
    // Out of the lava with a fade, into the sky with one.
    seen =
      smoothstep(-0.02, 0.06, t) * (1 - smoothstep(CLIMB * 0.72, CLIMB, t));
  if (drake)
    fireDrake(fx.stand(stands - STAND_STEP), path, head, "behind", size, seen);
  fireColumn(fx, {
    x: z.x,
    foot: foot - (foot - top) * go,
    top,
    half: r * WIDE * (0.5 + 0.62 * grown) * (1 - 0.6 * go),
    time,
    tones: FIRE,
    loose: go > 0,
    // Whole until it is nearly out of the picture: seen through, its lengths
    // would show where they lie over each other.
    alpha: 1 - smoothstep(0.8, 1, go),
    // Between the drake's coils behind it and those in front.
    depth: fx.standDepth(stands) - 1e-8,
  });
  if (drake) fireDrake(fx.stand(stands), path, head, "before", size, seen);
  fx.glow(z.x, foot - 40, r * 0.8, z.color, 0.35 * (1 - go));
  if (go > 0) return;
  fx.trail(`sun-ember${z.id}`, 0.08, () =>
    fx.burst({
      x: z.x + (Math.random() - 0.5) * r,
      y: z.y + (Math.random() - 0.5) * r,
      z: 8,
      count: 2,
      kind: "ember",
      color: [z.color, GOLD],
      speed: [10, 60],
      up: [90, 220],
      life: [0.6, 1.2],
      size: [1, 1.8],
      grav: -40,
      drag: 1.4,
    }),
  );
}

// ───────────── Cindrake calls it ─────────────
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
) {
  const fx = fxFor(g.scene),
    d = Math.min(a.range, Math.hypot(aimX - x, aimY - y)),
    at = { x: x + Math.cos(angle) * d, y: y + Math.sin(angle) * d };
  carvedSun(fx, at.x, at.y, a.radius, color, CARVED * k, warnedAt(k));
  fx.glow(x, y - 26, 20 + 16 * k, color, 0.3 + 0.4 * k);
}

/** A breath of fire straight up: it comes down where the sun is carved. */
const cast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
  _angle,
  color,
  shot,
) => {
  const fx = fxFor(scene),
    top = viewTop(scene, y);
  fx.burst({
    x,
    y,
    z: 40,
    count: 10,
    kind: "flame",
    dotCore: true,
    shareGlow: 2,
    color,
    angle: -Math.PI / 2,
    spread: 0.6,
    speed: [10, 60],
    up: [260, 520],
    life: [0.25, 0.45],
    size: [6, 10],
    drag: 1.6,
  });
  shot(fx.reduced ? 180 : 340, (k) => {
    // A ball of fire on its way up, stretched by its speed.
    const mouth = y - 34,
      up = mouth - (mouth - top) * ease(k) ** 1.6,
      // Out of its mouth, not whole behind its back.
      grown = Math.min(1, k * 5);
    flameTongue(
      fx.stand(y - 4),
      x,
      up + 46,
      13 * (1 - 0.4 * k),
      74 * grown,
      k * 9,
    );
    fx.glow(x, up + 10, 34, color, 0.6 * (1 - k));
  });
};

export const SUNFIRE_PILLAR = { windup, cast, zone };
