import type { Page } from "@playwright/test";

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
