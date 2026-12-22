// The wax Lumiwick leaves burning: Scorched Earth's pools, each with one
// great wick in it, and the lane its dive pours. Hot for as long as it hurts,
// with its exact edge drawn; then it sets, dulls and is gone.
import { EMBERWING as E } from "../../../../../packages/shared/src/raid";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, mix, smooth } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import type { Gone, Thing } from "../kit/vanished";
import { drawBeads, drawFlame, hemOf, POOL, waxFrames } from "./lantern";
import { LANTERN } from "./palette";

/** How long wax that has set is still seen (s). */
export const SETS = 0.9;
export const POUR_LIFE = 0.8;
/** A stretch of the lane as painted: how long, and half how wide (px). */
const LANE = { long: 120, half: 38 };
/** How long a pool takes to run out to its edge (s). */
const RUNS = 0.16;
/** The drop leaves its hem this long before it lands (s). */
const FALLS = 0.42;

export interface Wax extends Thing {
  /** A lane's far end. */
  tx?: number;
  ty?: number;
  /** How far across it was before it last ran on. */
  before: number;
  /** How long ago that was (s). */
  ran: number;
}
type Patch = NonNullable<
  NonNullable<Stage["state"]["raid"]>["emberPatches"]
>[number];
/** What burns on the floor now. */
export function waxNow(stage: Stage): Wax[] {
  const r = stage.state.raid!,
    now = stage.state.time,
    every = r.phase === 3 ? 7 : 10;
  const pool = (p: Patch): Wax => ({
    key: `pool-${p.id}`,
    kind: "pool",
    x: p.x,
    y: p.y,
    radius: p.radius,
    before: p.radius > E.fire.initialRadius ? p.radius - E.fire.growth : 0,
    ran: Math.max(0, every - (p.growAt - now)),
  });
  return [
    ...(r.emberTrails ?? []).map((l) => ({
      key: `lane-${l.x}-${l.y}-${l.tx}-${l.ty}`,
      kind: "lane",
      x: l.x,
      y: l.y,
      tx: l.tx,
      ty: l.ty,
      radius: l.width,
      before: 0,
      ran: E.dive.trailSeconds - (l.until - now),
    })),
    ...(r.emberPatches ?? []).map(pool),
  ];
}
/** The wax itself, `set` from hot (0) to dull (1). */
function drawWax(stage: Stage, w: Wax, set: number, left: number) {
  for (const { frame, alpha } of waxFrames(set)) {
    const look = { alpha: alpha * left };
    if (w.tx === undefined || w.ty === undefined) {
      if (!stage.sees(w.x, w.y, w.radius)) continue;
      const out = easeOut(w.ran / RUNS);
      stage.put(`pool-${frame}`, w.x, w.y, 0, {
        ...look,
        scale: mix(w.before, w.radius, out) / POOL,
        depth: LYING + w.y / 1e6,
      });
      continue;
    }
    // Round at both ends, as it hurts; then stretches end to end, behind the dart.
    const dx = w.tx - w.x,
      dy = w.ty - w.y,
      long = Math.hypot(dx, dy) || 1,
      n = Math.max(1, Math.round(long / LANE.long)),
      scale = long / (n * LANE.long),
      turn = Math.atan2(dy, dx),
      poured = clamp((w.ran * 2400) / long);
    for (const at of [0, 1])
      if (poured >= at)
        stage.put(`pool-${frame}`, w.x + dx * at, w.y + dy * at, 0, {
          ...look,
          scale: w.radius / POOL,
          depth: LYING - 0.001,
        });
    for (let i = 0; i < n; i++) {
      const at = (i + 0.5) / n,
        x = w.x + dx * at,
        y = w.y + dy * at;
      if (at <= poured && stage.sees(x, y, LANE.long))
        stage.put(`pour-${frame}`, x, y, 0, {
          ...look,
          // A hair longer, so no seam shows.
          scale: scale + 0.004,
          tall: w.radius / LANE.half / (scale + 0.004),
          turn,
          depth: LYING - 0.0005,
        });
    }
  }
}
export function drawBurning(stage: Stage, all: readonly Wax[]) {
  for (const w of all) {
    drawWax(stage, w, 0, 1);
    // Its exact edge, there from the first moment to the last.
    stage.fx.essential(() => {
      const g = stage.fx.floorSolid;
      if (w.tx === undefined || w.ty === undefined) {
        g.lineStyle(5, LANTERN.line, 0.55).strokeCircle(w.x, w.y, w.radius);
        g.lineStyle(2.6, LANTERN.flame[2], 1).strokeCircle(w.x, w.y, w.radius);
        return;
      }
      const long = Math.hypot(w.tx - w.x, w.ty - w.y) || 1,
        nx = (-(w.ty - w.y) / long) * w.radius,
        ny = ((w.tx - w.x) / long) * w.radius;
      g.lineStyle(2.6, LANTERN.flame[2], 0.9)
        .lineBetween(w.x + nx, w.y + ny, w.tx + nx, w.ty + ny)
        .lineBetween(w.x - nx, w.y - ny, w.tx - nx, w.ty - ny);
    });
    drawWicks(stage, w, 1);
  }
}
/** One great wick in the middle of a pool; small ones down a lane. */
function drawWicks(stage: Stage, w: Wax, left: number) {
  const lit = smooth(w.ran / 0.25);
  if (w.tx === undefined || w.ty === undefined) {
    const size = (0.95 + w.radius / 190) * left;
    drawFlame(stage, w.x, w.y + 8, 0, {
      size: w.before ? size : size * lit,
      seed: w.x + w.y,
    });
    return;
  }
  const n = stage.low ? 3 : 4;
  for (let i = 1; i <= n; i++) {
    const at = i / (n + 1);
    drawFlame(stage, w.x + (w.tx - w.x) * at, w.y + (w.ty - w.y) * at + 6, 0, {
      size: 0.72 * left * smooth((w.ran - at * 0.3) / 0.2),
      seed: i * 7 + w.x,
    });
  }
}
/** Its time is up: the flame goes first, then the wax sets and fades. */
export function drawSet(stage: Stage, g: Gone & Wax) {
  drawWax(
    stage,
    { ...g, ran: 9 },
    smooth(g.age / 0.2),
    1 - smooth((g.age - 0.35) / (SETS - 0.35)),
  );
  drawWicks(stage, { ...g, ran: 9 }, 1 - smooth(g.age / 0.22));
}
/** Scorched Earth: a drop of wax swells at its hem, and falls. */
export function pourWarning(stage: Stage, w: RaidWarning) {
  const left = w.at - stage.time,
    hem = hemOf(stage),
    swells = smooth(stage.progress(w) * 1.6);
  if (left > FALLS) {
    stage.put(
      "bead-0",
      hem.x,
      stage.boss.y,
      stage.boss.y - hem.y - 6 - 8 * swells,
      {
        scale: 0.4 + 1.5 * swells,
        alpha: smooth(swells * 4),
        depth: stage.beforeBoss(),
        clear: true,
      },
    );
    return;
  }
  const k = 1 - left / FALLS,
    y = mix(stage.boss.y, w.y, k);
  stage.put(
    "bead-0",
    mix(hem.x, w.x, k),
    y,
    mix(stage.boss.y - hem.y - 14, 4, k) + 70 * Math.sin(k * Math.PI),
    {
      scale: 1.9,
      tall: 1.15,
      clear: true,
    },
  );
}
export function drawPour(stage: Stage, hit: Landing<{ beads: Throw[] }>) {
  const { cast: c, age, kept } = hit;
  kept.beads ??= thrownRound(
    c.x,
    c.y,
    26,
    stage.low ? 5 : 10,
    [40, 130],
    [130, 270],
    c.id,
  );
  drawBeads(stage, kept.beads, age, 1 - smooth((age - 0.5) / 0.3));
}
