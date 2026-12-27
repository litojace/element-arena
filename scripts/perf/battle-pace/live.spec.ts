/**
 * How fast the fight really runs, and what a frame's time goes on: our
 * script, styles, layout, and each browser thread's share. The fight is
 * worked out before its clock starts and each frame takes what is due by
 * then, so two builds draw the same moments however slow they are
 * (docs/network-performance.md, "A fight on tape"). Linux only.
 */
import { test, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import { replayPage, startFight } from "../../../tests/visual/replayed-fight";
import { profiled, spentBy } from "./profile-tree";
import { FIGHT, PLAY_SECONDS, PROFILE, record } from "./settings";

const HZ = 30,
  SETTLE_SECONDS = Number(process.env.SETTLE_SECONDS ?? 5),
  /** The kernel's clock ticks a second (getconf CLK_TCK). */
  CLOCK_TICKS = 100;

/** Works the fight out, then lets each frame take the snapshots due by it. */
async function playTape(page: Page, seconds: number) {
  await page.evaluate(
    ({ ticks, hz }) => {
      const w = window as any,
        tape: unknown[] = [];
      // The looks' art loads on the first snapshots, before the clock starts.
      for (let i = 0; i < 12; i++) w.__tick();
      for (let i = 0; i < ticks; i++) tape.push(w.__next());
      w.__tapePrint = { ...w.__fought };
      w.__play = () => {
        const from = performance.now(),
          loop = w.__battle.loop,
          step = loop.callback;
        let sent = 0;
        w.__frames = [];
        loop.callback = (time: number, delta: number) => {
          const at = performance.now(),
            due = Math.min(tape.length, Math.floor(((at - from) * hz) / 1000));
          for (; sent < due; sent++) {
            w.__snap = tape[sent];
            w.__push();
          }
          const mid = performance.now();
          step(time, delta);
          w.__frames.push([at, mid - at, performance.now() - mid]);
        };
      };
    },
    { ticks: seconds * HZ, hz: HZ },
  );
  await page.waitForTimeout(4000);
  await page.evaluate(() => (window as any).__play());
}

/**
 * Keeps the level asked for: on a slow machine Auto leaves Medium within
 * seconds, and not at the same moment on both builds.
 */
const holdLevel = (page: Page) =>
  page.evaluate(async () => {
    // The game's own copy of the module, by the address it loaded it from.
    const url = performance
      .getEntriesByType("resource")
      .map((entry) => entry.name)
      .find((name) => /\/battle-quality\.ts/.test(name));
    if (!url) throw new Error("battle-quality.ts is not on the page");
    const { BattleQualityGovernor } = await import(url);
    BattleQualityGovernor.prototype.frame = () => undefined;
  });

test("live", async ({ browser }) => {
  const page = await replayPage(browser, FIGHT.level, { perf: true });
  await skipTour(page);
  await openHub(page);
  await startFight(page, FIGHT);
  await holdLevel(page);
  await playTape(page, SETTLE_SECONDS + PLAY_SECONDS + 5);
  await page.waitForTimeout(SETTLE_SECONDS * 1000);
  const root = await browser.newBrowserCDPSession(),
    cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  const { processInfo } = (await root.send(
    "SystemInfo.getProcessInfo" as any,
  )) as any;
  /** Seconds each kind of thread has worked. */
  const threads = () => {
    const out: Record<string, number> = {};
    for (const { id, type } of processInfo)
      for (const tid of readdirSync(`/proc/${id}/task`))
        try {
          const stat = readFileSync(`/proc/${id}/task/${tid}/stat`, "utf8"),
            end = stat.lastIndexOf(")"),
            f = stat.slice(end + 2).split(" "),
            name = `${type}/${+tid === id ? "main" : stat.slice(stat.indexOf("(") + 1, end).replace(/\d+$/, "")}`;
          out[name] =
            (out[name] ?? 0) + (Number(f[11]) + Number(f[12])) / CLOCK_TICKS;
        } catch {
          /* The thread ended. */
        }
    return out;
  };
  const metrics = async () =>
    Object.fromEntries(
      (await cdp.send("Performance.getMetrics")).metrics.map((m) => [
        m.name,
        m.value,
      ]),
    );
  await page.evaluate(() => ((window as any).__frames.length = 0));
  const [m0, t0] = [await metrics(), threads()];
  const play = () => page.waitForTimeout(PLAY_SECONDS * 1000);
  // PROFILE=1: where the time goes too. It slows the fight: no pace to keep.
  const profile = PROFILE ? await profiled(cdp, play) : void (await play());
  const [m1, t1] = [await metrics(), threads()];
  const { frames, fought, quality, size } = await page.evaluate(() => {
    const w = window as any,
      r = w.__battle.renderer;
    return {
      frames: w.__frames as [number, number, number][],
      fought: w.__tapePrint,
      quality: w.__arenaPerf?.quality(),
      size: [r.width, r.height],
    };
  });
  if (quality !== FIGHT.level)
    throw new Error(`the fight was drawn at ${quality}, not ${FIGHT.level}`);
  const change = (a: Record<string, number>, b: Record<string, number>) =>
    Object.fromEntries(
      Object.entries(b).map(([k, v]) => [k, v - (a[k] ?? 0)] as const),
    );
  record({
    ...(profile && spentBy(profile, frames.length)),
    fought,
    quality,
    size,
    frames,
    metrics: change(m0, m1),
    threads: change(t0, t1),
  });
});
