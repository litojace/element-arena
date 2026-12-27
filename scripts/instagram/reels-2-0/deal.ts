/**
 * Roulette's draw, over the start of a round (roulette-scenes.ts): a card of
 * fighters rolls past, slows and stops on yours, with its name; then it
 * drops onto your fighter, and the round goes on from the very same frame.
 *
 *   PW_CHROMIUM=<chrome> npx tsx scripts/instagram/reels-2-0/deal.ts [film…]
 *
 * Writes OUT/raw/<film>-deal.mp4.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { CHARACTERS, type CharacterId } from "../../../packages/shared/src";
import { figureFile } from "../../tiktok/figures";
import { token } from "../../tiktok/tokens";
import { INK, PAPER, raysOn, shell } from "../launch-reel/words";
import { ease, overFilm } from "./over-film";
import { FPS, OUT, REEL } from "./plan";
import { SPOTS, VIEW } from "./roulette-scenes";

/** Rolls till then (s), is read till then, and is gone by then. */
const ROLLS = 0.95;
const READ = 1.6;
const GONE = 1.9;
export const DEAL_FRAMES = Math.round(GONE * FPS) + 1;

/** The card (px), upright in the picture's middle. */
const CARD = { x: 230, y: 560, width: 620, height: 620, tilt: -2 };

/** Each round: who rolls past, and at the end who you got. */
const DEALS: Record<string, { round: number; faces: CharacterId[] }> = {
  "roulette-1": {
    round: 1,
    faces: ["tidefin", "glacelle", "sunbara", "voltkit", "lumoth", "mossloth"],
  },
  "roulette-3": {
    round: 2,
    faces: ["mystowl", "voltkit", "halcyra", "duskveil", "tidefin", "pyranda"],
  },
  "roulette-4": {
    round: 3,
    faces: ["pyranda", "lumoth", "glacelle", "halcyra", "sunbara", "mossloth"],
  },
};

const words = (size: number) =>
  `font-family:Anton;text-transform:uppercase;letter-spacing:.02em;color:${PAPER};font-size:${size}px;line-height:1.2;white-space:nowrap;-webkit-text-stroke:${Math.round(size * 0.14)}px ${INK};paint-order:stroke fill;text-shadow:0 ${Math.round(size * 0.05)}px 0 ${INK}`;

function page(film: string) {
  const { round, faces } = DEALS[film],
    { x, y, width, height, tilt } = CARD,
    dir = `${OUT}/figures`;
  mkdirSync(dir, { recursive: true });
  const cell = (id: CharacterId, i: number) =>
    `<div style="position:absolute;left:0;top:${i * height}px;width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center"><img style="height:${height * 0.86}px" src="data:image/svg+xml;base64,${readFileSync(figureFile({ champion: id }, dir)).toString("base64")}"></div>`;
  return shell(
    `<img id="shot" style="position:absolute;inset:0;width:100%;height:100%">
     <div id="dim" style="position:absolute;inset:0;background:${INK}"></div>
     <div class="says" style="position:absolute;left:0;right:0;top:330px;text-align:center"><span data-keep="round" style="display:inline-block;${words(150)}">Round ${round}</span></div>
     <div id="card" style="position:absolute;left:${x}px;top:${y}px;width:${width}px;height:${height}px;border-radius:30px;overflow:hidden;transform:rotate(${tilt}deg);box-shadow:0 0 0 12px ${PAPER}, 0 0 0 19px ${INK}, 12px 34px 0 12px ${INK}80">
       <div style="position:absolute;left:${-x}px;top:${-y}px;width:${REEL.width}px;height:${REEL.height}px">${raysOn(token("--el-shadow"), y + height / 2)}</div>
       <div id="strip" style="position:absolute;inset:0">${faces.map(cell).join("")}</div>
     </div>
     <div class="says" id="got" style="position:absolute;left:0;right:0;top:${y + height + 60}px;text-align:center"><span data-keep="got" style="display:inline-block;${words(72)}">You got</span><br><span data-keep="name" style="display:inline-block;margin-top:-6px;${words(140)}">${CHARACTERS[faces.at(-1)!].name}</span></div>`,
    INK,
  );
}

/** Your fighter's middle in the picture (px). */
const perUnit = REEL.height / VIEW.high;
const YOU = {
  x: REEL.width / 2 + (SPOTS.you[0] - VIEW.x) * perUnit,
  y: REEL.height / 2 + (SPOTS.you[1] - 20 - VIEW.y) * perUnit,
};

async function deal(film: string) {
  const { faces } = DEALS[film];
  await overFilm({
    film,
    name: `${film}-deal`,
    html: page(film),
    frames: DEAL_FRAMES,
    each: (page, t) => {
      const out = ease((t - READ) / (GONE - READ)),
        rolled = Math.min(1, t / ROLLS),
        here = Math.min(1, (t - ROLLS) / 0.14);
      return page.evaluate(
        (o) => {
          const el = (id: string) => document.getElementById(id)!;
          el("dim").style.opacity = `${0.5 * (1 - o.out)}`;
          el("strip").style.transform = `translateY(${-o.strip}px)`;
          el("card").style.transform =
            `translate(${o.dx * o.out}px, ${o.dy * o.out}px) rotate(${o.tilt * (1 - o.out)}deg) scale(${o.pop * (1 - 0.86 * o.out)})`;
          el("card").style.opacity = `${Math.min(1, (1 - o.out) * 3)}`;
          for (const say of document.querySelectorAll<HTMLElement>(".says"))
            say.style.opacity = `${1 - Math.min(1, o.out * 2.5)}`;
          if (o.here < 1) el("got").style.opacity = `${Math.max(0, o.here)}`;
        },
        {
          out,
          here,
          // Fast, then slower and slower: it stops on the last face.
          strip: (faces.length - 1) * CARD.height * (1 - (1 - rolled) ** 2.6),
          pop: here > 0 ? 1 + 0.05 * Math.max(0, 1 - (t - ROLLS) / 0.25) : 1,
          dx: YOU.x - (CARD.x + CARD.width / 2),
          dy: YOU.y - (CARD.y + CARD.height / 2),
          tilt: CARD.tilt,
        },
      );
    },
  });
}

if (process.argv[1]?.endsWith("deal.ts")) {
  const films = process.argv.slice(2);
  for (const film of films.length ? films : Object.keys(DEALS))
    await deal(film);
}
