/** NEEDS wing-pictures.ts patched to draw both ways (__both): the picture and the drawing in the very same frame. Stills of one champion's moves at the same moments in any checkout (FIXED clock and dice), for before/after pairs:
 * WHO, MOVES (basic or a slot, comma-separated), COURTS, FRAMES (how many after the cast), EVERY, GRAPHICS, PAIRS=folder. */
import { test } from "@playwright/test";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { cast, castSeats, castUltimate, clearLane, moveDistance, openMatch, seat, step, targetDistance } from "./stage";
import type { CharacterId } from "@arena/shared";
const who = (process.env.WHO ?? "lumoth") as CharacterId, out = process.env.PAIRS!, every = Number(process.env.EVERY ?? 2), frames = Number(process.env.FRAMES ?? 100);
for (const court of (process.env.COURTS ?? "frostbite-lake,neon-rooftop").split(","))
  test(`pairs ${court}`, async ({ browser }) => {
    test.setTimeout(1_200_000);
    mkdirSync(out, { recursive: true });
    const page = await openMatch(browser);
    await page.evaluate(() => { const w = window as any; w.__both = []; w.__reseed = () => { let s = 0x5eed; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }; });
    for (const move of (process.env.MOVES ?? "ult").split(",")) {
      const ult = move === "ult", slot = move === "basic" ? "basic" : Number(move), dx = ult ? targetDistance(who) : moveDistance(who, slot as any);
      await seat(page, castSeats(who, dx), { court, at: clearLane(court, dx) });
      if (ult) await castUltimate(page); else await cast(page, slot as any);
      for (let f = 1; f <= (ult ? frames : 40); f++) {
        await page.evaluate(() => { const w = window as any; w.__both = []; w.__frame = undefined; });
        await step(page);
        if (f % every) continue;
        const [W, H, names, ...shots] = (await page.evaluate(() => {
          const w = window as any, g = w.__battle, r = g.renderer, gl = r.gl, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
          // What this frame's layers hold: a pair whose layer was cleared since is gone.
          const live = w.__both.filter((p: any) => p.g.commandBuffer === p.list && p.to <= p.list.length && p.tick === Math.max(...w.__both.map((q: any) => q.tick)));
          const shot = (keep: string) => {
            const lists = new Map<any, any[]>(live.map((p: any) => [p.list, p.list.slice()]));
            for (const p of [...live].reverse()) keep === "drawn" ? p.list.splice(p.from, p.mid - p.from) : p.list.splice(p.mid, p.to - p.mid);
            r.preRender(); g.scene.render(r); r.postRender();
            for (const [l, was] of lists) { l.length = 0; for (const x of was) l.push(x); }
            const p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); let s = ""; for (let i = 0; i < p.length; i += 32768) s += String.fromCharCode(...p.subarray(i, i + 32768)); return btoa(s);
          };
          const names = live.map((p: any) => p.name.replaceAll(" ", "-") + "@" + p.alpha.toFixed(2)).join(";") || "none";
          return live.length ? [W, H, names, shot("drawn"), shot("picture"), shot("drawn")].join(" ") : `${W} ${H} none`;
        })).split(" ");
        appendFileSync(`${out}/names.txt`, `${court} ${move} ${f} ${names}\n`);
        for (const [i, k] of ["drawn", "picture", "again"].entries()) if (shots[i]) writeFileSync(`${out}/${court}_${move}_${String(f).padStart(3, "0")}_${k}_${W}x${H}.gz`, gzipSync(Buffer.from(shots[i]!, "base64"), { level: 1 }));
      }
    }
    await page.context().close();
  });
