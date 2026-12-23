/** What each ultimate costs the processor a frame: the same scripted frames with and without it. */
import { test } from "@playwright/test";
import { appendFileSync } from "node:fs";
import { cast, castSeats, clearLane, FPS, openMatch, seat, step, targetDistance } from "./stage";
import { CHARACTERS, ULT_SLOT, type CharacterId } from "@arena/shared";
const IDS = (Object.keys(CHARACTERS) as CharacterId[]).filter((id) => !(process.env.SKIP ?? "").split(",").includes(id));
const FRAMES = Math.round(3.5 * FPS);
for (const id of IDS)
  test(`cost ${id}`, async ({ browser }) => {
    const page = await openMatch(browser), cdp = await page.context().newCDPSession(page);
    const dx = targetDistance(id);
    await seat(page, castSeats(id, dx, {}), { court: "classic", at: clearLane("classic", dx) });
    await step(page, 45);
    await cdp.send("Profiler.enable");
    await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
    const run = async (n: number) => {
      await cdp.send("Profiler.start");
      await step(page, n);
      const p: any = (await cdp.send("Profiler.stop")).profile;
      const N = new Map(p.nodes.map((x: any) => [x.id, x])), par = new Map();
      for (const x of p.nodes) for (const c of x.children ?? []) par.set(c, x.id);
      let fx = 0, draw = 0, game = 0;
      p.samples.forEach((s: number, i: number) => {
        const d = p.timeDeltas[i] / 1000; let j: any = s, a = false, b = false, c = false;
        while (N.has(j)) {
          const f = (N.get(j) as any).callFrame;
          if (/\/(ultimate-fx|skill-fx|fx-bits|fx-engine|fx-kits|skill-effects)/.test(f.url)) a = true;
          if (f.functionName === "renderGraphics") b = true;
          if (f.functionName === "game.step" || f.functionName === "game.loop.callback") c = true;
          j = par.get(j);
        }
        if (b) draw += d; else if (a) fx += d;
        if (c) game += d;
      });
      return { fx: fx / n, draw: draw / n, game: game / n };
    };
    const idle = await run(40);
    await cast(page, ULT_SLOT);
    const ult = await run(FRAMES);
    const r = { id, level: process.env.GRAPHICS, fx: +(ult.fx - idle.fx).toFixed(3), draw: +(ult.draw - idle.draw).toFixed(3), game: +(ult.game - idle.game).toFixed(3), idleGame: +idle.game.toFixed(3) };
    appendFileSync(process.env.COST_OUT!, JSON.stringify(r) + "\n");
    await page.context().close();
  });
