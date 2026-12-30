import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { RAID_RITES, type RaidRite } from "../../packages/shared/src/raid";
import { SPIRE_BLESSING_IDS } from "../../packages/shared/src/spire";

// What a match shows is drawn from the page's own memory, never from an
// address the browser may fetch again (skill-tiles.ts; the Spire's cards did
// on CI's Chromium, 30 Dec 2026).
const href = (markup?: string) => markup?.match(/<image href="([^"]*)"/)?.[1];
let tiles: typeof import("../../apps/client/src/skill-tiles");
let fetched: string[];

beforeEach(async () => {
  fetched = [];
  let made = 0;
  vi.stubGlobal("fetch", async (file: string) => {
    fetched.push(file);
    return file.includes("tile-rite-")
      ? new Response("gone", { status: 404 })
      : new Response("picture");
  });
  vi.stubGlobal(
    "Image",
    class {
      src = "";
      decode = async () => undefined;
    },
  );
  vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:${++made}`);
  vi.resetModules();
  tiles = await import("../../apps/client/src/skill-tiles");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("draws every blessing a climb can deal from memory once it is ready", async () => {
  expect(tiles.dealtTilesReady(true)).toBe(false);
  await vi.waitFor(() => expect(tiles.dealtTilesReady(true)).toBe(true));
  for (const id of SPIRE_BLESSING_IDS)
    expect(href(tiles.blessingTile(id)), id).toMatch(/^blob:/);
  expect(fetched).toHaveLength(SPIRE_BLESSING_IDS.length);
});

it("draws a champion's moves from memory once they are ready", async () => {
  const moves = tiles.movesOf("voltkit");
  tiles.skillTilesReady(moves);
  await vi.waitFor(() => expect(tiles.skillTilesReady(moves)).toBe(true));
  for (const name of moves)
    expect(href(tiles.skillTile(name) || ""), name).toMatch(/^blob:/);
});

it("shows a tile that can't be had by its file, and lets the match start", async () => {
  const warned = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  tiles.dealtTilesReady(false);
  await vi.waitFor(() => expect(tiles.dealtTilesReady(false)).toBe(true));
  const rites = Object.keys(RAID_RITES) as RaidRite[];
  for (const id of rites)
    expect(href(tiles.raidRiteTile(id)), id).toContain(`tile-rite-${id}.webp`);
  expect(warned).toHaveBeenCalledTimes(rites.length);
});
