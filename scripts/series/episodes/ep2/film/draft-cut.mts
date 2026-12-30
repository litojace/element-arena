/**
 * The whole film small, with scene, shot and time in a corner, to judge its
 * story, places, pace and faces:
 *   npx tsx scripts/series/episodes/ep2/film/draft-cut.mts <out.mp4> <sound.wav> <work folder>[@fps]…
 * Each shot comes from the first folder that has it whole, at the film's own
 * pace or at as many pictures a second as said.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { FPS } from "../../../engine/scene";
import { scenes } from "../plan/scenes";
import { labelOf } from "../plan/shots";
import { clock } from "../plan/timed";
import { frameList, isThere } from "./frame-files";

const [out, sound, ...asked] = process.argv.slice(2);
if (!asked.length) throw new Error("Say the video, the sound and the folders");
const folders = asked.map((it) => {
  const [folder, fps = FPS] = it.split("@");
  return { work: resolve(folder), fps: Number(fps) };
});
const all = scenes(),
  shots = all.flatMap(({ shots }) =>
    shots.map((shot) => {
      const from = folders.find(({ work, fps }) => isThere(work, shot, fps));
      if (!from) throw new Error(`Shot ${labelOf(shot.number)} is nowhere`);
      return { shot, ...from };
    }),
  );
const SIZE = { w: 360, h: 640 },
  time = (s: number) => {
    const whole = Math.round(s * 100);
    return `0:${String(Math.floor(whole / 6000)).padStart(2, "0")}:${((whole % 6000) / 100).toFixed(2).padStart(5, "0")}`;
  };
/** A tenth of a second at a time, so that the clock runs. */
const TICK = 0.1;
const says = all.flatMap((scene) =>
  scene.shots.flatMap(({ number, at, lasts }) =>
    Array.from({ length: Math.ceil(lasts / TICK - 1e-6) }, (_, i) => {
      const from = at + i * TICK,
        to = Math.min(from + TICK, at + lasts);
      return `Dialogue: 0,${time(from)},${time(to)},Corner,,0,0,0,,SCENE ${scene.number} · SHOT ${labelOf(number)} · ${clock(from)}`;
    }),
  ),
);
const folder = mkdtempSync(join(tmpdir(), "draft-cut-"));
writeFileSync(join(folder, "frames.txt"), frameList(shots));
writeFileSync(
  join(folder, "corner.ass"),
  `[Script Info]
PlayResX: ${SIZE.w}
PlayResY: ${SIZE.h}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV
Style: Corner,DejaVu Sans Mono,13,&H00FFFFFF,&H00000000,1,1,2,0,1,10,10,10

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${says.join("\n")}
`,
);
execFileSync(
  "ffmpeg",
  [
    ...["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "frames.txt"],
    ...["-i", resolve(sound), "-r", String(FPS)],
    "-vf",
    `scale=${SIZE.w}:${SIZE.h}:flags=lanczos:in_range=full:out_range=tv,format=yuv420p,ass=corner.ass`,
    ...["-c:v", "libx264", "-crf", "23", "-preset", "slow"],
    ...["-c:a", "aac", "-b:a", "128k", "-shortest"],
    ...["-movflags", "+faststart", resolve(out)],
  ],
  { cwd: folder },
);
rmSync(folder, { recursive: true });
console.log(`${out}: ${shots.length} shots in ${all.length} scenes`);
