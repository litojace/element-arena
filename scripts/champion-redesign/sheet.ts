import { readFileSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import {
  creatureSvg,
  type CreaturePart,
  type Mood,
  type SkinLook,
} from "../../apps/client/src/creature-design";
import type { Facing } from "../../apps/client/src/animation/controller";
import {
  useRedesign,
  type Redesign,
} from "../../apps/client/src/champion-redesign/registry";
import { withPage } from "./browser";

const FONTS = "apps/client/public/assets/fonts/";
const face = (name: string, file: string, weight: string) =>
  `@font-face{font-family:${name};font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(FONTS + file).toString("base64")})}`;
/** The game's own fonts (Latin: the sheets are in English). */
const CSS = `${face("Archivo", "archivo-latin-wght-normal.woff2", "100 900")}${face("Anton", "anton-latin-400-normal.woff2", "400")}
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
  }: {
    dir?: Facing;
    look?: SkinLook | null;
    mood?: Mood;
    part?: CreaturePart;
    shadow?: boolean;
    viewBox?: string;
  } = {},
) {
  useRedesign(id, design);
  const svg = creatureSvg(id, dir, part, viewBox, mood, look);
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
