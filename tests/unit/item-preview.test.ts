import { describe, expect, it } from "vitest";
import {
  itemFacts,
  itemPreviewMarkup,
} from "../../apps/client/src/item-preview";
import {
  journeyItemPreview,
  journeyTitlePreview,
  journeyMarkup,
  journeyView,
} from "../../apps/client/src/screens/journey-view";
import {
  raidMarkup,
  raidRewardPreview,
  raidView,
  type RaidData,
} from "../../apps/client/src/screens/raid-hall-view";
import {
  spireFloorPreview,
  spireMarkup,
} from "../../apps/client/src/screens/spire-view";
import {
  LEVEL_MILESTONES,
  levelThreshold,
} from "../../packages/shared/src/journey";
import {
  RAID_REWARDS,
  type RaidProgress,
} from "../../packages/shared/src/raid";

// The large preview a tapped reward opens (item-preview.ts; owner, 2 Dec
// 2026): one window, fed by each screen's data.
const progress = (clears: number, earned: string[] = []): RaidProgress => ({
  clears,
  highestPeril: 3,
  bestSeconds: 200,
  titles: [],
  cosmetics: [],
  earned,
  bosses: clears
    ? {
        grumblecrag: {
          clears,
          highestPeril: 3,
          bestSeconds: 200,
          runs: clears,
        },
      }
    : {},
});
const raid = (p: RaidProgress | null): RaidData => ({
  progress: p,
  spire: {
    season: 0,
    highestFloor: 4,
    checkpoint: 1,
    attempts: 3,
    claimed: [1, 2, 3, 4],
  },
  loading: false,
  problem: "",
  me: { name: "tester", character: "voltkit" },
  party: [],
  leader: true,
  friends: [],
  inRoom: false,
});
const econ = (xp: number, owned: string[] = []) =>
  ({
    balance: 0,
    owned,
    journey: {
      xp,
      recent: [],
      unlocked: [],
      season: {
        id: "2026-11",
        xp: 0,
        week: "2026-11-02",
        goals: {},
        completed: [],
        tiers: 30,
        tierXp: 1200,
        itemTiers: [5, 12, 20, 30],
      },
    },
  }) as any;

describe("the preview window's markup", () => {
  it("is a modal dialog with the item's words, state and a 44 px close", () => {
    const html = itemPreviewMarkup({
      art: { cosmetic: "solar-aura", champion: "voltkit" },
      kicker: "Level reward · Level 80",
      name: "Solar <aura>",
      kind: "Aura",
      rarity: "mythic",
      facts: [
        { label: "What it is", text: "A ring" },
        { label: "Empty", text: "" },
      ],
      progress: { value: 12, max: 80, label: "Your level" },
      state: { key: "locked", text: "Locked" },
    });
    expect(html).toContain('role="dialog" aria-modal="true"');
    expect(html).toContain("data-ui-confirm");
    expect(html).toContain("Solar &lt;aura&gt;");
    expect(html).toContain('data-cosmetic="solar-aura"');
    expect(html).toContain('class="ip-state is-locked"');
    expect(html).toContain("12 / 80");
    expect(html).toContain("data-ip-close");
    // Empty facts are left out; no action without one.
    expect(html).not.toContain("Empty");
    expect(html).not.toContain("data-ip-action");
  });
  it("names any item from the shared data", () => {
    expect(itemFacts("solar-aura")).toMatchObject({
      name: "Solar aura",
      kind: "Aura",
    });
    expect(itemFacts("mountain-aura").kind).toBe("Aura");
    expect(itemFacts("cragbound").kind).toBe("Colors");
  });
});

describe("Raid Hall rewards", () => {
  it("open the preview instead of growing in place", () => {
    const html = raidMarkup(
      raidView("grumblecrag", { mode: "boss", tab: "rewards" }),
      raid(progress(2)),
    );
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).not.toContain("aria-expanded");
    expect(html).not.toContain("rh-reward-more");
  });
  it("show the whole rule, progress and whether it's yours", () => {
    const aura = RAID_REWARDS.find((r) => r.id === "mountain-aura")!;
    const locked = raidRewardPreview(
      "grumblecrag",
      aura.id,
      raid(progress(2)),
    )!;
    expect(locked.kicker).toBe("Raid reward · Cragmuff");
    expect(locked.facts).toContainEqual({
      label: "How to earn",
      text: aura.goal,
    });
    expect(locked.state?.key).toBe("locked");
    expect(locked.art).toMatchObject({ cosmetic: "mountain-aura" });
    const title = raidRewardPreview(
      "grumblecrag",
      "cragbreaker",
      raid(progress(2, ["cragbreaker"])),
    )!;
    expect(title.art).toEqual({
      title: "Cragbreaker",
      champion: "voltkit",
      name: "tester",
    });
    expect(title.state?.key).toBe("owned");
    expect(raidRewardPreview("grumblecrag", "nope", raid(progress(2)))).toBe(
      null,
    );
    expect(raidRewardPreview("grumblecrag", aura.id, raid(null))).toBe(null);
  });
});

describe("Journey rewards", () => {
  const d = (xp: number, owned: string[] = [], look = {}) => ({
    economy: econ(xp, owned),
    look,
    champion: "voltkit" as const,
  });
  it("say where they're earned and how far you are", () => {
    const p = journeyItemPreview("solar-aura", d(levelThreshold(12)));
    expect(p.kicker).toBe("Level reward · Level 80");
    expect(p.progress).toEqual({ value: 12, max: 80, label: "Your level" });
    expect(p.state).toEqual({ key: "locked", text: "Locked" });
    // Reached but not saved yet: on its way.
    expect(
      journeyItemPreview("solar-aura", d(levelThreshold(80))).state?.key,
    ).toBe("claimable");
    expect(
      journeyItemPreview("solar-aura", d(levelThreshold(80), ["solar-aura"]))
        .state?.key,
    ).toBe("owned");
    expect(
      journeyItemPreview(
        "solar-aura",
        d(levelThreshold(80), ["solar-aura"], {
          aura: "solar-aura",
        }),
      ).state?.key,
    ).toBe("worn");
  });
  it("titles open a preview too", () => {
    const m = LEVEL_MILESTONES.find((x) => x.title)!;
    const html = journeyMarkup(
      { ...journeyView("levels"), selected: null },
      d(0),
    );
    expect(html).toContain(`data-journey-title="${m.level}"`);
    expect(
      journeyTitlePreview(m.level, d(levelThreshold(m.level))),
    ).toMatchObject({ name: m.title, state: { key: "owned" } });
    expect(journeyTitlePreview(m.level, d(0))?.state?.key).toBe("locked");
    expect(journeyTitlePreview(11, d(0))).toBe(null);
  });
});

describe("Spire floors", () => {
  it("open a preview with the floor's whole first-clear reward", () => {
    const view = { play: "solo" as const, status: "", spireFloor: 10 };
    expect(spireMarkup(view, raid(progress(1)))).toContain(
      'data-spire-preview="10" aria-pressed="true" aria-haspopup="dialog"',
    );
    const p = spireFloorPreview(view, raid(progress(1)));
    expect(p.name).toBe("Ascendant Cragmuff");
    expect(p.kicker).toBe("Floor 10 · Raid Coliseum");
    // The reward as you get it: the coins and the title as worn.
    const reward = p.facts.find((f) => f.label.startsWith("First-clear"))!;
    expect(reward.html).toContain('class="title-tag');
    expect(reward.html).toContain("Earthshaker of the Spire");
    expect(reward.html).toContain("ui-price");
    expect(p.state).toEqual({ key: "locked", text: "Clear floor 9 first" });
    const next = spireFloorPreview(
      { ...view, spireFloor: 5 },
      raid(progress(1)),
    );
    expect(next.state?.key).toBe("claimable");
  });
});
