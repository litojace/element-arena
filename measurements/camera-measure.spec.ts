import { expect, test, type Page } from "@playwright/test";
import { RULES } from "../../packages/shared/src/index";
import { openHub, openPlayPanel, createRoom, startPractice, pushUntilBattle } from "./helpers";
import { writeFileSync } from "node:fs";
const OUT = "/tmp/claude-0/s/777794304216/scratchpad/cam";

async function expose(page: Page) {
  await page.route((u) => u.pathname.endsWith("/main.ts"), async (route) => {
    const r = await route.fetch();
    await route.fulfill({ response: r, body: (await r.text()).replace(
      "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
      "window.__cg=gameInstance;gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);") });
  });
}

/** A live server in the page: the client's inputs in, snapshots out, each after `lag` ms (± jitter). */
async function serve(page: Page, kind: "pvp" | "practice", lag: number, jitter: number) {
  await page.evaluate(async ({ kind, tickHz, snapHz, lag, jitter }) => {
    const w = window as any;
    const m = await import("/rooms.ts");
    let a: any;
    if (kind === "pvp") {
      a = new m.Arena("PVP123", "duel");
      a.add("me", "tester", "voltkit");
      a.add("p2", "Kai", "cindrake");
      a.start(); a.phase = "playing"; a.deadline = a.time + 1e6;
    } else {
      a = new m.Arena("ABC123");
      a.practice = { unlimitedCooldowns: false, targetAttacks: false };
      a.add("me", "tester", "voltkit");
      a.add("target-ABC123", "Training target");
      a.resetPractice();
    }
    const me = a.players.find((p: any) => p.id === "me");
    me.x = 300; me.y = 450;
    const other = a.players.find((p: any) => p.id !== "me"); other.x = 1400; other.y = 150;
    const later = (f: () => void) => setTimeout(f, Math.max(0, lag + (Math.random() * 2 - 1) * jitter));
    w.__inputs = []; w.__emit = (ev: string, d: any) => { if (ev === "input") w.__inputs.push(d); if (ev === "input") later(() => a.enqueue(me, d)); };
    let n = 0;
    clearInterval(w.__srv);
    w.__srv = setInterval(() => {
      a.tick(); n++;
      if (n % Math.round(tickHz / snapHz)) return;
      const s = m.packSnapshot(a.snapshot());
      later(() => { w.__snap = s; w.__push(); });
    }, 1000 / tickHz);
  }, { kind, tickHz: RULES.tick, snapHz: RULES.snapshot, lag, jitter });
}

async function record(page: Page) {
  await page.evaluate(() => {
    const w = window as any, g = w.__cg, s = g.scene.getScene("arena");
    w.__rec = [];
    const cam = s.followCamera;
    const upd = cam.update.bind(cam);
    s.followCamera.update = (...args: any[]) => {
      const v = upd(...args);
      w.__lastCam = { focus: args[3] && { x: args[3].x, y: args[3].y, vx: args[3].vx, vy: args[3].vy, att: args[3].attacking }, delta: args[5], reduced: args[6], view: v };
      return v;
    };
    const step = g.loop.callback;
    g.loop.callback = (t: number, d: number) => {
      step(t, d);
      const c = s.cameras.main, p = s.positions.get("me");
      if (!p || !w.__lastCam) return;
      w.__rec.push({ t: performance.now(), d: w.__lastCam.delta, sx: c.scrollX, sy: c.scrollY, z: c.zoomX,
        px: p.x, py: p.y, fx: w.__lastCam.focus?.x, fy: w.__lastCam.focus?.y, fvx: w.__lastCam.focus?.vx, fvy: w.__lastCam.focus?.vy, att: w.__lastCam.focus?.att,
        vx: w.__lastCam.view.x, vy: w.__lastCam.view.y,
        scrX: (p.x - c.worldView.x) * c.zoomX, scrY: (p.y - c.worldView.y) * c.zoomY });
    };
  });
}

const cases = [
  { name: "844-pvp", vp: { width: 844, height: 390 }, touch: true, kind: "pvp" as const },
  { name: "844-practice", vp: { width: 844, height: 390 }, touch: true, kind: "practice" as const },
  { name: "667-pvp", vp: { width: 667, height: 375 }, touch: true, kind: "pvp" as const },
  { name: "desk-pvp", vp: { width: 1440, height: 900 }, touch: false, kind: "pvp" as const },
];
for (const c of cases)
  for (const net of [{ lag: 0, jitter: 0 }, { lag: 60, jitter: 25 }])
  test(`camera ${c.name} lag${net.lag}`, async ({ browser }) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({ viewport: c.vp, hasTouch: c.touch, isMobile: c.touch });
    const page = await context.newPage();
    await expose(page);
    await openHub(page);
    if (c.kind === "pvp") {
      await page.evaluate(() => (window as any).__room("pvp", { mode: "duel", phase: "playing" }));
      await openPlayPanel(page); await createRoom(page);
    } else {
      await page.evaluate(() => (window as any).__room("practice"));
      await openPlayPanel(page); await startPractice(page);
    }
    await pushUntilBattle(page);
    await serve(page, c.kind, net.lag, net.jitter);
    await page.waitForTimeout(2500);
    await record(page);
    if (c.touch) {
      const cdp = await context.newCDPSession(page);
      const j = (await page.locator(".touch-pad .joystick").boundingBox())!;
      const cx = j.x + j.width / 2, cy = j.y + j.height / 2;
      const touch = (type: string, x: number) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: cy, id: 1 }] } as any);
      await touch("touchStart", cx);
      for (let i = 1; i <= 5; i++) { await touch("touchMove", cx + i * 10); }
      await page.waitForTimeout(2200);
      for (let i = 4; i >= -5; i--) { await touch("touchMove", cx + i * 10); }
      await page.waitForTimeout(1500);
      await touch("touchEnd", cx);
      await page.waitForTimeout(1500);
    } else {
      await page.mouse.click(c.vp.width / 2, c.vp.height / 2); await page.keyboard.down("d"); await page.waitForTimeout(2200);
      await page.keyboard.up("d"); await page.keyboard.down("a"); await page.waitForTimeout(1500);
      await page.keyboard.up("a"); await page.waitForTimeout(1500);
    }
    console.log("inputs", JSON.stringify(await page.evaluate(() => { const w = window as any; return [w.__inputs.length, w.__inputs.slice(-3), w.__snap?.players?.find((p: any) => p.id === "me")]; })).slice(0, 900));
    const rec = await page.evaluate(() => (window as any).__rec);
    writeFileSync(`${OUT}/${c.name}-lag${net.lag}.json`, JSON.stringify(rec));
    console.log(c.name, net.lag, "frames", rec.length, "x from", rec[0]?.px, "to", Math.max(...rec.map((r: any) => r.px)));
    await context.close();
  });
