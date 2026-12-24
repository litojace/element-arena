import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { aimedLayer } from "../../fx-bits/aimed";
import { INK, currentLine } from "../../fx-bits/current";
import { liveCurrent } from "../../fx-bits/live-current";
import type { Pt } from "../../ultimate-fx/lightning";
import { ease, hash, type Follow, type G, type Shot } from "../../fx-kits";
import { footShade } from "../../ultimate-fx/solids";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import type { HitFx, MoveFx } from "../move";
import { COPPER, STEEL, WHITE, drawSpring } from "./hardware";

/**
 * Coilemur · Coil Swipe: its tail as a live copper spring. It shoots out,
 * whips across the arc, its steel cap drawing a streak of light, and springs
 * back as it fades.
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
      out = smoothstep(0, 0.16, k) * (1 - 0.4 * smoothstep(0.58, 0.95, k)),
      long = FOOT + (a.range - 10 - FOOT) * out,
      // Its tip trails while it is swung.
      lag = 0.6 * (1 - smoothstep(0.45, 0.75, k)),
      alpha = smoothstep(0, 0.08, k) * (1 - smoothstep(0.64, 1, k)),
      line = (along: number) => {
        const way = head - lag * along * along,
          d = FOOT + (long - FOOT) * along;
        return {
          x: me.x + Math.cos(way) * d,
          y: me.y - 4 + Math.sin(way) * d,
        };
      },
      tip = line(1),
      area = 1 - smoothstep(0.3, 1, k),
      g = aimedLayer(fx, me, head);
    fx.floorSolid
      .fillStyle(color, 0.16 * area)
      .slice(me.x, me.y, a.range, angle - spread, angle + spread)
      .fillPath();
    footShade(fx, tip.x, tip.y + WORLD_ART.fighterFeet, 17, 0.8 * alpha);
    if (!fx.reduced)
      streak(g, me, long, head - lag, 1.1 * lag, color, alpha * area);
    drawSpring(g, { line, turns: 7, half: [8, 13], wire: 4.4 }, alpha);
    // The current down its middle, out to the cap.
    liveCurrent(
      g,
      currentLine(line(0), tip, {
        now: fx.reduced ? 0 : k * LASTS,
        seed: 5,
        step: 16,
        stray: 5,
      }).map((p, i, all) => {
        // Bent with the spring.
        const u = i / (all.length - 1),
          on = line(u);
        return {
          x: on.x + (p.x - (line(0).x + (tip.x - line(0).x) * u)),
          y: on.y + (p.y - (line(0).y + (tip.y - line(0).y) * u)),
        };
      }),
      3.2,
      color,
      alpha,
    );
    fx.glow(tip.x, tip.y, 26, color, 0.75 * alpha);
    g.fillStyle(INK, alpha).fillCircle(tip.x, tip.y, 10.5);
    g.fillStyle(STEEL, alpha).fillCircle(tip.x, tip.y, 8.4);
    g.fillStyle(WHITE, alpha).fillCircle(tip.x - 2.2, tip.y - 2.8, 3);
  });
}

/** The light the cap draws behind it: from nothing to its own width. */
function streak(
  g: G,
  me: Pt,
  r: number,
  head: number,
  long: number,
  color: number,
  alpha: number,
) {
  const n = 9,
    at = (i: number) => {
      const way = head - long * (1 - i / n);
      return { x: me.x + Math.cos(way) * r, y: me.y - 4 + Math.sin(way) * r };
    };
  for (const [wide, tone, light] of [
    [15, color, 0.4],
    [9, color, 0.9],
    [4, WHITE, 1],
  ] as const)
    for (let i = 1; i <= n; i++) {
      const [p, q] = [at(i - 1), at(i)];
      g.lineStyle((wide * i) / n, tone, ((light * i) / n) * alpha).lineBetween(
        p.x,
        p.y,
        q.x,
        q.y,
      );
    }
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
