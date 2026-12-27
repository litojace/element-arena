/** The story card's directions in the real Lobby: OUT, SCALE, ONLY (widths),
 *  LANGS, DIRS, STATES, PARTY. */
import { test } from "@playwright/test";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";
import {
  alreadyTold,
  mainStages,
  storyAfter,
  storyIs,
} from "../../tests/visual/story-told";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { party, runIn, SIZES } from "./on-page";

const list = (name: string, all: string) =>
  (process.env[name] ?? all).split(",");
const OUT = process.env.OUT!;
const SCALE = Number(process.env.SCALE ?? 2);
const STATES = {
  before: storyAfter(0),
  stage: storyAfter(3),
  next: storyAfter(mainStages("c1")),
};
for (const lang of list("LANGS", "vi"))
  for (const [w, h] of SIZES.filter(([w]) =>
    list("ONLY", "852").includes(String(w)),
  ))
    for (const state of list(
      "STATES",
      "before,stage,next",
    ) as (keyof typeof STATES)[])
      test(`${w} ${lang} ${state}`, async ({ browser }) => {
        const phone = w < 1300;
        const context = await browser.newContext({
          viewport: { width: w, height: h },
          isMobile: phone,
          hasTouch: phone,
          deviceScaleFactor: SCALE,
        });
        const page = await context.newPage();
        page.on("pageerror", (e) => console.log(e.message));
        await skipTour(page);
        await page.addInitScript(
          (l) => localStorage.setItem("ea-locale", l),
          lang,
        );
        await storyIs(page, STATES[state]);
        await alreadyTold(page, {
          premiere: true,
          visited: state === "before" ? 0 : 1,
        });
        await openLobby(page);
        if (w === 852) await setInsets(page, ISLAND);
        await page.locator(".story-card").waitFor();
        const many = Number(process.env.PARTY ?? 1);
        if (many > 1) await party(page, many);
        await page.waitForTimeout(2500);
        for (const d of list("DIRS", "now,a,b,c,d")) {
          const [dir, k] = d.split("*");
          await runIn(
            page,
            "card-directions.ts",
            "showDirection",
            dir,
            Number(k ?? 1),
          );
          await settle(page);
          await runIn(
            page,
            "card-directions.ts",
            "holdAt",
            Number(process.env.AT ?? 2600),
          );
          await page.waitForTimeout(150);
          const name = `${OUT}/cd-${w}-${lang}-${state}-${many}-${d.replace("*", "x")}`;
          await page.screenshot({ path: `${name}.png` });
          const s = (await page.locator(".lobby-star").boundingBox())!;
          await page.screenshot({
            path: `${name}-crop.png`,
            clip: {
              x: s.x - 40,
              y: s.y - 8,
              width: Math.min(s.width + 56, w - s.x + 40),
              height: 156,
            },
          });
        }
        await context.close();
      });
