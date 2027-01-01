/** A shot's frames out of a finished film file, or out of one scene's. */
import { execFile } from "node:child_process";
import { join } from "node:path";
import { promisify } from "node:util";
import {
  grayFrames,
  readsOnly,
  sizeOfVideo,
  type Stretch,
} from "../video-frames";
import { bareIn, noteBare, type Bare } from "./bare";
import type { FilmShot } from "./film-shot";
import { FRAMES, LOOK } from "./judge-frames";
import type { Lasting } from "./span";

export interface FilmFile {
  video: string;
  /** The film's second at which the file starts: a scene's own file. */
  starts: number;
}
type Named = Pick<FilmShot, "name" | "from" | "lasts">;

/** Which of the file's frames are that shot's. */
export function stretchOf(
  { from, lasts }: Lasting,
  starts: number,
  fps: number,
): Stretch {
  const first = Math.round((from - starts) * fps),
    after = Math.round((from - starts + lasts) * fps);
  return { first, count: after - first, fps };
}
const run = promisify(execFile);
/** Writes them small into `folder`; says where they are bare. */
export async function framesFromFile(
  { video, starts }: FilmFile,
  shot: Named,
  folder: string,
): Promise<Bare> {
  const { fps, ...size } = sizeOfVideo(video),
    its = stretchOf(shot, starts, fps),
    bare: Bare = {};
  if (its.first < 0)
    throw new Error(
      `Shot ${shot.name} starts at ${shot.from.toFixed(2)} s, before ${video} does (${starts} s)`,
    );
  await run("ffmpeg", [
    ...["-v", "error", ...readsOnly(video, its)],
    ...["-vf", `scale=${LOOK.wide}:${LOOK.high}:flags=area`, "-q:v", "3"],
    ...["-start_number", "0", join(folder, FRAMES)],
  ]);
  let frame = 0;
  for await (const gray of grayFrames(video, size, its))
    noteBare(bare, frame++, bareIn(gray, size));
  if (frame !== its.count)
    throw new Error(
      `Shot ${shot.name} has ${its.count} frames from frame ${its.first} on, ${video} has ${frame} of them: is it that cut?`,
    );
  return bare;
}
