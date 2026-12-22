/** SCENE=dream|tail|echoes LANG_ID=vi OUT=dir [EVERY=6 stills only] [LENGTH=s] npx playwright test --config scripts/story-clips/zz.config.ts */
import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { openHub, pushUntilBattle, createRoom, openPlayPanel } from "../../tests/visual/helpers";
const SCENES: any = {
  dream: { stage: "c4-t8", champion: process.env.CHAMPION ?? "lumoth", seed: +(process.env.SEED ?? 4242), wrongs: 1, seconds: 45, raid: true },
  tail: { stage: "c4-t8", encore: true, champion: "astrabun", seed: +(process.env.SEED ?? 77), seconds: 14, raid: true, to: "tail-splash" },
  echoes: { stage: "c4-t2", encore: true, champion: process.env.CHAMPION ?? "voltkit", seed: +(process.env.SEED ?? 77), seconds: 24 },
};
const NAME = process.env.SCENE ?? "dream", sc = SCENES[NAME], LANG = process.env.LANG_ID ?? "en", OUT = resolve(process.env.OUT ?? "clips");
const EVERY = +(process.env.EVERY ?? 1), LENGTH = +(process.env.LENGTH ?? sc.seconds), FPS = 30;
const [W, H] = (process.env.SIZE ?? "844x390").split("x").map(Number);
const SIDE = `/@fs${resolve("scripts/story-clips/zz-room.ts")}`;
test(`${NAME} ${LANG}`, async ({ browser }) => {
  test.setTimeout(3_000_000);
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: EVERY > 1 ? 1 : 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage(); const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" || m.text().startsWith("FILM")) console.log(`[page] ${m.text()}`); }); page.on("pageerror", (e) => { errors.push(e.message); console.log(`[page error] ${e.message}`); });
  await page.addInitScript((l) => { localStorage.setItem("ea-graphics", "high"); localStorage.setItem("ea-locale", l); }, LANG);
  // The game's own audio code, on an offline context whose clock is the film's.
  await page.addInitScript(() => { const w = window as any, Off = OfflineAudioContext, off = (w.__off = new Off(2, 48000 * 400, 48000)); const now = () => performance.now() / 1000;
    const p = new Proxy(off, { get(o: any, k) { if (k === "currentTime") return now(); if (k === "state") return "running"; if (k === "resume" || k === "suspend" || k === "close") return async () => {}; const v = o[k]; return typeof v === "function" ? v.bind(o) : v; }, set(o: any, k, v) { if (k !== "onstatechange") o[k] = v; return true; } });
    w.AudioContext = function () { return p; };
    AudioNode.prototype.disconnect = function () {} as any; const stop = AudioBufferSourceNode.prototype.stop; AudioBufferSourceNode.prototype.stop = function (t?: number) { stop.call(this, t ?? now()); }; });
  await page.clock.install();
  await openHub(page);
  const call = (name: string, arg?: unknown) => page.evaluate(async ([s, n, a]: any) => (await import(s))[n](a), [SIDE, name, arg]);
  if (sc.raid) {
    await page.evaluate(() => { const w = window as any; w.__room("raid", { boss: "somnara" }); const reply = w.__reply; w.__reply = (ev: string, d: unknown) => (ev === "browse" ? { ok: true } : reply(ev, d)); });
    await openPlayPanel(page); await createRoom(page); await pushUntilBattle(page);
    await call("open", { ...sc, serial: await page.evaluate(() => ((window as any).__raidArena?.serial ?? 0) + 1000) });
  } else {
    await page.evaluate(() => { const w = window as any; w.__room("pvp", { mode: "duel", phase: "briefing" }); });
    await call("open", { ...sc, serial: 0 });
    await page.evaluate(() => { const w = window as any; w.__film.emit(); const reply = w.__reply; w.__reply = (ev: string, d: unknown) => (ev === "story-stage" ? { ok: true, id: "me", token: "t", code: w.__snap.code } : reply(ev, d)); });
    await expect.poll(() => page.evaluate(() => !!(window as any).__storyStage)).toBe(true);
    await page.evaluate((id) => (window as any).__storyStage.start(id), sc.stage); await pushUntilBattle(page);
  }
  const film = (f: string, ...a: any[]) => page.evaluate(([f, a]: any) => (window as any).__film[f](...a), [f, a]);
  console.log("playing after", await film("skipTo", "playing", 30));
  if (sc.to) { await film("skip", +(process.env.SKIP ?? 20)); console.log("to", sc.to, await film("skipTo", sc.to, 300)); } else await film("skip", 0.4);
  console.log(JSON.stringify(await film("told")));
  for (let i = 0; i < 40; i++) { await page.evaluate(() => (window as any).__film.emit()); await page.clock.runFor(33); }
  await page.waitForTimeout(2500);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  await film("goLive");
  const dir = join(OUT, `${NAME}-${LANG}-frames`); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const from = await page.evaluate(() => performance.now()); const track: any[] = []; let shot = 0, done = 0;
  for (let f = 0; f < LENGTH * FPS; f++) {
    if (NAME === "dream" && f === 18) await film("hold");
    await film("tick"); const ms = Math.round((f + 1) * 1000 / FPS) - Math.round(f * 1000 / FPS);
    await page.clock.runFor(ms); await call("stepAnimations", ms);
    const t: any = await film("told"); track.push({ f, ...t });
    if (f % EVERY === 0) await page.screenshot({ path: join(dir, `${String(shot++).padStart(4, "0")}.jpg`), type: "jpeg", quality: 93, animations: "allow" });
    if (t.phase === "finished" && ++done > 1.7 * FPS) break;
  }
  writeFileSync(join(OUT, `${NAME}-${LANG}.json`), track.map((t) => JSON.stringify(t)).join("\n"));
  console.log("frames", shot, "last", JSON.stringify(track.at(-1)), "errors", errors.length);
  if (EVERY > 1) return ctx.close();
  const s: any = await call("sound", { from: from / 1000, seconds: shot / FPS }); console.log("sound peak", s.peak);
  writeFileSync(join(dir, "s.pcm"), Buffer.from(s.pcm, "base64"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "30", "-i", join(dir, "%04d.jpg"), "-f", "s16le", "-ar", "48000", "-ac", "2", "-i", join(dir, "s.pcm"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", join(OUT, `${NAME}-${LANG}.mp4`)]);
  await ctx.close();
});
