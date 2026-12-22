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
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { FilmedSkill } from "./kit-dump";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const FONT = join(
  ROOT,
  "apps/client/public/assets/fonts/anton-latin-400-normal.woff2",
);
/** Poster's cream and gold on its ink (docs/ui-themes.md). */
const INK = "0x0d0b0a",
  CREAM = "0xf6ead0",
  GOLD = "0xffc629";
const VERSIONS = [
  { file: "today.wav", label: "TODAY", colour: CREAM },
  { file: "new.wav", label: "NEW", colour: GOLD },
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
/** A line of words on its own ink block. */
const words = (text: string, y: number, size: number, colour: string) =>
  `drawtext=fontfile=${FONT}:text='${text.replace(/'/g, "\u2019")}':fontsize=${size}:fontcolor=${colour}:x=56:y=${y}:box=1:boxcolor=${INK}:boxborderw=14|22`;

if (process.env.WHOLE)
  ffmpeg([
    ...["-i", film, "-i", join(sounds, "new.wav")],
    ...["-map", "0:v", "-map", "1:a", "-shortest", ...ENCODE, out],
  ]);
else {
  const skills: FilmedSkill[] = JSON.parse(
    readFileSync(dumpFile, "utf8"),
  ).skills;
  const chains: string[] = [],
    joins: string[] = [];
  for (const { name, from, to } of skills)
    VERSIONS.forEach(({ label, colour }, v) => {
      const i = joins.length;
      chains.push(
        `[0:v]trim=${from}:${to},setpts=PTS-STARTPTS,${words(name.toUpperCase(), 700, 64, CREAM)},${words(label, 800, 40, colour)}[v${i}]`,
        `[${v + 1}:a]atrim=${from}:${to},asetpts=PTS-STARTPTS[a${i}]`,
      );
      joins.push(`[v${i}][a${i}]`);
    });
  ffmpeg([
    ...["-i", film],
    ...VERSIONS.flatMap(({ file }) => ["-i", join(sounds, file)]),
    "-filter_complex",
    `${chains.join(";")};${joins.join("")}concat=n=${joins.length}:v=1:a=1[v][a]`,
    ...["-map", "[v]", "-map", "[a]", ...ENCODE, out],
  ]);
}
console.log(out);
