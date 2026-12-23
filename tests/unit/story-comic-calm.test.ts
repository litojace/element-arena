/**
 * The story's comics with Reduce motion on: what a line is about is seen. A
 * picture that leaves is otherwise never there at all (timed-picture.ts), and
 * "Was I that rock?" is said beside no rock. One that must be seen before it
 * goes says `always: true` in its page.
 */
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";

const PANELS = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ at: `${comic.id}/${page.id}`, panel })),
  ),
);

/** Its props that go away and are never seen with Reduce motion on. */
const unseen = (panel: ComicPanel) =>
  (panel.props ?? []).flatMap((p) =>
    "picture" in p && p.until !== undefined && !p.always ? [p.picture] : [],
  );

/** What may stay out, each once however many there are, and why. */
const MOTION_ITSELF: Record<string, string> = {
  "ch1.planA/this-week: rubble-fall": "stones coming down",
  "ch1.planB/roof: rubble-fall": "stones coming down",
  "ch1.goAway/alone: rubble-fall-day": "stones coming down",
  "ch1.oneNight/slipped: rubble-fall-late": "stones coming down",
  "ch2.opening/tidefin: shallows-spray": "spray",
  "ch2.marsh/half-right: shallows-ring": "a ring on the water",
  "ch2.idol/halt: shallows-spray": "spray",
  "ch2.ending/one-more-go: shallows-spray": "spray",
  "ch2.ending/in-the-dark: shallows-glow": "a light's first flicker",
  "ch3.opening/gardens: gardens-boat-wake": "a boat's wake",
  "ch3.yawn/nobody-finished: gardens-yawn": "a yawn going by",
  "ch4.morning/got-out: heights-nightmare-small":
    "three of the five bad dreams fly off; two stay on the page",
};

const propsOf = (at: string, picture: string) =>
  PANELS.find((p) => p.at === at)!.panel.props!.filter(
    (p) => "picture" in p && p.picture === picture,
  );

describe("the story's comics with Reduce motion on", () => {
  it("leave out only what is motion itself", () => {
    const out = PANELS.flatMap(({ at, panel }) =>
      unseen(panel).map((picture) => `${at}: ${picture}`),
    );
    expect([...new Set(out)].sort()).toEqual(Object.keys(MOTION_ITSELF).sort());
  });

  it("show the wave before the ice it turns into", () => {
    expect(propsOf("ch2.slide/made-a-slide", "shallows-slide")).toMatchObject([
      { always: true },
    ]);
  });

  it("keep bad dreams on the page that says they got out", () => {
    const stays = propsOf("ch4.morning/got-out", "heights-nightmare-small");
    expect(
      stays.filter((p) => !("until" in p) || p.until === undefined),
    ).toHaveLength(2);
  });
});
