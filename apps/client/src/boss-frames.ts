import type { RaidBossId } from "../../../packages/shared/src/raid";

/**
 * Focal points in the wide paintings (raid-splash-art.ts, 1536 x 1024),
 * as fractions of the painting. The Raids hall's boss page and the raid
 * pick room (raid-pick.ts) frame them.
 * Every boss page frames `body`
 * with minimal zoom; `face` keeps the face safely inside the frame.
 * Storm Twins uses the midpoint between the two faces to keep the pair.
 */
export const BOSS_FRAMES: Record<
  RaidBossId,
  { body: [number, number]; face: [number, number]; zoom: number }
> = {
  grumblecrag: { body: [0.47, 0.45], face: [0.54, 0.38125], zoom: 1.04 },
  tidewyrm: { body: [0.62, 0.48], face: [0.65, 0.418594], zoom: 1.04 },
  gloomshade: { body: [0.54, 0.44], face: [0.62, 0.3625], zoom: 1.04 },
  somnara: { body: [0.57, 0.4], face: [0.64, 0.3975], zoom: 1.07 },
  prismatail: { body: [0.475, 0.44], face: [0.675, 0.462969], zoom: 1.04 },
  emberwing: { body: [0.42, 0.39], face: [0.508, 0.3775], zoom: 1.04 },
  "storm-twins": { body: [0.487, 0.43], face: [0.552, 0.456875], zoom: 1.04 },
};
