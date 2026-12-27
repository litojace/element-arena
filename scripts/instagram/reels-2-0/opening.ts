/**
 * A Reel's opening (README.md here; owner, 26 Dec: a Reel that starts on its
 * first joke leaves a newcomer asking what this is): our wordmark, the
 * subject's name and one plain line saying what you do there, over the
 * film's own place already moving, in the end card's sunburst. Then the film
 * goes on from the very same frame.
 *
 *   PW_CHROMIUM=<chrome> npx tsx scripts/instagram/reels-2-0/opening.ts <reel> [window|banner]
 *
 * A new Reel needs only its entry in OPENINGS (film, name, line, colour).
 * Writes OUT/raw/<reel>-opening-<kind>.mp4: the first seconds of its first
 * film with the opening over them. STILLS=0,42 writes only those frames.
 */
import { chromium } from "@playwright/test";
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { Clip } from "../../app-store/preview/film";
import { token } from "../../tiktok/tokens";
import { INK, PAPER, WORDMARK, raysOn, shell } from "../launch-reel/words";
import { KEEP, run, showChecked } from "../reel-page";
import { FPS, OUT, REEL } from "./plan";

export type Opening = {
  /** The film it opens (OUT/raw/<film>.mp4), from its first frame. */
  film: string;
  /** The mode, the place or the thing the Reel is about. */
  name: string;
  /** What you do there, in plain words: one or two short rows. */
  line: string[];
  /** The Reel's colour, as its end card's. */
  colour: string;
  /** Which height of the film its window looks at (px; else FOCUS). */
  focus?: number;
};
export const KINDS = ["window", "banner"] as const;
export type Kind = (typeof KINDS)[number];

/** Read by now (s), and gone by then. */
const HOLDS = 2;
const GONE = 2.4;
/** How far the sunburst turns, in degrees a second (draw.ts TURN). */
const TURN = 2.5;

export const OPENINGS: Record<string, Opening> = {
  "orb-2jan": {
    film: "orb-lost",
    name: "Orb Ball",
    line: ["4 bots, 2 goals.", "Jump in anytime."],
    focus: 712,
    colour: token("--pz-act"),
  },
  // Free at the truck, and 1.3 times the Plaza's speed (PLAZA.boba).
  "boba-5jan": {
    film: "boba-open",
    name: "Volt Boba",
    line: ["Grab one free.", "Run 30% faster."],
    focus: 1035,
    colour: token("--pz-act"),
  },
};

const outlined = (size: number, edge = 0.13) =>
  `font-family:Anton;text-transform:uppercase;letter-spacing:.02em;color:${PAPER};font-size:${size}px;line-height:1.12;white-space:nowrap;-webkit-text-stroke:${Math.round(size * edge)}px ${INK};paint-order:stroke fill;text-shadow:0 ${Math.round(size * 0.05)}px 0 ${INK}`;
/** As big as the safe zone lets `text` be, up to `most` (px). */
const fit = (text: string, most: number) =>
  Math.min(
    most,
    Math.floor((KEEP.right - KEEP.left - 40) / (text.length * 0.49)),
  );

/** One size for every row: the longest one's. */
const fitAll = (rows: string[], most: number) =>
  Math.min(...rows.map((row) => fit(row, most)));

const wordmark = (top: number, height: number) =>
  `<div class="top" style="position:absolute;left:0;right:0;top:${top}px;display:flex;justify-content:center"><div data-keep="wordmark" style="height:${height}px;width:${(height * 640) / 380}px;filter:drop-shadow(6px 7px 0 ${INK}99)">${WORDMARK}</div></div>`;

/** Which height of the film the window looks at (px), if it doesn't say. */
const FOCUS = 650;
export const WINDOW = { x: 96, y: 675, width: 888, height: 706, tilt: -2.2 };
/** The film in a tilted window on the sunburst; the window becomes the film. */
function windowPage({ name, line, colour }: Opening) {
  const w = WINDOW;
  return shell(
    `<div id="poster" style="position:absolute;inset:0;overflow:hidden">${raysOn(colour, 800)}</div>
     <div id="window" style="position:absolute;overflow:hidden;box-shadow:0 0 0 12px ${PAPER}, 0 0 0 19px ${INK}, 12px 34px 0 12px ${INK}80"><img id="shot" style="position:absolute;width:${REEL.width}px;height:${REEL.height}px;transform-origin:0 0"></div>
     ${wordmark(272, 150)}
     <div class="top" style="position:absolute;left:0;right:0;top:452px;text-align:center"><span data-keep="name" style="display:inline-block;${outlined(fit(name, 230))};transform:rotate(${w.tilt}deg)">${name}</span></div>
     <div class="low" style="position:absolute;left:0;right:0;top:${w.y + w.height + 40}px;text-align:center"><span data-keep="line" style="display:inline-block;${outlined(fitAll(line, 72), 0.16)}">${line.join("<br>")}</span></div>`,
    INK,
  );
}

/** The film to every edge, and a slanted banner of the sunburst low across it,
 * under whoever plays; the wordmark stands on the banner's edge. */
export const BANNER = { y: 1217, height: 440, slant: 70 };
function bannerPage({ name, line, colour }: Opening) {
  const { y, height, slant } = BANNER;
  const band = (grow: number, fill: string) =>
    `<div style="position:absolute;left:0;right:0;top:${y - 40}px;height:${height + 80}px;padding-top:40px;clip-path:polygon(0 ${40 + slant - grow}px, 100% ${40 - grow}px, 100% ${40 + height - slant + grow}px, 0 ${40 + height + grow}px);background:${fill}"></div>`;
  return shell(
    `<img id="shot" style="position:absolute;inset:0;width:100%;height:100%">
     <div id="band" style="position:absolute;inset:0">
       ${band(20, INK)}${band(13, PAPER)}
       <div style="position:absolute;left:0;right:0;top:${y}px;height:${height}px;clip-path:${`polygon(0 ${slant}px, 100% 0, 100% ${height - slant}px, 0 ${height}px)`};overflow:hidden"><div style="position:absolute;left:0;top:${-y}px;width:${REEL.width}px;height:${REEL.height}px">${raysOn(colour, y + height / 2)}</div></div>
       <div style="position:absolute;left:0;right:0;top:${y + 66}px;text-align:center;transform:rotate(-3.7deg)"><span data-keep="name" style="display:inline-block;${outlined(fit(name, 200))}">${name}</span><br><span data-keep="line" style="display:inline-block;margin-top:2px;${outlined(fit(line.join(" "), 62), 0.16)}">${line.join(" ")}</span></div>
       <div style="position:absolute;left:240px;right:-240px;top:0">${wordmark(y - 165, 175).replace(`class="top" `, "")}</div>
     </div>`,
    INK,
  );
}

/** Eased in and out, 0 to 1. */
const ease = (k: number) => {
  const c = Math.min(1, Math.max(0, k));
  return c < 0.5 ? 4 * c ** 3 : 1 - (-2 * c + 2) ** 3 / 2;
};

async function draw(reel: string, kind: Kind) {
  const opening = OPENINGS[reel];
  if (!opening) throw new Error(`opening: none for "${reel}"`);
  const frames = Math.round(GONE * FPS) + 1;
  const shots = `${OUT}/opening/${reel}`;
  rmSync(shots, { recursive: true, force: true });
  mkdirSync(shots, { recursive: true });
  // prettier-ignore
  run("ffmpeg", ["-v", "error", "-y", "-i", `${OUT}/raw/${opening.film}.mp4`, "-frames:v", String(frames), "-q:v", "2", `${shots}/%03d.jpg`]);
  const files = readdirSync(shots).sort();
  const browser = await chromium.launch(
    process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  );
  const stills = process.env.STILLS?.split(",").map(Number);
  const name = `${reel}-opening-${kind}`;
  try {
    const page = await browser.newPage({ viewport: REEL });
    mkdirSync(`${OUT}/words`, { recursive: true });
    await showChecked(
      page,
      `${OUT}/words/${name}.html`,
      kind === "window" ? windowPage(opening) : bannerPage(opening),
    );
    const clip = stills ? null : new Clip(`${OUT}/raw/${name}.mp4`);
    for (let f = 0; f < frames; f++) {
      if (stills && !stills.includes(f)) continue;
      const t = f / FPS;
      const shot = readFileSync(`${shots}/${files[f]}`).toString("base64");
      await page.evaluate(
        async ({ shot, out, pop, turn, window: w, focus, reel }) => {
          const one = (id: string) => document.getElementById(id);
          const img = one("shot") as HTMLImageElement;
          img.src = `data:image/jpeg;base64,${shot}`;
          await img.decode();
          const rays = one("rays");
          if (rays) rays.style.transform = `rotate(${turn}deg)`;
          const all = (c: string) =>
            Array.from(document.querySelectorAll<HTMLElement>(c));
          for (const el of all(".top")) {
            el.style.transform = `translateY(${-out * 900}px) scale(${pop})`;
          }
          for (const el of all(".low"))
            el.style.transform = `translateY(${out * 700}px) scale(${pop})`;
          const band = one("band");
          if (band)
            band.style.transform = `translate(${-out * 1200}px, ${out * 78}px)`;
          const box = one("window");
          if (box) {
            const at = (from: number, to: number) => from + (to - from) * out;
            const width = at(w.width, reel.width),
              height = at(w.height, reel.height);
            // The window shows the film's whole width, then grows with it.
            const size = at(w.width / reel.width, 1);
            Object.assign(box.style, {
              left: `${at(w.x, 0)}px`,
              top: `${at(w.y, 0)}px`,
              width: `${width}px`,
              height: `${height}px`,
              borderRadius: `${at(26, 0)}px`,
              transform: `rotate(${at(w.tilt, 0)}deg)`,
            });
            img.style.transform = `scale(${size})`;
            img.style.left = `${(width - reel.width * size) / 2}px`;
            img.style.top = `${height / 2 - at(focus, reel.height / 2) * size}px`;
          }
        },
        {
          shot,
          out: ease((t - HOLDS) / (GONE - HOLDS)),
          pop: 1 + 0.06 * (1 - ease(t / 0.3)),
          turn: t * TURN,
          window: WINDOW,
          focus: opening.focus ?? FOCUS,
          reel: REEL,
        },
      );
      const png = await page.screenshot();
      if (stills) writeFileSync(`${OUT}/raw/${name}-${f}.png`, png);
      else await clip!.add(png);
    }
    await clip?.close();
  } finally {
    await browser.close();
  }
}

const [reel, kind] = process.argv.slice(2);
if (reel) for (const k of kind ? [kind as Kind] : KINDS) await draw(reel, k);
