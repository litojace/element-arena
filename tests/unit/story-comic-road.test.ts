// Who stands on a road stands on it, not in the grass before it. Owner, 31
// Dec, on the finale's night: "sao tướng ko được đặt đứng ở trong đường mòn
// mà ở trên cỏ nhiều hơn?" The new road's near edge lies higher than the old
// painting's, and the cast's feet had stayed where they were.
import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type { Floor } from "../../apps/client/src/story/comic/backdrops/backdrop";
import { COMICS } from "../../apps/client/src/story/comic/comics";

const panels = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ where: `${comic.id} ${page.id}`, panel })),
  ),
);
const floorOf = (name: keyof typeof BACKDROPS): Floor | undefined =>
  BACKDROPS[name].floor;

describe("a place whose floor begins at a road's edge", () => {
  it("has everybody's feet on the road", () => {
    const onRoads = panels.flatMap(({ where, panel }) => {
      const near = floorOf(panel.backdrop)?.near;
      if (near === undefined) return [];
      // (Cut off by the frame, in the air, or on or in a thing: no feet here.)
      return panel.actors
        .filter((a) => !a.noShadow && !a.on)
        .map((a) => ({ where, who: a.who, up: a.spot.bottom, near }));
    });
    expect(onRoads.length).toBeGreaterThan(40);
    expect(onRoads.filter(({ up, near }) => up < near)).toEqual([]);
  });

  // Owner, 31 Dec, on the hunt's first panel: "sao cindrake khúc này nhỏ xíu
  // vậy". It had been drawn small to leave its shout room above it. The hunt's
  // echoes stand in three rows, which give the size a row's depth asks for.
  it("draws nobody small for where they stand at night", () => {
    const asked = (bottom: number) => 31 - 0.8 * (bottom - 15);
    const standing = panels.flatMap(({ where, panel }) =>
      panel.backdrop !== "vale-night"
        ? []
        : panel.actors
            .filter((a) => !a.noShadow && !a.on && a.pose !== "sit")
            .map((a) => ({ where, who: a.who, ...a.spot })),
    );
    expect(standing.length).toBeGreaterThan(20);
    expect(standing.filter((a) => a.height < 0.88 * asked(a.bottom))).toEqual(
      [],
    );
  });
});
