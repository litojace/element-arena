/**
 * The end card, over the last gag's scene as it plays on: the game's logo
 * (owner, 30 Dec: "đổi logo to hơn đi cho đồng bộ nhé"), PLAY
 * FREE in gold (the main action's colour) and the In-App Purchases note in
 * cream, bare words with the ink edge (no box: words only read), inside
 * Instagram's clear area (nothing above 250 px or below 1580 px), clear of
 * the fighters' heads. Each fades in; nothing blinks.
 */
import { makeGameLogo } from "../game-logo";
import { CREDIT_LETTERS, makeAppStoreBadge } from "../app-store-badge";
import { ease, W, type G } from "../christmas-reel/kit";
import { END_CARD } from "./story";

const ANTON = "/assets/fonts/anton-latin-400-normal.woff2";
const ARCHIVO = "/assets/fonts/archivo-latin-wght-normal.woff2";
const INK = "#1b1530";
const CREAM = "#fff8e6";
/** Where each line stands (px): on the film, over the fighters' heads; on the
 *  story still, under the feet. `size` is PLAY FREE's. */
const FILM = {
  logo: { top: 234, width: 480 },
  free: 658,
  size: 104,
  note: 711,
};
const STORY = {
  logo: { top: 1312, width: 270 },
  free: 1596,
  size: 104,
  note: 1654,
};
const BADGE = 748;
const GOLD = { top: "#ffdc70", foot: "#ffc33c" };
export const END = END_CARD;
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
  mustDraw("400 100px Anton", "PLAY FREE");
  mustDraw("600 40px Archivo", "In-App Purchases" + CREDIT_LETTERS);
  // Under the words; its credit at the very bottom (owner, 28 Dec).
  const badge = await makeAppStoreBadge({
    top: BADGE,
    height: 124,
    credit: 1868,
  });

  const logos = {
    film: await makeGameLogo(FILM.logo),
    story: await makeGameLogo(STORY.logo),
  };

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
  return (g: G, t: number, story = false) => {
    const at = story ? STORY : FILM;
    // A soft shade behind the words so they read over any scene (the film's
    // top; the story's words, low on the paving, read on their ink edge).
    g.save();
    const s = story ? 0 : ease(t, 0, 0.4);
    const shade = g.createLinearGradient(0, 180, 0, 900);
    shade.addColorStop(0, `rgba(20,14,40,${0.55 * s})`);
    shade.addColorStop(1, "rgba(20,14,40,0)");
    g.fillStyle = shade;
    g.fillRect(0, 0, W, 900);
    const a = ease(t, 0.1, 0.5),
      b = ease(t, 0.45, 0.85),
      c = ease(t, 0.75, 1.1);
    logos[story ? "story" : "film"](g, t - 0.1);
    // (Not on the story still: it has the logo and PLAY FREE alone.)
    if (a && !story) {
      g.globalAlpha = a;
      badge(g);
    }
    if (b) {
      g.globalAlpha = b;
      const k = 0.92 + 0.08 * b;
      g.save();
      g.translate(W / 2, at.free);
      g.scale(k, k);
      g.translate(-W / 2, -at.free);
      const gold = g.createLinearGradient(0, at.free - 84, 0, at.free);
      gold.addColorStop(0, GOLD.top);
      gold.addColorStop(1, GOLD.foot);
      words(g, "PLAY FREE", at.free, at.size, gold, 13);
      g.restore();
    }
    if (c) {
      g.globalAlpha = c;
      g.font = "600 38px Archivo";
      g.textAlign = "center";
      g.lineJoin = "round";
      g.strokeStyle = INK;
      g.lineWidth = 7;
      g.strokeText("In-App Purchases", W / 2, at.note);
      g.fillStyle = CREAM;
      g.fillText("In-App Purchases", W / 2, at.note);
    }
    g.restore();
  };
}
