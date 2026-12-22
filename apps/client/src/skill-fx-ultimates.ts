import { fxFor } from "./fx-engine";
import { TAU, ease, hash, skyOver, type FxKit } from "./fx-kits";
/**
 * Ultimate set pieces, layered on top of each fighter's kit. Every ultimate
 * gets a screen-wide "moment" and a signature beat of its own. Hit areas are
 * unchanged: every size still comes from the ability.
 */
const WHITE = 0xffffff;
const SQ = 0.82;
type CastFn = NonNullable<FxKit["cast"]>[string];
type ZoneFn = NonNullable<FxKit["zone"]>[string];
const then =
  <A extends unknown[]>(
    base: ((...a: A) => void) | undefined,
    extra: (...a: A) => void,
  ) =>
  (...a: A) => {
    base?.(...a);
    extra(...a);
  };

// ───────────── Cindrake · Sunfire Pillar: sun sigil, sunbeam, molten pool ─────────────
const sunfire: ZoneFn = (g, z, progress, now) => {
  const fx = fxFor(g.scene),
    a = z.ability,
    r = z.radius,
    c = z.color,
    strikeAt = (a.tickDelay ?? 0.35) / a.duration,
    // Where the sun breaks through, kept on screen.
    sun = skyOver(g.scene, z.y, 300, 150);
  if (progress < strikeAt) {
    // The sun sigil fills with heat like a gauge; rays turn faster as it charges.
    const k = progress / strikeAt;
    fx.floor
      .fillStyle(0xff7a2a, 0.25 + k * 0.3)
      .fillEllipse(z.x, z.y, r * 1.6 * k, r * 1.6 * SQ * k);
    for (let i = 0; i < 8; i++) {
      const ang = (i * TAU) / 8 - now / (400 - k * 250),
        p1 = {
          x: z.x + Math.cos(ang - 0.12) * r * 0.55,
          y: z.y + Math.sin(ang - 0.12) * r * 0.55 * SQ,
        },
        p2 = {
          x: z.x + Math.cos(ang + 0.12) * r * 0.55,
          y: z.y + Math.sin(ang + 0.12) * r * 0.55 * SQ,
        },
        tip = {
          x: z.x + Math.cos(ang) * r * (0.85 + k * 0.1),
          y: z.y + Math.sin(ang) * r * (0.85 + k * 0.1) * SQ,
        };
      fx.floor
        .fillStyle(0xffc65a, 0.35 + k * 0.5)
        .fillTriangle(p1.x, p1.y, p2.x, p2.y, tip.x, tip.y);
    }
    // A thin shaft of sunlight starts to break through overhead.
    fx.glow(z.x, sun, 30 + k * 30, 0xfff4c8, 0.15 + k * 0.35, false, 9);
    if (fx.lavish) {
      // Sunlight gathers: rays slant in from the sky onto the sigil, closer
      // and brighter as it charges.
      for (let i = 0; i < 7; i++) {
        const t = (i - 3) / 3,
          spread = r * (2.4 - k * 1.6);
        fx.g
          .lineStyle(
            2 + k * 3,
            0xffd27a,
            (0.12 + k * 0.4) * (1 - Math.abs(t) * 0.4),
          )
          .lineBetween(
            z.x + t * spread,
            z.y - 420,
            z.x + t * r * 0.25,
            z.y - 10,
          );
      }
      // The sun's ring overhead, turning, tightening onto the shaft.
      const ringR = 70 - k * 30;
      fx.g
        .lineStyle(3, 0xffe9a8, 0.25 + k * 0.5)
        .strokeEllipse(z.x, sun, ringR * 2, ringR * 0.8);
      for (let i = 0; i < 6; i++) {
        const a = now / 300 + (i * TAU) / 6;
        fx.g.lineBetween(
          z.x + Math.cos(a) * ringR,
          sun + Math.sin(a) * ringR * 0.4,
          z.x + Math.cos(a) * (ringR + 22),
          sun + Math.sin(a) * (ringR + 22) * 0.4,
        );
      }
    }
    return;
  }
  const k = (progress - strikeAt) / (1 - strikeAt);
  fx.trail(`ult-sun${z.id}`, 999, () => {
    fx.ultimate(c, 900);
    fx.decal({ kind: "molten", x: z.x, y: z.y, r: r * 0.7, color: c, life: 5 });
    fx.shake(260, 0.008);
    // Fire erupts in a ring around the strike, and embers fountain up.
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      fx.burst({
        x: z.x + Math.cos(a) * r * 0.95,
        y: z.y + Math.sin(a) * r * 0.95 * SQ,
        z: 6,
        count: 3,
        kind: "flame",
        dotCore: true,
        shareGlow: 3,
        color: c,
        speed: [10, 40],
        up: [220, 420],
        life: [0.35, 0.6],
        size: [7, 11],
        drag: 1.6,
      });
    }
    fx.burst({
      x: z.x,
      y: z.y,
      z: 20,
      count: 30,
      kind: "ember",
      color: [0xffd27a, c, WHITE],
      speed: [40, r * 1.6],
      up: [260, 560],
      life: [0.8, 1.5],
      size: [1, 2],
      grav: 260,
      drag: 1.1,
    });
  });
  if (fx.lavish && k < 0.45) {
    // Tongues of fire race out over the ground from the strike.
    const t = k / 0.45,
      reach = r * (0.9 + ease(t) * 1.1);
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12 + hash(z.id + i) * 0.3,
        w = 0.09,
        len = reach * (0.75 + hash(z.id * 7 + i) * 0.35);
      fx.floor
        .fillStyle(i % 2 ? 0xffc65a : c, 0.65 * (1 - t))
        .fillTriangle(
          z.x + Math.cos(a - w) * r * 0.5,
          z.y + Math.sin(a - w) * r * 0.5 * SQ,
          z.x + Math.cos(a + w) * r * 0.5,
          z.y + Math.sin(a + w) * r * 0.5 * SQ,
          z.x + Math.cos(a) * len,
          z.y + Math.sin(a) * len * SQ,
        );
    }
    // A wide ring of white-gold heat, past the pillar's own.
    fx.shockwave(z.x, z.y, r * (1.2 + ease(t) * 1.3), t, 0xffe9a8, 8);
  }
  // The sunbeam slams down: a blinding white core for the first beat.
  if (k < 0.3) {
    const b = 1 - k / 0.3;
    fx.glow(z.x, z.y - 320, r * 0.5, 0xfff4c8, 0.95 * b, false, 7);
    fx.glow(z.x, z.y - 10, r * 1.15, WHITE, 0.7 * b);
    // The sun's corona flares where the beam leaves the sky.
    if (fx.lavish)
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10 + now / 500,
          inner = r * 0.45,
          outer = r * (0.9 + b * 0.5);
        fx.g
          .lineStyle(3, 0xfff4c8, 0.75 * b)
          .lineBetween(
            z.x + Math.cos(a) * inner,
            sun + Math.sin(a) * inner * 0.5,
            z.x + Math.cos(a) * outer,
            sun + Math.sin(a) * outer * 0.5,
          );
      }
  }
  // Heat shimmer rings lifting off the molten ground.
  for (let i = 0; i < 3; i++) {
    const t = (k * 1.6 + i / 3) % 1;
    fx.g
      .lineStyle(2, 0xffd27a, 0.5 * (1 - t))
      .strokeEllipse(
        z.x,
        z.y - 20 - t * 110,
        r * (1.1 - t * 0.4) * 2,
        r * (1.1 - t * 0.4) * 2 * 0.35,
      );
  }
};

// ───────────── Auralynx · Crystal Cage: the screen flashes crystal ─────────────
// (The spires themselves are the zone, drawn for as long as the cage stands.)
const cage: CastFn = (scene, a, x, y, _angle, color) => {
  const fx = fxFor(scene),
    r = a.radius;
  fx.ultimate(color);
  for (let i = 0; i < 12; i++) {
    const ang = (i * TAU) / 12;
    fx.burst({
      x: x + Math.cos(ang) * r,
      y: y + Math.sin(ang) * r * SQ,
      z: 30,
      count: 6,
      kind: "mote",
      color: [0xffffff, color, 0xdff4ff],
      speed: [20, 90],
      up: [40, 140],
      life: [0.5, 1],
      size: [1, 2.2],
      drag: 2,
    });
  }
};

// ───────────── Mystowl · Mind Maze: the great eye, weightless debris ─────────────

// ───────────── Second pass: the physical side of every older ultimate ─────────────
// Each set piece above gets what it would really throw about: debris that
// falls and bounces, smoke and dust that roll and settle, marks left on the
// floor, things pulled in or blown away.
const ring = (n: number, f: (a: number, i: number) => void) => {
  for (let i = 0; i < n; i++) f((i / n) * TAU, i);
};
/** Chestnut Storm: when it lands, shells shatter, fires flare, smoke columns. */
const stormPhysics: ZoneFn = (g, z, progress) => {
  const fx = fxFor(g.scene),
    a = z.ability,
    r = z.radius,
    strikeAt = (a.tickDelay ?? 0.35) / a.duration,
    // A creeping storm's five blasts each throw a little.
    creep = !!a.creep;
  if (progress < strikeAt) return;
  fx.trail(`cs-land${z.id}`, 999, () => {
    ring(creep ? 3 : 7, (aa, i) => {
      const d = r * (0.25 + hash(i * 3 + z.id) * 0.6),
        px = z.x + Math.cos(aa + i) * d,
        py = z.y + Math.sin(aa + i) * d * SQ;
      fx.burst({
        x: px,
        y: py,
        z: 8,
        count: creep ? 3 : 6,
        kind: "debris",
        color: [0x7a4a24, 0x4a2c14, 0xc98b4a],
        speed: [60, 200],
        up: [200, 420],
        life: [0.6, 1],
        size: [2, 3.6],
        grav: 1100,
        bounce: 0.35,
      });
      fx.burst({
        x: px,
        y: py,
        z: 10,
        count: creep ? 3 : 5,
        kind: "flame",
        dotCore: true,
        shareGlow: 2,
        color: [0xff8a3d, 0xffd76a],
        speed: [20, 80],
        up: [40, 120],
        life: [0.3, 0.6],
        size: [8, 13],
        drag: 3,
      });
    });
    fx.shake(260, 0.008);
  });
  fx.trail(`cs-smoke${z.id}`, creep ? 0.3 : 0.1, () => {
    const aa = Math.random() * TAU,
      d = Math.random() * r * 0.8;
    fx.burst({
      x: z.x + Math.cos(aa) * d,
      y: z.y + Math.sin(aa) * d * SQ,
      z: 30,
      count: 1,
      kind: "smoke",
      color: [0x4a4240, 0x5e5450],
      speed: [5, 25],
      up: [50, 90],
      life: [1.2, 1.8],
      size: [16, 26],
      grav: -18,
      drag: 1,
    });
  });
};
export function withUltimates(kit: Required<FxKit>): Required<FxKit> {
  const cast = { ...kit.cast },
    zone = { ...kit.zone },
    windup = { ...kit.windup },
    impact = { ...kit.impact },
    projectile = { ...kit.projectile };
  cast["crystal-cage"] = then(kit.cast["crystal-cage"], cage);
  zone["sunfire-pillar"] = then(kit.zone["sunfire-pillar"], sunfire);
  // The physical side of every older ultimate.
  zone["chestnut-storm"] = then(zone["chestnut-storm"], stormPhysics);
  return { ...kit, cast, zone, windup, impact, projectile };
}
