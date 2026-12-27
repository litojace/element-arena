// Mirror Charge's Overload: a twin left charged when the time is up glows at
// its feet, and then its copper hoops burst out.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import { drawBand } from "../kit/band";
import { bow, dot } from "../kit/round";
import { drawJump, drawSparks } from "./current";
import { STORM } from "./palette";
import { TWIN_FEET } from "./twins";

type Cast = Landing["cast"];

export const BURST_LIFE = 1.5;
/** Where the inner hoop comes to rest, of its reach, and the arcs between. */
const INNER = 0.66,
  ARCS = 6;

/** A twin left charged: its hoops burst out to the edge of the round, all of it. */
export function drawBurst(stage: Stage, hit: Landing<{ sparks: Throw[] }>) {
  const { cast: c, age, warning, kept } = hit;
  if (!warning?.overload) return;
  const g = stage.fx.floorSolid,
    grand = stage.grand,
    hot = 1 - smooth(age / 0.5),
    out = stage.calm ? 1 : easeOut(age / 0.22);
  if (!stage.low) drawScorch(stage, c, age);
  g.fillStyle(STORM.copper[2], 0.5 * hot).fillCircle(c.x, c.y, c.radius);
  if (grand) drawRinging(stage, c, age);
  for (const at of stage.low ? [1] : [1, INNER])
    drawHoop(stage, c, c.radius * at * (0.36 + 0.64 * out), age);
  if (stage.calm) return;
  if (grand) {
    drawArcs(stage, c, age);
    if (hot > 0.3)
      stage.glow(
        c.x,
        c.y,
        c.radius * 0.8,
        STORM.copper[2],
        0.7 * smooth((hot - 0.3) / 0.5),
      );
  }
  kept.sparks ??= thrownRound(
    c.x,
    c.y,
    50,
    stage.low ? 7 : 11,
    [160, 380],
    [90, 300],
    c.id,
  );
  drawSparks(stage, kept.sparks, age, 0.8, "both", 30);
}
/** One copper hoop lying `r` from the middle, lit where it faces the light. */
function drawHoop(stage: Stage, c: Cast, r: number, age: number) {
  const g = stage.fx.floorSolid,
    left = 1 - smooth((age - 0.45) / 0.5);
  for (const [width, color] of [
    [13, STORM.line],
    [9, STORM.copper[1]],
    [5, STORM.copper[2]],
  ])
    drawBand(stage, c.x, c.y, r - 5, width, color, left);
  g.lineStyle(3, STORM.copper[3], left);
  bow(g, c.x, c.y, r - 7, TAU * 0.46, TAU * 0.82);
}
/** They ring: thin waves go out through them, one after the other. */
function drawRinging(stage: Stage, c: Cast, age: number) {
  for (const late of [0.08, 0.2]) {
    const k = clamp((age - late) / 0.3),
      show = smooth(k * 5) * (1 - k);
    if (show > 0.01)
      drawBand(
        stage,
        c.x,
        c.y,
        c.radius * (0.3 + 0.68 * easeOut(k)),
        5,
        STORM.copper[3],
        0.9 * show,
      );
  }
}
/** Short arcs jump from the inner hoop to the outer, all the way round. */
function drawArcs(stage: Stage, c: Cast, age: number) {
  const show = smooth((age - 0.08) / 0.08) * (1 - smooth((age - 0.4) / 0.22));
  if (show <= 0.01) return;
  for (let i = 0; i < ARCS; i++) {
    const beat = Math.floor(age / 0.1 + i / ARCS),
      a = ((i + hash(c.id + i)) / ARCS) * TAU + beat * 0.35,
      lean = (hash(beat * 7 + i) - 0.5) * 0.4,
      at = (r: number, way: number) => ({
        x: c.x + Math.cos(way) * r,
        y: c.y + Math.sin(way) * r,
      });
    drawJump(
      stage.fx.floorSolid,
      at(c.radius * INNER - 5, a),
      at(c.radius - 7, a + lean),
      i % 2 > 0,
      beat + i,
      show,
      5,
    );
  }
}
/** What it leaves: a ring burnt into the floor, copper run into it, cold. */
function drawScorch(stage: Stage, c: Cast, age: number) {
  // It shows as the hoop on top of it goes: under it, it is only work.
  const show = smooth((age - 0.42) / 0.3) * (1 - smooth((age - 0.95) / 0.5));
  if (show <= 0.01) return;
  const g = stage.fx.floorSolid;
  for (const [width, color, alpha] of [
    [30, STORM.line, 0.4],
    [17, STORM.line, 0.45],
    [6, STORM.copper[0], 0.9],
  ])
    drawBand(stage, c.x, c.y, c.radius - 16, width, color, alpha * show);
  // Drops of it, set hard.
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + hash(c.id + i) * 0.2,
      r = c.radius - 16 + (hash(i * 5 + 1) - 0.5) * 20;
    dot(g, STORM.copper[1], 0.85 * show, {
      x: c.x + Math.cos(a) * r,
      y: c.y + Math.sin(a) * r,
      r: 1.6 + 2.2 * hash(i * 3),
    });
  }
}
/** The overload's warning is today's own: its copper glows at the feet. */
export function overloadWarning(stage: Stage, w: RaidWarning) {
  if (!w.overload) return;
  const k = stage.progress(w);
  for (const i of [0, 1])
    stage.put(`hoop-${i}`, w.x, w.y + TWIN_FEET, 14, {
      scale: 1 + 0.3 * k + 0.02 * Math.sin(stage.sway * 40) * k,
      alpha: smooth(k * 5),
      tint: 0xffffff,
      depth: i ? stage.beforeBoss() : stage.behindBoss(),
    });
}
