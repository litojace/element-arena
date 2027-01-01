/**
 * Makes the video of a scene that is shown for a yes: its frames at full size,
 * in the vault, and beside it which code and plan it is of. After the yes
 * lock-scene.mts locks that very file.
 *   npx tsx scripts/series/episodes/ep2/film/show-scene.mts <scene> <work folder> <vault> [clip]
 * With the small clip the owner saw, the frames may be of older code: they have
 * to be that clip's pictures, and the commit told is the one that added it.
 * Shots its lock names as `opened` are new, by this code; the clip is then the
 * locked video, and the vault another folder: that video stays the scene until
 * the owner's yes.
 * The vault is a checkout of the branch the locked videos are kept on.
 */
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { FPS } from "../../../engine/scene";
import { openStamps } from "../../../frame-stamps";
import { ROOT } from "../../../page";
import { keepsShot, writeShown } from "../../../scene-locks";
import { theScene } from "../plan/scenes";
import { labelOf } from "../plan/shots";
import { countOf, frameList, framesOf, isThere } from "./frame-files";
import { filmStamp } from "./film-stamp";
import { changedPictures, samePictures } from "./same-pictures";
import { locksIn, planOf } from "./scene-lock";
import { sceneVideo, videoOf } from "./scene-video";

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
  frames = countOf(scene.shots, FPS),
  locks = locksIn(ROOT),
  opened = locks.find((it) => it.scene === scene.number)?.opened ?? [],
  /** Those that have to be the clip's pictures. */
  isKept = (shot: number) =>
    Boolean(clip) && (!opened.length || keepsShot(locks, scene.number, shot));
if (opened.length && !clip)
  throw new Error("Say the locked video: the other shots stay as they are");
for (const shot of scene.shots) {
  const label = labelOf(shot.number);
  if (!isThere(work, shot, FPS))
    throw new Error(`Shot ${label} is not whole in ${work}`);
  if (
    !isKept(shot.number) &&
    framesOf(shot, FPS).some((it) => !stamps.isBy(it, code))
  )
    throw new Error(`Shot ${label} was filmed by other code: film it again`);
}
const list = frameList(scene.shots.map((shot) => ({ shot, work, fps: FPS })));
let first = 0;
for (const shot of scene.shots) {
  const count = countOf([shot], FPS),
    label = labelOf(shot.number);
  if (clip) {
    const asked = [
      frameList([{ shot, work, fps: FPS }]),
      count,
      resolve(clip),
      { first, all: frames },
    ] as const;
    console.log(
      isKept(shot.number)
        ? `${label} as in ${clip}: at most ${samePictures(...asked)} of 255 apart`
        : `${label} filmed again: ${changedPictures(...asked)} of ${count} pictures changed`,
    );
  }
  first += count;
}
const video = videoOf(scene.number);
sceneVideo(list, frames, resolve(vault, video));
writeShown(resolve(vault), {
  ...{
    scene: scene.number,
    commit:
      clip && !opened.length
        ? git("log", "-1", "--format=%H", "--", resolve(clip))
        : git("rev-parse", "HEAD"),
  },
  ...{ video, frames, plan: planOf(scene) },
});
console.log(`Scene ${scene.number}, "${scene.name}", to be shown: ${video}`);
