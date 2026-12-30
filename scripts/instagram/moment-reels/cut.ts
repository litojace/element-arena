/**
 * Finishes a Reel (README.md here): the drawn frames (draw.ts) and the sound
 * (sound.spec.ts), levelled, to OUT/<reel>-<store>.mp4, and its cover beside
 * it. Prints what a post needs: length, size and md5.
 *
 *   npx tsx scripts/instagram/moment-reels/cut.ts <reel> [instagram|tiktok]
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { levelled } from "../level";
import { probe, run } from "../reel-page";
import { shownFrames } from "./edit-list";
import { secondsOf } from "./overlay";
import { FPS, OUT } from "./plan";
import { reelOf } from "./reels";

const [name, store = "instagram"] = process.argv.slice(2);
const reel = reelOf(name);
const total = secondsOf(reel);
const wav = `${OUT}/sound/${name}.wav`;
const file = `${OUT}/${name}-${store}.mp4`;
// prettier-ignore
run("ffmpeg", [
  "-v", "error", "-y", "-i", `${OUT}/raw/${name}-${store}.mp4`, "-i", wav,
  "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
  "-af", levelled(wav, total),
  "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "17",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
  "-r", String(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
  "-t", total.toFixed(3), "-movflags", "+faststart", "-bitexact", file,
]);
// prettier-ignore
run("ffmpeg", ["-v", "error", "-y", "-i", file, "-frames:v", "1", "-q:v", "2", `${OUT}/${name}-${store}-cover.jpg`]);
const { streams, format } = probe(file);
const [video] = streams;
if (Math.abs(Number(format.duration) - total) > 0.1)
  throw new Error(`cut: ${file} lasts ${format.duration} s, not ${total}`);
const bytes = readFileSync(file);
console.log(
  `${file}: ${Number(format.duration).toFixed(2)} s, ${shownFrames(reel.edit).length} frames, ${video.width}x${video.height}, ${(bytes.length / 1e6).toFixed(1)} MB, md5 ${createHash("md5").update(bytes).digest("hex")}`,
);
