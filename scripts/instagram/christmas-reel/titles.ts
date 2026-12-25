/** The words at the end, in the game's own heading font, inside Instagram's
 *  clear area (nothing above 250 px or below 1580 px). */
import antonVi from "../../../apps/client/src/themes/poster/fonts/anton-vietnamese-400-normal.woff2?url";
import { canvas, ease, picture, snowOn, W, type G } from "./kit";
import { MARK, TITLE } from "./story";

const anton = "/assets/fonts/anton-latin-400-normal.woff2";
const WORDS = "MERRY CHRISTMAS";
const MARK_WORDS = ["TUSSLE", "TAILS"] as const;
const S = 2;
/** The words' line. */
const LINE_Y = 374;
/** The wordmark under it, clear of the star (its top is at 492). */
const MARK_Y = 394;

export async function loadFonts() {
  const faces = [
    new FontFace("Anton", `url(${anton})`),
    new FontFace("Anton", `url(${antonVi})`, {
      unicodeRange: "U+0102-0103,U+0110-0111,U+1EA0-1EF9,U+0300-0301,U+0303",
    }),
  ];
  for (const f of faces) document.fonts.add(await f.load());
  mustDraw("Anton", [WORDS, ...MARK_WORDS, "Z"].join(""));
}
/**
 * No font fallback, for words on a canvas (tests/visual/font-fallback.ts
 * reads only the page's own text): a letter the font lacks takes the width
 * of whichever font stands behind it, so its two widths differ.
 */
function mustDraw(family: string, text: string) {
  const g = canvas(8, 8).g;
  const wide = (letter: string, behind: string) => {
    g.font = `400 200px ${family}, ${behind}`;
    return g.measureText(letter).width;
  };
  const lost = [...new Set(text)].filter(
    (letter) => wide(letter, "monospace") !== wide(letter, "serif"),
  );
  if (lost.length)
    throw new Error(`${family} does not draw: ${lost.join(" ")}`);
}

function paintWords() {
  const ink = canvas(W * S, 260 * S);
  const g = ink.g;
  g.scale(S, S);
  g.font = "400 122px Anton";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.letterSpacing = "3px";
  const wide = g.measureText(WORDS).width;
  if (wide > W - 168) throw new Error(`"${WORDS}" is ${wide} px wide`);
  const f = g.createLinearGradient(0, 60, 0, 190);
  f.addColorStop(0, "#fff8e6");
  f.addColorStop(1, "#ffe2b0");
  g.fillStyle = f;
  g.fillText(WORDS, W / 2, 186);
  const caps = snowOn(ink.c, 24, { gap: 30, salt: 8, above: 7 });
  const all = canvas(W * S, 260 * S);
  const a = all.g;
  a.scale(S, S);
  a.font = g.font;
  a.textAlign = "center";
  a.letterSpacing = "3px";
  // A warm glow, then a firm brown foot to stand out from the night.
  a.save();
  a.shadowColor = "rgba(255,180,92,.85)";
  a.shadowBlur = 40 * S;
  a.fillStyle = "#7a3b1c";
  a.fillText(WORDS, W / 2, 192);
  a.restore();
  a.lineJoin = "round";
  a.strokeStyle = "#6a3018";
  a.lineWidth = 7;
  a.strokeText(WORDS, W / 2, 190);
  a.drawImage(ink.c, 0, 0, W, 260);
  a.drawImage(caps, 0, 0, W, 260);
  return all.c;
}
async function paintMark() {
  const icon = await picture("/icons/arena-192.png");
  const w = 300,
    h = 76;
  const { c, g } = canvas(w * S, h * S);
  g.scale(S, S);
  const plate = (dx: number, dy: number, fill: string) => {
    g.beginPath();
    g.moveTo(18 + dx, 5 + dy);
    g.lineTo(w - 12 + dx, 5 + dy);
    g.lineTo(w - 24 + dx, h - 11 + dy);
    g.lineTo(6 + dx, h - 11 + dy);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  plate(6, 6, "rgba(10,10,30,.55)");
  plate(0, 0, "#17131c");
  g.fillStyle = "#fff";
  g.fillRect(25, 12, 46, 46);
  g.drawImage(icon, 27, 14, 42, 42);
  g.font = "400 36px Anton";
  g.textBaseline = "alphabetic";
  g.letterSpacing = "0.6px";
  g.fillStyle = "#fff";
  g.fillText(MARK_WORDS[0], 84, 50);
  const x = 84 + g.measureText(MARK_WORDS[0]).width;
  g.fillStyle = "#ffcf52";
  g.fillText(MARK_WORDS[1], x, 50);
  return { c, w, h };
}

/** (The fonts are loaded first: loadFonts.) */
export async function makeTitles() {
  const words = paintWords();
  const mark = await paintMark();
  return (g: G, t: number) => {
    const a = ease(t, TITLE, TITLE + 0.6);
    if (a) {
      g.globalAlpha = a;
      g.drawImage(words, 0, LINE_Y - 186 - 14 * (1 - a), W, 260);
    }
    const b = ease(t, MARK, MARK + 0.4);
    if (b) {
      g.globalAlpha = b;
      g.drawImage(mark.c, (W - mark.w) / 2, MARK_Y, mark.w, mark.h);
    }
    g.globalAlpha = 1;
  };
}
