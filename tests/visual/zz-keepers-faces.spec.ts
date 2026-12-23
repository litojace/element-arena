// Dev only: each body at rest, looking each way, in its box, 3x; lines at tenths of the box.
import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
test("faces", async ({ browser }) => {
  test.setTimeout(200_000);
  const c = await browser.newContext({
    viewport: { width: 1200, height: 420 },
    deviceScaleFactor: 2,
  });
  const page = await c.newPage();
  await skipTour(page);
  await openLobby(page);
  await page.evaluate(async () => {
    const at =
      "/@fs/home/user/element-arena/apps/client/src/story/den-keepers/";
    const { createPuppet } = await import(at + "puppet.ts"),
      { ROOMS } = await import(at + "rooms/index.ts"),
      { slotsOf } = await import(at + "rooms/slots.ts"),
      { sheetReady } = await import(at + "pictures.ts"),
      { BODIES } = await import(at + "rooms/bodies.ts");
    const layer = document.createElement("div");
    layer.className = "lobby-layer";
    layer.style.cssText =
      "position:fixed;inset:0;z-index:99999;background:#b98d63;overflow:hidden";
    layer.innerHTML = `<div class="den-keepers" style="contain:none"><div class="dk-k" style="transform:scale(1.05)"></div></div>`;
    document.body.append(layer);
    const box = layer.querySelector<HTMLElement>(".dk-k")!;
    let i = 0;
    for (const id of [
      "grumblecrag",
      "tidewyrm",
      "gloomshade",
      "somnara",
      "prismatail",
      "emberwing",
      "fizz",
      "crackle",
    ]) {
      await sheetReady(id);
      const slot = slotsOf(id, ROOMS.club).find((s: any) =>
        ["floor", "air"].includes(s.surface.kind),
      );
      for (const way of [1, -1]) {
        const p = createPuppet(id, ROOMS.club, box);
        p.rest(slot, way);
        const x = 80 + i * 145,
          y = way > 0 ? 170 : 370,
          { w, h } = BODIES[id];
        p.el.style.transform = `translate(${x}px, ${y}px)`;
        for (let k = 0; k <= 10; k++) {
          const l = document.createElement("i");
          l.style.cssText = `position:absolute;z-index:9999;width:${k % 5 ? 0.5 : 1}px;height:${h}px;left:${x - w / 2 + (k * w) / 10}px;top:${y - h}px;background:#f00;opacity:.6`;
          box.append(l);
          const m = document.createElement("i");
          m.style.cssText = `position:absolute;z-index:9999;height:${k % 5 ? 0.5 : 1}px;width:${w}px;top:${y - h + (k * h) / 10}px;left:${x - w / 2}px;background:#00f;opacity:.5`;
          box.append(m);
        }
      }
      i++;
    }
    layer
      .querySelectorAll<HTMLElement>(".dk")
      .forEach((e) => (e.style.animation = "none"));
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${process.env.KEEPER_OUT}/faces.png` });
  await c.close();
});
