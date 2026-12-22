import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { fxFor, type Fx } from "./fx-engine";
import { lanceWindup, skylineLance } from "./ultimate-fx/skyline-lance";
import { TAU, ease, hash, type FxKit, type G, type Shot } from "./fx-kits";
import { CRYSTAL_CAGE } from "./ultimate-fx/crystal-cage";
/**
 * Auralynx's kit: crystal aura. Faceted prisms, rainbow refraction, glass
 * shards that tumble and bounce, hex mirrors. Sizes come from the abilities.
 */
const GLASS = 0xdff4ff;
const PINK = 0xff9be0;
const CYAN = 0x8ff6ff;
const GOLD = 0xffe58f;
const INK = 0x26285a;

function shards(
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color: number,
  o: { angle?: number; spread?: number; power?: number } = {},
) {
  const p = o.power ?? 1;
  fx.burst({
    x,
    y,
    z: 16,
    count: n,
    kind: "debris",
    color: [color, GLASS, 0xb9c8ff],
    angle: o.angle,
    spread: o.spread,
    speed: [80 * p, 260 * p],
    up: [120 * p, 320 * p],
    life: [0.5, 0.9],
    size: [2.5, 4.5],
    grav: 1100,
    bounce: 0.35,
  });
  fx.burst({
    x,
    y,
    z: 16,
    count: Math.ceil(n / 2),
    kind: "spark",
    color: [color, PINK, CYAN],
    angle: o.angle,
    spread: o.spread,
    speed: [120 * p, 380 * p],
    up: [40, 200],
    life: [0.2, 0.4],
    size: [1, 1.5],
    grav: 600,
  });
}
/** A faceted gem: dark rim, two-tone faces, white facet line. */
function gem(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  rot: number,
) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = rot + (i * TAU) / 6;
    return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 1.25 };
  });
  fx.solid.fillStyle(INK, 0.5).fillPoints(
    pts.map((p) => ({ x: x + (p.x - x) * 1.12, y: y + (p.y - y) * 1.12 })),
    true,
  );
  fx.solid.fillStyle(color, 1).fillPoints(pts, true);
  fx.solid
    .fillStyle(GLASS, 0.85)
    .fillTriangle(x, y, pts[0].x, pts[0].y, pts[1].x, pts[1].y);
  fx.solid
    .fillStyle(0xb9c8ff, 0.9)
    .fillTriangle(x, y, pts[3].x, pts[3].y, pts[4].x, pts[4].y);
  fx.solid
    .lineStyle(1.5, 0xffffff, 0.9)
    .lineBetween(pts[0].x, pts[0].y, pts[3].x, pts[3].y);
}
/** Refraction: the same outline split into pink, cyan and gold. */
function prismLine(
  fx: Fx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  width: number,
  alpha: number,
) {
  const nx = -(y1 - y0),
    ny = x1 - x0,
    l = Math.hypot(nx, ny) || 1;
  [PINK, CYAN, GOLD].forEach((c, i) => {
    const o = (i - 1) * 3;
    fx.g
      .lineStyle(width, c, alpha)
      .lineBetween(
        x0 + (nx / l) * o,
        y0 + (ny / l) * o,
        x1 + (nx / l) * o,
        y1 + (ny / l) * o,
      );
  });
}

// ───────────── Crystal Cage: a ring of crystal spires ─────────────
// ───────────── Hits ─────────────
function auraHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene);
  shards(fx, x, y, 8, color, { power: 0.8 });
  shot(fx.reduced ? 140 : 300, (k) => {
    fx.glow(x, y - 18, 36 * (1 - k * 0.4), color, 0.6 * (1 - k));
    const s = 18 * (1 - k * 0.5);
    fx.g.lineStyle(2, GLASS, 1 - k).strokePoints(
      Array.from({ length: 6 }, (_, j) => ({
        x: x + Math.cos(j * (TAU / 6)) * s,
        y: y - 18 + Math.sin(j * (TAU / 6)) * s,
      })),
      true,
    );
  });
}

// ───────────── Halcyra: a kingfisher marksman with a crystal beak ─────────────
const KING = 0xff9a4a;
const SQ = 0.82;
/** Beams fly at chest height above the ground line the server traces. */
const LIFT = 14;
/** A feather of aura: dark outline, coloured vane, glassy shaft. */
function feather(
  fx: Fx,
  x: number,
  y: number,
  len: number,
  w: number,
  dir: number,
  color: number,
  alpha = 1,
) {
  const c = Math.cos(dir),
    s = Math.sin(dir),
    p = (f: number, side: number) => ({
      x: x + c * len * f - s * w * side,
      y: y + s * len * f + c * w * side,
    });
  const vane = [
    p(0.5, 0),
    p(0.25, 0.85),
    p(-0.15, 1),
    p(-0.42, 0.55),
    p(-0.36, 0),
    p(-0.42, -0.55),
    p(-0.15, -1),
    p(0.25, -0.85),
  ];
  fx.solid.fillStyle(INK, 0.45 * alpha).fillPoints(
    vane.map((q) => ({ x: x + (q.x - x) * 1.15, y: y + (q.y - y) * 1.15 })),
    true,
  );
  fx.solid.fillStyle(color, 0.95 * alpha).fillPoints(vane, true);
  fx.solid
    .fillStyle(GLASS, 0.55 * alpha)
    .fillTriangle(
      vane[0].x,
      vane[0].y,
      vane[1].x,
      vane[1].y,
      vane[2].x,
      vane[2].y,
    );
  const tail = p(-0.62, 0),
    tip = p(0.5, 0);
  fx.solid
    .lineStyle(1.5, 0xffffff, 0.9 * alpha)
    .lineBetween(tail.x, tail.y, tip.x, tip.y);
  // Barbs.
  for (const f of [-0.05, 0.15]) {
    const b = p(f, 0);
    for (const side of [-1, 1]) {
      const e = p(f - 0.18, side * 0.8);
      fx.solid.lineStyle(1, INK, 0.35 * alpha).lineBetween(b.x, b.y, e.x, e.y);
    }
  }
}
/** How far along its range a shot has flown (0 → 1): its far-range bonus. */
function flown(pr: Projectile) {
  const a = pr.ability,
    left = Number.isFinite(pr.remaining) ? pr.remaining : a.range;
  return Math.max(0, Math.min(1, 1 - left / Math.max(1, a.range)));
}

// ───────────── Aura Quill and Pinning Quill ─────────────
function auraQuill(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    a = pr.ability,
    r = a.radius,
    c = pr.color,
    dir = Math.atan2(pr.vy, pr.vx),
    hover = 14,
    x = pr.x,
    y = pr.y - hover,
    pin = a.id === "pinning-quill",
    // Shots with a far-range bonus burn brighter the farther they fly.
    f = a.farBonus ? flown(pr) : 0.5,
    tail = 60 + f * 90,
    tx = x - Math.cos(dir) * tail,
    ty = y - Math.sin(dir) * tail;
  fx.solid
    .fillStyle(0x000000, 0.16)
    .fillEllipse(pr.x, pr.y + 4, r * 2.2, r * 0.6);
  fx.g
    .lineStyle(r * (1 + f * 0.8), c, 0.16 + f * 0.2)
    .lineBetween(tx, ty, x, y);
  prismLine(
    fx,
    x - Math.cos(dir) * tail * 0.7,
    y - Math.sin(dir) * tail * 0.7,
    x,
    y,
    1.5,
    0.3 + f * 0.4,
  );
  fx.glow(x, y, r * (2.4 + f * 2.4), c, 0.3 + f * 0.35);
  feather(fx, x, y, r * (pin ? 4.6 : 4), r * (pin ? 1 : 0.95), dir, c);
  if (pin) {
    // The crystal point and a band of kingfisher orange.
    const bx = x - Math.cos(dir) * r * 0.9,
      by = y - Math.sin(dir) * r * 0.9;
    fx.solid
      .lineStyle(3, KING, 0.95)
      .lineBetween(
        bx - Math.sin(dir) * r * 0.75,
        by + Math.cos(dir) * r * 0.75,
        bx + Math.sin(dir) * r * 0.75,
        by - Math.cos(dir) * r * 0.75,
      );
    gem(
      fx,
      x + Math.cos(dir) * r * 2.4,
      y + Math.sin(dir) * r * 2.4,
      r * 0.45,
      GLASS,
      dir,
    );
  }
  if (f > 0.55) {
    const s = r * (1 + f * 1.4);
    fx.g
      .lineStyle(1.5, 0xffffff, (f - 0.55) * 1.8)
      .lineBetween(x - s, y, x + s, y)
      .lineBetween(x, y - s * 0.5, x, y + s * 0.5);
  }
  fx.trail(`aq${pr.id}`, 0.04, () =>
    fx.burst({
      x,
      y: pr.y,
      z: hover,
      count: 1,
      kind: "mote",
      color: [c, CYAN, pin ? KING : PINK],
      speed: [10, 40],
      up: [-10, 20],
      life: [0.25, 0.5],
      size: [1, 1.6],
      drag: 2,
    }),
  );
  void now;
}
function quillImpact(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    pin = a.id === "pinning-quill",
    r = a.radius;
  shards(fx, x, y, pin ? 10 : 5, color, { power: pin ? 0.9 : 0.6 });
  fx.burst({
    x,
    y,
    z: 18,
    count: pin ? 5 : 3,
    kind: "mote",
    color: [color, KING, GLASS],
    speed: [20, 70],
    up: [20, 60],
    life: [0.6, 1],
    size: [1.4, 2.2],
    grav: 60,
    drag: 2,
  });
  if (pin) {
    // Driven into the floor: a puff of dust, grit and a little crack.
    fx.burst({
      x,
      y,
      z: 4,
      count: 6,
      kind: "smoke",
      color: [0xcbb89a, 0xe4d6c0],
      speed: [30, 90],
      up: [10, 40],
      life: [0.5, 0.9],
      size: [6, 11],
      drag: 2.4,
    });
    fx.burst({
      x,
      y,
      z: 4,
      count: 6,
      kind: "debris",
      color: [0x8a7a64, 0x6b5a48],
      speed: [60, 160],
      up: [120, 260],
      life: [0.4, 0.7],
      size: [1.5, 2.6],
      grav: 1100,
      bounce: 0.3,
    });
    fx.decal({ kind: "crack", x, y, r: 16, color, life: 2.4 });
  }
  const lean = hash(x + y) * 0.6 - 0.3;
  shot(fx.reduced ? 160 : pin ? 640 : 260, (k) => {
    fx.glow(x, y - 12, r * 3.4 * (1 - k * 0.4), color, 0.6 * (1 - k));
    fx.shockwave(x, y, r * 3 * ease(Math.min(1, k * 2)), k, CYAN, 4);
    if (pin) {
      // The quill stays pinned in the floor for a moment, rings closing on it.
      const fade = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
      feather(
        fx,
        x,
        y - r * 1.6,
        r * 4.2,
        r * 0.9,
        -Math.PI / 2 + lean,
        color,
        fade,
      );
      for (let i = 0; i < 2; i++) {
        const rr = r * (3.2 - i * 1.1) * (1 - ease(Math.min(1, k * 2)) * 0.45);
        fx.floor
          .lineStyle(2, i ? KING : color, 0.8 * fade)
          .strokeEllipse(x, y, rr * 2, rr * 2 * SQ);
      }
    }
  });
}

// ───────────── Focus Shot: the visor locks on, then an instant beam ─────────────
function focusWindup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  _ax: number,
  _ay: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    cos = Math.cos(angle),
    sin = Math.sin(angle),
    sy = y - LIFT,
    len = a.range,
    ex = x + cos * len,
    ey = sy + sin * len,
    nx = -sin * a.radius,
    ny = cos * a.radius,
    bx = x + cos * 22,
    by = sy + sin * 22;
  // The real lane: as wide as the beam, out to its full range.
  g.lineStyle(a.radius * 2, color, 0.05 + k * 0.1).lineBetween(x, sy, ex, ey);
  g.lineStyle(1.5, color, 0.25 + k * 0.45)
    .lineBetween(x + nx, sy + ny, ex + nx, ey + ny)
    .lineBetween(x - nx, sy - ny, ex - nx, ey - ny);
  // The sight line from the crystal beak, steadying as it locks.
  const jitter = ((1 - k) * 0.4 * a.radius * Math.sin(now / 37)) / len;
  fx.g
    .lineStyle(1.2, k > 0.85 ? 0xffffff : CYAN, 0.35 + k * 0.5)
    .lineBetween(
      bx,
      by,
      x + Math.cos(angle + jitter) * len,
      sy + Math.sin(angle + jitter) * len,
    );
  // Focus brackets sliding out along the lane.
  for (let i = 0; i < 3; i++) {
    const t = ((now / 450 + i / 3) % 1) * (0.3 + k * 0.7),
      px = x + cos * len * t,
      py = sy + sin * len * t;
    fx.g
      .lineStyle(2, GLASS, 0.6 * k * (1 - t))
      .lineBetween(
        px + nx * 1.4,
        py + ny * 1.4,
        px + nx * 1.4 + cos * 10,
        py + ny * 1.4 + sin * 10,
      )
      .lineBetween(
        px - nx * 1.4,
        py - ny * 1.4,
        px - nx * 1.4 + cos * 10,
        py - ny * 1.4 + sin * 10,
      );
  }
  // The visor lens: rings closing on the beak.
  const rr = 30 * (1.4 - k);
  fx.g.lineStyle(2, color, 0.5 + k * 0.4).strokeEllipse(bx, by, rr * 2, rr * 2);
  fx.g
    .lineStyle(1.5, KING, 0.4 + k * 0.4)
    .strokeEllipse(bx, by, rr * 1.2, rr * 1.2);
  fx.glow(bx, by, 16 + k * 26, color, 0.45 + k * 0.45);
  fx.glow(bx, by, 6 + k * 8, 0xffffff, 0.6 + k * 0.4);
}
function focusShot(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  tx: number,
  ty: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    sy = y - LIFT,
    ey = ty - LIFT,
    len = Math.hypot(tx - x, ty - y),
    dir = Math.atan2(ty - y, tx - x),
    // The beam pays more the farther it reaches: show it at the far end.
    f = Math.min(1, len / Math.max(1, a.range)),
    w = a.radius * 2;
  shards(fx, tx, ty, 6 + Math.round(f * 8), color, {
    angle: dir,
    spread: 0.8,
    power: 0.7 + f * 0.6,
  });
  if (f > 0.6) fx.shake(90, 0.0025);
  shot(fx.reduced ? 160 : 340, (k) => {
    const fade = 1 - k,
      ww = w * (1 - k * 0.6);
    fx.g.lineStyle(ww * 1.8, color, 0.22 * fade).lineBetween(x, sy, tx, ey);
    fx.g.lineStyle(ww, color, 0.6 * fade).lineBetween(x, sy, tx, ey);
    prismLine(fx, x, sy, tx, ey, 1.5, 0.7 * fade);
    fx.g
      .lineStyle(Math.max(1, ww * 0.25), 0xffffff, fade)
      .lineBetween(x, sy, tx, ey);
    // Lens rings along the beam, swelling toward the far end.
    for (let d = 60; d < len; d += 90) {
      const t = d / len,
        px = x + Math.cos(dir) * d,
        py = sy + Math.sin(dir) * d,
        s = a.radius * (0.8 + t * f * 0.8) * (1 + k * 0.8);
      fx.g
        .lineStyle(1.5, GLASS, 0.6 * fade * t)
        .strokeEllipse(px, py, s * 0.7, s * 2);
    }
    fx.glow(
      x + Math.cos(dir) * 22,
      sy + Math.sin(dir) * 22,
      26 * fade,
      color,
      0.8 * fade,
    );
    const flare = a.radius * (1.6 + f * 2.4);
    fx.glow(tx, ey, flare * (1 - k * 0.4), color, (0.5 + f * 0.4) * fade);
    fx.glow(tx, ey, flare * 0.45, 0xffffff, Math.max(0, 1 - k * 2.2));
    fx.g
      .lineStyle(2, 0xffffff, (0.4 + f * 0.6) * fade)
      .lineBetween(tx - flare, ey, tx + flare, ey)
      .lineBetween(tx, ey - flare * 0.5, tx, ey + flare * 0.5);
  });
}

// ───────────── Halcyon Rewind: back to where it was ─────────────
/** Where Halcyra leaves from: a ripple of feathers folding back in time. */
function rewindCast(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    cy = y - 20;
  fx.burst({
    x,
    y,
    z: 24,
    count: 10,
    kind: "mote",
    color: [color, KING, GLASS],
    speed: [30, 90],
    up: [10, 50],
    life: [0.6, 1],
    size: [1.5, 2.5],
    grav: 50,
    drag: 2,
  });
  shot(fx.reduced ? 200 : 480, (k) => {
    const fade = 1 - k;
    // Clock-hand ripples turning backwards.
    for (let i = 0; i < 3; i++) {
      const kk = (k * 1.5 + i * 0.25) % 1,
        a0 = -k * 6 - i;
      fx.g
        .lineStyle(2, i % 2 ? CYAN : KING, 0.7 * fade * (1 - kk))
        .beginPath()
        .arc(x, cy, 22 + kk * 30, a0, a0 + Math.PI * 1.3)
        .strokePath();
    }
    fx.glow(x, cy, 40, color, 0.35 * fade);
  });
}
/**
 * Halcyon Rewind's dive, from where Halcyra was to where it lands: a fading
 * streak with afterimages along it and loose feathers drifting down.
 */
export function rewindDive(
  scene: Phaser.Scene,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    len = Math.hypot(toX - fromX, toY - fromY),
    ang = Math.atan2(toY - fromY, toX - fromX),
    ghosts = Math.max(3, Math.min(7, Math.round(len / 70)));
  for (let i = 0; i <= ghosts; i++) {
    const t = i / ghosts;
    fx.burst({
      x: fromX + (toX - fromX) * t,
      y: fromY + (toY - fromY) * t,
      z: 30,
      count: 2,
      kind: "debris",
      color: [KING, GLASS, color],
      speed: [10, 50],
      up: [20, 70],
      life: [0.9, 1.5],
      size: [2.2, 3.4],
      grav: 140,
      drag: 3,
      bounce: 0.05,
    });
  }
  shot(fx.reduced ? 220 : 520, (k) => {
    const fade = 1 - k;
    fx.g
      .lineStyle(10 * fade + 2, color, 0.18 * fade)
      .lineBetween(fromX, fromY - 20, toX, toY - 20);
    fx.g
      .lineStyle(3 * fade + 1, GLASS, 0.7 * fade)
      .lineBetween(fromX, fromY - 20, toX, toY - 20);
    for (let i = 1; i < ghosts; i++) {
      const t = i / ghosts,
        gx = fromX + (toX - fromX) * t,
        gy = fromY - 20 + (toY - fromY) * t;
      // Each afterimage fades a little after the one ahead of it.
      const a = Math.max(0, fade - (1 - t) * 0.4);
      feather(fx, gx, gy, 26, 9, ang + Math.PI, color, 0.55 * a);
    }
  });
}
/** Where Halcyra lands: a burst of light and a healing shimmer. */
function rewindLand(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    cy = y - 20;
  fx.burst({
    x,
    y: cy,
    z: 10,
    count: 8,
    kind: "mote",
    color: [0x7dffb0, GLASS],
    speed: [20, 60],
    up: [60, 110],
    life: [0.6, 1],
    size: [1.5, 2.4],
    drag: 2,
  });
  // It lands like a kingfisher on water: rings spread across the floor.
  fx.burst({
    x,
    y,
    z: 4,
    count: 5,
    kind: "smoke",
    color: [GLASS, 0xcfe9ff],
    speed: [30, 90],
    up: [10, 30],
    life: [0.5, 0.8],
    size: [7, 11],
    drag: 2.4,
  });
  shot(fx.reduced ? 200 : 620, (k) => {
    fx.glow(x, cy, 50 * (1 - k * 0.4), color, 0.55 * (1 - k));
    fx.g
      .lineStyle(3 * (1 - k) + 1, GLASS, 0.8 * (1 - k))
      .strokeCircle(x, cy, 10 + k * 30);
    for (let i = 0; i < 3; i++) {
      const kk = k * 1.3 - i * 0.18;
      if (kk <= 0 || kk >= 1) continue;
      fx.floor
        .lineStyle(2.5, i % 2 ? CYAN : GLASS, 0.7 * (1 - kk))
        .strokeEllipse(x, y, 30 + kk * 110, (30 + kk * 110) * 0.45);
    }
  });
}

export const auraKit: FxKit = {
  projectile: {
    "aura-quill": auraQuill,
    "pinning-quill": auraQuill,
  },
  zone: { "crystal-cage": CRYSTAL_CAGE.zone },
  windup: {
    "crystal-cage": CRYSTAL_CAGE.windup,
    "focus-shot": focusWindup,
    "skyline-lance": lanceWindup,
  },
  cast: {
    "crystal-cage": CRYSTAL_CAGE.cast,
    "halcyon-rewind": rewindCast,
  },
  impact: {
    "aura-quill": quillImpact,
    "pinning-quill": quillImpact,
    "halcyon-rewind": rewindLand,
  },
  beam: { "focus-shot": focusShot, "skyline-lance": skylineLance },
  hit: { aura: auraHit },
};
