import type { Page } from "@playwright/test";
import { battle as en } from "../../apps/client/src/i18n/areas/battle/en";
import es from "../../apps/client/src/i18n/areas/battle/es";
import ja from "../../apps/client/src/i18n/areas/battle/ja";
import ko from "../../apps/client/src/i18n/areas/battle/ko";
import vi from "../../apps/client/src/i18n/areas/battle/vi";
import zh from "../../apps/client/src/i18n/areas/battle/zh-Hans";

export interface PrismNames {
  turn: string;
  away: string;
}
/** What the two buttons are called, in every language. */
export const PRISM_NAMES = Object.entries({ en, vi, es, zh, ja, ko }).map(
  ([language, words]) => ({
    language,
    names: {
      turn: words["battle.prism.turn"],
      away: words["battle.prism.away"],
    } satisfies PrismNames,
  }),
);

/**
 * The contrast of the names on Turn mirror and Look away (WCAG): the word
 * against its own 2 px ink outline, which is its backdrop on any floor
 * (docs/ui-themes.md, "Bare icons"). 0 when the outline is missing on a side
 * or the button's own dimming fades the name.
 */
export const prismNameContrast = (page: Page) =>
  page.evaluate(() => {
    const pen = document.createElement("canvas").getContext("2d", {
      willReadFrequently: true,
    })!;
    const rgba = (color: string) => {
      pen.clearRect(0, 0, 1, 1);
      pen.fillStyle = color;
      pen.fillRect(0, 0, 1, 1);
      return Array.from(pen.getImageData(0, 0, 1, 1).data);
    };
    const light = (c: number[]) => {
      const f = (v: number) =>
        v / 255 <= 0.03928
          ? v / 255 / 12.92
          : ((v / 255 + 0.055) / 1.055) ** 2.4;
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) + 0.05;
    };
    return Array.from(
      document.querySelectorAll<HTMLElement>("#raid-prism-controls button"),
    ).map((button) => {
      const style = getComputedStyle(button, "::after");
      let shown = Number(style.opacity);
      for (let e: Element | null = button; e; e = e.parentElement)
        shown *= Number(getComputedStyle(e).opacity);
      const outline = [
        ...style.textShadow.matchAll(
          /(rgba?\([^)]*\)) (-?[\d.]+)px (-?[\d.]+)px 0px/g,
        ),
      ].filter(
        ([, color, x, y]) =>
          rgba(color)[3] === 255 && Math.hypot(Number(x), Number(y)) >= 2,
      );
      if (shown < 1 || new Set(outline.map((s) => `${s[2]},${s[3]}`)).size < 8)
        return 0;
      return Math.min(
        ...outline.map((s) => light(rgba(style.color)) / light(rgba(s[1]))),
      );
    });
  });

/**
 * The boss's two buttons with each language's names on: how close each name
 * comes to any other button's circle, and to the other name (CSS px).
 */
export const prismNameRoom = (page: Page, names: PrismNames) =>
  page.evaluate((names) => {
    const pen = document.createElement("canvas").getContext("2d")!;
    const circle = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 };
    };
    const buttons = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".touch-buttons > button, #raid-prism-controls button",
      ),
    );
    const labels = (["turn", "away"] as const).map((key) => {
      const button = document.querySelector<HTMLElement>(
          `[data-prism-${key}]`,
        )!,
        style = getComputedStyle(button, "::after"),
        at = circle(button);
      pen.font = style.font;
      const width = pen.measureText(names[key]).width,
        height = parseFloat(style.height),
        top =
          button.getBoundingClientRect().top +
          button.clientTop +
          parseFloat(style.top);
      return {
        button,
        left: at.x - width / 2,
        right: at.x + width / 2,
        top,
        bottom: top + height,
      };
    });
    const clamp = (v: number, a: number, b: number) =>
      Math.max(a, Math.min(b, v));
    const toCircles = labels.flatMap((l) =>
      buttons
        .filter((b) => b !== l.button)
        .map((b) => {
          const c = circle(b);
          return (
            Math.hypot(
              c.x - clamp(c.x, l.left, l.right),
              c.y - clamp(c.y, l.top, l.bottom),
            ) - c.r
          );
        }),
    );
    const [a, b] = labels;
    return {
      buttons: Math.min(...toCircles),
      names: Math.max(
        a.left - b.right,
        b.left - a.right,
        a.top - b.bottom,
        b.top - a.bottom,
      ),
    };
  }, names);
