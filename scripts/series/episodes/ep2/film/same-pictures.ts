/** Whether a scene's full-size frames are the pictures of the small clip the
 *  owner saw: the same number, and none that differs anywhere. */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FPS } from "../../../engine/scene";
import { eachOnce } from "./scene-video";

/** As wide as the clips are, and the squares in which two pictures are
 *  compared: a paw that moved fills one. */
const CLIP = "720:-2",
  SQUARES = "45:80",
  /** Of 255, a square's mean difference that comes from the clip's packing. */
  PACKING = 6;
const differs = /YMAX=([\d.]+)/g;

/** `frames` as `frameList` tells them. Throws at a picture that differs, and
 *  says how much the worst one does. The clip is of `all` pictures; these
 *  begin at its `first`. */
export function samePictures(
  frames: string,
  count: number,
  clip: string,
  { first = 0, all: inClip = count } = {},
) {
  const folder = mkdtempSync(join(tmpdir(), "same-pictures-")),
    list = join(folder, "frames.txt");
  writeFileSync(list, frames);
  const told = execFileSync(
    "ffmpeg",
    [
      ...["-v", "error", "-f", "concat", "-safe", "0", "-i", list, "-i", clip],
      "-filter_complex",
      `[0:v]scale=${CLIP}:flags=lanczos:in_range=full:out_range=tv,format=yuv420p,${eachOnce(FPS)}[ours];` +
        `[1:v]scale=${CLIP}:flags=lanczos,${eachOnce(FPS)},trim=start_frame=${first},setpts=PTS-STARTPTS[seen];` +
        `[ours][seen]blend=all_mode=difference:eof_action=endall,format=gray,scale=${SQUARES}:flags=area,` +
        "signalstats,metadata=print:key=lavfi.signalstats.YMAX:file=-",
      ...["-r", String(FPS), "-f", "null", "-"],
    ],
    { encoding: "utf8", maxBuffer: 1 << 26 },
  );
  rmSync(folder, { recursive: true });
  const all = [...told.matchAll(differs)].map(([, much]) => Number(much)),
    seen = Number(
      execFileSync("ffprobe", [
        ...["-v", "error", "-select_streams", "v", "-count_frames"],
        ...["-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", clip],
      ]),
    );
  if (all.length !== count || seen !== inClip)
    throw new Error(`${clip} has ${seen} pictures, the scene ${inClip}`);
  const worst = Math.max(...all);
  if (worst > PACKING)
    throw new Error(
      `Picture ${first + all.findIndex((it) => it > PACKING)} is not the one in ${clip}: ${worst} of 255 apart at the worst`,
    );
  return worst;
}
