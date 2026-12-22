import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
test("probe", async ({ browser }) => {
  const c = await browser.newContext({ viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await c.newPage(); await skipTour(page); await openLobby(page);
  await page.evaluate((p) => (window as any).__sock.fire("party", p), { code: "PARTY9", leader: "44444444-4444-4444-8444-444444444444", members: [{ id: "44444444-4444-4444-8444-444444444444", name: "Leader", character: "tidefin", den: "club", keepers: [] }, { id: "11111111-1111-4111-8111-111111111111", name: "tester", character: "voltkit" }], room: null, invites: [] });
  await page.waitForTimeout(2500);
  console.log(await page.evaluate(() => [...document.querySelectorAll(".lobby-fighter-art, .lobby-member-art")].map((e) => { const r = e.getBoundingClientRect(); return `${e.className} ${[r.x, r.y, r.width, r.height].map(Math.round)}\n` + [...e.querySelectorAll("*")].slice(0, 12).map((k) => { const q = k.getBoundingClientRect(); return `   ${k.tagName}.${k.getAttribute("class")} ${[q.x, q.y, q.width, q.height].map(Math.round)} ${(k as any).width ?? ""}`; }).join("\n"); }).join("\n")));
  await c.close();
});
