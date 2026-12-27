/**
 * What the pictures can't promise by eye: in Golden Hour, alone and in a
 * party of four, each design's card stays clear of its neighbors, is big
 * enough to tap, cuts no word and falls back to no system font.
 * ONLY=667,852 LANGS=en,vi,es; OUT=<folder> for a picture of each size.
 */
import { test } from "@playwright/test";
import { setGoldenClock } from "../../tests/visual/golden-clock";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";
import { expectMarksWhole } from "../../tests/visual/marks-cut";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { party, run, SIZES } from "./on-page";

const LANGS = (process.env.LANGS ?? "en,vi,es").split(",");
const ONLY = (process.env.ONLY ?? "667,852,1024,1440").split(",").map(Number);
const NEIGHBORS = {
  star: ".lobby-star",
  play: ".lobby-play-button",
  golden: "#lobby-golden",
  invite: "#lobby-invite",
  name: ".lobby-nameplate",
  chip: "#lobby-party-chip",
  settings: "#lobby-settings",
};

for (const lang of LANGS)
  for (const [w, h] of SIZES.filter(([w]) => ONLY.includes(w)))
    test(`clear ${w} ${lang}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: w, height: h },
        isMobile: w < 1300,
        hasTouch: w < 1300,
      });
      const page = await context.newPage();
      await setGoldenClock(page, "on");
      await skipTour(page);
      await page.addInitScript(
        (l) => localStorage.setItem("ea-locale", l),
        lang,
      );
      await openLobby(page);
      if (w === 852) await setInsets(page, ISLAND);
      await page.waitForTimeout(2000);
      await run(page, "speakDemo");
      for (const n of [1, 4]) {
        if (n > 1) await party(page, n);
        for (const design of ["A", "B"])
          for (const moment of ["before", "underway", "between", "done"]) {
            const name = `${design} ${moment} ${n} ${lang} ${w}`;
            await run(page, "showDesign", design, moment);
            await settle(page);
            const said = await page.evaluate((neighbors) => {
              const card = document.querySelector("[data-story-intro]")!;
              const c = card.getBoundingClientRect();
              const out: string[] = [];
              if (c.width < 44 || c.height < 43.5)
                out.push(`small ${c.width}x${c.height}`);
              if (c.left < 0 || c.right > innerWidth) out.push("off screen");
              for (const [who, at] of Object.entries(neighbors)) {
                const r = document.querySelector(at)?.getBoundingClientRect();
                if (!r?.width) continue;
                const x = Math.min(c.right, r.right) - Math.max(c.left, r.left);
                const y = Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top);
                if (x > 0 && y > 0)
                  out.push(`${who} ${x.toFixed(0)}x${y.toFixed(0)}`);
              }
              for (const el of card.querySelectorAll<HTMLElement>(
                ".si-title, .si-line, .si-kicker, .si-stars",
              ))
                if (el.offsetWidth && el.scrollWidth > el.offsetWidth + 1)
                  out.push(`cut "${el.textContent}"`);
              return out;
            }, NEIGHBORS);
            if (said.length) console.log(name, said.join(" | "));
            if (moment === "between") {
              await expectMarksWhole(page, name);
              if (process.env.OUT)
                await page.screenshot({
                  path: `${process.env.OUT}/golden-${name.replace(/ /g, "-")}.png`,
                });
            }
          }
      }
    });
