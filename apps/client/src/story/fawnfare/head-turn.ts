// Which of its drawn heads Fawnfare shows as its head turns round on its
// neck while its body stays: from the side, its profile, its face toward
// you, its profile looking back over its rump; from in front or behind, its
// face or the back of its head, then its profile.
import type { View } from "./anatomy";

export interface ShownHead {
  view: View;
  /** Drawn the other way round: its nose to the picture's right. */
  mirror: boolean;
}

/** The head for a `look` in quarter turns (0: straight on), seen in `view`. */
export function shownHead(view: View, look: number): ShownHead {
  const quarter = Math.round(look);
  if (!quarter) return { view, mirror: false };
  if (view === "left")
    return quarter === 1
      ? { view: "down", mirror: false }
      : { view: "left", mirror: true };
  // Its own left: to your right from in front, to your left from behind.
  return { view: "left", mirror: view === "down" };
}

/** Whether its head is on its way round: its eyes shut, as a friend's do. */
export const turningHead = (look: number) => Math.abs(look % 1) > 1e-6;
