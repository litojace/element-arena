// Out of First Tussle's last press: panel 17 and its pages, then that evening
// (story/finale/last-page.ts). The evening is the story's biggest cast and
// nobody had it made: the fight stood there for 2.5 s between the two, 14 on
// a machine four times slower (31 Dec 2026).
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Snapshot } from "@arena/shared";

const screens = vi.hoisted(() => ({
  asYou: vi.fn((champion: string) => ({ champion, skin: null })),
  buildComic: vi.fn(),
  prepareComic: vi.fn(),
  dropPrepared: vi.fn(),
  readComic: vi.fn(async () => ({ picked: {}, skipped: false })),
}));
vi.mock("../../apps/client/src/story/load-screens", () => ({
  loadStoryScreens: async () => screens,
}));
vi.mock("../../apps/client/src/story/story-flag", () => ({
  storyScreensAllowed: () => true,
}));
vi.mock("../../apps/client/src/story/world/comics-read", () => ({
  comicsRead: () => new Set<string>(),
  markComicRead: vi.fn(),
}));
vi.mock("../../apps/client/src/story/openings/opening-heard", () => ({
  comicClosed: vi.fn(),
}));
vi.mock("../../apps/client/src/app/app-state", () => ({
  onStateChange: () => () => undefined,
}));
vi.mock("../../apps/client/src/reduced-motion", () => ({
  reducedMotion: () => false,
}));
vi.mock("../../apps/client/src/story/finale/touch-light", () => ({
  openTouchLight: (_at: unknown, _still: boolean, open: () => void) => open(),
}));
import { lastPage } from "../../apps/client/src/story/finale/last-page";
import { FINALE_BUMP } from "../../apps/client/src/story/comic/chapters/finale-bump";

type Show = {
  carried?: boolean;
  turned?(page: number): void;
};
let shown: Show;
let close: (result: { picked: object; skipped: boolean }) => void;
const turns = () => new Promise((go) => setTimeout(go, 5));

/** The page made for a room, then opened by the press. */
async function press(code: string) {
  const { after } = FINALE_BUMP.place as { after: string };
  const state = { code, story: { stageId: after } } as unknown as Snapshot;
  const battle = { audio: {} as never, redraw: vi.fn() };
  lastPage.readyFor(state, "voltkit", battle);
  await turns();
  expect(lastPage.made).toBe(true);
  lastPage.openAt({ x: 0, y: 0 });
  await turns();
  return battle;
}

beforeEach(() => {
  vi.clearAllMocks();
  screens.buildComic.mockImplementation(async () => ({
    show: (how: Show) => {
      shown = how;
      return new Promise((go) => (close = go));
    },
    drop: vi.fn(),
  }));
});

describe("the last page", () => {
  it("is made whole before the fight, so nothing is painted in it", async () => {
    await press("ONE");
    expect(screens.buildComic.mock.lastCall![3]).toEqual({ whole: true });
    close({ picked: {}, skipped: true });
    await turns();
  });

  it("has that evening made while its later pages are read, and opens it", async () => {
    const battle = await press("TWO");
    expect(shown.carried).toBe(true);
    // Not beside the press itself, which plays on out of the fight.
    shown.turned!(0);
    await turns();
    expect(screens.prepareComic).not.toHaveBeenCalled();
    shown.turned!(1);
    await turns();
    expect(screens.prepareComic).toHaveBeenCalledWith("c8.evening");
    close({ picked: {}, skipped: false });
    await turns();
    expect(screens.readComic).toHaveBeenCalledWith("c8.evening", battle.audio);
    expect(screens.dropPrepared).not.toHaveBeenCalled();
    expect(battle.redraw).toHaveBeenCalled();
  });

  it("lets the evening go when it is skipped", async () => {
    await press("THREE");
    shown.turned!(1);
    close({ picked: {}, skipped: true });
    await turns();
    expect(screens.dropPrepared).toHaveBeenCalled();
    expect(screens.readComic).not.toHaveBeenCalled();
  });
});
