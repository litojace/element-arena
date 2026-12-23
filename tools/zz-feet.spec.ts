import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
import { feetProblems, standingFeet } from "./comic-feet";
import { ISLAND, setInsets } from "./ui-measure";
// Every page at rest with a line under each figure's feet.
const OUT = process.env.OUT ?? "/tmp/claude-0/s/602880262297/scratchpad/feet/";
const SIZES = (process.env.SIZES ?? "667,852,1280").split(",").map(Number);
const DIM: Record<number, [number, number, boolean]> = { 667: [667, 375, false], 844: [844, 390, false], 852: [852, 393, true], 1280: [1280, 720, false] };
for (const id of (process.env.COMIC ?? "ch4.evening").split(","))
  for (const size of SIZES)
    test(`${id} ${size}`, async ({ browser }) => {
      test.setTimeout(240000);
      const [w, h, i] = DIM[size];
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: size < 1000, hasTouch: true, deviceScaleFactor: size < 1000 ? 3 : 2, reducedMotion: "reduce" });
      const page = await ctx.newPage();
      await skipTour(page);
      await openLobby(page);
      if (i) await setInsets(page, ISLAND);
      await page.evaluate((c) => void (window as any).__storyComic.open(c), id);
      const comic = page.locator(".story-comic");
      await comic.locator(".sc-panel.is-shown").first().waitFor({ timeout: 60000 });
      for (let k = 0; k < Number(process.env.UPTO ?? 24); k++) {
        await page.waitForTimeout(500);
        const name = (await comic.getAttribute("data-page")) ?? "";
        const wanted = !process.env.PAGES || process.env.PAGES.split(",").includes(name);
        if (wanted && process.env.CHECK) {
          for (const f of await feetProblems(page)) console.log(`FEET ${size} ${name}: ${f}`);
          const all = await standingFeet(page);
          console.log(`AT ${size} ${name}: ` + all.map((p) => p.feet.map((f) => `${f.who} ${f.bottom.toFixed(1)}`).join(", ")).join(" | "));
        } else if (wanted) {
          const note = await page.evaluate((lines) => {
            const out: string[] = [];
            document.querySelectorAll(".zz-line").forEach((n) => n.remove());
            const panel = [...document.querySelectorAll<HTMLElement>(".sc-panel.is-shown")].at(-1)!;
            for (const n of document.querySelectorAll<HTMLElement>(".sc-panel.is-shown :is(.sc-bubbles,.sc-caption,.sc-sound)")) if (lines) n.style.opacity = "0";
            const box = panel.getBoundingClientRect();
            if (!lines) return "";
            for (const a of panel.querySelectorAll<HTMLElement>(".sc-actor")) {
              const shade = panel.querySelector<HTMLElement>(`.sc-shade[data-actor="${a.dataset.actor}"]`);
              const dot = document.createElement("span");
              dot.style.cssText = `position:absolute;width:0;height:0;left:${a.style.left};bottom:${shade?.style.bottom ?? a.style.bottom}`;
              a.parentElement!.append(dot);
              const p = dot.getBoundingClientRect();
              dot.remove();
              const col = ["#f00", "#0f0", "#ff0", "#0ff", "#f0f", "#fa0", "#fff", "#8f8"][Number(a.dataset.actor) % 8];
              const r = a.getBoundingClientRect();
              const line = document.createElement("div");
              line.className = "zz-line";
              const wide = Math.max(r.width, 50) * 0.8;
              line.style.cssText = `position:fixed;z-index:99999;pointer-events:none;left:${p.x - wide}px;width:${wide * 2}px;top:${p.y - 0.25}px;height:0.5px;background:${col}`;
              const tag = document.createElement("b");
              tag.textContent = `${a.dataset.who} ${(shade?.style.bottom ?? "~" + parseFloat(a.style.bottom).toFixed(1)).replace("%", "")}`;
              tag.style.cssText = `position:absolute;left:30%;top:1px;font:700 6px Arial;color:${col};background:#000c;white-space:nowrap`;
              line.append(tag);
              document.querySelector(".story-comic")!.append(line);
              out.push(`${tag.textContent}${a.closest(".sc-figures") ? "*" : ""}@${((100 * (p.x - box.x)) / box.width).toFixed(0)}^${((100 * (box.bottom - p.y)) / box.height).toFixed(1)}`);
            }
            return out.join("  ");
          }, !process.env.PLAIN);
          console.log(`PAGE ${size} ${id} ${k} ${name}: ${note}`);
          const b = (await comic.locator(".sc-panel.is-shown").last().boundingBox())!;
          await page.screenshot({ path: `${OUT}${id}-${String(k).padStart(2, "0")}-${name}-${size}.png`, clip: b });
        }
        // (The first press may only end the page.)
        for (let press = 0; press < 3; press++) {
          await comic.locator(".sc-reply:visible, .sc-next:visible").first().waitFor({ timeout: 20000 });
          const reply = comic.locator(".sc-reply");
          if (await reply.first().isVisible()) await (process.env.FIRST ? reply.first() : reply.last()).click();
          else await comic.locator(".sc-next").click();
          await page.waitForTimeout(500);
          if (!(await comic.count()) || !(await comic.isVisible())) break;
          if ((await comic.getAttribute("data-page")) !== name) break;
        }
        if (!(await comic.count()) || !(await comic.isVisible())) break;
      }
      await ctx.close();
    });
