/**
 * Every line of an episode and the words it says, for align_takes.py:
 *   npx tsx scripts/series/voices/lines-of.mts ep1 > <lines.json>
 * A cry has no words in the film: `takes/cries.json` says what its mouth does,
 * as a word of pronounce.py's own.
 */
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Episode } from "../engine/episode";

const name = process.argv[2];
if (!name) throw new Error("Say which episode: ep1");
const folder = fileURLToPath(new URL(`../episodes/${name}/`, import.meta.url));
const module = (await import(`${folder}episode.ts`)) as Record<string, unknown>;
const episode = Object.values(module).find(
  (it): it is Episode => typeof it === "object" && !!it && "script" in it,
);
if (!episode) throw new Error(`${folder}episode.ts exports no episode`);
const cries: Record<string, string> = existsSync(`${folder}takes/cries.json`)
  ? JSON.parse(readFileSync(`${folder}takes/cries.json`, "utf8"))
  : {};
const said = [...episode.script.lines, ...episode.script.screams].map(
  ({ id, text }) => [id, cries[id] ?? text] as const,
);
const silent = said.find(([, text]) => !text.trim());
if (silent)
  throw new Error(`"${silent[0]}" has no words: name it in takes/cries.json`);
console.log(JSON.stringify(Object.fromEntries(said), null, 2));
