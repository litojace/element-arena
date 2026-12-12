import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { fxGroundY, groundFlat, groundRing, orbit } from "./fx-ground";
import {
  ELEMENT_LIGHT,
  GLAZE,
  GOLDMEND_LOOK,
  HALO_OF,
  type HaloKind,
} from "./goldmend-look";
import type { FxContext } from "./skin-fx";
import { haloAnchor } from "./modern-goldmend";
import { HEAD } from "./skin-art";

/**
 * The Goldmend Mythicals' effects (first pass, proposal), drawn like the Void
 * Knights' (skin-fx.ts): on the rig's two Graphics layers (`g` in front,
 * `under` behind the fighter), never over the face, with particles only
 * within the ambient budget (`ctx.ambient`: one or two fighters, none on
 * Low), so the core of every moment draws on every level and the extras
 * only where the budget allows (the skills' `fx.essential` / `fx.lavish`
 * split, in the rig's terms).
 *
 *  - At rest. Stage I: motes of the element's light rise off the cracks.
 *    Stage II: a ring of gold on the floor, studded with the element's
 *    light, turning slowly. Stage III: four porcelain shards orbit at chest
 *    height, catching the light.
 *  - Entrance (every stage): shards fly in from a ring and fit together on
 *    the body, the seams flash, the halo drops into place and chimes.
 *  - Victory (every stage): the halo lifts, spins and flares; gold flakes
 *    fall behind the fighter.
 *  - Ultimate (Stage III): the element's strike round the fighter (bolts,
 *    monoliths, a crescent sweep...), over a flash of the element on the
 *    floor.
 */
const ENTRANCE_MS = 1100,
  VICTORY_MS = 1400,
  ULTIMATE_MS = 950;
const MOMENTS = new WeakMap<
  object,
  { entrance?: number; victory?: number; ultimate?: number }
>();

const hex = (c: string) => Number.parseInt(c.slice(1), 16);
const GILT = hex(GLAZE.gilt),
  WHITE = hex(GLAZE.white),
  INK = hex(GLAZE.ink),
  SHADE = hex(GLAZE.shade);
const ease = (k: number) => 1 - (1 - k) * (1 - k);
const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
/** 0 → 1 over [a, b] of a moment's progress. */
const span = (k: number, a: number, b: number) => clamp01((k - a) / (b - a));

/** A porcelain shard: a white triangle with a gold edge and a lit crack. */
function shard(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  s: number,
  a: number,
  color: number,
  alpha: number,
) {
  const p = (r: number, t: number) => ({
    x: x + Math.cos(a + t) * r * s,
    y: y + Math.sin(a + t) * r * s,
  });
  const pts = [p(1.5, 0), p(1, 2.3), p(1.2, 4)];
  g.fillStyle(color, 0.25 * alpha).fillCircle(x, y, 2.4 * s);
  g.fillStyle(WHITE, alpha).fillTriangle(
    pts[0].x,
    pts[0].y,
    pts[1].x,
    pts[1].y,
    pts[2].x,
    pts[2].y,
  );
  g.lineStyle(0.9 * s, GILT, alpha).strokeTriangle(
    pts[0].x,
    pts[0].y,
    pts[1].x,
    pts[1].y,
    pts[2].x,
    pts[2].y,
  );
  g.lineStyle(0.8 * s, color, alpha).lineBetween(pts[0].x, pts[0].y, x, y);
}

/** The worn halo on screen (the rig's `mount`): its centre and half-width. */
function wornHalo(ctx: FxContext, id: CharacterId) {
  const dir = ctx.facing ?? "down";
  const a = haloAnchor(id, dir, HEAD[id][dir]);
  const p = a && ctx.mount?.("flame", a.x, a.y);
  // The rig draws an art unit at half its scale.
  return p && a
    ? { x: p.x, y: p.y, r: a.r * 0.5 * ctx.sc }
    : { x: ctx.headX, y: ctx.headY - 12 * ctx.sc, r: 11 * ctx.sc };
}

/** A ring of light only (no gold, no marks), so it never reads as a second halo. */
function lightRing(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  r: number,
  sc: number,
  color: number,
  hot: number,
  alpha: number,
) {
  if (alpha <= 0.01) return;
  g.lineStyle(5 * sc, color, 0.4 * alpha).strokeEllipse(x, y, r * 2, r * 0.6);
  g.lineStyle(1.2 * sc, hot, alpha).strokeEllipse(x, y, r * 2, r * 0.6);
}

/** A ground ring, skipped once it has faded out (no draw calls for nothing). */
const fadingRing = (
  ctx: FxContext,
  width: number,
  color: number,
  alpha: number,
  lineWidth: number,
) => {
  if (alpha > 0.01) groundRing(ctx, width, color, alpha, lineWidth);
};

/** A ground ellipse's point at angle a, r wide (screen pixels). */
const onGround = (ctx: FxContext, a: number, r: number) => ({
  x: ctx.x + Math.cos(a) * r,
  y: fxGroundY(ctx) + Math.sin(a) * r * groundFlat(ctx),
  front: Math.sin(a) > 0,
});

function idle(ctx: FxContext, color: number, hot: number, stage: number) {
  const { x, y, sc, now } = ctx;
  // Stage I and up: motes of light rise off the cracks (budgeted).
  if (ctx.ambient && ctx.chance(stage >= 3 ? 7 : 4, ctx.dt))
    ctx.emit({
      x: x + (Math.random() - 0.5) * 30 * sc,
      y: y - (4 + Math.random() * 26) * sc,
      vx: (Math.random() - 0.5) * 8,
      vy: -18 - Math.random() * 12,
      life: 1.1,
      size: (1.2 + Math.random() * 0.8) * sc,
      color: Math.random() < 0.7 ? color : hot,
      shape: "dot",
      glow: true,
      fadeIn: 0.25,
      grow: 0.4,
    });
  if (stage >= 2) {
    // A ring of gold on the floor, the element's light in its studs.
    const w = 54 * sc;
    const k = 0.5 + Math.sin(now / 700) * 0.5;
    groundRing(ctx, w, GILT, 0.55 + k * 0.2, 1.6 * sc);
    groundRing(ctx, w * 0.82, color, 0.25 + k * 0.2, 1 * sc);
    for (let i = 0; i < 8; i++) {
      const p = onGround(ctx, now / 3200 + (i / 8) * Math.PI * 2, w * 0.455);
      (p.front ? ctx.g : ctx.under)
        .fillStyle(i % 2 ? color : hot, 0.65 + k * 0.3)
        .fillCircle(p.x, p.y, 1.5 * sc);
    }
  }
  if (stage >= 3)
    // Four porcelain shards orbit at chest height, in front and behind.
    for (let i = 0; i < 4; i++) {
      const o = orbit(ctx, i, 4, 1300, 30, 9, -16);
      shard(
        o.front ? ctx.g : ctx.under,
        o.x,
        o.y,
        2.3 * sc,
        now / 400 + i,
        color,
        o.front ? 1 : 0.75,
      );
    }
}

function entrance(
  ctx: FxContext,
  k: number,
  color: number,
  hot: number,
  halo: ReturnType<typeof wornHalo>,
) {
  const { x, y, sc, under, g } = ctx;
  // 0–0.6: eight shards fly in from a ring and fit onto the body (behind it:
  // they arrive at its outline, never over the face).
  const fly = span(k, 0, 0.6);
  if (fly < 1)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const r = (1 - ease(fly)) * 64 * sc + 12 * sc;
      shard(
        under,
        x + Math.cos(a) * r,
        y - 14 * sc + Math.sin(a) * r * 0.8,
        2.6 * sc,
        a + fly * 6,
        color,
        0.4 + 0.6 * fly,
      );
    }
  // 0.55–0.8: the seams flash: a burst of the element's light behind the body.
  const flash = span(k, 0.55, 0.8);
  // One shock ring across the floor as the seams flash (as the Void Knights'
  // gate seals): a single particle, not a ring drawn line by line.
  if (k >= 0.55 && k - (ctx.dt * 1000) / ENTRANCE_MS < 0.55)
    ctx.emit({
      x,
      y: fxGroundY(ctx),
      vx: 0,
      vy: 0,
      life: 0.6,
      size: 12 * sc,
      color,
      shape: "shock",
    });
  if (flash > 0 && flash < 1) {
    const a = Math.sin(flash * Math.PI);
    under
      .fillStyle(color, 0.35 * a)
      .fillEllipse(x, y - 14 * sc, 70 * sc, 76 * sc);
    under.fillStyle(hot, 0.3 * a).fillEllipse(x, y - 14 * sc, 40 * sc, 46 * sc);
  }
  // 0.55–0.85: light comes down into the halo it wears, narrowing onto it;
  // 0.85–1: the halo chimes, a ring of light widening off it.
  const fall = span(k, 0.55, 0.85);
  if (fall > 0 && fall < 1)
    lightRing(
      g,
      halo.x,
      halo.y - (1 - ease(fall)) * 44 * sc,
      halo.r * (1.8 - 0.8 * ease(fall)),
      sc,
      color,
      hot,
      0.3 + 0.7 * fall,
    );
  const chime = span(k, 0.85, 1);
  if (chime > 0) {
    g.lineStyle(3 * sc, hot, 0.9 * (1 - chime)).strokeEllipse(
      halo.x,
      halo.y,
      halo.r * 2,
      halo.r * 0.6,
    );
    lightRing(
      g,
      halo.x,
      halo.y,
      halo.r * (1 + chime * 1.6),
      sc,
      color,
      hot,
      1 - chime,
    );
  }
  if (ctx.ambient && k > 0.55 && k < 0.65 && ctx.chance(50, ctx.dt))
    ctx.emit({
      x: x + (Math.random() - 0.5) * 40 * sc,
      y: y - 16 * sc,
      vx: (Math.random() - 0.5) * 120,
      vy: -60 - Math.random() * 80,
      life: 0.7,
      size: 1.8 * sc,
      color: hot,
      shape: "star",
      drag: 2,
      behind: true,
    });
}

function victory(
  ctx: FxContext,
  k: number,
  color: number,
  hot: number,
  halo: ReturnType<typeof wornHalo>,
) {
  const { x, y, sc, g, under } = ctx;
  // The halo it wears flares: a glow behind the head, rays fanning from the
  // ring, and its light lifting off it in two rings that rise and widen.
  const flare = Math.sin(span(k, 0.05, 0.75) * Math.PI);
  if (flare > 0) {
    under
      .fillStyle(color, 0.3 * flare)
      .fillEllipse(halo.x, halo.y, halo.r * 4, halo.r * 2.4);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + k * 1.5;
      const c = Math.cos(a),
        s0 = Math.sin(a);
      const r0 = halo.r * 1.1,
        r1 = halo.r * (1.5 + (i % 2) * 0.7) * flare;
      under
        .lineStyle(2.4 * sc, color, 0.5 * flare)
        .lineBetween(
          halo.x + c * r0,
          halo.y + s0 * r0 * 0.45,
          halo.x + c * (r0 + r1),
          halo.y + s0 * (r0 + r1) * 0.45,
        );
      under
        .lineStyle(0.9 * sc, hot, 0.9 * flare)
        .lineBetween(
          halo.x + c * r0,
          halo.y + s0 * r0 * 0.45,
          halo.x + c * (r0 + r1 * 0.8),
          halo.y + s0 * (r0 + r1 * 0.8) * 0.45,
        );
    }
    g.lineStyle(2.6 * sc, hot, 0.8 * flare).strokeEllipse(
      halo.x,
      halo.y,
      halo.r * 2,
      halo.r * 0.6,
    );
  }
  for (const delay of [0, 0.25]) {
    const lift = span(k, 0.1 + delay, 0.75 + delay);
    if (lift > 0 && lift < 1)
      lightRing(
        g,
        halo.x,
        halo.y - ease(lift) * 34 * sc,
        halo.r * (1 + lift * 0.9),
        sc,
        color,
        hot,
        1 - lift,
      );
  }
  // Gold flakes fall behind the fighter (budgeted).
  if (ctx.ambient && k > 0.3 && k < 0.85 && ctx.chance(26, ctx.dt))
    ctx.emit({
      x: x + (Math.random() - 0.5) * 70 * sc,
      y: y - 70 * sc,
      vx: (Math.random() - 0.5) * 10,
      vy: 30 + Math.random() * 20,
      life: 1.2,
      size: 2 * sc,
      color: Math.random() < 0.6 ? GILT : hot,
      shape: "confetti",
      spin: 6,
      sway: 4,
      behind: true,
      fadeIn: 0.15,
    });
}

/** A jagged bolt from the sky to (x, y1). */
function bolt(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y0: number,
  y1: number,
  sc: number,
  color: number,
  hot: number,
  alpha: number,
  seed: number,
) {
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= 6; i++)
    pts.push({
      x: x + (i && i < 6 ? Math.sin(seed * 13 + i * 2.7) * 6 * sc : 0),
      y: y0 + ((y1 - y0) * i) / 6,
    });
  g.lineStyle(5 * sc, color, 0.35 * alpha).strokePoints(pts);
  g.lineStyle(1.8 * sc, hot, alpha).strokePoints(pts);
}

/** A porcelain monolith rising out of the floor at (x, y), h tall when risen. */
function monolith(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  sc: number,
  color: number,
  alpha: number,
) {
  g.fillStyle(WHITE, alpha).fillPoints(
    [
      { x: x - w, y },
      { x: x - w * 0.7, y: y - h },
      { x, y: y - h - w * 0.6 },
      { x: x + w * 0.7, y: y - h },
      { x: x + w, y },
    ],
    true,
  );
  g.fillStyle(SHADE, alpha).fillPoints(
    [
      { x, y },
      { x: x + w, y },
      { x: x + w * 0.7, y: y - h },
      { x, y: y - h - w * 0.6 },
    ],
    true,
  );
  g.lineStyle(1 * sc, INK, alpha).strokePoints([
    { x: x - w, y },
    { x: x - w * 0.7, y: y - h },
    { x, y: y - h - w * 0.6 },
    { x: x + w * 0.7, y: y - h },
    { x: x + w, y },
  ]);
  g.lineStyle(2.6 * sc, color, 0.6 * alpha).lineBetween(
    x - w * 0.2,
    y - h * 0.15,
    x + w * 0.15,
    y - h * 0.75,
  );
  g.lineStyle(0.9 * sc, GILT, alpha).lineBetween(
    x - w * 0.2,
    y - h * 0.15,
    x + w * 0.15,
    y - h * 0.75,
  );
}

/** The element's strike, by its halo's kind: the three of the first pass. */
function ultimate(
  ctx: FxContext,
  k: number,
  kind: HaloKind,
  color: number,
  hot: number,
) {
  const { x, sc } = ctx;
  const feet = fxGroundY(ctx);
  // Every strike: a flash of the element on the floor and a widening ring.
  const ring = ease(span(k, 0, 0.5));
  fadingRing(
    ctx,
    (24 + ring * 96) * sc,
    color,
    0.85 * (1 - span(k, 0.3, 1)),
    3 * sc,
  );
  const R = 46 * sc;
  switch (kind) {
    case "bolts": {
      // Six bolts strike the floor round the fighter, one after another.
      for (let i = 0; i < 6; i++) {
        const t = span(k, 0.08 + i * 0.07, 0.3 + i * 0.07);
        if (t <= 0 || t >= 1) continue;
        const p = onGround(ctx, (i / 6) * Math.PI * 2 + 0.4, R);
        const layer = p.front ? ctx.g : ctx.under;
        bolt(layer, p.x, p.y - 120 * sc, p.y, sc, color, hot, 1 - t, i);
        layer
          .fillStyle(color, 0.45 * (1 - t))
          .fillEllipse(p.x, p.y, 16 * sc, 16 * sc * groundFlat(ctx));
        if (ctx.ambient && t < 0.2 && ctx.chance(40, ctx.dt))
          ctx.emit({
            x: p.x,
            y: p.y,
            vx: (Math.random() - 0.5) * 90,
            vy: -80 - Math.random() * 60,
            life: 0.4,
            size: 1.6 * sc,
            color: hot,
            shape: "spark",
          });
      }
      break;
    }
    case "stones": {
      // Six porcelain monoliths rise in a ring, cracked with light, and sink.
      const rise = ease(span(k, 0.05, 0.4)) * (1 - span(k, 0.75, 1));
      for (let i = 0; i < 6; i++) {
        const p = onGround(ctx, (i / 6) * Math.PI * 2 + 0.5, R * 1.05);
        monolith(
          p.front ? ctx.g : ctx.under,
          p.x,
          p.y,
          6 * sc,
          (18 + (i % 2) * 8) * sc * rise,
          sc,
          color,
          rise > 0.02 ? 1 : 0,
        );
      }
      // Gold cracks run out across the floor.
      const run = span(k, 0.05, 0.45);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        const a0 = onGround(ctx, a, 8 * sc),
          a1 = onGround(ctx, a, (8 + run * 56) * sc);
        ctx.under
          .lineStyle(2.6 * sc, color, 0.6 * (1 - span(k, 0.6, 1)))
          .lineBetween(a0.x, a0.y, a1.x, a1.y);
        ctx.under
          .lineStyle(1 * sc, GILT, 0.9 * (1 - span(k, 0.6, 1)))
          .lineBetween(a0.x, a0.y, a1.x, a1.y);
      }
      if (ctx.ambient && k < 0.2 && ctx.chance(50, ctx.dt))
        ctx.emit({
          x: x + (Math.random() - 0.5) * 80 * sc,
          y: feet,
          vx: (Math.random() - 0.5) * 70,
          vy: -120 - Math.random() * 60,
          life: 0.6,
          size: 2.2 * sc,
          color: WHITE,
          shape: "pebble",
        });
      break;
    }
    case "crescent": {
      // A crescent of light sweeps once round the fighter on the floor,
      // leaving a ring of night light; an eclipse with a gold corona flares
      // behind it.
      const sweep = ease(span(k, 0, 0.7));
      const a = -Math.PI / 2 + sweep * Math.PI * 2;
      for (let j = 0; j < 10; j++) {
        const aj = a - j * 0.12;
        if (aj < -Math.PI / 2) break;
        const p = onGround(ctx, aj, R);
        (p.front ? ctx.g : ctx.under)
          .fillStyle(j ? color : hot, (1 - j / 10) * (1 - span(k, 0.7, 1)))
          .fillCircle(p.x, p.y, (4 - j * 0.3) * sc);
      }
      const trail = span(k, 0.05, 1);
      fadingRing(ctx, R * 2, color, 0.6 * Math.sin(trail * Math.PI), 2.2 * sc);
      const e = Math.sin(span(k, 0.15, 0.9) * Math.PI);
      if (e > 0) {
        const cy = ctx.y - 34 * sc;
        ctx.under.fillStyle(GILT, 0.35 * e).fillCircle(x, cy, 34 * sc);
        ctx.under.fillStyle(color, 0.45 * e).fillCircle(x, cy, 29 * sc);
        ctx.under
          .fillStyle(0x140c2a, 0.9 * e)
          .fillCircle(x + 6 * sc, cy - 3 * sc, 25 * sc);
        ctx.under
          .lineStyle(1.4 * sc, hot, 0.9 * e)
          .strokeCircle(x, cy, 29 * sc);
      }
      break;
    }
    default:
      break;
  }
}

/** Draw a Goldmend's effects for one frame. */
export function drawGoldmendFx(ctx: FxContext, id: CharacterId, stage: number) {
  const look = GOLDMEND_LOOK[id];
  if (!look) return;
  const { light, hot: hotHex } = ELEMENT_LIGHT[look.element];
  const color = hex(light),
    hot = hex(hotHex);
  let m = MOMENTS.get(ctx.g);
  if (!m) MOMENTS.set(ctx.g, (m = {}));
  if (ctx.greeting) m.entrance = ctx.now;
  if (ctx.celebrating) m.victory = ctx.now;
  if (ctx.ultimate && stage >= 3) m.ultimate = ctx.now;
  if (ctx.defeated) return;
  idle(ctx, color, hot, stage);
  const progress = (start: number | undefined, ms: number) =>
    start === undefined ? -1 : (ctx.now - start) / ms;
  const playing = (k: number) => k >= 0 && k <= 1;
  const e = progress(m.entrance, ENTRANCE_MS),
    v = progress(m.victory, VICTORY_MS),
    u = progress(m.ultimate, ULTIMATE_MS);
  if (!playing(e)) m.entrance = undefined;
  if (!playing(v)) m.victory = undefined;
  if (!playing(u)) m.ultimate = undefined;
  // The worn halo's place, only on frames a moment lights it.
  const halo = playing(e) || playing(v) ? wornHalo(ctx, id) : undefined;
  if (halo && playing(e)) entrance(ctx, e, color, hot, halo);
  if (halo && playing(v)) victory(ctx, v, color, hot, halo);
  if (playing(u)) ultimate(ctx, u, HALO_OF[look.element], color, hot);
}
