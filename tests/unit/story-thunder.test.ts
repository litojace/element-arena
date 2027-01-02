// Thunder comes after its lightning, and where the storm is talked about it is
// heard (owner, 31 Dec: "chú ý làm trọn vẹn mấy cái âm thanh như vậy").
import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import { LAYER_ORDER } from "../../apps/client/src/story/comic/backdrops/backdrop";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";

/** Every moment a bolt strikes while a panel is up, at its own pace. */
const strikesIn = ({ backdrop, ms }: ComicPanel): number[] =>
  LAYER_ORDER.flatMap((layer) => BACKDROPS[backdrop].layers[layer] ?? [])
    .flatMap(({ strikes }) => {
      if (!strikes) return [];
      const rounds = Math.ceil((ms - strikes.at) / strikes.every);
      return Array.from(
        { length: Math.max(0, rounds) },
        (_, round) => strikes.at + round * strikes.every,
      );
    })
    .sort((a, b) => a - b);
const THUNDER: readonly string[] = ["thunder", "grumble"];

const STORMY = COMICS.flatMap(({ id, pages }) =>
  pages.flatMap((page) =>
    page.panels
      .map((panel) => ({
        comic: id,
        name: `${id}/${page.id}`,
        strikes: strikesIn(panel),
        heard: (panel.cues ?? [])
          .filter(({ cue }) => THUNDER.includes(cue))
          .map(({ at }) => at),
      }))
      .filter(({ strikes }) => strikes.length > 0),
  ),
);

describe("thunder", () => {
  it("comes after a bolt is seen, never before it, and while it is remembered", () => {
    expect(STORMY.length).toBeGreaterThan(30);
    for (const { name, strikes, heard } of STORMY)
      for (const at of heard) {
        const since = at - Math.max(...strikes.filter((lit) => lit <= at));
        expect(since, `${name}, ${at}`).toBeLessThanOrEqual(1600);
      }
  });

  it("is heard on few of the storm's pages: the bolts never stop, the noise does", () => {
    const loud = STORMY.filter(({ heard }) => heard.length > 0);
    expect(loud.length).toBeGreaterThanOrEqual(8);
    expect(loud.length / STORMY.length).toBeLessThan(0.25);
  });
});
