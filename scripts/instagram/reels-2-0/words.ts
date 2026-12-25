/**
 * The 2.0 Reels' words (README.md here), as pages the size of the frame, in
 * the look of the launch Reel (../launch-reel/words.ts): Anton capitals in
 * ink on a cream plate, its edge in the colour of what is on screen.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { token } from "../../tiktok/tokens";
import {
  HALFTONE,
  INK,
  PAPER,
  WORDMARK,
  deep,
  edgeFill,
  raysOn,
  shell,
} from "../launch-reel/words";
import { KEEP } from "../reel-page";
import { BAND, HEADER } from "./lineup-layout";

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
export const EVERY_ELEMENT = ELEMENTS.map(elementColour);

/** A line on a plate: its words, its edge's colours, and how far down it sits. */
export type Line = { text: string; edge: string[]; top?: number };

/** As big as the safe zone's width takes, never past this. */
const SIZE = { most: 96, perLetter: 0.47 };
export function linePage({ text, edge, top = KEEP.top + 26 }: Line) {
  const size = Math.min(
    SIZE.most,
    Math.floor((KEEP.right - KEEP.left - 110) / (text.length * SIZE.perLetter)),
  );
  return shell(
    `<div style="position:absolute;left:${KEEP.left + 6}px;top:${top}px;transform:rotate(-1.6deg);transform-origin:left center" data-keep="line">
       <div class="plate"><i style="background:${edgeFill(edge)}"></i><div class="words" style="font-size:${size}px;line-height:1.2;padding:${0.2 * size}px ${0.46 * size}px ${0.14 * size}px ${0.38 * size}px">${text}</div></div>
     </div>`,
  );
}

/** The line-up's header, which the bands slide under. */
export const headerPage = () =>
  shell(
    `<div style="position:absolute;left:0;right:0;top:0;height:${HEADER}px;background:${HALFTONE}, ${INK};border-bottom:8px solid ${PAPER}"></div>`,
  );

/** One element's band of the line-up: its colour, and its champions' names. */
export function bandPage(element: Element) {
  const colour = elementColour(element);
  const names = championsOf(element)
    .map(
      (id, i) =>
        `<div class="words" style="position:absolute;left:${i * 540}px;width:540px;top:${BAND.names}px;text-align:center;font-size:58px;line-height:1.2">${CHARACTERS[id].name}</div>`,
    )
    .join("");
  return shell(
    `<div style="position:absolute;left:0;top:0;width:1080px;height:${BAND.height}px;background:${HALFTONE}, linear-gradient(180deg, ${colour}, ${deep(colour, 84)});border-bottom:8px solid ${INK}"></div>
     <div class="words" style="position:absolute;left:0;width:1080px;top:26px;text-align:center;font-size:40px;line-height:1.2;opacity:.72">${element}</div>${names}`,
  );
}

/** The end card, on the Reel's own colour. */
export function endPage(colour: string) {
  const heart = 700;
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
