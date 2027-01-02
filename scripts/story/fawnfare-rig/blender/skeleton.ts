/**
 * Fawnfare's skeleton in the poses to measure, for model.py: every joint as
 * (f, h, s), from the same numbers the game draws with.
 *
 *   npx tsx scripts/story/fawnfare-rig/blender/skeleton.ts > skeleton.json
 */
import { joints } from "../../../../apps/client/src/story/fawnfare/joints";
import {
  LEG_NAMES,
  legJoints,
} from "../../../../apps/client/src/story/fawnfare/legs";
import { carriers } from "../../../../apps/client/src/story/fawnfare/placement";
import {
  fawnPose,
  type FawnMove,
} from "../../../../apps/client/src/story/fawnfare/poses";
import {
  strolling,
  type Going,
} from "../../../../apps/client/src/story/fawnfare/gait";

const { pace } = strolling("newborn", 0);
type Measured = { name: string; move: FawnMove; going?: Going; t?: number };
const POSES: Measured[] = [
  { name: "stand", move: "stand" },
  ...Array.from({ length: 8 }, (_, i) => ({
    name: `walk-${i}`,
    move: "walk" as const,
    going: { rounds: i / 8, pace },
  })),
  { name: "hum", move: "hum", t: 0.4 },
  { name: "rest", move: "rest" },
  { name: "sleep", move: "sleep" },
];

const measured = POSES.map(({ name, move, going, t = 0 }) => {
  const j = joints("newborn", "left");
  const pose = fawnPose({
    move,
    going,
    t,
    time: 0,
    stage: "newborn",
    view: "left",
    reduced: true,
  });
  const { withBody, headBy } = carriers(j, pose);
  const { body, neckRoot, head } = j.inside;
  return {
    name,
    pitch: pose.body.pitch,
    nose: pose.head.rot + pose.body.pitch,
    body: withBody(body),
    neckRoot: withBody(neckRoot),
    head: { f: head.f + headBy.f, h: head.h + headBy.h },
    // (Seen from behind, its right is on the right: + s.)
    legs: LEG_NAMES.map((leg) => ({
      leg,
      ...legJoints(j.plan, leg, "up", pose.legs[leg], withBody),
    })),
  };
});
process.stdout.write(JSON.stringify(measured, null, 1));
