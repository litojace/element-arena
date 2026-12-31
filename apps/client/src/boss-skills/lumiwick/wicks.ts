// Bound Wicks (Ascendant): a plaited wick lies from brazier to brazier and
// burns from both ends; what is left of it is the time left. Left too long, a
// paper lantern swells over each bowl and pops.
import {
  EMBERWING as E,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { struckEdge } from "../../ultimate-fx/floor-edge";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import { drawFlame, drawScraps } from "./lantern";
import { lanternRing } from "./lantern-fire";
import { LANTERN } from "./palette";

export const SNAP_LIFE = 1.1;
/** A lantern swells for this long before it pops (s): the red fill's own time. */
const SWELLS = 1.6;
/** How far off the floor a bowl's fire is (px). */
const BOWL = 34;
/** How far the wick sags in its middle (px). */
const SAG = 16;
/** The backdraft: how far apart its flames rise, and how tall they are (px),
 * and where three bowls share what two throw up. */
const BACKDRAFT = {
  grand: { apart: 50, tall: 82, shared: 44 },
  light: { apart: 90, tall: 32, shared: 21 },
};
/** How much wider a lantern's skin is blown as it pops. Two bowls popping at
 * once are the widest moment (boss-effect-budget.spec.ts). */
const BLOWN = 0.15;
/** And how many scraps of paper fly, out of all of them together. */
const SCRAPS = { high: 28, low: 12 };
/** More bowls than this share their fire, and give no light of their own. */
const PAIR = 2;
interface Point {
  x: number;
  y: number;
}
const boundOf = (stage: Stage, w?: RaidWarning) =>
  (w?.braziers ?? []).flatMap((i) => stage.state.raid!.braziers?.[i] ?? []);
/** Each two that are joined: three make a ring of it. */
export const pairsOf = (all: readonly Point[]): [Point, Point][] =>
  all.length < 3
    ? all.slice(1).map((b, i) => [all[i], b])
    : all.map((a, i) => [a, all[(i + 1) % all.length]]);

/** The wick from `a` to `b`: a point `at` of the way (0 to 1) between the rings. */
export function along(a: Point, b: Point, at: number): Point {
  const long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
    edge = (E.brazierRadius + 4) / long,
    k = mix(edge, 1 - edge, at);
  return {
    x: mix(a.x, b.x, k),
    y: mix(a.y, b.y, k) + SAG * 4 * at * (1 - at),
  };
}
/** How wide the plait is with its outline (px). */
const PLAIT_EDGE = 18;
/** Where its outline bends as it sags. */
const BAND = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
const STRANDS = [LANTERN.wax[0], LANTERN.wax[1], LANTERN.wax[2]];
function drawPlait(
  stage: Stage,
  a: Point,
  b: Point,
  [from, to]: [number, number],
) {
  const g = stage.fx.floorSolid,
    long = Math.hypot(b.x - a.x, b.y - a.y) - 2 * E.brazierRadius,
    nx = -(b.y - a.y) / (long + 2 * E.brazierRadius),
    ny = (b.x - a.x) / (long + 2 * E.brazierRadius),
    // Counted from its middle, so the plait lies still as it burns.
    step = (stage.low ? 7 : 5) / long,
    first = Math.ceil((from - 0.5) / step),
    last = Math.floor((to - 0.5) / step);
  const strand = (turn: number) =>
    Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => {
      const n = first + i,
        p = along(a, b, 0.5 + n * step),
        off = Math.sin(((n * step * long) / 26) * TAU + turn) * 4.6;
      return { x: p.x + nx * off, y: p.y + ny * off };
    });
  const lines = STRANDS.map((color, i) => ({
    color,
    points: strand((i / 3) * TAU),
  }));
  if (lines[0].points.length < 2) return;
  // One band behind all three is their outline: three wide wavy ones, over
  // three long wicks, took longer to draw than all the rest of it.
  g.lineStyle(PLAIT_EDGE, LANTERN.line, 0.95).strokePoints(
    BAND.map((u) => along(a, b, mix(from, to, u))),
  );
  for (const { color, points } of lines)
    g.lineStyle(5.4, color, 1).strokePoints(points);
}
export function wicksWarning(stage: Stage, w: RaidWarning) {
  const bound = boundOf(stage, w),
    k = stage.progress(w),
    left = w.at - stage.time;
  stage.fx.essential(() => {
    for (const [a, b] of pairsOf(bound)) {
      const burnt = k / 2,
        // What is burnt: a black thread.
        ash = (from: number, to: number) =>
          stage.fx.floorSolid
            .lineStyle(3, LANTERN.soot, 0.85)
            .strokePoints(
              [0, 0.5, 1].map((u) => along(a, b, mix(from, to, u))),
            );
      ash(0, burnt);
      ash(1 - burnt, 1);
      drawPlait(stage, a, b, [burnt, 1 - burnt]);
      for (const at of [burnt, 1 - burnt]) {
        const p = along(a, b, at);
        drawFlame(stage, p.x, p.y + 5, 0, {
          size: 0.8,
          seed: at < 0.5 ? 1 : 4,
        });
      }
    }
  });
  if (left >= SWELLS) return;
  const u = 1 - left / SWELLS;
  for (const b of bound)
    stage.put(
      `lantern-${Math.min(2, Math.floor(u * 3))}`,
      b.x,
      b.y - 4,
      BOWL + 16 * easeOut(u),
      {
        // It trembles as it fills.
        scale: mix(0.55, 1, u) * (1 + 0.025 * Math.sin(stage.sway * 18) * u),
        alpha: smooth(u * 5),
      },
    );
}
/** The backdraft: fire thrown up out of the bowl and open, then sucked away. */
function drawBackdraft(
  stage: Stage,
  { x, y }: Point,
  { radius, bowls }: { radius: number; bowls: number },
  age: number,
  seed: number,
) {
  const high = smooth(age / 0.07) * (1 - smooth((age - 0.14) / 0.36)),
    { apart, tall, shared } = stage.grand ? BACKDRAFT.grand : BACKDRAFT.light;
  if (high < 0.02) return;
  lanternRing(stage, {
    ...{ x, y, seed, apart, high },
    // Open as far as its fire goes at once, where nothing may move.
    r: radius * mix(0.2, 0.75, stage.calm ? 1 : easeOut(clamp(age / 0.3))),
    tall: bowls > PAIR ? shared : tall,
  });
  if (stage.grand && bowls <= PAIR)
    stage.glow(
      x,
      y,
      (0.7 * radius) / Math.sqrt(bowls),
      LANTERN.flame[1],
      0.55 * high,
      true,
    );
}
export function drawSnap(stage: Stage, hit: Landing<{ scraps: Throw[] }>) {
  const { cast: c, age, warning, kept } = hit,
    bound = boundOf(stage, warning),
    hot = 1 - smooth(age / 0.36),
    edge = struckEdge(age),
    g = stage.fx.floorSolid;
  for (const [i, b] of bound.entries()) {
    // All of its circle, at once.
    g.fillStyle(LANTERN.melt[1], 0.62 * hot).fillCircle(b.x, b.y, c.radius);
    g.fillStyle(LANTERN.melt[2], 0.7 * hot).fillCircle(
      b.x,
      b.y,
      c.radius * 0.6 * hot,
    );
    g.lineStyle(7 * hot + 1, LANTERN.flame[3], edge).strokeCircle(
      b.x,
      b.y,
      c.radius,
    );
    // Its skin, blown wide.
    const torn = clamp(age / 0.12);
    if (torn < 1)
      stage.put("lantern-2", b.x, b.y - 4, BOWL + 16, {
        scale: 1 + BLOWN * easeOut(torn),
        alpha: 1 - torn,
      });
    drawBackdraft(
      stage,
      b,
      { radius: c.radius, bowls: bound.length },
      age,
      c.id + i * 20,
    );
  }
  kept.scraps ??= bound.flatMap((b, i) =>
    thrownRound(
      b.x,
      b.y,
      30,
      Math.round(
        (stage.low ? SCRAPS.low : SCRAPS.high) / Math.max(PAIR, bound.length),
      ),
      [170, 400],
      [80, 300],
      c.id + i * 50,
    ),
  );
  drawScraps(stage, kept.scraps, age, SNAP_LIFE, 50);
}
