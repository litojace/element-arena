// The story is closed again while a player has its card (docs/story-opening.md,
// C8): the map they open says so, closes, and the card goes with it
// (story/world/story-entry.ts, story/server-word.ts).
import { afterEach, expect, it, vi } from "vitest";

const said = vi.hoisted(() => ({ toast: vi.fn(), openWorldMap: vi.fn() }));
vi.mock("../../apps/client/src/app/toast", () => ({ toast: said.toast }));
vi.mock("../../apps/client/src/story/story-start", () => ({
  askStoryStage: vi.fn(),
}));
vi.mock("../../apps/client/src/story/load-screens", () => ({
  storyScreensHere: () => true,
  loadStoryScreens: async () => ({ openWorldMap: said.openWorldMap }),
}));
import { myStory } from "../../apps/client/src/story/my-story";
import {
  storyClosed,
  storyOpened,
} from "../../apps/client/src/story/server-word";
import {
  openStoryMap,
  storyShown,
} from "../../apps/client/src/story/world/story-entry";

const STATE = { content: 1, chapters: [], needsUpdate: [], upcoming: [] };
afterEach(() => {
  vi.unstubAllEnvs();
  storyClosed();
});

it("closes the map with a word, and takes the card along", async () => {
  vi.stubEnv("DEV", false);
  storyOpened({ ...STATE, stages: [] } as never);
  await openStoryMap({ api: vi.fn(), leave: "lobby" });
  const [hooks] = said.openWorldMap.mock.calls[0];
  expect(said.toast).not.toHaveBeenCalled();
  expect(hooks.closed()).toBe(true);
  expect(said.toast).toHaveBeenCalledWith(
    "Story Mode is taking a nap. Your stars are safe.",
    "warn",
  );
  expect(storyShown()).toBe(false);
  expect(myStory()).toBeUndefined();
});
