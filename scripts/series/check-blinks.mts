/**
 * Does the blink a face changes in ever open eyes that are shut (played-by.ts)?
 *   npx tsx scripts/series/check-blinks.mts
 * One asleep, whose face changes at 1 s: its eyes stay shut in every frame.
 * One awake: it blinks, all the way.
 */
import type { MoveStage } from "../../apps/client/src/animation/champion-moves";
import { playedBy } from "./engine/played-by";
import { FPS, type SceneScript } from "./engine/scene";

const SCRIPT = {
  name: "blinks",
  seconds: 2,
  cast: ["voltkit"],
  camera: [],
  lines: [],
  screams: [],
  faces: {
    voltkit: [
      { from: 0, mood: "normal" },
      { from: 1, mood: "gentle" },
    ],
  },
} as unknown as SceneScript;

/** How shut its eyes are in each frame, with an actor who shuts them so. */
function eyesOf(own: number) {
  const pose = playedBy(SCRIPT, {
    voltkit: () => ({ facing: "right", mouth: "own", act: (s) => s.shut(own) }),
  });
  return Array.from({ length: SCRIPT.seconds * FPS }, (_, frame) => {
    let shut = 0;
    const stage = { shut: (k: number) => (shut = k) } as unknown as MoveStage;
    pose(frame / FPS, "voltkit").act(stage);
    return shut;
  });
}
const asleep = Math.min(...eyesOf(1)),
  awake = Math.max(...eyesOf(0));
console.log(`asleep: at least ${asleep} shut; awake: a blink of ${awake}`);
if (asleep < 1 || awake < 0.9) {
  console.log("WRONG: a face's change opens shut eyes, or has no blink");
  process.exitCode = 1;
}
