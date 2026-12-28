// Chain Lightning: a chain of solid links, swung round the twin and thrown at
// its raider, on from there to the next one near.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { blend, clamp, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import { dot } from "../kit/round";
import { drawSparks, layAlong, type Node, nodesBetween } from "./current";
import { STORM } from "./palette";
import {
  between,
  feetOf,
  isBlue,
  plugOf,
  rimOf,
  SWING,
  swingOf,
  type Point,
} from "./twins";
import { struckEdge } from "../../ultimate-fx/floor-edge";

export const CHAIN_LIFE = 1.15;
/** A link as painted, end to end, and how far apart they hang (px). */
const LINK = 41,
  PITCH = 29;
/** The most links in one throw. */
const MOST = 26;
/** How high it flies: at a raider's chest (px). */
const HIGH = 27;
/** When it leaves the twin (of its wind-up), and how long each jump takes (s). */
const LEAVES = 0.86,
  JUMPS = 0.07;
/** When it goes dark, and has fallen (s). */
const DARK = 0.42,
  DOWN = 0.62;

/** Links lie flat and on edge in turn. */
const linkOf = (blue: boolean) => (i: number) =>
  `link-${(blue ? 2 : 0) + (i % 2)}`;
/** Each link reaches a little into the next. */
const REACH = LINK - 12;

/** Past the rim's wires (px). */
const PAST = 6;
/** The ring it is swung in: how high its middle is, and half its width (px). */
function ringOf(stage: Stage) {
  const rim = rimOf(stage);
  return rim
    ? { up: rim.up, wide: rim.wide + PAST }
    : { up: swingOf(stage), wide: 60 };
}
/** Where a throw towards `to` leaves the twin at `at`: off its rim, on that side. */
function leaves(stage: Stage, at: Point, to: Point): Node {
  const rim = rimOf(stage),
    way = Math.atan2(to.y - at.y, to.x - at.x);
  return rim
    ? {
        x: at.x + Math.cos(way) * (rim.wide + PAST),
        y: at.y + Math.max(0, Math.sin(way)) * SWING,
        up: rim.up,
      }
    : { ...at, up: plugOf(stage) };
}
export function chainWarning(stage: Stage, w: RaidWarning) {
  const k = stage.progress(w),
    blue = isBlue(stage),
    { x, y } = stage.boss,
    links = Math.round((stage.low ? 6 : 9) * smooth(k / 0.6)),
    thrown = clamp((k - LEAVES) / (1 - LEAVES)),
    ring = ringOf(stage);
  // Swung round it, faster and faster.
  const turn = stage.sway * (6 + 5 * k);
  if (thrown < 0.5)
    for (let i = 0; i < links; i++) {
      const a = turn - i * 0.5;
      stage.put(
        linkOf(blue)(i),
        x + Math.cos(a) * ring.wide,
        y + 13,
        ring.up - Math.sin(a) * SWING,
        {
          scale: 0.86,
          turn: Math.atan2(Math.cos(a) * SWING, -Math.sin(a) * ring.wide),
          alpha: smooth(k * 6) * (1 - smooth(thrown * 2)),
          depth: Math.sin(a) > 0 ? stage.beforeBoss() : stage.behindBoss(),
        },
      );
    }
  if (thrown > 0) {
    const to = feetOf(w),
      from = leaves(stage, { x, y: y + 13 }, to);
    throwLinks(stage, [from, between(from, to, thrown)], blue);
  }
}
/** How much of a chain's length lies along the floor, when it also comes down this far: its links are as long either way. */
function lying(a: Point, b: Point, down: number) {
  const seen = Math.hypot(b.x - a.x, b.y - a.y + down);
  return seen > 1 ? Math.min(1, Math.hypot(b.x - a.x, b.y - a.y) / seen) : 1;
}
function throwLinks(stage: Stage, [from, to]: [Node, Point], blue: boolean) {
  const plug = from.up;
  layAlong(
    stage,
    nodesBetween(from, to, PITCH * 1.35 * lying(from, to, plug - HIGH), (k) =>
      mix(plug, HIGH, k),
    ),
    REACH,
    linkOf(blue),
    {},
  );
}
/** Still there as it lands: anyone inside was near enough to be next. */
function drawReach(stage: Stage, c: Landing["cast"], age: number) {
  const show = struckEdge(age);
  if (show <= 0) return;
  stage.fx.essential(() => {
    for (const [width, color, alpha] of [
      [7, STORM.line, 0.4],
      [3, STORM.gold[3], 0.9],
    ])
      stage.fx.floorSolid
        .lineStyle(width, color, alpha * show)
        .strokeCircle(c.x, c.y, c.radius);
  });
}
/**
 * Who it runs through: the twin, then each raider it struck, in turn. The hit
 * is seen a moment before the server's list of them comes, so only that list
 * is kept.
 */
export function struck(stage: Stage, hit: Landing<{ through: Point[] }>) {
  const { cast: c, kept } = hit;
  if (kept.through) return kept.through;
  const named = stage.state.raid!.stormChain?.points,
    through = [
      { x: stage.boss.x, y: stage.boss.y + 13 },
      ...(named?.length ? named : [{ x: c.x, y: c.y }]).map(feetOf),
    ];
  if (named?.length) kept.through = through;
  return through;
}
export function drawChain(stage: Stage, hit: Landing<{ through: Point[] }>) {
  const through = struck(stage, hit),
    { cast: c, age } = hit,
    blue = isBlue(stage),
    longs = through
      .slice(1)
      .map((b, i) => Math.hypot(b.x - through[i].x, b.y - through[i].y)),
    all = longs.reduce((a, b) => a + b, 0),
    pitch = Math.max(PITCH, all / MOST),
    dark = smooth((age - DARK) / 0.14),
    fell = clamp((age - DARK) / (DOWN - DARK)),
    // It drops and hops once.
    high = 1 - fell ** 2 + (fell >= 1 ? hop(age - DOWN) : 0),
    left = 1 - smooth((age - 0.72) / 0.4),
    tint = blend(0xffffff, 0x4d5a75, dark);
  drawReach(stage, c, age);
  let first = 0;
  for (let i = 1; i < through.length; i++) {
    // The throw itself got there with the hit; then it jumps on.
    const came =
      stage.calm || i === 1 ? 1 : clamp((age - (i - 2) * JUMPS) / JUMPS + 0.15);
    if (came <= 0) break;
    const start =
        i === 1
          ? leaves(stage, through[0], through[1])
          : { ...through[i - 1], up: HIGH },
      from = start.up,
      shake = (1 - dark) * (stage.calm ? 0 : 3.4),
      nodes: Node[] = nodesBetween(
        start,
        between(start, through[i], came),
        pitch * lying(start, through[i], from - HIGH),
        (k) =>
          Math.max(
            4,
            mix(from, HIGH, smooth(k * 3)) * high +
              Math.sin(k * 9 + age * 60) * shake,
          ),
      ),
      before = first;
    layAlong(
      stage,
      nodes,
      Math.min(REACH, pitch),
      (n) => linkOf(blue)(before + n),
      {
        alpha: left,
        tint,
      },
    );
    first += nodes.length - 1;
  }
  // The bite at each it struck.
  if (stage.calm) return;
  for (const [i, p] of through.slice(1).entries())
    drawSparks(
      stage,
      thrownRound(
        p.x,
        p.y,
        12,
        stage.low ? 4 : 8,
        [80, 220],
        [110, 260],
        c.id + i * 40,
      ),
      age - i * JUMPS,
      0.55,
      blue,
      HIGH * 0.5,
    );
  // Its rattle, going out: a last blink here and there along it.
  if (age > DARK && age < 0.8 && !stage.low)
    for (let i = 1; i < through.length; i++) {
      const p = between(through[i - 1], through[i], hash(c.id + i));
      dot(stage.fx.solid, STORM.spark, 1 - smooth((age - DARK) / 0.38), {
        x: p.x,
        y: p.y - 8,
        r: 3,
      });
    }
}
const hop = (since: number) =>
  Math.max(0, Math.sin(clamp(since / 0.16) * (TAU / 2))) * 0.28;
