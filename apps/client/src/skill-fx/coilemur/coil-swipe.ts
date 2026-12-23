import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { INK } from "../../fx-bits/current";
import { ease, hash, type Follow, type Shot } from "../../fx-kits";
import { footShade } from "../../ultimate-fx/solids";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import type { HitFx, MoveFx } from "../move";
import { COPPER, STEEL, WHITE, drawSpring } from "./hardware";

/**
 * Coilemur · Coil Swipe: its tail as a copper spring. It shoots out, whips
 * across the arc with a steel cap at its tip, and snaps back short.
 */
const LASTS = 290,
  /** Where the spring starts, clear of the body. */
  FOOT = 24;

function swipe(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    spread = Math.acos(a.arc ?? 0.3);
  shot(LASTS, (k) => {
    const me = at?.() ?? { x, y },
      sweep = fx.reduced ? 0.5 : ease(Math.min(1, k / 0.6)),
      head = angle - spread + 2 * spread * sweep,
      out = smoothstep(0, 0.16, k) * (1 - 0.72 * smoothstep(0.58, 0.95, k)),
      long = FOOT + (a.range - 10 - FOOT) * out,
      // Its tip trails while it is swung.
      lag = 0.6 * (1 - smoothstep(0.45, 0.75, k)),
      alpha = smoothstep(0, 0.08, k) * (1 - smoothstep(0.72, 1, k)),
      line = (along: number) => {
        const way = head - lag * along * along,
          d = FOOT + (long - FOOT) * along;
        return {
          x: me.x + Math.cos(way) * d,
          y: me.y - 4 + Math.sin(way) * d,
        };
      },
      tip = line(1),
      area = 1 - smoothstep(0.3, 1, k);
    fx.floorSolid
      .fillStyle(color, 0.16 * area)
      .slice(me.x, me.y, a.range, angle - spread, angle + spread)
      .fillPath();
    footShade(fx, tip.x, tip.y + WORLD_ART.fighterFeet, 13, 0.8 * alpha);
    drawSpring(fx.solid, { line, turns: 7, half: [6.5, 10], wire: 3.4 }, alpha);
    fx.solid.fillStyle(INK, alpha).fillCircle(tip.x, tip.y, 8);
    fx.solid.fillStyle(STEEL, alpha).fillCircle(tip.x, tip.y, 6.2);
    fx.solid.fillStyle(WHITE, alpha).fillCircle(tip.x - 1.8, tip.y - 2.2, 2);
  });
}

/** Boing: three copper rings jump off whoever it hits. */
const boing: HitFx = (scene, x, y, _color, shot) => {
  const fx = fxFor(scene),
    seed = Math.round(x * 3 + y * 7);
  shot(280, (k) => {
    const alpha = smoothstep(0, 0.1, k) * (1 - smoothstep(0.55, 1, k));
    for (let i = 0; i < 3; i++) {
      const way = -2.6 + i * 1.05 + 0.5 * hash(seed + i),
        far = 20 + 34 * ease(k),
        at = {
          x: x + Math.cos(way) * far,
          y: y - 8 + Math.sin(way) * far + 50 * k * k,
        },
        // They turn over as they fly.
        thin = 3 + 7 * Math.abs(Math.cos(fx.reduced ? 1 : way + k * 7));
      for (const [w, color] of [
        [5.6, INK],
        [2.6, COPPER.body],
      ] as const)
        fx.solid
          .lineStyle(w, color, alpha)
          .strokeEllipse(at.x, at.y, 13, thin, 14);
    }
  });
};

export const coilSwipe: MoveFx = { cast: swipe, hit: boing };
