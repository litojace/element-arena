import { expect, test } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pickRoomMode,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// A party of two plays 2v2 (6 Dec 2026, docs/play-modes.md): the party on
// one side, and the other side's seats say a bot joins once everyone is
// ready. Words to read, not a button: no Switch, no Invite on that side.
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "852x393-island", width: 852, height: 393, phone: true },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];

for (const size of SIZES)
  for (const lang of size.name === "667x375" ? ["en", "vi", "es"] : ["en"])
    test(`a party of two's 2v2: bots take the other side (${lang}, ${size.name})`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await skipTour(page);
        if (lang !== "en")
          await page.addInitScript(
            (id) => localStorage.setItem("ea-locale", id),
            lang,
          );
        const errors = await openHub(page);
        if (size.phone && size.name.includes("island"))
          await setInsets(page, ISLAND);
        await page.evaluate(() => {
          const w = window as any;
          w.__room("pvp", { mode: "teams", phase: "lobby" });
          // You and your friend on one side; nobody else yet.
          w.__snap.players = w.__snap.players.filter((p: any) =>
            ["me", "p2"].includes(p.id),
          );
          for (const p of w.__snap.players) p.team = 0;
          w.__snap.botsFill = true;
          // A bot match: the server marks it unranked.
          w.__snap.unranked = true;
        });
        await openPlayPanel(page);
        await pickRoomMode(page, "teams");
        await createRoom(page);
        await expect
          .poll(async () => {
            await page.evaluate(() => (window as any).__push());
            return page.locator("section.pick-room").count();
          })
          .toBe(1);
        const room = page.locator(".pick-room");
        await expect(
          room.locator(".pr-side.is-mine [data-room-seat]"),
        ).toHaveCount(2);
        if (lang === "en")
          await expect(room.locator(".pr-kicker")).toHaveText("Unranked");
        const bots = room.locator(".room-seat.is-bot");
        await expect(bots).toHaveCount(2);
        // The bots' side has no Switch and no Invite: they're coming.
        await expect(room.locator(".room-seat.is-open[data-team]")).toHaveCount(
          0,
        );
        await expect(bots.first().locator("button")).toHaveCount(0);
        await settle(page);
        await snap(page, info, `party-2v2-bots-${lang}-${size.name}`);
        expect(
          await layoutProblems(page, {
            inset: size.name.includes("island") ? ISLAND : undefined,
            phone: size.phone,
          }),
        ).toEqual([]);
        if (lang === "vi") await expectMarksWhole(page, ".pick-room");
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
