// Water that moves is heard when it is seen to (owner, 27 Dec: "cảnh có biển
// thì có tiếng biển ào ạc"): a splash as it goes up, a wave as it comes in.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import type { MovingWater } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicCue } from "../../apps/client/src/story/comic/cues";
import {
  spanOf,
  type WaterMap,
} from "../../apps/client/src/story/comic/water/water-clip";

const mapOf = (sheet: string): WaterMap =>
  JSON.parse(
    readFileSync(
      `apps/client/src/story/comic/scenery/drawn/${sheet}.json`,
      "utf8",
    ),
  );

const WET = COMICS.flatMap(({ id, pages }) =>
  pages.flatMap((page) =>
    page.panels.flatMap((panel) =>
      (panel.waters ?? []).map((water) => ({
        name: `${id}/${page.id}: ${water.of}`,
        panel,
        water,
      })),
    ),
  ),
);
/** What falls or bursts is heard as it does. */
const LANDS: Partial<Record<MovingWater["of"], readonly ComicCue[]>> = {
  "shallows-breaker": ["greatSplash"],
  "shallows-fountain": ["splash", "greatSplash"],
};
/** The rest is heard as it starts to come: a wave, if it isn't here. */
const COMES: Partial<Record<MovingWater["of"], readonly ComicCue[]>> = {
  "street-surge": ["surge"],
};
/** When a water sets out: as its panel says, or as its sheet is drawn. */
const comesAt = ({ of, slide, grow, at, lands }: MovingWater) =>
  slide?.at ?? grow?.at ?? at ?? lands + spanOf(mapOf(of)).from;

describe("water that moves", () => {
  it("is there to be heard", () => {
    expect(WET.length).toBeGreaterThan(8);
  });
  it.each(WET)("$name is heard as it comes", ({ panel, water }) => {
    const lands = LANDS[water.of];
    const [at, sounds, late] = lands
      ? [water.lands, lands, 50]
      : [comesAt(water), COMES[water.of] ?? ["wave"], 200];
    const heard = panelCues(panel)
      .filter(([, cue]) => (sounds as readonly string[]).includes(cue))
      .map(([when]) => when - at);
    expect(
      heard.some((after) => after >= 0 && after <= late),
      `heard ${heard} ms after`,
    ).toBe(true);
  });
  it("a wave that freezes is cut off by the ice", () => {
    for (const { name, panel, water } of WET) {
      if (water.stops === undefined) continue;
      const cues = panelCues(panel);
      const wave = cues.find(([, cue]) => cue === "wave")!;
      expect(wave[0] + wave[3]!.cutAfter!, name).toBe(water.stops);
      expect(cues, name).toContainEqual(
        expect.arrayContaining([water.stops, "iceCrack"]),
      );
    }
  });
});
