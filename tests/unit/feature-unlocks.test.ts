import { afterEach, describe, expect, it } from "vitest";
import {
  FEATURE_UNLOCKS,
  featureLocked,
  loadSeenLevel,
  lockBadge,
  lockedFeatures,
  lockedLabel,
  lockedMessage,
  saveSeenLevel,
  unlockDialog,
  unlocksBetween,
  unlocksDue,
} from "../../apps/client/src/feature-unlocks";
import { confirmModal } from "../../apps/client/src/ui/components";
import { guideMarkup, guideView } from "../../apps/client/src/getting-started";
import { sceneSwitchMarkup } from "../../apps/client/src/hub-scene";
import {
  ACTION_FEATURE,
  RAIL,
  LOBBY_MODES,
  modeHint,
} from "../../apps/client/src/lobby-screen";
import { levelThreshold } from "../../packages/shared/src/journey";

// Features that open by level (feature-unlocks.ts): the rules, the padlock
// and the "Unlocked" dialog. The Lobby with them: tests/visual/feature-unlocks.spec.ts.
const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};
afterEach(() => store.clear());

describe("what opens when", () => {
  it("opens the side systems from level 3 to 6, in order", () => {
    expect(FEATURE_UNLOCKS.map((u) => [u.id, u.level])).toEqual([
      ["missions", 3],
      ["spire", 3],
      ["plaza", 4],
      ["shop", 5],
      ["ranks", 6],
    ]);
  });
  it("keeps the last unlock within a first week of play", () => {
    // Level 6 is 750 XP: a few raids and a dozen matches.
    expect(
      levelThreshold(Math.max(...FEATURE_UNLOCKS.map((u) => u.level))),
    ).toBeLessThanOrEqual(1000);
  });
  it("locks by level, and nothing while the account loads", () => {
    expect(featureLocked("spire", 2)).toBe(true);
    expect(featureLocked("spire", 3)).toBe(false);
    expect(featureLocked("ranks", 5)).toBe(true);
    expect(featureLocked("ranks", 6)).toBe(false);
    for (const u of FEATURE_UNLOCKS)
      expect(featureLocked(u.id, undefined)).toBe(false);
    expect(lockedFeatures(1)).toHaveLength(FEATURE_UNLOCKS.length);
    expect(lockedFeatures(3)).toEqual(["plaza", "shop", "ranks"]);
    expect(lockedFeatures(40)).toEqual([]);
    expect(lockedFeatures(undefined)).toEqual([]);
  });
  // The Wardrobe has its own rail button under the Shop (owner, 16 Dec),
  // open from the start: a new player who earns a look can put it on.
  it("puts the Wardrobe under the Shop on the rail, never locked", () => {
    expect(RAIL.map(([action]) => action)).toEqual([
      "fighters",
      "shop",
      "wardrobe",
      "missions",
      "ranks",
      "friends",
    ]);
    expect(ACTION_FEATURE.wardrobe).toBeUndefined();
  });
  it("never locks playing, fighters, friends or the party", () => {
    expect(Object.keys(ACTION_FEATURE).sort()).toEqual([
      "missions",
      "ranks",
      "shop",
      "spire",
    ]);
  });
  it("says when a locked feature opens, in one short line", () => {
    expect(lockedMessage("spire")).toBe("The Spire opens at Lv 3");
    expect(lockedMessage("plaza")).toBe("The Plaza opens at Lv 4");
    expect(lockedMessage("shop")).toBe("The Shop opens at Lv 5");
    for (const u of FEATURE_UNLOCKS)
      expect(lockedMessage(u.id).length).toBeLessThanOrEqual(30);
  });
});

describe("the padlock", () => {
  it("shows the level, and names it for a screen reader", () => {
    expect(lockBadge("missions")).toContain("<b>Lv 3</b>");
    expect(lockBadge("missions")).toContain('aria-hidden="true"');
    expect(lockedLabel("Missions", "missions")).toBe(
      "Missions: opens at level 3",
    );
  });
  it("marks the Plaza's tab until level 4", () => {
    const locked = sceneSwitchMarkup(3);
    expect(locked).toContain('class="is-locked"');
    expect(locked).toContain("Plaza: opens at level 4");
    expect(locked).toContain("Lv 4");
    for (const level of [4, 20, undefined]) {
      expect(sceneSwitchMarkup(level)).not.toContain("is-locked");
      expect(sceneSwitchMarkup(level)).not.toContain("feature-lock");
    }
  });
  it("Getting started's boss step shows it in Go's place", () => {
    const v = guideView({ done: {}, started: true });
    const locked = guideMarkup(v, { raid: 6 });
    expect(locked).not.toContain('data-guide-go="raid"');
    expect(locked).toContain("Opens at level 6");
    expect(locked).toContain('data-guide-go="bot"');
    expect(locked).toContain('data-guide-go="wear"');
    expect(guideMarkup(v)).toContain('data-guide-go="raid"');
  });
});

describe("the Unlocked dialog", () => {
  it("is due only for levels gained since this browser last looked", () => {
    // Never seen: remember the level, show nothing (an older account, or a
    // new device).
    expect(unlocksDue(null, 1)).toEqual({ show: [], seen: 1 });
    expect(unlocksDue(null, 30)).toEqual({ show: [], seen: 30 });
    const first = unlocksDue(3, 4);
    expect(first.seen).toBe(4);
    expect(first.show.map((u) => u.id)).toEqual(["plaza"]);
    // Several levels at once: all of them, in order.
    expect(unlocksDue(1, 4).show.map((u) => u.id)).toEqual([
      "missions",
      "spire",
      "plaza",
    ]);
    // Nothing new: the same level, a level that opens nothing, or a lower
    // one (never goes back).
    expect(unlocksDue(2, 2).show).toEqual([]);
    expect(unlocksDue(6, 9)).toEqual({ show: [], seen: 9 });
    expect(unlocksDue(5, 3)).toEqual({ show: [], seen: 5 });
    expect(unlocksBetween(0, 100)).toHaveLength(FEATURE_UNLOCKS.length);
  });
  it("remembers the level per account", () => {
    expect(loadSeenLevel("a")).toBeNull();
    saveSeenLevel("a", 3);
    expect(loadSeenLevel("a")).toBe(3);
    expect(loadSeenLevel("b")).toBeNull();
    store.set("arena-unlocks:c", "junk");
    expect(loadSeenLevel("c")).toBeNull();
  });
  it("names the level, the feature and what comes next", () => {
    const one = unlockDialog(4, unlocksBetween(3, 4));
    expect(one).toMatchObject({
      kicker: "Level 4",
      title: "Unlocked: The Plaza",
      cancel: "Later",
      confirm: "Open",
    });
    const html = confirmModal(one);
    expect(html).toContain("The Shop · Lv 5");
    const three = unlockDialog(4, unlocksBetween(1, 4));
    expect(three.title).toBe("Unlocked");
    expect(three.confirm).toBe("Open Daily Missions");
    expect(three.lines.map(([name]) => name)).toEqual([
      "Daily Missions",
      "The Spire",
      "The Plaza",
    ]);
    expect(confirmModal(three)).toContain("The Shop · Lv 5");
    // The last one: nothing left to open.
    expect(confirmModal(unlockDialog(6, unlocksBetween(5, 6)))).toContain(
      "All unlocked!",
    );
  });
  it("tells of a raid boss that opened, alone or beside a level's", () => {
    const boss = unlockDialog(4, [], ["tidewyrm"]);
    expect(boss).toMatchObject({
      kicker: "Boss raid",
      title: "Unlocked: Crabalot",
      confirm: "Open",
      // What a later level brings belongs to a level's sheet.
      lines: [],
    });
    expect(confirmModal(boss)).not.toContain("Lv 5");
    const both = unlockDialog(6, unlocksBetween(5, 6), ["grumblecrag"]);
    expect(both.kicker).toBe("Level 6");
    expect(both.lines.map(([name]) => name)).toEqual(["Ranks", "Cragmuff"]);
  });
});

describe("a new player's short first matches on the Lobby", () => {
  const bot = LOBBY_MODES.find((m) => m.id === "bot-easy")!,
    duel = LOBBY_MODES.find((m) => m.id === "duel")!;
  it("a bot mode's hint says one round, then best of 3, then the usual", () => {
    expect(modeHint(bot, 1)).toBe("Learning · one round");
    expect(modeHint(bot, 2)).toBe("Learning · best of 3");
    expect(modeHint(bot)).toBe("Learning · best of five");
  });
  it("a room between players keeps its hint", () => {
    expect(modeHint(duel, 1)).toBe(duel.hint);
  });
});
