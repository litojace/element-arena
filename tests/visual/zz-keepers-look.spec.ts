import { expect, test } from "@playwright/test";
import { openLobby, settle, skipTour } from "./helpers";
const OUT = process.env.KEEPER_OUT!;
const DENS = (process.env.KEEPER_DENS ?? "club,locker,tree,dojo,beach,cabin,roof,space").split(",");
const LEAD = "44444444-4444-4444-8444-444444444444";
const MEMBERS = [
  { id: LEAD, name: "Leader", character: "tidefin" },
  { id: "11111111-1111-4111-8111-111111111111", name: "tester", character: "voltkit" },
  { id: "33333333-3333-4333-8333-333333333333", name: "Pal", character: "pyranda" },
  { id: "66666666-6666-4666-8666-666666666666", name: "Bo", character: "lumoth" },
];
const SIZES = [{ width: 667, height: 375 }, { width: 852, height: 393 }, { width: 1440, height: 900 }];
for (const den of DENS)
  test(`look ${den}`, async ({ browser }) => {
    for (const s of SIZES) {
      const phone = s.width < 1000;
      const context = await browser.newContext({ viewport: s, isMobile: phone, hasTouch: phone });
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript((den) => { (window as any).__dens = { den, owned: ["cabin", "roof", "space"] }; }, den);
      await openLobby(page);
      await expect.poll(() => page.evaluate(() => document.querySelector<HTMLElement>("#lobby-den")?.dataset.den)).toBe(den);
      for (const n of [1, 4]) {
        if (n > 1)
          await page.evaluate(([members, leader]) => (window as any).__sock.fire("party", { code: "PARTY9", leader, members }),
            [MEMBERS.map((m) => (m.id === LEAD ? { ...m, den } : m)), LEAD] as const);
        await page.waitForTimeout(1500);
        await settle(page);
        await page.screenshot({ path: `${OUT}/${den}-${s.width}-${n}.png` });
      }
      await context.close();
    }
  });
