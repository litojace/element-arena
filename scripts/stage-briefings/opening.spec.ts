/**
 * How long a briefing takes from the page showing, the first time in the page
 * (cold): its place, its cast, and the ready button, which waits for neither.
 * TIMES=<n> runs, CPU=<n> times slower, LEVEL=low|high.
 */
import { test } from "@playwright/test";
import { BRIEFINGS, openBriefing } from "./briefings";

const TIMES = Number(process.env.TIMES) || 1;
const CPU = Number(process.env.CPU) || 1;
const LEVEL = process.env.LEVEL ?? "high";

for (const name of ["wave", "keeper", "spire"])
  for (let run = 1; run <= TIMES; run++)
    test(`${name} opening ${run}`, async ({ browser }) => {
      const { page } = await openBriefing(
        browser,
        BRIEFINGS.find((b) => b.name === name)!,
        { name: "844x390", width: 844, height: 390, phone: true },
        "vi",
        {
          ready: async (page) => {
            const cdp = await page.context().newCDPSession(page);
            await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
            await page.addInitScript(
              (level) => localStorage.setItem("ea-graphics", level),
              LEVEL,
            );
            await page.addInitScript(() => {
              const seen: Record<string, number> = {};
              (window as any).__opening = seen;
              const marks = {
                page: "#arena-overlay.is-sheet",
                place: ".bf-comic.is-placed",
                cast: ".bf-comic.is-drawn",
                ready: "#raid-instructions[data-ready-state=ready]",
              };
              const look = () => {
                for (const [mark, selector] of Object.entries(marks))
                  if (!(mark in seen) && document.querySelector(selector))
                    seen[mark] = Math.round(performance.now());
                requestAnimationFrame(look);
              };
              look();
            });
          },
        },
      );
      await page.locator(".bf-comic.is-drawn").waitFor({ timeout: 60_000 });
      await page.waitForTimeout(500);
      const seen = await page.evaluate(() => (window as any).__opening);
      const from = (mark: string) => `${mark} +${seen[mark] - seen.page} ms`;
      console.log("OPENING", name, from("place"), from("cast"), from("ready"));
      await page.close();
    });
