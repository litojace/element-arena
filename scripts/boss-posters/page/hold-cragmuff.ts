// In the harness page: Cragmuff for his poster. His rig still lays every part;
// his body up on its hind legs is painted from the poster's low eye, so both
// hind hooves stand on the floor it sees, and his head rises with it.
import { viewAt, DEG } from "../../../apps/client/src/boss-redesign/kit/view";
import {
  BODY_VIEWS,
  HEAD,
  SIZE,
} from "../../../apps/client/src/boss-redesign/cragmuff-crowned/measures";
import { RAID } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/palette";
import {
  rearedAt,
  rearedParts,
} from "../../../apps/client/src/boss-redesign/cragmuff-crowned/rearing";
import type { CragmuffDesign } from "../../../apps/client/src/boss-redesign/cragmuff/design";
import { paintFaceEyes, paintFaceMouth, type Face } from "./ram-faces";
import { paintFine } from "../../../apps/client/src/boss-redesign/sculpt/scene";

/** The three-quarter view his pose shows. */
const VIEW = 1,
  YAW = 45 * DEG,
  /** His head pushed at us: a little forward, a little lower. */
  THRUST = { x: 5, y: 7 };

/** `down`: how many degrees the poster looks down on the floor he is on. */
export function holdCragmuff(
  design: CragmuffDesign,
  down: number,
  face?: Face,
): CragmuffDesign {
  const view = viewAt(YAW, VIEW, down * DEG),
    neck = rearedAt(HEAD),
    risen = (view.at(neck).y - BODY_VIEWS[VIEW].at(neck).y) * SIZE,
    { build } = design;
  return {
    ...design,
    build: {
      ...build,
      anchors: build.anchors.map((anchors, v) =>
        v === VIEW
          ? {
              ...anchors,
              headR: {
                ...anchors.headR,
                x: anchors.headR.x + THRUST.x,
                y: anchors.headR.y + risen + THRUST.y,
              },
            }
          : anchors,
      ),
    },
    pieces: (look) =>
      design.pieces(look).map((piece) =>
        piece.name === `bodyR_${VIEW}`
          ? {
              ...piece,
              paint(ctx) {
                ctx.scale(SIZE, SIZE);
                paintFine(ctx, rearedParts(RAID), view, { floor: true });
              },
            }
          : face && piece.name === `eyes_${VIEW}_fierce`
            ? { ...piece, paint: (ctx) => paintFaceEyes(ctx, face) }
            : face && piece.name === `mouth_${VIEW}_roar`
              ? {
                  ...piece,
                  box: [-60, -20, 65, 60],
                  paint: (ctx) => paintFaceMouth(ctx, face),
                }
              : piece,
      ),
  };
}
