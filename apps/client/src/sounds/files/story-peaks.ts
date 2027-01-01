/** Candlewax Peaks' sounds (story/comic/cues/peaks.ts plays them). */
import type { SoundFile } from "./sound-file";
import cackleUrl from "../story-cackle.m4a";
import cackleFarUrl from "../story-cackle-far.m4a";
import chairUrl from "../story-chair.m4a";
import doorUrl from "../story-door.m4a";
import fireCatchUrl from "../story-fire-catch.m4a";
import firesUrl from "../story-fires.m4a";
import flameFluttersUrl from "../story-flame-flutters.m4a";
import hotAirUrl from "../story-hot-air.m4a";
import kettleSingsUrl from "../story-kettle-sings.m4a";
import knotUrl from "../story-knot.m4a";
import logsUrl from "../story-logs.m4a";
import nutUrl from "../story-nut.m4a";
import paperUrl from "../story-paper.m4a";
import pyrandaSqueakUrl from "../story-pyranda-squeak.m4a";
import rockWindUrl from "../story-rock-wind.m4a";
import smallYawnUrl from "../story-small-yawn.m4a";
import softCheerUrl from "../story-soft-cheer.m4a";
import softLandingUrl from "../story-soft-landing.m4a";
import stringUrl from "../story-string.m4a";

export const STORY_PEAKS_SOUNDS = {
  "story-cackle": { url: cackleUrl, gain: 0.07 },
  "story-cackle-far": { url: cackleFarUrl, gain: 0.023 },
  "story-chair": { url: chairUrl, gain: 0.041 },
  "story-door": { url: doorUrl, gain: 0.062 },
  "story-fire-catch": { url: fireCatchUrl, gain: 0.048 },
  "story-fires": { url: firesUrl, gain: 0.079 },
  "story-flame-flutters": { url: flameFluttersUrl, gain: 0.078 },
  "story-hot-air": { url: hotAirUrl, gain: 0.114 },
  "story-kettle-sings": { url: kettleSingsUrl, gain: 0.051 },
  "story-knot": { url: knotUrl, gain: 0.058 },
  "story-logs": { url: logsUrl, gain: 0.102 },
  "story-nut": { url: nutUrl, gain: 0.033 },
  "story-paper": { url: paperUrl, gain: 0.085 },
  "story-pyranda-squeak": { url: pyrandaSqueakUrl, gain: 0.035 },
  "story-rock-wind": { url: rockWindUrl, gain: 0.07 },
  "story-small-yawn": { url: smallYawnUrl, gain: 0.0412 },
  "story-soft-cheer": { url: softCheerUrl, gain: 0.036 },
  "story-soft-landing": { url: softLandingUrl, gain: 0.085 },
  "story-string": { url: stringUrl, gain: 0.069 },
} satisfies Record<string, SoundFile>;
