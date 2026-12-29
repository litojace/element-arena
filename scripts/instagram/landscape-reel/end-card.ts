/**
 * The sideways Reel's end card (README.md here): the wordmark, Play free, and
 * what every Reel's last picture carries (owner, 28 Dec): Apple's own white
 * App Store badge, "In-App Purchases", and one quiet line that credits Apple.
 *
 * The badge's file is untouched (toolbox.marketingtools.apple.com, white,
 * en-us; the same one as the New Year Reel's), one in the film, level, still,
 * and clear by at least a quarter of its height all round.
 */
import { readFileSync } from "node:fs";
import { token } from "../../tiktok/tokens";
import { INK, PAPER, raysOn } from "../launch-reel/words";
import { COVERED, TRIM, WIDE } from "./plan";

const BADGE = { file: "scripts/instagram/app-store-white.svg", height: 104 };
/** Apple's own short form of its credit line. */
const CREDIT =
  "Apple, the Apple logo and App Store are trademarks of Apple Inc.";
/** The credit's foot, from the picture's lower edge: past what a tall phone
 * trims off this side (the upright Reels have it 45 px up). */
const CREDIT_UP = TRIM + 10;

/** Bare small words: cream with an ink edge. */
const quiet = (px: number) =>
  `font:600 ${px}px/1.3 Archivo;letter-spacing:.02em;white-space:nowrap;color:${PAPER};-webkit-text-stroke:5px ${INK};paint-order:stroke fill`;

/** Its body, in the middle of what Instagram leaves free. */
export function endCard(mode: string, wordmark: string) {
  const middle =
    (COVERED.header.height + WIDE.width - COVERED.caption.height) / 2;
  const badge = readFileSync(BADGE.file).toString("base64");
  const centred = `position:absolute;left:${middle}px;transform:translateX(-50%)`;
  return `${raysOn(mode, WIDE.height / 2, middle)}
     <div style="${centred};top:${TRIM + 10}px;display:flex;flex-direction:column;align-items:center">
       ${wordmark}
       <div data-keep="free" class="plate" style="margin-top:34px;background:${token("--gold")};transform:rotate(-1.6deg)"><div class="words" style="font-size:118px;line-height:1.2;padding:14px 72px 8px">Play free</div></div>
       <div data-keep="iap" style="margin-top:30px;${quiet(34)}">In-App Purchases</div>
       <img data-keep="badge" alt="" src="data:image/svg+xml;base64,${badge}" style="display:block;margin-top:${BADGE.height / 4 + 4}px;height:${BADGE.height}px">
     </div>
     <div data-keep="credit" style="${centred};bottom:${CREDIT_UP}px;opacity:.85;${quiet(24)}">${CREDIT}</div>`;
}
