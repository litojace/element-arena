// In the harness page: Cragmuff for his poster. His rig still lays every part;
// his body is painted from the poster's low eye, so his hooves stand on the
// floor it sees, and his head rises with it. He wears the stern head.
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { viewAt, DEG } from "../../../apps/client/src/boss-redesign/kit/view";
import {
  BODY_VIEWS,
  HEAD,
  HEAD_VIEWS,
  SIZE,
} from "../../../apps/client/src/boss-redesign/cragmuff-crowned/measures";
import {
  hornAt,
  LEFT,
  RIGHT,
} from "../../../apps/client/src/boss-redesign/cragmuff-crowned/model";
import { RAID } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/palette";
import { KNOT } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/pieces";
import { elsewhere } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/place";
import {
  rearedAt,
  rearedParts,
} from "../../../apps/client/src/boss-redesign/cragmuff-crowned/rearing";
import type { CragmuffDesign } from "../../../apps/client/src/boss-redesign/cragmuff/design";
import {
  paintFine,
  type Part,
} from "../../../apps/client/src/boss-redesign/sculpt/scene";
import { paintSternEyes, paintSternMouth } from "./stern-face";
import { fringe, sternSkull } from "./stern-head";

/** The three-quarter view his pose shows. */
const VIEW = 1,
  YAW = 45 * DEG,
  /** His head pushed at us: a little forward, a little lower. */
  THRUST = { x: 5, y: 7 };

type Repaint = Partial<PieceSpec>;
const sculpted = (
  parts: Part[],
  view: Parameters<typeof paintFine>[2],
  { floor = false, joint = { x: 0, y: 0 } } = {},
) =>
  function paint(ctx: Ctx) {
    ctx.scale(SIZE, SIZE);
    ctx.translate(-joint.x, -joint.y);
    paintFine(ctx, parts, view, { floor });
  };
/** His head's pieces with the stern ones in their place. */
function sternPieces(): Record<string, Repaint> {
  const V = HEAD_VIEWS[VIEW],
    horns = [LEFT, RIGHT].map((side) => hornAt(VIEW, side as 1 | -1, RAID));
  return {
    [`head_${VIEW}`]: {
      paint: sculpted(
        [sternSkull(), ...elsewhere("casts", [...horns, ...fringe()])],
        V,
      ),
    },
    [`tuft_${VIEW}`]: {
      box: [-80, -60, 80, 60],
      paint: sculpted([...fringe(), ...elsewhere("hides", [sternSkull()])], V, {
        joint: V.at(KNOT),
      }),
    },
    [`eyes_${VIEW}_fierce`]: {
      box: [-70, -60, 75, 60],
      paint(ctx) {
        ctx.scale(SIZE, SIZE);
        paintSternEyes(ctx);
      },
    },
    [`mouth_${VIEW}_roar`]: {
      paint(ctx) {
        ctx.scale(SIZE, SIZE);
        paintSternMouth(ctx);
      },
    },
  };
}

/** `down`: how many degrees the poster looks down on the floor he is on. */
export function holdCragmuff(
  design: CragmuffDesign,
  down: number,
): CragmuffDesign {
  const view = viewAt(YAW, VIEW, down * DEG),
    lift = (p: Parameters<typeof view.at>[0]) =>
      (view.at(p).y - BODY_VIEWS[VIEW].at(p).y) * SIZE,
    repaint: Record<string, Repaint> = {
      [`bodyR_${VIEW}`]: {
        paint: sculpted(rearedParts(RAID), view, { floor: true }),
      },
      ...sternPieces(),
    },
    { build } = design;
  return {
    ...design,
    build: {
      ...build,
      anchors: build.anchors.map((anchors, v) => {
        if (v !== VIEW) return anchors;
        const { headR } = anchors;
        return {
          ...anchors,
          headR: {
            ...headR,
            x: headR.x + THRUST.x,
            y: headR.y + lift(rearedAt(HEAD)) + THRUST.y,
          },
        };
      }),
    },
    pieces: (look) =>
      design
        .pieces(look)
        .map((piece) => ({ ...piece, ...repaint[piece.name] })),
  };
}
