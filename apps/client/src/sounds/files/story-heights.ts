/** Dozy Heights' sounds (story/comic/cues/heights.ts plays them). */
import type { SoundFile } from "./sound-file";
import bleatUrl from "../story-bleat.m4a";
import boingUrl from "../story-boing.m4a";
import bumpUrl from "../story-bump.m4a";
import chewUrl from "../story-chew.m4a";
import cupUrl from "../story-cup.m4a";
import gaspUrl from "../story-gasp.m4a";
import giggleUrl from "../story-giggle.m4a";
import greatSnoreUrl from "../story-great-snore.m4a";
import handBellUrl from "../story-hand-bell.m4a";
import hopUrl from "../story-hop.m4a";
import muffledUrl from "../story-muffled.m4a";
import poundUrl from "../story-pound.m4a";
import smackUrl from "../story-smack.m4a";
import sniffUrl from "../story-sniff.m4a";
import yawnUrl from "../story-yawn.m4a";
import yawnNearUrl from "../story-yawn-near.m4a";

export const STORY_HEIGHTS_SOUNDS = {
  "story-bleat": { url: bleatUrl, gain: 0.057 },
  "story-boing": { url: boingUrl, gain: 0.166 },
  "story-bump": { url: bumpUrl, gain: 0.126 },
  "story-chew": { url: chewUrl, gain: 0.035 },
  "story-cup": { url: cupUrl, gain: 0.047 },
  "story-gasp": { url: gaspUrl, gain: 0.0237 },
  "story-giggle": { url: giggleUrl, gain: 0.043 },
  "story-great-snore": { url: greatSnoreUrl, gain: 0.143 },
  "story-hand-bell": { url: handBellUrl, gain: 0.073 },
  "story-hop": { url: hopUrl, gain: 0.039 },
  "story-muffled": { url: muffledUrl, gain: 0.0288 },
  "story-pound": { url: poundUrl, gain: 0.035 },
  "story-smack": { url: smackUrl, gain: 0.037 },
  "story-sniff": { url: sniffUrl, gain: 0.063 },
  "story-yawn": { url: yawnUrl, gain: 0.0589 },
  "story-yawn-near": { url: yawnNearUrl, gain: 0.0617 },
} satisfies Record<string, SoundFile>;
