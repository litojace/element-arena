import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openLobby,
  openPlayPanel,
  exposeBattleGame,
} from "./helpers";

// Between rounds nobody moves: the countdown before a round shows each
// fighter's greeting, never a run on the spot (owner, 20 Nov 2026: your
// champion kept running through the countdown). Two ways it did:
// - your own inputs from the moment the round ended: the server drops
//   inputs outside play without answering them, and the phone replayed
//   them on your fighter at every snapshot;
// - a velocity the server left in the snapshot (it stops a round's
//   movement, it doesn't clear it), drawn as a run.
// `__steps`: the game's whole steps so far (every scene updated). The loop's
// own frame count also counts the frames the frame cap skips.
const exposeGame = (page: Page) =>
  exposeBattleGame(
    page,
    "__g",
    "window.__steps=0;gameInstance.events.on('poststep',()=>window.__steps++);",
  );
/** Each fighter's animation state on the court ("me:wave p2:run"). */
const poses = (page: Page) =>
  page.evaluate(() => {
    const scene = (window as any).__g?.scene.scenes.find((s: any) => s.rigs);
    if (!scene) return "";
    return [...scene.rigs]
      .map(
        ([id, v]: [string, any]) => `${id}:${(v.rig ?? v).controller?.state}`,
      )
      .sort()
      .join(" ");
  });
const push = (page: Page) => page.evaluate(() => (window as any).__push());
const steps = (page: Page) =>
  page.evaluate(() => (window as any).__steps as number);
/**
 * Send the room's snapshot, give it `ms`, and come back once the court has
 * taken a whole step since it arrived. A pose is the court's, changed on
 * its next step: a time alone read the poses of the step before whenever
 * CI's renderer took longer than that over one frame (main's full run
 * 50140776778, 17 Dec 2026: "me:run p2:run" 300 ms into the countdown, on
 * both tries, on a runner whose battles ran a tenth to a quarter slower).
 */
async function pushAndStep(page: Page, ms: number) {
  const sent = await page.evaluate(() => {
    const w = window as any;
    w.__push();
    return w.__steps as number;
  });
  await page.waitForTimeout(ms);
  // DIAG (temporary, removed before merge): what CI's renderer does here.
  const at = await page.evaluate(() => {
    const w = window as any;
    return { steps: w.__steps as number, t: Math.round(performance.now()) };
  });
  console.log(
    `[diag round-start] steps since the snapshot after ${ms} ms: ${at.steps - sent} (step ${at.steps}, t ${at.t} ms) poses ${await poses(page)}`,
  );
  await expect
    .poll(() => steps(page), {
      message: "the court takes a step after the snapshot",
      timeout: 30_000,
      intervals: [50],
    })
    .toBeGreaterThan(sent);
}

test("the countdown before a round shows greetings, not a run on the spot", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await exposeGame(page);
  const errors = await openLobby(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "briefing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await expect
    .poll(async () => {
      await push(page);
      return poses(page);
    })
    .toBe("me:idle p2:idle");

  // A round under way: you run right (the harness never answers inputs,
  // as the server doesn't once the round has ended), the opponent runs.
  // DIAG (temporary, removed before merge): long tasks and steps from here.
  await page.evaluate(() => {
    const w = window as any;
    w.__diag = [];
    const t = () => Math.round(performance.now());
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        w.__diag.push(
          `task ${Math.round(e.startTime)}+${Math.round(e.duration)}`,
        );
    }).observe({ entryTypes: ["longtask"] });
    w.__g.events.on("prestep", () => w.__diag.push(`step ${t()}`));
    w.__g.events.on("poststep", () => w.__diag.push(`stepped ${t()}`));
    w.__g.events.on("postrender", () => w.__diag.push(`drawn ${t()}`));
    w.__mark = (name: string) =>
      w.__diag.push(
        `${name} ${t()} ground=${document.getElementById("game")?.dataset.ground ?? "none"}`,
      );
    w.__mark("playing");
  });
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.phase = "playing";
    const p2 = w.__snap.players.find((p: any) => p.id === "p2");
    p2.vx = 220;
    w.__push();
  });
  await page.mouse.click(400, 300);
  await page.keyboard.down("KeyD");
  await expect
    .poll(async () => {
      await push(page);
      return poses(page);
    })
    .toBe("me:run p2:run");

  // The round ends mid-run: the next countdown starts with p2's velocity
  // still in the snapshot, and your last inputs unanswered.
  await page.evaluate(() => {
    const w = window as any;
    w.__mark("countdown");
    w.__snap.phase = "countdown";
    w.__snap.remaining = 3;
    w.__push();
  });
  await page.keyboard.up("KeyD");
  for (let i = 0; i < 4; i++) {
    await pushAndStep(page, 300);
    expect(await poses(page)).toBe("me:wave p2:wave");
    await page.evaluate((i) => (window as any).__mark(`check${i}`), i);
  }
  console.log(
    "[diag round-start timeline]",
    (await page.evaluate(() => (window as any).__diag)).join(" | "),
  );
  expect(errors).toEqual([]);
});
