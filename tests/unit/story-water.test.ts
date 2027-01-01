import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { PREMIERE_FILM } from "../../apps/client/src/story/premiere/film";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import {
  canvasSize,
  cornerOf,
  momentOf,
  placeOf,
  spanOf,
  tilesOf,
  type WaterMap,
} from "../../apps/client/src/story/comic/water/water-clip";

// Water that moves in a comic (docs/story-scenery.md, "Water that moves"):
// drawings on a sheet, made by scripts/comic-blender (shallows_water,
// song_wash); and the premiere's hearth, whose fire and steam are drawn by
// moments too and go on for as long as they are looked at (soup_hearth).

const FOLDER = join(
  import.meta.dirname,
  "../../apps/client/src/story/comic/scenery/drawn",
);
const SHEETS = readdirSync(FOLDER)
  .filter((file) => file.endsWith(".json"))
  .map((file) => file.replace(".json", ""));
const mapOf = (sheet: string): WaterMap =>
  JSON.parse(readFileSync(join(FOLDER, `${sheet}.json`), "utf8"));

/** A lossy WebP with alpha says its size in its VP8X chunk. */
function sizeOf(sheet: string) {
  const bytes = readFileSync(join(FOLDER, `${sheet}.webp`));
  expect(bytes.toString("latin1", 12, 16), sheet).toBe("VP8X");
  return { w: 1 + bytes.readUIntLE(24, 3), h: 1 + bytes.readUIntLE(27, 3) };
}

/** What a sheet may take in a phone's memory, decoded, MB. */
const HEAVIEST_MB = { full: 21, low: 8 };

const wetPanels = (comics: readonly Comic[]) =>
  comics.flatMap(({ id, pages }) =>
    pages.flatMap((page) =>
      page.panels.flatMap((panel) =>
        (panel.waters ?? []).map((water) => ({
          name: `${id}/${page.id}`,
          panel,
          water,
        })),
      ),
    ),
  );
/** The comics' water breaks over somebody; the premiere's runs up to them. */
const WET = wetPanels(COMICS);
const EVERY_WET = [...WET, ...wetPanels([PREMIERE_FILM])];

/** What runs on for ever, and what comes, lands and is over. */
const loops = (sheet: string) => spanOf(mapOf(sheet)).to === Infinity;
const ENDLESS = SHEETS.filter(loops);
const WAVES = SHEETS.filter((sheet) => !loops(sheet));

describe.each(SHEETS)("the sheet %s", (sheet) => {
  const map = mapOf(sheet);

  it("fits a phone's canvas and its memory", () => {
    const { w, h } = sizeOf(sheet);
    expect(Math.max(w, h)).toBeLessThanOrEqual(4096);
    const most = sheet.endsWith("-low") ? HEAVIEST_MB.low : HEAVIEST_MB.full;
    expect((w * h * 4) / 1e6).toBeLessThanOrEqual(most);
  });

  it("holds every tile of every drawing, each once", () => {
    const { w, h } = sizeOf(sheet);
    const seen = new Set<string>();
    for (const clip of map.clips)
      for (const drawing of clip.drawings) {
        const tiles = tilesOf(map, drawing);
        expect(tiles.length, `${drawing.at}`).toBeGreaterThan(0);
        for (const { sx, sy, x, y } of tiles) {
          expect(sx + map.tile).toBeLessThanOrEqual(w);
          expect(sy + map.tile).toBeLessThanOrEqual(h);
          expect(x).toBeLessThan(drawing.w);
          expect(y).toBeLessThan(drawing.h);
          expect(seen.has(`${sx} ${sy}`)).toBe(false);
          seen.add(`${sx} ${sy}`);
        }
      }
  });

  it("gives each clip a canvas all its drawings fit", () => {
    for (const clip of map.clips) {
      const { width, height } = canvasSize(clip, map.scale);
      for (const drawing of clip.drawings) {
        const { x, y } = cornerOf(clip, drawing, map.scale);
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
        expect(x + drawing.w).toBeLessThanOrEqual(width);
        expect(y + drawing.h).toBeLessThanOrEqual(height);
      }
    }
  });
});

describe.each(WAVES)("the wave %s", (sheet) => {
  const map = mapOf(sheet);

  it("shows one clip at every moment, behind the cast till it lands", () => {
    const { from, to } = spanOf(map);
    // (Water that lands on nobody never comes before them.)
    const comesOver = map.clips.some(({ front }) => front);
    expect(from).toBeLessThan(0);
    for (let ms = from; ms <= to + 500; ms += 10) {
      const shown = map.clips.filter((clip) => momentOf(clip, ms));
      expect(
        shown.map(({ front }) => front),
        `${ms} ms`,
      ).toEqual([comesOver && ms >= 0]);
    }
    for (const clip of map.clips)
      expect(momentOf(clip, from - 1)).toBeUndefined();
  });

  it("carries the running wave from each drawing into the next, with no jump", () => {
    for (const clip of map.clips.filter(({ glides }) => glides))
      clip.drawings.slice(1).forEach((next, i) => {
        const drawing = clip.drawings[i];
        const end = placeOf(clip, { drawing, next, on: 1 });
        expect(end.left).toBeCloseTo(next.left);
        expect(end.top).toBeCloseTo(next.top);
        expect(end.wide * drawing.w).toBeCloseTo(next.w);
        expect(end.high * drawing.h).toBeCloseTo(next.h);
      });
  });

  it("holds the wave up, before it lands, for Reduce motion", () => {
    const held = map.clips.filter((clip) => momentOf(clip, map.still));
    expect(held.map(({ front }) => front)).toEqual([false]);
  });
});

describe.each(ENDLESS)("what goes on for ever: %s", (sheet) => {
  const [clip, ...more] = mapOf(sheet).clips;
  const { loopsFrom = 0, until, drawings, meltsFrom } = clip;
  const round = until! - loopsFrom;

  it("is there from its first moment on, behind the cast", () => {
    expect(more).toEqual([]);
    expect(clip.front).toBe(false);
    for (let ms = 0; ms < until! + 3 * round; ms += 40)
      expect(momentOf(clip, ms), `${ms} ms`).toBeDefined();
  });

  it("begins again where it left off, each drawing in its turn", () => {
    for (let ms = loopsFrom; ms < until!; ms += 20)
      expect(momentOf(clip, ms + 2 * round)).toEqual(momentOf(clip, ms));
    // The last goes into the first of the round, after as long as any other.
    const last = momentOf(clip, until! - 1)!;
    expect(last.drawing).toBe(drawings.at(-1));
    expect(last.next?.at).toBe(loopsFrom);
    expect(last.melted).toBeCloseTo(meltsFrom === null ? 0 : last.on);
    const every = drawings[1].at - drawings[0].at;
    expect(until! - last.drawing.at).toBe(every);
  });

  it("holds one of its drawings for Reduce motion", () => {
    expect(momentOf(clip, mapOf(sheet).still)?.drawing).toBeDefined();
  });
});

describe("the comics' moving water", () => {
  it("has a sheet for each graphics level, and every sheet is shown", () => {
    const wanted = EVERY_WET.flatMap(({ water: { of } }) => [of, `${of}-low`]);
    expect(SHEETS.sort()).toEqual([...new Set(wanted)].sort());
  });

  it.each(WET)("$name: lands on its shake and sound, and plays out", (wet) => {
    const { panel, water } = wet;
    expect(panel.shake?.at).toBe(water.lands);
    expect(panel.cues?.map(({ at }) => at)).toContain(water.lands);
    for (const sheet of [water.of, `${water.of}-low`]) {
      const { from, to } = spanOf(mapOf(sheet));
      expect(water.lands + from).toBeGreaterThanOrEqual(0);
      expect(water.lands + to).toBeLessThanOrEqual(panel.ms);
    }
  });

  it.each(WET)("$name: lands on someone, and takes them", (wet) => {
    const { panel, water } = wet;
    const hit = panel.actors.filter(
      ({ spot }) => spot.x === water.x && spot.bottom === water.bottom,
    );
    expect(hit).toHaveLength(1);
    expect(hit[0].leaves?.at).toBeGreaterThan(water.lands);
  });
});
