/**
 * The box on a turning head as the film draws it (episodes/ep1/box-views.ts):
 * where each side's corners land, in art units from between the feet, x right
 * and up, and how far off each is.
 *   npx tsx scripts/series/puppet/turn/box-seen.mts <out.json> <angle…>
 * 0 looks to the picture's left, 90 at us, 180 to its right.
 */
import { writeFileSync } from "node:fs";
import { inWoods } from "../../episodes/ep1/box-views";
import { tallAt } from "../../places/woods-ground";
import { BODY, corners, lidOf } from "../../props/box-panels";
import { seenBox } from "../../props/box-view";
import { onCrown } from "../../props/on-crown";
import { ART_IN_RIG, RIG_TALL } from "../../engine/rig-size";

/** Where the road shot has its feet, and how tall it is there. */
const FEET = { x: 0, y: 732 },
  TALL = tallAt(FEET.y),
  ART = (TALL / RIG_TALL) * ART_IN_RIG;

const [out, ...angles] = process.argv.slice(2);
if (!out || !angles.length)
  throw new Error(`Say a file and the angles, not "${process.argv.slice(2)}"`);
const at = onCrown({ ...FEET, tall: TALL });
const boxes = Object.fromEntries(
  angles.map((angle) => {
    const seen = seenBox(inWoods(at, 90 - Number(angle)));
    const sides = Object.entries({ body: BODY, lid: lidOf() }).flatMap(
      ([name, block]) =>
        Object.entries(block).map(([side, panel]) => ({
          name: `${name} ${side}`,
          corners: corners(panel).map((spot) => {
            const [x, down] = seen.at(spot),
              off = seen.way(spot)[2];
            return [x, off, FEET.y - at.y - down].map((v) => v / ART);
          }),
        })),
    );
    return [angle, sides];
  }),
);
writeFileSync(out, JSON.stringify({ art: ART, boxes }, null, 1) + "\n");
