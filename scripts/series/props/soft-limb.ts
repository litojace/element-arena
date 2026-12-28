/**
 * An arm or a leg a scene bends itself, in the game's own shape for one
 * (plush/arm-shape.ts): softly tapering, bent once, round at the paw. One
 * that lies `across` its own body is open where it leaves it, with no line
 * there and the body's fur running on into it; one `behind` its body is
 * whole, its root out of sight under the torso.
 *
 * Drawn in the champions' art units, two to a rig unit.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { mixHex } from "../../../apps/client/src/champion-markings";
import {
  armShape,
  type ArmLies,
} from "../../../apps/client/src/champion-redesign/plush/arm-shape";
import type { Armed, Point } from "../engine/arms";
import { ART_IN_RIG } from "../engine/studio";
import { mix } from "../engine/time";
import { LIMB_FURS, type LimbFur, type LimbKind } from "./furs";

export interface SoftLimb {
  who: Armed;
  kind: LimbKind;
  /** The shoulder or the hip, the bend, and the middle of the paw's end, in
   *  the place's units. */
  from: Point;
  elbow: Point;
  paw: Point;
  /** The place's units a rig unit. */
  size: number;
  lies: Exclude<ArmLies, "grown">;
  /** Round at its root too: a mitt that comes over something from behind. */
  capped?: boolean;
}

/** Half as wide as it is, from the root to the paw, in art units. */
const HALVES: Record<LimbKind, Record<Armed, readonly number[]>> = {
  arm: {
    voltkit: [6.8, 7.4, 7, 7.4, 7],
    pyranda: [6.8, 7.4, 7.1, 7.6, 7.2],
    mossloth: [6.8, 7.9, 8.2, 8.7, 8.4],
  },
  leg: {
    voltkit: [10, 10.4, 10.6, 11.2, 11],
    pyranda: [10, 10.4, 10.6, 11.2, 11],
    mossloth: [10, 10.4, 10.6, 11.2, 11],
  },
};
/** How far it runs on past its joint: into the body it comes out from under;
 *  of one on its body only so far that its lines stay on that body. */
const ROOT: Record<LimbKind, Record<SoftLimb["lies"], number>> = {
  arm: { behind: 9, across: 4 },
  leg: { behind: 5, across: 5 },
};
/** Points its middle line is drawn through. */
const STEPS = 10;
/** Steps its fur changes tone in. */
const SHADES = 60;
/** Where the two lines of an open one have their full weight, along it. */
const STARTS: Record<LimbKind, readonly [number, number]> = {
  arm: [0.36, 0.3],
  leg: [0.34, 0.5],
};
/** An open root's fur comes from nothing where its lines do, so long before
 *  their full weight (arm-shape.ts). */
const SWELLS = 9;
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

/** A round end before the first point, as armShape rounds the last one. */
function roundRoot(run: readonly (readonly [number, number, number])[]) {
  const [[x, y, half], [nx, ny]] = run,
    long = Math.hypot(nx - x, ny - y) || 1;
  return (
    [
      [0.82, 0.16],
      [0.68, 0.58],
      [0.4, 0.88],
    ] as const
  ).map(
    ([out, wide]) =>
      [
        x - ((nx - x) / long) * out * half,
        y - ((ny - y) / long) * out * half,
        half * wide,
      ] as const,
  );
}

/** The fur along the middle line, each stretch over the one before it, so a
 *  forearm folded back lies over its own upper arm. */
function layFur(
  c: CanvasRenderingContext2D,
  line: readonly At[],
  wide: number,
  fur: LimbFur,
  /** Where an open one's fur begins, 0 to 1 along it; none of a whole one. */
  opens: number | undefined,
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
  const shade = c.createLinearGradient(
    fine[0].x,
    fine[0].y,
    fine[upper].x,
    fine[upper].y,
  );
  if (opens !== undefined)
    shade.addColorStop(Math.min(opens / UPPER, 0.6), `${fur.root}00`);
  else shade.addColorStop(0, mixHex(fur.root, fur.shade, 0.7));
  shade.addColorStop(0.9, tones(UPPER));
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

export function drawSoftLimb(
  c: CanvasRenderingContext2D,
  { who, kind, from, elbow, paw, size, lies, capped }: SoftLimb,
) {
  const unit = size * ART_IN_RIG;
  const local = (p: Point): At => ({
    x: (p.x - from.x) / unit,
    y: (p.y - from.y) / unit,
  });
  const halves = HALVES[kind][who],
    fur = LIMB_FURS[who][kind];
  const bent = local(elbow),
    long = Math.hypot(bent.x, bent.y) || 1;
  const root = {
    x: (-bent.x / long) * ROOT[kind][lies],
    y: (-bent.y / long) * ROOT[kind][lies],
  };
  const line = middleLine(root, bent, local(paw), halves[2]);
  const run = line.map(
    ({ x, y }, i) => [x, y, halfAt(halves, i / STEPS)] as const,
  );
  const spine = capped ? [...roundRoot(run), ...run] : run;
  const { fill, edge, crease } = armShape(spine, lies, STARTS[kind]);
  const inside = new Path2D(fill);
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  c.save();
  c.clip(inside);
  const runs = line.reduce(
    (sum, at, i) => sum + (i ? apart(line[i - 1], at) : 0),
    0,
  );
  const opens =
    lies === "across"
      ? Math.max(0.02, Math.max(...STARTS[kind]) - SWELLS / runs)
      : undefined;
  layFur(c, line, Math.max(...halves) * 2, fur, opens);
  c.restore();
  c.strokeStyle = fur.ink;
  c.lineWidth = CHAMPION_OUTLINE;
  c.lineJoin = c.lineCap = "round";
  c.stroke(new Path2D(edge));
  c.fillStyle = fur.ink;
  if (crease) c.fill(new Path2D(crease));
  c.restore();
}
