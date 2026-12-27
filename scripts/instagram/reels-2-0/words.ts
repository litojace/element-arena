/**
 * The 2.0 Reels' words (README.md here), as pages the size of the frame, in
 * the launch Reel's type (../launch-reel/words.ts): bare Anton capitals with
 * an ink outline, since nobody presses them (CLAUDE.md, "Drop the ink box").
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { token } from "../../tiktok/tokens";
import {
  HALFTONE,
  INK,
  PAPER,
  WORDMARK,
  deep,
  raysOn,
  shell,
} from "../launch-reel/words";
import { KEEP } from "../reel-page";
import { BAND } from "./lineup-layout";

export const ELEMENTS = [
  "fire",
  "water",
  "electric",
  "nature",
  "earth",
  "light",
  "shadow",
  "psychic",
  "aura",
] as const;
export type Element = (typeof ELEMENTS)[number];
export const elementColour = (e: Element) => token(`--el-${e}`);
/** An element's two champions, in the game's own order. */
export const championsOf = (e: Element) =>
  Object.values(CHARACTERS)
    .filter((c) => c.element.toLowerCase() === e)
    .map((c) => c.id as CharacterId);

/** A line: its words, and how far down it sits. */
export type Line = {
  text: string;
  top?: number;
  /** A small word over somebody: its middle (px), instead of the picture's. */
  over?: number;
  /** The score instead: blue's and red's, small and always in one place,
   *  in the goals' colors (plaza-page.ts SIDES). */
  score?: [blue: number, red: number];
};

/** As big as the safe zone's width takes, never past this. */
const SIZE = { most: 96, perLetter: 0.47 };
/** A small word's letters (px). */
const SMALL = 74;
/** Where the score stands (px): the safe zone's upper left corner. */
const SCORE = { left: KEEP.left + 6, top: KEEP.top + 4, size: 104 };
const scorePage = ([blue, red]: [number, number]) => {
  const { left, top, size } = SCORE,
    n = (color: string, k: number) =>
      `<span style="color:${color}">${k}</span>`;
  return shell(
    `<div style="position:absolute;left:${left}px;top:${top}px"><span class="words" data-keep="score" style="display:inline-block;white-space:nowrap;font-size:${size}px;line-height:1.2;color:${PAPER};-webkit-text-stroke:${Math.round(size * 0.16)}px ${INK};paint-order:stroke fill;text-shadow:0 5px 0 ${INK}">${n("#5ab0ff", blue)} : ${n("#ff5d6c", red)}</span></div>`,
  );
};
export function linePage({ text, top = KEEP.top + 20, over, score }: Line) {
  if (score) return scorePage(score);
  const size = Math.min(
    over === undefined ? SIZE.most : SMALL,
    Math.floor((KEEP.right - KEEP.left - 60) / (text.length * SIZE.perLetter)),
  );
  return shell(
    `<div style="position:absolute;left:${(over ?? 540) - 540}px;width:1080px;top:${top}px;text-align:center"><span class="words" data-keep="line" style="display:inline-block;white-space:nowrap;padding:0 14px;font-size:${size}px;line-height:1.3;color:${PAPER};-webkit-text-stroke:${Math.round(size * 0.16)}px ${INK};paint-order:stroke fill;text-shadow:0 5px 0 ${INK}">${text}</span></div>`,
  );
}

/** One element's band of the line-up: its colour. */
export function bandPage(element: Element) {
  const colour = elementColour(element);
  return shell(
    `<div style="position:absolute;left:0;top:0;width:1080px;height:${BAND.height}px;background:${HALFTONE}, linear-gradient(180deg, ${colour}, ${deep(colour, 84)});border-bottom:10px solid ${INK}"></div>`,
  );
}

/** One champion's name under it in its band, in the middle of the picture. */
export const namePage = (id: CharacterId) =>
  shell(
    `<div class="words" style="position:absolute;left:0;width:1080px;top:${BAND.names}px;text-align:center;font-size:84px;line-height:1.2">${CHARACTERS[id].name}</div>`,
  );

/** The picture of a Reel's line, by its place in reels.ts (OUT/words/). */
export const linePicture = (reel: string, line: number) =>
  `${reel}-line-${line}`;

/** Where the end card's rays meet, and a framed room's behind it (px). */
const HEART = 700;
/**
 * A picture framed on the end card's own rays, one set of them for each of
 * `colours` (den.spec.ts shows the one its room calls for).
 */
export const posterPage = (
  at: { y: number; width: number; height: number; edge: number },
  colours: string[],
) =>
  shell(
    `${colours.map((c) => `<div data-colour="${c}" style="position:absolute;inset:0;overflow:hidden">${raysOn(c, HEART)}</div>`).join("")}
     <img id="room" style="position:absolute;left:0;top:${at.y}px;width:${at.width}px;height:${at.height}px;outline:${at.edge}px solid ${PAPER};box-shadow:0 0 0 ${at.edge + 5}px ${INK}">`,
    INK,
  );

/** The end card, on the Reel's own colour. */
export function endPage(colour: string) {
  const heart = HEART;
  const mark = 470;
  return shell(
    `${raysOn(colour, heart)}
     <div style="position:absolute;left:0;right:0;top:${heart - mark / 2 - 40}px;display:flex;flex-direction:column;align-items:center">
       <div data-keep="wordmark" style="height:${mark}px;width:${(mark * 640) / 380}px;filter:drop-shadow(10px 12px 0 ${INK}99)">${WORDMARK}</div>
       <div data-keep="free" class="plate" style="margin-top:56px;background:${token("--gold")};transform:rotate(-1.6deg)"><div class="words" style="font-size:150px;line-height:1.2;padding:18px 74px 10px">Play free</div></div>
       <div data-keep="where" style="margin-top:56px;font:800 44px/1.3 Archivo;color:${PAPER};text-shadow:0 3px 5px ${INK}cc">App Store or browser · link in bio</div>
       <div data-keep="iap" style="margin-top:14px;font:600 32px/1.3 Archivo;color:${PAPER};text-shadow:0 2px 4px ${INK}cc">In-App Purchases</div>
     </div>`,
    INK,
  );
}
