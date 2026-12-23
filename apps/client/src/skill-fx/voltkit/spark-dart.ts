import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { shotLayer } from "../../fx-bits/aimed";
import { landmark } from "../../fx-bits/landmarks";
import { hash, TAU, type Follow, type G, type Shot } from "../../fx-kits";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { boltTones, currentLine, drawCurrent } from "../../fx-bits/current";
import type { Pt } from "../../ultimate-fx/lightning";
import type { MoveFx } from "../move";
import { cutBolt } from "./bolt";

/**
 * Voltkit · Spark Dart: a small cut bolt flicked off the tail, turning over as
 * it flies, white-hot down its middle and a bright streak behind it. It snaps
 * on what it meets and the bits drop to the floor.
 */
const LONG = 46,
  WIDE = 25,
  /** How far the streak reaches back. */
  STREAK = 112;

/** The light it leaves in the air: gold round white, to a point and to
 * nothing. Solid, so it shows on a light court as on a dark one. */
function streak(
  fx: Fx,
  g: G,
  head: Pt,
  angle: number,
  long: number,
  color: number,
) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)],
    parts = fx.lavish ? 5 : 3;
  for (const [wide, tone, strength] of [
    [11, color, 0.75],
    [4.6, 0xffffff, 0.95],
  ] as const)
    for (let i = 0; i < parts; i++) {
      const ring = (k: number, side: number) => ({
          x: head.x - cos * long * k - sin * side * (wide / 2) * (1 - k),
          y: head.y - sin * long * k + cos * side * (wide / 2) * (1 - k),
        }),
        [near, far] = [i / parts, (i + 1) / parts];
      g.fillStyle(tone, strength * (1 - near) ** 1.4).fillPoints(
        [ring(near, 1), ring(far, 1), ring(far, -1), ring(near, -1)],
        true,
      );
    }
}

/** The flick: static jumps off the tip of the tail. */
export function flick(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = boltTones(color);
  shot(130, (k) => {
    const me = at?.() ?? { x, y },
      tip = landmark(at, "voltkit", "tail") ?? me,
      away = tip.x < me.x ? -1 : 1,
      out = 5 + 9 * k;
    cutBolt(
      fx.solid,
      {
        x: tip.x + away * out,
        y: tip.y - out,
        angle: away < 0 ? -2.3 : -0.85,
        long: 15,
        wide: 8,
      },
      tones,
      fadeInOut(k, 0.12, 0.5),
    );
  });
}

function dart(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    layer = shotLayer(fx, pr),
    angle = Math.atan2(pr.vy, pr.vx),
    // It turns over on its long axis: its width goes round, never to nothing.
    turn = Math.cos(now / 62 + pr.id * 1.9),
    wide =
      WIDE * (fx.reduced ? 1 : Math.sign(turn) * (0.4 + 0.6 * Math.abs(turn))),
    x = pr.x - Math.cos(angle) * LONG * 0.3,
    y = pr.y - Math.sin(angle) * LONG * 0.3,
    flown = pr.ability.range - pr.remaining;
  fx.floorSolid
    .fillStyle(0x17132b, 0.2)
    .fillEllipse(x, pr.y + WORLD_ART.fighterFeet, LONG * 0.7, 7, 12);
  streak(fx, layer, { x, y }, angle, Math.min(STREAK, flown), pr.color);
  fx.glow(x, y, 24, pr.color, 0.5);
  cutBolt(
    layer,
    { x, y, angle, long: LONG, wide, heart: 0.95 },
    boltTones(pr.color),
  );
  if (fx.lavish)
    fx.trail(`dart${pr.id}`, 0.06, () =>
      fx.burst({
        x: x - Math.cos(angle) * LONG * 0.5,
        y,
        count: 1,
        kind: "spark",
        color: pr.color,
        angle: angle + Math.PI,
        spread: 0.5,
        speed: [30, 90],
        life: [0.12, 0.22],
        size: [0.9, 1.4],
      }),
    );
}

/** Snapped: three bits of it hop off and drop to the floor. */
function snap(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = boltTones(color),
    seed = x * 0.7 + y,
    drop = WORLD_ART.fighterFeet;
  shot(340, (k) => {
    fx.glow(x, y, 24, color, 0.8 * fadeInOut(k, 0.08, 0.35));
    for (let i = 0; i < 3; i++) {
      const way = ((i + 0.6 * hash(seed + i)) / 3) * TAU,
        out = 7 + 20 * (1 - (1 - k) ** 2),
        high = 34 * k * (1 - 1.9 * k),
        lies = Math.min(drop, -high);
      cutBolt(
        fx.solid,
        {
          x: x + Math.cos(way) * out,
          y: y + Math.sin(way) * out * 0.5 + lies,
          angle: way + (2 + 3 * hash(seed + i * 3)) * k,
          long: 16,
          wide: 10,
        },
        tones,
        1 - smoothstep(0.6, 1, k),
      );
    }
  });
}

/** A single thread of it runs over whoever it stings, below the face. */
function sting(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = boltTones(color),
    side = hash(x + y) < 0.5 ? -1 : 1;
  shot(170, (k) => {
    const me = at?.() ?? { x, y };
    drawCurrent(
      fx.solid,
      currentLine(
        { x: me.x - side * 17, y: me.y - 2 },
        { x: me.x + side * 17, y: me.y + 12 },
        { now: k * 170, seed: x, step: 11, stray: 5 },
      ),
      2.2,
      tones,
      fadeInOut(k, 0.15, 0.6),
    );
  });
}

export const sparkDart: MoveFx = {
  cast: flick,
  projectile: dart,
  impact: snap,
  hit: sting,
};
