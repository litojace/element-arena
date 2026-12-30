/** What episode 4's stills stage, asked of its own code in a page
 *  (drawn-at.ts): one picture a shot, so a shot begins as it ends. */
import type { Standing } from "../../../continuity/jumps";
import { viewThrough } from "../../../continuity/lens-view";
import type { MappedShot } from "../../../continuity/maps/ground";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import type { Actor } from "../../ep3/cast/roof-actors";
import { castStaged } from "../../ep3/film/staged-cast";
import type { DrawnStill } from "./drawn-at";

/** Before these it has become another hour: nothing has to go on. */
export const NEW_HOUR = new Set([3, 44, 56]);
export const PLACE = "the lake";
/** No clip says yet how long its shots are, so nobody has time to walk: the
 *  check names all that is elsewhere in the next still. */
const NO_TIME = 0;

/** The things that stay what they are from shot to shot, by who makes them. */
const THINGS: Readonly<Record<string, string>> = { "ready.bagOnIce": "bag" };

export const stagedIn = ({
  actors,
  lens,
  box,
  things,
}: DrawnStill): Standing[] => [
  ...actors.flatMap((it) => castStaged(it as Actor, lens)),
  ...actors.flatMap(({ id, hugs }) =>
    hugs?.made?.startsWith("ready.bag") ? [{ who: "bag", heldBy: id }] : [],
  ),
  ...(box ? [{ who: "box", at: box }] : []),
  ...things.flatMap(({ made = "", at }) =>
    THINGS[made] && at ? [{ who: THINGS[made], at }] : [],
  ),
];
export async function readStills() {
  const stills = await withServer(() =>
      withFilmPage((page) =>
        page.evaluate(async (module) => {
          const { drawnStills } = (await import(
            /* @vite-ignore */ module
          )) as typeof import("./drawn-at");
          return drawnStills();
        }, moduleUrl("scripts/series/episodes/ep4/cuts/drawn-at.ts")),
      ),
    ),
    stretches: MappedShot[][] = [[]];
  for (const still of stills) {
    if (NEW_HOUR.has(still.shot) && stretches.at(-1)!.length)
      stretches.push([]);
    const staged = stagedIn(still),
      view = viewThrough(still.lens, PLACE);
    stretches.at(-1)!.push({
      ...{ shot: still.key, from: NO_TIME, to: NO_TIME },
      ...{ start: staged, end: staged, views: { start: view, end: view } },
      lenses: [still.lens],
    });
  }
  return stretches;
}
