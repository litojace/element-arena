import { expect, test, type Page } from "@playwright/test";
import { battlePerfSchema } from "../../packages/shared/src/connection";
import { RULES } from "../../packages/shared/src/index";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "./helpers";

/**
 * The match report on Settings → Graphics → Auto says where each match
 * started (battle-quality.ts, matchStart). A rematch in the same room keeps
 * the battle's scene, and its report used to repeat the first match's start.
 */

/** Live play each match gets: over PERF_MIN_SECONDS, or no report is sent. */
const PLAY_MS = 12_000;

/** Put a fresh duel in the same room (same code), still in its briefing. */
const newDuel = (page: Page) =>
  page.evaluate(async () => {
    const w = window as any;
    const m = await import("/rooms.ts");
    const a = new m.Arena("PVP123", "duel");
    a.add("me", "Player 1", "pyranda");
    a.add("p2", "Player 2", "sunbara");
    a.start();
    w.__arena = a;
    w.__pack = () => m.packSnapshot(a.snapshot());
    w.__snap = w.__pack();
  });

/** Play the duel for PLAY_MS of drawn frames, end it, return its report. */
async function playOut(page: Page, reports: number) {
  await page.evaluate((hz) => {
    const w = window as any;
    const a = w.__arena;
    a.phase = "playing";
    a.deadline = a.time + 1e6;
    w.__played = 0;
    w.__fight = setInterval(() => {
      a.tick();
      w.__snap = w.__pack();
      w.__push();
    }, 1000 / hz);
  }, RULES.snapshot);
  await expect
    .poll(() => page.evaluate(() => (window as any).__played), {
      timeout: 60_000,
    })
    .toBeGreaterThan(PLAY_MS);
  await page.evaluate(() => {
    const w = window as any;
    clearInterval(w.__fight);
    w.__arena.phase = "finished";
    w.__snap = w.__pack();
    w.__push();
  });
  const sent = () =>
    page.evaluate(() =>
      (window as any).__emitted
        .filter(([ev]: [string]) => ev === "battle-perf")
        .map(([, data]: [string, unknown]) => data),
    );
  await expect.poll(async () => (await sent()).length).toBe(reports);
  const report = (await sent())[reports - 1];
  expect(battlePerfSchema.safeParse(report).error?.issues ?? []).toEqual([]);
  return report;
}

test("on Auto, a rematch reports where it started, not where the first match did", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await exposeBattleGame(page, "__perfGame");
    await page.addInitScript(() => {
      const w = window as any;
      w.__emitted = [];
      w.__emit = (ev: string, data: unknown) => w.__emitted.push([ev, data]);
      // A device Auto knows from an earlier visit, at Medium.
      localStorage.setItem("ea-battle-learned", "2");
      localStorage.setItem("ea-battle-quality", "medium");
    });
    // The harness pins High: the first match's scene starts there, and Auto
    // is picked once it is up. So its start is never the level it ends at.
    const errors = await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "briefing" }),
    );
    await newDuel(page);
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(() => {
      const w = window as any;
      localStorage.setItem("ea-graphics", "auto");
      const loop = w.__perfGame.loop;
      const step = loop.callback;
      let last = performance.now();
      loop.callback = (time: number, delta: number) => {
        step(time, delta);
        const now = performance.now();
        // As the meter counts: a gap of 2 s or more is a pause (PERF_PAUSE).
        if (now - last < 2000) w.__played = (w.__played ?? 0) + (now - last);
        last = now;
      };
      w.__firstScene = w.__perfGame.scene.getScene("arena");
    });

    const first = await playOut(page, 1);
    expect(first.setting).toBe("auto");
    expect(first.start).toBe("high");
    expect(first.quality).not.toBe("high");
    expect(first.learned).toBe("kept");

    await newDuel(page);
    await page.evaluate(() => (window as any).__push());
    const rematch = await playOut(page, 2);
    expect(
      await page.evaluate(() => {
        const w = window as any;
        return w.__perfGame.scene.getScene("arena") === w.__firstScene;
      }),
      "the rematch kept the first match's scene",
    ).toBe(true);
    expect(rematch.start, "the level the first match ended at").toBe(
      first.quality,
    );
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
