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

// Roulette with a party (owner, 9 Dec 2026). "Just us": the friends alone,
// two in a 1v1 (or three in a Free-for-all of three); the room says no
// bots come, and shows no bot seat. "Fill with bots": the empty seats say
// a bot joins once everyone is ready, as a party's 2v2 does.
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393-island", width: 852, height: 393, phone: true },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];
// random: false is a party's own Free-for-all of two with bots (9 Dec
// 2026): picks as usual, the bots' seats said in the same words.
const CASES = [
  { lang: "en", fill: false, random: true },
  { lang: "es", fill: false, random: true },
  { lang: "vi", fill: false, random: true },
  { lang: "en", fill: true, random: true },
  { lang: "vi", fill: true, random: false },
] as const;

for (const size of SIZES)
  for (const { lang, fill, random } of CASES)
    test(`a party's ${random ? "Roulette" : "Free-for-all"} room, ${fill ? "Fill with bots" : "Just us"} (${lang}, ${size.name})`, async ({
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
        if (size.name.includes("island")) await setInsets(page, ISLAND);
        await page.evaluate(
          ({ fill, random }) => {
            const w = window as any;
            // Just us with two: a 1v1. With bots: a Free-for-all of four.
            w.__room("pvp", { mode: fill ? "ffa" : "duel", phase: "lobby" });
            w.__snap.players = w.__snap.players.filter((p: any) =>
              ["me", "p2"].includes(p.id),
            );
            w.__snap.mutators = random ? ["random"] : [];
            // A party's Roulette never moves rank.
            w.__snap.unranked = true;
            if (fill) w.__snap.botsFill = true;
          },
          { fill, random },
        );
        await openPlayPanel(page);
        await pickRoomMode(page, fill ? "ffa" : "duel");
        await createRoom(page);
        await expect
          .poll(async () => {
            await page.evaluate(() => (window as any).__push());
            return page.locator("section.pick-room").count();
          })
          .toBe(1);
        const room = page.locator(".pick-room");
        await expect(room.locator(".pr-center.is-roulette")).toHaveCount(
          random ? 1 : 0,
        );
        const bots = room.locator(".room-seat.is-bot");
        if (fill) {
          await expect(bots).toHaveCount(2);
        } else {
          // Just us: nobody else comes, no bot seat, and the line says so.
          await expect(bots).toHaveCount(0);
          await expect(room.locator(".room-seat.is-open")).toHaveCount(0);
          if (lang === "en")
            await expect(room.locator(".pr-roulette-line")).toHaveText(
              "Everyone gets a random fighter each round. No bots: just your crew.",
            );
        }
        await settle(page);
        await page.evaluate(() => document.fonts.ready);
        await snap(
          page,
          info,
          `${random ? "roulette" : "ffa"}-party-${fill ? "bots" : "us"}-${lang}-${size.name}`,
        );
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
