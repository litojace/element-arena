/**
 * The words over a kit clip (kit-clip.ts): one see-through picture a caption,
 * drawn by the browser in Poster's Anton, both halves (docs/ui-themes.md,
 * "Fonts: no fallback"; the check runs before a picture is written).
 */
import { join } from "node:path";
import { chromium } from "playwright";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { FONT_FACES } from "../app-store/fonts";

export interface Caption {
  /** The skill's name. */
  title: string;
  /** Which sound this is, and its colour. */
  label: string;
  colour: string;
}

/** Poster's ink and cream (docs/ui-themes.md). */
const INK = "#0d0b0a",
  CREAM = "#f6ead0";

const page = ({ title, label, colour }: Caption) => `<!doctype html><style>
  ${FONT_FACES}
  body { margin: 0; font-family: Anton; text-transform: uppercase; }
  main { position: absolute; left: 34px; bottom: 26px; }
  p { width: max-content; margin: 0 0 8px; padding: 10px 22px;
      background: ${INK}; line-height: 1.25; }
</style><main>
  <p style="font-size: 64px; color: ${CREAM}">${title}</p>
  <p style="font-size: 40px; color: ${colour}">${label}</p>
</main>`;

/** Draws each caption the size of the film; the pictures' paths, in order. */
export async function drawCaptions(
  captions: readonly Caption[],
  size: { width: number; height: number },
  folder: string,
): Promise<string[]> {
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM,
  });
  try {
    const tab = await browser.newPage({ viewport: size });
    const paths: string[] = [];
    for (const [i, caption] of captions.entries()) {
      await tab.setContent(page(caption));
      await tab.evaluate(() => document.fonts.ready.then(() => undefined));
      await assertNoFontFallback(tab, `${caption.title}, ${caption.label}`);
      const path = join(folder, `caption-${i}.png`);
      await tab.screenshot({ path, omitBackground: true });
      paths.push(path);
    }
    return paths;
  } finally {
    await browser.close();
  }
}
