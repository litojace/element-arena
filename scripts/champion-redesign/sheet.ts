import { readFileSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import {
  creatureSvg,
  type AnyMood,
  type CreaturePart,
  type SkinLook,
} from "../../apps/client/src/creature-design";
import type { Gaze } from "../../apps/client/src/art/story-faces";
import type { Facing } from "../../apps/client/src/animation/controller";
import {
  useRedesign,
  type Redesign,
} from "../../apps/client/src/champion-redesign/registry";
import { withPage } from "./browser";

const FONTS = "apps/client/public/assets/fonts/";
const POSTER_FONTS = "apps/client/src/themes/poster/fonts/";
const face = (name: string, file: string, weight: string, range = "") =>
  `@font-face{font-family:${name};font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(file).toString("base64")});${range}}`;
/** The marks only the Vietnamese halves hold (Fontsource's own range). */
const VIETNAMESE =
  "unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB";
/** The game's own fonts, each in both halves. */
const CSS = `${face("Archivo", `${FONTS}archivo-latin-wght-normal.woff2`, "100 900")}${face("Archivo", `${POSTER_FONTS}archivo-vietnamese-wght-normal.woff2`, "100 900", VIETNAMESE)}${face("Anton", `${FONTS}anton-latin-400-normal.woff2`, "400")}${face("Anton", `${POSTER_FONTS}anton-vietnamese-400-normal.woff2`, "400", VIETNAMESE)}
*{box-sizing:border-box}body{margin:0;background:#efe6d2;color:#141414;font:600 17px/1.3 Archivo}
main{padding:28px;width:max-content}h1{font:400 40px/1.25 Anton;margin:0 0 4px}
h2{font:400 26px/1.3 Anton;margin:22px 0 8px}p{margin:0 0 14px;max-width:1500px;font-weight:500}
.row{display:flex;gap:10px;margin-bottom:10px}figure{margin:0;position:relative;background:#a9bacb}
figcaption{position:absolute;left:10px;bottom:7px;right:10px}
svg{display:block}.ink svg{filter:brightness(0)}`;

let drawn = 0;
/** One picture from the game's renderer, in the design given (null: today's). */
export function picture(
  id: CharacterId,
  design: Redesign | null,
  {
    dir = "down",
    look = null,
    mood = "normal",
    part,
    shadow = true,
    viewBox,
    gaze,
  }: {
    dir?: Facing;
    look?: SkinLook | null;
    mood?: AnyMood;
    part?: CreaturePart;
    shadow?: boolean;
    viewBox?: string;
    gaze?: Gaze;
  } = {},
) {
  useRedesign(id, design);
  const svg = creatureSvg(id, dir, part, viewBox, mood, look, false, gaze);
  useRedesign(id, null);
  // Several drawings share the page: each keeps its own gradient ids.
  const own = `n${drawn++}-`;
  const named = svg
    .replace(/\bid="/g, `id="${own}`)
    .replace(/url\(#/g, `url(#${own}`)
    .replace(/href="#/g, `href="#${own}`);
  return shadow
    ? named
    : named.replace(/<ellipse class="fighter-shadow"[^>]*>/, "");
}

/**
 * Saves a labeled sheet, sized to what it holds; `clear` leaves out the
 * paper, for a label laid over a clip.
 */
export async function saveSheet(
  out: string,
  body: string,
  css = "",
  scale = 1,
  clear = false,
) {
  await withPage({ width: 1700, height: 900, scale }, async (page) => {
    await page.setContent(
      `<!doctype html><meta charset="utf-8"><style>${CSS}${css}</style><main>${body}</main>`,
    );
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.locator("main").screenshot({ path: out, omitBackground: clear });
  });
}
