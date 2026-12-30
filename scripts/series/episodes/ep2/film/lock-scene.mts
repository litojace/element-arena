/**
 * Locks a scene after the owner's yes: joins its frames at full size into the
 * vault and writes its lock.
 *   npx tsx scripts/series/episodes/ep2/film/lock-scene.mts <scene> <work folder> <vault> <day of the yes>
 * The vault is a checkout of the branch the locked videos are kept on.
 */
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { FPS } from "../../../engine/scene";
import { openStamps } from "../../../frame-stamps";
import { ROOT } from "../../../page";
import { addLock } from "../../../scene-locks";
import { theScene } from "../plan/scenes";
import { labelOf } from "../plan/shots";
import { countOf, frameList, framesOf, isThere } from "./frame-files";
import { filmStamp } from "./film-stamp";
import { LOCKS, planOf } from "./scene-lock";
import { sceneVideo } from "./scene-video";

const [number, folder, vault, yes] = process.argv.slice(2);
if (!yes) throw new Error("Say the scene, work folder, vault and day");
const scene = theScene(Number(number)),
  work = resolve(folder),
  git = (...asked: string[]) =>
    execFileSync("git", asked, { cwd: ROOT, encoding: "utf8" }).trim();
if (git("status", "--porcelain", "scripts/series"))
  throw new Error("Commit the code first: the lock names it");
const code = filmStamp(ROOT, FPS),
  stamps = openStamps(work);
for (const shot of scene.shots) {
  const label = labelOf(shot.number);
  if (!isThere(work, shot, FPS))
    throw new Error(`Shot ${label} is not whole in ${work}`);
  if (framesOf(shot, FPS).some((it) => !stamps.isBy(it, code)))
    throw new Error(`Shot ${label} was filmed by other code: film it again`);
}
const frames = countOf(scene.shots, FPS),
  video = `scene-${String(scene.number).padStart(2, "0")}.mp4`;
sceneVideo(
  frameList(scene.shots.map((shot) => ({ shot, work, fps: FPS }))),
  frames,
  resolve(vault, video),
);
addLock(join(ROOT, LOCKS), resolve(vault), {
  ...{
    scene: scene.number,
    commit: git("rev-parse", "HEAD"),
    video,
    frames,
    yes,
  },
  plan: planOf(scene),
});
console.log(`Scene ${scene.number}, "${scene.name}", is locked: ${video}`);
