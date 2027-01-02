// In the harness page: Tidelotl for its poster. Its rig paints and lays its
// parts as before, seen from the poster's low eye: from the battle's height its
// far legs would hang over the poster's floor. It stands tall on its legs, so
// the far pair shows under it, and its spade and pearl are the poster's own.
import type { LotlPlacement } from "../../../apps/client/src/boss-tidelotl";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import {
  DEG,
  viewAt,
  type View,
} from "../../../apps/client/src/boss-redesign/kit/view";
import {
  paintScene,
  type Part,
} from "../../../apps/client/src/boss-redesign/solids/scene";
import {
  HOLD,
  leg,
  palm,
  thumb,
} from "../../../apps/client/src/boss-redesign/tidelotl-castle/crab";
import { LAGOON } from "../../../apps/client/src/boss-redesign/tidelotl-castle/palette";
import {
  CLAW_VIEWS,
  FACED,
  FEET_DROP,
  LEGS,
  LEG_NAMES,
  LEVEL,
  PEARL_AT,
  UNIT,
} from "../../../apps/client/src/boss-redesign/tidelotl-castle/shape";
import type { TidelotlDesign } from "../../../apps/client/src/boss-redesign/tidelotl/design";
import type { LotlOwnBody } from "../../../apps/client/src/boss-redesign/tidelotl/skeleton";
import { beachSpade, driftMast, sheenPearl } from "./beach-toys";

/** The view its pose shows, and that of its left side, mirrored. */
const VIEW = 1,
  ACROSS = 7;
/** How much taller it stands than at rest, in its units. */
const TALLER = 12;
/** How high over its hips its front knees may be. */
const KNEE = 1;
/** Its pearl sits this much higher: on the front of its crown, clear of its eyes. */
const PEARL_UP = 13;
/** A part once it stands taller: its feet stay, its legs stretch, the rest rises. */
function stoodUp(part: LotlPlacement): LotlPlacement {
  const name = LEG_NAMES.find((leg) => part.piece.startsWith(`${leg}_`)),
    y = part.y - TALLER * UNIT;
  return name
    ? { ...part, y, sy: part.sy * (1 + TALLER / LEGS[name].hip.y) }
    : { ...part, y };
}
const painted =
  (view: View, pen: number, parts: () => Part[]) =>
  (ctx: Ctx): void =>
    paintScene(ctx, parts(), view, { pen });

/** Its flag with a darker pole under it: the rig's own is lost in the foam. */
function onDriftwood(flag: PieceSpec): PieceSpec {
  const pole = painted(LEVEL[0], 2.4, () => [driftMast(LAGOON)]);
  return {
    ...flag,
    paint(ctx) {
      pole(ctx);
      flag.paint(ctx);
    },
  };
}

/**
 * Turns every view of its rig to look down on it by `down` degrees. A cut has
 * its page to itself, so its measures are changed in place.
 */
export function holdTidelotl(
  design: TidelotlDesign,
  down: number,
): TidelotlDesign {
  for (const views of [FACED, CLAW_VIEWS])
    views.forEach(({ yaw, index }, i) => {
      views[i] = viewAt(yaw, index, down * DEG);
    });
  // Nor does its floor fall away towards us: its feet are level.
  FEET_DROP.by = 0;
  // From this low its far hind leg does show.
  LEGS.hind.hidden = LEGS.hind.hidden.filter((view) => view !== ACROSS);
  // Its knees hang lower than in a fight, or the far one comes out at its eye.
  LEGS.leg.bends = LEGS.leg.bends.map(([x, y, z, r]) => [
    x,
    Math.min(y, KNEE),
    z,
    r,
  ]);
  PEARL_AT.y += PEARL_UP;
  const build = design.build as LotlOwnBody,
    own: Record<string, ReturnType<typeof painted>> = {
      [`spade_${ACROSS}`]: painted(CLAW_VIEWS[ACROSS], 2.4, () => [
        palm(LAGOON),
        thumb(LAGOON, HOLD),
        beachSpade(LAGOON, CLAW_VIEWS[ACROSS]),
      ]),
      [`pearl_${VIEW}`]: painted(FACED[VIEW], 2, () => [sheenPearl(LAGOON)]),
      // Whole: its body is laid over it.
      [`hind_${ACROSS}`]: painted(FACED[ACROSS], 2.4, () => {
        const part = leg(LAGOON, "hind"),
          { field } = part;
        return [{ ...part, field: (x, y, z) => field(-x, y, z) }];
      }),
    };
  return {
    ...design,
    build: {
      ...build,
      layOut(...asked) {
        const layout = build.layOut(...asked);
        return { ...layout, placements: layout.placements.map(stoodUp) };
      },
    },
    pieces: (look) =>
      design
        .pieces(look)
        .map((p) =>
          p.name.startsWith("cloth_")
            ? onDriftwood(p)
            : own[p.name]
              ? { ...p, paint: own[p.name] }
              : p,
        ),
  };
}
