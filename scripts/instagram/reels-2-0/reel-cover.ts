/**
 * A Reel's cover and its story picture: a frame of its own film with one line
 * over it; the story adds our name and what it costs.
 *
 *   PW_CHROMIUM=<chrome> npx tsx scripts/instagram/reels-2-0/reel-cover.ts boba-race
 *
 * Writes OUT/<reel>-cover.jpg, OUT/<reel>-story.jpg and the grid's 3:4 view of
 * the cover, to look at.
 */
import { chromium } from "@playwright/test";
import { copyFileSync } from "node:fs";
import path from "node:path";
import { INK, PAPER, WORDMARK, shell } from "../launch-reel/words";
import { run, showChecked } from "../reel-page";
import { token } from "../../tiktok/tokens";
import { OUT, REEL } from "./plan";

const COVERS: Record<
  string,
  {
    film: string;
    frame: number;
    /** A still filmed for it (STILLS=<frame>), not a frame of the film. */
    still?: true;
    rows: string[];
    top: number;
    /** The middle and the top of the story's name, on open ground (px). */
    name: [middle: number, top: number];
  }
> = {
  // Her face as it sinks in.
  "boba-race": {
    film: "boba-chase",
    frame: 188,
    rows: ["Beaten by", "a tortoise?!"],
    top: 285,
    name: [230, 1290],
  },
  // Voltkit and Tidefin, and the ball between them.
  "orb-first": {
    film: "match-400884-cover",
    frame: 458,
    still: true,
    rows: ["4 bots.", "1 goal."],
    top: 285,
    name: [540, 1297],
  },
};

const words = (text: string, size: number, color = PAPER) =>
  `<div class="words" style="font-size:${size}px;line-height:1.14;color:${color};-webkit-text-stroke:${Math.round(size * 0.15)}px ${INK};paint-order:stroke fill;text-shadow:0 6px 0 ${INK};white-space:nowrap">${text}</div>`;

const [name] = process.argv.slice(2);
const cover = COVERS[name];
if (!cover) throw new Error(`no cover "${name}"`);
const picture = path.resolve(`${OUT}/words/${name}-cover-frame.png`);
// prettier-ignore
if (cover.still) copyFileSync(`${OUT}/stills/${cover.film}/${String(cover.frame).padStart(4, "0")}.png`, picture);
// prettier-ignore
else run("ffmpeg", ["-v", "error", "-y", "-i", `${OUT}/raw/${cover.film}.mp4`, "-vf", `select=eq(n\\,${cover.frame})`, "-frames:v", "1", picture]);

const page = (story: boolean) =>
  shell(
    `<img src="file://${picture}" style="position:absolute;left:-16px;top:-14px;width:1096px">
     <div style="position:absolute;left:0;right:0;top:${cover.top}px;text-align:center"><div data-keep="line" style="display:inline-block">${cover.rows.map((row) => words(row, 132)).join("")}</div></div>
     ${
       story
         ? `<div style="position:absolute;left:${cover.name[0]}px;top:${cover.name[1]}px;transform:translateX(-50%);text-align:center"><div data-keep="name" style="display:inline-block"><div style="height:150px;width:${(150 * 640) / 380}px;margin:0 auto 8px">${WORDMARK}</div>${words("Play free", 84, token("--gold"))}<div style="font:800 28px Archivo;color:${PAPER};-webkit-text-stroke:5px ${INK};paint-order:stroke fill;margin-top:6px">In-App Purchases</div></div></div>`
         : ""
     }`,
    INK,
  );

const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
try {
  const p = await browser.newPage({ viewport: REEL });
  for (const kind of ["cover", "story"] as const) {
    await showChecked(
      p,
      `${OUT}/words/${name}-${kind}.html`,
      page(kind === "story"),
    );
    const jpg = { type: "jpeg", quality: 92 } as const;
    await p.screenshot({ ...jpg, path: `${OUT}/${name}-${kind}.jpg` });
    if (kind === "cover")
      await p.screenshot({
        ...jpg,
        path: `${OUT}/${name}-cover-grid.jpg`,
        clip: { x: 0, y: 240, width: 1080, height: 1440 },
      });
  }
} finally {
  await browser.close();
}
