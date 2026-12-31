/** What the build check finds in this episode and was let stand, by eye. */
import type { Accepted } from "../../engine/build-accepted";

export const BUILD_ACCEPTED: readonly Accepted[] = [
  {
    ...{ from: 40.8, to: 42.1, who: "voltkit", arm: "armL" },
    ...{ rule: "elbow outside", least: 0.095 },
    why: "one paw on the lid, the other held out: 10%, its outer line whole (the coordinator, 29 Dec)",
  },
  {
    ...{ from: 18.5, to: 19.5, who: "pyranda", arm: "armL" },
    ...{ rule: "elbow outside", least: 0.28 },
    why: "hidden behind the nut bag, only a sliver of its line shows (the coordinator, 29 Dec)",
  },
  {
    ...{ from: 19.5, to: 23.1, who: "pyranda", arm: "armL" },
    ...{ rule: "elbow outside", least: 0.28 },
    why: "he holds a nut out past the bag; the whole elbow is behind that bag (looked at 30 Dec)",
  },
];
