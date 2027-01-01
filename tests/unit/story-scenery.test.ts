import { readFileSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PAINTED_DIR,
  SCENERY_DIR,
  inputFiles,
  inputsHash,
  inputsNote,
  placeIds,
} from "../../scripts/story-paint/inputs.mjs";
import { NOTE, modeledPictures } from "../../scripts/comic-blender/inputs.mjs";
import { INK_LINE } from "../../apps/client/src/lobby-dens/kit";
import {
  UNIT,
  pen,
} from "../../apps/client/src/story/comic/scenery/paint/brush";
import { SCENERY_SETS } from "../../apps/client/src/story/comic/scenery/paint/sets";
import {
  BACKDROPS,
  BACKDROP_FILES,
} from "../../apps/client/src/story/comic/backdrops";
import {
  GUESTS,
  isGuest,
  type GuestId,
} from "../../apps/client/src/story/comic/cast";
import type { Guest } from "../../apps/client/src/story/comic/cast/guest";
import { propPicturesFor } from "../../apps/client/src/story/comic/comic-backdrops";
import { PAINTED_ROCKS } from "../../apps/client/src/story/comic/scenery/props";
import { BOULDER_SIZE } from "../../apps/client/src/story/comic/scenery/paint/vale-boulder";
import { FRAME } from "../../apps/client/src/story/comic/scenery/vale-frame";
import { glassesPictures } from "../../apps/client/src/story/comic/cast/sunglasses";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { STORY_COURTS } from "../../apps/client/src/story/court/story-courts";
import { cameraOf } from "../../apps/client/src/story/comic/comic-timing";
import { CHAPTER_1_OPENING } from "../../apps/client/src/story/comic/chapters/chapter-1-opening";

// The story comic's scenery is painted once, by scripts/story-paint, and
// shipped as pictures (docs/story-scenery.md), as the dens are: painting it
// when the comic opened cost the page its own time, and a canvas never
// paints scenery in a frame (CLAUDE.md).
const RUN =
  "npx playwright test --config scripts/story-paint/playwright.config.ts";
const CLIENT = new URL("../../apps/client/src/", import.meta.url).pathname;
const PAINT_DIR = SCENERY_DIR + "paint/";
const painters = readdirSync(PAINT_DIR).filter((f) => f.endsWith(".ts"));
/** Every picture the painters make, and those modeled in Blender, by name. */
const made = [
  ...SCENERY_SETS.flatMap((s) => [
    ...Object.keys(s.pictures),
    ...Object.keys(s.soft ?? {}),
  ]),
  ...modeledPictures(),
];

/** A see-through WebP's size: its first chunk (VP8X) holds each side less one. */
const webpSize = (file: string) => {
  const bytes = readFileSync(file);
  expect(bytes.toString("latin1", 12, 16), file).toBe("VP8X");
  return { w: bytes.readUIntLE(24, 3) + 1, h: bytes.readUIntLE(27, 3) + 1 };
};

/** A place that is another one at another hour: it follows its painter. */
const SAME_ROAD: Partial<Record<string, string>> = { "vale-night": "vale" };

describe("the story comic's painted scenery", () => {
  it.each(SCENERY_SETS.map((s) => s.id))(
    "%s is of its painters as they are now",
    (id) => {
      const noted = JSON.parse(readFileSync(inputsNote(id), "utf8")).inputs;
      expect(
        noted,
        `A painter of "${id}" or a den brush it borrows changed: paint again with \`PLACES=${id} ${RUN}\` and commit story/comic/scenery/painted/`,
      ).toBe(inputsHash(id));
    },
  );

  it("the painting script finds every place", () => {
    expect(placeIds().sort()).toEqual(SCENERY_SETS.map((s) => s.id).sort());
  });

  // A Keeper in a picture is the one the comic's cast shows: its 2.0 design
  // (boss-redesign/), never the drawing of version 1.
  it.each(painters)("%s draws no Keeper of version 1", (file) => {
    expect(readFileSync(PAINT_DIR + file, "utf8")).not.toMatch(
      /from ".*\/boss-[\w-]+-(paint|art)"/,
    );
  });

  it("each place's hash holds its own painter and the brushes, no other place's", () => {
    // So seven chapters can add places at once: one's painter never asks
    // another to paint again.
    const painterOf = (id: string) =>
      `apps/client/src/story/comic/scenery/paint/${id}.ts`;
    for (const { id } of SCENERY_SETS) {
      const files = inputFiles(id);
      expect(files).toContain(painterOf(id));
      expect(files).toContain("apps/client/src/lobby-dens/paint-kit.ts");
      expect(files).toContain(
        "apps/client/src/story/comic/scenery/paint/brush.ts",
      );
      expect(files.filter((f: string) => f.endsWith("/sets.ts"))).toEqual([]);
      for (const other of SCENERY_SETS)
        if (other.id !== id && other.id !== SAME_ROAD[id])
          expect(files).not.toContain(painterOf(other.id));
    }
    // The Vale's parts are followed through its imports.
    expect(inputFiles("vale")).toContain(
      "apps/client/src/story/comic/scenery/paint/vale-sky.ts",
    );
    // The night map goes stale with the world map it copies, a data file:
    // it shipped the lands of an older map for ten days.
    expect(inputFiles("map-night")).toContain(
      "apps/client/src/story/world/painted/world.json",
    );
  });

  it("ships a picture for every one that is made, and nothing else", () => {
    const shipped = readdirSync(PAINTED_DIR).filter((f) => f.endsWith(".webp"));
    expect(shipped.sort()).toEqual(made.map((name) => `${name}.webp`).sort());
    for (const file of shipped)
      expect(statSync(PAINTED_DIR + file).size, file).toBeGreaterThan(200);
    const notes = readdirSync(PAINTED_DIR).filter((f) => f.endsWith(".json"));
    expect(notes.sort()).toEqual(
      [...SCENERY_SETS.map((s) => `${s.id}.inputs.json`), NOTE].sort(),
    );
  });

  it("no two places use one name, for a picture or a backdrop", () => {
    expect(new Set(made).size).toBe(made.length);
    const names = BACKDROP_FILES.flatMap((file) => Object.keys(file));
    expect(new Set(names).size).toBe(names.length);
    expect(names.sort()).toEqual(Object.keys(BACKDROPS).sort());
  });

  it("shows only pictures that are painted", () => {
    for (const [backdrop, { layers }] of Object.entries(BACKDROPS))
      for (const pieces of Object.values(layers))
        for (const piece of pieces ?? [])
          expect(made, `${backdrop}: ${piece.picture}`).toContain(
            piece.picture,
          );
  });

  it("shows every picture that is painted", () => {
    // The well's bucket was painted, shipped and never hung (22 Dec): each
    // picture is in a backdrop, in a panel of some comic, in a hand, or
    // always with someone who is in one (the Captain's teacup).
    const comics = COMICS;
    const held = comics
      .flatMap(({ pages }) => pages)
      .flatMap(({ panels }) => panels)
      .flatMap(({ actors }) => actors)
      .flatMap(({ who, has }) => [
        ...(has ? [has.picture] : []),
        ...(isGuest(who) ? ((GUESTS[who] as Guest).pictures ?? []) : []),
      ]);
    const shown = new Set([
      ...Object.values(BACKDROPS).flatMap(({ layers }) =>
        Object.values(layers).flatMap((pieces) =>
          (pieces ?? []).map((piece) => piece.picture),
        ),
      ),
      ...comics.flatMap(propPicturesFor),
      // Sunglasses on a face (ComicActor.glasses).
      ...comics.flatMap(({ pages }) =>
        pages
          .flatMap(({ panels }) => panels.flatMap(({ actors }) => actors))
          .flatMap(({ glasses }) => (glasses ? glassesPictures(glasses) : [])),
      ),
      ...held,
    ]);
    // A story court's floor, world and what stands on it (story-courts.ts).
    for (const { floor, world, stones, lights } of Object.values(STORY_COURTS))
      for (const name of [floor, world, stones.sheet, lights.sheet])
        shown.add(name);
    expect(made.filter((name) => !shown.has(name))).toEqual([]);
  });

  it("the wall Inkpurr's last panel looks over passes both its sides", () => {
    // A thing's width follows its panel's height, so a wide phone's panel
    // outgrew it: the wall ended in the air at 852x393 (22 Dec).
    const WIDEST = 3.5; // (960x411's panel, its width by its height.)
    const panel = COMICS.find((c) => c.id === "ch3.shadow")!.pages.find(
      (p) => p.id === "mi",
    )!.panels[0];
    const wall = panel.props!.find(
      (p) => "picture" in p && p.picture === "gardens-rail",
    )!;
    // Its size as it ships, read from the file: the wall is modeled.
    const { w, h } = webpSize(PAINTED_DIR + "gardens-rail.webp");
    const { from, to } = cameraOf(panel);
    const zoom = Math.min(from.zoom, to.zoom);
    expect((wall.spot.height / 100) * (w / h) * zoom).toBeGreaterThan(WIDEST);
  });

  it("a thing that hangs, or is struck, comes to rest upright", () => {
    // Its motion ends with the still's pose: a rope hangs straight.
    const css = readFileSync(
      CLIENT + "themes/poster/story-scenery.css",
      "utf8",
    );
    for (const kind of ["wobble", "shiver", "swing", "hop", "tip"]) {
      const [, frames = ""] =
        css.match(
          new RegExp(`@keyframes sc-prop-${kind} \\{([\\s\\S]*?)\\n\\}`),
        ) ?? [];
      expect(frames, kind).toMatch(/100% \{\s*transform: none;/);
    }
  });

  it("paints the boulder the opening's panels place, at the rock's height", () => {
    for (const name of Object.values(PAINTED_ROCKS))
      expect(made, name).toContain(name);
    // Every rock chapter 1's opening places has its painted picture.
    const rocks = CHAPTER_1_OPENING.pages.flatMap((p) =>
      p.panels.flatMap((panel) => panel.props ?? []),
    );
    expect(rocks.length).toBeGreaterThan(0);
    expect(propPicturesFor(CHAPTER_1_OPENING)).toHaveLength(rocks.length);
    // As tall as the kit's sprite it replaces (GFX.rock(7, 90): 72 units),
    // so a panel's spot.height gives the stone the same size.
    expect(BOULDER_SIZE.h / 5).toBe(90 * 0.8);
  });

  it("draws every line with the dens' pen (INK_LINE)", () => {
    expect(INK_LINE).toBe(0.6);
    // A line named 2.5 den units wide, at this picture's scale.
    expect(pen(2.5)).toBeCloseTo(2.5 * 0.6 * UNIT);
    // No painter sets a line's width but through pen() (brush.ts ink()).
    // gardens-build.ts rod() draws a thing with its own thickness, not an outline.
    for (const file of painters) {
      const source = readFileSync(PAINT_DIR + file, "utf8");
      const widths = [...source.matchAll(/lineWidth\s*=\s*([^;\n]+)/g)].map(
        (m) => m[1].trim(),
      );
      for (const w of widths)
        expect(
          w.startsWith("pen(") ||
            (file === "gardens-build.ts" && w === "thick"),
          `${file}: lineWidth = ${w}`,
        ).toBe(true);
    }
  });

  it("the game never paints scenery itself", () => {
    // Only the script loads the painters: nothing the game loads imports them.
    const importers = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const path = `${dir}/${e.name}`;
        if (e.isDirectory())
          // The painters (the comic's, and those that borrow them: the
          // trails', the stickers', the friends' portraits', the Spire's far
          // towers').
          return path.endsWith("story/comic/scenery/paint") ||
            path.endsWith("story/world/trail/paint") ||
            path.endsWith("story/stickers/paint") ||
            path.endsWith("story/friend-portraits") ||
            path.endsWith("results/stage/towers/paint")
            ? []
            : importers(path);
        // (A "./paint/" import counts only beside the scenery: the Plaza's
        // painters are another folder of that name, plaza-painted.test.ts.)
        const text = /\.ts$/.test(e.name) ? readFileSync(path, "utf8") : "";
        return /(from|import\()\s*["'][^"']*(scenery\/paint|friend-portraits)\//.test(
          text,
        ) ||
          (path.includes("story/comic/scenery/") &&
            /(from|import\()\s*["']\.\/paint\//.test(text))
          ? [path]
          : [];
      });
    expect(importers(CLIENT.replace(/\/$/, ""))).toEqual([]);
    // …and the comic's backdrops hold no canvas painting of their own.
    const backdrops = readFileSync(
      CLIENT + "story/comic/comic-backdrops.ts",
      "utf8",
    );
    expect(backdrops).not.toMatch(/getContext|createElement\("canvas"\)/);
  });
});

// Chapter 2's last night: panel 15 showed the garden dark before panel 16
// put its lanterns out.
describe("the garden's lanterns across the water", () => {
  const lanterns = (id: keyof typeof BACKDROPS) =>
    BACKDROPS[id].layers.far!.filter((p) => p.picture === "shallows-lantern");

  it("burn at the idol's steps until they go out, one after another", () => {
    const out = lanterns("shallows-idol-top").map((p) => p.until!);
    expect(out).toHaveLength(8);
    expect(out).toEqual([...new Set(out)].sort((a, b) => a - b));
    for (const lit of ["shallows-idol-steps", "shallows-idol-note"] as const) {
      expect(lanterns(lit), lit).toHaveLength(out.length);
      expect(
        lanterns(lit).every((p) => p.until === undefined),
        lit,
      ).toBe(true);
    }
  });
});

// A recap's lines lie over the sky (owner, 25 Dec), and half a moon stood at
// the edge of chapter 3's "Previously" on a wide phone.
describe("a night without its moon", () => {
  /** Where scripts/comic-blender/shallows_moon.py hangs it, and how far it
   *  reaches round that. */
  const MOON = { x: 0.335 * FRAME.w, reach: 60 };
  /** A little past the widest panel (vale-frame.ts, SAFE). */
  const WIDEST = 3.3 * FRAME.h;

  it("has it out of the shot on the widest panel, and sky to every edge", () => {
    const [sky] = BACKDROPS["shallows-idol-top-moonless"].layers.far!;
    expect(sky!.picture).toBe("shallows-night");
    const { x, y, w, h } = sky!.box!;
    const scale = w / FRAME.w;
    expect(x + (MOON.x + MOON.reach) * scale).toBeLessThan(
      (FRAME.w - WIDEST) / 2,
    );
    expect(Math.max(x, y)).toBeLessThanOrEqual(0);
    expect(x + w).toBeGreaterThanOrEqual(FRAME.w);
    expect(y + h).toBeGreaterThanOrEqual(FRAME.h);
  });
});

// Chapter 1's teaser card kept the axolotl after its king became a crab: its
// painter drew a design of its own choosing.
describe("a shape of the Keeper to come", () => {
  const shapes = placeIds().filter((id: string) => id.endsWith("-shape"));

  it.each(shapes)("%s is drawn from the design the game uses", (id) => {
    const painter = readFileSync(`${SCENERY_DIR}paint/${id}.ts`, "utf8");
    expect(painter).toMatch(/drawKeeper\(/);
    expect(painter).not.toMatch(/boss-redesign\/|\/boss-[a-z]+"/);
  });
  it("there are some to check", () => expect(shapes).not.toEqual([]));
});
