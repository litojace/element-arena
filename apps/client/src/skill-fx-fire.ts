import type Phaser from "phaser";
import type { Ability, Projectile, Zone } from "@arena/shared";
import { fxFor, type Fx } from "./fx-engine";
import {
  TAU,
  ease,
  hash,
  shotOn,
  type FxKit,
  type G,
  type Shot,
} from "./fx-kits";
import { CHESTNUT_STORM } from "./ultimate-fx/chestnut-storm";
import { SUNFIRE_PILLAR } from "./ultimate-fx/sunfire-pillar";
/**
 * Cindrake's kit: real flame (white-hot cores cooling to orange), embers that
 * float up on the heat, smoke, molten debris and scorched floor. Sizes come
 * from the shared abilities (range, arc, radius, explosion).
 */
const GOLD = 0xffc65a;
const HOT = 0xfff4c8;
const SMOKE = 0x4a4240;
const CRUST = 0x4a2318;

function embers(
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color: number,
  spread = 40,
) {
  fx.burst({
    x,
    y,
    z: 6,
    count: n,
    kind: "ember",
    color: [color, GOLD],
    speed: [10, spread],
    up: [60, 160],
    life: [0.6, 1.3],
    size: [0.9, 1.6],
    grav: -40,
    drag: 1.4,
  });
}
function smoke(
  fx: Fx,
  x: number,
  y: number,
  n: number,
  size: [number, number] = [8, 14],
) {
  fx.burst({
    x,
    y,
    z: 14,
    count: n,
    kind: "smoke",
    color: SMOKE,
    speed: [5, 30],
    up: [20, 50],
    life: [0.9, 1.6],
    size,
    grav: -10,
    drag: 1.2,
  });
}

// ───────────── Casts and hits ─────────────
function magmaCast(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    mx = x + Math.cos(angle) * 24,
    my = y + Math.sin(angle) * 24;
  fx.burst({
    x: mx,
    y: my,
    z: 14,
    count: 8,
    kind: "flame",
    dotCore: true,
    color,
    angle,
    spread: 0.5,
    speed: [60, 160],
    up: [20, 80],
    life: [0.2, 0.35],
    size: [5, 8],
    drag: 3,
  });
  smoke(fx, mx, my, 2);
  shot(180, (k) =>
    fx.glow(mx, my - 14, 40 * (1 - k * 0.4), color, 0.8 * (1 - k)),
  );
}
function fireHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene);
  fx.burst({
    x,
    y,
    z: 20,
    count: 10,
    kind: "flame",
    dotCore: true,
    color,
    speed: [40, 140],
    up: [40, 160],
    life: [0.25, 0.45],
    size: [5, 9],
    drag: 3,
  });
  embers(fx, x, y, 6, color, 70);
  smoke(fx, x, y, 2, [8, 12]);
  shot(fx.reduced ? 140 : 300, (k) => {
    fx.glow(x, y - 18, 46 * (1 - k * 0.4), color, 0.75 * (1 - k));
    fx.glow(x, y - 18, 16, HOT, Math.max(0, 1 - k * 2.5));
  });
}

// ───────────── Pyranda: a red panda lobbing burning chestnuts ─────────────
const NUT = 0x7a3b1c;
const NUT_DARK = 0x3a1a0c;
const NUT_BASE = 0xd9b48a;
const RUST = 0xc4522a;
const SQ = 0.82;
/** A chestnut: glossy brown shell, pale base, pointed tip, glowing seams. */
function chestnut(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  rot: number,
  heat = 1,
) {
  const tipX = x + Math.cos(rot - Math.PI / 2) * r * 1.35,
    tipY = y + Math.sin(rot - Math.PI / 2) * r * 1.35;
  fx.glow(x, y, r * 3, 0xff8a3d, 0.45 * heat);
  fx.solid.fillStyle(NUT_DARK, 0.9).fillCircle(x, y, r * 1.12);
  fx.solid
    .fillStyle(NUT_DARK, 0.9)
    .fillTriangle(
      x + Math.cos(rot) * r * 0.7,
      y + Math.sin(rot) * r * 0.7,
      x - Math.cos(rot) * r * 0.7,
      y - Math.sin(rot) * r * 0.7,
      tipX,
      tipY,
    );
  fx.solid.fillStyle(NUT, 1).fillCircle(x, y, r);
  fx.solid
    .fillStyle(NUT, 1)
    .fillTriangle(
      x + Math.cos(rot) * r * 0.55,
      y + Math.sin(rot) * r * 0.55,
      x - Math.cos(rot) * r * 0.55,
      y - Math.sin(rot) * r * 0.55,
      tipX,
      tipY,
    );
  // The pale base of the nut, opposite the tip.
  const bx = x - Math.cos(rot - Math.PI / 2) * r * 0.55,
    by = y - Math.sin(rot - Math.PI / 2) * r * 0.55;
  fx.solid.fillStyle(NUT_BASE, 0.95).fillCircle(bx, by, r * 0.5);
  fx.solid
    .fillStyle(0xffffff, 0.55)
    .fillCircle(x - r * 0.35, y - r * 0.35, r * 0.25);
  // Cracks glowing with the fire inside.
  fx.g
    .lineStyle(Math.max(1, r * 0.18), GOLD, 0.9 * heat)
    .lineBetween(
      x + Math.cos(rot + 0.6) * r * 0.1,
      y + Math.sin(rot + 0.6) * r * 0.1,
      x + Math.cos(rot + 1.1) * r * 0.75,
      y + Math.sin(rot + 1.1) * r * 0.75,
    );
}

// ───────────── Ember Lob ─────────────
function emberLob(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    a = pr.ability,
    r = a.radius,
    c = pr.color,
    left = Number.isFinite(pr.remaining) ? pr.remaining : a.range,
    f = Math.max(0, Math.min(1, 1 - left / Math.max(1, a.range))),
    hover = 12 + Math.sin(f * Math.PI) * 18,
    x = pr.x,
    y = pr.y - hover,
    dir = Math.atan2(pr.vy, pr.vx),
    flick = 1 + Math.sin(now / 35 + pr.id) * 0.12;
  // Shadow on the floor marks where it really is.
  fx.solid
    .fillStyle(0x000000, 0.22)
    .fillEllipse(pr.x, pr.y + 4, r * 1.8, r * 0.7);
  fx.glow(pr.x, pr.y + 4, r * 2.2, c, 0.3, true);
  // A flame tail streaming back along the flight.
  for (let i = 3; i >= 0; i--) {
    const t = i / 3,
      px = x - Math.cos(dir) * r * 1.4 * t,
      py = y - Math.sin(dir) * r * 1.4 * t - t * 3;
    fx.soft(px, py, r * (1.6 - t * 0.7) * flick, c, 0.75 - t * 0.35);
  }
  fx.glow(x, y, r * 3, c, 0.5);
  fx.solid.fillStyle(CRUST, 0.9).fillCircle(x, y, r * 0.78);
  fx.g.fillStyle(GOLD, 0.95).fillCircle(x, y, r * 0.6);
  fx.g.fillStyle(HOT, 1).fillCircle(x - r * 0.1, y - r * 0.1, r * 0.32);
  fx.trail(`el${pr.id}`, 0.035, () => {
    fx.burst({
      x: pr.x,
      y: pr.y,
      z: hover,
      count: 1,
      kind: "flame",
      dotCore: true,
      color: c,
      angle: dir + Math.PI,
      spread: 0.4,
      speed: [20, 60],
      up: [10, 40],
      life: [0.2, 0.35],
      size: [4, 7],
      drag: 2,
    });
    if (Math.random() < 0.5) embers(fx, pr.x, pr.y, 1, c, 30);
  });
}
function emberLobImpact(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.radius;
  fx.burst({
    x,
    y,
    z: 8,
    count: 8,
    kind: "flame",
    dotCore: true,
    color,
    speed: [40, 120],
    up: [30, 120],
    life: [0.2, 0.4],
    size: [5, 8],
    drag: 3,
  });
  embers(fx, x, y, 6, color, 80);
  smoke(fx, x, y, 2, [6, 10]);
  fx.decal({ kind: "scorch", x, y, r: r * 1.4, color, life: 2.5 });
  shot(fx.reduced ? 140 : 280, (k) => {
    fx.glow(x, y - 10, r * 3.5 * (1 - k * 0.4), color, 0.75 * (1 - k));
    fx.glow(x, y - 10, r * 1.2, HOT, Math.max(0, 1 - k * 2.5));
    fx.shockwave(x, y, r * 2.4 * ease(k), k, GOLD, 4);
  });
}

// ───────────── Lobs: a chestnut flicked up out of the tail ─────────────
function chestnutLob(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    coals = a.id === "hot-coals",
    tx = x - Math.cos(angle) * 18,
    ty = y - 22;
  fx.burst({
    x: tx,
    y,
    z: 22,
    count: 7,
    kind: "flame",
    dotCore: true,
    shareGlow: 1,
    color,
    angle: -Math.PI / 2,
    spread: 0.6,
    speed: [20, 80],
    up: [80, 200],
    life: [0.2, 0.4],
    size: [5, 9],
    drag: 3,
  });
  smoke(fx, tx, y, 1);
  if (coals) {
    fx.burst({
      x: tx,
      y,
      z: 20,
      count: 8,
      kind: "debris",
      color: [CRUST, 0x6b3220],
      angle,
      spread: 0.5,
      speed: [160, 300],
      up: [180, 320],
      life: [0.5, 0.8],
      size: [2, 4],
      grav: 1100,
      bounce: 0.2,
    });
    return;
  }
  shot(fx.reduced ? 160 : 380, (k) => {
    fx.glow(tx, ty, 30 * (1 - k * 0.5), color, 0.8 * (1 - k));
    const px = tx + Math.cos(angle) * k * 70,
      py = ty - ease(k) * 260 + Math.sin(angle) * k * 30;
    if (k < 0.9) chestnut(fx, px, py, 8, k * 12, 1 - k * 0.5);
  });
}

/** The landing: shell shards, a ring of fire out to the real radius. */
function chestnutBurst(
  scene: Phaser.Scene,
  x: number,
  y: number,
  r: number,
  color: number,
) {
  const fx = fxFor(scene);
  fx.burst({
    x,
    y,
    z: 8,
    count: 20,
    kind: "flame",
    dotCore: true,
    color,
    speed: [r * 0.8, r * 2.6],
    up: [40, 200],
    life: [0.25, 0.5],
    size: [7, 13],
    drag: 4,
  });
  fx.burst({
    x,
    y,
    z: 12,
    count: 8,
    kind: "debris",
    color: [NUT, NUT_DARK, NUT_BASE],
    speed: [100, 260],
    up: [180, 400],
    life: [0.7, 1.1],
    size: [2.5, 5],
    grav: 1100,
    bounce: 0.3,
  });
  embers(fx, x, y, 10, color, 110);
  smoke(fx, x, y, 5, [12, 20]);
  fx.decal({ kind: "scorch", x, y, r: r * 0.65, color, life: 4 });
  shotOn(scene)(fx.reduced ? 200 : 480, (k) => {
    fx.glow(x, y - 14, r * 0.7, HOT, 0.7 * Math.max(0, 1 - k / 0.15));
    fx.glow(x, y - 14, r, color, 0.55 * (1 - k));
    fx.glow(x, y, r * 1.2, color, 0.45 * (1 - k), true);
    fx.shockwave(x, y, r * ease(Math.min(1, k * 2)), k, GOLD, 10);
  });
}

/** Where a lobbed chestnut is coming down: the real area and a growing shadow. */
function landingMark(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  k: number,
  now: number,
) {
  fx.floorSolid
    .fillStyle(color, 0.08 + k * 0.14)
    .fillEllipse(x, y, r * 2, r * 2 * SQ);
  fx.floor.lineStyle(2.5, color, 0.75).strokeEllipse(x, y, r * 2, r * 2 * SQ);
  fx.floor
    .lineStyle(3, GOLD, 0.45 + k * 0.5)
    .strokeEllipse(x, y, r * 2 * (1 - k * 0.85), r * 2 * SQ * (1 - k * 0.85));
  for (let i = 0; i < 4; i++) {
    const a = (i * TAU) / 4 + now / 1400;
    fx.floor
      .lineStyle(2, GOLD, 0.7)
      .lineBetween(
        x + Math.cos(a) * r * 0.82,
        y + Math.sin(a) * r * 0.82 * SQ,
        x + Math.cos(a) * r * 1.02,
        y + Math.sin(a) * r * 1.02 * SQ,
      );
  }
  fx.glow(x, y, r * (0.4 + k * 0.6), color, 0.2 + k * 0.35, true);
}
/** A chestnut on its way down to (x, y), `k` 0 → 1 until it lands. */
function falling(
  fx: Fx,
  x: number,
  y: number,
  k: number,
  size: number,
  seed: number,
  color: number,
) {
  const h = (1 - k) * (1 - k) * 520 + 14,
    dx = (1 - k) * (40 + hash(seed) * 50),
    px = x + dx,
    py = y - h,
    s = 8 + k * 20;
  fx.solid.fillStyle(0x000000, 0.12 + k * 0.28).fillEllipse(x, y, s, s * 0.4);
  // Fire trailing up behind it.
  for (let i = 1; i <= 3; i++)
    fx.soft(
      px + i * 6,
      py - i * 16,
      size * (1.5 - i * 0.3),
      color,
      0.5 - i * 0.12,
    );
  chestnut(fx, px, py, size, seed + k * 8, 1);
}

// ───────────── Chestnut Mortar: telegraph, then it lands ─────────────
function chestnutMortar(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    a = z.ability,
    r = z.radius,
    c = z.color,
    land = Math.min(0.95, (a.tickDelay ?? 0.45) / Math.max(0.01, a.duration));
  if (progress < land) {
    const k = progress / land;
    landingMark(fx, z.x, z.y, r, c, k, now);
    falling(fx, z.x, z.y, k, 11, z.id, c);
    return;
  }
  fx.trail(`cm${z.id}`, 999, () => {
    chestnutBurst(g.scene, z.x, z.y, r, c);
    fx.shake(140, 0.004);
  });
  const k = (progress - land) / (1 - land);
  fx.glow(z.x, z.y, r, c, 0.4 * (1 - k), true);
}

// ───────────── Hot Coals: a bed of glowing coals on the floor ─────────────
function hotCoals(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    a = z.ability,
    r = z.radius,
    c = z.color,
    x = z.x,
    y = z.y,
    fade = progress > 0.9 ? (1 - progress) / 0.1 : Math.min(1, progress / 0.04),
    t = progress * a.duration,
    every = Math.max(0.1, a.tickInterval ?? 0.5),
    flare = 1 - Math.min(1, (t % every) / (every * 0.5));
  fx.trail(`hc${z.id}`, 999, () =>
    fx.burst({
      x,
      y,
      z: 30,
      count: 14,
      kind: "debris",
      color: [CRUST, 0x6b3220, 0x2b1a14],
      speed: [r * 0.4, r * 1.6],
      up: [120, 260],
      life: [0.4, 0.7],
      size: [2.5, 4.5],
      grav: 1200,
      bounce: 0.2,
    }),
  );
  // Ash bed and heat glow, out to the real radius.
  fx.floorSolid
    .fillStyle(0x2a1610, 0.38 * fade)
    .fillEllipse(x, y, r * 2, r * 2 * SQ);
  fx.glow(x, y, r * 1.05, c, (0.3 + flare * 0.15) * fade, true);
  fx.floor
    .lineStyle(2, c, (0.45 + flare * 0.3) * fade)
    .strokeEllipse(x, y, r * 2, r * 2 * SQ);
  // The coals: crusted lumps whose cores breathe.
  const n = Math.round(14 + r / 6);
  for (let i = 0; i < n; i++) {
    const ang = hash(z.id * 31 + i) * TAU,
      d = Math.sqrt(hash(z.id * 17 + i * 3)) * r * 0.9,
      px = x + Math.cos(ang) * d,
      py = y + Math.sin(ang) * d * SQ,
      s = 4 + hash(i * 7 + z.id) * 5,
      breathe = 0.55 + 0.45 * Math.sin(now / 320 + i * 1.7);
    const pts = Array.from({ length: 5 }, (_, j) => {
      const aa = j * 1.26 + i,
        rr = s * (0.8 + hash(i * 5 + j) * 0.4);
      return { x: px + Math.cos(aa) * rr, y: py + Math.sin(aa) * rr * 0.7 };
    });
    fx.floorSolid.fillStyle(CRUST, 0.95 * fade).fillPoints(pts, true);
    fx.floor
      .fillStyle(i % 3 ? c : GOLD, (0.5 + breathe * 0.4) * fade)
      .fillCircle(px, py, s * 0.55);
    fx.floor.fillStyle(HOT, breathe * 0.7 * fade).fillCircle(px, py, s * 0.25);
  }
  // Low flames lick up on each burn tick (it is a ground effect: they stay low).
  if (flare > 0.1)
    for (let i = 0; i < 6; i++) {
      const ang = hash(Math.floor(t / every) * 13 + i) * TAU,
        d = Math.sqrt(hash(Math.floor(t / every) * 7 + i)) * r * 0.85,
        px = x + Math.cos(ang) * d,
        py = y + Math.sin(ang) * d * SQ,
        h = 14 * flare;
      fx.solid
        .fillStyle(c, 0.8 * flare * fade)
        .fillTriangle(px - 5, py, px + 5, py, px, py - h);
      fx.g
        .fillStyle(GOLD, 0.7 * flare * fade)
        .fillTriangle(px - 2.5, py, px + 2.5, py, px, py - h * 0.6);
    }
  fx.trail(`hce${z.id}`, 0.07, () => {
    const ang = Math.random() * TAU,
      d = Math.sqrt(Math.random()) * r * 0.9;
    embers(fx, x + Math.cos(ang) * d, y + Math.sin(ang) * d * SQ, 1, c, 20);
    if (Math.random() < 0.15)
      smoke(fx, x + Math.cos(ang) * d, y + Math.sin(ang) * d * SQ, 1, [6, 10]);
  });
}

// ───────────── Ember Curtain: a wall of embers across the aim ─────────────
/**
 * The curtain on the ground over its real length (`radius` either side of its
 * middle, along `angle`): a row of flame tongues that flicker, and embers
 * rising off it. Shots that touch it burn up (the server ends them).
 */
function emberCurtain(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    ang = z.angle ?? 0,
    ux = Math.cos(ang),
    uy = Math.sin(ang),
    half = z.radius,
    grow = ease(Math.min(1, progress * 8)),
    fade = progress > 0.85 ? 1 - (progress - 0.85) / 0.15 : 1,
    len = half * grow;
  // The scorched line on the floor.
  fx.floorSolid
    .lineStyle(16, 0x2a0c04, 0.35 * fade)
    .lineBetween(
      z.x - ux * len,
      z.y - uy * len * SQ,
      z.x + ux * len,
      z.y + uy * len * SQ,
    );
  fx.floor
    .lineStyle(5, RUST, 0.7 * fade)
    .lineBetween(
      z.x - ux * len,
      z.y - uy * len * SQ,
      z.x + ux * len,
      z.y + uy * len * SQ,
    );
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1,
      px = z.x + ux * len * t,
      py = z.y + uy * len * t * SQ,
      flick = 0.75 + 0.25 * Math.sin(now / 70 + i * 1.7),
      h = (26 + 10 * Math.sin(now / 130 + i)) * flick * fade;
    fx.solid
      .fillStyle(RUST, 0.85 * fade)
      .fillTriangle(
        px - 7,
        py,
        px + 7,
        py,
        px + Math.sin(now / 90 + i) * 3,
        py - h,
      );
    fx.g
      .fillStyle(GOLD, 0.8 * fade)
      .fillTriangle(px - 3.5, py, px + 3.5, py, px, py - h * 0.65);
    fx.glow(px, py - h * 0.4, 16, RUST, 0.35 * fade);
  }
  // Embers lift off it, sparks pop and smoke rolls up and drifts.
  fx.trail(`curtain-${z.id}`, 0.04, () => {
    const t = Math.random() * 2 - 1;
    embers(fx, z.x + ux * len * t, z.y + uy * len * t * SQ, 2, RUST, 45);
  });
  fx.trail(`curtain-pop-${z.id}`, 0.11, () => {
    const t = Math.random() * 2 - 1;
    fx.burst({
      x: z.x + ux * len * t,
      y: z.y + uy * len * t * SQ,
      z: 10,
      count: 3,
      kind: "spark",
      color: [GOLD, 0xffffff, RUST],
      speed: [40, 160],
      up: [150, 320],
      life: [0.3, 0.6],
      size: [0.9, 1.6],
      grav: 950,
      bounce: 0.25,
    });
  });
  fx.trail(`curtain-smoke-${z.id}`, 0.16, () => {
    const t = Math.random() * 2 - 1;
    smoke(fx, z.x + ux * len * t, z.y + uy * len * t * SQ - 30, 1, [12, 20]);
  });
  // Heat haze over the flames.
  for (let i = 0; i < 4; i++) {
    const t = (i / 3) * 2 - 1;
    fx.glow(
      z.x + ux * len * t,
      z.y + uy * len * t * SQ - 50,
      34,
      GOLD,
      0.12 * fade,
      false,
      1.8,
    );
  }
}
/** Ember Curtain cast: a sweep of embers across where the curtain rises. */
function curtainCast(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    d = a.screen?.distance ?? 90,
    cx = x + Math.cos(angle) * d,
    cy = y + Math.sin(angle) * d;
  // A whoosh: flame licks out along the line, then embers settle.
  embers(fx, cx, cy, 16, color, 110);
  for (const side of [1, -1])
    fx.burst({
      x: cx,
      y: cy,
      z: 8,
      count: 18,
      kind: "flame",
      dotCore: true,
      color,
      angle: angle + (side * Math.PI) / 2,
      spread: 0.25,
      speed: [120, (a.screen?.length ?? 240) * 1.1],
      up: [20, 90],
      life: [0.25, 0.45],
      size: [7, 12],
      drag: 3,
    });
  shot(fx.reduced ? 160 : 300, (k) =>
    fx.glow(cx, cy - 10, 70 * (1 - k * 0.4), color, 0.55 * (1 - k)),
  );
}

export const fireKit: FxKit = {
  projectile: { "ember-lob": emberLob },
  zone: {
    "sunfire-pillar": SUNFIRE_PILLAR.zone,
    "chestnut-mortar": chestnutMortar,
    "hot-coals": hotCoals,
    "chestnut-storm": CHESTNUT_STORM.zone,
    "ember-curtain": emberCurtain,
  },
  windup: {
    "sunfire-pillar": SUNFIRE_PILLAR.windup,
  },
  cast: {
    "ember-lob": magmaCast,
    "chestnut-mortar": chestnutLob,
    "hot-coals": chestnutLob,
    "chestnut-storm": CHESTNUT_STORM.cast,
    "ember-curtain": curtainCast,
    "sunfire-pillar": SUNFIRE_PILLAR.cast,
  },
  impact: { "ember-lob": emberLobImpact },
  hit: { fire: fireHit },
};
