import type { Page } from "@playwright/test";

/** A box on the screen, CSS pixels. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface FigureOnPage {
  who: string;
  /** Its solid pixels, not its picture's clear border. */
  body: Box;
  shade?: Box;
  /** What it is up on, if anything (ComicActor.on). */
  on?: string;
}

/** Each shown panel's figures and shadows, where they rest. */
export function figuresOnPage(page: Page) {
  return page.evaluate(() => {
    const boxOf = ({ x, y, width, height }: DOMRect): Box => ({
      x,
      y,
      width,
      height,
    });
    /** Where the rows (or columns) with a real run of solid pixels lie. */
    const spanOf = (counts: Uint32Array, least: number) => ({
      from: counts.findIndex((n) => n >= least),
      to: counts.findLastIndex((n) => n >= least) + 1,
    });
    const bodyOf = (figure: HTMLCanvasElement): Box => {
      const { width, height } = figure;
      const px = figure
        .getContext("2d")!
        .getImageData(0, 0, width, height).data;
      const rows = new Uint32Array(height),
        columns = new Uint32Array(width);
      for (let i = 0; i < width * height; i++)
        if (px[i * 4 + 3] >= 200) {
          rows[Math.floor(i / width)]++;
          columns[i % width]++;
        }
      const down = spanOf(rows, Math.max(3, width * 0.02));
      const across = spanOf(columns, Math.max(3, height * 0.02));
      const at = figure.getBoundingClientRect();
      return {
        x: at.x + (at.width * across.from) / width,
        y: at.y + (at.height * down.from) / height,
        width: (at.width * (across.to - across.from)) / width,
        height: (at.height * (down.to - down.from)) / height,
      };
    };
    const panels = document.querySelectorAll<HTMLElement>(
      ".story-comic .sc-page.is-current .sc-panel.is-shown",
    );
    return [...panels].map((panel) => ({
      box: boxOf(panel.getBoundingClientRect()),
      figures: [...panel.querySelectorAll<HTMLCanvasElement>(".sc-actor")].map(
        (figure): FigureOnPage => {
          const shade = panel.querySelector(
            `.sc-shade[data-actor="${figure.dataset.actor}"]`,
          );
          return {
            who: figure.dataset.who!,
            body: bodyOf(figure),
            shade: shade ? boxOf(shade.getBoundingClientRect()) : undefined,
            on: figure.dataset.on,
          };
        },
      ),
    }));
  });
}
