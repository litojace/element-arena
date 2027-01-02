// The story opens to an account only on the server's yes
// (app/story-finished-wiring.ts, story/server-word.ts). Who the server says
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
import {
  refreshFinishedChapters,
  STORY_RETRY_MS,
} from "../../apps/client/src/app/story-finished-wiring";
import { featureLocked } from "../../apps/client/src/feature-unlocks";
import { myStory, onMyStory } from "../../apps/client/src/story/my-story";
import { storyScreensAllowed } from "../../apps/client/src/story/story-flag";

const STATE: StoryState = {
  content: 1,
  chapters: [],
  needsUpdate: [],
  upcoming: [],
};
const { api } = app.accountsUI;
const no = () =>
  Promise.reject(Object.assign(new Error("no"), { status: 404 }));
const offline = () => Promise.reject(new TypeError("Failed to fetch"));
/** Signs in and lets the server's first answer arrive. */
const signIn = async (id: string | null, isAdmin = false) => {
  app.accountsUI.account = id ? { id, isAdmin } : null;
  void refreshFinishedChapters();
  await vi.advanceTimersByTimeAsync(0);
};

beforeEach(async () => {
  vi.useFakeTimers();
  vi.stubEnv("DEV", false);
  vi.stubEnv("MODE", "production");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  api.mockReset().mockResolvedValue(STATE);
  await signIn(null);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("a player's story", () => {
  it("opens on the server's yes, on the website and in both apps", async () => {
    for (const mode of ["production", "ios", "android"]) {
      vi.stubEnv("MODE", mode);
      let answer!: (state: StoryState) => void;
      api.mockReturnValueOnce(new Promise((r) => (answer = r)));
      await signIn(`ana-${mode}`);
      expect(storyScreensAllowed(), mode).toBe(false);
      answer(STATE);
      await vi.advanceTimersByTimeAsync(0);
      expect(storyScreensAllowed(), mode).toBe(true);
    }
  });

  it("is told to the Lobby once its screens may open, and goes with them", async () => {
    const told: boolean[] = [];
    onMyStory(() => told.push(storyScreensAllowed()));
    await signIn("ana");
    expect(myStory()).toMatchObject(STATE);
    await signIn(null);
    expect(myStory()).toBeUndefined();
    expect(told).toEqual([true, false]);
  });

  it("stays closed on a no, and isn't asked about again", async () => {
    api.mockImplementation(no);
    await signIn("ana");
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(api).toHaveBeenCalledTimes(1);
    expect(storyScreensAllowed()).toBe(false);
    expect(myStory()).toBeUndefined();
  });

  it("stays closed without an answer, then opens when one comes", async () => {
    api
      .mockImplementationOnce(offline)
      .mockResolvedValueOnce({ chapters: "all" })
      .mockRejectedValueOnce(Object.assign(new Error("down"), { status: 503 }));
    await signIn("ana");
    for (const wait of STORY_RETRY_MS.slice(0, 3)) {
      await vi.advanceTimersByTimeAsync(wait - 1);
      expect(storyScreensAllowed()).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
    }
    expect(storyScreensAllowed()).toBe(true);
    expect(api).toHaveBeenCalledTimes(4);
  });

  it("is the one account's: a late answer or try of another's opens nothing", async () => {
    let answer!: (state: StoryState) => void;
    api.mockReturnValueOnce(new Promise((r) => (answer = r)));
    await signIn("ana");
    api.mockImplementation(no);
    await signIn("ben");
    answer(STATE);
    await vi.advanceTimersByTimeAsync(0);
    expect(storyScreensAllowed()).toBe(false);
    // And ana's tries end when she signs out.
    api.mockReset().mockImplementation(offline);
    await signIn("ana");
    await signIn(null);
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(api).toHaveBeenCalledTimes(1);
  });

  it("opens what waits for a level where the server says so, for that account only", async () => {
    api.mockResolvedValueOnce({ ...STATE, anyLevel: true });
    await signIn("reviewer");
    for (const feature of ["story", "shop"] as const)
      expect(featureLocked(feature, 1), feature).toBe(false);
    await signIn("ana");
    for (const feature of ["story", "shop"] as const)
      expect(featureLocked(feature, 1), feature).toBe(true);
  });
});
