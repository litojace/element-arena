/** What the build check finds in this episode and was let stand, by eye. */
import type { Accepted } from "../../engine/build-accepted";

export const BUILD_ACCEPTED: readonly Accepted[] = [
  {
    ...{ from: 40, to: 41.3, who: "voltkit", arm: "armL" },
    ...{ rule: "elbow outside", least: 0.095 },
    why: "one paw on the lid, the other held out: 10%, its outer line whole (the coordinator, 29 Dec)",
  },
];
