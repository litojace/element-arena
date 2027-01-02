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
  setStoryOpen,
  storyScreensAllowed,
} from "../../apps/client/src/story/story-flag";
import { unlockOf } from "../../apps/client/src/feature-unlocks";
import { openWorldMap } from "../../apps/client/src/story/world/world-map";
import {
  openStoryMap,
  storyLockedAt,
  storyShown,
} from "../../apps/client/src/story/world/story-entry";

// The server says to whom the story is open (story-flag.ts). Until it has
// said yes, no way into the story (PLAY's card, the Plaza's gate, the world
// map) draws anything in a build for players.
const src = join(__dirname, "../../apps/client/src");

afterEach(() => {
  setStoryOpen(false);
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
  it("show once the server has said yes, in the game and both apps", () => {
    vi.stubEnv("DEV", false);
    for (const mode of ["production", "ios", "android"]) {
      vi.stubEnv("MODE", mode);
      setStoryOpen(false);
      expect(storyShown(), mode).toBe(false);
      setStoryOpen(true);
      expect(storyShown(), mode).toBe(true);
    }
  });

  it("show nothing until then", async () => {
    vi.stubEnv("DEV", false);
    expect(storyScreensAllowed()).toBe(false);
    untouchableDocument();
    const api = vi.fn();
    expect(openWorldMap({ api, play: vi.fn(), read: vi.fn() })).toBeUndefined();
    await openStoryMap({ api, leave: "play" });
    expect(api).not.toHaveBeenCalled();
  });

  it("PLAY lists the story's card only when the menu says storyShown()", () => {
    const menu = readFileSync(join(src, "lobby/menu.ts"), "utf8");
    expect(menu).toMatch(/story: storyShown\(\)\s*\?[^:]*:\s*undefined,/);
    // Without it PLAY draws nothing of the story: story-intro-off.test.ts.
  });

  it("the Plaza's gate gets its Story spot and sign only from storyShown()", () => {
    const hub = readFileSync(join(src, "lobby/hub.ts"), "utf8");
    expect(hub).toMatch(/openStory: storyShown\(\)\s*\?/);
    // The Plaza opens before the story's level: the gate says when.
    expect(hub).toMatch(
      /openStory: storyShown\(\)\s*\?\s*\(\) => \{\s*if \(tellLocked\("story"\)\) return;/,
    );
    const scene = readFileSync(join(src, "plaza/plaza-scene.ts"), "utf8");
    // The spot and the sign are both under options.openStory.
    expect(scene).toMatch(
      /\.\.\.\(options\.openStory\s*\?\s*\[\s*\{\s*id: "story"/,
    );
    expect(scene).toMatch(
      /if \(options\.openStory\)\s*trailSign\.draw\(\s*g,\s*signWords\(t\("storymap\.kicker"\)/,
    );
    expect(scene.match(/storymap\./g)).toHaveLength(2);
    // So is its pin on the Plaza's maps, which draw this one list.
    expect(scene).toMatch(/plazaPlaces\(\{ story: !!options\.openStory \}\)/);
    expect(scene).not.toMatch(/PLAZA_PLACES|PLAZA_STORY_PLACE/);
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
    expect(unlockOf("story").level).toBe(7);
    expect(storyLockedAt(6)).toBe(true);
    expect(storyLockedAt(7)).toBe(false);
    // Before the account loads, as featureLocked: not held back.
    expect(storyLockedAt(undefined)).toBe(false);
  });
});
