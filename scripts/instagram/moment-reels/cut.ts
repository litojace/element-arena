/**
 * Finishes a Reel (README.md here): the drawn frames (draw.ts) and the sound
 * (sound.spec.ts), levelled, to OUT/<reel>-<store>.mp4, and its cover beside
 * it. Prints what a post needs: length, size and md5.
 *
 * With its narrator where the Reel has one (voice.ts), unless `plain` asks for
 * the same film without: <reel>-<store>-plain.mp4.
 *
 *   npx tsx scripts/instagram/moment-reels/cut.ts <reel> [instagram|tiktok] [plain]
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { levelled, truePeak } from "../level";
import { probe, run } from "../reel-page";
import { shownFrames } from "./edit-list";
import { secondsOf } from "./overlay";
import { FPS, OUT } from "./plan";
import { reelOf } from "./reels";
import { withVoice } from "./voice";

/** The peaks' ceiling going into AAC, and the highest a finished film may have
 * (dBFS): coding raises them by over 1 dB. */
const PEAK = { asked: -2.5, highest: -1 };

const [name, store = "instagram", how] = process.argv.slice(2);
if (how && how !== "plain")
  throw new Error(`cut: "${how}" is not a way to cut, only "plain"`);
const reel = reelOf(name);
const total = secondsOf(reel);
const game = `${OUT}/sound/${name}.wav`;
const file = `${OUT}/${name}-${store}${how ? "-plain" : ""}.mp4`;
const wav =
  reel.voice && !how
    ? withVoice(game, reel.voice, total, file.replace(/\.mp4$/, ".wav"))
    : game;
// prettier-ignore
run("ffmpeg", [
  "-v", "error", "-y", "-i", `${OUT}/raw/${name}-${store}.mp4`, "-i", wav,
  "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
  "-af", levelled(wav, total, PEAK.asked),
  "-c:v", "libx264", "-profile:v", "high", "-preset", "slow", "-crf", "17",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
  "-r", String(FPS), "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
  "-t", total.toFixed(3), "-movflags", "+faststart", "-bitexact", file,
]);
// prettier-ignore
run("ffmpeg", ["-v", "error", "-y", "-i", file, "-frames:v", "1", "-q:v", "2", file.replace(/\.mp4$/, "-cover.jpg")]);
const { streams, format } = probe(file);
const [video] = streams;
if (Math.abs(Number(format.duration) - total) > 0.1)
  throw new Error(`cut: ${file} lasts ${format.duration} s, not ${total}`);
const peak = truePeak(file);
if (peak > PEAK.highest)
  throw new Error(`cut: ${file} peaks at ${peak} dBFS, over ${PEAK.highest}`);
const bytes = readFileSync(file);
console.log(
  `${file}: ${Number(format.duration).toFixed(2)} s, ${shownFrames(reel.edit).length} frames, ${video.width}x${video.height}, ${(bytes.length / 1e6).toFixed(1)} MB, md5 ${createHash("md5").update(bytes).digest("hex")}`,
);
