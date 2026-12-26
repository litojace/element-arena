/** The words at the end, in the game's own heading font, inside Instagram's
 *  clear area (nothing above 250 px or below 1580 px). */
import antonVi from "../../../apps/client/src/themes/poster/fonts/anton-vietnamese-400-normal.woff2?url";
import { canvas, ease, snowOn, W, type G } from "./kit";
import { MARK, TITLE } from "./story";

const anton = "/assets/fonts/anton-latin-400-normal.woff2";
const WORDS = "MERRY CHRISTMAS";
const MARK_WORDS = ["TUSSLE", "TAILS"] as const;
const S = 2;
/** The words' line. */
const LINE_Y = 362;
/** The wordmark under it, clear of the star at rest: its line and size. */
const MARK_Y = 436;
const MARK_SIZE = 52;

export async function loadFonts(words: string = WORDS) {
  const faces = [
    new FontFace("Anton", `url(${anton})`),
    new FontFace("Anton", `url(${antonVi})`, {
      unicodeRange: "U+0102-0103,U+0110-0111,U+1EA0-1EF9,U+0300-0301,U+0303",
    }),
  ];
  for (const f of faces) document.fonts.add(await f.load());
  mustDraw("Anton", [words, ...MARK_WORDS, "Z"].join(""));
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

/** Some words of one colour, lighter at the top. */
type Run = { text: string; top: string; foot: string };
/** The heading's size: the brown edge and the glow are drawn for it. */
const SIZE = 122;

/**
 * One line of the heading's letters, on the film's width: a warm glow, a firm
 * brown foot and edge to stand out from the night, the words, and `snow` on
 * them. `line` is the letters' foot in the picture.
 */
function lettering(
  runs: Run[],
  size: number,
  o: { height: number; line: number; snow?: number },
) {
  const k = size / SIZE;
  const { height, line } = o;
  const layer = () => {
    const { c, g } = canvas(W * S, height * S);
    g.scale(S, S);
    g.font = `400 ${size}px Anton`;
    g.letterSpacing = `${3 * k}px`;
    return { c, g };
  };
  const ink = layer();
  const wide = runs.map((r) => ink.g.measureText(r.text).width);
  const all = wide.reduce((a, b) => a + b, 0);
  const words = runs.map((r) => r.text).join("");
  if (all > W - 168) throw new Error(`"${words}" is ${all} px wide`);
  let from = (W - all) / 2;
  const placed = runs.map((r, i) => {
    const x = from;
    from += wide[i];
    return { ...r, x };
  });
  for (const r of placed) {
    const f = ink.g.createLinearGradient(0, line - 126 * k, 0, line + 4 * k);
    f.addColorStop(0, r.top);
    f.addColorStop(1, r.foot);
    ink.g.fillStyle = f;
    ink.g.fillText(r.text, r.x, line);
  }
  const out = layer();
  const a = out.g;
  a.save();
  a.shadowColor = "rgba(255,180,92,.85)";
  a.shadowBlur = 40 * k * S;
  a.fillStyle = "#7a3b1c";
  for (const r of placed) a.fillText(r.text, r.x, line + 6 * k);
  a.restore();
  a.lineJoin = "round";
  a.strokeStyle = "#6a3018";
  a.lineWidth = 7 * k;
  for (const r of placed) a.strokeText(r.text, r.x, line + 4 * k);
  a.drawImage(ink.c, 0, 0, W, height);
  if (o.snow) {
    const caps = snowOn(ink.c, o.snow, { gap: 30, salt: 8, above: 7 });
    a.drawImage(caps, 0, 0, W, height);
  }
  return (g: G, foot: number) => g.drawImage(out.c, 0, foot - line, W, height);
}

const CREAM = { top: "#fff8e6", foot: "#ffe2b0" };
const GOLD = { top: "#ffdc70", foot: "#ffc33c" };

/** (The fonts are loaded first: loadFonts.) Another film passes its own
 *  words and moments (the New Year film: new-year-reel/). */
export function makeTitles(
  o: {
    words?: string;
    title?: number;
    mark?: number;
    snow?: number;
    /** Fade the words in from light (added light first), never as dark
     *  letters on the night: the New Year film. */
    lightIn?: boolean;
  } = {},
) {
  const words = o.words ?? WORDS,
    at = o.title ?? TITLE,
    markAt = o.mark ?? MARK;
  const heading = lettering([{ text: words, ...CREAM }], SIZE, {
    height: 260,
    line: 186,
    snow: o.snow ?? 24,
  });
  const mark = lettering(
    [
      { text: MARK_WORDS[0], ...CREAM },
      { text: MARK_WORDS[1], ...GOLD },
    ],
    MARK_SIZE,
    { height: 120, line: 80 },
  );
  /** At `k` of the way in: (with lightIn) the words as added light while
   *  they are faint, the painted words taking over as they firm up. */
  const fadeIn = (g: G, k: number, draw: () => void) => {
    if (o.lightIn && k < 1) {
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 1.4 * k * (1 - k);
      draw();
      g.restore();
      g.globalAlpha = k * k;
    } else g.globalAlpha = k;
    draw();
  };
  return (g: G, t: number) => {
    const a = ease(t, at, at + 0.6);
    if (a) fadeIn(g, a, () => heading(g, LINE_Y - 14 * (1 - a)));
    const b = ease(t, markAt, markAt + 0.4);
    if (b) fadeIn(g, b, () => mark(g, MARK_Y));
    g.globalAlpha = 1;
  };
}
