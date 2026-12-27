import { expect, test } from "@playwright/test";
import { appendFileSync } from "node:fs";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { CHAMPION_QUIPS, COMMON_QUIPS } from "../../apps/client/src/lobby-quips";
import { openLobby, skipTour, settle } from "./helpers";
const OUT = process.env.SWEEP!;
const SIZES = [[667, 375, true], [844, 390, true], [1440, 900, false]] as const;
const ONLY = process.env.CHAMPS?.split(",");
const ME = "11111111-1111-4111-8111-111111111111";
const PALS = [["33333333-3333-4333-8333-333333333333", "Pal", "pyranda"], ["66666666-6666-4666-8666-666666666666", "Bo", "lumoth"], ["44444444-4444-4444-8444-444444444444", "Zed", "voltkit"]];
for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"] as const)
  for (const [width, height, phone] of SIZES)
    test(`sweep ${lang} ${width}`, async ({ browser }) => {
      test.setTimeout(1_500_000);
      const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone });
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
      await openLobby(page);
      const art = page.locator("#lobby-fighter-art"), words = MESSAGES[lang] as any;
      await expect(art).toHaveClass(/is-ready/, { timeout: 40_000 });
      const seen = new Set<string>();
      for (let i = 0; i < 18; i++) {
        const champ = (await art.getAttribute("data-preview-champion"))!;
        if (seen.has(champ)) break;
        seen.add(champ);
        if (!ONLY || ONLY.includes(champ)) {
          const own = (CHAMPION_QUIPS as any)[champ].map((q: any) => words[q.key]) as string[];
          const [longest, second] = await page.evaluate((lines) => {
            const c = document.createElement("canvas").getContext("2d")!; c.font = "700 15px Archivo, sans-serif";
            return [...lines].sort((a, b) => c.measureText(b).width - c.measureText(a).width);
          }, own);
          for (const n of [1, 2, 4]) {
            const line = n === 2 ? second : longest;
            await page.evaluate(([n, me, pals, champ]: any) => (window as any).__sock.fire("party", n < 2 ? null : { code: "PARTY9", leader: me, members: [{ id: me, name: "tester", character: champ }, ...pals.slice(0, n - 1).map(([id, name, character]: any) => ({ id, name, character }))] }), [n, ME, PALS, champ]);
            await expect(page.locator(".lobby-party")).toHaveAttribute("data-count", String(n));
            await page.waitForTimeout(1300);
            await expect(art).toHaveClass(/is-ready/, { timeout: 40_000 });
            await expect(art).toHaveAttribute("data-preview-champion", champ);
            const r = await page.evaluate(async ({ own, line }) => {
              const $ = (s: string) => document.querySelector<HTMLElement>(s)!, bubble = $("#lobby-emote-bubble");
              /** The top of a figure's ink within [x0, x1] (screen px), at rest. */
              const ink = (host: Element) => {
                const tops: [number, number][] = [];
                for (const c of host.querySelectorAll("canvas")) {
                  const box = c.getBoundingClientRect(); if (!box.width || !c.width) continue;
                  const copy = document.createElement("canvas"); copy.width = c.width; copy.height = c.height;
                  const g = copy.getContext("2d", { willReadFrequently: true })!; g.drawImage(c, 0, 0);
                  const d = g.getImageData(0, 0, c.width, c.height).data;
                  for (let x = 0; x < c.width; x += 2) for (let y = 0; y < c.height; y++) if (d[(y * c.width + x) * 4 + 3] > 100) { tops.push([box.left + (x / c.width) * box.width, box.top + (y / c.height) * box.height]); break; }
                }
                return tops;
              };
              const mine = ink($("#lobby-fighter-art"));
              const others = Array.from(document.querySelectorAll(".lobby-member-art")).filter((m) => m.getClientRects().length).map((m) => [m.getAttribute("data-preview-champion"), ink(m)] as const);
              const last = bubble.textContent, left = own.filter((t) => t !== last), at = (left.indexOf(line) + 0.5) / left.length;
              if (at < 0) return { bad: "said twice" };
              const real = Math.random, draws = [0.1, at];
              Math.random = () => draws.shift() ?? real();
              bubble.hidden = true;
              $("#lobby-fighter-tap").click(); Math.random = real;
              const t0 = performance.now();
              while ((bubble.hidden || bubble.textContent !== line) && performance.now() - t0 < 9000) await new Promise(requestAnimationFrame);
              if (bubble.hidden) return { bad: "never shown" };
              await new Promise((r) => setTimeout(r, 450));
              const boxOf = () => bubble.getBoundingClientRect();
              const covers = () => {
                const b = boxOf(), over = (tops: [number, number][]) => Math.round(Math.max(0, ...tops.filter(([x]) => x >= b.left && x <= b.right).map(([, y]) => b.bottom - y)));
                const hits = [".lobby-rail button", ".lobby-cards", ".hub-scenes", "#lobby-play", "#account-profile", "#account-coins", "#home-settings", "#lobby-journey", "#lobby-invite .lobby-slot", "#lobby-invite small", "#lobby-party-chip", "[data-lobby-step]", "#lobby-fighter-tag", "#hub-chat, .hub-chat-open, [data-chat-open]", ".lobby-member figcaption"].flatMap((s) => Array.from(document.querySelectorAll(s)).filter((e) => { const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).visibility !== "hidden" && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top; }).map(() => s));
                return { box: [b.left, b.top, b.right, b.bottom].map(Math.round), head: over(mine), pals: others.map(([c, t]) => [c, over(t)]).filter(([, n]) => n), hits };
              };
              const now = covers(), wide = bubble.classList.contains("is-wide");
              return { wide, ...now, off: boxOf().left < 0 || boxOf().right > innerWidth, whole: bubble.scrollWidth <= bubble.clientWidth + 1, inks: mine.length };
            }, { own, line });
            appendFileSync(OUT + "/rows.jsonl", JSON.stringify({ lang, width, champ, n, line, ...r }) + "\n");
            if ((r as any).wide || (r as any).hits?.length || (r as any).pals?.length) await page.screenshot({ path: `${OUT}/${lang}-${width}-${champ}-${n}.png` });
          }
          await page.evaluate(() => (window as any).__sock.fire("party", null));
          await expect(page.locator(".lobby-party")).toHaveAttribute("data-count", "1");
        }
        await page.evaluate(() => document.querySelector<HTMLElement>('[data-lobby-step="1"]')!.click());
        await expect(art).not.toHaveAttribute("data-preview-champion", champ);
        await page.waitForTimeout(500);
      }
      await context.close();
    });
