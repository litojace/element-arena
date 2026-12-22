import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { openLobby, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
const LEAD = "44444444-4444-4444-8444-444444444444", ME = "11111111-1111-4111-8111-111111111111";
const SEATS = [{ id: LEAD, name: "Leader", character: "tidefin", den: "club", keepers: [] }, { id: ME, name: "tester", character: "voltkit" }, { id: "33333333-3333-4333-8333-333333333333", name: "Pal", character: "pyranda" }, { id: "66666666-6666-4666-8666-666666666666", name: "Bo", character: "lumoth" }];
test("sights", async ({ browser }) => {
  test.setTimeout(400000);
  const out: any = {};
  for (const [w, h] of [[667, 375], [844, 390], [852, 393], [1024, 768], [1440, 900]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 1400, hasTouch: w < 1400 });
    const page = await c.newPage(); await skipTour(page);
    await page.addInitScript(() => { (window as any).__dens = { den: "club", owned: [] }; localStorage.setItem("ea-locale", "vi"); });
    await openLobby(page); if (w === 852) await setInsets(page, ISLAND);
    for (const n of [1, 2, 3, 4]) {
      if (n > 1) await page.evaluate((p) => (window as any).__sock.fire("party", p), { code: "PARTY9", leader: LEAD, members: SEATS.slice(0, n), room: null, invites: [] });
      await page.waitForTimeout(1600);
      out[`${w}x${h}/${n}`] = await page.evaluate(() => {
        const den = document.querySelector<HTMLElement>("#lobby-den")!, d = den.getBoundingClientRect();
        const plane = document.querySelector(".den-keepers .dk-k") as HTMLElement;
        // two probes give the scale
        const p = (x: number, y: number) => { const e = document.createElement("i"); e.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:0;height:0`; plane.append(e); const r = e.getBoundingClientRect(); e.remove(); return r; };
        const a = p(0, 0), b = p(1000, 1000), k = (b.left - a.left) / 1000;
        const u = (r: DOMRect) => [(r.left - a.left) / k, (r.top - a.top) / k, (r.right - a.left) / k, (r.bottom - a.top) / k].map(Math.round);
        const boxes = (s: string) => [...document.querySelectorAll(s)].map((e) => [((e as HTMLElement).id || e.className.toString()).slice(0, 40), ...u(e.getBoundingClientRect())]).filter((r: any) => r[3] - r[1] > 1);
        return { k, view: u(d), art: boxes(".lobby-fighter-art, .lobby-member-art, .lobby-fighter-art img, .lobby-fighter-art canvas, .lobby-member-art canvas"), tags: boxes("#lobby-fighter-tag, .lobby-name, [class*=name-plate], .lobby-slot-wrap [class*=tag], .lobby-member-name"),
          controls: boxes("#account-profile, #account-coins, #chat-button, #hub-scenes, #home-settings, .lobby-rail, #lobby-journey, #lobby-guide, .lobby-play-button, .lobby-play-status, .lobby-step, .lobby-party-bar, .lobby-invite button") };
      });
      await page.screenshot({ path: process.env.KEEPER_OUT + `/sight-${w}-${n}.png` });
    }
    await c.close();
  }
  writeFileSync(process.env.KEEPER_OUT + "/sights.json", JSON.stringify(out, null, 1));
});
