/**
 * Has every scene's video in a vault the pictures its shots add up to?
 *   npx tsx scripts/series/episodes/ep2/film/check-vault.mts <vault>…
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { FPS } from "../../../engine/scene";
import { picturesIn } from "../../../video-frames";
import { scenes } from "../plan/scenes";
import { countOf } from "./frame-files";
import { videoOf } from "./scene-video";

let wrong = 0;
for (const vault of process.argv.slice(2))
  for (const scene of scenes()) {
    const file = resolve(vault, videoOf(scene.number));
    if (!existsSync(file)) continue;
    const has = picturesIn(file),
      planned = countOf(scene.shots, FPS);
    if (has !== planned) wrong += 1;
    console.log(
      `${has === planned ? "ok   " : "WRONG"} ${file}: ${has} pictures, ${(has / FPS).toFixed(2)} s; its shots add up to ${planned}`,
    );
  }
console.log(`${wrong} wrong`);
if (wrong) process.exitCode = 1;
