import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import {
  alongLegs,
  headingAt,
  onward,
  type DashLeg,
} from "../../battle/dash-path";
import { chargeRun, startCharge, stopCharge } from "../../fx-bits/charges";
import { dust, rocks } from "../../fx-bits/earth";
import { RUN_LATE } from "../../fx-bits/run";
import { heap, soilOf, tuft, turfOf } from "../../fx-bits/soil";
import { roughStone, type StoneTones } from "../../fx-bits/stone";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, ease, hash, type Follow, type Shot } from "../../fx-kits";
import { clamp01, pop } from "../../skins/fx-timing";
import { SQ, onRing } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";

/**
 * Burrow Rush: "Charge toward your aim." Wombolder pushes along just under the
 * floor: a mole's ridge of loose clods heaves up behind it and slumps back.
 * Where it hits, the earth it was pushing goes up in one bank.
 */
const FEET = WORLD_ART.fighterFeet;
/** A heap of the ridge every so many pixels. */
const STEP = 19;
/** How far to each side of a corner the ridge turns in. */
const TURNS = 28;
/** A stretch of the ridge lies this long before it has slumped (seconds). */
const LIES = 0.75;
/** The bank thrown up by the hit lasts this long (ms). */
const BANK = 480;

/** The floor `gone` px along its way, and the way it goes there. */
function floorAt(legs: readonly DashLeg[], gone: number) {
  const { x, y } = alongLegs(legs, gone) ?? legs[0].from,
    angle = headingAt(legs, gone, TURNS);
  return {
    x,
    y: y + FEET - 5,
    angle,
    cos: Math.cos(angle),
    sin: Math.sin(angle),
  };
}

/** The ridge up to `head`: each heap as old as the time since it was made. */
function ridge(
  fx: Fx,
  legs: readonly DashLeg[],
  made: number[],
  now: number,
  tones: StoneTones,
  turf: number,
) {
  const order = made.map((_, i) => i);
  // The further back first, so each leans on the one behind it.
  if (alongLegs(legs, Infinity)!.y < legs[0].from.y) order.reverse();
  for (const i of order) {
    const age = now - made[i],
      left = 1 - smoothstep(0.5, 1, age / LIES);
    if (left <= 0) continue;
    const from = floorAt(legs, i * STEP),
      { cos, sin } = from,
      side = (hash(i * 3) - 0.5) * 9,
      p = { x: from.x - sin * side, y: from.y + cos * side * SQ },
      up = fx.reduced ? 1 : pop(clamp01(age / 0.07)),
      h = (9 + 5 * hash(i * 7)) * Math.min(1, 0.4 + i * 0.25) * up;
    heap(
      fx.floorSolid,
      p,
      32 + 8 * hash(i * 5),
      h * (1 - 0.5 * smoothstep(0.2, 1, age / LIES)),
      cos * 4,
      i * 3,
      left,
      tones,
    );
    // The grass it broke through, on every other heap.
    if (i % 2)
      tuft(
        fx.floorSolid,
        { x: p.x, y: p.y - h * 0.9 },
        8 * up,
        cos * 3,
        turf,
        left,
      );
    // Clods that rolled off it to one side.
    const o = i % 2 ? 19 : -19;
    roughStone(
      fx.floorSolid,
      p.x - sin * o,
      p.y + cos * o * SQ + 2,
      2.4 + 2.4 * hash(i * 11),
      i,
      tones,
      { sides: 5, seed: i, alpha: left * up },
    );
  }
}

function burrow(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  follow?: Follow,
) {
  const fx = fxFor(scene),
    tones = soilOf(color),
    turf = turfOf(color),
    charge = startCharge(scene, a, x, y, angle),
    run = chargeRun(charge, a, follow),
    // The earth it pushes goes on a little ahead of it.
    way = onward(charge.legs, 14),
    lasts = a.range / Math.max(1, a.speed) + RUN_LATE + LIES,
    from = floorAt(way, 0),
    made: number[] = [],
    back = { angle: angle + Math.PI, spread: 0.8 };
  // Thrown from the floor it goes into, not from its middle.
  rocks(fx, from.x, from.y, 7, [100, 240], [120, 280], {
    ...back,
    size: [2.2, 4.5],
  });
  dust(fx, from.x, from.y, 4, [60, 170], { ...back, size: [9, 15] });
  shot(lasts * 1000, (k) => {
    const t = k * lasts,
      { head, after } = run(t);
    while (made.length * STEP <= head - 12) made.push(t);
    ridge(fx, way, made, t, tones, turf);
    if (after > 0 || fx.reduced) return;
    // Breaking up round its front.
    const nose = floorAt(way, head + 14);
    for (const [i, turn] of [-0.9, 0.9, 0].entries()) {
      const p = onRing(nose.x, nose.y, 14, nose.angle + turn);
      heap(
        fx.stand(p.y),
        p,
        30,
        13 + 3 * Math.sin(t * 60 + i * 2),
        nose.cos * 7,
        i * 9,
        1,
        tones,
      );
    }
    fx.trail(`br${charge.born}`, 0.04, () =>
      rocks(fx, nose.x, nose.y, 1, [50, 150], [110, 240], {
        angle: nose.angle + Math.PI,
        spread: 1.3,
        size: [2, 3.6],
      }),
    );
  });
}

/** The hit: the earth it pushed goes up in a bank and falls back in clods. */
function bank(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const way = stopCharge(scene, a, x, y) ?? 0,
    fx = fxFor(scene),
    tones = soilOf(color),
    turf = turfOf(color),
    foot = y + FEET - 2,
    clods = Array.from({ length: fx.lavish ? 7 : 4 }, (_, i) => ({
      a: way + (hash(i * 3) - 0.5) * 2.6,
      out: 40 + 34 * hash(i * 5),
      up: 20 + 26 * hash(i * 7),
      r: 3.4 + 3.6 * hash(i * 9),
    }));
  rocks(fx, x, foot, 8, [110, 280], [130, 320], { size: [2.4, 5] });
  dust(fx, x, foot - 6, 6, [90, 200], { size: [11, 18] });
  fx.shake(150, 0.005);
  shot(fx.reduced ? 260 : BANK, (k) => {
    const ms = k * BANK,
      fade = 1 - smoothstep(0.5, 1, k),
      up = fx.reduced
        ? 0.7
        : pop(clamp01(ms / 60)) * (1 - 0.7 * smoothstep(0.2, 0.9, k));
    // Low and to the sides of whoever was hit: its middle never hides a face.
    for (let i = 0; i < 5; i++) {
      const t = i / 2 - 1,
        p = onRing(x, foot, 32 + 12 * ease(k), way + t * 1.5);
      heap(
        fx.stand(p.y),
        p,
        36,
        (10 + 14 * Math.abs(t)) * up,
        Math.cos(way + t) * 9,
        i * 7,
        fade,
        tones,
      );
      // Its two ends still have their grass on.
      if (Math.abs(t) > 0.4)
        tuft(
          fx.stand(p.y),
          {
            x: p.x + Math.cos(way + t) * 9,
            y: p.y - (10 + 14 * Math.abs(t)) * up,
          },
          10 * up,
          Math.cos(way + t) * 4,
          turf,
          fade,
        );
    }
    const t = clamp01((k * BANK) / 300);
    clods.forEach((c, i) => {
      const p = onRing(x, foot, 24 + c.out * ease(t), c.a),
        up = Math.sin(t * Math.PI) * c.up;
      roughStone(
        fx.stand(p.y, { x: p.x, up }),
        p.x,
        p.y - c.r * 0.6 - up,
        c.r,
        (i + ease(t) * 1.2) * TAU * 0.4,
        tones,
        { sides: 6, seed: i, alpha: fade },
      );
    });
  });
}

export const burrowRush: MoveFx = {
  cast: burrow,
  impact: bank,
  hit: drawnByImpact,
};
