/**
 * The finale's sounds: the seven notes held, together and one by one, the
 * eighth, and Fawnfare's hum (scripts/sounds/cut-last-note.py, which prints
 * each held note's share of the chord's gain).
 */
import type { SoundFile } from "./sound-file";
import eighthNoteUrl from "../story-eighth-note.m4a";
import fawnHumUrl from "../story-fawn-hum.m4a";
import heldDoUrl from "../story-held-do.m4a";
import heldReUrl from "../story-held-re.m4a";
import heldMiUrl from "../story-held-mi.m4a";
import heldFaUrl from "../story-held-fa.m4a";
import heldSolUrl from "../story-held-sol.m4a";
import heldLaUrl from "../story-held-la.m4a";
import heldTiUrl from "../story-held-ti.m4a";
import sevenHeldUrl from "../story-seven-held.m4a";

/** Every held recording goes round between the same two points. */
const LOOP = { from: 1, to: 7 };
const SEVEN_GAIN = 0.18;

export const STORY_FINALE_SOUNDS = {
  "story-eighth-note": { url: eighthNoteUrl, gain: 0.243 },
  "story-seven-held": { url: sevenHeldUrl, gain: SEVEN_GAIN, loop: LOOP },
  "story-held-do": { url: heldDoUrl, gain: 0.49 * SEVEN_GAIN, loop: LOOP },
  "story-held-re": { url: heldReUrl, gain: 0.208 * SEVEN_GAIN, loop: LOOP },
  "story-held-mi": { url: heldMiUrl, gain: 0.069 * SEVEN_GAIN, loop: LOOP },
  "story-held-fa": { url: heldFaUrl, gain: 0.445 * SEVEN_GAIN, loop: LOOP },
  "story-held-sol": { url: heldSolUrl, gain: 0.362 * SEVEN_GAIN, loop: LOOP },
  "story-held-la": { url: heldLaUrl, gain: 0.135 * SEVEN_GAIN, loop: LOOP },
  "story-held-ti": { url: heldTiUrl, gain: 0.045 * SEVEN_GAIN, loop: LOOP },
  "story-fawn-hum": { url: fawnHumUrl, gain: 0.05 },
} satisfies Record<string, SoundFile>;
