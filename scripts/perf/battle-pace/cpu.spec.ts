/**
 * How much processor time each of the browser's threads takes in a live
 * fight (ours, the compositor's, the sound's), as a share of one core, and
 * how many sounds started. Linux only: read from /proc.
 */
import { test } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import { replayPage, startFight } from "../../../tests/visual/replayed-fight";
import { playLive } from "./live-fight";
import { FIGHT, PLAY_SECONDS, record } from "./settings";

test("cpu", async ({ browser }) => {
  const page = await replayPage(browser, FIGHT.level);
  await page.addInitScript(countSounds);
  await skipTour(page);
  await openHub(page);
  await startFight(page, FIGHT);
  await playLive(page);
  await page.waitForTimeout(6000);
  const cdp = await browser.newBrowserCDPSession();
  const { processInfo } = (await cdp.send(
    "SystemInfo.getProcessInfo" as any,
  )) as any;
  const HERTZ = 100; // The kernel's clock ticks a second (getconf CLK_TCK).
  const read = () => {
    const out: Record<string, number> = {};
    for (const p of processInfo)
      for (const tid of readdirSync(`/proc/${p.id}/task`))
        try {
          const stat = readFileSync(`/proc/${p.id}/task/${tid}/stat`, "utf8"),
            end = stat.lastIndexOf(")"),
            f = stat.slice(end + 2).split(" ");
          const name = `${p.type}/${+tid === p.id ? "main" : stat.slice(stat.indexOf("(") + 1, end).replace(/\d+$/, "")}`;
          out[name] =
            (out[name] ?? 0) + (Number(f[11]) + Number(f[12])) / HERTZ;
        } catch {
          /* The thread ended. */
        }
    return out;
  };
  const sound = () =>
    page.evaluate(() => {
      const s = (window as any).__sound;
      return {
        started: s.started,
        contexts: s.contexts.map((c: AudioContext) => ({
          state: c.state,
          rate: c.sampleRate,
          at: c.currentTime,
        })),
      };
    });
  const s0 = await sound(),
    before = read(),
    from = Date.now();
  await page.waitForTimeout(PLAY_SECONDS * 1000);
  const after = read(),
    took = (Date.now() - from) / 1000,
    s1 = await sound();
  const cpu = Object.fromEntries(
    Object.entries(after)
      .map(([k, v]) => [k, (v - (before[k] ?? 0)) / took] as const)
      .filter(([, v]) => v > 0.002)
      .sort((a, b) => b[1] - a[1]),
  );
  record({ took, cpu, played: s1.started - s0.started, sound: s1.contexts });
});

/** Runs in the page before its own code. */
function countSounds() {
  const w = window as any;
  w.__sound = { contexts: [], started: 0 };
  window.AudioContext = class extends window.AudioContext {
    constructor(options?: AudioContextOptions) {
      super(options);
      w.__sound.contexts.push(this);
    }
  };
  for (const Node of [AudioBufferSourceNode, OscillatorNode] as any[]) {
    const start = Node.prototype.start;
    Node.prototype.start = function (...when: number[]) {
      w.__sound.started++;
      return start.apply(this, when);
    };
  }
}
