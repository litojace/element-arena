/**
 * With Reduce motion a picture that goes is gone from the start, unless its
 * going is the story (`always`), while a live figure still comes at its
 * moment. A page that swaps one for the other must not leave a bubble
 * speaking in an empty room.
 */
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type {
  ComicActor,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import { FINALE_COMICS } from "../helpers/finale-comics";

/** A figure may finish fading in as its bubble does. */
const FADES_WITH_IT = 300;

const goneFromTheStart = (a: ComicActor) =>
  !!a.layer && !!a.leaves && !a.leaves.always;
const comesBy = (a: ComicActor, ms: number) =>
  (a.comes?.at ?? a.rise?.at ?? 0) <= ms + FADES_WITH_IT;

/** Each bubble whose speaker is in the panel, but not there as it speaks. */
const spokenByNobody = (panel: ComicPanel) =>
  (panel.bubbles ?? []).filter(({ who, at = 0 }) => {
    const speakers = panel.actors.filter((a) => a.who === who);
    return (
      speakers.length > 0 &&
      !speakers.some((a) => !goneFromTheStart(a) && comesBy(a, at))
    );
  });

describe("speakers with Reduce motion", () => {
  it.each([...COMICS, ...FINALE_COMICS].map((c) => [c.id, c] as const))(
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
