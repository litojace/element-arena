/** Two ultimates at once on a dark and a light court: each frame's view drawn with the dim and tint as two layers and as
 * one (a tree with both, zz-cut.ts), how far the pixels are apart, and both pictures. MOTION=reduced, GRAPHICS=low|high. */
import { test } from "@playwright/test";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { ULT_SLOT } from "@arena/shared";
import { cast, clearLane, openMatch, seat, step } from "./stage";
test("overlap", async ({ browser }) => {
  test.setTimeout(3_000_000);
  mkdirSync(process.env.COST_OUT!, { recursive: true });
  const b2 = new Proxy(browser, { get: (t: any, k) => k === "newContext" ? async (o: any) => { const c = await t.newContext(o); await c.addInitScript(() => void ((window as any).__artCuts = "veil")); return c; } : typeof t[k] === "function" ? t[k].bind(t) : t[k] });
  const page = await openMatch(b2 as any), as = `${process.env.GRAPHICS ?? "high"}-${process.env.MOTION ?? "full"}`;
  for (const court of process.env.COURTS!.split(","))
    for (const [a, b] of [["tidefin", "shadopus"], ["cindrake", "auralynx"]]) {
      await seat(page, [{ id: "me", champion: a!, dx: 0, dy: 0 }, { id: "Target", champion: "voltkit", dx: 170, dy: 0, team: 1 }, { id: "Two", champion: b!, dx: 60, dy: 60, team: 0, casts: true, aimsAt: "Target" }] as any, { court, at: clearLane(court, 170) } as any);
      await cast(page, ULT_SLOT);
      for (let f = 1; f <= 48; f++) {
        await step(page);
        const got = await page.evaluate(async (root) => {
          const w = window as any, game = w.__battle, r = game.renderer, gl = r.gl, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
          const { fxFor } = await import(("/@fs" + root + "/apps/client/src/fx-engine.ts") as string), fx = fxFor(game.scene.getScene("arena"));
          const shot = (how: string) => { w.__artCuts = how; fx.veil?.hide(); fx.vignette?.setVisible(false); fx.wash?.setVisible(false); fx.drawUltimate(); const p = new Uint8Array(W * H * 4); r.preRender(); game.scene.render(r); r.postRender(); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
          const old = shot(""), now = shot("veil"); let most = 0, n = 0;
          for (let i = 0; i < old.length; i++) { const d = Math.abs(old[i]! - now[i]!); if (d) n++; if (d > most) most = d; }
          const text = (p: Uint8Array) => { let s = ""; for (let i = 0; i < p.length; i += 32768) s += String.fromCharCode(...p.subarray(i, i + 32768)); return btoa(s); };
          const { start, until, color, dark } = fx.ult, k = (fx.time - start) / Math.max(1, until - start), on = k >= 0 && k < 1;
          return { W, H, most, share: n / old.length, on, k, color: color.toString(16), dark, reduced: document.documentElement.dataset.motion ?? "full", pictures: on ? [text(old), text(now)] : [] };
        }, process.cwd());
        const { pictures, ...row } = got, name = `${as}-${court}-${a}+${b}-${String(f).padStart(2, "0")}`;
        appendFileSync(`${process.env.COST_OUT}/rows.jsonl`, JSON.stringify({ name, ...row }) + "\n");
        if (f % 4 === 0) pictures.forEach((p, i) => writeFileSync(`${process.env.COST_OUT}/${name}-${i ? "one" : "two"}-${row.W}x${row.H}.gz`, gzipSync(Buffer.from(p, "base64"), { level: 1 })));
      }
    }
  await page.context().close();
});
