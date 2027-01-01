// The story before it opens to players, in the game: only an admin account
// asks the server, and only the server's yes opens its screens
// (app/story-finished-wiring.ts, story/story-flag.ts). Who the server says
// yes to: tests/integration/story-early.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StoryState } from "../../packages/shared/src/story/progress";

const app = vi.hoisted(() => ({
  accountsUI: {
    account: null as { id: string; isAdmin: boolean } | null,
    api: vi.fn<(path: string) => Promise<unknown>>(),
  },
}));
vi.mock("../../apps/client/src/app/app-state", () => app);
const screens = vi.hoisted(() => ({ loadStoryScreens: vi.fn() }));
vi.mock("../../apps/client/src/story/load-screens", () => screens);
import { refreshFinishedChapters } from "../../apps/client/src/app/story-finished-wiring";
import { myStory, onMyStory } from "../../apps/client/src/story/my-story";
import { storyScreensAllowed } from "../../apps/client/src/story/story-flag";

const STATE: StoryState = {
  content: 1,
  chapters: [],
  needsUpdate: [],
  upcoming: [],
};
const signIn = async (id: string | null, isAdmin = false) => {
  app.accountsUI.account = id ? { id, isAdmin } : null;
  await refreshFinishedChapters();
};

beforeEach(async () => {
  vi.stubEnv("DEV", false);
  vi.stubEnv("MODE", "production");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  screens.loadStoryScreens.mockReset().mockResolvedValue({});
  app.accountsUI.api.mockReset().mockResolvedValue(STATE);
  await signIn(null);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("a player", () => {
  it("asks nothing, loads nothing and sees nothing", async () => {
    await signIn("ana");
    expect(app.accountsUI.api).not.toHaveBeenCalled();
    expect(screens.loadStoryScreens).not.toHaveBeenCalled();
    expect(storyScreensAllowed()).toBe(false);
  });
});

describe("an admin account", () => {
  it("gets the story once the server says yes, its screens ahead", async () => {
    const asked = signIn("boss", true);
    expect(storyScreensAllowed()).toBe(false);
    await asked;
    expect(storyScreensAllowed()).toBe(true);
    expect(screens.loadStoryScreens).toHaveBeenCalledTimes(1);
  });

  it("has it on the Lobby's card too, told once its screens may open", async () => {
    const told: boolean[] = [];
    onMyStory(() => told.push(storyScreensAllowed()));
    await signIn("boss", true);
    expect(myStory()).toMatchObject(STATE);
    await signIn(null);
    expect(myStory()).toBeUndefined();
    expect(told).toEqual([true, false]);
  });

  it("gets nothing on a no, a broken answer or no answer", async () => {
    const answers = [
      Promise.reject(Object.assign(new Error("no"), { status: 404 })),
      Promise.reject(new TypeError("Failed to fetch")),
      Promise.resolve({ chapters: "all" }),
    ];
    for (const [i, answer] of answers.entries()) {
      app.accountsUI.api.mockReturnValueOnce(answer);
      await signIn(`boss-${i}`, true);
      expect(storyScreensAllowed()).toBe(false);
    }
    expect(screens.loadStoryScreens).not.toHaveBeenCalled();
  });

  it("takes the story along when it signs out", async () => {
    await signIn("boss", true);
    await signIn("ana");
    expect(storyScreensAllowed()).toBe(false);
  });

  it("leaves it closed for whoever signed in while it asked", async () => {
    let answer!: (state: StoryState) => void;
    app.accountsUI.api.mockReturnValueOnce(new Promise((r) => (answer = r)));
    const boss = signIn("boss", true);
    await signIn("ana");
    answer(STATE);
    await boss;
    expect(storyScreensAllowed()).toBe(false);
  });

  it("is told nothing in the phone apps, which don't carry the story", async () => {
    for (const mode of ["ios", "android"]) {
      vi.stubEnv("MODE", mode);
      await signIn(`boss-${mode}`, true);
      expect(app.accountsUI.api).not.toHaveBeenCalled();
      expect(storyScreensAllowed()).toBe(false);
    }
  });
});
