/**
 * Locks a scene after the owner's yes: the video show-scene.mts made of it.
 * Without the day it is written down as passed, waiting for the owner.
 *   npx tsx scripts/series/episodes/ep2/film/lock-scene.mts <scene> <vault> [day of the yes]
 */
import { join, resolve } from "node:path";
import { ROOT } from "../../../page";
import { addLock } from "../../../scene-locks";
import { LOCKS } from "./scene-lock";

const [number, vault, yes] = process.argv.slice(2);
if (!vault) throw new Error("Say the scene and vault");
const { scene, video } = addLock(
  join(ROOT, LOCKS),
  resolve(vault),
  Number(number),
  yes,
);
console.log(
  `Scene ${scene} ${yes ? "is locked" : "waits for the owner's yes"}: ${video}`,
);
