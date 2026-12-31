/**
 * A comic scene's faces before and after, from its two clips
 * (scripts/comic-clip/), for the owner to judge: a sheet a few pages long
 * with both side by side at each page's moments and why each face, and the
 * two clips played one over the other.
 *
 *   npx tsx scripts/story-faces/before-after.ts <before.mp4> <after.mp4> \
 *     <notes.json> <out folder>
 *
 * The notes: { title, pages: [{ name, at: [seconds…], faces: [[who, why]…] }] }.
 */
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { ffmpeg, pair, saveSheetJpeg } from "./sheet-jpeg";

interface Notes {
  title: string;
  pages: { name: string; at: number[]; faces: [string, string][] }[];
}

const [before, after, notesFile, out] = process.argv.slice(2);
if (!before || !after || !notesFile || !out)
  throw new Error(
    "before-after: <before.mp4> <after.mp4> <notes.json> <out folder>",
  );
const { title, pages } = JSON.parse(readFileSync(notesFile, "utf8")) as Notes;

/** The comic's page in the clip, without the player's bars (of its height). */
const PAGE = { top: 0.15, height: 0.69 };
const PAGES_A_SHEET = 5;
const frames = mkdtempSync(join(tmpdir(), "before-after-"));

const frame = (clip: string, at: number, name: string) => {
  const file = join(frames, `${name}-${at}.jpg`);
  ffmpeg(
    ...["-ss", String(at), "-i", clip, "-frames:v", "1", "-q:v", "2"],
    ...["-vf", `crop=iw:ih*${PAGE.height}:0:ih*${PAGE.top}`, file],
  );
  return `data:image/jpeg;base64,${readFileSync(file).toString("base64")}`;
};

const moment = (at: number) =>
  pair(at, frame(before, at, "before"), frame(after, at, "after"));

for (let i = 0; i < pages.length; i += PAGES_A_SHEET)
  await saveSheetJpeg(
    resolve(out, `pages-${i / PAGES_A_SHEET + 1}.jpg`),
    `<h1>${title}</h1>` +
      pages
        .slice(i, i + PAGES_A_SHEET)
        .map(
          ({ name, at, faces }, k) =>
            `<h2>Trang ${i + k + 1}: ${name}</h2>${at.map(moment).join("")}` +
            faces.map(([who, why]) => `<p><b>${who}</b>: ${why}</p>`).join(""),
        )
        .join(""),
  );

const label = (words: string) =>
  `crop=iw:trunc(ih*${PAGE.height}/2)*2:0:ih*${PAGE.top},scale=1280:-2,drawtext=text='${words}':font='DejaVu Sans Bold':fontsize=30:fontcolor=white:borderw=4:bordercolor=black:x=18:y=14`;
ffmpeg(
  ...["-i", before, "-i", after, "-filter_complex"],
  `[0:v]${label("TRƯỚC")}[a];[1:v]${label("SAU")}[b];[a][b]vstack[v]`,
  ...["-map", "[v]", "-map", "1:a?", "-c:v", "libx264", "-crf", "22"],
  ...["-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart"],
  resolve(out, "before-after.mp4"),
);
