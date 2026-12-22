import { test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { createRoom, openHub, openPlayPanel, pushUntilBattle } from "./helpers";
const OUT = process.env.OUT!, FPS = 15;
const LANGS = (process.env.FL ?? "vi").split(","), SCENES = (process.env.SCENES ?? "tide,prison,prison-idle,phase").split(",");
const SECONDS: Record<string, number> = { tide: 9, prison: 7, "prison-idle": 9, "alone": 9, "alone-press": 8, phase: 60 };
const [W, H] = (process.env.SIZE ?? "667x375").split("x").map(Number);
for (const lang of LANGS) for (const scene of SCENES)
  test(`${scene} ${lang}`, async ({ browser }) => {
    test.setTimeout(3_000_000);
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    await page.clock.install();
    await openHub(page);
    await page.evaluate(() => { const w = window as any; w.__room("raid", { boss: "tidewyrm" }); const reply = w.__reply; w.__reply = (ev: string, d: unknown) => ev === "browse" ? { ok: true } : reply(ev, d); });
    await openPlayPanel(page); await createRoom(page); await pushUntilBattle(page);
    await page.evaluate(async (scene) => {
      const w = window as any;
      const { createStoryKeeperDemo } = await import("/story-keeper-demo.ts");
      const { BotBrain } = await import("/@fs/home/user/element-arena/apps/server/src/bot.ts");
            const k = (w.__k = createStoryKeeperDemo((w.__raidArena?.serial ?? 0) + 1000, "c2-t8"));
      const a = k.arena, me = k.me; w.__log = [];
      if (scene === "tide") Object.assign(me, { x: 800, y: 660 });
      let n = 0; const t0 = a.time; w.__inputs = []; w.__seq = 0;
      w.__emit = (ev: string, d: any) => { if (ev === "input") { w.__inputs.push(d); w.__seq = d.seq; } };
      if (scene.startsWith("alone")) for (const p of a.players) if (p !== me && !p.raidBoss) { p.hp = 0; a.raid.downed[p.id] = undefined; }
      if (scene === "phase") a.bots.set("me", new BotBrain("me", "human", 7));
      w.__tick = () => {
        const t = a.time - t0; n++;
        if (scene !== "phase") {
          if (n === 15) { a.nextAttack = a.time + 60; a.startAttack(scene === "tide" ? "hightide" : "prison", me); }
          for (const i of w.__inputs.splice(0)) a.submit(me, i);
        } else if (n === 15) k.hold();
        a.tick(1 / 30);
        if (scene === "phase") me.ack = Math.max(me.ack, w.__seq);
        const p = a.raid.prisons?.find((q: any) => q.playerId === "me");
        if (n % 15 === 0) w.__log.push(`${t.toFixed(1)} hp ${Math.round(me.hp)}${p ? ` sealed ${p.presses}/12 hits ${p.hits} at ${Math.round(p.x)},${Math.round(p.y)}` : ""}${a.raid.floodUntil > a.time ? " tide" : ""} | ${a.raid.message}`);
        k.snapshot(); return a.phase === "finished";
      };
      k.snapshot();
    }, scene);
    for (let i = 0; i < 30; i++) { await page.evaluate(() => (window as any).__k.snapshot()); await page.clock.runFor(33); }
    await page.waitForTimeout(1500);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    await page.evaluate(() => { const w = window as any; let c = 0; const s = new WeakMap(); w.__anim = (ms: number) => { c += ms; for (const a of document.getAnimations()) { if (!s.has(a)) { s.set(a, c - ms - (Number(a.currentTime) || 0)); a.pause(); } a.currentTime = c - s.get(a); } }; });
    const dir = `${OUT}/${scene}-${lang}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    let after = 0, w3 = false;
    const cdp = await ctx.newCDPSession(page); const atk = (await page.locator(".touch-attack").boundingBox())!;
    const finger = (down: boolean) => cdp.send("Input.dispatchTouchEvent", { type: down ? "touchStart" : "touchEnd", touchPoints: down ? [{ x: atk.x + atk.width / 2, y: atk.y + atk.height / 2 }] : [] });
    for (let f = 0; f < SECONDS[scene] * FPS && after < 2 * FPS; f++) {
      if (scene === "alone-press" && f > 2.8 * FPS && f < 6 * FPS) { if (f % 3 === 0) { await finger(true); w3 = true; } if (f % 3 === 1 && w3) { await finger(false); w3 = false; } }
      for (let i = 0; i < 2; i++) { if (await page.evaluate(() => (window as any).__tick())) after++; await page.clock.runFor(1000 / 30); }
      await page.evaluate((ms) => (window as any).__anim(ms), 1000 / FPS);
      await page.screenshot({ path: `${dir}/${String(f).padStart(4, "0")}.jpg`, type: "jpeg", quality: 90, animations: "allow" });
    }
    console.log(`== ${scene} ${lang}\n` + (await page.evaluate(() => (window as any).__log.join("\n"))));
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", `${dir}/%04d.jpg`, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-movflags", "+faststart", `${dir}.mp4`]);
    await ctx.close();
  });
