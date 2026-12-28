// Link Beam ★: the twins' two currents twisted into one skipping rope, taut
// from twin to twin at the height it has to be jumped. It snaps at the end.
import {
  STORM_TWINS as S,
  stormBeamPoints,
  stormTwinsPosts,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { clamp, easeOut, hash, mix, overshoot, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import type { Gone, Thing } from "../kit/vanished";
import {
  drawCord,
  drawJump,
  drawSparks,
  nodesBetween,
  type Node,
} from "./current";
import { STORM } from "./palette";
import { layRope, TURN } from "./rope-lay";
import { drawRopeShow, drawSnap, whipped } from "./rope-show";
import {
  between,
  clearOf,
  TWIN_FEET,
  tiesOf,
  type Point,
  type Tie,
} from "./twins";
import { edgeLeft } from "../../ultimate-fx/floor-edge";

/** How high it is off the floor: a raider's shins (px). */
export const SHIN = 16;
/** From a twin's plug or chest, or a post's coil, down to there (px along it). */
const DROPS = 62,
  COIL = 34;
/** How far their current bows over them (px). */
const OVER = 34;
/** From where a rope is tied up to the tip (px). */
const TIP = 24;
/** How long it takes to pull taut, and its ends to fly back (s). */
const TAUT = 0.2;
export const SNAPS = 0.55;
/** The warning's own red (raid-storm-twins-art.ts): it still hurts. */
const DANGER = 0xff7799;

export interface Rope extends Thing {
  points: Point[];
}
/** The rope as it is now: one of the fight's things. */
export function ropeNow(stage: Stage): Rope[] {
  const beam = stage.state.raid!.stormBeam;
  return beam
    ? [
        {
          key: "rope",
          kind: "rope",
          ...beam.points[0],
          radius: S.link.width,
          points: beam.points,
        },
      ]
    : [];
}
/** Just what it hurts: `width` each way of its line, on the floor. */
function band(stage: Stage, points: readonly Point[], alpha: number) {
  const g = stage.fx.floorSolid,
    wide = S.link.width;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      nx = (-(b.y - a.y) / long) * wide,
      ny = ((b.x - a.x) / long) * wide;
    g.fillStyle(DANGER, 0.3 * alpha).fillPoints(
      [
        { x: a.x + nx, y: a.y + ny },
        { x: b.x + nx, y: b.y + ny },
        { x: b.x - nx, y: b.y - ny },
        { x: a.x - nx, y: a.y - ny },
      ],
      true,
    );
    // Its shadow, right under it: how high it is can be told from this.
    g.lineStyle(9, STORM.line, 0.42 * alpha).lineBetween(a.x, a.y, b.x, b.y);
    g.lineStyle(2.5, 0xffd3dc, 0.9 * alpha)
      .lineBetween(a.x + nx, a.y + ny, b.x + nx, b.y + ny)
      .lineBetween(a.x - nx, a.y - ny, b.x - nx, b.y - ny);
  }
}
/** Tips this far out (px) are leaning away from each other: they hold on lower down. */
const APART = 24;
/** Are the two hooked into each other, their tips away on both sides? */
function hooked(points: readonly Point[], ties: readonly [Tie, Tie]) {
  const way = Math.sign(points.at(-1)!.x - points[0].x);
  return ties[0].off * way < -APART && ties[1].off * way > APART;
}
/** Where the rope is held: at their tips, or where they are hooked. */
const heldAt = (points: readonly Point[], ties: [Tie, Tie]): [Tie, Tie] =>
  hooked(points, ties)
    ? [
        { up: SHIN, off: 0 },
        { up: SHIN, off: 0 },
      ]
    : ties;
/** Hooked, their current also jumps over them from tip to tip. */
function overThem(
  stage: Stage,
  points: readonly Point[],
  ties: [Tie, Tie],
  show: number,
) {
  if (!hooked(points, ties)) return;
  const [a, b] = [points[0], points.at(-1)!].map((p, i) => ({
      x: p.x + ties[i].off,
      y: p.y + TWIN_FEET - ties[i].up - TIP,
    })),
    beat = stage.calm ? 1 : Math.floor(stage.sway * 9);
  stage.stand(Math.max(points[0].y, points.at(-1)!.y) + 16, (g) =>
    drawJump(g, a, b, beat % 2 > 0, beat, show, 5, OVER),
  );
}
/** How far it runs out before it drops. Two near ones don't: a whole turn of it lies as low as it must be jumped. */
const out = ({ up, off }: Tie, long: number) =>
  Math.min(
    Math.max(clearOf(up), LEANT * Math.abs(off)),
    Math.max(0, long / 2 - DROPS - TURN),
  );
/** Tied to a tip that leans, it runs out this much of the lean before it drops. */
const LEANT = 0.7;
/** At a post it is wound round the coil. */
const POST: Tie = { up: COIL, off: 0 };
/** The whole rope's nodes: tied to both twins, round the post between. */
function strung(
  points: readonly Point[],
  ties: readonly [Tie, Tie],
  high: number,
  hum: number,
): Node[] {
  return points.slice(1).flatMap((b, i) => {
    const a = points[i],
      long = Math.hypot(b.x - a.x, b.y - a.y),
      from = i ? POST : ties[0],
      to = i === points.length - 2 ? ties[1] : POST,
      /** How much of each lean is left, so far along it. */
      leant = (far: number, tie: Tie) =>
        tie.off * (1 - smooth(far / (out(tie, long) + DROPS)));
    const nodes = nodesBetween(a, b, TURN, (k) => {
      const down = clamp((k * long - out(from, long)) / DROPS),
        up = clamp(((1 - k) * long - out(to, long)) / DROPS);
      return (
        high +
        (from.up - high) * (1 - smooth(down)) +
        (to.up - high) * (1 - smooth(up)) +
        Math.sin(k * long * 0.021 + hum) * (hum ? 3 : 0)
      );
    });
    return nodes
      .map((n, j) => {
        const far = (j / (nodes.length - 1)) * long;
        return { ...n, x: n.x + leant(far, from) + leant(long - far, to) };
      })
      .slice(i ? 1 : 0);
  });
}
/** How far its strands have run along it (in quarters of a turn). */
const running = (sway: number) => Math.floor(sway * 9);

export function ropeWarning(stage: Stage, w: RaidWarning) {
  const points = stormBeamPoints(
      w,
      { x: w.tx, y: w.ty },
      w.beamPost,
      stormTwinsPosts(stage.state.raid!),
    ),
    k = stage.progress(w),
    longs = points
      .slice(1)
      .map((b, i) => Math.hypot(b.x - points[i].x, b.y - points[i].y)),
    all = longs.reduce((a, b) => a + b, 0),
    /** The place so far along it. */
    at = (far: number) => {
      let i = 0;
      while (i < longs.length - 1 && far > longs[i]) far -= longs[i++];
      return between(points[i], points[i + 1], far / (longs[i] || 1));
    },
    reach = (all / 2) * smooth(k / 0.96),
    slack = 13 * (1 - k) + 3;
  // Each lets out its own end, slack on the floor, until the two meet.
  for (const blue of [false, true]) {
    const count = Math.max(2, Math.ceil(reach / 11)),
      cord = Array.from({ length: count + 1 }, (_, i) => {
        const far = (reach * i) / count,
          p = at(blue ? all - far : far),
          loose = slack * Math.min(1, far / 50),
          wave = Math.sin(far * 0.062 + (blue ? 2 : 0) - stage.sway * 5);
        return {
          x: p.x + Math.cos(far * 0.03) * 2,
          y: p.y + wave * loose * Math.min(1, (reach - far) / 24 + 0.35),
        };
      });
    drawCord(stage.fx.floorSolid, cord, blue, smooth(k * 6), 8);
  }
}
export function drawRope(stage: Stage, rope: Rope) {
  const beam = stage.state.raid!.stormBeam!,
    age = S.link.seconds - (beam.until - stage.time),
    tight = stage.calm ? 1 : overshoot(age / TAUT),
    show = stage.calm ? smooth(age / 0.12) : 1,
    ties = tiesOf(stage),
    lies = strung(
      rope.points,
      heldAt(rope.points, ties),
      SHIN * tight,
      stage.calm ? 0 : stage.time * 26 + 1,
    ),
    grand = stage.grand,
    nodes = grand ? whipped(lies, age) : lies;
  stage.fx.essential(() => band(stage, rope.points, show));
  layRope(stage, nodes, running(stage.sway), show);
  overThem(stage, rope.points, ties, show);
  if (stage.calm) return;
  // The knot in it runs from one to the other and back.
  const long = nodes.length - 1,
    turn = (age * 0.75) % 2,
    far = Math.min(0.94, Math.max(0.06, turn < 1 ? turn : 2 - turn)) * long,
    i = Math.min(long - 1, Math.floor(far)),
    a = nodes[i],
    b = nodes[i + 1],
    p = between(a, b, far - i);
  stage.put(
    `knot-${Math.floor(stage.sway * 9) % 3}`,
    p.x,
    p.y,
    mix(a.up, b.up, far - i),
    { scale: 0.86, clear: true },
  );
  if (grand) drawRopeShow(stage, nodes, age);
}
/** Snapped in its middle: each half flies back to its own twin. */
export function drawSnapped(stage: Stage, g: Gone & Rope) {
  const { points, age, seed } = g,
    left = 1 - smooth((age - SNAPS * 0.5) / (SNAPS * 0.5)),
    ties = heldAt(points, tiesOf(stage)),
    edge = edgeLeft(age);
  // It can hurt nobody now: what it hurt goes first.
  if (edge > 0) band(stage, points, edge);
  if (stage.calm) {
    layRope(
      stage,
      strung(points, ties, SHIN, 0),
      0,
      1 - smooth(age / (SNAPS * 0.8)),
    );
    return;
  }
  const back = 1 - easeOut(age / SNAPS),
    whip = Math.sin(age * 34) * 15 * back;
  for (const end of [0, 1]) {
    const ground = points[end ? points.length - 1 : 0],
      from = { x: ground.x + ties[end].off, y: ground.y },
      next = points[end ? points.length - 2 : 1],
      // Bent round a post, it lets go of the post first.
      to = points.length > 2 ? next : between(from, next, 0.5);
    if (back <= 0.04) continue;
    const nodes = nodesBetween(
      from,
      between(from, to, back),
      TURN,
      (k) =>
        mix(ties[end].up, SHIN, smooth(k * 2)) +
        Math.sin(k * 5) * whip +
        30 * k * (1 - back),
    );
    layRope(stage, nodes, running(age), left, true);
  }
  const middle =
    points.length > 2 ? points[1] : between(points[0], points[1], 0.5);
  if (stage.fx.lavish)
    drawSnap(stage, { x: middle.x, y: middle.y - SHIN }, age);
  drawSparks(
    stage,
    thrownRound(
      middle.x,
      middle.y,
      10,
      stage.low ? 5 : 11,
      [90, 260],
      [90, 230],
      seed + Math.round(hash(seed) * 9),
    ),
    age,
    SNAPS,
    "both",
    SHIN,
  );
}
