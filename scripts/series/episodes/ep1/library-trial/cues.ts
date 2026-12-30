/** A trial, not in the film: episode 1's two bright tunes from the library.
 *  Seconds of the film at 2ece88f42; each is in and out where today's is. */
import type { LibraryCue } from "../../../sound/library";

/** Today's two pieces, which the library's take the place of. */
export const REPLACED: readonly string[] = ["a-customer", "off-we-go"];
export const TRIAL_CUES: readonly LibraryCue[] = [
  // "A customer!" It comes in on the half beat, as a pickup. The clarinet's
  // tune enters with "The last door.", and all stops on a bar line.
  {
    ...{ theme: "everyday", from: 32.05, to: 48.3, starts: 9.75 },
    levels: [
      [32.05, -2.5],
      [38.29, -6],
    ],
  },
  // Off they go: the liveliest part, from the drop's ring to the root.
  {
    ...{ theme: "everyday", from: 92.2, to: 105.2, starts: 48 },
    levels: [[92.2, -6.5]],
  },
];
