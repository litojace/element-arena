// Pangrove's sprout bent over (story/comic/cast/bent-sprout.ts) is drawn from
// the sprout its own art has. When 2.0 drew Pangrove again nothing was found
// to bend, the cast's painting stopped, and the finale's opening had nobody
// in it.
import { describe, expect, it } from "vitest";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { bentSproutAssets } from "../../apps/client/src/story/comic/cast/bent-sprout";

const drawing = ({ url }: { url: string }) => atob(url.split(",")[1]);
const strokes = (svg: string) =>
  new Set([...svg.matchAll(/ (?:fill|stroke)="(#\w+)"/g)].map(([, c]) => c));

describe("Pangrove's bent sprout", () => {
  const own = rigAssets("pangrove"),
    bent = bentSproutAssets();
  const changed = own.flatMap((a, i) =>
    drawing(a) === drawing(bent[i]) ? [] : [{ was: a, is: bent[i] }],
  );

  it("is the side crest, drawn again, and nothing else of it", () => {
    expect(changed.map(({ was }) => was.key)).toEqual([
      "rig-pangrove-left-flame",
    ]);
  });

  it("keeps the sprout's own colors", () => {
    const [{ was, is }] = changed;
    expect(strokes(drawing(is))).toEqual(strokes(drawing(was)));
  });
});
