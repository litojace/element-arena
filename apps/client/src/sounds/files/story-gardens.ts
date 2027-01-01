/** Inkwell Gardens' sounds (story/comic/cues/gardens.ts plays them). */
import type { SoundFile } from "./sound-file";
import awwUrl from "../story-aww.m4a";
import booUrl from "../story-boo.m4a";
import breathUrl from "../story-breath.m4a";
import copyGiggleUrl from "../story-copy-giggle.m4a";
import farCrowUrl from "../story-far-crow.m4a";
import flameUrl from "../story-flame.m4a";
import kettleUrl from "../story-kettle.m4a";
import knockLeavesUrl from "../story-knock-leaves.m4a";
import lanternCatchUrl from "../story-lantern-catch.m4a";
import lanternCreakUrl from "../story-lantern-creak.m4a";
import oarsUrl from "../story-oars.m4a";
import popsUrl from "../story-pops.m4a";
import puffUrl from "../story-puff.m4a";
import purrsUrl from "../story-purrs.m4a";
import swallowUrl from "../story-swallow.m4a";
import tinyBumpUrl from "../story-tiny-bump.m4a";
import wetPopUrl from "../story-wet-pop.m4a";
import whooshUrl from "../story-whoosh.m4a";

export const STORY_GARDENS_SOUNDS = {
  "story-aww": { url: awwUrl, gain: 0.089 },
  "story-boo": { url: booUrl, gain: 0.063 },
  "story-breath": { url: breathUrl, gain: 0.047 },
  "story-copy-giggle": { url: copyGiggleUrl, gain: 0.046 },
  "story-far-crow": { url: farCrowUrl, gain: 0.068 },
  "story-flame": { url: flameUrl, gain: 0.072 },
  "story-kettle": { url: kettleUrl, gain: 0.038 },
  "story-knock-leaves": { url: knockLeavesUrl, gain: 0.078 },
  "story-lantern-catch": { url: lanternCatchUrl, gain: 0.062 },
  "story-lantern-creak": { url: lanternCreakUrl, gain: 0.151 },
  "story-oars": { url: oarsUrl, gain: 0.065 },
  "story-pops": { url: popsUrl, gain: 0.055 },
  "story-puff": { url: puffUrl, gain: 0.058 },
  "story-purrs": { url: purrsUrl, gain: 0.119 },
  "story-swallow": { url: swallowUrl, gain: 0.095 },
  "story-tiny-bump": { url: tinyBumpUrl, gain: 0.077 },
  "story-wet-pop": { url: wetPopUrl, gain: 0.06 },
  "story-whoosh": { url: whooshUrl, gain: 0.081 },
} satisfies Record<string, SoundFile>;
