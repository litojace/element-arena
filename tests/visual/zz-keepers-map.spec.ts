import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { openLobby, settle, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
const LEAD = "44444444-4444-4444-8444-444444444444",
  ME = "11111111-1111-4111-8111-111111111111";
const M = [
  {
    id: LEAD,
    name: "Leader",
    character: "tidefin",
    den: "club",
    keepers: ["grumblecrag"],
  },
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
for (const [w, h] of [
  [667, 375],
  [844, 390],
  [852, 393],
  [1440, 900],
  [1920, 1080],
  [1024, 768],
  [1180, 820],
])
  test(`map ${w}`, async ({ browser }) => {
    const phone = w < 1200;
    const context = await browser.newContext({
      viewport: { width: w, height: h },
      isMobile: phone,
      hasTouch: phone,
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(() => {
      (window as any).__dens = { den: "club", owned: [] };
      (window as any).__keepers = { friends: ["grumblecrag"], away: [] };
    });
    await openLobby(page);
    if (w === 852) await setInsets(page, ISLAND);
    const out: any = {};
    for (const n of [1, 2, 3, 4]) {
      const members = M.slice(0, n);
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
      await page.waitForTimeout(3000);
      await settle(page);
      out[n] = await page.evaluate(() => {
        const k = document.querySelector<HTMLElement>("#lobby-keepers .dk-k")!,
          p = document.createElement("div");
        p.style.cssText =
          "position:absolute;left:0;top:0;width:1000px;height:500px";
        k.append(p);
        const o = p.getBoundingClientRect();
        p.remove();
        const s = o.width / 1000;
        const u = (r: DOMRect) =>
          [r.left, r.right]
            .map((x) => Math.round((x - o.left) / s))
            .concat([r.top, r.bottom].map((y) => Math.round((y - o.top) / s)));
        const res: any = {
          view: u(new DOMRect(0, 0, innerWidth, innerHeight)),
          px: +s.toFixed(3),
        };
        const see = (e: Element) => {
          const r = e.getBoundingClientRect();
          return (
            r.width > 4 &&
            r.height > 4 &&
            getComputedStyle(e).visibility !== "hidden" &&
            e.checkVisibility?.({ checkOpacity: true }) !== false &&
            r.right > 0 &&
            r.left < innerWidth &&
            r.bottom > 0 &&
            r.top < innerHeight
          );
        };
        document
          .querySelectorAll(
            ".lobby-layer button, .lobby-layer canvas, .lobby-layer nav, .lobby-layer .lobby-fighter-tag, .lobby-layer figcaption, .lobby-layer figure, .lobby-layer [class*=slot]",
          )
          .forEach((e, i) => {
            if (!e.closest("#lobby-keepers") && see(e))
              res[
                (e.id || (e as HTMLElement).className || e.tagName)
                  .toString()
                  .slice(0, 46) +
                  "#" +
                  i
              ] = u(e.getBoundingClientRect());
          });
        return res;
      });
    }
    writeFileSync(
      `${process.env.KEEPER_OUT}/places/map-${w}.json`,
      JSON.stringify(out),
    );
    await context.close();
  });
