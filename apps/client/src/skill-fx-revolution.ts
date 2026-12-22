import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { garden, gardenSnap, gardenWindup } from "./ultimate-fx/overgrowth";
import { fxFor } from "./fx-engine";
import type { FxKit, G, Shot } from "./fx-kits";
import { CHESTNUT_STORM } from "./ultimate-fx/chestnut-storm";
import { RADIANT_FLARE } from "./ultimate-fx/radiant-flare";
import { RIPTIDE_WAVE } from "./ultimate-fx/riptide-wave";
import { THUNDERSTORM } from "./ultimate-fx/thunderstorm";
import { WRAITH_HUNT } from "./ultimate-fx/wraith-hunt";
/**
 * The skill revolution's moves (docs/skill-revolution.md): Ball
 * Lightning's zaps (Voltkit) and wave B's below. The
 * ultimates among them are in ultimate-fx/. Every size comes from the ability
 * or the zone the server sent, so what players see is what can hit them.
 */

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

export const revolutionKit: FxKit = {
  zone: {
    "riptide-wave": RIPTIDE_WAVE.zone,
    thunderstorm: THUNDERSTORM.zone,
    "wraith-hunt": WRAITH_HUNT.zone,
    "radiant-flare": RADIANT_FLARE.lure,
    overgrowth: garden,
  },
  windup: {
    "riptide-wave": RIPTIDE_WAVE.windup,
    thunderstorm: THUNDERSTORM.windup,
    "wraith-hunt": WRAITH_HUNT.windup,
    "radiant-flare": RADIANT_FLARE.windup,
    "chestnut-storm": CHESTNUT_STORM.windup,
    overgrowth: gardenWindup,
  },
  cast: {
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
