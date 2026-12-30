/**
 * Makes the video of a scene that is shown for a yes: its frames at full size,
 * in the vault, and beside it which code and plan it is of. After the yes
 * lock-scene.mts locks that very file.
 *   npx tsx scripts/series/episodes/ep2/film/show-scene.mts <scene> <work folder> <vault> [clip]
 * With the small clip the owner saw, the frames may be of older code: they have
 * to be that clip's pictures, and the commit told is the one that added it.
 * The vault is a checkout of the branch the locked videos are kept on.
 */
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { FPS } from "../../../engine/scene";
import { openStamps } from "../../../frame-stamps";
import { ROOT } from "../../../page";
import { writeShown } from "../../../scene-locks";
import { theScene } from "../plan/scenes";
import { labelOf } from "../plan/shots";
import { countOf, frameList, framesOf, isThere } from "./frame-files";
import { filmStamp } from "./film-stamp";
import { samePictures } from "./same-pictures";
import { planOf } from "./scene-lock";
import { sceneVideo } from "./scene-video";

const [number, folder, vault, clip] = process.argv.slice(2);
if (!vault) throw new Error("Say the scene, work folder and vault");
const scene = theScene(Number(number)),
  work = resolve(folder),
  git = (...asked: string[]) =>
    execFileSync("git", asked, { cwd: ROOT, encoding: "utf8" }).trim();
if (git("status", "--porcelain", "scripts/series"))
  throw new Error("Commit the code first: the scene names it");
const code = filmStamp(ROOT, FPS),
  stamps = openStamps(work),
  frames = countOf(scene.shots, FPS);
for (const shot of scene.shots) {
  const label = labelOf(shot.number);
  if (!isThere(work, shot, FPS))
    throw new Error(`Shot ${label} is not whole in ${work}`);
  if (!clip && framesOf(shot, FPS).some((it) => !stamps.isBy(it, code)))
    throw new Error(`Shot ${label} was filmed by other code: film it again`);
}
const list = frameList(scene.shots.map((shot) => ({ shot, work, fps: FPS })));
if (clip)
  console.log(
    `As in ${clip}: at most ${samePictures(list, frames, resolve(clip))} of 255 apart`,
  );
const video = `scene-${String(scene.number).padStart(2, "0")}.mp4`;
sceneVideo(list, frames, resolve(vault, video));
writeShown(resolve(vault), {
  ...{
    scene: scene.number,
    commit: clip
      ? git("log", "-1", "--format=%H", "--", resolve(clip))
      : git("rev-parse", "HEAD"),
  },
  ...{ video, frames, plan: planOf(scene) },
});
console.log(`Scene ${scene.number}, "${scene.name}", to be shown: ${video}`);
