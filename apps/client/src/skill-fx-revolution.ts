import type Phaser from "phaser";
import type { Ability, Projectile, Zone } from "@arena/shared";
import { garden, gardenSnap, gardenWindup } from "./ultimate-fx/overgrowth";
import { fxFor } from "./fx-engine";
import { TAU, hash, lifeOf, type FxKit, type G, type Shot } from "./fx-kits";
import { CHESTNUT_STORM } from "./ultimate-fx/chestnut-storm";
import { RADIANT_FLARE } from "./ultimate-fx/radiant-flare";
import { RIPTIDE_WAVE } from "./ultimate-fx/riptide-wave";
import { THUNDERSTORM } from "./ultimate-fx/thunderstorm";
import { WRAITH_HUNT } from "./ultimate-fx/wraith-hunt";
/**
 * The skill revolution's moves (docs/skill-revolution.md): River Dash
 * (Tidefin), Ball Lightning's zaps (Voltkit) and wave B's below. The
 * ultimates among them are in ultimate-fx/. Every size comes from the ability
 * or the zone the server sent, so what players see is what can hit them.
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
    "chestnut-storm": CHESTNUT_STORM.windup,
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
