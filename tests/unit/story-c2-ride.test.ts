import { describe, expect, it } from "vitest";
import { alongRide } from "../../apps/client/src/story/comic/chapters/chapter-2-ride";
import { comicById } from "../../apps/client/src/story/comic/comics";
import {
  arrivesAt,
  wayAt,
} from "../../apps/client/src/story/comic/comic-timing";
import type {
  ComicPanel,
  PictureProp,
} from "../../apps/client/src/story/comic/comic-types";

/**
 * The top edge of each slide's ice, from its crest down: how far across its
 * picture, how high in it (scenery/painted/shallows-slide.webp and
 * shallows-ramp.webp, measured; paint one again, measure it again).
 */
const ICE = {
  "shallows-slide": {
    shape: 1600 / 585,
    // (To where it runs out into the thin ice at its foot.)
    edge: [
      [0.3, 0.961],
      [0.35, 0.944],
      [0.4, 0.909],
      [0.45, 0.863],
      [0.5, 0.807],
      [0.55, 0.738],
      [0.6, 0.66],
      [0.65, 0.566],
      [0.7, 0.463],
      [0.75, 0.34],
      [0.8, 0.231],
      [0.85, 0.168],
    ],
  },
  "shallows-ramp": {
    shape: 576 / 240,
    edge: [
      [0.3, 0.846],
      [0.4, 0.792],
      [0.5, 0.679],
      [0.6, 0.533],
      [0.7, 0.375],
      [0.8, 0.242],
      [0.9, 0.158],
    ],
  },
} as const;
/** A page's width over its height (story.css: 2.4 to 2.6 on every screen). */
const PAGE = 2.5;

const panelOf = (comic: string, page: string): ComicPanel =>
  comicById(comic)!.pages.find(({ id }) => id === page)!.panels[0];

/** The ice's edge on the panel, in percent, from the crest down. */
function edgeOf(panel: ComicPanel, picture: keyof typeof ICE) {
  const prop = panel.props!.find(
    (p) => "picture" in p && p.picture === picture,
  )!;
  const { x, bottom, height } = prop.spot;
  const { shape, edge } = ICE[picture];
  const wide = (height * shape) / PAGE;
  return edge.map(([across, up]) => ({
    x: x + (across - 0.5) * wide,
    bottom: bottom + up * height,
  }));
}

const RIDES = [
  ["ch2.ice", "the-way-down", "you", "shallows-slide"],
  ["ch2.ice", "the-way-down", "glacelle", "shallows-slide"],
  ["ch2.ending", "one-more-go", "tidelotl", "shallows-ramp"],
] as const;

describe("chapter 2's rides down the ice", () => {
  it.each(RIDES)(
    "%s %s: %s stays on the ridge",
    (comic, page, who, picture) => {
      const panel = panelOf(comic, page);
      const rider = panel.actors.find((a) => a.who === who)!;
      const edge = edgeOf(panel, picture);
      const { grow } = panel.props!.find(
        (p): p is PictureProp => "picture" in p && p.picture === picture,
      )!;
      const whole = grow ? grow.at + grow.ms : -1;
      let seen = 0;
      for (let ms = 0; ms <= arrivesAt(rider); ms += 1000 / 30) {
        const way = wayAt(rider, ms);
        // (Lifted by the ice as it grows is no ride: story-c2-lift.test.ts.)
        if (ms <= whole) continue;
        const x = rider.spot.x + way.x;
        const i = edge.findIndex(
          (p, n) => n > 0 && x >= edge[n - 1].x && x < p.x,
        );
        if (i < 0) continue;
        const [a, b] = [edge[i - 1], edge[i]];
        const ice =
          a.bottom + ((x - a.x) / (b.x - a.x)) * (b.bottom - a.bottom);
        const under = ice - (rider.spot.bottom + way.up);
        // On the lane inside the edge: never over the ice, nor down its face.
        expect(under, `${ms.toFixed()} ms, x ${x.toFixed(1)}`).toBeGreaterThan(
          0,
        );
        expect(under, `${ms.toFixed()} ms, x ${x.toFixed(1)}`).toBeLessThan(8);
        seen++;
      }
      expect(seen).toBeGreaterThan(8);
    },
  );

  it("goes the line's whole length, by its share", () => {
    const line = [
      { x: 0, bottom: 10 },
      { x: 4, bottom: 10 },
      { x: 4, bottom: 0 },
    ];
    expect(alongRide(line, 0)).toEqual({ x: 0, bottom: 10 });
    expect(alongRide(line, 0.5)).toEqual({ x: 4, bottom: 10 });
    expect(alongRide(line, 0.75)).toEqual({ x: 4, bottom: 5 });
    expect(alongRide(line, 1)).toEqual({ x: 4, bottom: 0 });
  });
});
