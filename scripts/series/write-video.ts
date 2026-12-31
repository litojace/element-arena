/** Joins filmed frames with their sound into the video. */
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { FPS } from "./engine/scene";
import { TO_VIDEO } from "./video-levels";

/** The video's share of a file that stays well under 50 MB, bits a second. */
const FILE_BITS = 45e6 * 8,
  SOUND_BITS = 192_000;

/** The frames `first` to `end` in the work folder, with that much of its sound. */
export function writeVideo(
  work: string,
  { first, end, out }: { first: number; end: number; out: string },
) {
  const seconds = (end - first) / FPS;
  const videoBits = Math.min(9e6, FILE_BITS / seconds - SOUND_BITS);
  const passes = join(work, "passes");
  /** Twice over the frames: once to weigh them, once to write them. */
  const encode = (pass: 1 | 2) =>
    execFileSync("ffmpeg", [
      ...["-v", "error", "-y"],
      ...["-framerate", String(FPS), "-start_number", String(first)],
      ...["-i", join(work, "frames", "%05d.jpg")],
      ...(pass === 2
        ? ["-ss", String(first / FPS), "-i", join(work, "sound.wav")]
        : []),
      ...["-frames:v", String(end - first)],
      ...["-vf", TO_VIDEO],
      ...["-c:v", "libx264", "-preset", "slow", "-tune", "animation"],
      ...["-b:v", String(Math.round(videoBits))],
      ...["-pass", String(pass), "-passlogfile", passes],
      ...[
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
      ],
      ...(pass === 1
        ? ["-f", "null", "-"]
        : [
            ...[
              "-c:a",
              "aac",
              "-b:a",
              String(SOUND_BITS),
              "-t",
              String(seconds),
            ],
            ...["-movflags", "+faststart", out],
          ]),
    ]);
  encode(1);
  encode(2);
}
