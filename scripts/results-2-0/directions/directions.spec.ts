/** Directions A and B on the real harness screens, at 852×393, scale 2. */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { ENDS, SIZE, playOut } from "../ends";
import { VIEWS, type View } from "./views";

const OUT = resolve(process.env.OUT ?? "results-2-0-shots/directions");
const only = (process.env.ENDS ?? "").split(",").filter(Boolean);
/** Seconds into the victory: its best moment (docs/signature-effects.md). */
const BEST = 1.25;

/** The court alone, as the match's own camera draws its far side. */
async function courtPicture(page: Page, cover: View["court"]["cover"]) {
  await page.evaluate(() => {
    const w = window as any;
    for (const p of w.__snap.players) Object.assign(p, { x: 1500, y: 90 });
  });
  for (let i = 0; i < 8; i++) {
    await page.evaluate(() => (window as any).__push());
    await page.waitForTimeout(200);
  }
  const bare = await page.addStyleTag({
    content:
      "body *{visibility:hidden!important}#game canvas{visibility:visible!important}",
  });
  const shot = await page.screenshot({ type: "jpeg", quality: 95 });
  await bare.evaluate((el: HTMLElement) => el.remove());
  const picture = `data:image/jpeg;base64,${shot.toString("base64")}`;
  return cover ? page.evaluate(coverFighters, { picture, cover }) : picture;
}

/** Bare floor from beside the fighters, over them. */
async function coverFighters({
  picture,
  cover,
}: {
  picture: string;
  cover: NonNullable<View["court"]["cover"]>;
}) {
  const image = new Image();
  image.src = picture;
  await image.decode();
  const canvas = document.createElement("canvas"),
    scale = image.width / innerWidth,
    [x, y, w, h, from] = [cover.x, cover.y, cover.w, cover.h, cover.from].map(
      (n) => n * scale,
    );
  canvas.width = image.width;
  canvas.height = image.height;
  const g = canvas.getContext("2d")!;
  g.drawImage(image, 0, 0);
  g.drawImage(image, x - from, y, w, h, x, y, w, h);
  // A PNG this size is more than a style takes as a data URL.
  return canvas.toDataURL("image/jpeg", 0.95);
}

for (const view of VIEWS.filter((v) => !only.length || only.includes(v.end)))
  test(view.end, async ({ browser }) => {
    mkdirSync(OUT, { recursive: true });
    const context = await browser.newContext({
      viewport: SIZE,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const end = ENDS.find((e) => e.name === view.end);
      if (!end) throw new Error(`no end called ${view.end} in ends.ts`);
      const errors = await playOut(page, end);
      const court = await courtPicture(page, view.court.cover);
      const stage = `/@fs${resolve("scripts/results-2-0/directions/stage.ts")}`;
      for (const direction of ["a", "b"] as const) {
        await page.evaluate(
          async ({ stage, view, direction, court, at }) => {
            const { show } = await import(/* @vite-ignore */ stage);
            await show(view, direction, court, at);
          },
          { stage, view, direction, court, at: BEST },
        );
        await page.screenshot({ path: `${OUT}/${view.end}-${direction}.png` });
      }
      console.log(`${view.end}: errors ${errors.length}`, errors.slice(0, 2));
    } finally {
      await context.close();
    }
  });
