// How loud a comic plays its sounds (owner, 31 Dec: "âm thanh tùm lum quá
// rối", then "chọn B nha"; docs/story-audio/direction.md): at most a few a
// comic, each on its rung, and nothing the page didn't ask for.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  COMIC_CUES,
  type ComicCue,
} from "../../apps/client/src/story/comic/cues";
import {
  RUNG_DB,
  TRIM_DB,
  rungGain,
  rungOf,
} from "../../apps/client/src/story/comic/cues/rungs";

const FILES = "apps/client/src/sounds/files";
const MEASURED: Record<string, { phone: number }> = Object.assign(
  {},
  ...readdirSync(FILES)
    .filter((f) => f.endsWith(".levels.json"))
    .map((f) => JSON.parse(readFileSync(`${FILES}/${f}`, "utf8"))),
);
const db = (gain: number) => 20 * Math.log10(gain);
const played = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({
      name: `${comic.id} ${page.id}`,
      cues: panelCues(panel),
      asked: panel.cues ?? [],
    })),
  ),
);
/** The "mm" and the finale's notes keep the levels the owner chose by ear. */
const onARung = (cue: ComicCue) =>
  ["note", "plot"].includes(rungOf(cue)) || !COMIC_CUES[cue].clear;

describe("a comic's sounds", () => {
  it("are only the ones its pages ask for: no page turns, no pops", () => {
    for (const { name, cues, asked } of played)
      expect(new Set(cues.map(([, cue]) => cue)), name).toEqual(
        new Set(asked.map((c) => c.cue)),
      );
  });

  it("each stand on their rung, measured", () => {
    const cues = new Set(played.flatMap((p) => p.cues.map(([, cue]) => cue)));
    expect(cues.size).toBeGreaterThan(50);
    for (const cue of [...cues].filter(onARung)) {
      const { recording, volume = 1 } = COMIC_CUES[cue];
      const level =
        MEASURED[recording].phone +
        db(SOUND_FILES[recording].gain * volume * rungGain(cue));
      expect(Math.abs(level - RUNG_DB[rungOf(cue)]), cue).toBeLessThan(0.2);
    }
  });

  it("have the Hum and the sour note at their rung, or further off, never over it", () => {
    for (const { name, cues } of played)
      for (const [, cue, volume] of cues)
        if (rungOf(cue) === "plot") expect(volume, name).toBeLessThanOrEqual(1);
  });

  it("trim no note the owner chose by ear, and nothing no comic plays", () => {
    const cues = new Set(played.flatMap((p) => p.cues.map(([, cue]) => cue)));
    for (const cue of Object.keys(TRIM_DB) as ComicCue[]) {
      expect(onARung(cue), cue).toBe(true);
      expect(cues.has(cue), cue).toBe(true);
    }
  });
});
