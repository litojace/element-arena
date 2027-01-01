// The front door's crew as the game draws them today, for the script that
// paints them (paint.mts) and the test that says when to run it again
// (tests/unit/welcome-deck.test.ts). docs/welcome-deck.md, "The crew's
// pictures".
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  type CrewMember,
  SCENE,
} from "../../apps/client/src/welcome-deck/crew";
import { crewPicture } from "../../apps/client/src/welcome-deck/figure";
import { FIGURE_BOX } from "../../apps/client/src/welcome-deck/figure-box";

export const CREW_DIR = fileURLToPath(
  new URL("../../apps/client/src/welcome-deck/painted/crew/", import.meta.url),
);
/** Picture pixels to a deck unit: a phone shows 3 at most, a 1440 x 900
 *  laptop with a 2x screen 3.4. */
const SHARP = 4;

export interface Drawing {
  id: CrewMember["id"];
  /** The SVG, as an image's address. */
  src: string;
  width: number;
  height: number;
}

export const crewDrawings = (): Drawing[] =>
  SCENE.filter((thing): thing is CrewMember => typeof thing !== "string").map(
    ({ id, pose, size }) => ({
      id,
      src: crewPicture(id, pose),
      width: Math.round(FIGURE_BOX[2] * size * SHARP),
      height: Math.round(FIGURE_BOX[3] * size * SHARP),
    }),
  );

/** One hash for each drawing, so the test names whose changed. */
export const drawingHashes = (drawings = crewDrawings()) =>
  Object.fromEntries(
    drawings.map((drawing) => [
      drawing.id,
      createHash("sha256").update(JSON.stringify(drawing)).digest("hex"),
    ]),
  );
