import { describe, expect, it } from "vitest";
import { trailMarkup } from "../../apps/client/src/story/world/trail/trail-view";

// A trail shows once its pictures are decoded (trail-pictures.ts), but an
// image element that decodes "async" may still leave its first frames empty:
// 5 of 21 trails opened on black under their stops (24 Dec 2026).
describe("a trail's first look", () => {
  it("has its painting in the frame that shows it", () => {
    const html = trailMarkup({
      stops: [{ kind: "comic", id: "ch1.opening", open: true, read: false }],
      picked: null,
      token: null,
      chapter: { id: "c1", order: 1, element: "earth" },
      champion: "voltkit",
      stop: () => "",
    });
    const pictures = html.match(/<img class="wt-[^>]*>/g) ?? [];
    expect(pictures.length).toBeGreaterThanOrEqual(2);
    for (const picture of pictures)
      expect(picture).toContain('decoding="sync"');
  });
});
