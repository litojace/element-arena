import type Phaser from "phaser";
import type { Ability, Projectile, Zone } from "@arena/shared";
import { fxFor } from "./fx-engine";
import {
  TAU,
  ease,
  hash,
  skyOver,
  type FxKit,
  type G,
  type Shot,
} from "./fx-kits";
import { burstReach, flareReach, noteFlare } from "./ultimate-fx/flare-reach";
/**
 * The skill revolution's moves (docs/skill-revolution.md), wave A: River
 * Dash and the court-wide Riptide Wave (Tidefin), Ball Lightning's zaps and
 * Thunderstorm (Voltkit), Wraith Hunt (Duskveil) and the hanging Radiant
 * Flare (Lumoth). Every size comes from the ability or the zone the server
 * sent, so what players see is what can hit them. Warnings (the wave's lane,
 * the bolts' marks, the flare's pull and burst rings, the wraith itself) are
 * drawn inside `fx.essential`, so Low's glow budget never shrinks them.
 */
const WHITE = 0xffffff;
const FOAM = 0xe9fbff;
const DEEP = 0x0b5f86;
const PALE = 0xfff6c2;
const SUN = 0xfff3b0;
const GHOST = 0xc9b6ff;
const SQ = 0.82;

/**
 * How far through its life a zone is (0 → 1), from what the server sent: the
 * drawn progress is measured against the ability's duration, which a zone's
 * own life (until − born) may not match (Thunderstorm's bolts).
 */
function lifeOf(z: Zone, progress: number) {
  const life = Math.max(
    0.01,
    z.until - (z.born ?? z.until - z.ability.duration),
  );
  const left = Math.max(0, (1 - progress) * z.ability.duration);
  return Math.max(0, Math.min(1, 1 - left / life));
}
const struck = new Set<number>();
/** Run `fn` once for this zone (a bolt striking, a flare bursting). */
function onceFor(id: number, fn: () => void) {
  if (struck.has(id)) return;
  struck.add(id);
  if (struck.size > 200) struck.delete(struck.values().next().value!);
  fn();
}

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

// ───────────── Tidefin · Riptide Wave ─────────────
function waveWindup(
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
    nx = -Math.sin(angle),
    ny = Math.cos(angle),
    len = Math.min(a.range, 520) * (0.4 + k * 0.6),
    w = a.radius;
  // Its true lane, as wide as the wall of water, filling in as it charges.
  fx.floorSolid.fillStyle(color, 0.08 + k * 0.12);
  fx.floorSolid.fillPoints(
    [
      { x: x + nx * w, y: y + ny * w },
      {
        x: x + Math.cos(angle) * len + nx * w,
        y: y + Math.sin(angle) * len + ny * w,
      },
      {
        x: x + Math.cos(angle) * len - nx * w,
        y: y + Math.sin(angle) * len - ny * w,
      },
      { x: x - nx * w, y: y - ny * w },
    ],
    true,
  );
  fx.floor.lineStyle(3, FOAM, 0.3 + k * 0.5);
  fx.floor.lineBetween(x + nx * w, y + ny * w, x - nx * w, y - ny * w);
  fx.glow(x, y - 12, 30 + k * 40, color, 0.4 + k * 0.4);
  if (fx.lavish) {
    // Foam chevrons running down the lane: the way the wall will go.
    for (let i = 0; i < 4; i++) {
      const t = ((now / 700 + i / 4) % 1) * len,
        cx = x + Math.cos(angle) * t,
        cy = y + Math.sin(angle) * t,
        back = 22,
        half = w * 0.55;
      fx.floor
        .lineStyle(3, FOAM, (0.15 + k * 0.4) * (1 - t / Math.max(1, len)))
        .lineBetween(
          cx - Math.cos(angle) * back + nx * half,
          cy - Math.sin(angle) * back + ny * half,
          cx,
          cy,
        )
        .lineBetween(
          cx,
          cy,
          cx - Math.cos(angle) * back - nx * half,
          cy - Math.sin(angle) * back - ny * half,
        );
    }
  }
}
/** The wall of water: a curled crest across its whole width, at its front. */
function riptideWave(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    a = z.ability,
    w = z.radius,
    c = z.color,
    ang = z.angle ?? 0,
    cos = Math.cos(ang),
    sin = Math.sin(ang),
    nx = -sin,
    ny = cos,
    k = lifeOf(z, progress),
    front = a.range * k,
    fx0 = z.x + cos * front,
    fy0 = z.y + sin * front;
  fx.essential(() => {
    // The lane still ahead of it (it crosses the whole court): jump it.
    const ahead = Math.min(a.range - front, 360);
    if (ahead > 4) {
      fx.floorSolid.fillStyle(c, 0.12);
      fx.floorSolid.fillPoints(
        [
          { x: fx0 + nx * w, y: fy0 + ny * w },
          { x: fx0 + cos * ahead + nx * w, y: fy0 + sin * ahead + ny * w },
          { x: fx0 + cos * ahead - nx * w, y: fy0 + sin * ahead - ny * w },
          { x: fx0 - nx * w, y: fy0 - ny * w },
        ],
        true,
      );
    }
  });
  // Wet floor behind it.
  for (let i = 1; i <= 3; i++) {
    const b = i * 46;
    fx.floorSolid
      .lineStyle(18 - i * 4, c, 0.22 - i * 0.05)
      .lineBetween(
        fx0 - cos * b + nx * w,
        fy0 - sin * b + ny * w,
        fx0 - cos * b - nx * w,
        fy0 - sin * b - ny * w,
      );
  }
  const crest = (back: number, lift: number) =>
    Array.from({ length: 21 }, (_, i) => {
      const s = i / 20 - 0.5,
        bulge = Math.cos(s * Math.PI) * 14 - back,
        chop = lift > 0 ? Math.sin(s * 17 + now / 90 + z.id) * 5 : 0;
      return {
        x: fx0 + cos * bulge + nx * s * 2 * w,
        y:
          fy0 +
          sin * bulge +
          ny * s * 2 * w -
          lift * (0.6 + 0.4 * Math.cos(s * Math.PI)) -
          chop,
      };
    });
  const base = crest(46, 0),
    top = crest(0, 40 + Math.sin(now / 80) * 3);
  fx.solid
    .fillStyle(DEEP, 0.8)
    .fillPoints([...base, ...top.slice().reverse()], true);
  fx.solid
    .fillStyle(c, 0.95)
    .fillPoints([...crest(34, 8), ...crest(4, 34).reverse()], true);
  fx.solid.lineStyle(8, FOAM, 0.95).strokePoints(top, false);
  if (fx.lavish) {
    // White caps breaking along the crest, and spray flung off its lip.
    const lip = crest(-6, 52 + Math.sin(now / 70) * 4);
    fx.solid.lineStyle(4, WHITE, 0.75).strokePoints(lip, false);
    for (let i = 1; i < 20; i += 2) {
      const p = top[i],
        flick = (Math.sin(now / 60 + i * 2.3 + z.id) + 1) / 2,
        h = 10 + flick * 16;
      fx.solid
        .lineStyle(2, FOAM, 0.4 + flick * 0.4)
        .lineBetween(p.x, p.y - 4, p.x + cos * (8 + flick * 10), p.y - h);
    }
    // The undertow: streaks dragged along the floor ahead of the wall.
    for (let i = 0; i < 6; i++) {
      const s = (i + 0.5) / 6 - 0.5,
        run = ((now / 500 + hash(z.id + i)) % 1) * 90,
        sx = fx0 + nx * s * 2 * w * 0.9 + cos * (20 + run),
        sy = fy0 + ny * s * 2 * w * 0.9 + sin * (20 + run);
      fx.floor
        .lineStyle(3, FOAM, 0.35 * (1 - run / 90))
        .lineBetween(sx, sy, sx + cos * 26, sy + sin * 26);
    }
  }
  fx.glow(fx0, fy0 - 12, Math.min(w, 120), c, 0.3);
  fx.trail(`rw${z.id}`, 0.03, () => {
    const p = top[Math.floor(Math.random() * top.length)];
    fx.burst({
      x: p.x,
      y: p.y + 30,
      z: 30,
      count: 2,
      kind: "drop",
      color: [FOAM, c],
      angle: ang,
      spread: 0.8,
      speed: [40, 160],
      up: [80, 200],
      life: [0.35, 0.55],
      size: [1.4, 2.4],
      grav: 1100,
    });
  });
}
/** Slammed into a wall by the wave: a burst of spray. */
function waveSlam(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene);
  fx.burst({
    x,
    y: y + 10,
    z: 16,
    count: 26,
    kind: "drop",
    color: [color, FOAM],
    speed: [120, 380],
    up: [140, 360],
    life: [0.45, 0.8],
    size: [1.6, 3],
    grav: 1100,
  });
  fx.decal({ kind: "wet", x, y: y + 10, r: 60, color, life: 3 });
  fx.shake(160, 0.005);
  shot(fx.reduced ? 160 : 360, (k) => {
    fx.shockwave(x, y + 8, 70 * ease(k), k, FOAM, 8);
    fx.glow(x, y, 50, color, 0.5 * (1 - k));
    if (fx.lavish) {
      // A column of spray thrown up the wall, falling back.
      const h =
        90 * Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.5) * (1 - k * 0.4);
      for (let i = -3; i <= 3; i++) {
        const spread = i * 7 * (0.5 + k);
        fx.g
          .lineStyle(
            4 - Math.abs(i) * 0.5,
            i % 2 ? color : FOAM,
            0.75 * (1 - k),
          )
          .lineBetween(
            x + i * 3,
            y + 6,
            x + spread,
            y + 6 - h * (1 - Math.abs(i) * 0.1),
          );
      }
    }
  });
}
const waveCast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
  _angle,
  color,
  shot,
) => {
  const fx = fxFor(scene);
  fx.ultimate(color);
  fx.shake(220, 0.004);
  fx.burst({
    x,
    y,
    z: 10,
    count: 20,
    kind: "drop",
    color: [color, FOAM],
    speed: [80, 260],
    up: [120, 300],
    life: [0.4, 0.8],
    size: [1.6, 2.8],
    grav: 1100,
  });
  // The sea answers: a spout bursts up under Tidefin.
  fx.burst({
    x,
    y: y - 10,
    z: 20,
    count: 14,
    kind: "drop",
    color: [FOAM, WHITE, color],
    angle: -Math.PI / 2,
    spread: 0.5,
    speed: [20, 90],
    up: [360, 560],
    life: [0.5, 0.8],
    size: [1.6, 2.8],
    grav: 1100,
  });
  shot(fx.reduced ? 160 : 520, (k) => {
    fx.glow(x, y - 20, 46, FOAM, 0.55 * (1 - k));
    if (!fx.lavish) return;
    // Ripples racing out over the floor, and the spout's column.
    for (let i = 0; i < 3; i++) {
      const kk = Math.min(1, Math.max(0, k * 1.4 - i * 0.18)),
        rr = 30 + kk * 120;
      if (kk > 0 && kk < 1)
        fx.floor
          .lineStyle(4 - i, i % 2 ? color : FOAM, 0.6 * (1 - kk))
          .strokeEllipse(x, y + 8, rr * 2, rr * 2 * SQ);
    }
    const h = 120 * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * (1 - k);
    fx.g
      .fillStyle(color, 0.45 * (1 - k))
      .fillTriangle(x - 16, y, x + 16, y, x, y - h);
    fx.g.lineStyle(3, FOAM, 0.8 * (1 - k)).lineBetween(x, y, x, y - h);
  });
};

// ───────────── Voltkit · Thunderstorm ─────────────
function stormWindup(
  g: G,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  _ax: number,
  _ay: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    top = y - 60 - k * 50;
  fx.glow(x, y - 30, 26 + k * 40, color, 0.4 + k * 0.5);
  fx.glow(x, top, 18 + k * 30, PALE, 0.3 + k * 0.5);
  const seed = Math.floor(now / 50);
  fx.bolt(x, y - 30, x + (hash(seed) - 0.5) * 30, top, color, {
    width: 1.2 + k * 1.6,
    jag: 0.3,
    seed,
    alpha: 0.5 + k * 0.5,
  });
}
const stormCast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
  _angle,
  color,
  shot,
) => {
  const fx = fxFor(scene);
  fx.ultimate(color, 2200, true);
  fx.shake(200, 0.004);
  // The call to the sky: Voltkit throws a bolt straight up, crackling.
  fx.burst({
    x,
    y: y - 30,
    z: 20,
    count: 22,
    kind: "spark",
    color: [color, WHITE, PALE],
    angle: -Math.PI / 2,
    spread: 0.9,
    speed: [60, 200],
    up: [260, 520],
    life: [0.35, 0.7],
    size: [1, 1.8],
    grav: 700,
  });
  shot(fx.reduced ? 160 : 520, (k) => {
    fx.bolt(x, y - 30, x, y - 420, color, {
      width: 5 * (1 - k) + 1,
      jag: 0.2,
      branches: 3,
      seed: Math.floor(k * 8),
      alpha: 1 - k,
    });
    fx.bolt(x, y - 30, x, y - 420, WHITE, {
      width: 2 * (1 - k) + 0.5,
      jag: 0.2,
      branches: 0,
      seed: Math.floor(k * 8),
      alpha: 1 - k,
    });
    fx.glow(x, y - 30, 70, PALE, 0.75 * (1 - k));
    // A crown of arcs around Voltkit as the charge leaves it.
    if (fx.lavish && k < 0.6)
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 + k * 3,
          r = 34 + k * 46;
        fx.bolt(
          x + Math.cos(a) * 14,
          y - 24 + Math.sin(a) * 8,
          x + Math.cos(a) * r,
          y - 24 + Math.sin(a) * r * SQ,
          color,
          {
            width: 1.6,
            jag: 0.45,
            seed: i * 7 + Math.floor(k * 10),
            alpha: 1 - k / 0.6,
            depth: 3,
          },
        );
      }
  });
};
/**
 * A bolt's mark: a ring that tightens until it strikes (the warning), then
 * the strike from the sky. The storm itself (radius 0) draws nothing.
 */
function stormBolt(g: G, z: Zone, progress: number, now: number) {
  if (z.radius <= 0) return;
  const fx = fxFor(g.scene),
    a = z.ability,
    c = z.color,
    r = z.radius,
    life = Math.max(0.01, z.until - (z.born ?? z.until)),
    strikeAt = Math.min(0.99, (a.tickDelay ?? 0.55) / life),
    k = lifeOf(z, progress);
  if (k < strikeAt) {
    const kk = k / strikeAt;
    fx.essential(() => {
      fx.floorSolid
        .fillStyle(c, 0.1 + kk * 0.14)
        .fillEllipse(z.x, z.y, r * 2, r * 2 * SQ);
      fx.floor
        .lineStyle(3, c, 0.6 + kk * 0.4)
        .strokeEllipse(z.x, z.y, r * 2, r * 2 * SQ);
      fx.floor
        .lineStyle(2, PALE, 0.5 + kk * 0.5)
        .strokeEllipse(
          z.x,
          z.y,
          r * 2 * (1 - kk * 0.8),
          r * 2 * SQ * (1 - kk * 0.8),
        );
      fx.glow(z.x, z.y, r * 0.5 * (0.4 + kk), c, 0.25 + kk * 0.35, true);
      // Four ticks closing on the mark, like a sight: where it will strike.
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4 + Math.PI / 4,
          out = r * (1.05 - kk * 0.45),
          tick = r * 0.22;
        fx.floor
          .lineStyle(3, WHITE, 0.55 + kk * 0.45)
          .lineBetween(
            z.x + Math.cos(a) * out,
            z.y + Math.sin(a) * out * SQ,
            z.x + Math.cos(a) * (out - tick),
            z.y + Math.sin(a) * (out - tick) * SQ,
          );
      }
    });
    // The storm gathers over the mark: a dark cloud, lit from inside.
    if (fx.lavish)
      stormCloud(fx, z.x, skyOver(g.scene, z.y), r, c, kk, 0, now, z.id);
    return;
  }
  const kk = Math.min(1, (k - strikeAt) / Math.max(0.01, 1 - strikeAt));
  onceFor(z.id, () => {
    fx.burst({
      x: z.x,
      y: z.y,
      z: 8,
      count: 26,
      kind: "spark",
      color: [c, WHITE, PALE],
      speed: [140, 420],
      up: [80, 340],
      life: [0.3, 0.65],
      size: [1, 2],
      grav: 1000,
      bounce: 0.4,
    });
    // Charged motes hang in the air a moment after the strike.
    fx.burst({
      x: z.x,
      y: z.y - 20,
      z: 10,
      count: 10,
      kind: "mote",
      color: [c, PALE],
      speed: [30, 110],
      up: [40, 140],
      life: [0.5, 0.9],
      size: [1, 1.8],
      drag: 2.5,
    });
    fx.decal({ kind: "scorch", x: z.x, y: z.y, r: r * 0.7, color: c, life: 3 });
    fx.shake(110, 0.004);
  });
  // At High and Medium the bolt falls from its cloud, on screen.
  const sky = skyOver(g.scene, z.y),
    seed = Math.floor(now / 40),
    top = fx.lavish ? sky - 20 : z.y - 480,
    fromX = z.x + (hash(z.id) - 0.5) * 40,
    bright = 1 - kk * 0.8;
  fx.bolt(fromX, top, z.x, z.y - 6, c, {
    width: 7 * (1 - kk) + 1,
    jag: 0.18,
    branches: 3,
    seed: seed + z.id,
    alpha: bright,
  });
  fx.bolt(z.x, top, z.x, z.y - 6, WHITE, {
    width: 2.6 * (1 - kk) + 0.5,
    jag: 0.18,
    branches: 0,
    seed: seed + z.id,
    alpha: bright,
  });
  // The first instant: a white-hot flash where it lands and a column of
  // light along the bolt.
  if (kk < 0.18) {
    const f = 1 - kk / 0.18;
    fx.glow(z.x, z.y - 8, r * 0.75, WHITE, 0.85 * f);
    fx.glow(z.x, (top + z.y) / 2, 30, PALE, 0.6 * f, false, (z.y - top) / 60);
  }
  fx.glow(z.x, z.y - 10, r * 0.9, PALE, 0.8 * (1 - kk));
  fx.shockwave(z.x, z.y, r * ease(kk), kk, c, 9);
  if (fx.lavish) {
    // Twin forks split off the bolt and stab the ground beside it.
    if (kk < 0.5)
      for (const side of [-1, 1]) {
        const mid = top + (z.y - top) * 0.55;
        fx.bolt(
          z.x + side * 6,
          mid,
          z.x + side * r * 0.85,
          z.y + (hash(z.id + side) - 0.5) * r * 0.4,
          c,
          {
            width: 3 * (1 - kk / 0.5) + 0.8,
            jag: 0.3,
            branches: 1,
            seed: seed + z.id * 3 + side,
            alpha: 1 - kk / 0.5,
          },
        );
      }
    // Current runs out over the ground from where it struck.
    if (kk < 0.55)
      for (let i = 0; i < 5; i++) {
        const a = hash(z.id * 13 + i) * TAU,
          len = r * (0.5 + kk * 1.1) * (0.7 + hash(z.id + i * 5) * 0.4);
        fx.bolt(
          z.x,
          z.y,
          z.x + Math.cos(a) * len,
          z.y + Math.sin(a) * len * SQ,
          c,
          {
            width: 2.6,
            jag: 0.4,
            branches: 1,
            seed: seed + i * 11,
            alpha: 1 - kk / 0.55,
            depth: 3,
            onFloor: true,
          },
        );
      }
    // A second ring, a beat behind the first.
    if (kk > 0.15)
      fx.shockwave(
        z.x,
        z.y,
        r * 1.35 * ease((kk - 0.15) / 0.85),
        (kk - 0.15) / 0.85,
        PALE,
        5,
      );
    // The cloud above flares with the strike, then drifts apart.
    stormCloud(fx, z.x, sky, r, c, 1, kk, now, z.id);
  }
}
/**
 * The cloud a bolt falls from (High and Medium): two dark puffs over the
 * mark, flickering with light inside as it gathers (`gather` 0 → 1), and
 * flaring as the bolt drops, then thinning (`after` 0 → 1). Soft and
 * small: a little smoke cover, one glow.
 */
function stormCloud(
  fx: ReturnType<typeof fxFor>,
  x: number,
  y: number,
  r: number,
  c: number,
  gather: number,
  after: number,
  now: number,
  id: number,
) {
  const a = Math.min(1, gather * 1.6) * (1 - after);
  if (a <= 0.02) return;
  const drift = after * 18;
  fx.soft(x - r * 0.4 - drift, y, r, 0x1f1f38, 0.7 * a, 0.42);
  fx.soft(x + r * 0.45 + drift, y + 6, r * 0.9, 0x2b2b48, 0.65 * a, 0.42);
  fx.soft(x, y - 10, r * 0.8, 0x26263f, 0.6 * a, 0.4);
  // Lightning in the cloud: it flares and dies over a few frames, at
  // random, rather than switching between two levels each 70 ms.
  const flare = Math.max(
    0,
    Math.sin(now / 45 + id) * Math.sin(now / 113 + id * 2.3),
  );
  const flicker = after > 0 ? 1 - after : 0.25 + 0.75 * flare;
  fx.glow(x, y + 4, r * 0.6, c, 0.35 * a * flicker, false, 0.5);
}

// ───────────── Duskveil · Wraith Hunt ─────────────
function wraithWindup(
  g: G,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  _ax: number,
  _ay: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene);
  fx.glow(x, y - 34, 18 + k * 34, color, 0.4 + k * 0.5);
  fx.glow(x, y - 34, 8 + k * 12, GHOST, 0.6);
  fx.floorSolid
    .fillStyle(0x0b0618, 0.2 + k * 0.25)
    .fillEllipse(x, y + 8, 90 + k * 40, 40 + k * 18);
  if (fx.lavish) {
    // A summoning ring of ticks, turning and closing as it charges.
    const rr = 70 - k * 18,
      turn = now / 500;
    for (let i = 0; i < 8; i++) {
      const a = turn + (i * TAU) / 8;
      fx.floor
        .lineStyle(2, GHOST, 0.25 + k * 0.5)
        .lineBetween(
          x + Math.cos(a) * rr,
          y + 8 + Math.sin(a) * rr * 0.45,
          x + Math.cos(a + 0.25) * rr,
          y + 8 + Math.sin(a + 0.25) * rr * 0.45,
        );
    }
  }
}
const wraithCast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
  _angle,
  color,
  shot,
) => {
  const fx = fxFor(scene);
  fx.ultimate(color, 900, true);
  fx.burst({
    x,
    y: y - 30,
    z: 30,
    count: 16,
    kind: "smoke",
    color: [0x1a1030, color],
    speed: [30, 120],
    up: [20, 80],
    life: [0.6, 1.1],
    size: [8, 14],
  });
  // Souls torn loose rise around Duskveil as the wraith is called.
  fx.burst({
    x,
    y: y - 10,
    z: 10,
    count: 12,
    kind: "mote",
    color: [GHOST, 0x7dffe1],
    speed: [20, 70],
    up: [120, 260],
    life: [0.7, 1.1],
    size: [1.2, 2.2],
    drag: 1.8,
  });
  shot(fx.reduced ? 200 : 620, (k) => {
    fx.glow(x, y - 30, 40, GHOST, 0.5 * (1 - k));
    if (!fx.lavish) return;
    // A sigil burns into the floor: a ring, a star, fading.
    const rr = 54 + k * 26,
      a0 = k * 1.2,
      fade = 1 - k;
    fx.floor
      .lineStyle(3, GHOST, 0.7 * fade)
      .strokeEllipse(x, y + 8, rr * 2, rr * 2 * SQ);
    const pts = Array.from({ length: 5 }, (_, i) => {
      const a = a0 + (i * 2 * TAU) / 5 - Math.PI / 2;
      return { x: x + Math.cos(a) * rr, y: y + 8 + Math.sin(a) * rr * SQ };
    });
    fx.floor.lineStyle(2, color, 0.6 * fade).strokePoints(pts, true);
    // Wisps curling up out of it.
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5 + a0,
        bx = x + Math.cos(a) * rr * 0.8,
        by = y + 8 + Math.sin(a) * rr * 0.8 * SQ,
        h = 30 + k * 50;
      fx.g.lineStyle(2, GHOST, 0.55 * fade).strokePoints(
        [
          { x: bx, y: by },
          { x: bx + Math.sin(k * 6 + i) * 8, y: by - h * 0.5 },
          { x: bx - Math.sin(k * 6 + i) * 6, y: by - h },
        ],
        false,
      );
    }
  });
};
/** The wraith: a hooded shape trailing wisps, its eyes on its prey. */
function wraith(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    c = z.color,
    r = z.radius,
    k = lifeOf(z, progress),
    fade = k > 0.9 ? (1 - k) / 0.1 : Math.min(1, k * 6),
    bob = Math.sin(now / 160 + z.id) * 5,
    x = z.x,
    y = z.y - 30 + bob;
  fx.essential(() => {
    // Its reach on the floor: what touches it is hit.
    fx.floorSolid
      .fillStyle(0x0b0618, 0.35 * fade)
      .fillEllipse(z.x, z.y, r * 2, r * 2 * SQ);
    fx.floor
      .lineStyle(2, c, 0.6 * fade)
      .strokeEllipse(z.x, z.y, r * 2, r * 2 * SQ);
    fx.glow(x, y, r * 1.1, c, 0.35 * fade);
  });
  // Body: a hood narrowing into a ragged tail.
  const sway = Math.sin(now / 220 + z.id) * 6;
  const body = [
    { x: x - 20, y: y - 6 },
    { x: x - 14, y: y - 26 },
    { x, y: y - 34 },
    { x: x + 14, y: y - 26 },
    { x: x + 20, y: y - 6 },
    { x: x + 16 + sway, y: y + 16 },
    { x: x + 6 + sway * 1.4, y: y + 30 },
    { x: x - 2 + sway * 1.8, y: y + 22 },
    { x: x - 10 + sway * 1.4, y: y + 32 },
    { x: x - 18 + sway, y: y + 14 },
  ];
  if (fx.lavish) {
    // Afterimages: two fainter copies of the hood, drifting behind.
    for (let j = 1; j <= 2; j++) {
      const ox = Math.sin(now / 260 + z.id - j * 0.7) * 10 * j,
        oy = 6 * j;
      fx.g.lineStyle(2, GHOST, (0.32 - j * 0.1) * fade).strokePoints(
        body.map((p) => ({ x: p.x + ox, y: p.y + oy })),
        true,
      );
    }
    // Three soul flames circling it, and claws of shadow raking the floor.
    for (let i = 0; i < 3; i++) {
      const a = now / 380 + (i * TAU) / 3 + z.id,
        sx = x + Math.cos(a) * (r * 0.8),
        sy = y + 6 + Math.sin(a) * r * 0.35;
      fx.g
        .fillStyle(0x7dffe1, 0.75 * fade)
        .fillTriangle(sx - 4, sy, sx + 4, sy, sx, sy - 12)
        .fillCircle(sx, sy, 4);
    }
    for (let i = -1; i <= 1; i++) {
      const rake = (((now / 300 + i * 0.3 + z.id) % 1) + 1) % 1;
      fx.floor
        .lineStyle(3, c, 0.45 * fade * (1 - rake))
        .lineBetween(
          z.x + i * 12 - r * 0.5 * rake,
          z.y + 4 + i * 4,
          z.x + i * 12 - r * 0.5 * rake - 22,
          z.y + 10 + i * 6,
        );
    }
  }
  fx.solid.fillStyle(0x140b26, 0.82 * fade).fillPoints(body, true);
  fx.solid.lineStyle(2, GHOST, 0.7 * fade).strokePoints(body, true);
  // Eyes.
  fx.g
    .fillStyle(0x7dffe1, fade)
    .fillCircle(x - 6, y - 14, 3)
    .fillCircle(x + 6, y - 14, 3);
  fx.glow(x, y - 14, 14, 0x7dffe1, 0.5 * fade);
  fx.trail(`wr${z.id}`, 0.06, () =>
    fx.burst({
      x: x + (Math.random() - 0.5) * 20,
      y: y + 24,
      z: 20,
      count: 1,
      kind: "smoke",
      color: [0x1a1030, c],
      speed: [10, 40],
      up: [10, 30],
      life: [0.5, 0.8],
      size: [6, 10],
    }),
  );
}
/** Reaped: the wraith takes its prey. */
function reap(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene);
  fx.burst({
    x,
    y: y - 20,
    z: 20,
    count: 20,
    kind: "smoke",
    color: [0x0b0618, color],
    speed: [40, 160],
    up: [40, 140],
    life: [0.6, 1],
    size: [8, 14],
  });
  fx.shake(200, 0.005);
  fx.burst({
    x,
    y: y - 20,
    z: 20,
    count: 12,
    kind: "mote",
    color: [GHOST, 0x7dffe1, WHITE],
    speed: [60, 200],
    up: [80, 220],
    life: [0.5, 0.9],
    size: [1.2, 2.2],
    drag: 1.6,
  });
  shot(fx.reduced ? 200 : 520, (k) => {
    fx.glow(x, y - 20, 70 * (1 - k * 0.5), color, 0.7 * (1 - k));
    fx.shockwave(x, y, 90 * ease(k), k, GHOST, 8);
    if (!fx.lavish) return;
    // The scythe's sweep: a pale crescent slashing across, then gone.
    if (k < 0.45) {
      const t = k / 0.45,
        a0 = -2.6 + t * 2.2,
        pts = (rr: number) =>
          Array.from({ length: 9 }, (_, i) => {
            const a = a0 + (i / 8) * 1.6;
            return {
              x: x + Math.cos(a) * rr,
              y: y - 24 + Math.sin(a) * rr * 0.7,
            };
          });
      fx.g.lineStyle(6, GHOST, 0.85 * (1 - t)).strokePoints(pts(64), false);
      fx.g.lineStyle(2, WHITE, 0.9 * (1 - t)).strokePoints(pts(58), false);
    }
    // Spectral hands claw up from the floor round the prey.
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 + 0.3,
        bx = x + Math.cos(a) * 46,
        by = y + Math.sin(a) * 46 * SQ,
        h = 34 * Math.sin(Math.min(1, k * 2) * Math.PI);
      if (h <= 1) continue;
      fx.g
        .fillStyle(0x140b26, 0.7 * (1 - k))
        .fillTriangle(bx - 6, by, bx + 6, by, bx + Math.cos(a) * -6, by - h);
      fx.g
        .lineStyle(2, GHOST, 0.7 * (1 - k))
        .lineBetween(bx, by, bx + Math.cos(a) * -6, by - h);
    }
  });
}

// ───────────── Lumoth · Radiant Flare ─────────────
function flareWindup(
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
    d = Math.min(a.range, Math.hypot(aimX - x, aimY - y)),
    tx = x + Math.cos(angle) * d,
    ty = y + Math.sin(angle) * d;
  fx.glow(x, y - 30, 20 + k * 30, SUN, 0.4 + k * 0.5);
  // Where it will hang, and how far it will pull.
  fx.floor
    .lineStyle(2, color, 0.3 + k * 0.4)
    .strokeEllipse(tx, ty, a.radius * 2, a.radius * 2 * SQ);
  fx.floorSolid
    .fillStyle(color, 0.05 + k * 0.08)
    .fillEllipse(tx, ty, a.radius * 2, a.radius * 2 * SQ);
  if (fx.lavish) {
    // A star of light pricking open over the spot, turning as it charges.
    const turn = now / 400,
      len = 10 + k * 26;
    for (let i = 0; i < 4; i++) {
      const ang = turn + (i * Math.PI) / 2;
      fx.g
        .lineStyle(2, SUN, 0.35 + k * 0.5)
        .lineBetween(
          tx,
          ty - 70,
          tx + Math.cos(ang) * len,
          ty - 70 + Math.sin(ang) * len,
        );
    }
  }
}
const flareCast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
  angle,
  color,
  shot,
) => {
  const fx = fxFor(scene);
  fx.ultimate(SUN);
  // The flare rises from Lumoth toward where it will hang.
  shot(fx.reduced ? 120 : 260, (k) => {
    fx.glow(
      x + Math.cos(angle) * 40 * k,
      y - 30 - 40 * k,
      22,
      SUN,
      0.8 * (1 - k),
    );
  });
  if (fx.lavish)
    // Lumoth's wings throw off a ring of rays as the flare leaves them.
    shot(480, (k) => {
      const inner = 24 + k * 30,
        outer = 50 + k * 70;
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12 + k * 0.6;
        fx.g
          .lineStyle(i % 2 ? 2 : 3, i % 2 ? WHITE : SUN, 0.8 * (1 - k))
          .lineBetween(
            x + Math.cos(a) * inner,
            y - 30 + Math.sin(a) * inner * 0.7,
            x + Math.cos(a) * outer,
            y - 30 + Math.sin(a) * outer * 0.7,
          );
      }
      fx.floor
        .lineStyle(3, SUN, 0.6 * (1 - k))
        .strokeEllipse(x, y + 6, outer * 2, outer * 2 * SQ);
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
 * The hanging flare: a little sun over the spot, the ring it pulls from with
 * motes streaming in, and the burst ring brightening as it nears.
 */
function flare(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    c = z.color,
    k = lifeOf(z, progress),
    burst = flareReach(z),
    y = z.y - 70 - Math.sin(now / 300) * 4;
  noteFlare(g.scene, z);
  fx.essential(() => {
    fx.floor
      .lineStyle(2, c, 0.45)
      .strokeEllipse(z.x, z.y, z.radius * 2, z.radius * 2 * SQ);
    fx.floorSolid
      .fillStyle(SUN, 0.08 + k * 0.16)
      .fillEllipse(z.x, z.y, burst * 2, burst * 2 * SQ);
    fx.floor
      .lineStyle(3 + k * 3, SUN, 0.5 + k * 0.5)
      .strokeEllipse(z.x, z.y, burst * 2, burst * 2 * SQ);
    // Ticks on the burst ring, closing in as it nears: when it will go.
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8,
        out = burst * (1.22 - k * 0.22),
        tick = 14;
      fx.floor
        .lineStyle(3, WHITE, 0.3 + k * 0.6)
        .lineBetween(
          z.x + Math.cos(a) * out,
          z.y + Math.sin(a) * out * SQ,
          z.x + Math.cos(a) * (out - tick),
          z.y + Math.sin(a) * (out - tick) * SQ,
        );
    }
    fx.glow(z.x, y, 30 + k * 26, SUN, 0.6 + k * 0.3);
  });
  if (fx.lavish) {
    // The little sun's rays, turning, longer as it swells; a halo round it;
    // and a cone of its light on the floor.
    const turn = now / 700,
      len = 26 + k * 34;
    for (let i = 0; i < 10; i++) {
      const a = turn + (i * TAU) / 10,
        l = len * (i % 2 ? 0.6 : 1);
      fx.g
        .lineStyle(i % 2 ? 2 : 3, SUN, 0.55 + k * 0.3)
        .lineBetween(
          z.x + Math.cos(a) * 16,
          y + Math.sin(a) * 16,
          z.x + Math.cos(a) * (16 + l),
          y + Math.sin(a) * (16 + l),
        );
    }
    fx.g
      .lineStyle(2, WHITE, 0.4 + k * 0.4)
      .strokeCircle(z.x, y, 22 + Math.sin(now / 120) * 2 + k * 6);
    fx.floor
      .fillStyle(SUN, 0.07 + k * 0.06)
      .fillTriangle(z.x - 6, y, z.x + 6, y, z.x + burst * 0.5, z.y)
      .fillTriangle(z.x - 6, y, z.x + 6, y, z.x - burst * 0.5, z.y);
  }
  fx.glow(z.x, y, 12, WHITE, 0.9);
  fx.glow(z.x, z.y, burst * 0.6, c, 0.2 + k * 0.2, true);
  // Light falling from the flare to the floor.
  fx.floor.lineStyle(6, SUN, 0.18).lineBetween(z.x, y, z.x, z.y);
  // Motes drawn in from the edge of the pull.
  for (let i = 0; i < 10; i++) {
    const t = (((now / 900 + hash(i + z.id)) % 1) + 1) % 1,
      ang = hash(i * 7 + z.id) * TAU,
      d = z.radius * (1 - t);
    fx.g
      .fillStyle(i % 2 ? SUN : c, 0.8 * (1 - t * 0.5))
      .fillCircle(
        z.x + Math.cos(ang) * d,
        z.y + Math.sin(ang) * d * SQ - 8,
        2.4,
      );
  }
}
/** The flare bursts. */
function flareBurst(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = burstReach(scene, a, x, y);
  fx.burst({
    x,
    y: y - 20,
    z: 40,
    count: 40,
    kind: "mote",
    color: [SUN, WHITE, color],
    speed: [120, 420],
    up: [60, 260],
    life: [0.4, 0.9],
    size: [1.4, 2.6],
    drag: 1.6,
  });
  fx.decal({ kind: "glyph", x, y, r: r * 0.7, color, life: 3 });
  fx.shake(200, 0.005);
  shot(fx.reduced ? 220 : 560, (k) => {
    const flash = Math.max(0, 1 - k / 0.15);
    fx.glow(x, y - 30, r * 0.9, WHITE, 0.7 * flash);
    fx.glow(x, y, r, SUN, 0.5 * (1 - k), true);
    fx.shockwave(x, y, r * ease(Math.min(1, k * 1.6)), k, SUN, 12);
    if (!fx.lavish) return;
    // Rays of light fanning out over the floor, a white ring a beat behind,
    // and a starburst where the flare hung.
    if (k < 0.6) {
      const t = k / 0.6;
      for (let i = 0; i < 16; i++) {
        const a = (i * TAU) / 16 + hash(i) * 0.15,
          from = r * 0.3 * ease(t),
          to = r * (0.6 + ease(t) * 0.8) * (i % 2 ? 0.8 : 1);
        fx.floor
          .lineStyle(i % 2 ? 3 : 5, i % 2 ? WHITE : SUN, 0.7 * (1 - t))
          .lineBetween(
            x + Math.cos(a) * from,
            y + Math.sin(a) * from * SQ,
            x + Math.cos(a) * to,
            y + Math.sin(a) * to * SQ,
          );
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + t,
          l = 30 + t * 50;
        fx.g
          .lineStyle(3, WHITE, 0.85 * (1 - t))
          .lineBetween(
            x,
            y - 70,
            x + Math.cos(a) * l,
            y - 70 + Math.sin(a) * l,
          );
      }
    }
    if (k > 0.12) {
      const t = (k - 0.12) / 0.88;
      fx.shockwave(x, y, r * 1.3 * ease(t), t, WHITE, 6);
    }
  });
}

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
    "riptide-wave": riptideWave,
    thunderstorm: stormBolt,
    "wraith-hunt": wraith,
    "radiant-flare": flare,
    overgrowth: garden,
    "black-ice": blackIce,
  },
  windup: {
    "riptide-wave": waveWindup,
    thunderstorm: stormWindup,
    "wraith-hunt": wraithWindup,
    "radiant-flare": flareWindup,
    "chestnut-storm": creepWindup,
    overgrowth: gardenWindup,
    "black-ice": iceWindup,
  },
  cast: {
    "river-dash": riverDash,
    "riptide-wave": waveCast,
    thunderstorm: stormCast,
    "wraith-hunt": wraithCast,
    "radiant-flare": flareCast,
  },
  impact: {
    "riptide-wave": waveSlam,
    "wraith-hunt": reap,
    "radiant-flare": flareBurst,
    overgrowth: gardenSnap,
    "sticky-mochi": mochiSplat,
  },
  projectile: { "sticky-mochi": stickyMochi },
  beam: {},
};
