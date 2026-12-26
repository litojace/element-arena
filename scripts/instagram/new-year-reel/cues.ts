/**
 * When each sound starts, from the film's own moments (story.ts, bursts.ts):
 * printed as JSON for sounds.py, so the sounds move with the picture.
 *
 *   npx tsx scripts/instagram/new-year-reel/cues.ts > cues.json
 */
import { BURSTS } from "./bursts";
import * as story from "./story";

const out = {
  ...story,
  bursts: BURSTS.map((b) => ({ t: b.t, r: b.r, big: b.r > 300 })),
  // horn(t) in cast.ts starts at BURST + 0.05; the splash at BURST + 0.45.
  horn: story.BURST + 0.05,
  splash: story.BURST + 0.45,
};
console.log(JSON.stringify(out, null, 1));
