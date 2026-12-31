import { describe, expect, it } from "vitest";
import { fallingSplash } from "../../apps/client/src/story/comic/chapters/chapter-2-splash";
import { COMICS } from "../../apps/client/src/story/comic/comics";

/** Every splash of chapter 2 in front of its cast that goes again. */
const splashes = COMICS.filter(({ id }) => id.startsWith("ch2.")).flatMap(
  (comic) =>
    comic.pages.flatMap((page) =>
      page.panels.flatMap((panel) =>
        (panel.props ?? []).flatMap((prop) =>
          "picture" in prop &&
          prop.picture === "shallows-spray" &&
          prop.front &&
          prop.until !== undefined
            ? [{ where: `${comic.id} ${page.id}`, prop }]
            : [],
        ),
      ),
    ),
);

describe("chapter 2's splashes", () => {
  it("fall, and don't blink out where they stand", () => {
    expect(splashes.map(({ where }) => where)).toEqual([
      "ch2.idol halt",
      "ch2.ending one-more-go",
    ]);
    for (const { where, prop } of splashes) {
      const { slide, until = 0 } = prop;
      expect(slide?.falls, where).toBe(true);
      // Half of the fall is over before it starts to fade.
      expect(until, where).toBeGreaterThan(slide!.at + slide!.ms / 2);
    }
  });

  it("stand where they are put, and drop out of the panel", () => {
    const { spot, slide, grow } = fallingSplash({
      spot: { x: 40, bottom: 10, height: 30 },
      at: 100,
      rises: 200,
      dropsAt: 500,
      falls: 400,
      narrow: 0.5,
      over: 200,
    });
    // Up by its slide, it stands at the 10 % asked for.
    expect(spot.bottom - slide!.from.y).toBe(10);
    expect(spot.bottom + spot.height).toBeLessThanOrEqual(0);
    // It shoots up from its own foot, wherever it stands.
    expect(grow!.about).toEqual({ x: 40, y: 100 - spot.bottom });
  });
});
