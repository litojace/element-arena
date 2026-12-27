// The ice that grows up under Tidelotl and lifts it (chapter-2-lift.ts).
// 25 Dec: it stood at the island's far edge with its foot and its shadow over
// ice that was nearer to us.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  GROW_CURVE,
  liftedBy,
  type GrowingIce,
} from "../../apps/client/src/story/comic/chapters/chapter-2-lift";
import { cssBezier } from "../../apps/client/src/story/ease-time";
import { comicById } from "../../apps/client/src/story/comic/comics";
import { wayAt } from "../../apps/client/src/story/comic/comic-timing";

const ICE: GrowingIce = {
  foot: { x: 79, bottom: 8 },
  from: 0.05,
  at: 500,
  ms: 700,
};
const SPOT = { x: 90, bottom: 6 };
const legs = liftedBy(ICE, { x: 73, stands: 16, onIce: 26 }, SPOT);

describe("ice that lifts who stands on it", () => {
  it("grows by the curve its picture does", () => {
    const css = readFileSync(
      "apps/client/src/themes/poster/story-scenery.css",
      "utf8",
    ).replace(/\s+/g, " ");
    expect(css).toContain(
      `sc-grow-in var(--grow-ms) ${cssBezier(GROW_CURVE)} var(--grow-at)`,
    );
  });
  it("comes under the feet first, then lifts them till it is whole", () => {
    expect(legs[0].at).toBeGreaterThan(ICE.at);
    expect(legs.at(-1)!.at + legs.at(-1)!.ms).toBe(ICE.at + ICE.ms);
    legs.slice(1).forEach((leg, i) => {
      expect(leg.at).toBe(legs[i].at + legs[i].ms);
      expect(leg.to.up).toBeGreaterThan(legs[i].to.up!);
    });
    expect(legs.at(-1)!.to).toEqual({ x: 73 - SPOT.x, up: 26 - SPOT.bottom });
  });
  it("has the king of one-more-go on the sand in the friends' row first", () => {
    const panel = comicById("ch2.ending")!.pages.find(
      ({ id }) => id === "one-more-go",
    )!.panels[0];
    const at = (who: string) => panel.actors.find((a) => a.who === who)!;
    const king = at("tidelotl");
    const way = wayAt(king, 0);
    expect(king.spot.bottom + way.up).toBe(at("glacelle").spot.bottom);
  });
});
