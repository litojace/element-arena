import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GUIDE_NEW_LEVEL,
  GUIDE_STEPS,
  guideCard,
  guideMarkup,
  guideView,
  loadGuide,
  saveGuide,
  settleGuide,
  type GuideFacts,
  type GuideSave,
} from "../../apps/client/src/getting-started";
import { esc } from "../../apps/client/src/ui/components";
import { setStoryOpen } from "../../apps/client/src/story/story-flag";

// Getting started: a new player's first steps on the Lobby.
const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};
afterEach(() => {
  store.clear();
  setStoryOpen(false);
  vi.unstubAllEnvs();
});

const facts = (extra: Partial<GuideFacts> = {}): GuideFacts => ({
  level: 1,
  storyBegun: false,
  cragmuffBeaten: false,
  wearing: false,
  ...extra,
});

describe("Getting started", () => {
  it("starts on its own for a new account, at the first step", () => {
    const v = guideView(settleGuide({ done: {} }, facts()));
    expect(v.active).toBe(true);
    expect(v.next).toBe("bot");
    expect(v.count).toBe(0);
    expect(GUIDE_STEPS.map((s) => s.id)).toEqual([
      "bot",
      "story",
      "raid",
      "wear",
    ]);
  });
  it("leaves an older account alone, and waits for the account to load", () => {
    expect(
      guideView(
        settleGuide({ done: {} }, facts({ level: GUIDE_NEW_LEVEL + 1 })),
      ).active,
    ).toBe(false);
    expect(
      guideView(settleGuide({ done: {} }, facts({ level: undefined }))).active,
    ).toBe(false);
  });
  it("keeps going once shown, even past the new-player level", () => {
    const shown = settleGuide({ done: {} }, facts());
    const later = settleGuide(shown, facts({ level: 12 }));
    expect(guideView(later).active).toBe(true);
  });
  it("takes a story stage, a Cragmuff clear and something worn from the account, for good", () => {
    let save = settleGuide(
      { done: { bot: true } },
      facts({ storyBegun: true, cragmuffBeaten: true, wearing: true }),
    );
    expect(guideView(save).next).toBeNull();
    // Taking the item off later doesn't undo the step.
    save = settleGuide(save, facts({ cragmuffBeaten: true, wearing: false }));
    expect(guideView(save).done.wear).toBe(true);
  });
  it("steps can be done in any order; the next is the first not done", () => {
    const v = guideView({ done: { wear: true, bot: true }, started: true });
    expect(v.next).toBe("story");
    expect(v.count).toBe(2);
  });
  it("hides when asked, and ends when everything is done", () => {
    const hidden = { done: {}, started: true, hidden: true };
    expect(guideView(settleGuide(hidden, facts())).active).toBe(false);
    const all = {
      done: Object.fromEntries(GUIDE_STEPS.map((s) => [s.id, true])),
      started: true,
    };
    const v = guideView(all);
    expect(v.active).toBe(false);
    expect(v.next).toBeNull();
    // A finished account never starts it again on its own.
    expect(settleGuide({ done: all.done }, facts()).started).toBe(false);
  });
  it("is saved per account and survives a broken save", () => {
    saveGuide("a", { done: { bot: true }, started: true });
    expect(loadGuide("a")).toEqual({
      done: { bot: true },
      started: true,
      hidden: false,
    });
    expect(loadGuide("b")).toEqual({ done: {} });
    expect(loadGuide(undefined)).toEqual({ done: {} });
    store.set("arena-guide:c", "{not json");
    expect(loadGuide("c")).toEqual({ done: {} });
    store.set(
      "arena-guide:d",
      // An unknown key, a step that is gone (the Farm) and a wrong value.
      JSON.stringify({
        done: { bot: true, hack: true, farm: true, raid: "yes" },
      }),
    );
    expect(loadGuide("d").done).toEqual({ bot: true });
  });
  it("leads from the first match to the story, and then to the boss", () => {
    const next = (done: object) => guideView({ done, started: true }).next;
    expect(next({ bot: true })).toBe("story");
    expect(next({ bot: true, story: true })).toBe("raid");
  });
  it("has no story step where the server hasn't opened the story", () => {
    vi.stubEnv("DEV", false);
    const v = guideView({ done: { bot: true }, started: true });
    expect(v).toMatchObject({ next: "raid", count: 1, total: 3 });
    expect(guideMarkup(v)).not.toContain('data-guide-go="story"');
    setStoryOpen(true);
    expect(guideView({ done: { bot: true }, started: true })).toMatchObject({
      next: "story",
      total: 4,
    });
  });
  it("doesn't send back who had finished it before the story was a step", () => {
    const done = { bot: true, raid: true, wear: true };
    store.set("arena-guide:old", JSON.stringify({ done, started: true }));
    expect(guideView(loadGuide("old")).active).toBe(false);
    // One kept since: the story is still to come.
    saveGuide("new", { done, started: true } as GuideSave);
    expect(guideView(loadGuide("new"))).toMatchObject({
      active: true,
      next: "story",
    });
    // And one who was on the way then meets it.
    store.set(
      "arena-guide:half",
      JSON.stringify({ done: { bot: true }, started: true }),
    );
    expect(guideView(loadGuide("half")).next).toBe("story");
  });
  it("shows the next step on the card, and every step in the sheet", () => {
    const v = guideView({ done: { bot: true, story: true }, started: true });
    const card = guideCard(v);
    expect(card).toContain("Getting started · 2 of 4");
    expect(card).toContain("Defeat Cragmuff");
    const sheet = guideMarkup(v);
    for (const s of GUIDE_STEPS) expect(sheet).toContain(esc(s.title));
    expect(sheet.match(/data-guide-go="/g)).toHaveLength(2);
    expect(sheet).toContain('data-guide-go="raid"');
    expect(sheet).not.toContain('data-guide-go="bot"');
    expect(sheet).toContain("data-guide-hide");
    // Hidden: the sheet offers to put it back.
    const back = guideMarkup(
      guideView({ done: {}, started: true, hidden: true }),
    );
    expect(back).toContain("data-guide-show");
  });
});
