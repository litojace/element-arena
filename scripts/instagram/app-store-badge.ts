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
/** The form Apple gives for what is seen outside the U.S. too. */
const CREDIT = [
  "Apple, the Apple logo and App Store are trademarks of Apple Inc.,",
  "registered in the U.S. and other countries.",
];
/** What the font must draw (no fallback). */
export const CREDIT_LETTERS = CREDIT.join("");

/** Draws both, at the canvas's own alpha: the badge's top and height, and the
 * credit's first line, low and out of the content's way. Archivo is loaded by
 * whoever calls. */
export async function makeAppStoreBadge(at: {
  top: number;
  height: number;
  credit: number;
}) {
  const badge = await picture(badgeUrl);
  return (g: G) => {
    const wide = at.height * WIDE;
    g.save();
    g.drawImage(badge, (W - wide) / 2, at.top, wide, at.height);
    g.font = "600 25px Archivo";
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.lineJoin = "round";
    g.strokeStyle = "#1b1530";
    g.lineWidth = 5;
    g.wordSpacing = "3px";
    g.fillStyle = "#fff8e6";
    CREDIT.forEach((text, i) => {
      const y = at.credit + i * 32;
      g.strokeText(text, W / 2, y);
      g.fillText(text, W / 2, y);
    });
    g.restore();
  };
}
