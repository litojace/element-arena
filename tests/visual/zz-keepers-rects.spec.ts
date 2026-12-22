import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { openLobby, settle, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
const LEAD = "44444444-4444-4444-8444-444444444444";
const M = [
  { id: LEAD, name: "Leader", character: "tidefin" },
  { id: "11111111-1111-4111-8111-111111111111", name: "tester", character: "voltkit" },
  { id: "33333333-3333-4333-8333-333333333333", name: "Pal", character: "pyranda" },
  { id: "66666666-6666-4666-8666-666666666666", name: "Bo", character: "lumoth" },
];
for (const s of [{ width: 667, height: 375 }, { width: 844, height: 390 }, { width: 852, height: 393, island: true }, { width: 1440, height: 900 }])
  test(`rects ${s.width}`, async ({ browser }) => {
    const phone = s.width < 1000;
    const context = await browser.newContext({ viewport: { width: s.width, height: s.height }, isMobile: phone, hasTouch: phone });
    const page = await context.newPage();
    await skipTour(page);
    await openLobby(page);
    if ((s as any).island) await setInsets(page, ISLAND);
    const all: any = {};
    for (const n of [1, 2, 3, 4]) {
      if (n > 1) await page.evaluate(([members, leader]) => (window as any).__sock.fire("party", { code: "PARTY9", leader, members }), [M.slice(0, n), LEAD] as const);
      await page.waitForTimeout(1300);
      await settle(page);
      all[n] = await page.evaluate(() => {
        const svg = document.querySelector("#lobby-den > svg") as SVGSVGElement;
        const inv = svg.getScreenCTM()!.inverse();
        const out: any = {};
        const q = (name: string, sel: string) => {
          document.querySelectorAll<HTMLElement>(sel).forEach((el, i) => {
            const r = el.getBoundingClientRect();
            if (!r.width || getComputedStyle(el).visibility === "hidden") return;
            const a = new DOMPoint(r.left, r.top).matrixTransform(inv), b = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
            out[name + i] = [a.x, a.y, b.x, b.y, r.left, r.top, r.right, r.bottom].map(Math.round);
          });
        };
        q("fighter", ".lobby-fighter, .lobby-slot-wrap:not(.lobby-invite)");
        q("art", ".lobby-fighter-art, .lobby-member-art");
        q("invite", ".lobby-invite button");
        q("rail", ".lobby-rail");
        q("star", ".lobby-star");
        q("play", ".lobby-play");
        q("bar", ".lobby-party-bar");
        q("plate", ".lobby-nameplate");
        q("top", "#hub-scenes, .hub-coins, .hub-chat, .settings-button, header button");
        const st = getComputedStyle(document.querySelector(".lobby-stage")!).pointerEvents, pt = getComputedStyle(document.querySelector(".lobby-party")!).pointerEvents;
        const k = svg.getScreenCTM()!.a;
        const v = new DOMPoint(0, 0).matrixTransform(inv), w = new DOMPoint(innerWidth, innerHeight).matrixTransform(inv);
        return { k, view: [v.x, v.y, w.x, w.y].map(Math.round), st, pt, out, hit: [[300, 90], [450, 80], [200, 100], [520, 150]].map(([x, y]) => { const e = document.elementFromPoint(x, y) as HTMLElement; return e?.className?.toString().slice(0, 50) + "#" + e?.id; }) };
      });
    }
    writeFileSync(`${process.env.KEEPER_OUT}/rects-${s.width}.json`, JSON.stringify(all, null, 0));
    await context.close();
  });
