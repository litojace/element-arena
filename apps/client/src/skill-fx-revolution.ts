import type Phaser from "phaser";
import type { Ability, Projectile, Zone } from "@arena/shared";
import { fxFor } from "./fx-engine";
import {
  TAU,
  ease,
  hash,
  lifeOf,
  type FxKit,
  type G,
  type Shot,
} from "./fx-kits";
import { RADIANT_FLARE } from "./ultimate-fx/radiant-flare";
import { RIPTIDE_WAVE } from "./ultimate-fx/riptide-wave";
import { THUNDERSTORM } from "./ultimate-fx/thunderstorm";
import { WRAITH_HUNT } from "./ultimate-fx/wraith-hunt";
/**
 * The skill revolution's moves (docs/skill-revolution.md), wave A: River
 * Dash (Tidefin), and Ball Lightning's zaps (Voltkit);
 * Riptide Wave (Tidefin), Thunderstorm (Voltkit) and the hanging Radiant
 * Flare (Lumoth) are in ultimate-fx/. Every size comes from
 * the ability or the zone the server sent, so what players see is what can
 * hit them. Warnings (the wraith itself)
 * are drawn inside `fx.essential`, so Low's glow budget never shrinks them.
 */
const WHITE = 0xffffff;
const FOAM = 0xe9fbff;
const SQ = 0.82;

// ───────────── Tidefin · River Dash ─────────────
/** A jet of water under Tidefin for the length of the dash. */
const riverDash: NonNullable<FxKit["cast"]>[string] = (
  scene,
  a,
  x,
  y,
  angle,
  color,
  shot,
  at,
) => {
  const fx = fxFor(scene),
    seconds = a.range / Math.max(1, a.speed);
  fx.burst({
    x,
    y: y + 10,
    z: 6,
    count: 14,
    kind: "drop",
    color: [color, FOAM],
    angle: angle + Math.PI,
    spread: 0.7,
    speed: [80, 260],
    up: [60, 180],
    life: [0.35, 0.6],
    size: [1.4, 2.6],
    grav: 1100,
  });
  shot(seconds * 1000 + 120, (k) => {
    const p = at?.() ?? {
      x: x + Math.cos(angle) * a.range * Math.min(1, k),
      y: y + Math.sin(angle) * a.range * Math.min(1, k),
    };
    const fade = 1 - k * 0.6;
    // The jet: a bright streak from where it left to where Tidefin is now.
    fx.floorSolid
      .lineStyle(26 * fade, color, 0.35 * fade)
      .lineBetween(x, y + 12, p.x, p.y + 12);
    fx.floor
      .lineStyle(10 * fade, FOAM, 0.55 * fade)
      .lineBetween(x, y + 12, p.x, p.y + 12);
    fx.glow(p.x, p.y + 6, 34, color, 0.45 * fade, true);
    fx.trail(`rd${Math.round(x)}${Math.round(y)}`, 0.03, () =>
      fx.burst({
        x: p.x,
        y: p.y + 12,
        z: 6,
        count: 3,
        kind: "drop",
        color: [FOAM, color],
        angle: angle + Math.PI,
        spread: 0.9,
        speed: [40, 140],
        up: [60, 160],
        life: [0.3, 0.5],
        size: [1.2, 2.2],
        grav: 1100,
      }),
    );
  });
};

// ───────────── Wave B ─────────────
const MOCHI = 0xfff7ef;
const LEAF = 0x7fd36a;
const VINE = 0x3f8f3a;
/** Pyranda · Chestnut Storm: where each blast of the creeping storm will land. */
function creepWindup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  _ax: number,
  _ay: number,
  color: number,
  k: number,
) {
  const fx = fxFor(g.scene),
    c = a.creep ?? { start: 160, step: 150, gap: 0.2 },
    r = a.explosion ?? 105;
  for (let i = 0; i < (a.count ?? 5); i++) {
    const d = c.start + c.step * i,
      px = x + Math.cos(angle) * d,
      py = y + Math.sin(angle) * d,
      kk = Math.max(0, Math.min(1, k * 1.6 - i * 0.12));
    fx.floorSolid
      .fillStyle(color, 0.05 + kk * 0.1)
      .fillEllipse(px, py, r * 2, r * 2 * SQ);
    fx.floor
      .lineStyle(2, color, 0.25 + kk * 0.5)
      .strokeEllipse(px, py, r * 2, r * 2 * SQ);
  }
}
/** Mossloth · Overgrowth: where the garden will burst up. */
function gardenWindup(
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
    tx = x + Math.cos(angle) * d,
    ty = y + Math.sin(angle) * d;
  fx.floorSolid
    .fillStyle(color, 0.06 + k * 0.12)
    .fillEllipse(tx, ty, a.radius * 2, a.radius * 2 * SQ);
  fx.floor
    .lineStyle(2, LEAF, 0.3 + k * 0.5)
    .strokeEllipse(tx, ty, a.radius * 2, a.radius * 2 * SQ);
  if (fx.lavish)
    // Shoots poke up round the ring as it charges.
    for (let i = 0; i < 8; i++) {
      const ang = (i * TAU) / 8 + 0.2,
        bx = tx + Math.cos(ang) * a.radius,
        by = ty + Math.sin(ang) * a.radius * SQ,
        h = 4 + k * 12;
      fx.g.lineStyle(2, VINE, 0.5 + k * 0.4).lineBetween(bx, by, bx, by - h);
      fx.g.fillStyle(LEAF, 0.5 + k * 0.4).fillEllipse(bx + 3, by - h, 6, 3);
    }
}
/**
 * The garden: grass over its real area, vines curling up and, as its end
 * nears, the ring that roots whoever is still on it tightening (the warning).
 */
function garden(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    r = z.radius,
    k = lifeOf(z, progress),
    grow = Math.min(1, k * 5);
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(VINE, 0.22 * grow)
      .fillEllipse(z.x, z.y, r * 2, r * 2 * SQ);
    fx.floor
      .lineStyle(3, LEAF, 0.5 + k * 0.5)
      .strokeEllipse(z.x, z.y, r * 2, r * 2 * SQ);
    // The last second: the edge glows brighter and brighter.
    if (k > 0.6) {
      const kk = (k - 0.6) / 0.4;
      fx.floor
        .lineStyle(4 + kk * 4, 0xd8ff9a, 0.3 + kk * 0.6)
        .strokeEllipse(
          z.x,
          z.y,
          r * 2 * (1 - kk * 0.08),
          r * 2 * SQ * (1 - kk * 0.08),
        );
    }
  });
  for (let i = 0; i < 9; i++) {
    const ang = hash(z.id + i) * TAU,
      d = r * (0.2 + hash(z.id * 3 + i) * 0.7),
      vx = z.x + Math.cos(ang) * d,
      vy = z.y + Math.sin(ang) * d * SQ,
      h = (14 + hash(i + 9) * 16) * grow,
      sway = Math.sin(now / 300 + i) * 4;
    fx.solid.lineStyle(3, VINE, 0.9).lineBetween(vx, vy, vx + sway, vy - h);
    fx.solid.fillStyle(LEAF, 0.9).fillEllipse(vx + sway, vy - h, 8, 4);
  }
  if (fx.lavish) {
    // Flowers open over the grass, a vine creeps round the edge, and
    // petals drift up out of it.
    const bloom = Math.min(1, Math.max(0, k * 4 - 0.4));
    for (let i = 0; i < 7; i++) {
      const ang = hash(z.id * 5 + i) * TAU,
        d = r * (0.25 + hash(z.id + i * 11) * 0.65),
        fx0 = z.x + Math.cos(ang) * d,
        fy0 = z.y + Math.sin(ang) * d * SQ,
        pr = 5 * bloom,
        petal = i % 3 === 0 ? 0xffb6d9 : i % 3 === 1 ? 0xfff2a8 : 0xffffff;
      if (pr <= 0.5) continue;
      for (let j = 0; j < 5; j++) {
        const pa = (j * TAU) / 5 + i;
        fx.floor
          .fillStyle(petal, 0.85)
          .fillCircle(
            fx0 + Math.cos(pa) * pr,
            fy0 + Math.sin(pa) * pr * SQ,
            pr * 0.7,
          );
      }
      fx.floor.fillStyle(0xffd23f, 0.95).fillCircle(fx0, fy0, pr * 0.5);
    }
    const creep = Math.min(1, k * 1.4),
      pts = Array.from({ length: 25 }, (_, i) => {
        const a = z.id + (i / 24) * TAU * creep,
          wob = Math.sin(i * 1.7 + now / 400) * 5;
        return {
          x: z.x + Math.cos(a) * (r + wob),
          y: z.y + Math.sin(a) * (r + wob) * SQ,
        };
      });
    fx.floor.lineStyle(3, VINE, 0.8).strokePoints(pts, false);
    for (let i = 2; i < pts.length; i += 4)
      fx.floor.fillStyle(LEAF, 0.85).fillEllipse(pts[i].x, pts[i].y - 3, 7, 4);
    for (let i = 0; i < 6; i++) {
      const t = (now / 1800 + hash(z.id + i * 3)) % 1,
        ang = hash(z.id * 9 + i) * TAU,
        d = r * 0.7 * hash(i + z.id * 2);
      fx.g
        .fillStyle(i % 2 ? 0xffb6d9 : LEAF, 0.8 * (1 - t))
        .fillEllipse(
          z.x + Math.cos(ang) * d + Math.sin(t * 6 + i) * 8,
          z.y + Math.sin(ang) * d * SQ - 10 - t * 60,
          5,
          3,
        );
    }
  }
}
/** The garden snaps shut: vines burst up round whoever was rooted. */
function gardenSnap(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.radius;
  fx.burst({
    x,
    y,
    z: 10,
    count: 30,
    kind: "mote",
    color: [LEAF, VINE, 0xd8ff9a],
    speed: [60, r * 1.6],
    up: [60, 200],
    life: [0.4, 0.8],
    size: [1.4, 2.6],
    drag: 1.4,
  });
  fx.shake(160, 0.004);
  fx.burst({
    x,
    y: y - 10,
    z: 16,
    count: 14,
    kind: "mote",
    color: [0xffb6d9, 0xfff2a8, WHITE],
    speed: [40, r],
    up: [140, 300],
    life: [0.6, 1.1],
    size: [1.6, 2.6],
    drag: 1.2,
  });
  shot(fx.reduced ? 200 : 460, (kk) => {
    fx.shockwave(x, y, r * ease(Math.min(1, kk * 1.5)), kk, LEAF, 10);
    if (!fx.lavish) return;
    // Thorned vines whip up round the ring and snap inward.
    const up = Math.sin(Math.min(1, kk * 1.8) * Math.PI);
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10 + hash(i) * 0.3,
        bx = x + Math.cos(a) * r * 0.95,
        by = y + Math.sin(a) * r * 0.95 * SQ,
        h = (40 + hash(i * 3) * 30) * up,
        lean = -Math.cos(a) * 16 * up;
      if (h <= 1) continue;
      const tip = { x: bx + lean, y: by - h };
      fx.g
        .lineStyle(4, VINE, 0.9 * (1 - kk * 0.6))
        .strokePoints(
          [
            { x: bx, y: by },
            { x: bx + lean * 0.3 + Math.sin(i) * 6, y: by - h * 0.5 },
            tip,
          ],
          false,
        );
      fx.g
        .fillStyle(LEAF, 0.9 * (1 - kk * 0.6))
        .fillTriangle(
          tip.x - 4,
          tip.y + 4,
          tip.x + 4,
          tip.y + 4,
          tip.x,
          tip.y - 6,
        );
    }
    if (kk > 0.2) {
      const t = (kk - 0.2) / 0.8;
      fx.shockwave(x, y, r * 1.25 * ease(t), t, 0xd8ff9a, 6);
    }
  });
}
/** Astrabun · Sticky Mochi: a soft white ball with a dusting of flour. */
function stickyMochi(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = pr.ability.radius,
    squash = 1 + Math.sin(now / 60 + pr.id) * 0.08;
  fx.solid
    .fillStyle(0x000000, 0.18)
    .fillEllipse(pr.x, pr.y + 14, r * 1.8, r * 0.7);
  fx.solid
    .fillStyle(MOCHI, 1)
    .fillEllipse(pr.x, pr.y, r * 2 * squash, (r * 2) / squash);
  fx.solid
    .lineStyle(2, 0xe8c9b6, 0.9)
    .strokeEllipse(pr.x, pr.y, r * 2 * squash, (r * 2) / squash);
  fx.g
    .fillStyle(0xffffff, 0.9)
    .fillCircle(pr.x - r * 0.3, pr.y - r * 0.3, r * 0.3);
}
/** The mochi splats and sticks. */
function mochiSplat(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene);
  fx.burst({
    x,
    y,
    z: 10,
    count: 12,
    kind: "drop",
    color: [MOCHI, 0xf3dccb],
    speed: [60, 180],
    up: [40, 140],
    life: [0.3, 0.5],
    size: [1.6, 2.6],
    grav: 900,
  });
  shot(fx.reduced ? 160 : 320, (kk) =>
    fx.glow(x, y, 26 * (1 - kk * 0.5), MOCHI, 0.5 * (1 - kk)),
  );
}

// ───────────── Glacelle · Black Ice: a sheet of glassy ice ─────────────
const ICE = 0x1d3550;
const RIME = 0xd8f4ff;
/** Where the ice will spread: its real area, frosting over. */
function iceWindup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  aimX: number,
  aimY: number,
  _color: number,
  k: number,
) {
  const fx = fxFor(g.scene),
    d = Math.min(a.range, Math.hypot(aimX - x, aimY - y)),
    tx = x + Math.cos(angle) * d,
    ty = y + Math.sin(angle) * d;
  fx.floorSolid
    .fillStyle(ICE, 0.08 + k * 0.14)
    .fillEllipse(tx, ty, a.radius * 2 * k, a.radius * 2 * SQ * k);
  fx.floor
    .lineStyle(2, RIME, 0.3 + k * 0.5)
    .strokeEllipse(tx, ty, a.radius * 2, a.radius * 2 * SQ);
}
/**
 * The ice: a dark glassy sheet over its real area with a frosted rim, a
 * few cracks and the sky's light gliding across it. Cheap: floor shapes and
 * a rare glint, no glows.
 */
function blackIce(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    r = z.radius,
    k = lifeOf(z, progress),
    grow = Math.min(1, k * 8),
    fade = k > 0.85 ? (1 - k) / 0.15 : 1;
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(ICE, 0.42 * grow * fade)
      .fillEllipse(z.x, z.y, r * 2 * grow, r * 2 * SQ * grow);
    fx.floor
      .lineStyle(3, RIME, 0.75 * fade)
      .strokeEllipse(z.x, z.y, r * 2 * grow, r * 2 * SQ * grow);
  });
  // A sheen sliding across: a pale band that crosses the sheet.
  const t = (now / 1400 + hash(z.id)) % 1,
    bx = z.x - r + t * r * 2,
    half = Math.sqrt(Math.max(0, 1 - ((bx - z.x) / r) ** 2)) * r * SQ;
  fx.floor
    .lineStyle(10, RIME, 0.16 * grow * fade)
    .lineBetween(bx - 14, z.y + half * 0.8, bx + 14, z.y - half * 0.8);
  // Cracks from the middle.
  for (let i = 0; i < 6; i++) {
    const ang = hash(z.id * 5 + i) * TAU,
      len = r * (0.45 + hash(z.id + i * 3) * 0.45) * grow,
      mx = z.x + Math.cos(ang + 0.2) * len * 0.5,
      my = z.y + Math.sin(ang + 0.2) * len * 0.5 * SQ;
    fx.floor
      .lineStyle(1.5, RIME, 0.5 * fade)
      .lineBetween(z.x, z.y, mx, my)
      .lineBetween(
        mx,
        my,
        z.x + Math.cos(ang) * len,
        z.y + Math.sin(ang) * len * SQ,
      );
  }
  fx.trail(`black-ice${z.id}`, 0.3, () => {
    const ang = Math.random() * TAU,
      d = Math.sqrt(Math.random()) * r * 0.85;
    fx.burst({
      x: z.x + Math.cos(ang) * d,
      y: z.y + Math.sin(ang) * d * SQ,
      z: 2,
      count: 1,
      kind: "spark",
      color: [WHITE, RIME],
      speed: [0, 10],
      up: [10, 30],
      life: [0.3, 0.5],
      size: [1, 1.6],
      grav: 0,
    });
  });
}

export const revolutionKit: FxKit = {
  zone: {
    "riptide-wave": RIPTIDE_WAVE.zone,
    thunderstorm: THUNDERSTORM.zone,
    "wraith-hunt": WRAITH_HUNT.zone,
    "radiant-flare": RADIANT_FLARE.lure,
    overgrowth: garden,
    "black-ice": blackIce,
  },
  windup: {
    "riptide-wave": RIPTIDE_WAVE.windup,
    thunderstorm: THUNDERSTORM.windup,
    "wraith-hunt": WRAITH_HUNT.windup,
    "radiant-flare": RADIANT_FLARE.windup,
    "chestnut-storm": creepWindup,
    overgrowth: gardenWindup,
    "black-ice": iceWindup,
  },
  cast: {
    "river-dash": riverDash,
    "riptide-wave": RIPTIDE_WAVE.cast,
    thunderstorm: THUNDERSTORM.cast,
    "wraith-hunt": WRAITH_HUNT.cast,
    "radiant-flare": RADIANT_FLARE.cast,
  },
  impact: {
    "riptide-wave": RIPTIDE_WAVE.impact,
    "wraith-hunt": WRAITH_HUNT.impact,
    "radiant-flare": RADIANT_FLARE.burst,
    overgrowth: gardenSnap,
    "sticky-mochi": mochiSplat,
  },
  projectile: { "sticky-mochi": stickyMochi },
  beam: {},
};
