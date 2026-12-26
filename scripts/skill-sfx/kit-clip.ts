/**
 * The clip the owner judges a champion's skill sounds by: each skill twice,
 * first with today's sound, then with the new one, its name on screen.
 *
 *   npx tsx scripts/skill-sfx/kit-clip.ts <dump.json> <film.mp4> <sound folder> <out.mp4>
 *
 * The dump is kit-dump.ts's, the film scripts/pvp-video/record.spec.ts's of
 * it, and the folder holds play-match.spec.ts's today.wav and new.wav: all
 * three start at the same moment, so a cut takes the same seconds of each.
 * WHOLE=1 (a match): the whole film once, with the new sounds.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { drawCaptions } from "./captions";
import type { FilmedSkill } from "./kit-dump";

/** Poster's cream and gold (docs/ui-themes.md). */
const VERSIONS = [
  { file: "today.wav", label: "TODAY", colour: "#f6ead0" },
  { file: "new.wav", label: "NEW", colour: "#ffc629" },
];

const [dumpFile, film, sounds, out] = process.argv.slice(2);
if (!out)
  throw new Error(
    "kit-clip.ts <dump.json> <film.mp4> <sound folder> <out.mp4>",
  );
const ffmpeg = (args: string[]) =>
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args], {
    stdio: "inherit",
  });
const ENCODE = [
  ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "21"],
  ...["-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"],
];
/** The film's size in pixels. */
const filmSize = () => {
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
  return { width, height };
};

if (process.env.WHOLE)
  ffmpeg([
    ...["-i", film, "-i", join(sounds, "new.wav")],
    ...["-map", "0:v", "-map", "1:a", "-shortest", ...ENCODE, out],
  ]);
else {
  const skills: FilmedSkill[] = JSON.parse(
    readFileSync(dumpFile, "utf8"),
  ).skills;
  const parts = skills.flatMap((skill) =>
    VERSIONS.map((version, v) => ({ ...skill, ...version, sound: v + 1 })),
  );
  const folder = mkdtempSync(join(tmpdir(), "kit-clip-"));
  try {
    const captions = await drawCaptions(
      parts.map(({ name, label, colour }) => ({ title: name, label, colour })),
      filmSize(),
      folder,
    );
    const firstCaption = 1 + VERSIONS.length;
    const chains = parts.map(
      ({ from, to, sound }, i) =>
        `[0:v]trim=${from}:${to},setpts=PTS-STARTPTS[f${i}];` +
        `[f${i}][${firstCaption + i}:v]overlay[v${i}];` +
        `[${sound}:a]atrim=${from}:${to},asetpts=PTS-STARTPTS[a${i}]`,
    );
    const joins = parts.map((_, i) => `[v${i}][a${i}]`).join("");
    ffmpeg([
      ...["-i", film],
      ...VERSIONS.flatMap(({ file }) => ["-i", join(sounds, file)]),
      ...captions.flatMap((path) => ["-i", path]),
      "-filter_complex",
      `${chains.join(";")};${joins}concat=n=${parts.length}:v=1:a=1[v][a]`,
      ...["-map", "[v]", "-map", "[a]", ...ENCODE, out],
    ]);
  } finally {
    rmSync(folder, { recursive: true });
  }
}
console.log(out);
