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
import { HEAVY, SLIM, Wake, fireTornado, type Tornado } from "./fire-tornado";
import { standHidingNoOne } from "./fighter-spots";
import { FIRE } from "../fire/tones";
import { flameTongue } from "./flames";
import { edgeLeft, floorEdge, warnedAt } from "./floor-edge";
import { BROKEN_SLABS } from "../floor-marks/looks/burnt-track";
import type { Track } from "../floor-marks/track";
import { lastSmoke } from "../fire/left-burnt";
import { lavaFloor } from "./lava-floor";
import { onRing } from "./solids";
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

/** What the floor keeps when the pillar has gone: it crusts and goes out. */
const pillars = drawnMemory(
  (z: Zone) => `${z.owner}:${z.id}`,
  (): { burnt?: Track; wake: Wake } => ({ wake: new Wake() }),
  (scene, z, kept) => {
    if (!kept.burnt) return;
    const fx = fxFor(scene),
      seconds = fx.reduced ? 0.5 : CRUSTED,
      { x, y, radius: r, id } = z;
    kept.burnt.strike(z);
    lastSmoke(fx, z);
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
      const rest = (k * seconds) / (fx.reduced ? 0.25 : LETS_GO.rest);
      if (!storm() || rest >= 1) return;
      const top = viewTop(scene, y),
        lets = unwinding(
          LETS_GO.risen + (1 - LETS_GO.risen) * rest,
          footOf(z),
          top,
        );
      tornado(
        ...([fx, scene, z, r, id] as const),
        fx.reduced ? { tip: 0, pointed: 0, alpha: 1 - rest } : lets,
        kept.wake,
      );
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
    if (storm()) {
      const d = fx.reduced ? 1 : Math.max(0, 1 - (waits - t) / DRILLS);
      tornado(fx, scene, z, r, z.id, {
        ...{ tip: HANGS.to * (1 - d * d), pointed: 1, wide: 0.85 + 0.15 * d },
        alpha: fx.reduced ? 0.5 + 0.5 * k : 1,
      });
      return;
    }
    if (fx.lavish) sunbeam(fx, scene, z, k);
    comingDown(fx, scene, z, 1 - (waits - t) / FALLS, now);
    return;
  }
  if (!kept.burnt) {
    kept.burnt = fx.track(BROKEN_SLABS, r);
    kept.burnt.cover(z);
    kept.burnt.strike(z);
    landing(fx, z);
    if (storm()) slam(fx, scene, z);
  } else kept.burnt.cover(z);
  kept.wake.add(z, fx.time);
  burning(fx, scene, z, t - waits, life - t, now, kept.wake);
}
// TRIAL: which look, till the owner has chosen.
const storm = () =>
  ({ H: HEAVY, S: SLIM })[(globalThis as any).__storm as "H" | "S"];
/** Its end hangs this high as the cast begins, and as it lets go (px). */
const HANGS = { from: 330, to: 235 };
/** It drills down in the last of its warning (seconds). */
const DRILLS = 0.2;
/** How far it has risen as its zone ends, and how long it takes for the rest. */
const LETS_GO = { risen: 0.4, rest: 0.34 };
/** It lets go of the floor and unwinds upward: `k` of the way. */
const unwinding = (k: number, foot: number, top: number) => ({
  tip: k ** 1.5 * (foot - top),
  pointed: smoothstep(0, 0.35, k),
  wide: 1 + 0.2 * k,
  alpha: 1 - smoothstep(0.5, 1, k),
});
/** The tornado over (x, y), whoever is behind it seen in front of it. */
function tornado(
  fx: Fx,
  scene: Phaser.Scene,
  { x, y }: { x: number; y: number },
  r: number,
  seed: number,
  how: Pick<Tornado, "tip" | "pointed" | "wide" | "alpha">,
  wake?: Wake,
) {
  const shape = storm()!,
    top = viewTop(scene, y),
    foot = y + r * FOOT,
    half = r * shape.crown * 0.8,
    stands = standHidingNoOne(fx.fighters(), foot, {
      ...{ left: x - half, right: x + half, top, bottom: foot - how.tip },
    });
  fireTornado(fx, fx.stand(stands), {
    ...{ shape, x, foot, r, top, seed, tones: FIRE, ...how },
    before: (seconds) =>
      wake && !fx.reduced ? wake.before(seconds) : { x, y },
    time: fx.reduced ? 0 : fx.time,
    depth: fx.standDepth(stands) - 1e-8,
  });
}
/** It slams into the floor: one ring runs out over it, and slabs fly. */
function slam(fx: Fx, scene: Phaser.Scene, z: Zone) {
  fx.burst({
    ...{ x: z.x, y: z.y, z: 12, count: fx.lavish ? 16 : 6, kind: "debris" },
    color: [0x2a1d17, 0x4a2b20, LAVA],
    speed: [180, 420],
    up: [240, 540],
    life: [0.6, 1.1],
    size: [5, 9],
    grav: 1300,
    bounce: 0.3,
  });
  if (fx.reduced) return;
  shotOn(scene)(360, (k) =>
    fx.shockwave(
      ...([z.x, z.y, z.radius * (0.6 + 0.85 * ease(k)), k, GOLD, 9] as const),
      ...([1, true, 0.1] as const),
    ),
  );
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
  wake: Wake,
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
  if (storm()) {
    const lets = unwinding(fx.reduced ? 0 : go * LETS_GO.risen, foot, top);
    if (go > 0 || fx.reduced) tornado(fx, scene, z, r, z.id, lets, wake);
    else
      tornado(
        ...([fx, scene, z, r, z.id] as const),
        { tip: 0, pointed: 1 - smoothstep(0, 0.09, t) },
        wake,
      );
    fx.glow(z.x, foot - 50, r * 0.9, z.color, 0.35 * (1 - go));
    if (go <= 0) embers(fx, z);
    return;
  }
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
  if (go <= 0) embers(fx, z);
}
/** Sparks that rise off the lava. */
function embers(fx: Fx, z: Zone) {
  const r = z.radius;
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
  if (!storm()) return;
  // High up the fire gathers and begins to turn; its light grows on the floor.
  fx.glow(at.x, at.y, a.radius * 0.8 * k, color, 0.22 * k, true);
  tornado(fx, g.scene, at, a.radius, 0, {
    tip: HANGS.from + (HANGS.to - HANGS.from) * k,
    ...{ pointed: 1, wide: 0.5 + 0.35 * k },
    alpha: smoothstep(0, 0.45, k) * (fx.reduced ? 0.5 : 1),
  });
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
