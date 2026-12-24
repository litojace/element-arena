/** What each move costs the GPU, a frame at a time: pixels shaded by layer, and (TIME=1) real render time as is / 1 px scissor / no draws. */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { cast, castSeats, clearLane, moveDistance, openMatch, seat, step, targetDistance, type Slot } from "./stage";
import { CHARACTERS, ULT_SLOT, type CharacterId } from "@arena/shared";
const ONLY = process.env.ONLY?.split(",");
const EVERY = Number(process.env.EVERY ?? 1);
for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
  if (ONLY && !ONLY.includes(id)) continue;
  test(`film ${id}`, async ({ browser }) => {
    test.setTimeout(3_000_000);
    const b2 = new Proxy(browser, { get: (t: any, k) => k === "newContext" ? async (o: any) => {
      const c = await t.newContext(o);
      await c.addInitScript((cuts) => void ((window as any).__artCuts = cuts), process.env.ART ?? "");
      await c.addInitScript(() => {
        const w = window as any;
        w.__now ??= performance.now.bind(performance);
        let s = 0x5eed; w.__reseed = () => void (s = 0x5eed);
        Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      });
      return c; } : typeof t[k] === "function" ? t[k].bind(t) : t[k] });
    const page = await openMatch(b2 as any);
    const snap = async (file: string) => {
      const got = await page.evaluate(() => { const g = (window as any).__battle, r = g.renderer, gl = r.gl; r.preRender(); g.scene.render(r); r.postRender(); const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); let s = ""; for (let i = 0; i < p.length; i += 32768) s += String.fromCharCode(...p.subarray(i, i + 32768)); return `${W} ${H} ${btoa(s)}`; });
      const [W, H, data] = got.split(" ");
      writeFileSync(`${process.env.COST_OUT}/${file}-${W}x${H}.gz`, gzipSync(Buffer.from(data!, "base64"), { level: 1 }));
    };
    mkdirSync(process.env.COST_OUT!, { recursive: true });
    for (const slot of [..."012"].map(Number).concat(ULT_SLOT, -1).map((s) => (s < 0 ? "basic" : s)) as Slot[]) {
      if (process.env.SLOT && (slot === ULT_SLOT ? "ult" : String(slot)) !== process.env.SLOT) continue;
      const ult = slot === ULT_SLOT, dx = ult ? targetDistance(id) : moveDistance(id, slot);
      await seat(page, castSeats(id, dx), { court: "classic", at: clearLane("classic", dx) });
      await cast(page, slot);
      for (let f = 1; f <= (ult ? Number(process.env.FRAMES ?? 130) : 66); f++) {
        await step(page);
        if (f % EVERY === 0) await snap(`${id}-${ult ? 'ult' : slot}-${String(f).padStart(3, '0')}`);
      }
    }
    await page.context().close();
  });
}
