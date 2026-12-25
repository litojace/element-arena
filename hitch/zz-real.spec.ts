import { test } from "@playwright/test";
import { openHub, openPlayPanel, createRoom, pushUntilBattle, exposeBattleGame } from "./helpers";
for (const [w, h] of [[844, 390], [1440, 900]])
test(`real ${w}`, async ({ page }) => {
  test.setTimeout(200000);
  await page.setViewportSize({ width: w!, height: h! });
  await exposeBattleGame(page, "__battle", `{ const c = Phaser.GameObjects.Container.prototype, gone = c.preDestroy; window.__gone ??= []; if (!c.__h) { c.__h = 1;
    c.preDestroy = function () { const s = new Error().stack; window.__gone.push([Date.now(), /runDestroy/.test(s) ? "a game closed" : /FighterRig/.test(s) ? "a rig" : /firstGoodbye/.test(s) ? "first goodbye" : s.slice(0, 300)]); return gone.call(this); }; } window.__made = Date.now(); }`);
  await openHub(page);
  await page.waitForTimeout(4000);
  await page.evaluate(async () => {
    const w = window as any, m = await import("/rooms.ts" as string);
    w.__room("pvp", { mode: "duel", phase: "briefing" });
    const a = new m.Arena("PVP123", "duel"); a.add("me", "Player 1", "tidefin"); a.add("p2", "Player 2", "voltkit"); a.start(); w.__arena = a;
    w.__snap = m.packSnapshot(a.snapshot());
  });
  await openPlayPanel(page); await createRoom(page); await pushUntilBattle(page);
  await page.waitForTimeout(6000);
  const out = await page.evaluate(async () => {
    const w = window as any, m = await import("/rooms.ts" as string), a = w.__arena; const seen: any[] = [];
    a.phase = "playing"; a.deadline = a.time + 1e6; let had = false; const t0 = Date.now();
    await new Promise<void>((done) => { let n = 0; const id = setInterval(() => {
      n++; a.players.forEach((p: any, i: number) => { p.hp = Math.max(p.hp, 400); p.ult = 100; const q = a.players[1 - i];
        a.submit(p, { ...m.blankInput(), seq: p.ack + 1, dx: Math.cos(n / 20 + i), dy: Math.sin(n / 20 + i), aimX: q.x, aimY: q.y, basic: true, skill: n % 45 === 0 ? (n / 45) % 4 : -1 }); });
      a.tick(); const c = a.players.some((p: any) => p.clone); if (c !== had) { seen.push([Date.now(), c ? "clone comes" : "clone ends"]); had = c; }
      w.__snap = m.packSnapshot(a.snapshot()); w.__push(); if (n > 720) { clearInterval(id); done(); } }, 33); });
    return { ev: [[w.__made, "battle made"], [t0, "fight"], ...w.__gone, ...seen] };
  });
  console.log("REAL " + JSON.stringify(out));
});
