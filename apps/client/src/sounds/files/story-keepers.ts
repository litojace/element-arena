/** What each Keeper gives back at its chapter's end, in its own voice
 * (story/comic/cues/keepers.ts). */
import type { SoundFile } from "./sound-file";
import givesDoUrl from "../story-gives-do.m4a";
import givesReUrl from "../story-gives-re.m4a";
import givesMiUrl from "../story-gives-mi.m4a";
import givesFaUrl from "../story-gives-fa.m4a";
import givesSolUrl from "../story-gives-sol.m4a";
import givesLaUrl from "../story-gives-la.m4a";
import givesTiUrl from "../story-gives-ti.m4a";
import givesHighDoUrl from "../story-gives-high-do.m4a";

export const STORY_KEEPER_SOUNDS = {
  "story-gives-do": { url: givesDoUrl, gain: 0.119 },
  "story-gives-re": { url: givesReUrl, gain: 0.13 },
  "story-gives-mi": { url: givesMiUrl, gain: 0.13 },
  "story-gives-fa": { url: givesFaUrl, gain: 0.127 },
  "story-gives-sol": { url: givesSolUrl, gain: 0.145 },
  "story-gives-la": { url: givesLaUrl, gain: 0.143 },
  "story-gives-ti": { url: givesTiUrl, gain: 0.145 },
  "story-gives-high-do": { url: givesHighDoUrl, gain: 0.145 },
} satisfies Record<string, SoundFile>;
