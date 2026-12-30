/**
 * Locks a scene after the owner's yes: the video show-scene.mts made of it.
 *   npx tsx scripts/series/episodes/ep2/film/lock-scene.mts <scene> <vault> <day of the yes>
 */
import { join, resolve } from "node:path";
import { ROOT } from "../../../page";
import { addLock } from "../../../scene-locks";
import { LOCKS } from "./scene-lock";

const [number, vault, yes] = process.argv.slice(2);
if (!yes) throw new Error("Say the scene, vault and day");
const { scene, video } = addLock(
  join(ROOT, LOCKS),
  resolve(vault),
  Number(number),
  yes,
);
console.log(`Scene ${scene} is locked: ${video}`);
