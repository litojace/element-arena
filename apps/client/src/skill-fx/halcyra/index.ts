import type { ChampionFx } from "../move";
import { auraQuill } from "./aura-quill";
import { focusShot } from "./focus-shot";
import { halcyonRewind } from "./halcyon-rewind";
import { pinningQuill } from "./pinning-quill";

/** Halcyra: a kingfisher's own feathers and the crystal of its beak. */
export const halcyraFx: ChampionFx = {
  "aura-quill": auraQuill,
  "pinning-quill": pinningQuill,
  "focus-shot": focusShot,
  "halcyon-rewind": halcyonRewind,
};
