/** PLAY's mode screen with the story's card and as it is without the story
 *  (the server doesn't know it): OUT, LANGS, ONLY. */
import { test } from "@playwright/test";
import {
  openLobby,
  openPlayModes,
  settle,
  skipTour,
} from "../../tests/visual/helpers";
import {
  alreadyTold,
  storyAfter,
  storyIs,
} from "../../tests/visual/story-told";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { SIZES } from "./on-page";

const list = (name: string, all: string) =>
  (process.env[name] ?? all).split(",");
for (const lang of list("LANGS", "vi"))
  for (const [w, h] of SIZES.filter(([w]) =>
    list("ONLY", "667,852,1024,1440").includes(String(w)),
  ))
    for (const state of list("STATES", "none,before,stage"))
      test(`${w} ${lang} ${state}`, async ({ browser }) => {
        const phone = w < 1300;
        const context = await browser.newContext({
          viewport: { width: w, height: h },
          isMobile: phone,
          hasTouch: phone,
          deviceScaleFactor: 2,
        });
        const page = await context.newPage();
        await skipTour(page);
        await page.addInitScript(
          (l) => localStorage.setItem("ea-locale", l),
          lang,
        );
        if (state !== "none") {
          await storyIs(page, storyAfter(state === "before" ? 0 : 3));
          await alreadyTold(page, {
            premiere: true,
            visited: state === "before" ? 0 : 1,
          });
        }
        await openLobby(page);
        if (w === 852) await setInsets(page, ISLAND);
        if (state !== "none") await page.locator(".story-card").waitFor();
        await openPlayModes(page);
        await settle(page);
        await page.waitForTimeout(400);
        await page.screenshot({
          path: `${process.env.OUT}/pick-${w}-${lang}-${state}.png`,
        });
        await context.close();
      });
