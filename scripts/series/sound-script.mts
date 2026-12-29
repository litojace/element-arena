/**
 * Writes the episode's sound script from its scenes:
 *   npx tsx scripts/series/sound-script.mts
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { format } from "prettier";
import { episode1SoundScript } from "./episodes/ep1/sound-script";

const out = fileURLToPath(
  new URL("../../docs/series/episode-1-sound-script.md", import.meta.url),
);
writeFileSync(out, await format(episode1SoundScript(), { parser: "markdown" }));
console.log(out);
