import { existsSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import {
  GUIDES,
  GUIDE_FOLDER,
  guideHash,
  notedGuideHash,
} from "../../scripts/boss-redesign/guide-inputs";
import { DESIGNS } from "../../scripts/boss-redesign/page/designs";
import {
  bossRedesignOf,
  useBossRedesign,
  type BossDesigns,
} from "../../apps/client/src/boss-redesign/registry";
import { raidGuideSprite } from "../../apps/client/src/raid-guide-sprites";

const RUN = "npx tsx scripts/boss-redesign/guides.ts";
const LOOKS = [
  ["calm", false],
  ["exposed", true],
] as const;
/** The cast as the game starts with it, put back after each test. */
const cast = GUIDES.map(
  ({ boss }) => [boss, bossRedesignOf(boss) ?? null] as const,
);
const draw = (boss: keyof BossDesigns, design: object | null) =>
  useBossRedesign(boss, design as BossDesigns[typeof boss] | null);
/** The address of a diagram's picture, if its markup names one. */
const pictureIn = (markup: string) => /<image[^>]* href="([^"]*)"/.exec(markup);

describe("the redesigned bosses in the raid briefing", () => {
  afterEach(() => cast.forEach(([boss, design]) => draw(boss, design)));

  it.each(GUIDES)("$guide is of the drawing as it is now", (guide) => {
    expect(
      notedGuideHash(guide),
      `${guide.boss}'s drawing, pose or rig changed since its briefing pictures were drawn: run \`${RUN} ${guide.guide}\` and commit painted/guide/`,
    ).toBe(guideHash(guide));
    for (const [look] of LOOKS)
      expect(existsSync(`${GUIDE_FOLDER}${guide.guide}-${look}.webp`)).toBe(
        true,
      );
  });

  it.each(GUIDES)(
    "$guide is shown when the raid draws it, and only then",
    ({ guide, boss, design }) => {
      for (const [look, exposed] of LOOKS) {
        draw(boss, DESIGNS[design][boss]!);
        expect(pictureIn(raidGuideSprite(boss, exposed))?.[1]).toContain(
          `${guide}-${look}`,
        );
        draw(boss, null);
        expect(pictureIn(raidGuideSprite(boss, exposed))).toBeNull();
      }
    },
  );

  // In whatever cast the game is in: a design without pictures of its own
  // would show the classic boss here and the new one in the raid.
  it.each(GUIDES)("$boss is the same in the diagrams and the raid", (g) => {
    const design = bossRedesignOf(g.boss)?.name;
    for (const [look, exposed] of LOOKS) {
      const shown = pictureIn(raidGuideSprite(g.boss, exposed))?.[1];
      if (design) expect(shown).toContain(`${g.boss}-${design}-${look}`);
      else expect(shown).toBeUndefined();
    }
  });

  it("ring each weak point: one on a boss, one on each twin", () => {
    for (const { boss, design } of GUIDES) {
      draw(boss, DESIGNS[design][boss]!);
      const rings = raidGuideSprite(boss, true).match(/<circle /g) ?? [];
      expect(rings, boss).toHaveLength(boss === "storm-twins" ? 2 : 1);
      expect(raidGuideSprite(boss, false)).not.toContain("<circle ");
    }
  });
});
