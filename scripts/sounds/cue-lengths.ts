/**
 * How long each cue of the story is heard, from its recordings (the longest
 * take), for the place to stay down under it: writes cues/heard-for.ts.
 * tests/unit/story-soundscapes.test.ts holds the table to the files.
 *
 *   npx tsx --import ./scripts/story-audio/asset-names.mjs scripts/sounds/cue-lengths.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  COMIC_CUES,
  type ComicCue,
} from "../../apps/client/src/story/comic/cues";
import { cueRecordings } from "../../apps/client/src/story/comic/cues/takes";
import { m4aSeconds } from "./m4a-seconds";

const OUT = "apps/client/src/story/comic/cues/heard-for.ts";
const rows = (Object.keys(COMIC_CUES) as ComicCue[]).sort().map((cue) => {
  const seconds = cueRecordings(cue).map((id) => m4aSeconds(id));
  return `  ${cue}: ${Math.round(Math.max(...seconds) * 100) * 10},`;
});
const [head] = readFileSync(OUT, "utf8").split("export const HEARD_MS");
writeFileSync(
  OUT,
  `${head}export const HEARD_MS: Readonly<Record<ComicCue, number>> = {\n${rows.join("\n")}\n};\n`,
);
console.log(`${rows.length} cues -> ${OUT}`);
