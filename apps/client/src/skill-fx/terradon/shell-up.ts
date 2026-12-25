import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { inBackOf, inFrontOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import { TAU, ease, hash, type Follow, type G, type Shot } from "../../fx-kits";
import { dust, rocks } from "../../fx-bits/earth";
import { stoneOf, type StoneTones } from "../../fx-bits/stone";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import type { MoveFx } from "../move";
import { stoneHit } from "../stone-hit";
import { clamp01, pop } from "../../skins/fx-timing";
import { floorEdge } from "../../ultimate-fx/floor-edge";
import { SQ, footShade, leaf, type Pt } from "../../ultimate-fx/solids";

/**
 * Shell Up: Terradon pulls into its shell (the rig) and thick stone scutes
 * slam shut round it, moss along their tops. A sprout comes up on each heal.
 * When it bursts they are thrown out flat, as far as the burst shoves.
 */
const FEET = WORLD_ART.fighterFeet;
const MOSS = 0x7fae4c;
const SPROUT = 0x9be07a;
const LEAF_INK = 0x2c4a22;
/** Shut in this long (ms): the clunk is heard as it starts. */
const SHUT = 95;
/** They wait this long for a burst that never comes, then sink (ms). */
const LATE = 260;
const SINK = 200;
/** The burst's plates: out in FLY, then they lie and fade (ms). */
const FLY = 190;
const BURST = 620;

/** The scutes by angle, the ones behind first. */
const SCUTES = Array.from({ length: 7 }, (_, i) => {
  const a = -Math.PI / 2 + ((i + 0.5) * TAU) / 7,
    front = Math.sin(a) > 0,
    // Those in front stand low, the middle one lowest: Terradon's own shell
    // shows over them, whichever way it faces.
    middle = Math.sin(a) > 0.7;
  return { a, front, w: 31, h: middle ? 10 : front ? 14 : 43 };
}).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
type Scute = (typeof SCUTES)[number];
/** How far out they stand, shut: across, and toward the camera. */
const RING = { x: 37, y: 19 };

/** A scute standing at `foot`: six-sided, ringed like a tortoise's shell. */
function standing(
  g: G,
  foot: Pt,
  s: Scute,
  up: number,
  tones: StoneTones,
  alpha: number,
) {
  const h = s.h * up;
  if (h < 2 || alpha <= 0) return;
  const lean = -Math.cos(s.a) * 5,
    out = (across: number, high: number, size = 1): Pt => ({
      x: foot.x + ((across * s.w) / 2) * size + lean * high,
      y: foot.y - h * (0.5 + (high - 0.5) * size),
    }),
    face = (size: number) => [
      out(-0.68, 0, size),
      out(0.68, 0, size),
      out(1, 0.52, size),
      out(0.66, 1, size),
      out(-0.66, 1, size),
      out(-1, 0.52, size),
    ],
    front = face(1),
    // Its thickness shows along the top.
    top = [
      front[3],
      front[4],
      { x: front[4].x + 3, y: front[4].y - 6 },
      { x: front[3].x - 1, y: front[3].y - 6 },
    ],
    turned = 0.5 + 0.5 * Math.cos(s.a);
  g.lineStyle(4, tones.ink, alpha)
    .strokePoints(front, true)
    .strokePoints(top, true);
  g.fillStyle(MOSS, alpha).fillPoints(top, true);
  g.fillStyle(
    mixColour(tones.pale, tones.shade, 0.25 + 0.5 * turned),
    alpha,
  ).fillPoints(front, true);
  g.fillStyle(
    mixColour(tones.stone, tones.shade, 0.55 * turned),
    alpha,
  ).fillPoints(face(0.66), true);
  g.lineStyle(1.2, tones.ink, 0.5 * alpha).strokePoints(face(0.66), true);
  // Moss hangs over its upper edge.
  g.fillStyle(mixColour(MOSS, tones.ink, 0.12), alpha).fillPoints(
    [
      front[4],
      front[3],
      out(0.5, 0.82),
      out(0.24, 0.92),
      out(0, 0.76),
      out(-0.3, 0.9),
      out(-0.55, 0.8),
    ],
    true,
  );
}

/** Two leaves on a stem, `k` 0 to 1 grown. */
function sprout(g: G, at: Pt, k: number, alpha: number) {
  if (k <= 0 || alpha <= 0) return;
  const top = { x: at.x + 1, y: at.y - 9 * k };
  g.lineStyle(2.4, LEAF_INK, alpha).lineBetween(at.x, at.y, top.x, top.y);
  for (const side of [-1, 1]) {
    const end = { x: top.x + side * 11 * k, y: top.y - 7 * k };
    leaf(
      g,
      top,
      { x: end.x + side * 1.6, y: end.y - 1 },
      4.8 * k,
      LEAF_INK,
      alpha,
    );
    leaf(g, top, end, 3.2 * k, SPROUT, alpha);
  }
}

/** A scute thrown flat over the floor, its moss side up. */
function flat(
  g: G,
  at: Pt,
  z: number,
  turn: number,
  size: number,
  tones: StoneTones,
  alpha: number,
) {
  const hex = (r: number, dy: number) =>
      Array.from({ length: 6 }, (_, i) => {
        const a = turn + (i * TAU) / 6;
        return {
          x: at.x + Math.cos(a) * r,
          y: at.y - z + dy + Math.sin(a) * r * 0.62,
        };
      }),
    r = 15 * size;
  g.lineStyle(4, tones.ink, alpha)
    .strokePoints(hex(r, 5), true)
    .strokePoints(hex(r, 0), true);
  g.fillStyle(tones.shade, alpha).fillPoints(hex(r, 5), true);
  g.fillStyle(tones.pale, alpha).fillPoints(hex(r, 0), true);
  g.fillStyle(tones.stone, alpha).fillPoints(hex(r * 0.64, 0), true);
  g.lineStyle(1.2, tones.ink, 0.5 * alpha).strokePoints(hex(r * 0.64, 0), true);
  // The moss it wore along its top.
  const h = hex(r, 0),
    inner = hex(r * 0.55, 0);
  g.fillStyle(MOSS, alpha).fillPoints([h[0], h[1], h[2], inner[1]], true);
}

interface Shut {
  at: Pt;
  burst: boolean;
}
/** Shells shut now in each scene, so the burst can take over the very scutes
 * that stand. */
const shells = new WeakMap<Phaser.Scene, Set<Shut>>();
function shutNow(scene: Phaser.Scene) {
  const shut = shells.get(scene) ?? new Set();
  shells.set(scene, shut);
  return shut;
}

function shutIn(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  _angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = stoneOf(color),
    rests = (a.duration || 1.5) * 1000,
    total = rests + LATE + SINK,
    shut = shutNow(scene),
    mine: Shut = { at: at?.() ?? { x: x0, y: y0 }, burst: false };
  shut.add(mine);
  dust(fx, mine.at.x, mine.at.y + FEET, 6, [50, 120], { size: [8, 13] });
  shot(total, (k) => {
    if (k >= 1) shut.delete(mine);
    if (mine.burst) return;
    mine.at = at?.() ?? mine.at;
    const ms = k * total,
      closed = fx.reduced ? 1 : pop(clamp01(ms / SHUT)),
      sunk = clamp01((ms - rests - LATE) / SINK),
      alpha = smoothstep(0, 50, ms) * (1 - sunk),
      // They strain just before they go.
      strain = fx.reduced ? 0 : smoothstep(rests - 220, rests, ms),
      shiver = Math.sin(ms / 14) * 1.4 * strain,
      out = 1 + 0.95 * (1 - closed) + 0.07 * strain,
      { x, y } = mine.at;
    footShade(fx, x, y + FEET, 86, alpha);
    SCUTES.forEach((s, i) => {
      const foot = {
          x: x + Math.cos(s.a) * RING.x * out + shiver * (i % 2 ? 1 : -1),
          y: y + FEET - 2 + Math.sin(s.a) * RING.y * out,
        },
        g = fx.stand(s.front ? inFrontOf(y) : inBackOf(y));
      standing(g, foot, s, 1 - sunk, tones, alpha);
      // One sprout for each heal so far, behind and then at the sides.
      const healed = [1, 2, 0][i],
        heal =
          healed === undefined
            ? 0
            : pop(clamp01((ms - 400 - healed * 500) / 220));
      if (healed !== undefined && 400 + healed * 500 < rests)
        sprout(
          g,
          { x: foot.x - Math.cos(s.a) * 5, y: foot.y - s.h - 4 },
          heal * (1 - sunk),
          alpha,
        );
    });
  });
}

/** The shell bursts open: its scutes fly out over the real reach. */
function burstOpen(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = stoneOf(color),
    r = a.burst?.radius ?? 140;
  for (const s of shutNow(scene))
    if (Math.hypot(s.at.x - x, s.at.y - y) < 70) s.burst = true;
  rocks(fx, x, y + 10, 8, [140, 300], [120, 280], { size: [2, 4] });
  dust(fx, x, y + 10, 8, [120, 260], { size: [10, 17] });
  fx.shake(120, 0.004);
  shot(BURST, (k) => {
    const ms = k * BURST,
      fly = fx.reduced ? 1 : clamp01(ms / FLY),
      fade = 1 - smoothstep(0.5, 1, k);
    // How far the burst hits: there at once, and gone before the scutes.
    floorEdge(
      fx,
      x,
      y,
      r,
      { width: 3, color: tones.pale, ink: tones.ink },
      0.85 * (1 - smoothstep(0.25, 0.75, k)),
    );
    for (const s of SCUTES) {
      // Its far edge comes to rest on the edge of what the burst reaches.
      const d = 30 + (r - 46) * ease(fly),
        at = { x: x + Math.cos(s.a) * d, y: y + 6 + Math.sin(s.a) * d * SQ },
        ux = Math.cos(s.a),
        uy = Math.sin(s.a) * SQ;
      // It lands and slides on: pale dust combed out behind it.
      const from = 0.5 + 0.16 * hash(s.a);
      if (d > r * from)
        for (const side of [-6, 0, 6])
          leaf(
            fx.floorSolid,
            {
              x: at.x - Math.sin(s.a) * side,
              y: at.y + 4 + Math.cos(s.a) * side * SQ,
            },
            {
              x:
                x +
                ux * r * (from + 0.012 * Math.abs(side)) -
                Math.sin(s.a) * side,
              y:
                y +
                10 +
                uy * r * (from + 0.012 * Math.abs(side)) +
                Math.cos(s.a) * side * SQ,
            },
            2.4,
            tones.pale,
            0.55 * (1 - smoothstep(0.2, 0.62, k)),
          );
      footShade(fx, at.x, at.y + 5, 28, fade);
      flat(
        fx.stand(at.y + 4),
        at,
        Math.sin(fly * Math.PI) * 22,
        s.a + ease(fly) * 4,
        1,
        tones,
        fade,
      );
    }
  });
}

export const shellUp: MoveFx = {
  cast: shutIn,
  impact: burstOpen,
  hit: stoneHit,
};
