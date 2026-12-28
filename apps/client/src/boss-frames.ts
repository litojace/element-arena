import type { RaidBossId } from "../../../packages/shared/src/raid";

/**
 * Focal points in the wide paintings (raid-splash-art.ts, 1536 x 1024),
 * as fractions of the painting. The Raids hall's boss page and the raid
 * pick room (raid-pick.ts) frame them.
 * Every boss page frames `body`
 * with minimal zoom; `face` keeps the face safely inside the frame.
 * Storm Twins uses the midpoint between the two faces to keep the pair.
 * `card` is where the Raids hall's card looks across its vertical picture
 * when the card is the narrower of the two (0 its left edge, 1 its right).
 */
export const BOSS_FRAMES: Record<
  RaidBossId,
  {
    body: [number, number];
    face: [number, number];
    zoom: number;
    card: number;
  }
> = {
  grumblecrag: {
    body: [0.47, 0.52],
    face: [0.52, 0.47],
    zoom: 1.04,
    card: 0.5,
  },
  tidewyrm: { body: [0.58, 0.45], face: [0.635, 0.615], zoom: 1.04, card: 0.9 },
  gloomshade: { body: [0.53, 0.52], face: [0.53, 0.47], zoom: 1.04, card: 0.2 },
  somnara: { body: [0.6, 0.45], face: [0.585, 0.61], zoom: 1.07, card: 1 },
  prismatail: {
    body: [0.565, 0.46],
    face: [0.62, 0.37],
    zoom: 1.04,
    card: 0.5,
  },
  emberwing: { body: [0.4, 0.46], face: [0.48, 0.425], zoom: 1.04, card: 0.6 },
  "storm-twins": {
    body: [0.51, 0.47],
    face: [0.53, 0.45],
    zoom: 1.04,
    card: 0.5,
  },
};
