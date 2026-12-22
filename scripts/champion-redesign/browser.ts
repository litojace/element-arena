import { chromium, type Page } from "playwright";

/** Opens the container's own Chromium on one page and closes it after. */
export async function withPage(
  size: { width: number; height: number; scale?: number },
  work: (page: Page) => Promise<void>,
) {
  const browser = await chromium.launch({
    executablePath:
      process.env.PW_CHROMIUM ??
      "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
  });
  try {
    await work(
      await browser.newPage({
        viewport: { width: size.width, height: size.height },
        deviceScaleFactor: size.scale ?? 1,
      }),
    );
  } finally {
    await browser.close();
  }
}
