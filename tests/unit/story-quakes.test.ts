// The ground shaking in the story's comics (owner, 31 Dec: "những lúc động
// đất thấy có đất cát rung rinh mà tiếng nghe ko giống động đất").
import { describe, expect, it } from "vitest";
import type { ComicPanel } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { QUAKE_JOLT_MS } from "../../apps/client/src/story/comic/cues/quakes";

type Quake = keyof typeof QUAKE_JOLT_MS;
const PANELS = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ name: `${comic.id}/${page.id}`, panel })),
  ),
);
const quakeOf = (panel: ComicPanel) =>
  panel.cues?.find(({ cue }) => cue in QUAKE_JOLT_MS);
/** Pebbles hop where the picture shakes: nothing landed, the ground moved. */
const pebblesHop = ({ props = [] }: ComicPanel) =>
  props.some((p) => /^pebbles/.test(p.picture) && p.motion?.kind === "hop");

describe("a stone that falls", () => {
  it("is heard as it lands", () => {
    let fallen = 0;
    for (const { name, panel } of PANELS)
      for (const { picture, slide } of panel.props ?? []) {
        if (!/^pebbles/.test(picture) || !slide?.falls) continue;
        fallen++;
        const lands = slide.at + slide.ms;
        const near = panel.cues?.some(
          ({ at, cue }) => cue === "patter" && Math.abs(at - lands) < 400,
        );
        expect(near, name).toBe(true);
      }
    expect(fallen).toBeGreaterThanOrEqual(4);
  });
});

describe("the ground shaking", () => {
  it("is heard wherever pebbles hop with the picture's jolt", () => {
    const shaking = PANELS.filter(
      ({ panel }) => panel.shake && pebblesHop(panel),
    );
    expect(shaking.length).toBeGreaterThanOrEqual(4);
    for (const { name, panel } of shaking)
      expect(quakeOf(panel), name).toBeDefined();
  });

  it("is the big one where the mountain shakes", () => {
    const { panel } = PANELS.find(
      ({ name }) => name === "ch1.oneNight/slipped",
    )!;
    expect(quakeOf(panel)?.cue).toBe("quakeBig");
  });

  it("is at full strength by the picture's jolt, or starts with it", () => {
    for (const { name, panel } of PANELS) {
      const quake = quakeOf(panel);
      if (!quake) continue;
      const jolt = panel.shake?.at;
      expect(jolt, name).toBeDefined();
      expect(
        [quake.at, quake.at + QUAKE_JOLT_MS[quake.cue as Quake]],
        name,
      ).toContain(jolt);
    }
  });
});
