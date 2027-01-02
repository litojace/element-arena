/**
 * The line each champion's drawn arms run along, in every view: what bends
 * them (arm-bend.ts). The resting arms' are the ones they were drawn with
 * (plush/arm-poses.ts); the raised drawings (plush/raised-arm.ts) are one
 * arm for all but for its length, straight down from its shoulder.
 */
import type { CharacterId } from "@arena/shared";
import { framed } from "../champion-redesign/frame";
import { ARM_POSES } from "../champion-redesign/plush/arm-poses";
import type { RestingArm } from "../champion-redesign/plush/arm-rest";
import type { Spine } from "../champion-redesign/plush/materials";
import { redesignOf } from "../champion-redesign/registry";
import type { Arm } from "./acting";
import { armLine, framedSpine, type ArmLine } from "./arm-bend";
import type { Facing } from "./controller";

/** An arm's line, and which way is out: 1 to the viewer's right. */
export interface ArmRun {
  line: ArmLine;
  out: 1 | -1;
}
type Point = readonly [x: number, y: number];
interface Drawn {
  spine: Spine;
  joint: Point;
}

/** Where the arms turn: the near one's shoulder from the front (its mirror is
 *  the other's), and both from the side, facing left. */
const SHOULDER = {
  front: [121, 124],
  near: [105, 126],
  far: [88, 125],
} as const;
/** A raised arm, from over its shoulder to its toes: how far down, and half as
 *  thick as it is. */
const RAISED: readonly (readonly [down: number, half: number])[] = [
  [-12, 7],
  [0, 8],
  [11, 8],
  [22, 9],
  [35, 8],
];
/** In profile it is drawn this far ahead (raised-arm.ts, SIDE_TURN). */
const RAISED_AHEAD = (38 * Math.PI) / 180;

const raisedFrom = (joint: Point, ahead: number, longer: number): Drawn => ({
  joint,
  spine: RAISED.map(([at, half], i) => {
    // The forearm is longer, and the elbow as much further down (sleeve.ts).
    const down = at + (i < 2 ? 0 : i === 2 ? longer / 2 : longer);
    return [
      joint[0] - Math.sin(ahead) * down,
      joint[1] + Math.cos(ahead) * down,
      half,
    ];
  }),
});
const mirrored = ({ spine, joint }: Drawn): Drawn => ({
  spine: spine.map(([x, y, half]) => [200 - x, y, half]),
  joint: [200 - joint[0], joint[1]],
});

/** What is told of one champion's resting arms. */
type Rests = Partial<Record<"front" | "left" | "side" | "far", RestingArm>>;
const restsOf = (id: CharacterId): Rests | undefined =>
  (ARM_POSES as Partial<Record<CharacterId, Rests>>)[id];

/** As it is drawn: on the viewer's right from the front, facing left. */
function drawnArm(
  id: CharacterId,
  profile: boolean,
  arm: Arm,
  raised: boolean,
): Drawn | undefined {
  const near = arm === "armR";
  if (raised) {
    if (profile && !near) return undefined;
    const longer = redesignOf(id)?.raisedLonger ?? 0;
    return profile
      ? raisedFrom(SHOULDER.near, RAISED_AHEAD, longer)
      : raisedFrom(SHOULDER.front, 0, longer);
  }
  const rests = restsOf(id);
  const rest = profile
    ? near
      ? rests?.side
      : rests?.far
    : near
      ? rests?.front
      : (rests?.left ?? rests?.front);
  const joint = profile
    ? near
      ? SHOULDER.near
      : SHOULDER.far
    : SHOULDER.front;
  return rest && { spine: rest.spine, joint };
}

const known = new Map<string, ArmRun | undefined>();
/** The line of an arm in a view, or undefined if it can't be bent. */
export function armRun(
  id: CharacterId,
  dir: Facing,
  arm: Arm,
  raised: boolean,
): ArmRun | undefined {
  if (dir === "up") return undefined;
  const key = [id, dir, arm, raised].join();
  if (!known.has(key)) known.set(key, measured(id, dir, arm, raised));
  return known.get(key);
}
function measured(
  id: CharacterId,
  dir: Facing,
  arm: Arm,
  raised: boolean,
): ArmRun | undefined {
  const profile = dir !== "down";
  let drawn = drawnArm(id, profile, arm, raised);
  if (!drawn) return undefined;
  if (dir === "right" || (!profile && arm === "armL")) drawn = mirrored(drawn);
  // From the side, out is ahead.
  const out = dir === "left" || (!profile && arm === "armL") ? -1 : 1;
  const { spine, joint } = drawn;
  return {
    line: armLine(framedSpine(spine), framed(...joint), out, raised),
    out,
  };
}
