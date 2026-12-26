// The wax Lumiwick leaves burning: Scorched Earth's pools and the lane its
// dive pours, small flames standing all over them. Hot for as long as it hurts,
// with its exact edge drawn; then it goes dark and is gone.
import { EMBERWING as E } from "../../../../../packages/shared/src/raid";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { edgeLeft } from "../../ultimate-fx/floor-edge";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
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
/** Flames on a pool, the more the wider; and along a lane, one each `apart` px. */
const FLAMES = {
  pool: { least: 3, most: 5, low: 3 },
  lane: { apart: 75, least: 4, most: 8, low: 3 },
};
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
        stage.put(`stub-${frame}`, w.x + dx * at, w.y + dy * at, 0, {
          ...look,
          scale: w.radius / LANE.half,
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
/** The exact edge of what it burns. */
function drawEdge(stage: Stage, w: Wax, alpha: number) {
  const g = stage.fx.floorSolid;
  if (alpha <= 0) return;
  if (w.tx === undefined || w.ty === undefined) {
    g.lineStyle(5, LANTERN.line, 0.55 * alpha).strokeCircle(w.x, w.y, w.radius);
    g.lineStyle(3, LANTERN.flame[1], alpha).strokeCircle(w.x, w.y, w.radius);
    return;
  }
  const long = Math.hypot(w.tx - w.x, w.ty - w.y) || 1,
    nx = (-(w.ty - w.y) / long) * w.radius,
    ny = ((w.tx - w.x) / long) * w.radius;
  g.lineStyle(3, LANTERN.flame[1], alpha)
    .lineBetween(w.x + nx, w.y + ny, w.tx + nx, w.ty + ny)
    .lineBetween(w.x - nx, w.y - ny, w.tx - nx, w.ty - ny);
}
export function drawBurning(stage: Stage, all: readonly Wax[]) {
  for (const w of all) {
    drawWax(stage, w, 0, 1);
    // Its exact edge, an ember's glow round the scorched rim, there from the
    // first moment to the last.
    stage.fx.essential(() => drawEdge(stage, w, 1));
    drawFlames(stage, w, 1);
  }
}
/** Where flames stand on it, and how big each is. */
export function flamesOn(w: Wax, low: boolean) {
  const { pool, lane } = FLAMES,
    seed = w.x + w.y;
  if (w.tx === undefined || w.ty === undefined) {
    const n = low
      ? pool.low
      : clamp(Math.round(w.radius / 30) + 1, pool.least, pool.most);
    return Array.from({ length: n }, (_, i) => {
      // One at the back, so whoever stands in the middle hides none of them.
      const a = -TAU / 4 + ((i + 0.3 * hash(seed + i)) / n) * TAU,
        // Out by the rim, clear of whoever stands in it; on a wide one some
        // come further in.
        far = i % 2 && w.radius > 100 ? 0.48 : 0.76,
        out = w.radius * (far + 0.08 * hash(seed + i * 3));
      return {
        x: w.x + Math.cos(a) * out,
        y: w.y + Math.sin(a) * out,
        size: 0.66 + 0.3 * hash(seed + i * 5) + w.radius / 500,
        after: 0.04 * i,
        seed: seed + i * 7,
      };
    });
  }
  const dx = w.tx - w.x,
    dy = w.ty - w.y,
    long = Math.hypot(dx, dy) || 1,
    n = low
      ? lane.low
      : clamp(Math.round(long / lane.apart), lane.least, lane.most);
  return Array.from({ length: n }, (_, i) => {
    const at = (i + 0.5) / n,
      // To one side of its middle, then to the other.
      side = (i % 2 ? 0.34 : -0.34) * w.radius;
    return {
      x: w.x + dx * at - (dy / long) * side,
      y: w.y + dy * at + (dx / long) * side,
      size: 0.62 + 0.36 * hash(seed + i * 5),
      after: at * 0.3,
      seed: seed + i * 7,
    };
  });
}
/** Small flames all over it: what tells at a glance that it burns. */
function drawFlames(stage: Stage, w: Wax, left: number) {
  for (const f of flamesOn(w, stage.low))
    drawFlame(stage, f.x, f.y + 6, 0, {
      // What had burned before it ran on burns already.
      size: f.size * left * (w.before ? 1 : smooth((w.ran - f.after) / 0.2)),
      seed: f.seed,
    });
}
/** Its time is up: the flame goes first, then the wax sets and fades. */
export function drawSet(stage: Stage, g: Gone & Wax) {
  if (g.age >= SETS) return;
  drawWax(
    stage,
    { ...g, ran: 9 },
    smooth(g.age / 0.2),
    1 - smooth((g.age - 0.35) / (SETS - 0.35)),
  );
  drawEdge(stage, g, edgeLeft(g.age));
  drawFlames(stage, { ...g, ran: 9 }, 1 - smooth(g.age / 0.22));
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
