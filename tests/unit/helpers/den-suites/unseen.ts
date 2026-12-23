// How much of a small Keeper shows (docs/den-keepers.md, "Who is in front"),
// worked out here by itself, not by the rule it goes by (minds/unseen.ts).
import {
  ALONG,
  SPEED,
} from "../../../../apps/client/src/story/den-keepers/moves/gaits";
import type { World } from "../../../../apps/client/src/story/den-keepers/minds/world";
import { ROOMS } from "../../../../apps/client/src/story/den-keepers/rooms";
import { onTrackOf } from "../../../../apps/client/src/story/den-keepers/rooms/slots";
import type { Box } from "../../../../apps/client/src/story/den-keepers/rooms/types";
import { shapesIn } from "../../../../apps/client/src/story/den-keepers/shapes";
import {
  BODY_SQUARE,
  holds,
  inDrawing,
  mayRest,
  type Sight,
} from "../../../../apps/client/src/story/den-keepers/sight";
import type { Den } from "../den-lives";

type Place = ReturnType<World["places"]>[number];

/** Whether a body in this box is at (x, y). */
const isAt = (box: Box, x: number, y: number) =>
  inDrawing(box, x, y, BODY_SQUARE);
/** Behind a fighter there, off the screen, or under a control. */
const unseenAt = (sight: Sight, x: number, y: number) =>
  shapesIn(sight).at(x, y) ||
  !holds(sight.view, x, y) ||
  sight.controls.some((c) => holds(c, x, y));
/**
 * How much of a body others cover, and all else on the stage if that counts,
 * on a grid of 24 by 16.
 */
export function covered(box: Box, by: readonly Box[], stage?: Sight) {
  const [l, t, r, b] = box;
  let under = 0,
    all = 0;
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 16; j++) {
      const x = l + ((i + 0.5) * (r - l)) / 24,
        y = t + ((j + 0.5) * (b - t)) / 16;
      if (!isAt(box, x, y)) continue;
      all++;
      if (by.some((o) => isAt(o, x, y)) || (stage && unseenAt(stage, x, y)))
        under++;
    }
  return under / all;
}
/** Hidden so far, only a hair of it shows. */
export const WHOLE = 0.88;
/**
 * It goes behind a fighter and comes out on the other side: about three
 * seconds at most (LEAD, 23 Dec).
 */
export const PASSES_MS = 3250;

/** So far it goes at least and at most, and between two looks, units. */
const AWAY = { least: 110, most: 320, step: 10 };
/** Whoever turns round there shows but for a hair. */
const CLEAR = 0.05;
/**
 * Whether one who goes along the floor could walk off to somewhere it is clearly seen,
 * past the others at rest, and never be out of sight for long on the way.
 */
function couldGo(den: Den, sight: Sight, one: Place, others: readonly Place[]) {
  const { id, at } = one,
    row = others
      .map((o) => o.home ?? o.at)
      .filter((o) => o.surface.kind === "floor")
      .map((o) => o.box),
    pace = Math.max(...Object.values(SPEED[id])),
    { surfaces } = ROOMS[den],
    floor = surfaces.find((s) => s.rows && s.kind === "floor")!,
    track = onTrackOf(id, ROOMS[den], floor, AWAY.step);
  return [-1, 1].some((way) => {
    const ahead = track
      .map((slot) => ({ slot, far: (slot.x - at.x) * way }))
      .filter(({ far }) => far > 0 && far <= AWAY.most)
      .sort((a, b) => a.far - b.far);
    let gone = 0;
    for (const { slot, far } of ahead) {
      const hidden = covered(slot.box, row, sight);
      if (hidden <= CLEAR && far >= AWAY.least && mayRest(sight, slot.shown))
        return true;
      gone = hidden > WHOLE ? gone + (AWAY.step / pace) * 1000 : 0;
      if (gone > PASSES_MS) return false;
    }
    return false;
  });
}
/**
 * Whether one of those there at the opening can get about: always, for
 * whoever flies or runs along the walls; for a walker if it could walk off.
 */
export const hasAWay = (
  den: Den,
  sight: Sight,
  one: Place,
  all: readonly Place[],
) =>
  !["walk", "bounce", "crawl"].includes(ALONG[one.id]) ||
  couldGo(
    den,
    sight,
    one,
    all.filter((p) => p.id !== one.id),
  );
