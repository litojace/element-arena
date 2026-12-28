import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  askFriendsAgain,
  friendLevel,
  friendLevels,
  loadFriendsMet,
} from "../../apps/client/src/story/friends-met";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  buildStoryState,
  NO_STORY_PROGRESS,
  progressWith,
} from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";

/** The server's answer for an account that has won these stages. */
const answer = (...won: string[]) =>
  buildStoryState(
    won.reduce(
      (progress, stageId) =>
        progressWith(progress, { stageId, stars: 1, champion: "voltkit" }),
      NO_STORY_PROGRESS,
    ),
    STORY_CHAPTERS.map((c) => ({
      chapter: c.id,
      released: true,
    })),
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
const wombolderFirst = STORY_CHAPTERS[0].friends.find(
  (f) => f.champion === "wombolder",
)!.stage;

describe("Friends met in the story, for the Lobby", () => {
  beforeEach(() => {
    askFriendsAgain();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("knows a friend once the server says so, for that account only", async () => {
    expect(friendLevel("a", "wombolder")).toBe(0);
    await loadFriendsMet("a", async () => answer(wombolderFirst));
    expect(friendLevel("a", "wombolder")).toBe(1);
    // (Met in another stage, so not yet. Not who won: a Keeper's stage gives
    // that one a heart, once a chapter has it for a friend.)
    expect(friendLevel("a", "pangrove")).toBe(0);
    expect(friendLevel("b", "wombolder")).toBe(0);
    expect(friendLevel(undefined, "wombolder")).toBe(0);
  });

  it("gives the player card every friend at once, once every asker has the answer", async () => {
    expect(friendLevels("c")).toBeUndefined();
    let reply = (_: unknown) => {};
    const api = vi.fn(() => new Promise((done) => (reply = done)));
    const lobby = loadFriendsMet("c", api);
    // The card opens while the Lobby's question is still out.
    let known: unknown;
    const card = loadFriendsMet("c", api).then(
      () => (known = friendLevels("c")?.get("wombolder")),
    );
    reply(answer(wombolderFirst));
    await Promise.all([lobby, card]);
    expect(api).toHaveBeenCalledTimes(1);
    expect(known).toBe(1);
    expect(friendLevels("d")).toBeUndefined();
  });

  it("asks once a Lobby visit, and keeps what it knew when an answer fails", async () => {
    const api = vi.fn(async () => answer(wombolderFirst) as unknown);
    await loadFriendsMet("a", api);
    await loadFriendsMet("a", api);
    expect(api).toHaveBeenCalledTimes(1);
    askFriendsAgain();
    api.mockRejectedValueOnce(new Error("offline"));
    await loadFriendsMet("a", api);
    expect(api).toHaveBeenCalledTimes(2);
    expect(friendLevel("a", "wombolder")).toBe(1);
  });
});
