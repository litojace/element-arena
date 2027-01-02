/**
 * In the calmer settings nobody walks, climbs or drops in: who comes later
 * fades in where it will stand (comic-timing.ts), in Low graphics' stills too.
 * A bubble must not speak in an empty room till then.
 */
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { fadeInStills } from "../../apps/client/src/story/comic/comic-timing";
import type {
  ComicActor,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";

/** A figure may finish fading in as its bubble does. */
const FADES_WITH_IT = 300;

/** When it is first there: from the start, or as it fades in. */
const shows = (a: ComicActor) => {
  const fade = fadeInStills(a) ?? a.comes;
  return fade && !a.leaves ? fade.at : 0;
};
const comesBy = (a: ComicActor, ms: number) => shows(a) <= ms + FADES_WITH_IT;

/** Each bubble whose speaker is in the panel, but not there as it speaks
 *  (unless it calls from outside, on its way). */
const spokenByNobody = (panel: ComicPanel) =>
  (panel.bubbles ?? []).filter(({ who, at = 0, offstage }) => {
    if (offstage) return false;
    const speakers = panel.actors.filter((a) => a.who === who);
    return speakers.length > 0 && !speakers.some((a) => comesBy(a, at));
  });

describe("speakers in the calmer settings", () => {
  it.each(COMICS.map((c) => [c.id, c] as const))(
    "%s: whoever speaks is there",
    (_, comic) => {
      const alone = comic.pages.flatMap((page) =>
        page.panels
          .flatMap(spokenByNobody)
          .map(
            (b) => `${comic.id}/${page.id}: ${b.who} says ${String(b.line)}`,
          ),
      );
      expect(alone).toEqual([]);
    },
  );
});
