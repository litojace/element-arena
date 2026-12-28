/**
 * An arm a scene bends itself, in the game's own shape for one
 * (plush/arm-shape.ts): softly tapering, bent once, round at the paw. Solid
 * all along: nothing under it shows through. One that lies `across` its own
 * body is open where it leaves it: no line there, and its fur is the body's
 * own at that spot; one `behind` its body is whole, its root out of sight
 * under the torso.
 *
 * Drawn in the body's own art units (champion-redesign/frame.ts).
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { mixHex } from "../../../apps/client/src/champion-markings";
import {
  armShape,
  type ArmLies,
} from "../../../apps/client/src/champion-redesign/plush/arm-shape";
import type { Point } from "../engine/arms";
import type { Draw } from "../engine/within";
import type { Armed } from "../engine/resting";
import { BODY_ART_IN_RIG } from "../engine/studio";
import { mix } from "../engine/time";
import { drawClaws, drawCreases } from "./paw-marks";
import {
  DOWN_THE_BODY,
  LIMB_FURS,
  SHOULDER_FURS,
  type LimbFur,
  type ShoulderAt,
} from "./furs";

export interface SoftArm {
  who: Armed;
  /** The shoulder, the elbow, and the middle of the paw's end, in
   *  the place's units. */
  from: Point;
  elbow: Point;
  paw: Point;
  /** The place's units a rig unit. */
  size: number;
  lies: Exclude<ArmLies, "grown">;
  /** Where on its body its shoulder is, for one `across` it; and how that
   *  body leans, 0 upright. */
  at?: ShoulderAt;
  lean?: number;
  /** The side its paw closes to, 1 to the picture's right of one that
   *  hangs. */
  curls?: 1 | -1;
  /** Its whole line, up to the shoulder too: over what is not its own fur
   *  (engine/within.ts). */
  inked?: boolean;
  /** Draws the body it is on, in the view its canvas has: so the shoulder of
   *  one `across` it is that very body, however it leans. */
  itsBody?: Draw;
}

/** Half as wide as it is, from the root to the paw, as the game writes its
 *  arms (plush/arm-poses.ts). */
const HALVES: Record<Armed, readonly number[]> = {
  voltkit: [6.8, 7.4, 7, 7.4, 7],
  pyranda: [6.8, 7.4, 7.1, 7.6, 7.2],
  mossloth: [6.8, 7.9, 8.2, 8.7, 8.4],
};
/** How far it runs on past its joint: into the body it comes out from under;
 *  of one on its body only so far that its lines stay on that body. */
const ROOT: Record<SoftArm["lies"], number> = { behind: 9, across: 3 };
/** Points its middle line is drawn through. */
const STEPS = 10;
/** Steps its fur changes tone in. */
const SHADES = 60;
/** So far past the shoulder's joint the two lines of an open one have their
 *  full weight, the front one and the back one. (Voltkit's comes out from
 *  under its scarf.) */
const STARTS: Record<Armed, readonly [front: number, back: number]> = {
  voltkit: [-2, -1],
  pyranda: [2, 1],
  mossloth: [2, 1],
};
/** How much of it, from the root, is laid in one stroke. */
const UPPER = 0.6;

type At = { x: number; y: number };
const between = (a: At, b: At, k: number): At => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
});
const apart = (a: At, b: At) => Math.hypot(b.x - a.x, b.y - a.y);

/** Its middle line, evenly spaced, the elbow as round as the arm is thick. */
function middleLine(root: At, elbow: At, paw: At, half: number): At[] {
  const upper = apart(root, elbow),
    fore = apart(elbow, paw);
  const ways =
    ((root.x - elbow.x) * (paw.x - elbow.x) +
      (root.y - elbow.y) * (paw.y - elbow.y)) /
    (upper * fore || 1);
  const angle = Math.acos(Math.max(-1, Math.min(1, ways)));
  const cut = Math.min(
    (half * 1.25) / Math.max(0.05, Math.tan(angle / 2)) + half * 0.5,
    upper * 0.9,
    fore * 0.9,
  );
  const into = between(elbow, root, cut / (upper || 1)),
    out = between(elbow, paw, cut / (fore || 1));
  const fine: At[] = [root];
  for (let i = 0; i <= 12; i++) {
    const k = i / 12;
    fine.push(between(between(into, elbow, k), between(elbow, out, k), k));
  }
  fine.push(paw);
  const run = [0];
  for (let i = 1; i < fine.length; i++)
    run.push(run[i - 1] + apart(fine[i - 1], fine[i]));
  const long = run[run.length - 1];
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const at = (long * i) / STEPS;
    const next = Math.max(
      1,
      run.findIndex((it) => it >= at - 1e-6),
    );
    const step = run[next] - run[next - 1] || 1;
    return between(fine[next - 1], fine[next], (at - run[next - 1]) / step);
  });
}
const halfAt = (halves: readonly number[], k: number) => {
  const at = k * (halves.length - 1),
    i = Math.min(halves.length - 2, Math.floor(at));
  return mix(halves[i], halves[i + 1], at - i);
};

/** The fur its body has round that shoulder, down the body. */
function bodysFur(
  c: CanvasRenderingContext2D,
  who: Armed,
  at: ShoulderAt,
  lean: number,
) {
  const [from] = DOWN_THE_BODY,
    to = DOWN_THE_BODY[DOWN_THE_BODY.length - 1],
    x = -Math.sin(lean) / BODY_ART_IN_RIG,
    y = Math.cos(lean) / BODY_ART_IN_RIG;
  const fur = c.createLinearGradient(x * from, y * from, x * to, y * to);
  SHOULDER_FURS[who][at].forEach((color, i) =>
    fur.addColorStop((DOWN_THE_BODY[i] - from) / (to - from), color),
  );
  return fur;
}
/** Fur that begins as its body's own at that shoulder, so where no line parts
 *  the two nobody sees where one ends (from the front, props/crook.ts). */
interface Grows {
  who: Armed;
  at: ShoulderAt;
  lean: number;
  /** How far behind its joint the middle line begins. */
  root: number;
}
/** So far past the joint, in the body's art units, the body's own fur goes on
 *  into the arm; from there it turns to the arm's all the way to the elbow. */
const BODYS_TO = 1;
/** What the body's own fur is that far down it from the shoulder, in the
 *  body's art units. */
function bodysAt({ who, at }: Grows, down: number) {
  const colors = SHOULDER_FURS[who][at],
    rig = down * BODY_ART_IN_RIG,
    next = DOWN_THE_BODY.findIndex((it) => it >= rig);
  if (next === 0) return colors[0];
  if (next < 0) return colors[colors.length - 1];
  const from = DOWN_THE_BODY[next - 1];
  return mixHex(
    colors[next - 1],
    colors[next],
    (rig - from) / (DOWN_THE_BODY[next] - from),
  );
}
/** The fur along the middle line, each stretch over the one before it, so a
 *  forearm folded back lies over its own upper arm. */
export function layFur(
  c: CanvasRenderingContext2D,
  line: readonly At[],
  wide: number,
  {
    fur,
    lies,
    joint,
    grows,
  }: {
    fur: LimbFur;
    lies: SoftArm["lies"];
    /** How far along it, 0 to 1, an open one is still its body's fur. */
    joint: number;
    grows?: Grows;
  },
) {
  const tones = (k: number) =>
    k < 0.55
      ? mixHex(fur.root, fur.middle, k / 0.55)
      : mixHex(fur.middle, fur.tip, (k - 0.55) / 0.45);
  const last = SHADES,
    fine: At[] = Array.from({ length: SHADES + 1 }, (_, i) => {
      const at = (i / SHADES) * (line.length - 1),
        j = Math.min(line.length - 2, Math.floor(at));
      return between(line[j], line[j + 1], at - j);
    }),
    // The upper stretch, in one stroke: what fades in must not lie twice.
    upper = Math.ceil(last * UPPER);
  const along = (from: number, to: number) => {
    c.beginPath();
    c.moveTo(fine[from].x, fine[from].y);
    for (let i = from + 1; i <= to; i++) c.lineTo(fine[i].x, fine[i].y);
    c.stroke();
  };
  const long = line.reduce(
      (sum, it, i) => sum + (i ? apart(line[i - 1], it) : 0),
      0,
    ),
    [begins, next] = line,
    // (Straight along the upper arm, for one whose fur is its body's there.)
    ends = grows
      ? between(begins, next, (long * UPPER) / (apart(begins, next) || 1))
      : fine[upper];
  const shade = c.createLinearGradient(begins.x, begins.y, ends.x, ends.y);
  if (lies === "across") {
    // (Nothing, over its body's fur, which is under it already.)
    shade.addColorStop(0, `${fur.middle}00`);
    shade.addColorStop(Math.min(joint / UPPER, 0.4), `${fur.middle}00`);
    shade.addColorStop(Math.min((joint * 3) / UPPER, 0.8), tones(joint * 3));
  } else if (grows) {
    const down =
        (Math.cos(grows.lean) * (next.y - begins.y) -
          Math.sin(grows.lean) * (next.x - begins.x)) /
        (apart(begins, next) || 1),
      stop = (past: number) => (grows.root + past) / (long * UPPER);
    for (const past of [-grows.root, -5, 0, BODYS_TO])
      shade.addColorStop(stop(past), bodysAt(grows, past * down));
  } else shade.addColorStop(0, mixHex(fur.root, fur.shade, 0.7));
  shade.addColorStop(grows ? 0.8 : 0.9, tones(UPPER));
  c.lineWidth = wide * 1.5;
  c.lineJoin = "round";
  c.lineCap = "butt";
  c.strokeStyle = shade;
  along(0, upper);
  // Then on past the paw's middle, over its round end. (Flat ends: a round one
  // would lie back over the stretch before it, and show as a ring.)
  const [near, end] = [fine[last - 1], fine[last]];
  const past = wide / (apart(near, end) || 1);
  fine.push({
    x: end.x + (end.x - near.x) * past,
    y: end.y + (end.y - near.y) * past,
  });
  for (let i = upper; i <= last; i++) {
    c.strokeStyle = tones(Math.min(1, (i + 0.5) / last));
    along(i - 3, i + 1);
  }
}

export function drawSoftArm(c: CanvasRenderingContext2D, arm: SoftArm) {
  const { who, from, elbow, paw, size, lies } = arm;
  const unit = size * BODY_ART_IN_RIG;
  const local = (p: Point): At => ({
    x: (p.x - from.x) / unit,
    y: (p.y - from.y) / unit,
  });
  const halves = HALVES[who],
    fur = LIMB_FURS[who].arm;
  const bent = local(elbow),
    long = Math.hypot(bent.x, bent.y) || 1;
  const root = {
    x: (-bent.x / long) * ROOT[lies],
    y: (-bent.y / long) * ROOT[lies],
  };
  const line = middleLine(root, bent, local(paw), halves[2]);
  const spine = line.map(
    ({ x, y }, i) => [x, y, halfAt(halves, i / STEPS)] as const,
  );
  const runs = line.reduce(
    (sum, at, i) => sum + (i ? apart(line[i - 1], at) : 0),
    0,
  );
  const [front, back] = STARTS[who].map((past) => (ROOT[lies] + past) / runs);
  const { fill, edge, crease } = armShape(
    spine,
    lies,
    arm.inked ? [0, 0] : [front, back],
  );
  const inside = new Path2D(fill);
  const last = line[STEPS],
    before = line[STEPS - 1],
    /** Which way it ends: 0 straight down. */
    ends = Math.atan2(before.x - last.x, last.y - before.y);
  const atEnd = (draw: () => void) => {
    c.save();
    c.translate(last.x, last.y);
    c.rotate(ends);
    draw();
    c.restore();
  };
  c.save();
  const place = c.getTransform();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  const claws = who === "mossloth";
  if (claws) atEnd(() => drawClaws(c, fur, arm.curls ?? 1));
  if (lies === "across") {
    // The shoulder's round top and the arm under its own fur, solid.
    c.fillStyle = bodysFur(c, who, arm.at ?? "side", arm.lean ?? 0);
    const shoulder = new Path2D();
    shoulder.arc(line[0].x, line[0].y, halves[0] - 0.6, 0, Math.PI * 2);
    c.fill(shoulder);
    c.fill(inside);
    if (arm.itsBody) {
      const both = new Path2D(shoulder);
      both.addPath(inside);
      c.save();
      c.clip(both);
      c.setTransform(place);
      arm.itsBody(c);
      c.restore();
    }
  }
  c.save();
  c.clip(inside);
  layFur(c, line, Math.max(...halves) * 2, { fur, lies, joint: front });
  if (!claws) atEnd(() => drawCreases(c, fur, halves[halves.length - 1]));
  c.restore();
  c.strokeStyle = fur.ink;
  c.lineWidth = CHAMPION_OUTLINE;
  c.lineJoin = c.lineCap = "round";
  c.stroke(new Path2D(edge));
  c.fillStyle = fur.ink;
  if (crease) c.fill(new Path2D(crease));
  c.restore();
}
