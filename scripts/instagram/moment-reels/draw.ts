/**
 * Draws a Reel's frames (README.md here): the edit's ticks from the film
 * (record.spec.ts), and over each its words and marks.
 *
 *   npx tsx scripts/instagram/moment-reels/draw.ts <reel> [instagram|tiktok]
 *
 * To OUT/raw/<reel>-<store>.mp4, without sound (cut.ts adds it). STILLS=0,42
 * writes only those frames of the Reel as pictures, to OUT/drawn/, from single
 * ticks taken with STILLS in record.spec.ts. It prints
 * the frames where a word or the logo lies over a fighter.
 */
import { chromium, type Page } from "@playwright/test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Clip } from "../../app-store/preview/film";
import { run, showChecked } from "../reel-page";
import { bodyIn, overlaps, type Seen } from "./clear";
import { partAt, type Part, type Store } from "./end-card";
import { overlays, type Filmed, type Overlay } from "./overlay";
import { partNames, place, reelPage } from "./page";
import { FPS, OUT, PICTURE, WARM_UP } from "./plan";
import { PRINT, photos, printed, tagsAt, windowOf, type Photo } from "./photo";
import { reelOf } from "./reels";
import { closesOf } from "./tags";

const [name, storeArg = "instagram"] = process.argv.slice(2);
if (storeArg !== "instagram" && storeArg !== "tiktok")
  throw new Error(`draw: "${storeArg}" is not instagram or tiktok`);
const store: Store = storeArg;
const reel = reelOf(name);
const stills = (process.env.STILLS || undefined)?.split(",").map(Number);
const read = <T>(file: string): T =>
  JSON.parse(readFileSync(`${OUT}/${file}`, "utf8"));
const filmed = read<Filmed>(`raw/${name}-camera.json`);
const where = read<Seen[][]>(`dumps/${name}-spots.json`).slice(WARM_UP);
const frames = overlays(reel, filmed);
const taken = photos(frames.map((now) => now.shown));
const closes = closesOf(frames.map((now) => now.shown));

type Shots = { of: (tick: number) => Buffer; done: () => void };

/** The film's frames, taken apart in a folder of its own. */
function filmShots(): Shots {
  const film = `${OUT}/raw/${name}.mp4`;
  if (!existsSync(film)) throw new Error(`draw: no film ${film}: record first`);
  const folder = mkdtempSync(path.join(tmpdir(), "moment-reel-"));
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-i", film, "-q:v", "2", `${folder}/%05d.jpg`]);
  const files = readdirSync(folder).sort();
  return {
    of: (tick) => {
      const file = files[tick - reel.take.from];
      if (!file) throw new Error(`draw: ${film} has no tick ${tick}`);
      return readFileSync(`${folder}/${file}`);
    },
    done: () => rmSync(folder, { recursive: true }),
  };
}

/** The pictures record.spec.ts takes of single ticks: a look at the words
 * before there is a film. */
const stillShots = (): Shots => ({
  of: (tick) => {
    const file = `${OUT}/stills/${name}-${String(tick).padStart(4, "0")}.png`;
    if (!existsSync(file))
      throw new Error(`draw: no still ${file}: record it (STILLS=${tick})`);
    return readFileSync(file);
  },
  done: () => {},
});

/** One full sway of the mark a second, in px. */
const swayAt = (f: number) => 9 * Math.sin((2 * Math.PI * f) / FPS);

async function show(page: Page, now: Overlay, f: number, shot: Buffer) {
  await page.evaluate(async (shot) => {
    for (const img of document.querySelectorAll<HTMLImageElement>(".shot")) {
      img.src = `data:image/*;base64,${shot}`;
      await img.decode();
    }
  }, shot.toString("base64"));
  const { shown: _, end, ...rest } = now;
  const parts = Object.fromEntries(
    partNames.map((part) => [part, partAt(part, end)]),
  ) as Record<Part, number>;
  await page.evaluate(place, {
    ...rest,
    parts,
    sway: swayAt(f),
    photo: taken[f],
    window: windowOf(taken[f]),
    close: closes.indexOf(now.shown.close!),
    tags: tagsAt(taken[f]),
    f,
    look: PRINT,
  });
}

/** What of the overlay lies over a fighter on this frame. */
async function covered(page: Page, now: Overlay, photo: Photo) {
  const over = await page.$$eval("[data-over]", (els) =>
    els
      .filter((el) => {
        const holder = el.closest<HTMLElement>("[style*=opacity]") ?? el;
        return Number(getComputedStyle(holder).opacity) > 0.05;
      })
      .map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        const { keep } = (el as HTMLElement).dataset;
        return { what: keep!, box: { x, y, width, height } };
      }),
  );
  const at = now.shown.tick - reel.take.from;
  return over.flatMap(({ what, box }) =>
    where[at]
      .filter((s) =>
        overlaps(
          box,
          printed(bodyIn(s, filmed.shots[at], filmed.whole), photo),
        ),
      )
      .map((s) => `"${what}" over ${reel.take.names[Number(s.id[1]) - 1]}`),
  );
}

for (const folder of ["raw", "drawn", "words"])
  mkdirSync(`${OUT}/${folder}`, { recursive: true });
const film = stills ? stillShots() : filmShots();
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const clashes = new Map<string, number[]>();
try {
  const page = await browser.newPage({ viewport: PICTURE });
  const file = `${name}-${store}`;
  await showChecked(page, `${OUT}/words/${file}.html`, reelPage(reel, store));
  const clip = stills ? null : new Clip(`${OUT}/raw/${file}.mp4`);
  for (const [f, now] of frames.entries()) {
    if (stills && !stills.includes(f)) continue;
    await show(page, now, f, film.of(now.shown.tick));
    for (const clash of await covered(page, now, taken[f]))
      clashes.set(clash, [...(clashes.get(clash) ?? []), f]);
    const png = await page.screenshot(
      stills
        ? { path: `${OUT}/drawn/${file}-${String(f).padStart(4, "0")}.png` }
        : {},
    );
    await clip?.add(png);
  }
  await clip?.close();
} finally {
  await browser.close();
  film.done();
}
console.log(`${name} ${store}: ${frames.length} frames`);
for (const [what, on] of clashes)
  console.log(`  ${what}: ${on.length} frames, ${on[0]} to ${on.at(-1)}`);
