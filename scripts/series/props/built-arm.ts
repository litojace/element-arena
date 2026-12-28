/**
 * An arm built on the champion's bones (engine/skeleton.ts), in the game's own
 * fur and line. Under its torso it is whole; `across` its body, from the side,
 * it is open at the shoulder, and that body's fur runs on into it; `forearm` is
 * what of a whole one is laid again over the body before it.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import type { BentArm, Point } from "../engine/arms";
import type { Armed } from "../engine/resting";
import { BONES } from "../engine/skeleton";
import { BODY_ART_IN_RIG } from "../engine/studio";
import { forearm, thinEnds, wholeArm, type Jointed } from "./arm-outline";
import { LIMB_FURS } from "./furs";
import { drawClaws, drawCreases, drawTufts } from "./paw-marks";
import { layFur } from "./soft-arm";

export interface BuiltArm extends BentArm {
  lies: "behind" | "across";
  /** From the side, the far one: its body is narrow there. */
  far?: boolean;
  /** Only from the elbow on. */
  forearm?: boolean;
  /** Its whole line, up to the shoulder too: over what is not its own fur. */
  inked?: boolean;
}
/** So far behind its joint a hidden shoulder goes on, under the torso; and an
 *  open one, on it. */
const ROOT = { behind: 10, far: 3, across: 2 } as const;
/** So far past the joint the two lines of an open one have their full weight,
 *  less than 0 of `wholeArm`'s root: the one inside the elbow, and the other;
 *  and how long they are on their way there. (Voltkit's come out from under its
 *  scarf as they are.) */
const OPEN: Record<Armed, { inside: number; outside: number; thins: number }> =
  {
    voltkit: { inside: -2.5, outside: -1.5, thins: 0 },
    pyranda: { inside: -5, outside: -3, thins: 6 },
    mossloth: { inside: -5, outside: -3, thins: 6 },
  };
/** Steps the elbow's bend is drawn in, for the fur along it. */
const BEND = 8;

const STEPS = 40;

const part = (a: Point, b: Point, k: number): Point => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
});
/** Its middle, the elbow a little rounded. */
function middle({ shoulder, elbow, paw, half }: Jointed, root: Point) {
  const near = (end: Point) =>
    part(
      elbow,
      end,
      Math.min(0.6, half / Math.hypot(end.x - elbow.x, end.y - elbow.y)),
    );
  const into = near(shoulder),
    out = near(paw),
    line = [root, shoulder];
  for (let i = 0; i <= BEND; i++) {
    const k = i / BEND;
    line.push(part(part(into, elbow, k), part(elbow, out, k), k));
  }
  return evenly([...line, paw]);
}
/** The same line in steps of one length: the fur's tones go by them. */
function evenly(line: readonly Point[]): Point[] {
  const run = [0];
  for (let i = 1; i < line.length; i++)
    run.push(
      run[i - 1] +
        Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y),
    );
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const at = (run[run.length - 1] * i) / STEPS,
      next = Math.max(
        1,
        run.findIndex((it) => it >= at - 1e-6),
      ),
      k = (at - run[next - 1]) / (run[next] - run[next - 1] || 1);
    return part(line[next - 1], line[next], k);
  });
}

export function drawBuiltArm(c: CanvasRenderingContext2D, arm: BuiltArm) {
  const { who, size, lies } = arm,
    unit = size * BODY_ART_IN_RIG,
    fur = LIMB_FURS[who].arm,
    { half, upper, fore } = BONES[who],
    runsOn = ROOT[arm.far ? "far" : lies];
  const local = (p: Point): Point => ({
    x: (p.x - arm.from.x) / unit,
    y: (p.y - arm.from.y) / unit,
  });
  const jointed: Jointed = {
    shoulder: { x: 0, y: 0 },
    elbow: local(arm.elbow),
    paw: local(arm.paw),
    half,
  };
  const { elbow, paw } = jointed,
    root = {
      x: (-elbow.x / upper) * runsOn,
      y: (-elbow.y / upper) * runsOn,
    },
    inside = arm.forearm ? forearm(jointed) : wholeArm(jointed, runsOn);
  const atPaw = (draw: () => void) => {
    c.save();
    c.translate(paw.x, paw.y);
    c.rotate(Math.atan2(elbow.x - paw.x, paw.y - elbow.y));
    draw();
    c.restore();
  };
  c.save();
  c.translate(arm.from.x, arm.from.y);
  c.scale(unit, unit);
  const claws = who === "mossloth";
  if (claws) atPaw(() => drawClaws(c, fur, arm.curls));
  c.save();
  c.clip(inside);
  // Over other things than its body it is solid, all the way up.
  const solid = arm.inked && lies === "across",
    laid = solid ? "behind" : lies;
  const open = (runsOn + 0.5) / (runsOn + upper + fore);
  layFur(
    c,
    middle(jointed, root),
    half * 2,
    solid ? { ...fur, shade: fur.root } : fur,
    laid,
    open,
  );
  if (claws) drawTufts(c, fur, jointed);
  else atPaw(() => drawCreases(c, fur, half));
  c.restore();
  c.strokeStyle = c.fillStyle = fur.ink;
  c.lineWidth = CHAMPION_OUTLINE;
  c.lineJoin = c.lineCap = "round";
  if (lies === "across" && !arm.inked && !arm.forearm) {
    c.lineCap = "butt";
    const open = OPEN[who];
    c.stroke(wholeArm(jointed, open.inside, open.outside));
    if (open.thins)
      c.fill(thinEnds(jointed, open, open.thins, CHAMPION_OUTLINE));
  } else c.stroke(inside);
  c.restore();
}
