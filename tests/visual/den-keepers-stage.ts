/**
 * The Lobby with small Keepers in its den (docs/den-keepers.md), for the
 * specs that look at them: whose den, how many on the stage, how large.
 */
import { expect, type Browser, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { bodiesOf } from "../../apps/client/src/story/den-keepers/who";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import { askReducedMotion, openLobby, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

export const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1024, height: 768, phone: true, island: false },
  { width: 1440, height: 900, phone: false, island: false },
];
export type Size = (typeof SIZES)[number];
export const label = (s: Size) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const ME = "11111111-1111-4111-8111-111111111111";
const LEAD = "44444444-4444-4444-8444-444444444444";
const SEATS = [
  { id: LEAD, name: "Leader", character: "tidefin" },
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

export async function openAt(
  browser: Browser,
  size: Size,
  keepers: {
    friends: readonly string[];
    home: readonly string[];
    waiting?: readonly string[];
  },
  lang: Locale = "en",
  den = "club",
  /** Before the page opens. */
  first: (page: Page) => Promise<void> = async () => {},
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
  const page = await context.newPage();
  await first(page);
  await skipTour(page);
  await page.addInitScript(
    ({ keepers, lang, den }) => {
      (window as any).__dens = { den, owned: ["cabin", "roof", "space"] };
      (window as any).__keepers = { waiting: [], ...keepers };
      localStorage.setItem("ea-locale", lang);
    },
    { keepers, lang, den },
  );
  const errors = await openLobby(page);
  if (size.island) {
    await setInsets(page, ISLAND);
    // As the game does when they change (notch-insets.ts): the stage is
    // looked at again.
    await page.evaluate(() => window.dispatchEvent(new Event("resize")));
  }
  return { context, page, errors };
}
/** All who live there: the Storm Twins are two. */
export const BODIES = DEN_KEEPER_IDS.flatMap((id) => bodiesOf(id));
/**
 * Who is in the den, in the roster's order. With friends in it may have no
 * place for the largest: they aren't there then.
 */
export const inDen = async (page: Page) => {
  const there = await page
    .locator("#lobby-keepers .dk")
    .evaluateAll((all) =>
      (all as HTMLElement[])
        .filter((e) => e.style.display !== "none")
        .map((e) => e.dataset.keeper),
    );
  return BODIES.filter((id) => there.includes(id));
};
/**
 * Everyone at its resting place, still, for good: each is placed anew as
 * motion stops, and again if the stage hadn't come to rest yet.
 */
export async function restAll(page: Page) {
  await askReducedMotion(page, true);
  const marked = page.locator("#lobby-keepers .dk.was-there");
  await expect
    .poll(async () => {
      await page
        .locator("#lobby-keepers .dk")
        .evaluateAll((all) => all.forEach((k) => k.classList.add("was-there")));
      // Longer than the stage takes to be looked at again (layer.ts).
      await page.waitForTimeout(1000);
      return marked.count();
    })
    .toBe(BODIES.length);
}
export const party = (
  page: Page,
  seats: number,
  keepers: readonly string[],
  den = "roof",
) =>
  page.evaluate((p) => (window as any).__sock.fire("party", p), {
    code: "PARTY9",
    leader: LEAD,
    members: SEATS.slice(0, seats).map((m) =>
      m.id === LEAD ? { ...m, den, keepers } : m,
    ),
    room: null,
    invites: [],
  });
