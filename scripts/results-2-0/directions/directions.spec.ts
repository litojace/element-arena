/** The new results screen on its courts, in the game's own page, scale 2. */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import { setInsets } from "../../../tests/visual/ui-measure";
import { NO_INSET, PHONE, SIZE, SMALL, type Look } from "../ends";
import { VIEWS } from "./views";

const OUT = resolve(process.env.OUT ?? "results-2-0-shots/directions");
/**
 * boss.ts borrows two of the raid guide's own functions. They are lent on
 * the way to the page: the guide's file is fingerprinted with its pictures
 * (tests/unit/boss-guides.test.ts), so it isn't edited for a mock-up.
 */
const lendBossDrawing = (page: Page) =>
  page.route("**/boss-redesign/page/guide.ts*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: `${await response.text()}\nexport { drawBoss, seenOn };`,
    });
  });
const only = (process.env.SHOTS ?? "").split(",").filter(Boolean);
/** Seconds into the victory: its best moment (docs/signature-effects.md). */
const BEST = 1.25;

interface Shot {
  name: string;
  end: string;
  size: typeof SIZE;
  look: Look;
  details?: boolean;
}
const phone = VIEWS.map(({ end }): Shot => ({
  name: end,
  end,
  size: SIZE,
  look: PHONE,
}));
const small = (["vi", "es"] as const).flatMap((lang) =>
  ["duel-win", "raid-four"].map((end): Shot => ({
    name: `${end}-${lang}`,
    end,
    size: SMALL,
    look: { inset: NO_INSET, lang },
  })),
);
const sheet: Shot = { ...phone[2], name: "duel-busy-details", details: true };
const SHOTS = [...phone, sheet, ...small];

for (const shot of SHOTS.filter((s) => !only.length || only.includes(s.name)))
  test(shot.name, async ({ browser }) => {
    mkdirSync(OUT, { recursive: true });
    const context = await browser.newContext({
      viewport: shot.size,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage(),
        { inset, lang } = shot.look,
        view = VIEWS.find((v) => v.end === shot.end);
      if (!view) throw new Error(`no view of the end ${shot.end}`);
      await skipTour(page);
      await lendBossDrawing(page);
      await page.addInitScript(
        (lang) => localStorage.setItem("ea-locale", lang),
        lang,
      );
      const errors = await openHub(page);
      await setInsets(page, inset);
      await page.evaluate(
        async ({ stage, shot }) => {
          const { show } = await import(/* @vite-ignore */ stage);
          await show(shot);
        },
        {
          stage: `/@fs${resolve("scripts/results-2-0/directions/stage.ts")}`,
          shot: { view, lang, details: shot.details, at: view.at ?? BEST },
        },
      );
      await page.screenshot({ path: `${OUT}/${shot.name}.png` });
      console.log(`${shot.name}: errors ${errors.length}`, errors.slice(0, 2));
    } finally {
      await context.close();
    }
  });
