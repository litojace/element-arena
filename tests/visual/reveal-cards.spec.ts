import { expect, test, type Browser } from "@playwright/test";
import { LOCALES, type Locale } from "../../apps/client/src/i18n/all";
import {
  createRoom,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
  settle,
  snap,
} from "./helpers";
import { cardFaults, cutRoles } from "./reveal-cards";
import { ISLAND, setInsets, type Insets } from "./ui-measure";

/*
 * The cards of an ordinary match's Reveal, in every mode: one height on one
 * line though one player's name takes two lines, each filled by its face, and
 * every champion's element and role whole in every language. The team-up note,
 * on screens tall enough for it, stands in the middle under them.
 */
const SIZES: {
  name: string;
  width: number;
  height: number;
  insets?: Insets;
}[] = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, insets: ISLAND },
  { name: "1024x600", width: 1024, height: 600 },
  { name: "1440x900", width: 1440, height: 900 },
];
const MODES = [
  { name: "duel", mode: "duel", seats: 2 },
  { name: "teams", mode: "teams", seats: 4 },
  { name: "ffa4", mode: "ffa", seats: 4 },
] as const;
/** A name in wide letters (20 are allowed): two lines on a card. */
const LONG_NAME = "WWMMWWMMWWMMWWMM";

/** A match's Reveal, every card turned over. */
async function openReveal(
  browser: Browser,
  size: (typeof SIZES)[number],
  match: (typeof MODES)[number],
  lang: Locale,
) {
  const phone = size.height < 460;
  const page = await browser.newPage({
    viewport: { width: size.width, height: size.height },
    isMobile: phone,
    hasTouch: phone,
  });
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  const errors = await openLobby(page);
  await page.evaluate(
    ({ mode, seats, name }) => {
      const w = window as any;
      w.__room("pvp", { mode, seats, phase: "briefing" });
      w.__snap.players.at(-1).name = name;
      // Two ranked players, the others still placing: no badge.
      w.__snap.players[0].rank = "Tempest II";
      w.__snap.players.at(-1).rank = "Legend I";
    },
    { ...match, name: LONG_NAME },
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  const card = page.locator("#arena-overlay .match-reveal");
  await expect
    .poll(
      async () => {
        await page.evaluate(() => (window as any).__push());
        return (
          (await card.locator(".rv-card").count()) -
          (await card.locator(".vs-flip").count())
        );
      },
      { timeout: 30_000 },
    )
    .toBe(match.seats);
  if (size.insets) await setInsets(page, size.insets);
  await settle(page);
  return { page, errors };
}

for (const size of SIZES)
  for (const match of MODES)
    test(`the cards stand even, ${match.name} at ${size.name}`, async ({
      browser,
    }, info) => {
      const { page, errors } = await openReveal(browser, size, match, "en");
      // The long name does take a second line, or this proves nothing.
      const names = await page
        .locator(".rv-player")
        .evaluateAll((all) => all.map((e) => Math.round(e.clientHeight)));
      if (size.width < 1440)
        expect(Math.max(...names)).toBeGreaterThan(Math.min(...names));
      await snap(page, info, `reveal-cards-${match.name}-${size.name}`);
      expect(await cardFaults(page)).toEqual([]);
      const offCentre = await page
        .locator("#arena-overlay .teamup-note:visible")
        .evaluateAll((notes) => {
          const middle = (e: Element) => {
            const { left, right } = e.getBoundingClientRect();
            return (left + right) / 2;
          };
          const cards = document.querySelector(".briefing-versus")!;
          return notes.map((e) => Math.round(middle(e) - middle(cards)) || 0);
        });
      expect(offCentre).toEqual(
        match.name === "teams" && size.height > 460 ? [0] : [],
      );
      expect(errors).toEqual([]);
      await page.close();
    });

for (const size of SIZES)
  for (const { id: lang } of LOCALES)
    test(`every champion's role fits a card (${lang} at ${size.name})`, async ({
      browser,
    }) => {
      const { page } = await openReveal(browser, size, MODES[1], lang);
      expect(await cutRoles(page, lang)).toEqual([]);
      await page.close();
    });
