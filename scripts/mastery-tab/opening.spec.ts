import { test } from "@playwright/test";
import {
  MASTERY_PLAYERS,
  openMasteryTab,
} from "../../tests/visual/mastery-players";

/**
 * How long the Mastery tab takes to open on a 4x slower CPU: from the tap to
 * the frame after its first paint, and the script and layout inside the tap.
 * The first opening apart from the later ones (DIR=a|b, on this branch).
 */
test("mastery tab opening time", async ({ browser }) => {
  for (const who of MASTERY_PLAYERS) {
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
    });
    await openMasteryTab(page, who);
    await page.evaluate((d) => {
      history.replaceState(null, "", `?mastery=${d}`);
    }, process.env.DIR ?? "a");
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const times = await page.evaluate(async () => {
      const frame = () => new Promise((r) => requestAnimationFrame(r));
      const tab = (id: string) =>
        document.querySelector<HTMLElement>(`[data-ui-profile-tab="${id}"]`)!;
      const out: [number, number][] = [];
      for (let i = 0; i < 21; i++) {
        tab("overview").click();
        for (let f = 0; f < 6; f++) await frame();
        const t0 = performance.now();
        tab("mastery").click();
        document.querySelector<HTMLElement>("[data-profile-main]")!
          .offsetHeight;
        const inTap = performance.now() - t0;
        await frame();
        await frame();
        out.push([inTap, performance.now() - t0]);
      }
      return out;
    });
    const mid = (k: 0 | 1) =>
      times
        .slice(1)
        .map((t) => t[k])
        .sort((a, b) => a - b)[10]
        .toFixed(1);
    console.log(
      `${who}: first tap ${times[0][0].toFixed(1)} ms, shown ${times[0][1].toFixed(1)} ms; later (middle of 20) tap ${mid(0)} ms, shown ${mid(1)} ms`,
    );
    await page.close();
  }
});
