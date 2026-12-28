/** What each resting screen costs a second (README.md here). */
import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openLobby, skipTour } from "../../../tests/visual/helpers";
import { SCREENS, openPhone } from "./screens";
import { WorkMeter, countSends, installCounters } from "./work-meter";

const only = (process.env.SCREENS ?? "").split(",").filter(Boolean);
const MS = Number(process.env.MS ?? 6000);
/** CSS added once the screen stands: hide a piece to see what it costs. */
const CSS = process.env.CSS;

for (const [name, screen] of Object.entries(SCREENS)) {
  if (only.length && !only.includes(name)) continue;
  test(name, async ({ browser }) => {
    const { context, page } = await openPhone(browser, screen);
    await installCounters(page, name.startsWith("plaza"));
    await skipTour(page);
    await openLobby(page);
    await countSends(page);
    await screen.go?.(page);
    if (CSS) await page.addStyleTag({ content: CSS });
    // Past the arrivals: entrances, first paints, pictures decoded.
    await page.waitForTimeout(Number(process.env.SETTLE ?? 6000));
    const meter = await WorkMeter.on(browser, page);
    const work = await meter.measure(MS);
    if (process.env.SHOTS)
      await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` });
    const line = JSON.stringify({ name, label: process.env.LABEL, ...work });
    console.log(`\nHEAT ${line}`);
    if (process.env.OUT) appendFileSync(process.env.OUT, line + "\n");
    await context.close();
  });
}
