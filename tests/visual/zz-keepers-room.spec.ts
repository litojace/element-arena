import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { openLobby, settle, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
const OUT = process.env.KEEPER_OUT! + "/room";
mkdirSync(OUT, { recursive: true });
const LEAD = "44444444-4444-4444-8444-444444444444",
  ME = "11111111-1111-4111-8111-111111111111";
const M = (den: string) => [
  { id: LEAD, name: "Leader", character: "tidefin", den, keepers: [] },
  { id: ME, name: "tester", character: "voltkit" },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Pal",
    character: "pyranda",
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    name: "Bo",
    character: "lumoth",
  },
];
const W = Number(process.env.ROOM_W ?? 667);
const s = {
  667: { width: 667, height: 375 },
  852: { width: 852, height: 393 },
  1440: { width: 1440, height: 900 },
}[W]!;
for (const den of (process.env.KEEPER_DENS ?? "club,cabin,space").split(","))
  test(`room ${den}`, async ({ browser }) => {
    const phone = W < 1000;
    const context = await browser.newContext({
      viewport: s,
      isMobile: phone,
      hasTouch: phone,
      deviceScaleFactor: phone ? 3 : 1,
    });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript((d) => {
      (window as any).__dens = { den: d, owned: ["cabin", "roof", "space"] };
    }, den);
    await openLobby(page);
    if (W === 852) await setInsets(page, ISLAND);
    const rects: any = {};
    for (const n of (process.env.ROOM_N ?? "1,4").split(",").map(Number)) {
      const members = M(den).slice(0, n);
      if (n > 1)
        await page.evaluate(
          (m) =>
            (window as any).__sock.fire("party", {
              code: "PARTY9",
              leader: m[0].id,
              members: m,
              room: null,
              invites: [],
            }),
          members as any,
        );
      await page.waitForTimeout(n > 1 ? 6500 : 1500);
      await settle(page);
      rects[n] = await page.evaluate(() => {
        const svg = document.querySelector("#lobby-den > svg") as SVGSVGElement,
          m = svg.getScreenCTM()!,
          inv = m.inverse(),
          out: any = {};
        const q = (name: string, sel: string) =>
          document.querySelectorAll<HTMLElement>(sel).forEach((el, i) => {
            const r = el.getBoundingClientRect();
            if (!r.width || getComputedStyle(el).visibility === "hidden")
              return;
            const a = new DOMPoint(r.left, r.top).matrixTransform(inv),
              b = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
            out[name + i] = [a.x, a.y, b.x, b.y].map(Math.round);
          });
        q("fighter", ".lobby-fighter, .lobby-slot-wrap:not(.lobby-invite)");
        q("invite", ".lobby-invite button");
        q("rail", ".lobby-rail");
        q("star", ".lobby-star");
        q("play", ".lobby-play");
        q("bar", ".lobby-party-bar");
        q("plate", ".lobby-nameplate");
        q("card", "#account-profile");
        q("chat", "#chat-button");
        q("scenes", "#hub-scenes");
        q("coins", "#account-coins");
        q("gear", "#home-settings");
        const g = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        g.id = "zzgrid";
        g.setAttribute(
          "style",
          `position:fixed;inset:0;width:100vw;height:100vh;z-index:99999;pointer-events:none`,
        );
        let h = "";
        const P = (x: number, y: number) =>
          new DOMPoint(x, y).matrixTransform(m);
        for (let x = -400; x <= 2000; x += 100) {
          const p = P(x, 0).x;
          h += `<path d="M${p} 0V2000" stroke="${x % 500 ? "#0ff8" : "#f0f"}" stroke-width=".5"/><text x="${p + 1}" y="${innerHeight - 3}" font-size="7" fill="#fff" stroke="#000" stroke-width="1.5" paint-order="stroke">${x}</text>`;
        }
        for (let y = -300; y <= 1000; y += 100) {
          const p = P(0, y).y;
          h += `<path d="M0 ${p}H3000" stroke="#0ff8" stroke-width=".5"/><text x="150" y="${p - 1}" font-size="7" fill="#fff" stroke="#000" stroke-width="1.5" paint-order="stroke">${y}</text>`;
        }
        g.innerHTML = h;
        document.body.append(g);
        return {
          k: m.a,
          view: [0, innerWidth]
            .map((x) => Math.round(new DOMPoint(x, 0).matrixTransform(inv).x))
            .concat(
              [0, innerHeight].map((y) =>
                Math.round(new DOMPoint(0, y).matrixTransform(inv).y),
              ),
            ),
          out,
        };
      });
      await page.screenshot({ path: `${OUT}/${den}-${W}-${n}.png` });
      await page.evaluate(() => document.getElementById("zzgrid")!.remove());
    }
    writeFileSync(
      `${OUT}/${den}-${W}-${process.env.ROOM_N ?? "14"}.json`,
      JSON.stringify(rects),
    );
    await context.close();
  });
