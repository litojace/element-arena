/**
 * The end card, over the last gag's scene as it plays on: the wordmark, PLAY
 * FREE in gold (the main action's colour) and the In-App Purchases note in
 * cream, bare words with the ink edge (no box: words only read), inside
 * Instagram's clear area (nothing above 250 px or below 1580 px), clear of
 * the fighters' heads. Each fades in; nothing blinks.
 */
import { ease, picture, W, type G } from "../christmas-reel/kit";
import badgeUrl from "./app-store-white.svg?url";
import { END_CARD } from "./story";

const ANTON = "/assets/fonts/anton-latin-400-normal.woff2";
const ARCHIVO = "/assets/fonts/archivo-latin-wght-normal.woff2";
const INK = "#1b1530";
const CREAM = "#fff8e6";
const GOLD = { top: "#ffdc70", foot: "#ffc33c" };
export const END = END_CARD;
/**
 * Apple's own white App Store badge (owner, 28 Dec), its file untouched
 * (toolbox.marketingtools.apple.com, white, en-us), by Apple's rules: one in
 * the film, never angled or animated (it only shares the card's fade), clear by
 * a quarter of its height all round, and Apple credited once.
 */
const BADGE = { height: 124, wide: 119.66407 / 40, top: 620 };
const CREDIT = [
  "Apple, the Apple logo and App Store are trademarks of Apple Inc.,",
  "registered in the U.S. and other countries.",
];
const CREDIT_AT = { y: 806, line: 32, size: 25 };

/** No font fallback: a letter the font lacks measures as whatever stands behind it. */
function mustDraw(font: string, text: string) {
  const g = document.createElement("canvas").getContext("2d")!;
  const wide = (ch: string, behind: string) => {
    g.font = `${font}, ${behind}`;
    return g.measureText(ch).width;
  };
  const lost = [...new Set(text.replace(/\s/g, ""))].filter(
    (ch) => wide(ch, "serif") !== wide(ch, "monospace"),
  );
  if (lost.length) throw new Error(`${font} does not draw: ${lost.join(" ")}`);
}

export async function makeEndCard() {
  for (const [family, url, desc] of [
    ["Anton", ANTON, {}],
    ["Archivo", ARCHIVO, { weight: "100 900" }],
  ] as const) {
    document.fonts.add(await new FontFace(family, `url(${url})`, desc).load());
  }
  mustDraw("400 100px Anton", "TUSSLETAILS PLAY FREE");
  mustDraw("600 40px Archivo", "In-App Purchases" + CREDIT.join(""));
  const badge = await picture(badgeUrl);

  const words = (
    g: G,
    text: string,
    y: number,
    size: number,
    fill: string | CanvasGradient,
    edge: number,
  ) => {
    g.font = `400 ${size}px Anton`;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.lineJoin = "round";
    g.fillStyle = "rgba(0,0,0,.45)";
    g.fillText(text, W / 2 + 6, y + 8);
    g.strokeStyle = INK;
    g.lineWidth = edge;
    g.strokeText(text, W / 2, y);
    g.fillStyle = fill;
    g.fillText(text, W / 2, y);
  };
  /** `dy` moves the words down (the story still sets them under the fighters). */
  return (g: G, t: number, dy = 0) => {
    g.save();
    g.translate(0, dy);
    // A soft shade behind the words so they read over any scene (the film's
    // top; the story's words, low on the paving, read on their ink edge).
    const s = dy ? 0 : ease(t, 0, 0.4);
    const shade = g.createLinearGradient(0, 180, 0, 760);
    shade.addColorStop(0, `rgba(20,14,40,${0.55 * s})`);
    shade.addColorStop(1, "rgba(20,14,40,0)");
    g.fillStyle = shade;
    g.fillRect(0, 0, W, 760);
    const a = ease(t, 0.1, 0.5),
      b = ease(t, 0.45, 0.85),
      c = ease(t, 0.75, 1.1);
    g.save();
    if (a) {
      g.globalAlpha = a;
      g.font = "400 93px Anton";
      g.textAlign = "center";
      const tw = g.measureText("TUSSLETAILS").width,
        left = W / 2 - tw / 2,
        tussle = g.measureText("TUSSLE").width;
      g.textAlign = "left";
      g.lineJoin = "round";
      for (const [text, x, fill] of [
        ["TUSSLE", left, CREAM],
        ["TAILS", left + tussle, GOLD.top],
      ] as const) {
        g.fillStyle = "rgba(0,0,0,.45)";
        g.fillText(text, x + 6, 360 + 8);
        g.strokeStyle = INK;
        g.lineWidth = 13;
        g.strokeText(text, x, 360);
        g.fillStyle = fill;
        g.fillText(text, x, 360);
      }
    }
    // (Not on the story still: it has the wordmark and PLAY FREE alone.)
    if (a && !dy) {
      const { height, wide, top } = BADGE;
      g.drawImage(badge, (W - height * wide) / 2, top, height * wide, height);
      g.font = `600 ${CREDIT_AT.size}px Archivo`;
      g.textAlign = "center";
      g.lineJoin = "round";
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.wordSpacing = "3px";
      g.fillStyle = CREAM;
      CREDIT.forEach((text, i) => {
        const y = CREDIT_AT.y + i * CREDIT_AT.line;
        g.strokeText(text, W / 2, y);
        g.fillText(text, W / 2, y);
      });
      g.wordSpacing = "0px";
    }
    if (b) {
      g.globalAlpha = b;
      const k = 0.92 + 0.08 * b;
      g.save();
      g.translate(W / 2, 505);
      g.scale(k, k);
      g.translate(-W / 2, -505);
      const gold = g.createLinearGradient(0, 400, 0, 505);
      gold.addColorStop(0, GOLD.top);
      gold.addColorStop(1, GOLD.foot);
      words(g, "PLAY FREE", 505, 132, gold, 14);
      g.restore();
    }
    if (c) {
      g.globalAlpha = c;
      g.font = "600 38px Archivo";
      g.textAlign = "center";
      g.lineJoin = "round";
      g.strokeStyle = INK;
      g.lineWidth = 7;
      g.strokeText("In-App Purchases", W / 2, 572);
      g.fillStyle = CREAM;
      g.fillText("In-App Purchases", W / 2, 572);
    }
    g.restore();
    g.restore();
  };
}
