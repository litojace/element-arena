import type { BodyView } from "../pets/pet-bodies";
import { shoulder, type MittAt } from "./kit";

/** Its arms in each view; each turns on its own shoulder. */
export const ARMS: Record<BodyView, { armL: MittAt; armR: MittAt }> = {
  front: { armL: [37.4, 80.4, 12], armR: [62.6, 80.4, -12] },
  front3q: { armL: [33.6, 80, 28], armR: [54, 80.8, -6] },
  side: { armL: [47, 81, 24], armR: [37, 80.6, 34] },
  back3q: { armL: [32.6, 80, 34], armR: [67.4, 80, -34] },
  back: { armL: [32.6, 80, 34], armR: [67.4, 80, -34] },
};
/** Where each arm meets the body. */
export const shoulders = (view: BodyView) => ({
  armL: shoulder(ARMS[view].armL),
  armR: shoulder(ARMS[view].armR),
});

/** Where a hat turns with the head, in the views that draw one apart. */
export const HAT_AT = {
  front: [50, 46],
  front3q: [47, 46],
  side: [50, 46],
} as const;
