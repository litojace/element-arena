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
import { whiteout, whiteoutWindup } from "./ultimate-fx/whiteout";
/**
 * Glacelle's kit, and what a hit of water throws off: droplets that splash
 * and fall. Sizes come from the shared abilities.
 */
const FOAM = 0xf2fdff;

function splash(
  fx: Fx,
  x: number,
  y: number,
  color: number,
  n: number,
  power = 1,
) {
  fx.burst({
    x,
    y,
    z: 8,
    count: n,
    kind: "drop",
    color: [color, FOAM, color],
    speed: [40 * power, 180 * power],
    up: [140 * power, 360 * power],
    life: [0.45, 0.8],
    size: [1.6, 3],
    grav: 1100,
    bounce: 0.15,
    drag: 1,
  });
  fx.burst({
    x,
    y,
    z: 10,
    count: Math.ceil(n / 3),
    kind: "smoke",
    color: FOAM,
    speed: [20, 60 * power],
    up: [10, 40],
    life: [0.4, 0.7],
    size: [6, 10],
    drag: 2,
  });
}
// ───────────── Water hits ─────────────
function waterHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene);
  splash(fx, x, y, color, 10, 0.9);
  shot(fx.reduced ? 140 : 340, (k) => {
    fx.glow(x, y - 18, 34 * (1 - k * 0.4), color, 0.45 * (1 - k));
    fx.shockwave(x, y, 40 * ease(k), k, FOAM, 5);
  });
}

// ───────────── Glacelle: a sea angel of the ice shelf ─────────────
const ICE = 0xdff8ff;
const FROST = 0xb8ecff;
const RIME = 0x3a7fb8;
const SQ = 0.82;
/** An ice crystal pointing along `rot`: dark rim, pale body, white facet. */
function crystal(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  rot: number,
  color: number,
  alpha = 1,
) {
  const c = Math.cos(rot),
    s = Math.sin(rot),
    p = (f: number, side: number) => ({
      x: x + c * r * f - s * r * side,
      y: y + s * r * f + c * r * side,
    });
  const pts = [
    p(1.7, 0),
    p(0.5, 0.48),
    p(-0.6, 0.42),
    p(-1, 0),
    p(-0.6, -0.42),
    p(0.5, -0.48),
  ];
  fx.solid.fillStyle(RIME, 0.6 * alpha).fillPoints(
    pts.map((q) => ({ x: x + (q.x - x) * 1.18, y: y + (q.y - y) * 1.18 })),
    true,
  );
  fx.solid.fillStyle(color, 0.95 * alpha).fillPoints(pts, true);
  fx.solid
    .fillStyle(ICE, 0.9 * alpha)
    .fillTriangle(pts[0].x, pts[0].y, pts[1].x, pts[1].y, pts[3].x, pts[3].y);
  fx.solid
    .lineStyle(1.2, 0xffffff, 0.95 * alpha)
    .lineBetween(pts[0].x, pts[0].y, pts[3].x, pts[3].y);
}
/** A six-armed snowflake (squashed onto the floor when `sq` < 1). */
function snowflake(g: G, x: number, y: number, r: number, rot: number, sq = 1) {
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * TAU) / 6,
      ex = x + Math.cos(a) * r,
      ey = y + Math.sin(a) * r * sq;
    g.lineBetween(x, y, ex, ey);
    for (const f of [0.45, 0.72]) {
      const bx = x + Math.cos(a) * r * f,
        by = y + Math.sin(a) * r * f * sq,
        l = r * (0.92 - f) * 0.9;
      for (const side of [-1, 1])
        g.lineBetween(
          bx,
          by,
          bx + Math.cos(a + side * 0.7) * l,
          by + Math.sin(a + side * 0.7) * l * sq,
        );
    }
  }
}
function iceShards(
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color: number,
  power = 1,
) {
  fx.burst({
    x,
    y,
    z: 14,
    count: n,
    kind: "debris",
    color: [ICE, color, 0xffffff],
    speed: [60 * power, 220 * power],
    up: [100 * power, 300 * power],
    life: [0.45, 0.8],
    size: [2, 4],
    grav: 1100,
    bounce: 0.3,
  });
  fx.burst({
    x,
    y,
    z: 12,
    count: Math.ceil(n / 2),
    kind: "smoke",
    color: ICE,
    speed: [15, 60 * power],
    up: [10, 40],
    life: [0.4, 0.8],
    size: [6, 11],
    drag: 2,
  });
}
/** Where a frost move will land, as the server places it. */
function frostTarget(
  a: Ability,
  x: number,
  y: number,
  angle: number,
  ax: number,
  ay: number,
) {
  const d = Math.min(a.range, Math.hypot(ax - x, ay - y));
  return { x: x + Math.cos(angle) * d, y: y + Math.sin(angle) * d };
}

// ───────────── Rime Shard ─────────────
function rimeShard(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius,
    c = pr.color,
    dir = Math.atan2(pr.vy, pr.vx),
    hover = 12,
    x = pr.x,
    y = pr.y - hover;
  fx.solid
    .fillStyle(0x000000, 0.16)
    .fillEllipse(pr.x, pr.y + 4, r * 2, r * 0.6);
  fx.g
    .lineStyle(r * 0.9, FROST, 0.22)
    .lineBetween(x - Math.cos(dir) * 60, y - Math.sin(dir) * 60, x, y);
  fx.glow(x, y, r * 2.6, c, 0.4);
  crystal(fx, x, y, r * 0.85, dir, c);
  // A glint that twinkles up and down (it never flicks on and off).
  const tw = Math.max(0, Math.sin(now / 65 + pr.id * 1.7)) ** 2;
  if (tw > 0.02)
    fx.g
      .lineStyle(1.5, 0xffffff, 0.9 * tw)
      .lineBetween(x - r, y, x + r, y)
      .lineBetween(x, y - r * 0.8, x, y + r * 0.8);
  fx.trail(`rs${pr.id}`, 0.035, () =>
    fx.burst({
      x,
      y: pr.y,
      z: hover,
      count: 1,
      kind: "mote",
      color: [ICE, c, 0xffffff],
      speed: [5, 30],
      up: [-10, 20],
      life: [0.3, 0.6],
      size: [1, 1.8],
      drag: 2,
    }),
  );
}
function frostImpact(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.radius * 2.4;
  iceShards(fx, x, y, 7, color, 0.7);
  shot(fx.reduced ? 160 : 280, (k) => {
    fx.glow(x, y - 12, r * (1 - k * 0.3), color, 0.6 * (1 - k));
    fx.glow(x, y - 12, r * 0.4, 0xffffff, Math.max(0, 1 - k * 3));
    fx.shockwave(x, y, r * ease(k), k, ICE, 4);
  });
}

// ───────────── Frost Bloom: frost spreads, then everything freezes ─────────────
function frostBloomWindup(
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
    t = frostTarget(a, x, y, angle, aimX, aimY),
    r = a.radius;
  fx.floorSolid
    .fillStyle(color, 0.06 + k * 0.08)
    .fillEllipse(t.x, t.y, r * 2, r * 2 * SQ);
  fx.floor.lineStyle(2, color, 0.7).strokeEllipse(t.x, t.y, r * 2, r * 2 * SQ);
  fx.floor.lineStyle(1.5, ICE, 0.3 + k * 0.5);
  snowflake(fx.floor, t.x, t.y, r * 0.3 * k, now / 2000, SQ);
  fx.glow(x, y - 20, 16 + k * 22, color, 0.4 + k * 0.4);
}
function frostBloom(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    a = z.ability,
    r = z.radius,
    c = z.color,
    x = z.x,
    y = z.y,
    strikeAt = Math.min(
      0.95,
      (a.tickDelay ?? 0.5) / Math.max(0.01, a.duration),
    ),
    rot = hash(z.id) * TAU;
  if (progress < strikeAt) {
    // Frost creeps out over the real area as a giant snowflake.
    const k = progress / strikeAt,
      grow = ease(k);
    fx.floorSolid
      .fillStyle(c, 0.1 + k * 0.12)
      .fillEllipse(x, y, r * 2, r * 2 * SQ);
    fx.floorSolid
      .fillStyle(ICE, 0.12 + k * 0.18)
      .fillEllipse(x, y, r * 2 * grow, r * 2 * SQ * grow);
    fx.floor.lineStyle(2.5, c, 0.8).strokeEllipse(x, y, r * 2, r * 2 * SQ);
    fx.floor.lineStyle(2, ICE, 0.75);
    snowflake(fx.floor, x, y, r * 0.95 * grow, rot, SQ);
    fx.glow(x, y, r * (0.4 + grow * 0.7), c, 0.25 + k * 0.35, true);
    // Little crystals sprouting along the arms.
    for (let i = 0; i < 6; i++) {
      const aa = rot + (i * TAU) / 6,
        d = r * 0.95 * grow;
      crystal(
        fx,
        x + Math.cos(aa) * d,
        y + Math.sin(aa) * d * SQ - 4,
        3 + k * 3,
        -Math.PI / 2,
        c,
        0.9,
      );
    }
    fx.trail(`fb${z.id}`, 0.05, () => {
      const aa = Math.random() * TAU,
        d = Math.sqrt(Math.random()) * r * grow;
      fx.burst({
        x: x + Math.cos(aa) * d,
        y: y + Math.sin(aa) * d * SQ,
        count: 1,
        kind: "mote",
        color: [ICE, 0xffffff],
        speed: [0, 10],
        up: [30, 70],
        life: [0.4, 0.7],
        size: [1, 1.6],
        drag: 2,
      });
    });
    return;
  }
  // Freeze: ice spikes punch up across the whole area.
  fx.trail(`fbs${z.id}`, 999, () => {
    iceShards(fx, x, y, 22, c, 1.4);
    fx.decal({ kind: "wet", x, y, r: r * 0.8, color: ICE, life: 1.6 });
    fx.shake(140, 0.004);
    const spikes = Array.from({ length: 14 }, (_, i) => {
      const aa = (i * TAU) / 14 + hash(z.id + i) * 0.4,
        d = r * (0.25 + hash(z.id * 3 + i) * 0.7);
      return {
        x: x + Math.cos(aa) * d,
        y: y + Math.sin(aa) * d * SQ,
        h: 18 + hash(i + 9) * 22,
      };
    });
    shotOn(g.scene)(fx.reduced ? 220 : 620, (k) => {
      const up = Math.sin(Math.min(1, k * 1.4) * Math.PI),
        fade = 1 - k;
      if (k < 0.15) fx.glow(x, y - 20, r, 0xffffff, 0.8 * (1 - k / 0.15));
      fx.glow(x, y, r * 1.1, c, 0.5 * fade, true);
      fx.shockwave(x, y, r * ease(Math.min(1, k * 2.5)), k, ICE, 10);
      fx.floorSolid
        .fillStyle(ICE, 0.25 * fade)
        .fillEllipse(x, y, r * 2, r * 2 * SQ);
      for (const s of spikes) {
        const h = s.h * up;
        if (h <= 0.5) continue;
        fx.solid
          .fillStyle(RIME, 0.55)
          .fillTriangle(s.x - 7, s.y + 1, s.x + 7, s.y + 1, s.x, s.y - h - 2);
        fx.solid
          .fillStyle(c, 0.95)
          .fillTriangle(s.x - 6, s.y, s.x + 6, s.y, s.x, s.y - h);
        fx.solid
          .fillStyle(ICE, 0.95)
          .fillTriangle(s.x - 1.5, s.y, s.x + 3, s.y, s.x, s.y - h * 0.9);
      }
    });
  });
  const k = (progress - strikeAt) / (1 - strikeAt);
  fx.floorSolid
    .fillStyle(ICE, 0.3 * (1 - k))
    .fillEllipse(x, y, r * 2, r * 2 * SQ);
  fx.floor.lineStyle(2, ICE, 0.6 * (1 - k));
  snowflake(fx.floor, x, y, r * 0.95, rot, SQ);
  void now;
}

// ───────────── Frost Breath: a freezing cone of mist ─────────────
function frostBreath(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    spread = Math.acos(a.arc ?? 0.7),
    range = a.range,
    mx = x + Math.cos(angle) * 20,
    my = y + Math.sin(angle) * 20;
  // The real cone, faint, with frosted edges.
  fx.floor
    .fillStyle(color, 0.1)
    .slice(x, y, range, angle - spread, angle + spread);
  fx.floor.fillPath();
  fx.floor.lineStyle(1.5, ICE, 0.35);
  for (const side of [-1, 1])
    fx.floor.lineBetween(
      x,
      y,
      x + Math.cos(angle + side * spread) * range,
      y + Math.sin(angle + side * spread) * range,
    );
  fx.floor
    .lineStyle(2, ICE, 0.45)
    .beginPath()
    .arc(x, y, range, angle - spread, angle + spread)
    .strokePath();
  fx.glow(
    x + Math.cos(angle) * range * 0.55,
    y + Math.sin(angle) * range * 0.55,
    range * 0.6,
    color,
    0.3,
    true,
  );
  // Rolling mist, deterministic so it flows without flicker.
  for (let i = 0; i < 12; i++) {
    const life = (now / 520 + hash(i)) % 1,
      off = (hash(i * 7) - 0.5) * 2 * spread * (0.3 + life * 0.7),
      d = 16 + life * (range - 16),
      px = x + Math.cos(angle + off) * d,
      py = y - 12 + Math.sin(angle + off) * d;
    fx.soft(
      px,
      py,
      8 + life * 24,
      ICE,
      0.42 * (1 - life) * Math.min(1, life * 6),
    );
  }
  // Snowflakes tumbling out on the breath.
  fx.g.lineStyle(1.3, 0xffffff, 0.85);
  for (let i = 0; i < 7; i++) {
    const life = (now / 380 + hash(i + 40)) % 1,
      off = (hash(i * 3 + 40) - 0.5) * 2 * spread * 0.85,
      d = life * range;
    snowflake(
      fx.g,
      x + Math.cos(angle + off) * d,
      y - 12 + Math.sin(angle + off) * d,
      3 + life * 3,
      now / 200 + i,
    );
  }
  fx.glow(mx, my - 14, 22, ICE, 0.7 + Math.sin(now / 40) * 0.15);
  fx.trail(`fbr${Math.round(x)}`, 0.03, () => {
    const life = 0.4;
    fx.burst({
      x: mx,
      y: my,
      z: 12,
      count: 2,
      kind: "mote",
      color: [ICE, color, 0xffffff],
      angle,
      spread: spread * 0.85,
      speed: [(range / life) * 0.7, (range / life) * 1.0],
      up: [0, 30],
      life: [life * 0.8, life * 1.1],
      size: [1, 2],
      drag: 0.9,
    });
  });
}

/** Glacelle's shots leave her fins in a puff of frost and ice motes. */
function frostCast(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    mx = x + Math.cos(angle) * 22,
    my = y + Math.sin(angle) * 22,
    big = a.id === "black-ice";
  fx.burst({
    x: mx,
    y: my,
    z: 14,
    count: big ? 7 : 4,
    kind: "mote",
    color: [ICE, color, 0xffffff],
    angle,
    spread: 0.7,
    speed: [60, 180],
    up: [10, 60],
    life: [0.25, 0.45],
    size: [1, 1.8],
    drag: 3,
  });
  fx.burst({
    x: mx,
    y: my,
    z: 14,
    count: big ? 3 : 1,
    kind: "smoke",
    color: ICE,
    angle,
    spread: 0.5,
    speed: [20, 60],
    up: [0, 20],
    life: [0.3, 0.5],
    size: [5, 9],
    drag: 2,
  });
  shot(160, (k) =>
    fx.glow(mx, my - 14, (big ? 30 : 22) * (1 - k * 0.4), color, 0.6 * (1 - k)),
  );
}

export const waterKit: FxKit = {
  projectile: {
    "rime-shard": rimeShard,
  },
  zone: { "frost-bloom": frostBloom, whiteout },
  windup: {
    "frost-bloom": frostBloomWindup,
    whiteout: whiteoutWindup,
  },
  channel: { "frost-breath": frostBreath },
  cast: {
    "rime-shard": frostCast,
    "black-ice": frostCast,
  },
  impact: {
    "rime-shard": frostImpact,
  },
  hit: { water: waterHit },
};
