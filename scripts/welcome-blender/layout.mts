// The deck's layout for Blender: where each picture is, and where the crew
// stands (welcome-deck/layout.ts, crew.ts), as JSON.
//   npx tsx scripts/welcome-blender/layout.mts <work folder>
import { mkdirSync, writeFileSync } from "node:fs";
import {
  type CrewMember,
  SCENE,
} from "../../apps/client/src/welcome-deck/crew";
import {
  BALLOON,
  PENNANT_FRAMES,
  PICTURES,
} from "../../apps/client/src/welcome-deck/layout";

const work = process.argv[2];
if (!work) throw new Error("layout.mts: name the work folder");
/** On every screen, with its feet on the boards: it lays a shade of its own. */
const standing = SCENE.filter(
  (thing): thing is CrewMember =>
    typeof thing !== "string" && !thing.signIn && !thing.afloat,
);
mkdirSync(work, { recursive: true });
writeFileSync(
  `${work}/layout.json`,
  JSON.stringify(
    {
      pictures: PICTURES,
      balloon: BALLOON,
      crew: standing.map(({ id, x, up, size }) => ({ id, x, up, size })),
      pennantFrames: PENNANT_FRAMES,
    },
    null,
    2,
  ),
);
