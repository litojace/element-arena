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
/** From what a twin holds it by, or a post's coil, to there (px along it). */
const DROPS = 62,
  COIL = 34;
/** How far their current bows over them, and how thick it is (px). */
const OVER = 22,
  THIN = 3;
/** How often it finds a new way (times a second). */
const JUMPS = 3;
/** Between two crooks this near there is no rope to see (px). */
const NONE = 44;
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
/** The rope's own line on the floor: from where one holds it to where the other does. */
const heldFrom = (points: readonly Point[], ties: readonly [Tie, Tie]) =>
  points.map((p, i) => ({
    x: p.x + (i ? (i === points.length - 1 ? ties[1].off : 0) : ties[0].off),
    y: p.y,
  }));
const isShort = (points: readonly Point[]) => {
  const [a, b] = [points[0], points.at(-1)!];
  return points.length === 2 && Math.hypot(b.x - a.x, b.y - a.y) < NONE;
};
/** Held by their crooks, their current jumps from tip to tip, thin, over them. */
function overThem(
  stage: Stage,
  points: readonly Point[],
  ties: [Tie, Tie],
  show: number,
) {
  const [{ tip: a }, { tip: b }] = ties;
  if (!a || !b) return;
  const beat = stage.calm ? 1 : Math.floor(stage.sway * JUMPS);
  stage.stand(Math.max(points[0].y, points.at(-1)!.y) + 16, (g) =>
    drawJump(g, a, b, beat % 2 > 0, beat, show, THIN, OVER),
  );
}
/** Round each crook it is held by it is wound once. */
function wound(
  stage: Stage,
  line: readonly Point[],
  ties: [Tie, Tie],
  show: number,
) {
  for (const [i, { up, tip }] of ties.entries()) {
    const p = line[i ? line.length - 1 : 0];
    if (tip)
      stage.put("knot-0", p.x, p.y + TWIN_FEET + 2, up + TWIN_FEET + 2, {
        scale: 0.62,
        alpha: show,
        clear: true,
        body: "over",
      });
  }
}
/** How far it runs out before it drops. Two near ones don't: a whole turn of it lies as low as it must be jumped. */
const out = ({ up }: Tie, long: number) =>
  Math.min(clearOf(up), Math.max(0, long / 2 - DROPS - TURN));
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
      to = i === points.length - 2 ? ties[1] : POST;
    return nodesBetween(a, b, TURN, (k) => {
      const down = clamp((k * long - out(from, long)) / DROPS),
        up = clamp(((1 - k) * long - out(to, long)) / DROPS);
      return (
        high +
        (from.up - high) * (1 - smooth(down)) +
        (to.up - high) * (1 - smooth(up)) +
        Math.sin(k * long * 0.021 + hum) * (hum ? 3 : 0)
      );
    }).slice(i ? 1 : 0);
  });
}
/** How far its strands have run along it (in quarters of a turn). */
const running = (sway: number) => Math.floor(sway * 9);

export function ropeWarning(stage: Stage, w: RaidWarning) {
  const points = heldFrom(
      stormBeamPoints(
        w,
        { x: w.tx, y: w.ty },
        w.beamPost,
        stormTwinsPosts(stage.state.raid!),
      ),
      tiesOf(stage),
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
    line = heldFrom(rope.points, ties),
    lies = strung(
      line,
      ties,
      SHIN * tight,
      stage.calm ? 0 : stage.time * 26 + 1,
    ),
    grand = stage.grand,
    nodes = grand ? whipped(lies, age, !!ties[0].tip) : lies;
  stage.fx.essential(() => band(stage, rope.points, show));
  overThem(stage, line, ties, show);
  if (isShort(line)) return;
  layRope(stage, nodes, running(stage.sway), show);
  wound(stage, line, ties, show);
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
  const { age, seed } = g,
    left = 1 - smooth((age - SNAPS * 0.5) / (SNAPS * 0.5)),
    ties = tiesOf(stage),
    points = heldFrom(g.points, ties),
    edge = edgeLeft(age);
  // It can hurt nobody now: what it hurt goes first.
  if (edge > 0) band(stage, g.points, edge);
  if (isShort(points)) return;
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
    const from = points[end ? points.length - 1 : 0],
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
