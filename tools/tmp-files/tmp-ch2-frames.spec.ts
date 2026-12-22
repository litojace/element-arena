import { test } from "@playwright/test";
import { createRoom, exposeBattleGame, openHub, openPlayPanel, pushUntilBattle } from "./helpers";
const OUT = process.env.OUT!;
const REDUCE = !!process.env.REDUCE;
const [w, h] = (process.env.SIZE ?? "844x390").split("x").map(Number);
/** seconds before the first shot, frames, step; then the moments */
test(`frames`, async ({ browser }) => {
  test.setTimeout(400000);
  const phone = w < 1000;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: phone, isMobile: phone, reducedMotion: REDUCE ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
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
  const at = { x: 700, y: 640 };
  const run = (s: number, dt = 1 / 15) => page.evaluate(async ([s, at, dt]) => {
    const k = (window as any).__keeper;
    for (let t = 0; t < (s as number) - 1e-6; t += dt as number) { k.step(dt, at); await new Promise((r) => setTimeout(r, (dt as number) * 1000)); }
  }, [s, at, dt] as const);
  const film = async (name: string, n: number, step: number) => {
    for (let i = 0; i < n; i++) {
      await run(step, step / Math.max(1, Math.round(step * 30)));
      await page.screenshot({ path: `${OUT}/${name}-${String(i).padStart(2, "0")}.png` });
    }
  };
  await run(1);
  await page.evaluate(() => (window as any).__keeper.hold());
  if (process.env.EBB) await film("a-ebb", 14, 0.2); else await run(2.8);
  await run(1.3);
  await film("b-seal", 12, 0.2);
  await page.evaluate(() => { const a = (window as any).__keeper.arena; for (const p of [...a.raid.prisons]) a.freeFromPrison(p.playerId, true); });
  await run(12);
  await film("c-late", 16, 0.2);
  await page.evaluate(() => { const a = (window as any).__keeper.arena; const k = a.raid.story.rescue.king; if (k) for (const p of a.players) if (p.id !== a.raid.id) k.pips[p.id] = 3; });
  await film("d-pop", 14, 0.1);
  await film("e-isle", 14, 0.2);
});
