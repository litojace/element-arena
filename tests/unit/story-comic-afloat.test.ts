import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";

/**
 * The lily pond's camera looks down by some thirty degrees, so who lies on
 * its back there is seen from its side, face up (owner, 31 Dec: Sunbara was a
 * front view turned over, as if taken from straight above).
 */
const lying = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.flatMap((panel) =>
      panel.backdrop.startsWith("mirror-garden")
        ? (panel.actors ?? [])
            .filter(({ tilt }) => Math.abs(tilt ?? 0) > 45)
            .map((actor) => ({ at: `${comic.id}/${page.id}`, panel, actor }))
        : [],
    ),
  ),
);

describe("afloat in the lily pond", () => {
  it("is in every shot of the pond the story has", () => {
    expect(new Set(lying.map(({ at }) => at)).size).toBeGreaterThanOrEqual(4);
  });
  it.each(lying)("$at: from its side, face up", ({ actor }) => {
    expect(["left", "right"]).toContain(actor.facing);
    // Turned back from where it faces, so its nose points to the sky.
    expect(Math.sign(actor.tilt!)).toBe(actor.facing === "right" ? -1 : 1);
  });
  it.each(lying)("$at: its back is under the water", ({ panel, actor }) => {
    const lap = panel.props?.find(
      ({ picture, front, spot }) =>
        front &&
        picture.endsWith("float-lap") &&
        Math.abs(spot.x - actor.spot.x) < 3,
    );
    const { bottom, height } = lap!.spot;
    // The lap's bright edge is 12 of its 80 units down (mirror-garden-pond.ts).
    const edge = bottom + height * (1 - 12 / 80);
    const under = (edge - actor.spot.bottom) / actor.spot.height;
    expect(under).toBeGreaterThan(0.15);
    expect(under).toBeLessThan(0.4);
  });
});

describe("the water over an Echo's feet", () => {
  it("comes with whoever wades, never ahead of them", () => {
    const wading = COMICS.flatMap((comic) =>
      comic.pages.flatMap((page) =>
        page.panels.flatMap((panel) =>
          panel.backdrop === "mirror-garden-bank"
            ? panel.actors
                .filter(({ begins }) => begins)
                .map((actor) => ({ panel, actor }))
            : [],
        ),
      ),
    );
    expect(wading.length).toBeGreaterThan(0);
    for (const { panel, actor } of wading) {
      const water = panel.props?.find(
        ({ picture, spot }) =>
          picture.endsWith("float-lap") && Math.abs(spot.x - actor.spot.x) < 1,
      );
      const { at, ms } = actor.legs![0];
      expect(water?.slide).toMatchObject({
        from: { x: actor.begins!.x },
        at,
        ms,
      });
    }
  });
});
