import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { openLobby, settle, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
const OUT = process.env.KEEPER_OUT! + "/places";
mkdirSync(OUT, { recursive: true });
const ALL = [
  "grumblecrag",
  "tidewyrm",
  "gloomshade",
  "somnara",
  "prismatail",
  "emberwing",
  "storm-twins",
];
const LEAD = "44444444-4444-4444-8444-444444444444",
  ME = "11111111-1111-4111-8111-111111111111";
const M = (den: string, keepers: string[]) => [
  { id: LEAD, name: "Leader", character: "tidefin", den, keepers },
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
const W = Number(process.env.ROOM_W ?? 667),
  LANG = process.env.KEEPER_LANG ?? "en";
const s = {
  667: { width: 667, height: 375 },
  852: { width: 852, height: 393 },
  844: { width: 844, height: 390 },
  1180: { width: 1180, height: 820 },
  1440: { width: 1440, height: 900 },
  1024: { width: 1024, height: 768 },
}[W]!;
for (const den of (process.env.KEEPER_DENS ?? "club,cabin,space").split(","))
  test(`places ${den}`, async ({ browser }) => {
    const phone = W < 1200;
    const context = await browser.newContext({
      viewport: s,
      isMobile: phone,
      hasTouch: phone,
      deviceScaleFactor: phone ? 3 : 2,
    });
    const page = await context.newPage();
    await skipTour(page);
    if (LANG !== "en")
      await page.addInitScript(
        (l) => localStorage.setItem("arena-language", l),
        LANG,
      );
    await page.addInitScript(
      ({ d, all }) => {
        (window as any).__dens = { den: d, owned: ["cabin", "roof", "space"] };
        (window as any).__keepers = { friends: all, away: [] };
      },
      { d: den, all: ALL.slice(0, Number(process.env.KEEPER_WHO ?? "7")) },
    );
    await openLobby(page);
    if (W === 852) await setInsets(page, ISLAND);
    const boxes: any = {};
    const who = Number(process.env.KEEPER_WHO ?? "7");
    for (const n of (process.env.ROOM_N ?? "1,4").split(",").map(Number)) {
      const members = M(den, ALL.slice(0, who)).slice(0, n);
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
      await page.waitForTimeout(n > 1 ? 4500 : 1500);
      await settle(page);
      await page.screenshot({ path: `${OUT}/${den}-${W}-${who}-${n}.png` });
      boxes[n] = await page.evaluate(() =>
        Object.fromEntries(
          Array.from(
            document.querySelectorAll<HTMLElement>("#lobby-keepers .dk"),
          ).map((el) => {
            const r = el.getBoundingClientRect();
            return [el.dataset.keeper, [r.left, r.top, r.width, r.height]];
          }),
        ),
      );
    }
    writeFileSync(`${OUT}/${den}-${W}-${who}.json`, JSON.stringify(boxes));
    await context.close();
  });
