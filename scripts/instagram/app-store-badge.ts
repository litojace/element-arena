/**
 * Apple's own white App Store badge on a Reel's last picture (owner, 28 Dec),
 * its file untouched (toolbox.marketingtools.apple.com, white, en-us), by
 * Apple's rules (developer.apple.com/app-store/marketing/guidelines): one in a
 * film, never angled or animated (it only shares its card's fade), clear by a
 * quarter of its height all round, and Apple credited once.
 */
import { picture, W, type G } from "./christmas-reel/kit";
import badgeUrl from "./app-store-white.svg?url";

const WIDE = 119.66407 / 40;
/** Apple's own short form (its guidelines, "Credit lines"): one quiet line. */
const CREDIT =
  "Apple, the Apple logo and App Store are trademarks of Apple Inc.";
/** What the font must draw (no fallback). */
export const CREDIT_LETTERS = CREDIT;

/** Draws the badge at its top and height, and the credit's line low in the
 * frame, out of the content's way (left out: no credit). At the canvas's own
 * alpha. Archivo is loaded by whoever calls. */
export async function makeAppStoreBadge(at: {
  top: number;
  height: number;
  credit?: number;
}) {
  const badge = await picture(badgeUrl);
  return (g: G) => {
    const wide = at.height * WIDE;
    g.save();
    g.drawImage(badge, (W - wide) / 2, at.top, wide, at.height);
    if (at.credit !== undefined) {
      g.globalAlpha *= 0.85;
      g.font = "600 22px Archivo";
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      g.lineJoin = "round";
      g.strokeStyle = "#1b1530";
      g.lineWidth = 4;
      g.wordSpacing = "2px";
      g.fillStyle = "#fff8e6";
      g.strokeText(CREDIT, W / 2, at.credit);
      g.fillText(CREDIT, W / 2, at.credit);
    }
    g.restore();
  };
}
