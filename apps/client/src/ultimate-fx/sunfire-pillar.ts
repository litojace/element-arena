import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { StillDrawings } from "../graphics-list/still-drawings";
import { fxFor, type Fx } from "../fx-engine";
import {
  TAU,
  ease,
  hash,
  lifeOf,
  shotOn,
  skyOver,
  type FxKit,
  type G,
} from "../fx-kits";
import { fireColumn } from "./fire-column";
import { fireDrake } from "./fire-drake";
import { standHidingNoOne } from "./fighter-spots";
import { FIRE, flameTongue } from "./flames";
import { edgeLeft, floorEdge } from "./floor-edge";
import { rounded } from "./rounded";
import { SQ, onRing, type Pt } from "./solids";
import { drawnMemory } from "./drawn-memory";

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
  CRUST = 0x4a2016,
  LAVA = 0xff6a1c;
const RAYS = 12;
/** The pillar's half width, and how far behind the middle it stands, as
 * shares of the radius: whoever it burns is seen in front of it. */
const WIDE = 0.42,
  BACK = 0.34;
/**
 * The drake's climb after it lands, and the pillar's going (seconds): it
 * stands until its last burn, 0.27 s before it is over.
 */
const CLIMB = 0.95,
  LEAVE = 0.26;
/**
 * Seconds the lava takes to go dark once it no longer burns, and to be gone:
 * floor that is over must not look as if it still hits.
 */
const COOLS = 0.3,
  CRUSTED = 1.2;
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
      .fillEllipse(x, y, r * 2, r * 2 * SQ, 48);
    goldRim(fx, x, y, r, alpha);
    const ray = (i: number, grow: number) => {
      const a = (i * TAU) / RAYS - Math.PI / 2;
      return [
        onRing(x, y, r * 0.5 - grow, a - 0.17),
        onRing(x, y, r * 0.9 + grow, a),
        onRing(x, y, r * 0.5 - grow, a + 0.17),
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
      .fillEllipse(x, y, heart * 2 + 5, heart * 2 * SQ + 5, 30);
    fx.floorSolid
      .fillStyle(mixColour(LAVA, FIRE.gold, k), alpha)
      .fillEllipse(x, y, heart * 2 * k, heart * 2 * SQ * k, 30);
  });
}

const lava = new StillDrawings<string>(12);
/**
 * The floor it stands on: melted inside, crusting toward the edge. It only
 * changes shape while it cools.
 */
export function lavaFloor(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  hot: number,
  alpha: number,
  seed: number,
  /** How much of its size it has opened to. */
  grown = 1,
) {
  const g = fx.floorSolid,
    plates = fx.lavish ? 9 : 5;
  if (hot > 0 && hot < 1)
    meltedFloor(g, x, y, r * grown, hot, plates, alpha, seed);
  else
    lava.put(
      g,
      `${seed} ${r} ${hot} ${plates}`,
      x,
      y,
      alpha,
      (g, alpha) => meltedFloor(g, 0, 0, r, hot, plates, alpha, seed),
      { wider: grown, higher: grown },
    );
}
function meltedFloor(
  g: G,
  x: number,
  y: number,
  r: number,
  hot: number,
  plates: number,
  alpha: number,
  seed: number,
) {
  const n = 26,
    // A shore with bays in it, never out past the edge that burns.
    pool = (share: number, bay: number) =>
      Array.from({ length: n }, (_, i) =>
        onRing(
          x,
          y,
          r * share * (1 - bay * hash(seed + (i % n) * 3.1)),
          (i / n) * TAU,
        ),
      );
  g.fillStyle(CRUST, 0.88 * alpha).fillPoints(pool(0.98, 0.05), true);
  g.fillStyle(mixColour(0x7a2410, FIRE.deep, hot), alpha).fillPoints(
    pool(0.86, 0.16),
    true,
  );
  g.fillStyle(mixColour(0x8a2c10, LAVA, hot), alpha).fillPoints(
    pool(0.66, 0.24),
    true,
  );
  if (hot > 0.3)
    g.fillStyle(FIRE.gold, (alpha * (hot - 0.3)) / 0.7).fillPoints(
      pool(0.42, 0.34),
      true,
    );
  // Plates of crust adrift on it; as it cools they grow and close.
  for (let i = 0; i < plates; i++) {
    const a = (i / 9) * TAU + hash(seed + i) * 0.8,
      d = r * (0.46 + 0.36 * hash(seed + i * 5)),
      p = onRing(x, y, d, a),
      s = r * (0.1 + 0.07 * hash(seed + i * 7)) * (1 + 0.9 * (1 - hot));
    const plate = (grow: number, down: number) =>
      Array.from({ length: 6 }, (_, c) => {
        const b = (c / 6) * TAU + hash(seed + i * 11),
          w = (s + grow) * (0.75 + 0.5 * hash(seed + i * 13 + c));
        return {
          x: p.x + Math.cos(b) * w,
          y: p.y + down + Math.sin(b) * w * SQ,
        };
      });
    g.fillStyle(INK, 0.8 * alpha).fillPoints(plate(1.5, 2), true);
    g.fillStyle(CRUST, alpha).fillPoints(plate(0, 0), true);
  }
}

/** Low flames round the edge, far ones or near ones: they mark what burns. */
function flameLip(
  fx: Fx,
  z: { x: number; y: number },
  r: number,
  half: "far" | "near",
  k: number,
  time: number,
) {
  const n = fx.lavish ? 11 : 6;
  for (let i = 0; i < n; i++) {
    const a =
        Math.PI *
        ((i + 0.3 + 0.4 * hash(i * 2.3)) / n) *
        (half === "far" ? -1 : 1),
      p = onRing(z.x, z.y, r * 0.96, a),
      tall = 25 * (0.55 + 0.8 * hash(i * 3.7 + (half === "far" ? 1 : 0))) * k;
    flameTongue(
      fx.stand(p.y),
      p.x,
      p.y + 2,
      (4 + 3.5 * hash(i * 1.9)) * Math.min(1, k * 2),
      tall,
      time / 95 + i * 1.9,
    );
  }
}

/** Where the pillar has stood, and when (ms). */
interface BurntSpot {
  x: number;
  y: number;
  at: number;
  burns?: Burn[];
}
/** How long a burnt spot stays (ms), and how long it glows. */
const BURNT = 2400,
  GLOWS = 900;
/** How many thin layers a burn is laid in. */
const SOOT = 7;

function walked(path: BurntSpot[], z: Zone, now: number) {
  const last = path[path.length - 1];
  if (!last || Math.hypot(z.x - last.x, z.y - last.y) > z.radius * 0.5)
    path.push({ x: z.x, y: z.y, at: now });
  while (path.length && now - path[0].at > BURNT) path.shift();
}

/** One burn's torn edges, from its middle: every layer of soot, thin at its
 * edge so it is part of the floor and not a plate on it, then what glows. */
interface Burn {
  at: Pt;
  soot: Pt[][];
  deep: Pt[];
  gold: Pt[];
  /** How long it stays (ms). */
  leaves: number;
}
function burnAt(at: Pt, wide: number, seed: number, leaves: number): Burn {
  // Every layer is torn its own way, so no two edges run side by side.
  const torn = (share: number, layer: number, n = 11) =>
    rounded(
      Array.from({ length: n }, (_, i) =>
        onRing(
          0,
          0,
          wide * share * (0.55 + 0.75 * hash(seed + layer * 31 + i * 3.7)),
          ((i + 0.5 * hash(seed + layer * 7)) / n) * TAU,
        ),
      ),
    );
  return {
    at,
    leaves,
    soot: Array.from({ length: SOOT }, (_, layer) =>
      torn(1.2 - (0.85 * layer) / (SOOT - 1), layer),
    ),
    deep: torn(0.62, 9),
    gold: torn(0.3, 10),
  };
}
/** The burns of one spot: a great one where the pillar stood, and a small one
 * thrown off beside it. */
function burnsOf(p: BurntSpot, r: number, seed: number): Burn[] {
  const own = hash(seed + p.at * 0.37);
  return [0.38 + 0.12 * own, 0.15 + 0.1 * own].map((size, n) => {
    const off = hash(seed + p.at * 0.11 + n * 5) - 0.5;
    return burnAt(
      {
        x: p.x + (n ? 0.5 : 0.12) * off * r,
        y: p.y + (n ? Math.sign(off) * 0.5 : 0.3 * off) * r * SQ,
      },
      r * size,
      seed + p.at + n * 17,
      BURNT * (0.55 + 0.45 * hash(p.at * 0.7 + n * 3)),
    );
  });
}

/** Each burn's edges as they are drawn, by the edges themselves. */
const torn = new StillDrawings<Pt[] | Pt[][]>(96);

/** One burn in the floor: soot with a torn edge, darker toward its middle. */
function drawBurn(fx: Fx, burn: Burn, alpha: number, hot: number) {
  if (alpha <= 0) return;
  const g = fx.floorSolid,
    { x, y } = burn.at,
    glow = (edge: Pt[], color: number, share: number, grown: number) =>
      torn.put(
        g,
        edge,
        x,
        y,
        share * hot * alpha,
        (g, alpha) => g.fillStyle(color, alpha).fillPoints(edge, true),
        { wider: grown, higher: grown },
      );
  torn.put(g, burn.soot, x, y, alpha, (g, alpha) =>
    burn.soot.forEach((edge, layer) =>
      g.fillStyle(INK, (0.1 + 0.022 * layer) * alpha).fillPoints(edge, true),
    ),
  );
  if (hot <= 0) return;
  glow(burn.deep, FIRE.deep, 0.85, 1);
  glow(burn.gold, FIRE.gold, 0.8, hot);
}

/** The way it came: burns of their own sizes, each going out in its place. */
function burntPath(fx: Fx, path: BurntSpot[], r: number, seed: number) {
  for (const p of path) {
    const old = fx.time - p.at;
    // Torn once, when it is first burnt: the edges never change after.
    p.burns ??= burnsOf(p, r, seed);
    for (const burn of p.burns)
      drawBurn(
        fx,
        burn,
        1 - smoothstep(burn.leaves - 700, burn.leaves, old),
        1 - smoothstep(0, GLOWS, old),
      );
  }
}

const viewTop = (scene: Phaser.Scene, y: number) => {
  const top = scene.cameras?.main?.worldView?.y;
  return Math.min(
    y - 160,
    Math.max(y - 640, Number.isFinite(top) ? (top as number) - 40 : -Infinity),
  );
};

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
  () => ({ landed: false, path: [] as BurntSpot[] }),
  (scene, z, kept) => {
    if (!kept.landed) return;
    const fx = fxFor(scene),
      seconds = fx.reduced ? 0.5 : CRUSTED,
      { x, y, radius: r, id } = z;
    shotOn(scene)(seconds * 1000, (k) => {
      burntPath(fx, kept.path, r, id);
      lavaFloor(
        fx,
        x,
        y,
        r,
        1 - smoothstep(0, COOLS, k * seconds),
        1 - smoothstep(0.6, 1, k),
        id,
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
    carvedSun(
      fx,
      z.x,
      z.y,
      r,
      z.color,
      CARVED + (1 - CARVED) * k,
      0.4 + 0.6 * Math.min(1, t / 0.06),
    );
    fx.glow(z.x, z.y, r * (0.5 + 0.5 * k), z.color, 0.2 + 0.3 * k, true);
    if (fx.lavish) sunbeam(fx, scene, z, k);
    return;
  }
  if (!kept.landed) {
    kept.landed = true;
    landing(fx, z);
  }
  walked(kept.path, z, fx.time);
  burntPath(fx, kept.path, r, z.id);
  burning(fx, scene, z, t - waits, life - t, now);
}
/** Where the pillar stands: whoever is behind it is seen in front of it. */
const standsAt = (fx: Fx, z: Zone, top: number, half: number) => {
  const foot = z.y - z.radius * BACK;
  return standHidingNoOne(fx.fighters(), foot, {
    left: z.x - half,
    right: z.x + half,
    top,
    bottom: foot,
  });
};
/** Sunlight narrows onto the carved sun before the fire comes down it. */
function sunbeam(fx: Fx, scene: Phaser.Scene, z: Zone, k: number) {
  const top = viewTop(scene, z.y),
    foot = z.y - z.radius * BACK,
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
    foot = z.y - r * BACK,
    grown = ease(Math.min(1, t / 0.16)),
    // It is drawn back up into the sky, from the foot.
    go = smoothstep(0, 1, 1 - left / LEAVE),
    // The floor burns to the last moment, so its flames stay.
    lip = smoothstep(0, 0.12, left);
  lavaFloor(fx, z.x, z.y, r, 1, 1, z.id);
  fx.essential(() => goldRim(fx, z.x, z.y, r, 1));
  fx.glow(z.x, z.y, r * 1.25, z.color, 0.4 * (1 - go), true);
  flameLip(fx, z, r, "far", grown * lip, time);
  const round = r * 0.62,
    size = (1.12 * r) / 90,
    // As wide as the drake's coils.
    g = fx.stand(standsAt(fx, z, top, round + 14 * size)),
    path = {
      x: z.x,
      foot: foot + 6,
      top: Math.max(top, skyOver(scene, z.y, 420, 200) - 60),
      round,
      turns: 2.4,
      start: Math.PI,
    },
    head = 0.04 + 1.5 * ease(Math.min(1, t / CLIMB)) ** 1.15,
    drake = fx.lavish && t < CLIMB,
    seen = 1 - smoothstep(CLIMB * 0.72, CLIMB, t);
  if (drake) fireDrake(g, path, head, "behind", size, seen);
  fireColumn(g, {
    x: z.x,
    foot: foot - (foot - top) * go,
    top,
    wide: r * WIDE * (0.4 + 0.6 * grown) * (1 - 0.7 * go),
    time,
    rich: fx.lavish,
  });
  if (drake) fireDrake(g, path, head, "before", size, seen);
  fx.glow(z.x, foot - 40, r * 0.8, z.color, 0.35 * (1 - go));
  flameLip(fx, z, r, "near", grown * lip, time);
  if (go > 0) return;
  fx.trail(`sun-ember${z.id}`, 0.08, () =>
    fx.burst({
      x: z.x + (Math.random() - 0.5) * r,
      y: z.y + (Math.random() - 0.5) * r * SQ,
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
  carvedSun(fx, at.x, at.y, a.radius, color, CARVED * k, 0.35 + 0.65 * k);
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
      up = mouth - (mouth - top) * ease(k) ** 1.6;
    flameTongue(fx.stand(y - 4), x, up + 46, 13 * (1 - 0.4 * k), 74, k * 9);
    fx.glow(x, up + 10, 34, color, 0.6 * (1 - k));
  });
};

export const SUNFIRE_PILLAR = { windup, cast, zone };
