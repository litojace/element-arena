import { expect, test } from "@playwright/test";
import { openLobby, settle, skipTour } from "./helpers";
const OUT = process.env.KEEPER_OUT!;
const DENS = (
  process.env.KEEPER_DENS ?? "club,locker,tree,dojo,beach,cabin,roof,space"
).split(",");
const WHO = (
  process.env.KEEPER_WHO ??
  "grumblecrag,tidewyrm,gloomshade,somnara,prismatail,emberwing,storm-twins"
).split(",");
const LEAD = "44444444-4444-4444-8444-444444444444";
const MEMBERS = [
  { id: LEAD, name: "Leader", character: "tidefin" },
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "tester",
    character: "voltkit",
  },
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
const SIZES = process.env.KEEPER_SMALL
  ? [{ width: 667, height: 375 }]
  : [
      { width: 667, height: 375 },
      { width: 852, height: 393 },
      { width: 1440, height: 900 },
    ];
for (const den of DENS)
  test(`look ${den}`, async ({ browser }) => {
    for (const s of SIZES) {
      const phone = s.width < 1000;
      const context = await browser.newContext({
        viewport: s,
        isMobile: phone,
        hasTouch: phone,
      });
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript((den) => {
        const [d, who] = den.split("|");
        (window as any).__dens = { den: d, owned: ["cabin", "roof", "space"] };
        (window as any).__keepers = {
          friends: who ? who.split(",") : [],
          away: [],
        };
      }, `${den}|${WHO.join()}`);
      await openLobby(page);
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document.querySelector<HTMLElement>("#lobby-den")?.dataset.den,
          ),
        )
        .toBe(den);
      for (const n of [1, 4]) {
        if (n > 1)
          await page.evaluate(
            ([members, leader]) =>
              (window as any).__sock.fire("party", {
                code: "PARTY9",
                leader,
                members,
              }),
            [
              MEMBERS.map((m) =>
                m.id === LEAD ? { ...m, den, keepers: WHO } : m,
              ),
              LEAD,
            ] as const,
          );
        await page.waitForTimeout(1500);
        await settle(page);
        await page.screenshot({ path: `${OUT}/k-${den}-${s.width}-${n}.png` });
      }
      await context.close();
    }
  });
