import { test } from "@playwright/test";
import { createRoom, exposeBattleGame, openHub, openPlayPanel, pushUntilBattle } from "./helpers";
const OUT = process.env.OUT!;
const LANG = process.env.L ?? "en";
for (const [w, h, phone] of [[667, 375, true], [1440, 900, false]] as const)
  test(`phase ${w}`, async ({ browser }) => {
    test.setTimeout(240000);
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: phone, isMobile: phone });
    const page = await ctx.newPage();
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), LANG);
    await exposeBattleGame(page, "__keeperGame");
    await openHub(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__room("raid", { boss: "tidewyrm" });
      const reply = w.__reply;
      w.__reply = (ev: string, data: unknown) => ev === "browse" ? { ok: true } : reply(ev, data);
    });
    await openPlayPanel(page); await createRoom(page); await pushUntilBattle(page);
    await page.evaluate(async () => {
      const w = window as any;
      const { createStoryKeeperDemo } = await import("/story-keeper-demo.ts");
      w.__keeper = createStoryKeeperDemo((w.__raidArena?.serial ?? 0) + 1000, "c2-t8");
      w.__keeper.snapshot();
    });
    const shot = async (n: string) => { await page.waitForTimeout(250); await page.screenshot({ path: `${OUT}/${w}-${n}.png` }); };
    // run in small steps so the screen sees the change
    const run = (s: number, at?: any) => page.evaluate(async ([s, at]) => {
      const k = (window as any).__keeper;
      for (let t = 0; t < (s as number); t += 1 / 15) { k.step(1 / 15, at); await new Promise((r) => setTimeout(r, 60)); }
    }, [s, at] as const);
    await run(1, { x: 700, y: 640 }); await shot("0-before"); console.log("start");
    await page.evaluate(() => (window as any).__keeper.hold());
    await run(0.8, { x: 700, y: 640 }); await shot("1-ebb");
    await run(2, { x: 700, y: 640 }); await shot("2-flop");
    await run(3.2, { x: 700, y: 640 }); await shot("3-sealed");
    await run(3, { x: 700, y: 640 }); await shot("4-volley");
    await page.evaluate(() => { const a = (window as any).__keeper.arena; for (const p of [...a.raid.prisons]) a.freeFromPrison(p.playerId, true); });
    await run(5, { x: 800, y: 560 }); await shot("5-king");
    if (process.env.LOSE) { await run(17, { x: 800, y: 500 }); await shot("6-late"); await run(4, { x: 800, y: 500 }); await shot("7-lost"); }
    await page.evaluate(() => { const a = (window as any).__keeper.arena; const k = a.raid.story.rescue.king; if (k) { k.pips.me = 3; } });
    await run(1.2, { x: 800, y: 560 }); await shot("8-hop");
    await run(1.4, { x: 800, y: 560 }); await shot("9-island");
    await run(1.2, { x: 800, y: 560 }); await shot("10-tide");
    await run(1.5, { x: 800, y: 560 }); await shot("11-won");
  });
