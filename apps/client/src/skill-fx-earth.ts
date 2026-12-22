import type Phaser from "phaser";
import type { Ability, Projectile, Zone } from "@arena/shared";
import { fxFor, type Fx } from "./fx-engine";
import {
  TAU,
  ease,
  hash,
  type FxKit,
  type G,
  type Shot,
  type Follow,
} from "./fx-kits";
import { SAND, DUST, DARK, ROCK, dust, rocks } from "./fx-bits/earth";
import { startCharge, stopCharge } from "./fx-bits/charges";
import {
  landslideBreaks,
  landslideRuns,
  landslideWindup,
} from "./ultimate-fx/landslide";
import { mountainRises } from "./ultimate-fx/mountain-wake";
/**
 * Terradon's kit: weight. Rock chips with shadows that bounce and settle,
 * rolling dust, cracked floor, rock spikes. Sizes come from the shared
 * abilities (range, arc, radius).
 */
const LEAF = 0x9be07a;

/** A heavy arc swing: a solid sweep with a dusty trailing edge. */
function sweep(
  fx: Fx,
  x: number,
  y: number,
  a: Ability,
  angle: number,
  k: number,
  color: number,
  width: number,
) {
  const spread = Math.min(Math.PI * 0.95, Math.acos(a.arc ?? 0.3)),
    from = angle - spread,
    to = from + 2 * spread * Math.min(1, ease(k * 1.8)),
    r = a.range * 0.9,
    fade = 1 - k;
  const arc = (rr: number) => {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const t = from + ((to - from) * i) / 18;
      pts.push({ x: x + Math.cos(t) * rr, y: y + Math.sin(t) * rr * 0.82 });
    }
    return pts;
  };
  // The swept area itself: a dusty wedge, so the swing has mass.
  const wedge = [{ x, y }, ...arc(r)];
  fx.solid.fillStyle(SAND, 0.22 * fade).fillPoints(wedge, true);
  fx.solid.lineStyle(width * 1.6, DARK, 0.3 * fade).strokePoints(arc(r), false);
  fx.solid.lineStyle(width, color, 0.85 * fade).strokePoints(arc(r), false);
  fx.solid
    .lineStyle(width * 0.35, 0xfff1d6, 0.9 * fade)
    .strokePoints(arc(r - width * 0.2), false);
  fx.soft(
    x + Math.cos(to) * r,
    y + Math.sin(to) * r * 0.82,
    26 * fade + 8,
    SAND,
    0.6 * fade,
  );
}

function boulderSwipe(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  // Start where the caster is drawn (not the server position it was cast from).
  const origin = at?.() ?? { x: x0, y: y0 },
    { x, y } = origin;
  const fx = fxFor(scene);
  const hx = x + Math.cos(angle) * a.range * 0.7,
    hy = y + Math.sin(angle) * a.range * 0.6;
  rocks(fx, hx, hy, 10, [120, 300], [80, 260], {
    angle,
    spread: 0.8,
    size: [3.5, 6],
  });
  dust(fx, hx, hy, 6, [40, 140], { angle, spread: 1, size: [12, 20] });
  shot(fx.reduced ? 160 : 300, (k) => {
    // The strike stays on the caster while it moves.
    const { x, y } = at?.() ?? origin,
      cy = y - 8;
    sweep(fx, x, cy, a, angle, k, color, 12);
  });
}

/**
 * Shell Up: Terradon pulls into its shell (the rig hides everything else).
 * A hard, mossy shimmer of shell plates closes over it, and green motes rise
 * on each heal tick.
 */
function shellUp(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _angle: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    ms = Math.min(2600, (a.duration ?? 2.5) * 1000),
    cy = y - 22;
  rocks(fx, x, y, 5, [40, 120], [60, 160], { size: [2, 3] });
  shot(fx.reduced ? 600 : ms, (k) => {
    const close = Math.min(1, k / 0.12),
      fade = k > 0.9 ? (1 - k) / 0.1 : 1,
      r = 46 - 8 * close;
    // Plates of the shell's guard, slowly turning.
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + k * 0.8,
        hx = x + Math.cos(ang) * r * 0.75,
        hy = cy + Math.sin(ang) * r * 0.55;
      const hex = Array.from({ length: 6 }, (_, j) => ({
        x: hx + Math.cos((j / 6) * Math.PI * 2) * 11,
        y: hy + Math.sin((j / 6) * Math.PI * 2) * 9,
      }));
      fx.solid
        .lineStyle(2.5, SAND, 0.55 * fade * close)
        .strokePoints(hex, true);
    }
    fx.solid
      .lineStyle(4, DARK, 0.3 * fade)
      .strokeEllipse(x, cy, r * 2, r * 1.6);
    fx.solid
      .lineStyle(2, LEAF, 0.7 * fade)
      .strokeEllipse(x, cy, r * 2, r * 1.6);
    fx.glow(x, cy, 58, LEAF, 0.22 * fade);
  });
  // Regrowth: a little green rise on each heal tick (every half second).
  const ticks = Math.round((a.duration ?? 2.5) / 0.5);
  for (let i = 0; i < ticks; i++)
    scene.time.delayedCall(400 + i * 500, () =>
      fx.burst({
        x,
        y: cy,
        z: 10,
        count: 4,
        kind: "mote",
        color: [LEAF, 0xd8ffb8],
        speed: [8, 30],
        up: [50, 100],
        life: [0.6, 1],
        size: [1.5, 2.4],
        drag: 2,
      }),
    );
}
/**
 * Shell Ricochet: Terradon, tucked in its shell (the rig), shoots off with a
 * kick of dust; while it rolls, grit sprays from under the shell and a
 * shower of chips flies wherever it turns off a wall.
 */
function shellRicochet(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  angle: number,
  _color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    origin = at?.() ?? { x: x0, y: y0 },
    ms = (a.range / Math.max(1, a.speed)) * 1000;
  dust(fx, origin.x, origin.y + 8, 8, [80, 200], {
    angle: angle + Math.PI,
    spread: 1.2,
    size: [10, 16],
  });
  fx.shake(100, 0.004);
  let last = { ...origin },
    heading = angle;
  shot(fx.reduced ? Math.min(ms, 300) : ms, () => {
    const now = at?.() ?? origin,
      dx = now.x - last.x,
      dy = now.y - last.y;
    if (Math.hypot(dx, dy) < 2) return;
    const dir = Math.atan2(dy, dx);
    // Off a wall: chips fly from where it turned.
    if (
      Math.abs(Math.atan2(Math.sin(dir - heading), Math.cos(dir - heading))) > 1
    )
      rocks(fx, now.x, now.y, 8, [80, 240], [120, 260], { size: [2.5, 5] });
    heading = dir;
    fx.trail(`sr${Math.round(origin.x)}`, 0.05, () =>
      dust(fx, now.x, now.y + 10, 1, [20, 60], {
        angle: dir + Math.PI,
        spread: 0.8,
        size: [8, 12],
      }),
    );
    fx.floorSolid
      .lineStyle(5, DARK, 0.35)
      .lineBetween(last.x, last.y + 12, now.x, now.y + 12);
    last = { ...now };
  });
}

/** Aftershock, at the cast: Terradon stamps and the quake rolls out. */
function aftershockStamp(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  _angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const origin = at?.() ?? { x: x0, y: y0 };
  const fx = fxFor(scene),
    r = a.radius;
  rocks(fx, origin.x, origin.y, 16, [120, 360], [200, 460], { size: [3, 6] });
  dust(fx, origin.x, origin.y, 10, [160, 320], { size: [12, 20] });
  fx.decal({ kind: "crack", x: origin.x, y: origin.y, r: 70, color, life: 3 });
  fx.shake(240, 0.007);
  shot(fx.reduced ? 200 : 520, (k) => {
    const { x, y } = at?.() ?? origin;
    const wave = r * ease(k);
    fx.floorSolid
      .lineStyle(12 * (1 - k), DARK, 0.3 * (1 - k))
      .strokeEllipse(x, y, wave * 2, wave * 2 * 0.82);
    fx.floorSolid
      .lineStyle(6 * (1 - k), SAND, 0.7 * (1 - k))
      .strokeEllipse(x, y, wave * 2, wave * 2 * 0.82);
  });
}

/**
 * Aftershock: the ground round Terradon shakes. A cracked rim marks how far
 * it reaches, and a tremor ring runs out from Terradon every half second (when
 * it hurts whoever moved). Only lines and a few motes: it is large.
 */
function aftershock(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    r = z.radius,
    x = z.x,
    y = z.y,
    fade =
      progress > 0.88 ? (1 - progress) / 0.12 : Math.min(1, progress / 0.06),
    age = progress * (z.ability.duration || 3),
    beat =
      (age % (z.ability.tickInterval ?? 0.5)) / (z.ability.tickInterval ?? 0.5),
    jolt = fx.reduced ? 0 : Math.sin(now / 28) * 2.5 * (1 - beat);
  fx.floorSolid
    .lineStyle(6, DARK, 0.55 * fade)
    .strokeEllipse(x + jolt, y, r * 2, r * 2 * 0.82);
  fx.floorSolid
    .lineStyle(3, SAND, 0.75 * fade)
    .strokeEllipse(x + jolt, y, r * 2 - 10, (r * 2 - 10) * 0.82);
  // Cracks across the rim.
  for (let i = 0; i < 16; i++) {
    const ang = (i * TAU) / 16 + hash(z.id + i) * 0.2,
      cx = x + Math.cos(ang) * r,
      cy = y + Math.sin(ang) * r * 0.82,
      len = 14 + hash(i * 3) * 12;
    fx.floorSolid
      .lineStyle(3, DARK, 0.45 * fade)
      .lineBetween(
        cx - Math.cos(ang) * len,
        cy - Math.sin(ang) * len * 0.82,
        cx + Math.cos(ang) * len * 0.5 + jolt,
        cy + Math.sin(ang) * len * 0.41,
      );
  }
  // The tremor ring of this beat.
  const ring = r * ease(beat);
  fx.floorSolid
    .lineStyle(8 * (1 - beat), SAND, 0.5 * (1 - beat) * fade)
    .strokeEllipse(x, y, ring * 2, ring * 2 * 0.82);
  fx.trail(`as${z.id}`, 0.12, () => {
    const ang = Math.random() * TAU;
    dust(fx, x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.82, 1, [10, 40], {
      size: [8, 12],
    });
  });
}

function earthHit(
  scene: Phaser.Scene,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene);
  rocks(fx, x, y, 7, [80, 220], [100, 260], { size: [2, 3.5] });
  dust(fx, x, y, 4, [30, 90], { size: [8, 14] });
  shot(fx.reduced ? 120 : 260, (k) => {
    fx.solid
      .lineStyle(4 * (1 - k), SAND, 0.8 * (1 - k))
      .strokeEllipse(x, y - 14, 20 + k * 40, 16 + k * 30);
  });
}

// ═════════════ Wombolder: burrowing charges and a boulder-hard rump ═════════════
const PLATE_LIGHT = 0xb9b0a2;
const SOIL = 0x5a4330;
const SQ = 0.82;

/** A wide shove: the rump plate's imprint and pressure lines over the arc. */
function rumpBump(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  // Start where the caster is drawn (not the server position it was cast from).
  const origin = at?.() ?? { x: x0, y: y0 },
    { x, y } = origin;
  const fx = fxFor(scene),
    spread = Math.min(Math.PI * 0.95, Math.acos(a.arc ?? 0.15)),
    hx = x + Math.cos(angle) * a.range * 0.6,
    hy = y + Math.sin(angle) * a.range * 0.5;
  dust(fx, hx, hy, 8, [80, 200], {
    angle,
    spread: spread * 0.8,
    size: [10, 18],
  });
  rocks(fx, hx, hy, 5, [100, 240], [60, 180], { angle, spread: spread * 0.7 });
  shot(fx.reduced ? 160 : 340, (k) => {
    // The strike stays on the caster while it moves.
    const { x, y } = at?.() ?? origin,
      cy = y - 10;
    sweep(fx, x, cy, a, angle, Math.min(1, k * 1.4), color, 10);
    // Shove waves rolling out across the arc to its range.
    for (let i = 0; i < 3; i++) {
      const kk = Math.max(0, Math.min(1, k * 1.6 - i * 0.2));
      if (kk <= 0 || kk >= 1) continue;
      const rr = a.range * (0.35 + 0.6 * ease(kk)),
        pts = Array.from({ length: 13 }, (_, j) => {
          const t = angle - spread * 0.85 + (spread * 1.7 * j) / 12;
          return { x: x + Math.cos(t) * rr, y: cy + Math.sin(t) * rr * SQ };
        });
      fx.solid.lineStyle(6, DARK, 0.25 * (1 - kk)).strokePoints(pts, false);
      fx.solid
        .lineStyle(3, PLATE_LIGHT, 0.85 * (1 - kk))
        .strokePoints(pts, false);
    }
  });
}

// ───────────── Burrow Rush ─────────────
/**
 * The charge: Wombolder digs in and tears across the floor at the rush's
 * speed for its range, leaving a ploughed furrow with dirt thrown up at the
 * front.
 */
function burrowCharge(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    range = a.range || 300,
    speed = Math.max(1, a.speed || 1000),
    travel = (range / speed) * 1000,
    fadeMs = 650,
    ms = travel + fadeMs,
    cos = Math.cos(angle),
    sin = Math.sin(angle),
    w = 22,
    charge = startCharge(scene, a, x, y, angle);
  // Digging in: dirt thrown back behind the start.
  rocks(fx, x, y, 8, [120, 280], [120, 280], {
    angle: angle + Math.PI,
    spread: 0.7,
  });
  dust(fx, x, y, 7, [60, 180], {
    angle: angle + Math.PI,
    spread: 0.9,
  });
  let emitted = 0;
  shot(fx.reduced ? Math.min(ms, 500) : ms, (k) => {
    const t = k * (fx.reduced ? Math.min(ms, 500) : ms),
      head = Math.min(charge.stop, range, (t / travel) * range),
      after = Math.max(0, t - travel) / fadeMs,
      moving = head < Math.min(charge.stop, range) && t < travel,
      fade = 1 - Math.min(1, after),
      hx = x + cos * head,
      hy = y + sin * head;
    if (fade <= 0) return;
    // The furrow: dark soil with ploughed ridges either side.
    const nx = -sin * w * 0.5,
      ny = cos * w * 0.5 * SQ;
    // Narrow where it dug in, full width at the front, rounded ends.
    const furrow = (scale: number) => {
      const left: { x: number; y: number }[] = [],
        right: { x: number; y: number }[] = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8,
          d = head * t,
          ww = scale * (0.45 + 0.55 * t);
        left.push({ x: x + cos * d + nx * ww, y: y + sin * d + ny * ww });
        right.push({ x: x + cos * d - nx * ww, y: y + sin * d - ny * ww });
      }
      const cap = Array.from({ length: 7 }, (_, i) => {
        const t = angle + Math.PI / 2 - (i / 6) * Math.PI;
        return {
          x: hx + Math.cos(t) * w * 0.5 * scale,
          y: hy + Math.sin(t) * w * 0.5 * scale * SQ,
        };
      });
      return [...left, ...cap, ...right.reverse()];
    };
    if (head > 2) {
      fx.floorSolid.fillStyle(DARK, 0.22 * fade).fillPoints(furrow(1.5), true);
      fx.floorSolid.fillStyle(SOIL, 0.55 * fade).fillPoints(furrow(1), true);
      fx.floorSolid
        .lineStyle(3, SAND, 0.6 * fade)
        .strokePoints(furrow(1.15), true);
    }
    // Clods of the ridge along the way.
    for (let d = 16; d < head; d += 26) {
      const j = hash(d + a.id.length),
        side = j > 0.5 ? 1 : -1,
        px = x + cos * d + nx * side * 1.1,
        py = y + sin * d + ny * side * 1.1;
      fx.floorSolid
        .fillStyle(ROCK[((d / 26) % 3) | 0], 0.85 * fade)
        .fillEllipse(px, py, 7 + j * 6, 4 + j * 3);
    }
    if (moving) {
      // The burrowing front: a heaving mound and a plume of dirt.
      fx.solid.fillStyle(DARK, 0.5).fillEllipse(hx, hy + 2, w * 2.2, w * 1.1);
      fx.solid.fillStyle(SAND, 0.9).fillEllipse(hx, hy - 3, w * 1.8, w * 0.9);
      fx.soft(hx, hy - 10, w * 1.6, DUST, 0.45);
      fx.trail(`br${charge.born}`, 0.03, () => {
        emitted++;
        rocks(fx, hx, hy, 2, [40, 160], [120, 280], {
          angle: angle + Math.PI,
          spread: 1.2,
          size: [2, 4],
        });
        if (emitted % 2) dust(fx, hx, hy, 1, [20, 60], { size: [10, 16] });
      });
    }
  });
}
/** Contact: rocks and dust burst off the target, a thud ring rolls out. */
function rushContact(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  stopCharge(scene, a, x, y);
  const fx = fxFor(scene),
    r = 60;
  rocks(fx, x, y, 14, [120, 320], [140, 360], { size: [3, 6] });
  dust(fx, x, y, 10, [100, 220], { size: [12, 20] });
  fx.decal({ kind: "crack", x, y, r: 44, color, life: 2.6 });
  fx.shake(150, 0.005);
  shot(fx.reduced ? 160 : 380, (k) => {
    const rr = 18 + ease(k) * r;
    fx.floorSolid
      .lineStyle(10 * (1 - k), DARK, 0.3 * (1 - k))
      .strokeEllipse(x, y, rr * 2, rr * 2 * SQ);
    fx.floorSolid
      .lineStyle(5 * (1 - k), SAND, 0.8 * (1 - k))
      .strokeEllipse(x, y, rr * 2, rr * 2 * SQ);
    // Impact star where the rump connects.
    for (let i = 0; i < 8; i++) {
      const aa = (i * TAU) / 8 + 0.2,
        l = (i % 2 ? 22 : 34) * (1 - k * 0.5);
      fx.solid
        .lineStyle(4 * (1 - k), PLATE_LIGHT, 0.9 * (1 - k))
        .lineBetween(
          x + Math.cos(aa) * 10,
          y - 18 + Math.sin(aa) * 10,
          x + Math.cos(aa) * l,
          y - 18 + Math.sin(aa) * l,
        );
    }
    fx.glow(x, y - 18, 30 * (1 - k), SAND, 0.6 * (1 - k));
  });
}

// ───────────── Bush Boomerang ─────────────
/** A wooden boomerang spinning flat as it flies (out or back). */
function boomerang(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius,
    x = pr.x,
    y = pr.y - 10,
    spin = now / 40 + pr.id;
  fx.solid.fillStyle(0x000000, 0.2).fillEllipse(pr.x, pr.y + 6, r * 2, r * 0.7);
  // A spinning blur first, then two broad wooden arms on top.
  fx.solid.lineStyle(3, SAND, 0.22).strokeEllipse(x, y, r * 4, r * 3.2);
  const arm = (a: number) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      L = r * 2,
      w = 5;
    return [
      { x: x - s * w, y: y + c * w * 0.8 },
      { x: x + c * L - s * w * 0.6, y: y + (s * L + c * w * 0.6) * 0.8 },
      { x: x + c * (L + 3), y: y + s * (L + 3) * 0.8 },
      { x: x + c * L + s * w * 0.6, y: y + (s * L - c * w * 0.6) * 0.8 },
      { x: x + s * w, y: y - c * w * 0.8 },
    ];
  };
  for (const a of [spin, spin + 1.9]) {
    fx.solid.fillStyle(0xc98b4a, 1).fillPoints(arm(a), true);
    fx.solid.lineStyle(2, DARK, 0.95).strokePoints(arm(a), true);
  }
  fx.solid.fillStyle(0xefdcc0, 1).fillCircle(x, y, 3.5);
  fx.glow(x, y, r * 2.2, SAND, 0.18);
  fx.trail(`bm${pr.id}`, 0.05, () =>
    dust(fx, pr.x, pr.y, 1, [5, 20], { size: [4, 8] }),
  );
  // Leaves it tore off the bush on the way, spinning down behind it.
  fx.trail(`bm-leaf${pr.id}`, 0.09, () =>
    fx.burst({
      x: pr.x,
      y: pr.y,
      z: 18,
      count: 1,
      kind: "debris",
      color: [LEAF, 0x6fbf5a, 0xb6e88a],
      speed: [10, 40],
      up: [10, 50],
      life: [0.8, 1.2],
      size: [2.2, 3.2],
      grav: 150,
      drag: 3,
    }),
  );
}
function pebbleImpact(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.radius;
  rocks(fx, x, y, 5, [60, 180], [80, 220], { size: [1.8, 3.2] });
  dust(fx, x, y, 3, [20, 60], { size: [7, 11] });
  // A wooden thwack: chips fly, a few leaves flutter down.
  fx.burst({
    x,
    y,
    z: 16,
    count: 5,
    kind: "debris",
    color: [0xc98b4a, 0x8a5a2e],
    speed: [80, 200],
    up: [120, 260],
    life: [0.45, 0.75],
    size: [1.6, 2.8],
    grav: 1000,
    bounce: 0.35,
  });
  fx.burst({
    x,
    y,
    z: 30,
    count: 4,
    kind: "debris",
    color: [LEAF, 0x6fbf5a],
    speed: [20, 80],
    up: [40, 120],
    life: [0.9, 1.4],
    size: [2.4, 3.4],
    grav: 160,
    drag: 3,
  });
  shot(fx.reduced ? 100 : 220, (k) =>
    fx.solid
      .lineStyle(3 * (1 - k), SAND, 0.8 * (1 - k))
      .strokeEllipse(x, y - 6, r * 2 + k * 30, r * 1.6 + k * 24),
  );
}
/** The throw: a little dust and a whoosh arc in the aim's direction. */
function boomerangThrow(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene);
  dust(fx, x + Math.cos(angle) * 18, y + Math.sin(angle) * 18, 3, [40, 120], {
    angle,
    spread: 0.4,
    size: [8, 12],
  });
  shot(fx.reduced ? 120 : 220, (k) =>
    fx.g
      .lineStyle(3 * (1 - k) + 1, SAND, 0.7 * (1 - k))
      .beginPath()
      .arc(x, y - 16, 30 + k * 20, angle - 1, angle - 1 + 2 * ease(k))
      .strokePath(),
  );
  void a;
}

// ───────────── Grudge Thump ─────────────
/**
 * Wombolder thumps the ground and glares: a dusty shockwave over the real
 * taunt radius, rocks jumping, and a red glare pulse.
 */
function grudgeThump(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    R = a.radius || 240;
  fx.shake(180, 0.007);
  // The stamp: the ground cracks, chunks jump and bounce, a dust ring rolls
  // outward and settles, and angry steam puffs from the nostrils.
  fx.decal({ kind: "crack", x, y, r: 70, color: DARK, life: 4 });
  rocks(fx, x, y, 16, [70, 220], [140, 300], { size: [2, 4.5] });
  dust(fx, x, y, 14, [120, 280], { size: [12, 20] });
  for (let i = 0; i < 16; i++) {
    const aa = (i / 16) * Math.PI * 2;
    fx.burst({
      x: x + Math.cos(aa) * 30,
      y: y + Math.sin(aa) * 15,
      z: 2,
      count: 1,
      kind: "smoke",
      color: [DUST, SAND],
      angle: aa,
      spread: 0.1,
      speed: [R * 0.8, R * 1.2],
      up: [5, 25],
      life: [0.6, 0.9],
      size: [12, 18],
      drag: 2.2,
    });
  }
  for (const side of [-1, 1])
    fx.burst({
      x: x + side * 8,
      y: y - 30,
      z: 30,
      count: 3,
      kind: "smoke",
      color: [0xf2f2f2, 0xffd6d0],
      angle: -Math.PI / 2 + side * 0.6,
      spread: 0.3,
      speed: [30, 70],
      up: [40, 80],
      life: [0.4, 0.7],
      size: [5, 8],
      grav: -30,
      drag: 1.6,
    });
  shot(fx.reduced ? 300 : 700, (k) => {
    const fade = 1 - k;
    fx.shockwave(
      x,
      y + 4,
      R * ease(Math.min(1, k * 1.8)),
      Math.min(1, k * 1.4),
      SAND,
      10,
      0.5,
    );
    fx.floor.lineStyle(2, 0xff5a5a, 0.5 * fade).strokeEllipse(x, y, R * 2, R);
    // The glare: two angry red flashes over the head.
    fx.glow(x, y - 40, 26, 0xff5a5a, 0.6 * fade);
    fx.glow(x, y - 20, 50, color, 0.3 * fade);
  });
}
/** Shell Up ends: the shell bursts open and shoves everyone close away. */
function shellBurst(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.burst?.radius ?? 140;
  rocks(fx, x, y, 10, [140, 300], [120, 300], { size: [2, 4] });
  fx.shake(120, 0.004);
  shot(fx.reduced ? 160 : 360, (k) => {
    const rr = 24 + ease(k) * r;
    fx.floorSolid
      .lineStyle(8 * (1 - k), DARK, 0.3 * (1 - k))
      .strokeEllipse(x, y, rr * 2, rr * 2 * SQ);
    fx.floorSolid
      .lineStyle(4 * (1 - k), color, 0.8 * (1 - k))
      .strokeEllipse(x, y, rr * 2, rr * 2 * SQ);
    // Shell plates thrown outward.
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * TAU + 0.3,
        d = 30 + ease(k) * r * 0.8,
        px = x + Math.cos(ang) * d,
        py = y - 18 + Math.sin(ang) * d * SQ;
      fx.solid.fillStyle(PLATE_LIGHT, 0.9 * (1 - k)).fillCircle(px, py, 6);
    }
  });
}
export const earthKit: FxKit = {
  projectile: { "bush-boomerang": boomerang },
  cast: {
    "rump-bump": rumpBump,
    "burrow-rush": burrowCharge,
    "bush-boomerang": boomerangThrow,
    "grudge-thump": grudgeThump,
    landslide: landslideRuns,
    "boulder-swipe": boulderSwipe,
    "shell-ricochet": shellRicochet,
    "shell-up": shellUp,
    aftershock: aftershockStamp,
    "mountain-wake": mountainRises,
  },
  zone: { aftershock },
  windup: { landslide: landslideWindup },
  impact: {
    "shell-up": shellBurst,
    "burrow-rush": rushContact,
    landslide: landslideBreaks,
    "bush-boomerang": pebbleImpact,
  },
  hit: { earth: earthHit },
};
