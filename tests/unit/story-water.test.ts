import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { PREMIERE_FILM } from "../../apps/client/src/story/premiere/film";
import {
  canvasSize,
  cornerOf,
  momentOf,
  placeOf,
  spanOf,
  spanOfClip,
  spanOfStrip,
  stripAt,
  tilesOf,
  type WaterClip,
  type WaterMap,
} from "../../apps/client/src/story/comic/water/water-clip";

// Water that moves in a comic (docs/story-scenery.md, "Water that moves"):
// drawings on a sheet, made by scripts/comic-blender (shallows_water,
// song_wash); the current that runs over wet ground (street_surge); and the
// premiere's hearth, whose fire and steam are drawn by moments too
// (soup_hearth).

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

/** Every moving water of these, with the panel it is in. */
const wetPanels = (comics: readonly Comic[]) =>
  comics.flatMap(({ id, pages }) =>
    pages.flatMap((page) =>
      page.panels.flatMap((panel) =>
        (panel.waters ?? []).map((water) => ({
          name: `${id}/${page.id}: ${water.of}`,
          panel,
          water,
        })),
      ),
    ),
  );
const WET = wetPanels([...COMICS, PREMIERE_FILM]);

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

  it("keeps the ground's strips on the sheet, under every tile", () => {
    const { w, h } = sizeOf(sheet);
    const lowestTile = Math.max(
      ...map.clips.flatMap(({ drawings }) =>
        drawings.flatMap((drawing) => tilesOf(map, drawing).map((t) => t.sy)),
      ),
    );
    let free = lowestTile + map.tile;
    for (const strip of map.ground) {
      expect(strip.sy).toBeGreaterThanOrEqual(free);
      free = strip.sy + strip.h;
      expect(strip.w).toBeLessThanOrEqual(w);
    }
    expect(free).toBeLessThanOrEqual(h);
  });

  it("shows something at every moment, from first to last", () => {
    for (const clip of map.clips) {
      const { from, to } = spanOfClip(clip);
      expect(momentOf(clip, from - 1)).toBeUndefined();
      for (let ms = from; ms < Math.min(to, 20_000); ms += 10)
        expect(momentOf(clip, ms), `${ms} ms`).toBeDefined();
      if (to < Infinity && clip.until !== null)
        expect(momentOf(clip, to)).toBeUndefined();
    }
  });

  it("melts away at the end, if it ends", () => {
    const ends = ({ meltsFrom, until }: WaterClip) =>
      meltsFrom !== null && until !== null;
    for (const clip of map.clips.filter(ends))
      expect(momentOf(clip, clip.until! - 1)!.melted).toBeGreaterThan(0.9);
  });

  it("holds one drawing for Reduce motion", () => {
    const held = map.clips.filter((clip) => momentOf(clip, map.still));
    expect(held).toHaveLength(1);
  });
});

describe.each(["shallows-breaker", "shallows-breaker-low"])(
  "the great wave's %s",
  (sheet) => {
    const map = mapOf(sheet);

    it("shows one clip at every moment, behind the cast till it lands", () => {
      const spans = map.clips.map(spanOfClip);
      const from = Math.min(...spans.map((span) => span.from));
      const to = Math.max(...spans.map((span) => span.to));
      expect(from).toBeLessThan(0);
      for (let ms = from; ms < to; ms += 10) {
        const shown = map.clips.filter((clip) => momentOf(clip, ms));
        expect(
          shown.map(({ front }) => front),
          `${ms} ms`,
        ).toEqual([ms >= 0]);
      }
      for (const clip of map.clips)
        expect(momentOf(clip, from - 1)).toBeUndefined();
    });

    it("breaks in quick drawings", () => {
      const apart = (drawings: WaterClip["drawings"]) =>
        drawings.slice(1).map(({ at }, i) => at - drawings[i].at);
      const falling = map.clips.find(({ front }) => front)!;
      const most = sheet.endsWith("-low") ? 140 : 66;
      for (const ms of apart(falling.drawings.filter(({ at }) => at <= 480)))
        expect(ms).toBeLessThanOrEqual(most);
    });

    it("runs the sheet of water ahead of the wave, and lets it go", () => {
      const [wet, water, line] = map.ground;
      const wave = map.clips.find(({ glides }) => glides)!;
      for (const { at, left } of wave.drawings)
        expect(stripAt(water, at).left, `${at} ms`).toBeLessThan(left);
      const { to } = spanOf(map);
      expect(stripAt(water, to).share).toBe(0);
      expect(stripAt(line, to).share).toBe(0);
      expect(stripAt(wet, to).share).toBeGreaterThan(0);
      // None of them jumps: under 2 units in a millisecond, and no blink.
      for (const strip of map.ground)
        for (let ms = spanOf(map).from + 20; ms <= to; ms += 20) {
          const [was, is] = [stripAt(strip, ms - 20), stripAt(strip, ms)];
          expect(Math.abs(is.left - was.left)).toBeLessThan(40);
          if (ms > spanOfStrip(strip).from + 20)
            expect(Math.abs(is.share - was.share)).toBeLessThan(0.1);
        }
    });

    it("holds the wave up, before it lands, for Reduce motion", () => {
      const held = map.clips.filter((clip) => momentOf(clip, map.still));
      expect(held.map(({ front }) => front)).toEqual([false]);
    });
  },
);

const LOOPS = SHEETS.filter((sheet) =>
  mapOf(sheet).clips.some(({ loopsFrom }) => loopsFrom !== null),
);
describe.each(LOOPS)("the looping sheet %s", (sheet) => {
  const [clip] = mapOf(sheet).clips;
  const round = clip.until! - clip.loopsFrom!;

  it("never ends, and is the same again a round later", () => {
    expect(spanOfClip(clip).to).toBe(Infinity);
    for (let ms = clip.loopsFrom!; ms < clip.until!; ms += 10)
      for (const rounds of [1, 2, 7])
        expect(momentOf(clip, ms + rounds * round), `${ms} ms`).toEqual(
          momentOf(clip, ms),
        );
  });

  it("is on its way back to the loop's first drawing in its last", () => {
    const { drawing, next, on } = momentOf(clip, clip.until! - 1)!;
    expect(drawing).toBe(clip.drawings.at(-1));
    expect(next!.at).toBe(clip.loopsFrom);
    expect(on).toBeGreaterThan(0.9);
  });

  it("plays a steady number of drawings a second", () => {
    const loop = clip.drawings.filter(({ at }) => at >= clip.loopsFrom!);
    expect(
      new Set(loop.map(({ at }, i) => at - i * (round / loop.length))),
    ).toHaveLength(1);
  });
});

describe("the premiere's moving water", () => {
  const sheetsOf = (...names: string[]) =>
    names.flatMap((name) => [name, `${name}-low`]);

  it.each(sheetsOf("song-wash"))("%s comes down on nobody", (sheet) => {
    expect(mapOf(sheet).clips.map(({ front }) => front)).toEqual([false]);
  });

  it.each(sheetsOf("hearth-fire", "hearth-steam"))(
    "%s is there from its first moment on, behind the cast",
    (sheet) => {
      const [clip, ...more] = mapOf(sheet).clips;
      expect(more).toEqual([]);
      expect(clip.front).toBe(false);
      for (let ms = 0; ms < 20_000; ms += 40)
        expect(momentOf(clip, ms), `${ms} ms`).toBeDefined();
    },
  );
});

describe("the comics' moving water", () => {
  it("has a sheet for each graphics level, and every sheet is shown", () => {
    const wanted = WET.flatMap(({ water: { of } }) => [of, `${of}-low`]);
    expect(SHEETS.sort()).toEqual([...new Set(wanted)].sort());
  });

  it.each(WET)("$name: has begun and played while its panel shows", (wet) => {
    const { panel, water } = wet;
    for (const sheet of [water.of, `${water.of}-low`]) {
      const { from, to } = spanOf(mapOf(sheet));
      // (What loops may be up already as the panel opens.)
      if (to === Infinity) continue;
      expect(water.lands + from).toBeGreaterThanOrEqual(0);
      // (What is never gone goes on thinning out as the film cuts away.)
      if (mapOf(sheet).clips.at(-1)!.until === null) continue;
      expect(water.lands + to).toBeLessThanOrEqual(panel.ms);
    }
  });

  const LANDS = WET.filter(({ water }) => water.of === "shallows-breaker");
  it.each(LANDS)("$name: lands on its shake, its sound and someone", (wet) => {
    const { panel, water } = wet;
    expect(panel.shake?.at).toBe(water.lands);
    expect(panel.cues?.map(({ at }) => at)).toContain(water.lands);
    const hit = panel.actors.filter(
      ({ spot }) => spot.x === water.x && spot.bottom === water.bottom,
    );
    expect(hit).toHaveLength(1);
    expect(hit[0].leaves?.at).toBeGreaterThan(water.lands);
  });

  it("covers the whole of a wide panel's far scenery with the tide", () => {
    for (const sheet of ["shallows-tide", "shallows-tide-low"])
      for (const { left, w } of mapOf(sheet).clips[0].drawings) {
        // The widest page is 3.2 times as wide as high (tall phones).
        expect(left).toBeLessThan(-1600);
        expect(left + w / mapOf(sheet).scale).toBeGreaterThan(1600);
      }
  });

  it("has the surge up the street by the time the first Echo wakes", () => {
    const { panel, water } = WET.find(
      ({ water }) => water.of === "street-surge",
    )!;
    const wakes = panel.actors.flatMap(({ echo, comes }) =>
      echo ? [(comes as { at: number }).at] : [],
    );
    for (const sheet of ["street-surge", "street-surge-low"]) {
      const [run] = mapOf(sheet).clips;
      const through = water.lands + run.loopsFrom!;
      const wait = Math.min(...wakes) - through;
      expect(wait).toBeGreaterThanOrEqual(0);
      expect(wait).toBeLessThan(200);
      // Its head only ever goes on; then each drawing melts into the next, so
      // that the current never goes on or off.
      const heads = run.drawings.filter(({ at }) => at < run.loopsFrom!);
      heads
        .slice(1)
        .forEach(({ left }, i) => expect(left).toBeLessThan(heads[i].left));
      expect(run.meltsFrom).toBe(run.loopsFrom);
    }
  });

  it("keeps the king out of sight until the splash has gone up", () => {
    const { panel, water } = WET.find(({ name }) =>
      name.startsWith("ch2.idol/halt"),
    )!;
    const king = panel.actors.find(({ who }) => who === "tidelotl")!;
    const full = water.lands + mapOf(water.of).still;
    const comes = king.comes as { at: number; ms: number };
    expect(Math.abs(full - (comes.at + comes.ms / 2))).toBeLessThan(120);
  });

  it("gives what stands or falls ground to stand on, as long as it is there", () => {
    const lies = (water: string, ms: number) =>
      Math.max(...mapOf(water).ground.map((s) => stripAt(s, ms).share));
    // A swell stands in thin water for as long as it stands; its end is its
    // beginning again.
    const [foot] = mapOf("shallows-swell").ground;
    for (const ms of [0, 700, 1599, 1601, 30_000])
      expect(lies("shallows-swell", ms), `swell, ${ms} ms`).toBe(1);
    expect(spanOfStrip(foot).to).toBe(Infinity);
    expect(stripAt(foot, 1600 * 5 + 400)).toEqual(stripAt(foot, 400));
    // A splash comes down in a puddle, which drains after its last drop.
    const [splash] = mapOf("shallows-fountain").clips;
    for (const { at } of splash.drawings.filter((d) => d.at >= 480))
      expect(lies("shallows-fountain", at), `splash, ${at} ms`).toBeGreaterThan(
        0.85,
      );
    const [puddle] = mapOf("shallows-fountain").ground;
    expect(spanOfStrip(puddle).to).toBeGreaterThan(splash.until!);
    expect(stripAt(puddle, 1e6).share).toBe(0);
  });
});
