import type { Page } from "@playwright/test";
import { decodePng } from "./png";

/**
 * The narrator's words on a comic's panel against the painted backdrop
 * behind them (owner, 22 Dec: an ink caption on a night sky can't be read).
 * The panel is stopped at several moments, since its camera slides the
 * picture under the words; its words are hidden and the pixels under each
 * word are read from a screenshot.
 */

/** WCAG AA for words of this size, to the middle of the pixels behind. */
export const CAPTION_CONTRAST = 4.5;
/** A pixel nearer than this to the words' color blurs into them... */
const CLOSE = 3;
/** ...and more than this share of a word's box is a thing running through it. */
export const THROUGH_MAX = 0.06;

type Rgb = [number, number, number];
interface Word {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const channel = (v: number) =>
  v <= 10.31475 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4;
const luminance = ([r, g, b]: Rgb) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const contrast = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** The panel being read, and its caption. */
const PANEL = ".story-comic .sc-page.is-current .sc-panel.is-playing";

/** Stop the panel at `share` of the way from its caption's fade to its end. */
const stopAt = (page: Page, share: number) =>
  page.evaluate(
    ({ panel, share }) => {
      const node = document.querySelector(panel)!;
      const all = node.getAnimations({ subtree: true });
      const end = (a: Animation) =>
        Number(a.effect!.getComputedTiming().endTime);
      const caption = node.querySelector(".sc-caption")!;
      const shown = Math.max(0, ...caption.getAnimations().map(end));
      const last = Math.max(shown, ...all.map(end).filter(Number.isFinite));
      for (const a of all) {
        a.pause();
        a.currentTime = shown + (last - shown) * share;
      }
    },
    { panel: PANEL, share },
  );

/** Each word's own box on each line, and the caption's color. */
const captionWords = (page: Page) =>
  page.evaluate((panel) => {
    const caption = document.querySelector(`${panel} .sc-caption`)!;
    const text = caption.firstChild as Text;
    const range = document.createRange();
    const words: Word[] = [];
    // Chinese and Japanese have no spaces: a few letters at a time.
    for (const m of text.data.matchAll(
      /[\u3040-\u30ff\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]{1,3}|[^\s\u3040-\u30ff\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g,
    )) {
      range.setStart(text, m.index);
      range.setEnd(text, m.index + m[0].length);
      for (const r of range.getClientRects())
        words.push({
          text: m[0],
          x: r.x,
          y: r.y,
          width: r.width,
          height: r.height,
        });
    }
    // Any color syntax: paint one pixel and read it back.
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.fillStyle = getComputedStyle(caption).color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return { words, color: [r, g, b] as Rgb, across: innerWidth };
  }, PANEL);

/** The strip of the screen, in whole CSS pixels, that holds every word. */
function stripOf(words: Word[], across: number) {
  const x = Math.max(0, Math.floor(Math.min(...words.map((w) => w.x))));
  const y = Math.max(0, Math.floor(Math.min(...words.map((w) => w.y))));
  const right = Math.ceil(Math.max(...words.map((w) => w.x + w.width)));
  const bottom = Math.ceil(Math.max(...words.map((w) => w.y + w.height)));
  return { x, y, width: Math.min(right, across) - x, height: bottom - y };
}

/**
 * What is wrong with the caption of the panel being read: a word under
 * CAPTION_CONTRAST, or with something of its own color running through it.
 */
export async function captionProblems(page: Page, where: string) {
  const problems = new Map<string, string>();
  for (const share of [0, 0.35, 0.7, 1]) {
    await stopAt(page, share);
    const { words, color, across } = await captionWords(page);
    const hide = await page.addStyleTag({
      content: `.story-comic :is(.sc-caption, .sc-bubble-slot, .sc-sound, .sc-bubble-link) { visibility: hidden !important; }`,
    });
    const strip = stripOf(words, across);
    const shot = decodePng(await page.screenshot({ clip: strip }));
    await hide.evaluate((s) => (s as Element).remove());
    const scale = shot.width / strip.width;
    const ink = luminance(color);
    for (const w of words) {
      const behind: number[] = [];
      for (
        let y = Math.floor((w.y - strip.y) * scale);
        y < Math.ceil((w.y - strip.y + w.height) * scale);
        y++
      )
        for (
          let x = Math.floor((w.x - strip.x) * scale);
          x < Math.ceil((w.x - strip.x + w.width) * scale);
          x++
        ) {
          const i = (y * shot.width + x) * 4;
          behind.push(
            luminance([shot.data[i], shot.data[i + 1], shot.data[i + 2]]),
          );
        }
      behind.sort((a, b) => a - b);
      const middle = contrast(ink, behind[behind.length >> 1]);
      const through =
        behind.filter((l) => contrast(ink, l) < CLOSE).length / behind.length;
      const say = (what: string) =>
        problems.set(
          `${w.text} ${what.split(" ")[0]}`,
          `${where}: "${w.text}" ${what} (${Math.round(share * 100)}% through the panel)`,
        );
      if (middle < CAPTION_CONTRAST)
        say(`contrast ${middle.toFixed(2)}, needs ${CAPTION_CONTRAST}`);
      if (through > THROUGH_MAX)
        say(
          `crossed: ${(through * 100).toFixed(0)}% of its box is close to its own color`,
        );
    }
  }
  return [...problems.values()];
}
