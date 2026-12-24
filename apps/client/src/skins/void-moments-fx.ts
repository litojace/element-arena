import type Phaser from "phaser";
import { smoothstep } from "../animation/fade-curves";
import { fxGroundY as groundY, groundFlat, groundRing } from "./fx-ground";
import { VOID_KNIGHTS } from "./mythic-art";
import { hexToNumber, type SkinArt } from "./skin-art";
import type { FxContext } from "./skin-fx";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { VOID_GATE, VOID_RIFT } from "./mythic-moments/void-gate";
import { SWORD_PAIR, VOID_SWORD } from "./mythic-moments/void-sword";
import type { VoidTone } from "./mythic-moments/tone";
import { DIR_B } from "./zz-direction";

/**
 * The Void Knights' signature moments, drawn over several frames (each rig
 * remembers when its moment began). All of them stay around the fighter:
 *
 *  - Entrance (every stage): a void gate opens behind the fighter, black
 *    smoke swirls into it and it seals with a rune shockwave.
 *  - Victory (every stage): a rune sword falls beside the fighter and plants
 *    itself in the ground with a shockwave, then glows and fades.
 *  - Ultimate (stage III): a rune circle flashes out on the ground and the
 *    knight's own strike lands, by its crest: a giant sword plunges in
 *    behind it (blades), lightning strikes (bolts), a pillar of black fire (flames),
 *    ice or obsidian spikes erupt (ice, crystals), the tide rings out (fins),
 *    a black sun flares (eclipse) or the ground quakes (iron).
 */
const VOID_MOMENTS = new WeakMap<
  object,
  { gate?: number; win?: number; ult?: number }
>();
const GATE = DIR_B ? VOID_RIFT : VOID_GATE,
  WIN = DIR_B ? SWORD_PAIR : VOID_SWORD;
const GATE_MS = GATE.length * 1000,
  WIN_MS = WIN.length * 1000,
  ULT_MS = 750;

/** One of the void's scenes, `k` of the way through. */
function drawScene(ctx: FxContext, scene: typeof GATE | typeof WIN, k: number, rune: number, hot: number, crest: VoidTone["crest"]) {
  scene.draw(ctx.under, ctx.x, groundY(ctx) - WORLD_ART.fighterFeet * ctx.sc, ctx.sc, k * scene.length, groundFlat(ctx), !!ctx.plain || !ctx.ambient, { rune, hot, crest });
}

/** A rune sword, tip down at (x, tipY). */
function runeSword(
  g: Phaser.GameObjects.Graphics,
  x: number,
  tipY: number,
  len: number,
  sc: number,
  color: number,
  hot: number,
  alpha: number,
) {
  const w = len * 0.07,
    guard = tipY - len * 0.72;
  g.fillStyle(color, 0.25 * alpha).fillTriangle(
    x - w * 2.4,
    guard,
    x + w * 2.4,
    guard,
    x,
    tipY + 4 * sc,
  );
  g.fillStyle(0x2c3242, alpha).fillPoints(
    [
      { x: x - w, y: guard },
      { x: x + w, y: guard },
      { x: x + w, y: tipY - len * 0.12 },
      { x, y: tipY },
      { x: x - w, y: tipY - len * 0.12 },
    ],
    true,
  );
  g.lineStyle(1.2 * sc, hot, 0.9 * alpha).lineBetween(
    x,
    guard - 2 * sc,
    x,
    tipY - len * 0.14,
  );
  g.lineStyle(3.2 * sc, 0x0a0b12, alpha).lineBetween(
    x - w * 3.2,
    guard,
    x + w * 3.2,
    guard,
  );
  g.lineStyle(1.6 * sc, 0x5a6478, alpha).lineBetween(
    x - w * 3,
    guard,
    x + w * 3,
    guard,
  );
  g.lineStyle(2.6 * sc, 0x3a2c44, alpha).lineBetween(
    x,
    guard,
    x,
    guard - len * 0.2,
  );
  g.fillStyle(color, alpha).fillCircle(x, guard - len * 0.22, 2 * sc);
}

/** A jagged bolt from (x, y0) down to (x, y1). */
function bolt(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y0: number,
  y1: number,
  sc: number,
  color: number,
  alpha: number,
) {
  const pts: { x: number; y: number }[] = [];
  const n = 6;
  for (let i = 0; i <= n; i++)
    pts.push({
      x: x + (i && i < n ? (Math.random() - 0.5) * 12 * sc : 0),
      y: y0 + ((y1 - y0) * i) / n,
    });
  g.lineStyle(5 * sc, color, 0.3 * alpha).strokePoints(pts);
  g.lineStyle(1.8 * sc, 0xffffff, alpha).strokePoints(pts);
}

export function voidMoments(ctx: FxContext, art: SkinArt, stage: number) {
  const knight = art.mythic ? VOID_KNIGHTS[art.mythic] : undefined;
  if (!knight) return;
  const { g, under, x, y, sc, now } = ctx;
  const color = art.skill ?? 0xffffff;
  const hot = hexToNumber(knight.hot);
  let m = VOID_MOMENTS.get(g);
  if (!m) VOID_MOMENTS.set(g, (m = {}));
  if (ctx.greeting) m.gate = now;
  if (ctx.celebrating) m.win = now;
  if (ctx.ultimate && stage >= 3) m.ult = now;
  const feet = groundY(ctx),
    flat = groundFlat(ctx);

  // Entrance: the void gate.
  if (m.gate !== undefined) {
    const k = (now - m.gate) / GATE_MS;
    if (k < 0 || k > 1) m.gate = undefined;
    else drawScene(ctx, GATE, k, color, hot, knight.crest);
  }

  // Victory: a rune sword planted beside the fighter.
  if (m.win !== undefined) {
    const k = (now - m.win) / WIN_MS;
    if (k < 0 || k > 1) m.win = undefined;
    else drawScene(ctx, WIN, k, color, hot, knight.crest);
  }

  // Ultimate (stage III): the rune circle and the knight's own strike.
  if (m.ult !== undefined) {
    const k = (now - m.ult) / ULT_MS;
    if (k < 0 || k > 1) {
      m.ult = undefined;
      return;
    }
    const fade = 1 - k;
    groundRing(ctx, (40 + k * 90) * sc, color, 0.8 * fade, 2.4 * sc);
    groundRing(ctx, (30 + k * 60) * sc, hot, 0.5 * fade, 1.2 * sc);
    const crest = knight.crest === "none" ? "blades" : knight.crest;
    switch (crest) {
      case "blades": {
        // A giant rune sword plunges into the ground behind the knight.
        const tipY =
          k < 0.2 ? feet - 160 * sc + (k / 0.2) * 150 * sc : feet - 10 * sc;
        runeSword(
          under,
          x,
          tipY,
          92 * sc,
          sc,
          color,
          hot,
          Math.min(1, fade * 1.6),
        );
        break;
      }
      case "bolts":
        // The bolts hold and shimmer, then fade (once an 8 Hz on-off
        // strobe: blinks fade, and a strobe that fast is a photosensitivity
        // risk).
        if (k < 0.55) {
          const lit =
            (0.7 + 0.3 * Math.sin(now / 40)) * (1 - smoothstep(0.42, 0.55, k));
          for (const dx of [-30, 0, 30])
            bolt(g, x + dx * sc, y - 110 * sc, feet, sc, color, fade * lit);
        }
        break;
      case "flames":
        for (let i = 0; i < 9; i++) {
          const t = (i - 4) / 4;
          const fx = x + t * 26 * sc,
            h =
              (70 - Math.abs(t) * 30) *
              sc *
              Math.sin(Math.min(1, k * 2.2) * Math.PI * 0.5) *
              (0.8 + 0.2 * Math.sin(now / 50 + i)),
            w = 6 * sc;
          under
            .fillStyle(color, 0.55 * fade)
            .fillTriangle(
              fx - w - 2 * sc,
              feet,
              fx + w + 2 * sc,
              feet,
              fx,
              feet - h - 6 * sc,
            );
          under
            .fillStyle(0x0c0614, 0.85 * fade)
            .fillTriangle(fx - w, feet, fx + w, feet, fx, feet - h);
        }
        break;
      case "ice":
      case "crystals": {
        const grow = Math.min(1, k / 0.25);
        const body = crest === "ice" ? 0x1d3448 : 0x14161a;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const r = 40 * sc;
          const px = x + Math.cos(a) * r,
            py = feet + Math.sin(a) * r * flat;
          const h = (18 + (i % 3) * 6) * sc * grow,
            w = 4.5 * sc;
          const layer = Math.sin(a) > 0 ? g : under;
          layer
            .fillStyle(body, fade)
            .fillTriangle(
              px - w,
              py,
              px + w,
              py,
              px + Math.cos(a) * 4 * sc,
              py - h,
            );
          layer
            .lineStyle(1.2 * sc, hot, 0.9 * fade)
            .lineBetween(
              px,
              py - 2 * sc,
              px + Math.cos(a) * 3 * sc,
              py - h + 3 * sc,
            );
        }
        break;
      }
      case "fins":
        for (let i = 0; i < 3; i++) {
          const kk = Math.max(0, k - i * 0.15) / (1 - i * 0.15);
          if (kk > 0)
            groundRing(
              ctx,
              (30 + kk * 120) * sc,
              i % 2 ? hot : color,
              0.7 * (1 - kk),
              3 * sc,
            );
        }
        if (ctx.chance(30, ctx.dt))
          ctx.emit({
            x: x + (Math.random() - 0.5) * 60 * sc,
            y: feet,
            vx: 0,
            vy: -70,
            life: 0.6,
            size: 2.4 * sc,
            color: hot,
            shape: "bubble",
          });
        break;
      case "eclipse": {
        const cy = ctx.headY - 34 * sc;
        const r = (10 + Math.min(1, k * 3) * 12) * sc;
        g.fillStyle(color, 0.3 * fade).fillCircle(x, cy, r + 8 * sc);
        for (let i = 0; i < 16; i++) {
          const a = now / 400 + (i / 16) * Math.PI * 2;
          const len = (i % 2 ? 10 : 18) * sc;
          g.lineStyle(2 * sc, color, 0.9 * fade).lineBetween(
            x + Math.cos(a) * (r + 2 * sc),
            cy + Math.sin(a) * (r + 2 * sc),
            x + Math.cos(a) * (r + len),
            cy + Math.sin(a) * (r + len),
          );
        }
        g.fillStyle(hot, fade).fillCircle(x, cy, r);
        g.fillStyle(0x07040a, fade).fillCircle(
          x + 2 * sc,
          cy - 1 * sc,
          r - 3 * sc,
        );
        break;
      }
      case "iron":
        for (let i = 0; i < 3; i++) {
          const kk = Math.max(0, k - i * 0.12) / (1 - i * 0.12);
          if (kk > 0)
            groundRing(
              ctx,
              (24 + kk * 100) * sc,
              color,
              0.8 * (1 - kk),
              3.4 * sc,
            );
        }
        // Cracks radiate across the ground.
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.3;
          const r = Math.min(1, k * 3) * 52 * sc;
          under
            .lineStyle(2.4 * sc, color, 0.9 * fade)
            .lineBetween(
              x + Math.cos(a) * 8 * sc,
              feet + Math.sin(a) * 8 * sc * flat,
              x + Math.cos(a) * r,
              feet + Math.sin(a) * r * flat,
            );
        }
        if (k < 0.1 && ctx.chance(60, ctx.dt))
          ctx.emit({
            x: x + (Math.random() - 0.5) * 50 * sc,
            y: feet,
            vx: (Math.random() - 0.5) * 80,
            vy: -160 - Math.random() * 80,
            life: 0.7,
            size: 2.6 * sc,
            color: 0x3a3a30,
            shape: "pebble",
          });
        break;
    }
  }
}
