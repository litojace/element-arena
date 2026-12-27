/**
 * The 2.0 Reels' words (README.md here), as pages the size of the frame, in
 * the launch Reel's type (../launch-reel/words.ts): bare Anton capitals with
 * an ink outline, since nobody presses them (CLAUDE.md, "Drop the ink box").
 */
import { abilityIcon } from "../../../apps/client/src/ability-icons";
import { skillArtDefs } from "../../../apps/client/src/skill-art";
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
import { FLOOR, ROWS } from "./lineup-layout";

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
/** A line: its words, how far down it sits, and how big it may be (px), where
 * its letters are wider than most. */
export type Line = { text: string; top?: number; most?: number };

/** As big as the safe zone's width takes, never past this. */
const SIZE = { most: 96, perLetter: 0.47 };
export function linePage({
  text,
  top = KEEP.top + 20,
  most = SIZE.most,
}: Line) {
  const size = Math.min(
    most,
    Math.floor((KEEP.right - KEEP.left - 60) / (text.length * SIZE.perLetter)),
  );
  return shell(
    `<div style="position:absolute;left:0;width:1080px;top:${top}px;text-align:center"><span class="words" data-keep="line" style="display:inline-block;white-space:nowrap;padding:0 14px;line-height:1.3;${bare(size)}">${text}</span></div>`,
  );
}

/** Bare cream words with an ink outline, `size` px high. */
const bare = (size: number) =>
  `font-size:${size}px;color:${PAPER};-webkit-text-stroke:${Math.round(size * 0.16)}px ${INK};paint-order:stroke fill;text-shadow:0 5px 0 ${INK}`;

/** A named move: its icon on the game's round button (`.touch-buttons`, an ink
 * rim and a hard drop), its name beside it, a word a line. */
const MOVE = { icon: 145, rim: 7, name: 68 };
export function movePage(move: string, top = KEEP.top + 20) {
  const { icon, rim, name } = MOVE;
  return shell(
    `<style>.icon svg { display: block; width: 100%; height: 100%; border-radius: 50%; }</style>${skillArtDefs()}
     <div data-keep="${move}" style="position:absolute;left:${KEEP.left}px;top:${top}px;padding:${rim}px;display:flex;align-items:center;gap:30px">
       <div class="icon" style="width:${icon}px;height:${icon}px;flex:none;border-radius:50%;box-shadow:0 0 0 ${rim}px ${INK}, 8px 10px 0 ${rim}px ${INK}59">${abilityIcon(move)}</div>
       <div class="words" style="${bare(name)};line-height:1.16">${move.replace(" ", "<br>")}</div>
     </div>`,
  );
}

/** How deep a step's top is, about its floor's line (px). */
const TREAD = { behind: 50, before: 34 };
/** The four steps the line-up stands on (lineup-layout.ts), in a colour. */
export function stepsPage(colour: string) {
  const step = (floor: number) =>
    `<div style="position:absolute;left:0;right:0;bottom:0;top:${floor - TREAD.behind}px;background:${HALFTONE}, linear-gradient(180deg, ${deep(colour, 34)}, ${deep(colour, 22)} ${FLOOR.step}px)">
       <div style="height:${TREAD.behind + TREAD.before}px;border-bottom:8px solid ${INK};background:${deep(colour, 62)}"></div>
     </div>`;
  return shell(
    `<div style="position:absolute;inset:0;overflow:hidden">${raysOn(colour, 560)}</div>
     ${ROWS.map((_, i) => step(FLOOR.first + i * FLOOR.step)).join("")}`,
  );
}

/** The picture of a Reel's line, by its place in reels.ts (OUT/words/). */
export const linePicture = (reel: string, line: number) =>
  `${reel}-line-${line}`;

/** The picture of a named move. */
export const movePicture = (move: string) =>
  `move-${move.toLowerCase().replaceAll(" ", "-")}`;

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
