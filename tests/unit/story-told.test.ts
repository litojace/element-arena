import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StoryState } from "../../packages/shared/src/story/progress";
import { storyAfter } from "../visual/story-told";

// What the game tells an account of its story mode, each thing once
// (apps/client/src/story/intro/my-moment.ts), and nothing at all while the
// story doesn't show to this player.
const player = vi.hoisted(() => ({
  account: "one" as string | null,
  level: 2 as number | undefined,
  shown: true,
}));
vi.mock("../../apps/client/src/app/app-state", () => ({
  get accountsUI() {
    return { account: player.account && { id: player.account } };
  },
}));
vi.mock("../../apps/client/src/lobby/hub", () => ({
  levelNow: () => player.level,
}));
vi.mock("../../apps/client/src/story/world/story-entry", () => ({
  storyShown: () => player.shown,
  storyLockedAt: (level: number | undefined) =>
    level !== undefined && level < 2,
}));
import {
  myStoryNow,
  noteStoryVisit,
  premiereDue,
  storyNoteFor,
  takeStoryQuip,
} from "../../apps/client/src/story/intro/my-moment";
import {
  forgetMyStory,
  setMyStory,
} from "../../apps/client/src/story/my-story";

let kept: Map<string, string>;
const storage = (blocked = false) => ({
  getItem: (k: string) => kept.get(k) ?? null,
  setItem: (k: string, v: string) => {
    if (blocked) throw new Error("storage is blocked");
    kept.set(k, v);
  },
});
const signIn = (account: string, state: StoryState) => {
  player.account = account;
  forgetMyStory();
  setMyStory(state);
};

beforeEach(() => {
  kept = new Map();
  vi.stubGlobal("localStorage", storage());
  Object.assign(player, { account: "one", level: 2, shown: true });
  signIn("one", storyAfter(0));
});
afterEach(() => vi.unstubAllGlobals());

/** Nothing of the story reaches this player. */
const nothing = () => {
  expect(myStoryNow()).toBeUndefined();
  expect(premiereDue()).toBeUndefined();
  expect(takeStoryQuip()).toBe(false);
  expect(storyNoteFor("AAAA:1")).toBe(false);
  expect([...kept.keys()]).toEqual([]);
};

describe("nothing is told", () => {
  it("while the story is off for this player", () => {
    player.shown = false;
    nothing();
  });
  it("below its level, or before the level is known", () => {
    player.level = 1;
    nothing();
    player.level = undefined;
    nothing();
  });
  it("to a guest without an account, or before the server has answered", () => {
    player.account = null;
    nothing();
    player.account = "one";
    forgetMyStory();
    nothing();
  });
});

describe("each thing once, per account", () => {
  it("the premiere, once they have ended it", () => {
    const due = premiereDue()!;
    expect(due.begins()).toBe(true);
    due.ended();
    expect(premiereDue()).toBeUndefined();
    signIn("two", storyAfter(0));
    expect(premiereDue()).toBeDefined();
  });
  it("the premiere again when the app closed in the middle, but not for ever", () => {
    for (let time = 1; time <= 3; time++)
      expect(premiereDue()!.begins()).toBe(true);
    expect(premiereDue()).toBeUndefined();
  });
  it("the fighter's line", () => {
    expect([takeStoryQuip(), takeStoryQuip()]).toEqual([true, false]);
    signIn("two", storyAfter(0));
    expect(takeStoryQuip()).toBe(true);
  });
  it("the results' line, on one match however often it is drawn", () => {
    expect(storyNoteFor("AAAA:1")).toBe(true);
    expect(storyNoteFor("AAAA:1")).toBe(true);
    expect(storyNoteFor("BBBB:2")).toBe(false);
  });
  it("nothing more after a visit to the map", () => {
    noteStoryVisit();
    expect(myStoryNow()!.isNew).toBe(false);
    expect(premiereDue()).toBeUndefined();
    expect(takeStoryQuip()).toBe(false);
    expect(storyNoteFor("AAAA:1")).toBe(false);
  });
  it("no premiere for one who began on another device", () => {
    signIn("one", storyAfter(2));
    expect(myStoryNow()!.moment).toBe("stage");
    expect(premiereDue()).toBeUndefined();
  });
  it("what can't be remembered isn't told: it would come every time", () => {
    vi.stubGlobal("localStorage", storage(true));
    expect(premiereDue()!.begins()).toBe(false);
    expect(takeStoryQuip()).toBe(false);
    expect(storyNoteFor("AAAA:1")).toBe(false);
  });
});
