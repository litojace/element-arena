/** How far a scene's full-size frames are from the pictures of a clip: of one
 *  the owner saw none may differ, of a shot filmed again at least one has to. */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FPS } from "../../../engine/scene";
import { picturesIn } from "../../../video-frames";
import { eachOnce } from "./scene-video";

/** As wide as the clips are, and the squares in which two pictures are
 *  compared: a paw that moved fills one. */
const CLIP = "720:-2",
  SQUARES = "45:80",
  /** Of 255, a square's mean difference that comes from the clip's packing. */
  PACKING = 6,
  /** What kept pictures measure at the most; a thin line that changed is over. */
  UNCHANGED = 2;
const differs = /YMAX=([\d.]+)/g;

/** Where in the clip the frames are: from its `first` on, of `all`. */
interface InClip {
  first?: number;
  all?: number;
}

/** For each picture, the mean difference in its worst square, of 255. `frames`
 *  as `frameList` tells them. */
function picturesApart(
  frames: string,
  count: number,
  clip: string,
  { first = 0, all: inClip = count }: InClip = {},
): number[] {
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
    seen = picturesIn(clip);
  if (all.length !== count || seen !== inClip)
    throw new Error(`${clip} has ${seen} pictures, the scene ${inClip}`);
  return all;
}

/** Throws at a picture that is not the clip's, and says how much the worst one
 *  differs. */
export function samePictures(
  frames: string,
  count: number,
  clip: string,
  where: InClip = {},
) {
  const apart = picturesApart(frames, count, clip, where),
    worst = Math.max(...apart);
  if (worst > PACKING)
    throw new Error(
      `Picture ${(where.first ?? 0) + apart.findIndex((it) => it > PACKING)} is not the one in ${clip}: ${worst} of 255 apart at the worst`,
    );
  return worst;
}

/** How many pictures of a shot filmed again are not the clip's. Throws at none:
 *  the work folder then holds the old pictures (episode 2's scene 1 was shown
 *  that way). */
export function changedPictures(
  frames: string,
  count: number,
  clip: string,
  where: InClip = {},
) {
  const apart = picturesApart(frames, count, clip, where),
    changed = apart.filter((it) => it > UNCHANGED).length;
  if (!changed)
    throw new Error(
      `No picture of ${clip} from ${where.first ?? 0} on has changed: at most ${Math.max(...apart)} of 255 apart. Are these the new frames?`,
    );
  return changed;
}
