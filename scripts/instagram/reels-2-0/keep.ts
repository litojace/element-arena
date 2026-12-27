/**
 * Saves a finished Reel's fights and the sound of its film, for retake.ts, to
 * <folder>/<reel>/ (README.md here, "Filming a take again"): OUT/ is on this
 * machine alone.
 *
 *   npx tsx scripts/instagram/reels-2-0/keep.ts <reel> <film.mp4> <folder>
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { run } from "../reel-page";
import { KEPT, fightsOf } from "./kept";
import { OUT } from "./plan";

const [name, film, into] = process.argv.slice(2);
if (!name || !film || !into)
  throw new Error("keep: which Reel, its film, and the folder to save to?");
const folder = `${into}/${name}`;
mkdirSync(folder, { recursive: true });
const fights = fightsOf(name);
for (const fight of fights)
  for (const part of KEPT) {
    const file = `${fight}${part}.json`;
    writeFileSync(
      `${folder}/${file}.gz`,
      gzipSync(readFileSync(`${OUT}/dumps/${file}`), { level: 9 }),
    );
  }
// prettier-ignore
run("ffmpeg", ["-v", "error", "-y", "-i", film, "-map", "0:a", "-c", "copy", `${folder}/${name}-kept.m4a`]);
console.log(`keep: ${fights.join(", ")} and the sound, in ${folder}`);
