import type { Ability } from "@arena/shared";
import type Phaser from "phaser";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { dust, rocks } from "../../fx-bits/earth";
import { heap, soilOf } from "../../fx-bits/soil";
import type { StoneTones } from "../../fx-bits/stone";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, ease, hash, type Shot } from "../../fx-kits";
import { clamp01, pop } from "../../skins/fx-timing";
import { floorEdge, struckEdge } from "../../ultimate-fx/floor-edge";
import { SQ, onRing, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { plateHit } from "./plate";
import { LEAVES } from "../../floor-marks/looks/plant";

/**
 * Tunnel: a round burrow opens under Pangrove, earth heaped round its mouth,
 * and falls shut after it. It comes up through the turf: flaps of sod are
 * thrown back all round it, out to where the burst reaches.
 */
const FEET = WORLD_ART.fighterFeet;
const TURF = 0x57a548;
const ROOT = 0xc9a071;
/** The mouth of the burrow, across. */
const MOUTH = 27;
/** How far out its near earth lies, of the rest's: against the mound's foot. */
const BANKED = 0.6;
const DIG = 520;
const BURST = 640;
/** The sods are over by this moment (ms). */
const FLIP = 190;
const SODS = 9;
/** How far out leaves come down, of the burst's reach. */
const STREWN = 0.8;

/** The hole itself: dark, its far wall in the light with cut roots in it. */
function hole(fx: Fx, at: Pt, r: number, tones: StoneTones, alpha: number) {
  if (r < 2 || alpha <= 0) return;
  const g = fx.floorSolid,
    half = (from: number, size: number, drop: number) =>
      Array.from({ length: 13 }, (_, i) => {
        const p = onRing(
          at.x,
          at.y + drop,
          r * size,
          from + (Math.PI * i) / 12,
        );
        return p;
      });
  g.fillStyle(tones.pale, alpha).fillEllipse(at.x, at.y, r * 2.24, r * 1.86);
  g.fillStyle(tones.shade, alpha).fillEllipse(at.x, at.y, r * 2, r * 2 * SQ);
  g.fillStyle(0x150d08, 0.94 * alpha).fillPoints(
    [...half(0, 1, 0), ...half(Math.PI, 0.94, r * 0.36)],
    true,
  );
  g.lineStyle(1.8, ROOT, 0.85 * alpha);
  for (const [i, a] of [-2.4, -1.75, -1.1].entries()) {
    const p = onRing(at.x, at.y, r * 0.97, a);
    g.lineBetween(p.x, p.y, p.x + (i - 1) * 2, p.y + r * (0.24 + 0.08 * i));
  }
}

function digs(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = soilOf(mixColour(0x6e4c30, color, 0.1)),
    at = { x, y: y + FEET - 6 };
  rocks(fx, x, y + 8, 7, [60, 170], [120, 260], { size: [2, 4] });
  dust(fx, x, at.y, 5, [50, 130], { size: [9, 15] });
  shot(fx.reduced ? 320 : DIG, (k) => {
    const ms = k * DIG,
      open = fx.reduced ? 1 : pop(clamp01(ms / 90)),
      shuts = smoothstep(0.45, 0.85, k),
      fade = 1 - smoothstep(0.72, 1, k);
    hole(fx, at, MOUTH * open * (1 - shuts), tones, fade);
    // The earth it threw out, sliding back in as the burrow falls shut. What
    // lies on the near side banks up against the mound Pangrove has become.
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 7 + 0.25,
        near = Math.sin(a) > 0.5,
        p = onRing(at.x, at.y, (MOUTH + 7) * open * (1 - 0.72 * shuts), a);
      heap(
        near ? fx.stand(inFrontOf(y)) : fx.floorSolid,
        near ? { x: p.x, y: at.y + (p.y - at.y) * BANKED } : p,
        25 + 6 * hash(i * 3),
        (8 + 4 * hash(i * 7)) * open * (1 - 0.55 * shuts),
        Math.cos(a) * 3,
        i,
        fade,
        tones,
      );
    }
  });
}

/**
 * A flap of turf hinged at `r` out: `over` 0 lies as it grew, over the burrow,
 * 0.5 stands up, 1 lies thrown back, its earth side up.
 */
function sod(
  fx: Fx,
  at: Pt,
  r: number,
  long: number,
  a: number,
  over: number,
  seed: number,
  tones: StoneTones,
  alpha: number,
) {
  const phi = over * Math.PI,
    half = Math.PI / SODS,
    point = (u: number, side: number): Pt => {
      const wide = (1 - 0.35 * u) * side * half * 0.92,
        ragged = 1 + 0.12 * (hash(seed + side * 3 + u * 5) - 0.5),
        p = onRing(at.x, at.y, r - Math.cos(phi) * long * u * ragged, a + wide);
      return { x: p.x, y: p.y - Math.sin(phi) * long * u };
    },
    outline = [
      point(0, -1),
      point(0.6, -0.95),
      point(1, -0.45),
      point(0.9, 0),
      point(1.02, 0.5),
      point(0.55, 0.95),
      point(0, 1),
    ],
    // Whichever side faces the camera: the grass, then the earth under it.
    earth = over > 0.5 !== (Math.sin(a) < 0 && over < 0.75),
    g =
      over > 0.15 && over < 0.9
        ? fx.stand(at.y + Math.sin(a) * r * SQ)
        : fx.floorSolid;
  g.lineStyle(3, tones.ink, alpha).strokePoints(outline, true);
  g.fillStyle(earth ? tones.stone : TURF, alpha).fillPoints(outline, true);
  if (!earth) return;
  // Grass still shows along its rim, and roots hang in the earth.
  g.lineStyle(2.4, TURF, alpha).strokePoints(outline.slice(1, 6), false);
  g.lineStyle(1.3, ROOT, 0.8 * alpha);
  for (const s of [-0.45, 0.1, 0.5]) {
    const from = point(0.12, s),
      to = point(0.55 + 0.15 * hash(seed + s), s * 0.8);
    g.lineBetween(from.x, from.y, to.x, to.y);
  }
}

function comesUp(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = soilOf(mixColour(0x6e4c30, color, 0.1)),
    r = a.radius,
    at = { x, y },
    // Thrown back, a sod's far end lies on the edge of the burst.
    hinge = r * 0.56,
    long = r - hinge - 4;
  rocks(fx, x, y + 6, 10, [90, 260], [140, 320], { size: [2.2, 4.6] });
  dust(fx, x, y + 6, 6, [90, 190], { size: [11, 18] });
  fx.shake(140, 0.006);
  // The turf falls back as it was; what the burst shook down lies on it.
  fx.mark({ look: LEAVES, x, y, r: r * STREWN });
  const lasts = fx.reduced ? 360 : BURST;
  shot(lasts, (k) => {
    const ms = k * BURST,
      fade = 1 - smoothstep(0.55, 1, k);
    floorEdge(
      fx,
      x,
      y,
      r,
      { width: 3, color: tones.pale, ink: tones.ink },
      0.9 * struckEdge((k * lasts) / 1000),
    );
    // Bare earth where the turf was.
    fx.floorSolid
      .fillStyle(tones.shade, 0.7 * fade)
      .fillEllipse(x, y, hinge * 2, hinge * 2 * SQ, 32);
    hole(
      fx,
      { x, y: y + 6 },
      MOUTH * (1 - smoothstep(0.35, 0.8, k)),
      tones,
      fade,
    );
    // The far ones first, so the near ones stand in front of them.
    for (let n = 0; n < SODS; n++) {
      const i = n % 2 ? SODS - 1 - (n >> 1) : n >> 1,
        way = -Math.PI / 2 + ((i + 0.5) * TAU) / SODS,
        late = hash(i * 5) * 0.16,
        over = fx.reduced ? 1 : ease(clamp01((ms / FLIP - late) / (1 - late)));
      sod(fx, at, hinge, long, way, 0.18 + 0.82 * over, i, tones, fade);
    }
  });
}

export const tunnel: MoveFx = { cast: digs, impact: comesUp, hit: plateHit };
