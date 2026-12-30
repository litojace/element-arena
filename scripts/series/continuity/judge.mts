/**
 * Judges frames once more that a check-middles.mts has drawn, without drawing
 * them (judge-frames.ts):
 *   npx tsx scripts/series/continuity/judge.mts <folder> [shot…]
 */
import { readdirSync } from "node:fs";
import { judged } from "./judge-frames";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say the folder with the frames");
for (const shot of asked.length ? asked : readdirSync(folder).sort())
  console.log(await judged(folder, shot));
