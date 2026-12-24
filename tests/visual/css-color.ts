import type { Page } from "@playwright/test";

/** Any CSS color resolved to RGB through a canvas: Poster's computed colors
 * can come back as oklch(). Sent to the page as text. */
const resolver = () => {
  const ctx = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  })!;
  return (css: string) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
  };
};

/** The page's custom properties (`--tx-ok`), each as RGB. */
export const tokenColors = <Name extends string>(
  page: Page,
  names: readonly Name[],
) =>
  page.evaluate(
    ([names, resolve]) => {
      const rgb = new Function(`return (${resolve})`)()();
      const root = getComputedStyle(document.documentElement);
      return Object.fromEntries(
        (names as string[]).map((name) => [
          name,
          rgb(root.getPropertyValue(name).trim()),
        ]),
      );
    },
    [names as unknown as string[], resolver.toString()] as const,
  ) as Promise<Record<Name, number[]>>;

/** The text (or icon) color of the first match, as RGB; null for no match. */
export const colorOf = (page: Page, selector: string) =>
  page.evaluate(
    ([selector, resolve]) => {
      const rgb = new Function(`return (${resolve})`)()();
      const el = document.querySelector(selector);
      return el ? (rgb(getComputedStyle(el).color) as number[]) : null;
    },
    [selector, resolver.toString()] as const,
  );
