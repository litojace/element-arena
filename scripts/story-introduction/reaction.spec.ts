/** The film's last panel on every champion: LOOKS=voltkit,voltkit-goldmend:3 AT=700,2000 OUT=<folder>. */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { runIn } from "./on-page";

const run = (page: Page, name: string, ...args: unknown[]) =>
  runIn(page, "reaction.ts", name, ...args);
const OUT = process.env.OUT!;
const [WIDTH, HEIGHT] = (process.env.SIZE ?? "852x393").split("x").map(Number);
const LOOKS = process.env.LOOKS!.split(",");
const AT = (process.env.AT ?? "700,2100").split(",").map(Number);
const CHANGE = JSON.parse(process.env.CHANGE ?? "{}");
const LANG = process.env.LANGS ?? "vi";
const PARTS = 3;
for (let part = 0; part < PARTS; part++)
  test(`reactions ${part}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: WIDTH, height: HEIGHT },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 1,
      reducedMotion: process.env.CALM ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log(e.message));
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), LANG);
    await page.clock.install();
    await openLobby(page);
    if (WIDTH === 852) await setInsets(page, ISLAND);
    await page.evaluate(() => document.fonts.ready);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    mkdirSync(OUT, { recursive: true });
    for (const look of LOOKS.filter((_, i) => i % PARTS === part)) {
      const [name, stage] = look.split(":");
      const champion = name.split("-")[0];
      let made = false;
      const making = run(
        page,
        "react",
        champion,
        name === champion ? undefined : name,
        Number(stage ?? 1),
        CHANGE,
      ).then(() => (made = true));
      while (!made) {
        await page.clock.runFor(33);
        await new Promise((r) => setTimeout(r, 20));
      }
      await making;
      let now = 0;
      for (const at of AT) {
        while (now < at) {
          await page.clock.runFor(33);
          await run(page, "stepAnimations", 33);
          now += 33;
        }
        await page.screenshot({
          path: `${OUT}/${look.replace(":", "-")}@${at}.png`,
          animations: "allow",
        });
      }
    }
  });
