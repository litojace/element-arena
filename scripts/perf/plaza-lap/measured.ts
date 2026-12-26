/** Opens the Plaza as a phone and traces `run`, frame by frame, by place. */
import { appendFileSync, writeFileSync } from "node:fs";
import type { Browser, Page } from "@playwright/test";
import { openPlaza } from "../../../tests/visual/helpers";
import { PHONE } from "./phone";
import { markFrames } from "./runner";
import { workByPlace } from "./work-by-place";

const GRAPHICS = process.env.GRAPHICS ?? "high";
/** The CPU slowed this many times: 4 stands in for a mid-range phone. */
const SLOW = Number(process.env.SLOW ?? 1);
/** 1 for the page's thread, so this machine's software GPU keeps up. */
const DPR = Number(process.env.DPR ?? 1);
/** Seconds in the Plaza before it is slowed and measured: 5 is somebody just
 *  arrived, 90 somebody for whom everything ahead is painted. */
const WARM = Number(process.env.WARM ?? 5);
const TIME_OF_DAY = { day: 0.42, night: 0.95 } as const;

export interface Measured {
  /** What tells this run from the others, kept with each line. */
  label: Record<string, string>;
  time: keyof typeof TIME_OF_DAY;
  /** Before the game loads (its code changed: servedWith). */
  before?: (page: Page) => Promise<void>;
  /** In the Plaza, before the trace. */
  setUp: (page: Page) => Promise<void>;
  run: (page: Page) => Promise<void>;
}

export async function measured(browser: Browser, m: Measured) {
  const context = await browser.newContext({
    ...PHONE,
    deviceScaleFactor: DPR,
  });
  const page = await context.newPage();
  await page.addInitScript(
    (g) => localStorage.setItem("ea-graphics", g),
    GRAPHICS,
  );
  await markFrames(page);
  await m.before?.(page);
  await openPlaza(page);
  await page.evaluate((tod) => {
    const w = window as any;
    w.__plaza.setTod(tod);
    setInterval(() => w.__plaza.setTod(tod), 2000);
  }, TIME_OF_DAY[m.time]);
  await m.setUp(page);
  await page.waitForTimeout(WARM * 1000);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
  await browser.startTracing(page, {
    categories: [
      "devtools.timeline",
      "disabled-by-default-devtools.timeline",
      "disabled-by-default-v8.cpu_profiler",
      "blink.user_timing",
      "v8",
      "toplevel",
      "__metadata",
    ],
  });
  await m.run(page);
  const trace = JSON.parse((await browser.stopTracing()).toString());
  if (process.env.TRACE)
    writeFileSync(process.env.TRACE, JSON.stringify(trace));
  const places = workByPlace(trace.traceEvents ?? trace);
  for (const [place, work] of Object.entries(places)) {
    const line = JSON.stringify({
      ...m.label,
      time: m.time,
      graphics: GRAPHICS,
      slow: SLOW,
      warm: WARM,
      dpr: DPR,
      place,
      ...work,
    });
    const { top, ...rest } = work;
    console.log(`\n${Object.values(m.label)} ${m.time} ${place}`, rest);
    if (process.env.OUT) appendFileSync(process.env.OUT, line + "\n");
  }
  await context.close();
}
