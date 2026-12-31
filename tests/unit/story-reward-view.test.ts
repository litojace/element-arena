// What a story reward pays, shown before the player plays for it
// (story/world/reward-view.ts, chest-bar.ts, chest-reveal.ts;
// docs/story-rewards.md): the amounts and each prize on a card, where a
// prize is won, the chest bar's chests and the chest card, and when the
// result screen's chest moment starts.
import { beforeEach, describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import type { StoryChapter } from "../../packages/shared/src/story/types";
import { setLocale, t } from "../../apps/client/src/i18n";
import { itemFacts } from "../../apps/client/src/item-preview";
import { esc } from "../../apps/client/src/ui/components";
import {
  prizeSource,
  rewardBits,
} from "../../apps/client/src/story/world/reward-view";
import {
  chestBarMarkup,
  chestCard,
  chestPick,
  pickedChest,
} from "../../apps/client/src/story/world/chest-bar";
import {
  CHEST_REVEAL,
  chestRevealStart,
} from "../../apps/client/src/story/chest/chest-reveal";
import { starRevealPlan } from "../../apps/client/src/story/star-reveal";

beforeEach(async () => {
  await setLocale("en");
});

const C1 = STORY_CHAPTERS[0]!;
/** Chapter 1 with a title on its Keeper and an item in its 12-star chest. */
const WITH_PRIZES: StoryChapter = {
  ...C1,
  stages: C1.stages.map((s) =>
    s.id === "c1-t8"
      ? {
          ...s,
          firstClear: {
            ...s.firstClear,
            titles: [{ id: "Rising Spark", since: 1 }],
          },
        }
      : s,
  ),
  chests: C1.chests.map((c) =>
    c.stars === 12
      ? {
          ...c,
          reward: { ...c.reward, items: [{ id: "prism-frame", since: 1 }] },
        }
      : c,
  ),
};

const stateWith = (stars: Record<string, number>, claims: string[]) =>
  buildStoryState(
    {
      stages: Object.entries(stars).map(([id, bits]) => ({
        id,
        stars: bits,
        bestSeconds: 60,
        clears: 1,
        encore: false,
      })),
      claims,
    },
    [{ chapter: "c1", released: true }],
    STORY_CONTENT,
    STORY_CHAPTERS,
  ).chapters[0]!;

describe("a reward on a card", () => {
  it("shows coins, shards and XP, and each prize as a button", () => {
    const keeper = WITH_PRIZES.stages.find((s) => s.id === "c1-t8")!;
    const html = rewardBits(keeper.firstClear);
    expect(html).toContain("ui-price");
    expect(html).toContain("is-shards");
    expect(html).toContain(t("story.result.xp", { n: 200 }));
    expect(html).toContain('data-wm-title="Rising Spark"');
    const chest = WITH_PRIZES.chests.find((c) => c.stars === 12)!;
    expect(rewardBits(chest.reward)).toContain('data-wm-item="prism-frame"');
  });

  it("shows a pet skin as its pet, with its own name, kind and rarity", () => {
    const html = rewardBits({
      coins: 5,
      items: [{ id: "pet-sproutling-first-note", since: 1 }],
    });
    expect(html).toContain('data-wm-item="pet-sproutling-first-note"');
    expect(html).toContain('data-pet-skin="pet-sproutling-first-note"');
    expect(itemFacts("pet-sproutling-first-note")).toMatchObject({
      name: "First Note",
      kind: t("shop.petBadge.pet"),
      rarity: "epic",
    });
  });

  it("ends a prize row with the note, or the coins' row where prizes fill theirs", () => {
    const NOTE = '<i class="note"></i>';
    const items = [
      "prism-frame",
      "stonewool-frame",
      "pet-sproutling-first-note",
    ].map((id) => ({ id, since: 1 }));
    const titles = [{ id: "Rising Spark", since: 1 }];
    const beside = (html: string) =>
      /<\/button><\/span><i class="note">/.test(html) ? "prizes" : "coins";
    expect(beside(rewardBits({ coins: 5, titles }, NOTE))).toBe("prizes");
    const full = rewardBits({ coins: 5, titles, items }, NOTE);
    expect(full.match(/class="wm-prize /g)).toHaveLength(4);
    expect(beside(full)).toBe("coins");
    expect(full.match(/class="note"/g)).toHaveLength(1);
    expect(full.indexOf(NOTE)).toBeLessThan(full.indexOf("wm-prizes"));
  });

  it("leaves out an item this build can't picture", () => {
    expect(
      rewardBits({ coins: 5, items: [{ id: "no-such-item", since: 1 }] }),
    ).not.toContain("data-wm-item");
  });

  it("finds where a prize is won, and whether it is yours", () => {
    const none = { stages: new Set<string>(), chests: new Set<number>() };
    expect(prizeSource(WITH_PRIZES, "Rising Spark", none)).toEqual({
      kind: "stage",
      stageId: "c1-t8",
      claimed: false,
    });
    expect(
      prizeSource(WITH_PRIZES, "prism-frame", {
        ...none,
        chests: new Set([6, 12]),
      }),
    ).toEqual({ kind: "chest", stars: 12, claimed: true });
    expect(prizeSource(WITH_PRIZES, "nowhere", none)).toBeNull();
  });
});

describe("the chest bar", () => {
  it("names a picked chest apart from a stop", () => {
    expect(pickedChest(chestPick(18))).toBe(18);
    expect(pickedChest("c1-t3")).toBeNull();
    expect(pickedChest(null)).toBeNull();
  });

  it("has a chest at each of the chapter's steps, in its state", () => {
    const state = stateWith({ "c1-t1": 7, "c1-t2": 7 }, ["chest:c1:6"]);
    const html = chestBarMarkup(C1, state, chestPick(12));
    for (const c of C1.chests)
      expect(html).toContain(`data-wm-chest="${c.stars}"`);
    expect(html.match(/class="chest-art is-open"/g)).toHaveLength(1);
    expect(html.match(/class="chest-art is-closed"/g)).toHaveLength(3);
    expect(html).not.toContain("is-ready");
    expect(html).toContain('class="wt-chest is-picked"');
    expect(html).toContain(t("storymap.chest.count", { n: 6, of: 24 }));
    expect(html).toContain("--fill:0.25");
  });

  // The database pays a chest at the chapter's next win that isn't an
  // Encore (20261218120000_story_progress.sql), so stars that were in
  // before a chest was added leave it earned and not paid.
  it("shows a chest earned but not paid as ready, and says what opens it", () => {
    const state = stateWith({ "c1-t1": 7, "c1-t2": 7, "c1-t3": 7 }, [
      "chest:c1:12",
    ]);
    const html = chestBarMarkup(C1, state, null);
    expect(html.match(/class="chest-art is-ready"/g)).toHaveLength(1);
    expect(html).toContain(esc(t("storymap.chest.ready", { n: 6 })));
    const card = chestCard(C1.chests[0]!, state, "", "");
    expect(card).toContain(esc(t("storymap.chest.next")));
    expect(card).not.toContain(t("storymap.chest.toGo", { n: 0 }));
  });

  it("says how many stars a chest is off, then that it is yours", () => {
    const chest = C1.chests.find((c) => c.stars === 12)!;
    const short = chestCard(chest, stateWith({ "c1-t1": 7 }, []), "", "");
    expect(short).toContain(t("storymap.chest.toGo", { n: 9 }));
    const got = chestCard(
      chest,
      stateWith({ "c1-t1": 7, "c1-t2": 7, "c1-t3": 7, "c1-t4": 7 }, [
        "chest:c1:6",
        "chest:c1:12",
      ]),
      "",
      "",
    );
    expect(got).toContain(esc(t("storymap.chest.got")));
  });
});

describe("the result screen's chest moment", () => {
  it("starts after the last star, or after all three's glow", () => {
    const two = starRevealPlan(0b011, false);
    expect(chestRevealStart(two)).toBe(two.beats[1]!.at + CHEST_REVEAL.after);
    const three = starRevealPlan(0b111, false);
    expect(chestRevealStart(three)).toBe(three.allAt! + CHEST_REVEAL.after);
  });
});
