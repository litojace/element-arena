import type { RaidBossId } from "../../../packages/shared/src/raid";

/**
 * Where to look in each boss's pictures (raid-splash-art.ts). `body` and
 * `face` are fractions of the wide painting (1536 x 1024), which the raid pick
 * room (raid-pick.ts) frames on the body with the face kept inside; Storm Twins
 * uses the midpoint between the two faces to keep the pair. `card` is where
 * the hall's card and the boss page's stage look across the vertical picture
 * when they are the narrower (0 its left edge, 1 its right).
 */
export const BOSS_FRAMES: Record<
  RaidBossId,
  {
    body: [number, number];
    face: [number, number];
    card: number;
  }
> = {
  grumblecrag: {
    body: [0.47, 0.52],
    face: [0.52, 0.47],
    card: 0.5,
  },
  tidewyrm: { body: [0.58, 0.45], face: [0.635, 0.615], card: 0.9 },
  gloomshade: { body: [0.53, 0.52], face: [0.53, 0.47], card: 0.2 },
  somnara: { body: [0.6, 0.45], face: [0.585, 0.61], card: 1 },
  prismatail: {
    body: [0.565, 0.46],
    face: [0.62, 0.37],
    card: 0.5,
  },
  emberwing: { body: [0.4, 0.46], face: [0.48, 0.425], card: 0.6 },
  "storm-twins": {
    body: [0.51, 0.47],
    face: [0.53, 0.45],
    card: 1,
  },
};
