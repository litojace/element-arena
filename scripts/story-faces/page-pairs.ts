/**
 * Every page of a chapter before and after its faces, side by side, with the
 * face each figure wears: the pictures from scripts/comic-clip/page-moments.
 *
 *   npx tsx scripts/story-faces/page-pairs.ts <before folder> <after folder> \
 *     <ch1.> <out folder>
 */
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type {
  ComicActor,
  ComicPage,
} from "../../apps/client/src/story/comic/comic-types";
import { pair, saveSheetJpeg } from "./sheet-jpeg";

const [before, after, chapter, out] = process.argv.slice(2);
if (!before || !after || !chapter || !out)
  throw new Error("page-pairs: <before> <after> <chapter, as ch1.> <out>");

const MOMENTS_A_SHEET = 8;
const files = readdirSync(after);

const picture = (folder: string, file: string) =>
  existsSync(join(folder, file))
    ? `data:image/jpeg;base64,${readFileSync(join(folder, file)).toString("base64")}`
    : "";

/** "tidefin: normal, 2.3s ashamed" */
const wears = ({ who, mood, moods = [] }: ComicActor) =>
  `<b>${who}</b>: ${[
    mood ?? "normal",
    ...moods.map((m) => `${(m.at / 1000).toFixed(1)}s ${m.mood}`),
  ].join(", ")}`;

const faces = ({ panels }: ComicPage) =>
  panels
    .flatMap(({ actors = [] }) => actors)
    .filter(({ mood, moods }) => mood || moods?.length)
    .map(wears)
    .join(" · ");

/** A page's pictures by time: "<comic>-<page>-<ms>.jpg". */
const moments = (id: string, page: string) =>
  files
    .map((file) => ({ file, name: `${id}-${page}-`, stem: file.slice(0, -4) }))
    .filter(
      ({ stem, name }) =>
        stem.startsWith(name) && /^\d+$/.test(stem.slice(name.length)),
    )
    .map(({ file, stem, name }) => ({ file, at: +stem.slice(name.length) }))
    .sort((a, b) => a.at - b.at);

const pages = COMICS.filter(({ id }) => id.startsWith(chapter)).flatMap(
  (comic) =>
    comic.pages.map((page) => ({
      name: `${comic.id} / ${page.id}`,
      faces: faces(page),
      moments: moments(comic.id, page.id),
    })),
);
const missing = pages.filter(({ moments: seen }) => !seen.length);
if (missing.length)
  console.warn(`no pictures: ${missing.map((p) => p.name).join(", ")}`);

const sheets: (typeof pages)[] = [[]];
let room = MOMENTS_A_SHEET;
for (const page of pages) {
  if (page.moments.length > room && sheets.at(-1)!.length) {
    sheets.push([]);
    room = MOMENTS_A_SHEET;
  }
  sheets.at(-1)!.push(page);
  room -= page.moments.length;
}

mkdirSync(out, { recursive: true });
for (const [i, sheet] of sheets.entries())
  await saveSheetJpeg(
    resolve(out, `${chapter}${String(i + 1).padStart(2, "0")}.jpg`),
    sheet
      .map(
        (page) =>
          `<h2>${page.name}</h2>${page.moments
            .map(({ file, at }) =>
              pair(at / 1000, picture(before, file), picture(after, file), {
                cut: true,
              }),
            )
            .join("")}<p>${page.faces}</p>`,
      )
      .join(""),
  );
console.log(`${sheets.length} sheets, ${pages.length} pages`);
