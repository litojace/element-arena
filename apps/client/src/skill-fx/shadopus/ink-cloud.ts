import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import { TAU, ease, hash, type G, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import { inkPool } from "../../ultimate-fx/ink-pool";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { INK, INK_ON_FLOOR, inkDrops } from "./ink";

/**
 * Ink Cloud: a sac of ink bursts where Shadopus stood. One soft puff takes it
 * from sight, and low billows roll out over the floor and come apart. Two
 * glowing eyes open in them, blink once and shut before they go. All of that
 * lies under everyone's feet, so nobody else is hidden. It stays where it
 * burst and is the same all round, eyes too: nothing in it tells where
 * Shadopus went.
 */
const R = 78;
/** The billows are all the way out by now (ms). */
const ROLLS = 230;
/** The puff over Shadopus is gone by now (ms). */
const HIDES = 340;
/**
 * The cloud's eyes: how far from its middle to each side, and how far in front
 * of the feet. Behind them they would glow through the thin Shadopus its own
 * player and allies see standing there, as white cheeks.
 */
const EYES = { apart: 11, before: 17 };

interface Billow extends Pt {
  r: number;
  /** The way its curl points, and which way it rolls. */
  turn: number;
  spin: number;
  alpha: number;
}

/** One silhouette, then each billow's own round shape and curl on it. */
function billows(g: G, all: Billow[], lit: number) {
  for (const p of all)
    g.fillStyle(INK.edge, p.alpha).fillEllipse(
      p.x,
      p.y,
      (p.r + 2.4) * 2,
      (p.r * SQ + 2.4) * 2,
    );
  for (const p of all) {
    g.fillStyle(INK.body, p.alpha).fillEllipse(p.x, p.y, p.r * 2, p.r * 2 * SQ);
    // Light from above on its shoulder.
    g.fillStyle(lit, 0.5 * p.alpha).fillEllipse(
      p.x - p.r * 0.18,
      p.y - p.r * 0.24,
      p.r * 1.4,
      p.r * 1.1,
    );
    g.fillStyle(INK.body, p.alpha).fillEllipse(
      p.x,
      p.y + p.r * 0.04,
      p.r * 1.24,
      p.r * 0.98,
    );
    g.lineStyle(1.8, lit, 0.85 * p.alpha).strokePoints(
      Array.from({ length: 9 }, (_, i) => {
        const t = i / 8,
          s = p.turn + p.spin * t * 4.2;
        return {
          x: p.x + Math.cos(s) * p.r * 0.52 * (1 - 0.75 * t),
          y: p.y + Math.sin(s) * p.r * 0.43 * (1 - 0.75 * t),
        };
      }),
    );
  }
}

function burst(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    lasts = fx.reduced
      ? 700
      : Math.min(1300, Math.max(700, (a.statusDuration || 1.2) * 800)),
    foot = y + 17,
    lit = mixColour(INK.sheen, color, 0.35),
    // Low: fewer, bigger ones, so that they still lie against each other.
    { rim, heart, big } = fx.lavish
      ? { rim: 9, heart: 3, big: 24 }
      : { rim: 7, heart: 2, big: 29 },
    roll = (i: number, count: number, far: number, r: number) => ({
      a: ((i + 0.25 * hash(i * 7)) / count) * TAU,
      far: R * (far + 0.08 * hash(i * 3)),
      r: r * (0.9 + 0.25 * hash(i * 5)),
      curl: i % 2 ? 1 : -1,
      // They part as they fade, each at its own time.
      goes: 0.5 + 0.12 * hash(i * 13),
    }),
    // Farthest back first.
    rolls = [
      ...Array.from({ length: rim }, (_, i) => roll(i, rim, 0.66, big)),
      ...Array.from({ length: heart }, (_, i) => roll(i, heart, 0.2, big)),
    ].sort((p, q) => p.far * Math.sin(p.a) - q.far * Math.sin(q.a));
  inkDrops(fx, x, y, fx.lavish ? 12 : 6, [90, 240]);
  shot(lasts, (k) => {
    const ms = k * lasts,
      out = fx.reduced ? 1 : ease(clamp01((ms + 24) / ROLLS));
    inkPool(
      fx,
      {
        x,
        y: foot,
        r: R * 0.9,
        angle: 0,
        half: Math.PI,
        // It dries from the edge in.
        reach: out * (1 - 0.3 * smoothstep(0.5, 1, k)),
        seed: 3,
        flat: SQ,
      },
      INK_ON_FLOOR * (1 - smoothstep(0.5, 1, k)),
    );
    billows(
      fx.floorSolid,
      rolls.map((b) => {
        const gone = smoothstep(b.goes, Math.min(1, b.goes + 0.4), k),
          // They all roll round the same way, so none leaves its neighbour.
          way = b.a + k * 0.5,
          far = b.far * (out + 0.16 * gone);
        return {
          x: x + Math.cos(way) * far,
          y: foot + Math.sin(way) * far * SQ - 5,
          r: b.r * (0.35 + 0.65 * out) * (1 + 0.06 * k - 0.4 * gone),
          turn: b.a + b.curl * (k * 4 + 0.6),
          spin: b.curl,
          alpha: 0.9 * (1 - gone),
        };
      }),
      lit,
    );
    hides(ms);
    eyes(fx.floorSolid, k);
  });

  /** How wide open the cloud's eyes are at `k` of its time, 0 to 1. */
  function openAt(k: number) {
    const awake = smoothstep(0, 0.09, k) * (1 - smoothstep(0.5, 0.62, k)),
      blink = fx.reduced ? 0 : Math.max(0, 1 - Math.abs(k - 0.36) / 0.045);
    return awake * (1 - 0.9 * blink);
  }
  /** Its two eyes, where it burst: a soft glow and the bright of the eye. */
  function eyes(g: G, k: number) {
    const open = openAt(k),
      seen = smoothstep(0, 0.6, open);
    if (seen <= 0) return;
    for (const side of [-1, 1]) {
      const at = [x + side * EYES.apart, foot + EYES.before] as const;
      for (const [wide, high, share] of [
        [21, 17, 0.2],
        [16, 12.5, 0.32],
      ])
        g.fillStyle(lit, share * seen).fillEllipse(
          ...at,
          wide,
          high * (0.5 + 0.5 * open),
        );
      g.fillStyle(INK.wet, seen).fillEllipse(...at, 10, 1.5 + 6.5 * open);
      g.fillStyle(0xffffff, seen).fillEllipse(...at, 6, 0.8 + 4 * open);
    }
  }

  /** The puff Shadopus goes in, no wider than itself. */
  function hides(ms: number) {
    const k = ms / HIDES;
    if (k >= 1) return;
    const g = fx.stand(inFrontOf(y)),
      fade = 0.92 * (1 - smoothstep(0.4, 1, k)),
      grow = fx.reduced ? 1 : 0.7 + 0.3 * ease(clamp01(ms / 90));
    billows(
      g,
      [
        [-13, -8, 15],
        [13, -7, 15],
        [0, -26, 19],
      ].map(([dx, dy, r], i) => ({
        x: x + dx * grow,
        y: foot + dy * grow - 8 * k,
        r: r * grow,
        turn: i * 2 + k * 2,
        spin: i % 2 ? 1 : -1,
        alpha: fade,
      })),
      lit,
    );
  }
}

export const inkCloud: MoveFx = { cast: burst };
