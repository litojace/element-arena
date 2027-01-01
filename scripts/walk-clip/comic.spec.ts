/** Who walks in a story comic, filmed from the game: README.md beside this file. */
import { test } from "@playwright/test";
import { call, openAsAPhone, openStepped } from "../comic-clip/stepped";
import { film, keepNumbers, list, NAME, stepOf, VIEW, watch } from "./films";

const COMICS = list(process.env.COMICS),
  YOUS = list(process.env.YOU ?? "voltkit");

for (const id of COMICS)
  for (const you of YOUS)
    test(`${id} as ${you}`, async ({ browser }) => {
      const { context, page } = await openAsAPhone(browser, {
        size: VIEW,
        lang: "vi",
        scale: Number(process.env.SCALE ?? 2),
      });
      page.on("pageerror", (e) => console.log(`[${id}] ${e.message}`));
      await watch(page);
      await openStepped(page, id, you);
      const name = `${NAME}-${id}-${you}`;
      await film(page, name, async (f) => {
        await page.clock.runFor(stepOf(f));
        await call(page, "stepAnimations", stepOf(f));
      });
      await keepNumbers(page, name);
      await context.close();
    });
