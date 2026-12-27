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
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { saveSheet } from "../champion-redesign/sheet";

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
/** The labels are English and Vietnamese: one face with both. */
const LABEL = "font:700 26px 'DejaVu Sans',sans-serif";

const ffmpeg = (...args: string[]) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);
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
  `<div class="pair">${(
    [
      ["TRƯỚC", before],
      ["SAU", after],
    ] as const
  )
    .map(
      ([label, clip]) =>
        `<div><b class="tag">${label} · ${at.toFixed(1)}s</b><img src="${frame(clip, at, label)}"></div>`,
    )
    .join("")}</div>`;

const STYLE = `
  main{padding:20px;width:1960px;background:#f4ecd8;color:#1b1420}
  h1{${LABEL};font-size:38px;margin:0 0 16px} h2{${LABEL};font-size:30px;margin:26px 0 10px}
  .pair{display:flex;gap:12px;margin-bottom:10px} .pair>div{flex:1}
  .pair img{display:block;width:100%}
  .tag{${LABEL};font-size:22px} p{${LABEL};font-weight:400;margin:6px 0;line-height:1.4}`;

/** The sheet as a JPEG: a tenth of the PNG, and as clear. */
async function saveJpeg(name: string, body: string) {
  const png = join(frames, `${name}.png`);
  await saveSheet(png, body, STYLE);
  ffmpeg("-i", png, "-q:v", "3", resolve(out!, `${name}.jpg`));
}

for (let i = 0; i < pages.length; i += PAGES_A_SHEET)
  await saveJpeg(
    `pages-${i / PAGES_A_SHEET + 1}`,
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
