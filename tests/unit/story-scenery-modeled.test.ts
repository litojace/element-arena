import { readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  hashNow,
  modeled,
  modeledPictures,
  ownScripts,
  places,
} from "../../scripts/comic-blender/inputs.mjs";
import { PAINTED_DIR } from "../../scripts/story-paint/inputs.mjs";
import { CHAPTER_4_OPENING } from "../../apps/client/src/story/comic/chapters/chapter-4-opening";
import { SCENERY_SETS } from "../../apps/client/src/story/comic/scenery/paint/sets";
import { webpSize } from "./webp-size";

// Backdrops modeled and lit in Blender (docs/story-scenery.md, "Modeled in
// Blender"), shipped as pictures under the names the painters used.
const NOTES = modeled();

describe("the comic's places modeled in Blender", () => {
  it("are all noted beside their pictures", () => {
    expect(Object.keys(NOTES).sort()).toEqual(places().sort());
  });

  it.each(Object.keys(NOTES))("%s is of its scripts as they are now", (id) => {
    expect(NOTES[id].scripts).toEqual(expect.arrayContaining(ownScripts(id)));
    expect(
      NOTES[id].inputs,
      `A script of scripts/comic-blender/${id}, or one it borrows, changed: render, paint and ship "${id}" again (docs/story/blender-scene/HANDOVER.md); if it draws the same, \`python3 scripts/comic-blender/made_from.py ${id}\``,
    ).toBe(hashNow(id));
  });

  // The night map is the world map itself: it once shipped the lands of an
  // older map for ten days.
  it("the night map goes stale with every script of the world map", () => {
    const scripts = readdirSync("scripts/world-map-paint")
      .filter((file) => file.endsWith(".py"))
      .map((file) => `scripts/world-map-paint/${file}`);
    expect(scripts).toContain("scripts/world-map-paint/layout.py");
    expect(NOTES.world_night.scripts).toEqual(expect.arrayContaining(scripts));
  });

  it("are not painted as well", () => {
    const painted = SCENERY_SETS.flatMap((s) => [
      ...Object.keys(s.pictures),
      ...Object.keys(s.soft ?? {}),
    ]);
    const names = modeledPictures();
    expect(names.filter((name) => painted.includes(name))).toEqual([]);
    expect(new Set(names).size).toBe(names.length);
  });

  // A light laid over a whole place is soft and see-through: it packs worse.
  it("stay light: no picture over 400 KB", () => {
    for (const name of modeledPictures())
      expect(
        statSync(`${PAINTED_DIR}${name}.webp`).size,
        name,
      ).toBeLessThanOrEqual(400 * 1024);
  });

  // Cut from heights-deck (traced.py), it covers that picture's own coil: at
  // another size its turns would show twice.
  it("the coil's near side lies over the deck at the deck's own size", () => {
    const rims = CHAPTER_4_OPENING.pages
      .flatMap((page) => page.panels)
      .flatMap((panel) => panel.props ?? [])
      .filter((p) => "picture" in p && p.picture === "heights-coil-rim");
    const high = (name: string) =>
      webpSize(`${PAINTED_DIR}${name}.webp`).height;
    const share = (100 * high("heights-coil-rim")) / high("heights-deck");
    expect(rims.length).toBeGreaterThan(0);
    for (const rim of rims) expect(rim.spot.height).toBeCloseTo(share, 2);
  });
});
