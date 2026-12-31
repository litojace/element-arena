// The deck's layout for Blender: where each picture is, and where the crew
// stands (welcome-deck/layout.ts, crew.ts).
import {
  type CrewMember,
  SCENE,
} from "../../apps/client/src/welcome-deck/crew";
import {
  BALLOON,
  PENNANT_FRAMES,
  PICTURES,
} from "../../apps/client/src/welcome-deck/layout";

export function deckLayout() {
  /** On every screen, with its feet on the boards: it lays a shade of its own. */
  const standing = SCENE.filter(
    (thing): thing is CrewMember =>
      typeof thing !== "string" && !thing.signIn && !thing.afloat,
  );
  return {
    pictures: PICTURES,
    balloon: BALLOON,
    crew: standing.map(({ id, x, up, size }) => ({ id, x, up, size })),
    pennantFrames: PENNANT_FRAMES,
  };
}
