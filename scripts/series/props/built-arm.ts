/**
 * An arm built on the champion's bones (engine/skeleton.ts), in the game's own
 * fur and line. Under its torso it is whole; `across` its body, from the side,
 * it is open at the shoulder, and that body's fur runs on into it. From the
 * front one that folds in before its torso is drawn in three: whole under it,
 * its forearm over it, and the crook that joins them (crook.ts).
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import type { BentArm, Point } from "../engine/arms";
import type { Armed } from "../engine/resting";
import { BONES } from "../engine/skeleton";
import { BODY_ART_IN_RIG } from "../engine/studio";
import {
  edgeOf,
  foreEdge,
  forearm,
  middleOf,
  roundPaw,
  wholeArm,
  type Jointed,
} from "./arm-outline";
import { drawBracer } from "./bracer";
import { crookOf } from "./crook";
import { openShoulder } from "./open-shoulder";
import { LIMB_FURS, type ShoulderAt } from "./furs";
import { drawClaws, drawCreases, drawTufts } from "./paw-marks";
import { drawFadingIn, part, pathOf, runOf } from "./polyline";
import { drawWristCoils } from "./wrist-coils";
import { layFur, type Lies } from "./limb-fur";
import { drawSleeve, drawSleevesShade, type Sleeve } from "./sleeve";

export interface BuiltArm extends BentArm {
  lies: Lies;
  /** Where on its body its shoulder is, and how that body leans. */
  at: ShoulderAt;
  lean: number;
  /** From the side, the far one: its body is narrow there. */
  far?: boolean;
  /** Folded in before its torso: that torso's side, from its flank up, in the
   *  place's units (torso-edge.ts). */
  side?: readonly Point[];
  /** Lying on its torso from the front: that side too. Its own line goes on
   *  from that one (open-shoulder.ts). */
  under?: readonly Point[];
  /** Only its forearm, or its crook: over the torso. Only what of that torso's
   *  side is outside the arm. Or only its fur, solid: under the torso that the
   *  open shoulder of one that reaches forward grows out of. */
  only?: "forearm" | "crook" | "flank" | "root";
  /** Nothing it wears covers its shoulder, as a scarf else does. */
  bare?: boolean;
  /** Its whole line, up to the shoulder too: over what is not its own fur. */
  inked?: boolean;
  /** Of the coat it wears: the arm comes out of it. */
  sleeve?: Sleeve;
}
/** So far behind its joint a hidden shoulder goes on, under the torso; and an
 *  open one, on it. */
const ROOT = { behind: 10, far: 3, across: 2 } as const;
/** So far past the joint (less than 0) the two lines of an open one begin, the
 *  one inside the elbow and the other; and how long they take to their full
 *  weight. (Voltkit's come out from under its scarf as they are, however far its
 *  head lifts that.) */
const BARE = { inside: 0.5, outside: 2, thins: 10 } as const;
const OPEN: Record<Armed, { inside: number; outside: number; thins: number }> =
  {
    voltkit: { inside: 0.8, outside: 0.8, thins: 0 },
    pyranda: BARE,
    mossloth: BARE,
    cindrake: BARE,
    coilemur: BARE,
  };
/** How far down its forearm Cindrake's bracer is: clear of the bent elbow, and of
 *  the paw's creases. */
const BRACER_AT = 0.42;
/** And Coilemur's copper coils. */
const COILS_AT = 0.44;
/** Steps of one length along its middle: the fur's tones go by them. */
const STEPS = 40;
function evenly(line: readonly Point[]): Point[] {
  const run = runOf(line);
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
/** Wide enough for a crook's corner too; all of it is clipped to its shape. */
const FUR_WIDE = 2.7;

/** What a sleeve may show of an arm: from the elbow down one edge, round the
 *  paw and back up. */
function outOfSleeve(arm: Jointed): Point[] {
  const [inner, outer] = (["inner", "outer"] as const).map((side) => {
    const edge = foreEdge(arm, side);
    return Array.from({ length: 13 }, (_, i) => edge.at((edge.long * i) / 12));
  });
  return [...inner, ...roundPaw(arm), ...outer.reverse()];
}
export function drawBuiltArm(c: CanvasRenderingContext2D, arm: BuiltArm) {
  const { who, size, lies, only } = arm,
    unit = size * BODY_ART_IN_RIG,
    fur = LIMB_FURS[who].arm,
    { half, upper, fore } = BONES[who],
    runsOn = ROOT[arm.far ? "far" : lies],
    claws = who === "mossloth",
    pen = { ink: fur.ink, wide: CHAMPION_OUTLINE };
  const local = (p: Point): Point => ({
    x: (p.x - arm.from.x) / unit,
    y: (p.y - arm.from.y) / unit,
  });
  const jointed: Jointed = {
      shoulder: { x: 0, y: 0 },
      elbow: local(arm.elbow),
      paw: local(arm.paw),
      half,
    },
    { elbow, paw } = jointed,
    crook = arm.side && crookOf(jointed, arm.side.map(local)),
    shoulder =
      arm.under && !arm.inked && !arm.sleeve
        ? openShoulder(
            jointed,
            arm.under.map(local),
            arm.at === "left" ? -1 : 1,
          )
        : undefined;
  /** On the forearm, 0 at the elbow and 1 in its paw, turned as it is. */
  const onForearm = (k: number, draw: () => void) => {
    const at = part(elbow, paw, k);
    c.save();
    c.translate(at.x, at.y);
    c.rotate(Math.atan2(elbow.x - paw.x, paw.y - elbow.y));
    draw();
    c.restore();
  };
  // Over other things than its body it is solid, all the way up.
  const solid = arm.inked && lies === "across";
  /** Its fur from so far behind its shoulder's joint on. */
  const inFur = (
    shape: Path2D,
    how: Lies = solid ? "behind" : lies,
    root: number = runsOn,
  ) => {
    c.save();
    c.clip(shape);
    layFur(c, evenly(middleOf(jointed, root)), half * FUR_WIDE, {
      fur: solid ? { ...fur, shade: fur.root } : fur,
      lies: how,
      joint: (root + 0.5) / (root + upper + fore),
      grows:
        arm.at === "side" || solid
          ? undefined
          : { who, at: arm.at, lean: arm.lean, root },
    });
    if (claws) drawTufts(c, fur, jointed);
    else onForearm(1, () => drawCreases(c, fur, half));
    c.restore();
  };
  const ink = (line: readonly Point[]) => {
    c.strokeStyle = pen.ink;
    c.lineWidth = pen.wide;
    c.lineJoin = c.lineCap = "round";
    c.stroke(pathOf(line));
  };
  /** Its forearm, out of a sleeve that hides the rest. */
  const drawSleeved = (sleeve: Sleeve) => {
    const line = outOfSleeve(jointed),
      shape = pathOf(line);
    if (claws) onForearm(1, () => drawClaws(c, fur, arm.curls));
    c.save();
    c.clip(shape);
    layFur(c, evenly(middleOf(jointed, runsOn)), half * FUR_WIDE, {
      fur,
      lies: "behind",
      joint: 0,
    });
    if (claws) drawTufts(c, fur, jointed);
    else onForearm(1, () => drawCreases(c, fur, half));
    c.restore();
    drawSleevesShade(c, jointed, fur.shade, shape, sleeve);
    ink(line);
    drawSleeve(c, jointed, sleeve, {
      lies: solid ? "behind" : lies,
      root: runsOn,
      ink: fur.ink,
    });
  };
  const wears = () => {
    if (who === "cindrake") onForearm(BRACER_AT, () => drawBracer(c, fur.ink));
    if (who === "coilemur") onForearm(COILS_AT, () => drawWristCoils(c));
  };
  c.save();
  c.translate(arm.from.x, arm.from.y);
  c.scale(unit, unit);
  if (arm.sleeve) drawSleeved(arm.sleeve);
  else if (only === "flank")
    for (const line of crook ? [crook.below] : (shoulder?.flank ?? []))
      drawFadingIn(c, line, 0, pen);
  else if (only === "root") {
    if (shoulder) inFur(pathOf(shoulder.shape), "behind", ROOT.behind);
  } else if (only === "crook" && crook) {
    inFur(pathOf(crook.corner));
    drawFadingIn(c, crook.line, crook.thins, pen);
    // (The turn's fur and line reach over the bracer's upper corner.)
    wears();
  } else {
    if (claws) onForearm(1, () => drawClaws(c, fur, arm.curls));
    if (crook && !only) inFur(pathOf(crook.web));
    const shape =
      only === "forearm"
        ? forearm(jointed, crook?.joins)
        : (shoulder?.shape ?? wholeArm(jointed, runsOn));
    inFur(pathOf(only === "forearm" && crook ? forearm(jointed) : shape));
    if (lies === "across" && !arm.inked && !only) {
      if (shoulder) {
        drawFadingIn(c, shoulder.under, shoulder.thins, pen);
        ink(shoulder.over);
        ink(roundPaw(jointed));
      } else {
        // (From the side its body's fur runs on into it.)
        const { inside, outside, thins } = arm.bare ? BARE : OPEN[who],
          into = edgeOf(jointed, "inner", inside),
          back = edgeOf(jointed, "outer", outside);
        drawFadingIn(c, into, thins, pen);
        drawFadingIn(c, back, thins, pen);
        ink([into.at(-1)!, ...roundPaw(jointed), back.at(-1)!]);
      }
    } else if (crook && !only)
      // (Its inner edge is the crook's, over the torso.)
      ink([
        ...roundPaw(jointed),
        ...edgeOf(jointed, "outer", runsOn).reverse(),
      ]);
    else ink(shape);
    wears();
  }
  c.restore();
}
