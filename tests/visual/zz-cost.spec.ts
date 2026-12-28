import { test, expect } from "@playwright/test";
import { appendFileSync } from "node:fs";
import { openPlaza } from "./helpers";
import { PLAZA_SPOTS } from "../../packages/shared/src/plaza";
const env = process.env;
for (let round = 0; round < Number(env.ROUNDS ?? 2); round++)
  for (const gfx of (env.GFXS ?? "high,medium,low").split(","))
    for (const look of (env.LOOKS ?? "now,a,b").split(","))
      test(`cost ${gfx} ${look} ${round}`, async ({ browser }) => {
        test.setTimeout(300_000);
        const page = await (
          await browser.newContext({
            viewport: { width: 852, height: 393 },
            isMobile: true,
            hasTouch: true,
            deviceScaleFactor: 2,
          })
        ).newPage();
        await page.addInitScript(
          ([l, g]) => {
            (window as any).__waterLook = l;
            localStorage.setItem("ea-graphics", g);
          },
          [look, gfx],
        );
        await openPlaza(page);
        const spot = PLAZA_SPOTS.find((s) => s.id === "fish")!;
        await page.evaluate(({ x, y }) => {
          const w = window as any;
          w.__plazaBiteAfter = 600_000;
          w.__plazaBiteHold = true;
          w.__plaza.holdFishLanding(true);
          w.__plazaPosition(x, y);
          w.__plaza.setTod(0.42);
        }, spot);
        await page.locator("#pz-interact").click();
        await page.locator("#pz-fish-act").click();
        await expect
          .poll(() =>
            page.evaluate(() => (window as any).__plaza.fishingMode.phase),
          )
          .toBe("wait");
        await page.waitForTimeout(4000);
        const measure = () =>
          page.evaluate(async (ablate) => {
            const P = CanvasRenderingContext2D.prototype as any;
            const n: any = {};
            let area = 0;
            const old: any = {};
            const big = (_: any) => true;
            for (const k of ["drawImage", "stroke", "fill"]) {
              old[k] = P[k];
              P[k] = function (...a: any[]) {
                if (big(this)) {
                  n[k] = (n[k] ?? 0) + 1;
                  if (k === "drawImage") {
                    const t = this.getTransform();
                    const [w, h] =
                      a.length > 5
                        ? [a[7], a[8]]
                        : a.length > 3
                          ? [a[3], a[4]]
                          : [a[0].width, a[0].height];
                    area += Math.min(
                      this.canvas.width * this.canvas.height,
                      Math.abs(w * h * (t.a * t.d - t.b * t.c)),
                    );
                  }
                }
                return old[k].apply(this, a);
              };
            }
            let frames = 0,
              on = true;
            const count = () => {
              frames++;
              if (on) requestAnimationFrame(count);
            };
            requestAnimationFrame(count);
            await new Promise((r) => setTimeout(r, 2000));
            on = false;
            const out: any = { screen: 852 * 393 * 4 };
            for (const k in n) out[k] = Math.round(n[k] / frames);
            out.area = +(area / frames / (852 * 393 * 4)).toFixed(2);
            Object.assign(P, old);
            // Then what a frame costs with no clock to wait for: its own drawing, read back.
            const cv = [...document.querySelectorAll("canvas")].sort(
              (a, b) => b.width * b.height - a.width * a.height,
            )[0] as HTMLCanvasElement;
            const raf = window.requestAnimationFrame;
            let cb: any = null;
            (window as any).requestAnimationFrame = (f: any) => {
              if (!cb) cb = f;
              else {
                const o = cb;
                cb = (t: number) => {
                  o(t);
                  f(t);
                };
              }
              return 1;
            };
            await new Promise((r) => raf(() => raf(r as any)));
            const g = cv.getContext("2d")!;
            let t = performance.now() + 1000;
            const each: number[] = [];
            for (let i = 0; i < 90; i++) {
              const f = cb;
              cb = null;
              if (!f) break;
              const a = performance.now();
              f((t += 17));
              g.getImageData(0, 0, 1, 1);
              each.push(performance.now() - a);
            }
            if (ablate) {
              const run = (skip: string) => {
                const got: number[] = [];
                (window as any).__skip = skip;
                for (let i = 0; i < 40; i++) {
                  const f = cb;
                  cb = null;
                  if (!f) break;
                  const a = performance.now();
                  f((t += 17));
                  g.getImageData(0, 0, 1, 1);
                  got.push(performance.now() - a);
                }
                got.sort((a, b) => a - b);
                return +got[got.length >> 1].toFixed(2);
              };
              const d0 = P.drawImage,
                seen: any = {};
              P.drawImage = function (im: any, ...a: any[]) {
                const key =
                  im.width +
                  "x" +
                  im.height +
                  ">" +
                  (this.canvas === cv
                    ? "main"
                    : this.canvas.width + "x" + this.canvas.height);
                seen[key] = (seen[key] ?? 0) + 1;
                if (key === (window as any).__skip) return;
                return d0.call(this, im, ...a);
              };
              const base = run("");
              const keys = Object.entries(seen).map(
                ([k, v]) => [k, v as number] as const,
              );
              const res: any = { base };
              for (const [k, v] of keys) {
                const ds = [0, 1, 2].map(() => run("") - run(k)).sort((a, b) => a - b);
                if (ds[1] > 0.12)
                  res[k + " n" + (v / 40).toFixed(1)] = +ds[1].toFixed(2);
              }
              P.drawImage = d0;
              out.cost = res;
            }
            (window as any).requestAnimationFrame = raf;
            if (cb) raf(cb);
            each.sort((a, b) => a - b);
            out.n = each.length;
            out.ms = +each[each.length >> 1]?.toFixed(2);
            out.p90 = +each[Math.floor(each.length * 0.9)]?.toFixed(2);
            return out;
          }, !!env.ABLATE);
        const pond = await measure();
        await page.evaluate(() => (window as any).__plazaBiteNow());
        await expect
          .poll(() =>
            page.evaluate(() => (window as any).__plaza.fishingMode.phase),
          )
          .toBe("bite");
        await page.locator("#pz-fish-act").dispatchEvent("pointerdown");
        await page.waitForTimeout(800);
        await page.evaluate(() =>
          (window as any).__plaza.holdFight({
            rarity: "rare",
            tension: 0.55,
            progress: 0.5,
            thrash: false,
            strain: 0,
            lo: 0.4,
            hi: 0.72,
            holding: true,
            result: "going",
            t: 3,
          }),
        );
        await page.waitForTimeout(1500);
        const reel = await measure();
        appendFileSync(
          env.OUT!,
          JSON.stringify({ gfx, look, round, pond, reel }) + "\n",
        );
      });
