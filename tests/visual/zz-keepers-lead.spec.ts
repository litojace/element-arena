import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { mkdirSync } from "node:fs";
const ALL = ["grumblecrag","tidewyrm","gloomshade","somnara","prismatail","emberwing","storm-twins"];
const OUT = process.env.LEAD_OUT!;
const open = async (browser: any, w: number, h: number, den: string, n: number, lang: string, extra = {}) => {
  const context = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 1300, hasTouch: w < 1300, deviceScaleFactor: 2, ...extra });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript(({ den, ids, lang }: any) => {
    (window as any).__dens = { den, owned: ["cabin", "roof", "space"] };
    (window as any).__keepers = { friends: ids, home: ids, waiting: [] };
    localStorage.setItem("ea-locale", lang);
  }, { den, ids: ALL.slice(0, n), lang });
  await openLobby(page);
  if (w === 852) await setInsets(page, ISLAND);
  await page.waitForTimeout(2500);
  return { context, page };
};
for (const den of ["club", "cabin", "space"])
  for (const [w, h] of [[667, 375],[852, 393],[1440, 900]] as const)
    for (const n of [1, 3, 7])
      test(`${den} ${w} ${n}`, async ({ browser }) => {
        mkdirSync(OUT, { recursive: true });
        const { context, page } = await open(browser, w, h, den, n, w === 667 ? "vi" : "en");
        await page.screenshot({ path: `${OUT}/${den}-${w}-${n}.png` });
        await context.close();
      });
test("clip", async ({ browser }) => {
  test.setTimeout(200_000);
  const dir = `${OUT}/clip`; mkdirSync(dir, { recursive: true });
  const { context, page } = await open(browser, 852, 393, "cabin", 7, "vi", { recordVideo: { dir, size: { width: 852, height: 393 } }, deviceScaleFactor: 1 });
  await page.waitForTimeout(3000);
  const tap = async (id: string) => { const b = (await page.locator(`.dk[data-keeper="${id}"]`).boundingBox())!; await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  await tap("tidewyrm");
  await page.waitForTimeout(4000);
  await tap("emberwing");
  await page.waitForTimeout(3300);
  await context.close();
});
