/**
 * "Walking to {place}": the toast of a walk the Plaza map started.
 *
 * It says you are on your way, so it goes at once when you stop that walk
 * yourself (the stick, a movement key, a click somewhere else, a panel
 * that stands you still, leaving the Plaza), not at the end of a toast's
 * usual time (owner, 19 Dec 2026). Arriving leaves it its time: a short
 * walk's toast would otherwise be gone before it was read. Only its own
 * toast is taken down: one that has replaced it stays (app/toast.ts).
 */
export interface MapWalkToast {
  /** The map sent you walking: say where to. */
  started(message: string): void;
  /** Something ends whatever walk is under way (or would, were there one). */
  stopped(): void;
}

export function mapWalkToast(deps: {
  toast(message: string): void;
  dismiss(message: string): void;
  /** Whether a walk is under way now. */
  walking(): boolean;
}): MapWalkToast {
  /** The toast of the map's walk, while that walk may still be going. */
  let said: string | null = null;
  return {
    started(message) {
      // (No way there: the walk never started; the toast still says where
      // you asked to go, as before, and has its time.)
      said = deps.walking() ? message : null;
      deps.toast(message);
    },
    stopped() {
      if (said === null) return;
      const message = said;
      said = null;
      // Already there: the toast keeps its time.
      if (deps.walking()) deps.dismiss(message);
    },
  };
}
