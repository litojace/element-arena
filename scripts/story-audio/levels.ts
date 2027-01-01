/**
 * How loud every sound a comic plays is, and with `trims` what brings each
 * cue to its rung (story/comic/cues/rungs.ts), to paste there. Loudest 50 ms
 * in a phone's range at the default sliders, from the measured recordings
 * (sounds/files/*.levels.json).
 *
 *     npx tsx --import ./scripts/story-audio/asset-names.mjs scripts/story-audio/levels.ts
 */
import { readFileSync, readdirSync } from "node:fs";
import { SOUND_FILES } from "../../apps/client/src/sounds/sound-files";
import { panelCues } from "../../apps/client/src/story/comic/comic-cues";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  COMIC_CUES,
  type ComicCue,
} from "../../apps/client/src/story/comic/cues";
import {
  RUNG_DB,
  rungGain,
  rungOf,
} from "../../apps/client/src/story/comic/cues/rungs";

const DIR = "apps/client/src/sounds/files";
const MEASURED: Record<string, { phone: number }> = Object.assign(
  {},
  ...readdirSync(DIR)
    .filter((f) => f.endsWith(".levels.json"))
    .map((f) => JSON.parse(readFileSync(`${DIR}/${f}`, "utf8"))),
);
const db = (gain: number) => 20 * Math.log10(gain);
/** A cue's own level, before a comic's trim. */
const ownLevel = (cue: ComicCue) => {
  const { recording, volume = 1 } = COMIC_CUES[cue];
  return MEASURED[recording].phone + db(SOUND_FILES[recording].gain * volume);
};
const rows = new Map<ComicCue, string[]>();
for (const comic of COMICS)
  for (const page of comic.pages)
    for (const panel of page.panels)
      for (const [, cue, volume] of panelCues(panel)) {
        const level = ownLevel(cue) + db(rungGain(cue) * volume);
        const use = `${comic.id} ${page.id} ${level.toFixed(0)}`;
        rows.set(cue, [...(rows.get(cue) ?? []), use]);
      }
if (process.argv.includes("trims")) {
  for (const cue of [...rows.keys()].sort())
    if (
      rungOf(cue) === "note" ||
      (cue !== "bubblePop" && !COMIC_CUES[cue].clear)
    )
      console.log(
        `  ${cue}: ${(RUNG_DB[rungOf(cue)] - ownLevel(cue)).toFixed(1)},`,
      );
} else
  for (const [cue, uses] of [...rows].sort((a, b) => b[1].length - a[1].length))
    console.log(`${cue} (${uses.length}): ${uses.join(" | ")}`);
