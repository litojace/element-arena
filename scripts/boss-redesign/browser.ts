import { chromium, type Page } from "playwright";

/** The visual harness (tests/visual/vite.config.ts) these scripts draw in. */
export const HARNESS = `http://localhost:${process.env.VISUAL_PORT ?? 4291}`;

/** Opens the container's own Chromium on one page, closes it after, and gives back what was made there. */
export async function withPage<Made = void>(
  size: {
    width: number;
    height: number;
    scale?: number;
    phone?: boolean;
    /** Relative addresses open on this origin. */
    base?: string;
  },
  work: (page: Page) => Promise<Made>,
) {
  const browser = await chromium.launch({
    executablePath:
      process.env.PW_CHROMIUM ??
      "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: size.width, height: size.height },
      deviceScaleFactor: size.scale ?? 1,
      isMobile: size.phone ?? false,
      hasTouch: size.phone ?? false,
      baseURL: size.base,
      // MOTION=reduced plays it as Settings → Reduce motion does.
      reducedMotion:
        process.env.MOTION === "reduced" ? "reduce" : "no-preference",
    });
    page.on("pageerror", (e) => console.error("page error:", e.message));
    return await work(page);
  } finally {
    await browser.close();
  }
}

/** The graphics level a tool is asked to draw at (GRAPHICS=low; Auto otherwise). */
export const setGraphics = (page: Page) =>
  page.addInitScript(
    (graphics) => localStorage.setItem("ea-graphics", graphics),
    process.env.GRAPHICS ?? "auto",
  );

/** Opens an empty page on the harness's origin, where its modules load. */
export async function openBlank(page: Page) {
  await page.route("**/boss-stand-page", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<body style="margin:0;background:transparent"></body>',
    }),
  );
  await page.goto(`${HARNESS}/boss-stand-page`);
}
