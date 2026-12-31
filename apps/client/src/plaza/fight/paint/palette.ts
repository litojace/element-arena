/** The close-up's colours: the Plaza's pond, meadow and stones. */
import { hex } from "./brush";

export const POND = {
  // The sky and the air far things pale into.
  zenith: "#4f9fdc",
  skyMid: "#93cbef",
  skyLow: "#dceff5",
  haze: hex("#cfe3e4"),
  hillFar: hex("#8fb4bd"),
  hillNear: hex("#6f9f7c"),
  // The meadow (docs/plaza-paint.md) and its turf.
  grassDeep: hex("#3f6b2c"),
  grass: hex("#6b9a44"),
  grassLit: hex("#a9c765"),
  // The pond's cobbles (plaza-ground-art.ts) and the moss between them.
  stoneLit: hex("#e4ded0"),
  stone: hex("#b7b0a3"),
  stoneDeep: hex("#706a62"),
  moss: hex("#7d9548"),
  // Water, from the far side to the shallows by your feet (plaza-pond-art.ts).
  waterFar: hex("#5fb0cc"),
  waterDeep: hex("#1b7ba6"),
  waterMid: hex("#2b95b8"),
  waterNear: hex("#4fb8c6"),
  sand: hex("#c9d0a0"),
  weed: hex("#2d7a62"),
  // Reeds, their tails, and the jetty's wood.
  reedDeep: hex("#3f6b34"),
  reed: hex("#6f9a48"),
  reedLit: hex("#b4cf74"),
  tail: hex("#7d4a2c"),
  woodLit: hex("#c99a6c"),
  wood: hex("#a2734a"),
  woodDeep: hex("#5e3e26"),
} as const;
