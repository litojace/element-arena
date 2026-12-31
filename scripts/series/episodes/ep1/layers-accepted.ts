/** The changes of layer in episode 1 that check-layers.mts sees and that were
 *  let stand: each looked at picture by picture, by the coordinator too (30
 *  Dec). In the film's seconds, at that very picture and for that limb. */
import type { AcceptedChange } from "../../layer-changes";

const TURNS = "he turns: all of him goes from one view to the other";
const TUMBLES = "he goes head over heels: all of him changes his view";

export const LAYERS_ACCEPTED: readonly AcceptedChange[] = [
  {
    ...{ at: 2.8, who: "voltkit", limbs: ["armL", "armR"], most: 2500 },
    why: "the box throws him off: the jolt is meant",
  },
  {
    ...{ at: 32.93, who: "voltkit", limbs: ["armL", "armR"], most: 1200 },
    why: "both paws are held out over the box: only the line under each arm goes",
  },
  {
    ...{ at: 63.4, who: "voltkit", limbs: ["armL", "armR"], most: 3000 },
    why: "his paws fly off the lid at the knock, and are up a tenth of a second later",
  },
  {
    ...{ at: 102, who: "voltkit", limbs: ["legL"], most: 1900 },
    why: TURNS,
  },
  {
    ...{ at: 105.17, who: "voltkit", limbs: ["legL"], most: 3100 },
    why: TURNS,
  },
  {
    ...{ at: 105.37, who: "voltkit", limbs: ["legR"], most: 1000 },
    why: TURNS,
  },
  {
    ...{ at: 106.17, who: "voltkit", limbs: ["legR"], most: 2700 },
    why: TUMBLES,
  },
  {
    ...{ at: 106.43, who: "voltkit", limbs: ["legL"], most: 3900 },
    why: TUMBLES,
  },
  {
    ...{ at: 106.53, who: "voltkit", limbs: ["legL"], most: 3400 },
    why: TUMBLES,
  },
];
