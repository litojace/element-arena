/** In the page: what rests on a head in a shot. For check-rests.mts. */
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { LANDINGS_AT } from "../plan/moments";
import { climberActors, climberAt } from "../scenery/climber";
import { SCENERY } from "../scenery/all";
import { openClip } from "./clip-page";

const FPS = 30;
/** The stairs, which are no clip: shot 2b, the last landing. */
export const STAIRS = "forty-floors";

/** Somebody who can be stood somewhere at `t`, and asked. */
async function standsIn(fonts: FontUrls, name: string) {
  if (name !== STAIRS) {
    const { seconds, stands, onHeads } = await openClip(fonts, Number(name));
    return { seconds, stands, onHeads };
  }
  await loadFonts(fonts);
  const actors = await climberActors(),
    top = LANDINGS_AT.length - 1,
    { seconds } = SCENERY.find(({ key }) => key === STAIRS)!;
  let now = [climberAt(0, 0)];
  actors.settle(now);
  return {
    seconds,
    stands(t: number) {
      // (On the landing it is at just then.)
      const k = LANDINGS_AT.findLastIndex((at) => t >= at);
      now = [climberAt(t, Math.min(top, Math.max(0, k)))];
      actors.stand(now, t);
    },
    onHeads: () => actors.onHeads(now),
  };
}
/** In every `every`th frame. */
export async function restsIn(fonts: FontUrls, name: string, every: number) {
  const it = await standsIn(fonts, name),
    found = [];
  for (let i = 0; i < Math.round(it.seconds * FPS); i += every) {
    it.stands(i / FPS);
    for (const rests of it.onHeads()) found.push({ frame: i, ...rests });
  }
  return found;
}
