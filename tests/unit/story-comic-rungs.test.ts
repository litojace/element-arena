// How loud a comic plays its sounds (owner, 31 Dec: "âm thanh tùm lum quá
// rối"; docs/story-audio/direction.md): at most a few a
// comic, each on its rung, and nothing the page didn't ask for.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";
import {
  POP_APART_MS,
  panelCues,
} from "../../apps/client/src/story/comic/comic-cues";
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
      bubbles: (panel.bubbles ?? []).map((b) => b.at ?? 0),
    })),
  ),
);
/** The plot's notes keep the levels the owner chose by ear, the bubbles' pop
 *  its own. */
const onARung = (cue: ComicCue) =>
  cue === "keeperNote" || (cue !== "pop" && !COMIC_CUES[cue].clear);

describe("a comic's sounds", () => {
  it("are only the ones its pages ask for, and its bubbles' pops: no page turns", () => {
    for (const { name, cues, asked } of played)
      expect(
        new Set(cues.map(([, cue]) => cue).filter((cue) => cue !== "pop")),
        name,
      ).toEqual(new Set(asked.map((c) => c.cue)));
  });

  it("pop once a bubble, never over a sound of the page or a note still ringing", () => {
    let pops = 0,
      quiet = 0;
    for (const { name, cues, bubbles } of played) {
      const popped = cues.filter(([, cue]) => cue === "pop").map(([at]) => at);
      const own = cues.filter(([, cue]) => cue !== "pop");
      pops += popped.length;
      quiet += bubbles.length - popped.length;
      for (const at of bubbles) {
        const covers = own.some(
          ([start, cue]) =>
            at > start - POP_APART_MS &&
            at < start + Math.max(POP_APART_MS, COMIC_CUES[cue].clear ?? 0),
        );
        expect(popped.includes(at), `${name} at ${at}`).toBe(!covers);
      }
    }
    expect(pops).toBeGreaterThan(0);
    expect(quiet).toBeGreaterThan(0);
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

  it("trim no note the owner chose by ear, and nothing no comic plays", () => {
    const cues = new Set(played.flatMap((p) => p.cues.map(([, cue]) => cue)));
    for (const cue of Object.keys(TRIM_DB) as ComicCue[]) {
      expect(onARung(cue), cue).toBe(true);
      expect(cues.has(cue), cue).toBe(true);
    }
  });
});
