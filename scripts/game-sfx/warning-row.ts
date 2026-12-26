/**
 * A boss's warnings alone, in a row: first by number only, to tell them
 * apart by ear, then again in the same order with the boss on screen and
 * each one's name.
 *
 *   npx tsx scripts/game-sfx/warning-row.ts <dump.json> <film.mp4> <new.wav> <out.mp4>
 *
 * The dump is scenes.ts's (its `warnings` say when each starts and lands),
 * the film and the sound record.spec.ts's and play-match.spec.ts's of it.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { drawCaptions } from "../skill-sfx/captions";
import type { FilmedSkill } from "../skill-sfx/kit-dump";

const [dumpFile, film, sound, out] = process.argv.slice(2);
if (!out)
  throw new Error("warning-row.ts <dump.json> <film.mp4> <new.wav> <out.mp4>");
/** Quiet between two warnings (s), and before the names come. */
const GAP = 0.8;
/** Poster's ink, cream and gold (docs/ui-themes.md). */
const INK = "0x0d0b0a",
  CREAM = "#f6ead0",
  GOLD = "#ffc629";

const { warnings, skills } = JSON.parse(readFileSync(dumpFile, "utf8")) as {
  warnings: { attack: string; from: number; at: number }[];
  skills: FilmedSkill[];
};
const nameOf = (attack: string) =>
  skills.find((s) => s.id === attack)?.name ?? attack;
// The slam that knocks you down is a second one: each warning once.
const row = warnings.filter(
  (w, i) => warnings.findIndex((o) => o.attack === w.attack) === i,
);
const [width, height] = execFileSync(
  "ffprobe",
  [
    ...["-v", "error", "-select_streams", "v:0"],
    ...["-show_entries", "stream=width,height", "-of", "csv=p=0", film],
  ],
  { encoding: "utf8" },
)
  .trim()
  .split(",")
  .map(Number);
const parts = [false, true].flatMap((named) =>
  row.map((w, i) => ({
    ...w,
    named,
    caption: {
      title: named ? nameOf(w.attack) : String(i + 1),
      label: named ? `Warning ${i + 1}` : "Which one is it?",
      colour: named ? GOLD : CREAM,
    },
  })),
);
const folder = mkdtempSync(join(tmpdir(), "warning-row-"));
try {
  const captions = await drawCaptions(
    parts.map((p) => p.caption),
    { width, height },
    folder,
  );
  const chains = parts.map(({ from, at, named }, i) => {
    const length = (at - from + GAP).toFixed(3);
    // The picture holds still in the gap; the sound stops at the blow.
    const picture = named
      ? `[0:v]trim=${from}:${at},setpts=PTS-STARTPTS,fps=30,tpad=stop_mode=clone:stop_duration=${GAP}`
      : `color=${INK}:s=${width}x${height}:r=30:d=${length}`;
    return (
      `${picture},format=yuv420p,setsar=1[f${i}];[f${i}][${2 + i}:v]overlay,trim=duration=${length}[v${i}];` +
      `[1:a]atrim=${from}:${at},asetpts=PTS-STARTPTS,afade=t=out:st=${at - from - 0.02}:d=0.02,apad,atrim=duration=${length}[a${i}]`
    );
  });
  const joins = parts.map((_, i) => `[v${i}][a${i}]`).join("");
  execFileSync(
    "ffmpeg",
    [
      ...["-y", "-loglevel", "error", "-i", film, "-i", sound],
      ...captions.flatMap((path) => ["-i", path]),
      "-filter_complex",
      `${chains.join(";")};${joins}concat=n=${parts.length}:v=1:a=1[v][a]`,
      ...["-map", "[v]", "-map", "[a]"],
      ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "21"],
      ...["-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out],
    ],
    { stdio: "inherit" },
  );
} finally {
  rmSync(folder, { recursive: true });
}
console.log(out, row.map((w) => nameOf(w.attack)).join(", "));
