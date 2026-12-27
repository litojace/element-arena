/**
 * Draws the Reel's pictures (README.md here) from the match's film
 * (record.spec.ts) and its numbers (dump.ts):
 *
 *   npx tsx scripts/instagram/landscape-reel/draw.ts <take> opening|wide|end
 *
 * opening: upright, to OUT/raw/<take>-opening.mp4. wide: the panel and the
 * match, 1920 x 1080, to OUT/raw/<take>-wide.mp4; PART=<k>/<n> draws one of n
 * parts, to draw several at once. end: the end card. STILLS=0,42 writes only
 * those frames as pictures, to OUT/stills/.
 */
import { chromium, type Page } from "@playwright/test";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Clip } from "../../app-store/preview/film";
import { INK, PAPER } from "../launch-reel/words";
import { run, showChecked } from "../reel-page";
import { matchLog, type MatchLog } from "./match-log";
import { endPage, openingPage, widePage } from "./pages";
import { drawPanel, panelAt } from "./panel";
import {
  COVERED,
  END_SECONDS,
  FPS,
  MATCH,
  OUT,
  PANEL,
  TRIM,
  UPRIGHT,
  WIDE,
} from "./plan";
import { TAKES } from "./takes";
import { OPENING_FRAMES, RIM, drawOpening, openingAt } from "./turn";

const [take, what] = process.argv.slice(2);
const stills = process.env.STILLS?.split(",").map(Number);
const [part, parts] = (process.env.PART ?? "1/1").split("/").map(Number);

/** Where the wide picture's words may be, on the panel and on the end card. */
const PANEL_KEEP = {
  left: PANEL.x,
  top: PANEL.y,
  right: MATCH.x - 10,
  bottom: PANEL.y + PANEL.height,
};
const END_KEEP = {
  left: COVERED.header.height,
  top: TRIM,
  right: WIDE.width - COVERED.caption.height,
  bottom: WIDE.height - TRIM,
};

/** The match's frames from `from` on, as pictures. */
function shotsOf(from: number, count: number) {
  const folder = mkdtempSync(path.join(tmpdir(), "landscape-"));
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-i", `${OUT}/raw/${take}.mp4`, "-vf", `trim=start_frame=${from},setpts=PTS-STARTPTS`, "-frames:v", String(count), "-q:v", "2", `${folder}/%05d.jpg`]);
  const files = readdirSync(folder).sort();
  if (files.length !== count)
    throw new Error(
      `draw: ${take}.mp4 has ${files.length} frames from ${from}, not ${count}`,
    );
  return (f: number) =>
    readFileSync(`${folder}/${files[f - from]}`).toString("base64");
}

async function showMatch(page: Page, log: MatchLog, f: number, shot: string) {
  await page.evaluate(async (shot) => {
    const img = document.getElementById("shot") as HTMLImageElement;
    img.src = `data:image/jpeg;base64,${shot}`;
    await img.decode();
  }, shot);
  await page.evaluate(drawPanel, panelAt(log, f));
}

/** Films (or, with STILLS, pictures) the frames `from` to `to`. */
async function shoot(
  page: Page,
  name: string,
  [from, to]: [number, number],
  draw: (f: number) => Promise<void>,
) {
  const clip = stills ? null : new Clip(`${OUT}/raw/${name}.mp4`);
  for (let f = from; f < to; f++) {
    if (stills && !stills.includes(f)) continue;
    await draw(f);
    if (clip) await clip.add(await page.screenshot());
    else
      await page.screenshot({
        path: `${OUT}/stills/${name}-${String(f).padStart(4, "0")}.png`,
      });
  }
  await clip?.close();
}

const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
try {
  for (const folder of ["raw", "stills", "words"])
    mkdirSync(`${OUT}/${folder}`, { recursive: true });
  const page = await browser.newPage({
    viewport: what === "opening" ? UPRIGHT : WIDE,
  });
  const html = `${OUT}/words/${take}-${what}-${part}.html`;
  if (what === "end") {
    await showChecked(page, html, endPage(), END_KEEP);
    await shoot(page, `${take}-end`, [0, Math.round(END_SECONDS * FPS)], (f) =>
      page.evaluate(
        (deg) => {
          document.getElementById("rays")!.style.transform =
            `rotate(${deg}deg)`;
        },
        (f / FPS) * 2.5,
      ),
    );
  } else if (what === "wide") {
    const log = matchLog(take);
    await showChecked(page, html, widePage(log), PANEL_KEEP);
    const all = log.frames.length;
    const [from, to] = [part - 1, part].map((k) =>
      Math.round((k * all) / parts),
    );
    const shot = shotsOf(from, to - from);
    await shoot(
      page,
      `${take}-wide${parts > 1 ? `-${part}` : ""}`,
      [from, to],
      (f) => showMatch(page, log, f, shot(f)),
    );
  } else if (what === "opening") {
    const log = matchLog(take);
    // The stage in its window is checked as the wide page.
    const opening = openingPage(log, TAKES[take].line);
    await showChecked(
      page,
      html,
      opening.replace(/data-keep="(name|rounds|last|clock)/g, 'data-in="$1'),
    );
    const shot = shotsOf(0, OPENING_FRAMES);
    await shoot(page, `${take}-opening`, [0, OPENING_FRAMES], async (f) => {
      await showMatch(page, log, f, shot(f));
      await page.evaluate(drawOpening, {
        now: openingAt(f),
        rim: RIM,
        cream: PAPER,
        ink: INK,
      });
    });
  } else throw new Error(`draw: "${what}" is not opening, wide or end`);
} finally {
  await browser.close();
}
