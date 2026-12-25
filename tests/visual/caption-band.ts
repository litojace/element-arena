import type { Page } from "@playwright/test";
import { LANDMARKS } from "./painted-landmarks";

/**
 * The narrator's band: a caption is cream with an ink edge, in the middle of
 * its panel's top, and the panel leaves it room there (owner, 25 Dec: "lời
 * dẫn luôn là chữ trắng viền đen, canh giữa phía trên khung"). Read from what
 * is drawn: the letters' own ink, a figure's or a thing's solid pixels, a
 * bubble's paper, a name's and a sound's letters.
 */

/** The panel being read. */
const PANEL = ".story-comic .sc-page.is-current .sc-panel.is-playing";
/** The moments it is stopped at, from its caption's fade to its end. */
const SHARES = [0, 0.2, 0.4, 0.6, 0.8, 1];

/** Clear air round the letters, in lines of them: under the last, */
const UNDER = 0.25;
/** and beside the widest. */
const BESIDE = 0.35;
/** Off the panel's edge, at least. */
const OFF_EDGE = 0.3;
/** Only the rim of a thing's outline: not in the band yet, px. */
const RIM = 1;
/** Fainter than this, a thing isn't there. */
const SEEN = 0.15;

/** Something in the band, or a word out of its place. */
export interface InBand {
  what: string;
  /** How far in it comes, in lines of the caption. */
  lines: number;
}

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

/** What stands in the band of the panel being read, as it is now. */
const inBand = (page: Page): Promise<InBand[]> =>
  page.evaluate(
    ({ selector, landmarks, UNDER, BESIDE, OFF_EDGE, RIM, SEEN }) => {
      interface Box {
        left: number;
        top: number;
        right: number;
        bottom: number;
      }
      const panel = document.querySelector<HTMLElement>(selector)!;
      const caption = panel.querySelector<HTMLElement>(".sc-caption")!;
      const line = 1.35 * parseFloat(getComputedStyle(caption).fontSize);
      const pen = document.createElement("canvas").getContext("2d")!;
      const opacityOf = (e: Element) => {
        let seen = 1;
        for (let at: Element | null = e; at && at !== panel;)
          ((seen *= parseFloat(getComputedStyle(at).opacity)),
            (at = at.parentElement));
        return seen;
      };
      /** Each line's letters, from their highest ink to their lowest. */
      const inkOf = (root: Element): Box[] => {
        const boxes: Box[] = [];
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const node = walk.currentNode as Text;
          const style = getComputedStyle(node.parentElement!);
          pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          const upper = style.textTransform === "uppercase";
          const range = document.createRange();
          const rows = new Map<number, { row: DOMRect[]; said: string }>();
          for (let i = 0; i < node.data.length; i++) {
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const r = range.getBoundingClientRect();
            if (!r.width) continue;
            const key = Math.round(r.top);
            const held = rows.get(key) ?? { row: [], said: "" };
            held.row.push(r);
            held.said += node.data[i];
            rows.set(key, held);
          }
          for (const { row, said } of rows.values()) {
            const m = pen.measureText(upper ? said.toUpperCase() : said);
            const base = row[0].top + m.fontBoundingBoxAscent;
            boxes.push({
              left: Math.min(...row.map((r) => r.left)),
              right: Math.max(...row.map((r) => r.right)),
              top: base - m.actualBoundingBoxAscent,
              bottom: base + m.actualBoundingBoxDescent,
            });
          }
        }
        return boxes;
      };

      const letters = inkOf(caption);
      const words: Box = {
        left: Math.min(...letters.map((l) => l.left)),
        top: Math.min(...letters.map((l) => l.top)),
        right: Math.max(...letters.map((l) => l.right)),
        bottom: Math.max(...letters.map((l) => l.bottom)),
      };
      const outer = panel.getBoundingClientRect();
      const frame: Box = {
        left: outer.left + panel.clientLeft,
        top: outer.top + panel.clientTop,
        right: outer.left + panel.clientLeft + panel.clientWidth,
        bottom: outer.top + panel.clientTop + panel.clientHeight,
      };
      const band: Box = {
        left: words.left - BESIDE * line,
        top: frame.top,
        right: words.right + BESIDE * line,
        bottom: words.bottom + UNDER * line,
      };
      /** How far a box comes into the band from its nearest side, px. */
      const deep = (b: Box) =>
        Math.min(
          band.bottom - b.top,
          b.right - band.left,
          band.right - b.left,
          b.bottom - band.top,
        );
      const out: InBand[] = [];
      const say = (what: string, px: number) => {
        if (px > RIM) out.push({ what, lines: px / line });
      };

      const middle = (b: Box) => (b.left + b.right) / 2;
      say(
        "its words are off the middle",
        Math.abs(middle(words) - middle(frame)),
      );
      const free = {
        left: words.left - frame.left,
        top: words.top - frame.top,
        right: frame.right - words.right,
      };
      for (const [side, px] of Object.entries(free))
        say(`its words are near the panel's ${side}`, OFF_EDGE * line - px);

      for (const picture of panel.querySelectorAll<HTMLCanvasElement>(
        "canvas.sc-actor, canvas.sc-prop",
      )) {
        // (A dark crowd in the scenery's own layer is scenery.)
        if (picture.matches(".sc-layer .is-silhouette")) continue;
        const at = picture.getBoundingClientRect();
        if (deep(at) <= 0 || opacityOf(picture) < SEEN) continue;
        const { width, height } = picture;
        const px = picture
          .getContext("2d")!
          .getImageData(0, 0, width, height).data;
        const across = at.width / width,
          down = at.height / height;
        const step = Math.max(1, Math.floor(1 / across));
        let most = 0;
        for (let y = 0; y < height; y += step)
          for (let x = 0; x < width; x += step)
            if (px[(y * width + x) * 4 + 3] >= 200) {
              const left = at.left + x * across,
                top = at.top + y * down;
              const right = left + across * step,
                bottom = top + down * step;
              // (What is past the panel's edge isn't drawn.)
              if (bottom < frame.top || right < frame.left) continue;
              if (left > frame.right) continue;
              most = Math.max(most, deep({ left, top, right, bottom }));
            }
        say(picture.dataset.who ?? picture.dataset.picture ?? "a thing", most);
      }
      for (const path of panel.querySelectorAll<SVGPathElement>(
        ".sc-part.is-paper path",
      )) {
        if (opacityOf(path) < SEEN) continue;
        const matrix = path.getScreenCTM()!;
        const whole = path.getTotalLength();
        let most = 0;
        for (let d = 0; d <= whole; d += 2) {
          const { x, y } = path.getPointAtLength(d).matrixTransform(matrix);
          most = Math.max(most, deep({ left: x, right: x, top: y, bottom: y }));
        }
        say(
          `bubble ${path.closest<SVGElement>(".sc-part")!.dataset.index}`,
          most,
        );
      }
      for (const e of panel.querySelectorAll(
        ".sc-bubble.is-named .sc-who, .sc-you, .sc-sound, .sc-lettered",
      )) {
        if (opacityOf(e) < SEEN) continue;
        say(
          `"${e.textContent!.trim()}"`,
          Math.max(0, ...inkOf(e).map((ink) => deep(ink))),
        );
      }
      for (const img of panel.querySelectorAll<HTMLImageElement>(
        "img.sc-scene",
      )) {
        const name = /([\w-]+)\.webp/.exec(img.src)?.[1] ?? "";
        const at = img.getBoundingClientRect();
        const x = (percent: number) => at.left + (at.width * percent) / 100;
        const y = (percent: number) => at.top + (at.height * percent) / 100;
        for (const { what, boxes } of landmarks[name] ?? [])
          for (const [left, top, right, bottom] of boxes)
            say(
              what,
              deep({
                left: x(left),
                top: y(top),
                right: x(right),
                bottom: y(bottom),
              }),
            );
      }
      return out;
    },
    {
      selector: PANEL,
      landmarks: LANDMARKS,
      UNDER,
      BESIDE,
      OFF_EDGE,
      RIM,
      SEEN,
    },
  );

/** Whether the panel is a photograph somebody took, in its paper frame. */
export const onPhoto = (page: Page): Promise<boolean> =>
  page.evaluate(
    (selector) =>
      document.querySelector(selector)!.classList.contains("is-photo"),
    PANEL,
  );

/** The deepest each thing comes into the band while the panel plays. */
export async function bandOf(page: Page): Promise<InBand[]> {
  const most = new Map<string, number>();
  for (const share of SHARES) {
    await stopAt(page, share);
    for (const { what, lines } of await inBand(page))
      most.set(what, Math.max(lines, most.get(what) ?? 0));
  }
  return [...most].map(([what, lines]) => ({ what, lines }));
}

/** Whether the caption is cream with an ink edge all round, thick enough to
 *  read it by on any scene. */
export const captionStyled = (page: Page): Promise<boolean> =>
  page.evaluate((selector) => {
    const caption = document.querySelector(`${selector} .sc-caption`)!;
    const pen = document.createElement("canvas").getContext("2d")!;
    const rgb = (color: string) => {
      pen.fillStyle = color;
      pen.fillRect(0, 0, 1, 1);
      return pen.getImageData(0, 0, 1, 1).data.join();
    };
    const root = getComputedStyle(document.documentElement);
    const token = (name: string) => rgb(root.getPropertyValue(name));
    const { color, textShadow } = getComputedStyle(caption);
    // Each shadow computes to its color, then its offsets and its blur.
    const edge = [
      ...textShadow.matchAll(/(\w+\([^)]*\)) (-?[\d.]+)px (-?[\d.]+)px 0px/g),
    ].filter(([, ink]) => rgb(ink) === token("--ink"));
    const reaches = (x: number, y: number) =>
      edge.some(([, , dx, dy]) => +dx * x + +dy * y >= 1.4);
    const ways = [0, 45, 90, 135, 180, 225, 270, 315].map(
      (turn) => (turn * Math.PI) / 180,
    );
    return (
      rgb(color) === token("--paper") &&
      ways.every((way) => reaches(Math.cos(way), Math.sin(way)))
    );
  }, PANEL);
