/**
 * The Reel's pages (README.md here): the wide stage (panel and match), the
 * upright opening whose window becomes that stage, and the end card.
 */
import { token } from "../../tiktok/tokens";
import { INK, PAPER, WORDMARK, raysOn, shell } from "../launch-reel/words";
import type { MatchLog } from "./match-log";
import { PANEL_CSS, bare, panelPage } from "./panel";
import { COVERED, MATCH, WIDE } from "./plan";

const MODE = token("--mode-ffa");

/** The wordmark `height` px high, with its hard shadow. Its picture's own box
 * cuts the plate's lower corner, so it may draw past it. */
const wordmark = (height: number, shadow: string) =>
  `<style>[data-keep="wordmark"] svg { overflow:visible; }</style>
   <div data-keep="wordmark" style="height:${height}px;width:${(height * 640) / 380}px;filter:drop-shadow(${shadow} 0 ${INK}99)">${WORDMARK}</div>`;

/** The panel and the match's picture, WIDE in size. */
const stage = (log: MatchLog) =>
  `<style>${PANEL_CSS}</style>
   <div id="stage" style="position:absolute;left:0;top:0;width:${WIDE.width}px;height:${WIDE.height}px;transform-origin:0 0;overflow:hidden;background:${INK}">
     <img id="shot" style="position:absolute;left:${MATCH.x}px;top:${MATCH.y}px;width:${MATCH.width}px;height:${MATCH.height}px">
     ${panelPage(log)}
   </div>`;

/** A page of the wide picture's size. */
const wideShell = (body: string) =>
  shell(
    `<style>.page { width:${WIDE.width}px !important; height:${WIDE.height}px !important; }</style>${body}`,
    INK,
  );

export const widePage = (log: MatchLog) => wideShell(stage(log));

const outlined = (size: number) => `text-transform:uppercase;${bare(size)}`;

/** A phone held upright, drawn: `#phone` turns. */
const PHONE = { width: 84, height: 156 };
const phone = `<svg id="phone" viewBox="-60 -100 120 200" width="${PHONE.width * 1.25}" height="${PHONE.height * 1.25}" style="overflow:visible;flex:none">
  <rect x="-42" y="-78" width="84" height="156" rx="17" fill="${INK}"/>
  <rect x="-35" y="-71" width="70" height="142" rx="11" fill="${PAPER}"/>
  <rect x="-28" y="-55" width="56" height="110" rx="3" fill="${MODE}"/>
  <path d="M-14 -20 L20 0 L-14 20 Z" transform="rotate(90)" fill="${INK}"/>
  <rect x="-11" y="-65" width="22" height="5" rx="2.5" fill="${INK}"/>
</svg>`;

/** The upright opening: the words, and the window on the stage. */
export const openingPage = (log: MatchLog, line: string[]) =>
  shell(
    `<div style="position:absolute;inset:0;overflow:hidden">${raysOn(MODE, 960)}</div>
     <div class="top" style="position:absolute;left:0;right:0;top:272px;display:flex;justify-content:center">${wordmark(120, "6px 7px")}</div>
     <div class="top" style="position:absolute;left:0;right:0;top:402px;text-align:center"><span data-keep="line" style="display:inline-block;transform:rotate(-2.2deg);${outlined(102)}">${line.join("<br>")}</span></div>
     <div id="window" style="position:absolute;overflow:hidden">${stage(log)}</div>
     <div class="low" style="position:absolute;left:0;right:0;top:1392px;height:196px;display:flex;align-items:center;justify-content:center;gap:34px"><div data-keep="phone">${phone}</div><span data-keep="turn" style="${outlined(84)}">Turn your phone</span></div>`,
    INK,
  );

/** The end card, wide, in the middle of what Instagram leaves free. */
export function endPage() {
  const middle =
    (COVERED.header.height + WIDE.width - COVERED.caption.height) / 2;
  return wideShell(
    `${raysOn(MODE, WIDE.height / 2, middle)}
     <div style="position:absolute;left:${middle}px;top:${WIDE.height / 2 + 16}px;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center">
       ${wordmark(440, "10px 12px")}
       <div data-keep="free" class="plate" style="margin-top:44px;background:${token("--gold")};transform:rotate(-1.6deg)"><div class="words" style="font-size:150px;line-height:1.2;padding:18px 84px 10px">Play free</div></div>
     </div>`,
  );
}
