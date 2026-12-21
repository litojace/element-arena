import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
// The game's wiring (the server, the comic reader) is not under test here.
vi.mock("../../apps/client/src/story/story-start", () => ({
  askStoryStage: vi.fn(),
}));
vi.mock("../../apps/client/src/story/comic/read-comic", () => ({
  readComic: vi.fn(),
}));
vi.mock("../../apps/client/src/story/world/world-map-view", () => ({
  worldMarkup: vi.fn(() => ""),
}));
import {
  STORY_MODE_ON,
  storyScreensAllowed,
} from "../../apps/client/src/story/story-flag";
import { openWorldMap } from "../../apps/client/src/story/world/world-map";
import {
  openStoryMap,
  storyLockedAt,
  storyShown,
  STORY_OPENS_AT_LEVEL,
} from "../../apps/client/src/story/world/story-entry";

// While Apple reviews a build, the story mode must not show to any player
// (story-flag.ts, STORY_MODE_ON off). A production build is not a
// development one: there, no way into the story (PLAY's tile, the world
// map) draws anything.
const src = join(__dirname, "../../apps/client/src");

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

/** A document that fails any use: proof that nothing was drawn. */
function untouchableDocument() {
  vi.stubGlobal(
    "document",
    new Proxy(
      {},
      {
        get(_, key) {
          throw new Error(`document.${String(key)} was used`);
        },
      },
    ),
  );
}

describe("the story's entries in a production build", () => {
  it("show nothing while the mode is off", () => {
    vi.stubEnv("DEV", false);
    expect(storyScreensAllowed()).toBe(STORY_MODE_ON);
    if (STORY_MODE_ON) return;
    expect(storyShown()).toBe(false);
    untouchableDocument();
    const api = vi.fn();
    expect(openWorldMap({ api, play: vi.fn(), read: vi.fn() })).toBeUndefined();
    expect(openStoryMap({ api, leave: "play" })).toBeUndefined();
    expect(api).not.toHaveBeenCalled();
  });

  it("PLAY lists the Story tile only when the menu says storyShown()", () => {
    const menu = readFileSync(join(src, "lobby/menu.ts"), "utf8");
    expect(menu).toMatch(/story: storyShown\(\),/);
    const modes = readFileSync(join(src, "play-modes.ts"), "utf8");
    // The tile is drawn only under `o.story`.
    expect(modes).toMatch(/\.\.\.\(o\.story\s*\?\s*\[\s*tile\(\s*"story"/);
  });

  it("the Plaza's gate gets its Story spot and sign only from storyShown()", () => {
    const hub = readFileSync(join(src, "lobby/hub.ts"), "utf8");
    expect(hub).toMatch(/openStory: storyShown\(\)\s*\?/);
    const scene = readFileSync(join(src, "plaza/plaza-scene.ts"), "utf8");
    // The spot and the sign are both under options.openStory.
    expect(scene).toMatch(
      /\.\.\.\(options\.openStory\s*\?\s*\[\s*\{\s*id: "story"/,
    );
    expect(scene).toMatch(
      /if \(options\.openStory\)\s*trailSign\.draw\(\s*g,\s*signWords\(t\("storymap\.kicker"\)/,
    );
    expect(scene.match(/storymap\./g)).toHaveLength(2);
  });

  it("only the story's entry module opens the world map", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.ts$/.test(name)) files.push(path);
      }
    };
    walk(src);
    const opening = files.filter(
      (f) =>
        !f.includes(join("src", "story", "world")) &&
        /story\/world\/world-map"/.test(readFileSync(f, "utf8")),
    );
    expect(opening).toEqual([]);
  });
});

describe("the story's level", () => {
  it("opens at level 7, the next free level after Ranks", () => {
    expect(STORY_OPENS_AT_LEVEL).toBe(7);
    expect(storyLockedAt(6)).toBe(true);
    expect(storyLockedAt(7)).toBe(false);
    // Before the account loads, as featureLocked: not held back.
    expect(storyLockedAt(undefined)).toBe(false);
  });
});
