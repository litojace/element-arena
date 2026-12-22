// Dev only: every act of every body, eight moments of each, 3x.
import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
const OUT = process.env.KEEPER_OUT!;
test("acts", async ({ browser }) => {
  test.setTimeout(400_000);
  const c = await browser.newContext({ viewport: { width: 1500, height: 1700 }, deviceScaleFactor: 1 });
  const page = await c.newPage();
  await skipTour(page);
  page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
  page.on("pageerror", (e) => console.log("ERR", e.message));
  await openLobby(page);
  const only = process.env.IDS?.split(",");
  for (const [id, view] of [["emberwing", "rest"], ["fizz", "rest"], ["crackle", "rest"], ["prismatail", "rest"], ["grumblecrag", "rest"], ["tidewyrm", "rest"], ["tidewyrm", "bubble"], ["gloomshade", "rest"], ["gloomshade", "wall"], ["gloomshade", "peek"], ["somnara", "rest"]]) {
    if (only && !only.includes(id)) continue;
    const h = await page.evaluate(async ([id, view]) => {
      const at = "/@fs/home/user/element-arena/apps/client/src/story/den-keepers/";
      const { createPuppet } = await import(at + "puppet.ts"), { act } = await import(at + "acts.ts"), { momentsOf, lasts } = await import(at + "habits/index.ts"), { ROOMS } = await import(at + "rooms/index.ts"), { slotsOf } = await import(at + "rooms/slots.ts"), { sheetReady } = await import(at + "pictures.ts");
      await sheetReady(id);
      document.querySelector("#acts")?.remove();
      const layer = document.createElement("div"); layer.id = "acts"; layer.className = "lobby-layer";
      layer.style.cssText = "position:fixed;inset:0;z-index:99999;background:#b98d63;overflow:hidden";
      layer.innerHTML = `<div class="den-keepers" style="contain:none"><div class="dk-k" style="transform:scale(1.05)"></div></div>`;
      document.body.append(layer);
      const box = layer.querySelector<HTMLElement>(".dk-k")!;
      const m = momentsOf(id, view), names = Object.keys(m.acts);
      const slots = slotsOf(id, ROOMS.club), kinds: any = { rest: ["floor", "air"], wall: ["wall"], peek: ["inside"], bubble: ["floor"] };
      const slot = slots.find((s: any) => kinds[view].includes(s.surface.kind) && (view !== "peek" || s.surface.on === "curtain-r"));
      const RH = 160, CW = 175;
      names.forEach((name, r) => {
        for (let k = 0; k < 8; k++) {
          const p = createPuppet(id, ROOMS.club, box); p.rest(slot);
          if (view === "bubble") { p.rest({ ...slot, id: "x" }); p.el.dataset.view = "bubble"; for (const v of p.el.querySelectorAll(".dk-view")) v.classList.toggle("is-on", v.dataset.view === "bubble"); }
          p.el.style.animation = "none";
          p.el.style.transform = `translate(${90 + k * CW}px, ${(view === "wall" || view === "peek" ? 85 : 140) + r * RH}px)`;
          act(p.el, name);
          const t = (lasts(m.acts[name]) * k) / 7.05;
          for (const a of p.el.getAnimations({ subtree: true })) { a.pause(); a.currentTime = t; }
        }
        const l = document.createElement("b"); l.textContent = name; l.style.cssText = `position:absolute;left:4px;top:${r * RH + 4}px;font:700 14px sans-serif;color:#000`; box.append(l);
      });
      return names.length * RH * 1.05 + 10;
    }, [id, view]);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${OUT}/act-${id}-${view}.png`, clip: { x: 0, y: 0, width: 1500, height: Math.min(1700, h) } });
  }
  await c.close();
});
