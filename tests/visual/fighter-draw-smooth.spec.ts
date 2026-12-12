import { expect, test, type Page } from "@playwright/test";
import { RULES } from "../../packages/shared/src/index";
import { createRoom, openHub, openPlayPanel, pushUntilBattle } from "./helpers";

// Your own fighter, running straight, moves the same distance for the same
// time on every frame (owner, 12 Dec 2026: "does the camera jerk while the
// champion runs?"). Prediction steps at the server's tick (30 a second);
// drawing it by easing toward the newest step made it move 5.7 then 3.3
// world px on alternate frames at 60 fps while the camera scrolled evenly,
// a judder of a pixel or two on screen (battle/predicted-draw.ts). A live arena
// runs in the page, fed the game's own inputs, as on a server.

/** The Phaser game, to read the drawn fighter (as court-apron.spec.ts does). */
async function exposeGame(page: Page) {
  await page.route(
    (url) => url.pathname.endsWith("/main.ts"),
    async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: (await response.text()).replace(
          "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
          "window.__smoothGame=gameInstance;gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
        ),
      });
    },
  );
}

/** A server in the page: inputs in, a snapshot out every RULES.snapshot. */
const serve = (page: Page) =>
  page.evaluate(
    async ({ tickHz, snapHz }) => {
      const w = window as any;
      const m = await import("/rooms.ts");
      const a = new m.Arena("PVP123", "duel");
      a.add("me", "tester", "voltkit");
      a.add("p2", "Kai", "cindrake");
      a.start();
      a.phase = "playing";
      a.deadline = a.time + 1e6;
      const me = a.players.find((p: any) => p.id === "me");
      // Room to run: the classic court's first obstacle on this line is
      // at about x 730.
      Object.assign(me, { x: 150, y: 450 });
      Object.assign(
        a.players.find((p: any) => p.id === "p2"),
        { x: 1400, y: 120 },
      );
      w.__emit = (ev: string, d: unknown) => {
        if (ev === "input") a.enqueue(me, d);
      };
      let n = 0;
      w.__server = setInterval(() => {
        a.tick();
        if (++n % Math.round(tickHz / snapHz)) return;
        w.__snap = m.packSnapshot(a.snapshot());
        w.__push();
      }, 1000 / tickHz);
    },
    { tickHz: RULES.tick, snapHz: RULES.snapshot },
  );

/** Each frame: its time, and where your fighter is drawn. */
const record = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      game = w.__smoothGame,
      scene = game.scene.getScene("arena");
    w.__drawn = [];
    const step = game.loop.callback;
    game.loop.callback = (time: number, delta: number) => {
      step(time, delta);
      const at = scene.positions.get("me");
      if (at) w.__drawn.push({ t: performance.now(), x: at.x });
    };
  });

test("your fighter running straight moves evenly, frame after frame", async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const page = await context.newPage();
    await exposeGame(page);
    const errors = await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await serve(page);
    await page.waitForTimeout(1500);
    // Hold the joystick to the right, as a thumb does.
    const cdp = await context.newCDPSession(page);
    const pad = (await page.locator(".touch-pad .joystick").boundingBox())!;
    const [cx, cy] = [pad.x + pad.width / 2, pad.y + pad.height / 2];
    const touch = (type: string, x: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y: cy, id: 1 }],
      } as any);
    await touch("touchStart", cx);
    for (let i = 1; i <= 5; i++) await touch("touchMove", cx + i * 10);
    // Up to speed first, then a stretch of straight running.
    await page.waitForTimeout(400);
    await record(page);
    await page.waitForTimeout(1300);
    const drawn: { t: number; x: number }[] = await page.evaluate(
      () => (window as any).__drawn,
    );
    await touch("touchEnd", cx);
    expect(drawn.length).toBeGreaterThan(10);
    // Its speed over the whole stretch, in world px per ms.
    const speed =
      (drawn.at(-1)!.x - drawn[0].x) / (drawn.at(-1)!.t - drawn[0].t);
    expect(speed * 1000).toBeGreaterThan(150);
    // Each frame: how far off the distance its time should cover.
    const off = drawn
      .slice(1)
      .map((f, i) => {
        const moved = f.x - drawn[i].x;
        expect(moved).toBeGreaterThanOrEqual(0);
        return Math.abs(moved / (speed * (f.t - drawn[i].t)) - 1);
      })
      .sort((a, b) => a - b);
    const median = off[Math.floor(off.length / 2)];
    // The ease toward a 30-a-second staircase was about 25% off at 60 fps.
    expect(median).toBeLessThan(0.12);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
