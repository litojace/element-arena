import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayModes,
  openPlayPanel,
  pickRoomMode,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { marksCut } from "./marks-cut";

// A player can have a Vietnamese name in any language's game: its marks stay
// whole where the Lobby, a listed room, the Party sheet and a pick room draw
// it on one line that cuts its overflow (themes/poster/vietnamese.css). Each
// place is checked in English, whose own words never need the room.
const NAME = "Ế Ấ Ổ Ễ";
const ME = "11111111-1111-4111-8111-111111111111";
const LEAD = "44444444-4444-4444-8444-444444444444";

/** The ring round a seat's pick, outside it (pick-room.css). */
const RING = 3;

/** The cut boxes that hold the name. */
async function namesCut(page: Page): Promise<string[]> {
  await settle(page);
  return (await marksCut(page)).found.filter((f) => f.includes(NAME));
}

/** The room over a name's ink, its marks included, to the foot (or top) of
 *  what sits above it: a ring or a card's edge can hide what the name's own
 *  box leaves whole. The ink comes from the font's measures. */
async function roomOver(name: Locator, edge: number): Promise<number> {
  const top = await name.evaluate(async (el, words) => {
    await document.fonts.ready;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let text = walker.nextNode();
    while (text && !text.textContent!.includes(words)) text = walker.nextNode();
    if (!text) throw new Error(`no "${words}" in ${el.outerHTML}`);
    const range = document.createRange();
    range.selectNodeContents(text);
    const s = getComputedStyle(el);
    const canvas = document.createElement("canvas").getContext("2d")!;
    // Ten times larger: the measures are whole pixels.
    canvas.font = `${s.fontWeight} ${parseFloat(s.fontSize) * 10}px ${s.fontFamily}`;
    const ink = canvas.measureText(words);
    const above =
      (ink.fontBoundingBoxAscent - ink.actualBoundingBoxAscent) / 10;
    return range.getBoundingClientRect().top + above;
  }, NAME);
  return top - edge;
}

/** The Lobby in English, at the smallest phone. */
async function open(page: Page): Promise<string[]> {
  await skipTour(page);
  await page.addInitScript(() => localStorage.setItem("ea-locale", "en"));
  return openHub(page);
}

test.use({
  viewport: { width: 667, height: 375 },
  isMobile: true,
  hasTouch: true,
});

test("a leader's Vietnamese name is whole in PLAY's place and in the Party sheet", async ({
  page,
}, info) => {
  const errors = await open(page);
  await page.evaluate(
    ([lead, me, name]) =>
      (window as any).__sock.fire("party", {
        code: "PARTY9",
        leader: lead,
        members: [
          { id: lead, name, character: "tidefin" },
          { id: me, name: "tester", character: "voltkit" },
        ],
      }),
    [LEAD, ME, NAME] as const,
  );
  await expect(page.locator("#lobby-play-status")).toContainText(NAME);
  expect(await namesCut(page)).toEqual([]);
  await snap(page, info, "vietnamese-name-lobby");
  const card = (await page.locator("#lobby-play-status").boundingBox())!;
  expect(
    await roomOver(page.locator("#lobby-play-status > b"), card.y),
    "the name's marks clear the card's top edge",
  ).toBeGreaterThanOrEqual(1);
  await page.click("#lobby-party-chip");
  await page.click(".lobby-party-open");
  await expect(page.locator("#party-sheet")).toContainText(NAME);
  expect(await namesCut(page)).toEqual([]);
  await snap(page, info, "vietnamese-name-party-sheet");
  expect(errors).toEqual([]);
});

test("a host's Vietnamese name is whole in the rooms list", async ({
  page,
}, info) => {
  const errors = await open(page);
  await page.evaluate((host) => {
    const w = window as any;
    const base = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "rooms-list"
        ? {
            ok: true,
            rooms: [
              {
                code: "AAAA22",
                host,
                mode: "duel",
                players: 1,
                size: 2,
                locked: false,
                playing: false,
              },
            ],
            parties: [],
          }
        : base?.(ev, data);
  }, NAME);
  await openPlayModes(page);
  await page.click('.play-modes [data-play-tab="party"]');
  await page.click('.play-modes [data-play="room"]');
  await expect(page.locator(".rooms-host-name")).toHaveText(NAME);
  expect(await namesCut(page)).toEqual([]);
  await snap(page, info, "vietnamese-name-rooms");
  expect(errors).toEqual([]);
});

test("a player's Vietnamese name is whole on their seat in a pick room", async ({
  page,
}, info) => {
  const errors = await open(page);
  // Named before the room opens: a name never changes inside one.
  await page.evaluate((name) => {
    const w = window as any;
    w.__room("pvp", { mode: "teams", phase: "lobby" });
    for (const p of w.__snap.players) p.name = name;
  }, NAME);
  await openPlayPanel(page);
  await pickRoomMode(page, "teams");
  await createRoom(page);
  await expect
    .poll(async () => {
      await page.evaluate(() => (window as any).__push());
      return page.locator(".pr-seat-text > b").count();
    })
    .toBeGreaterThan(0);
  await expect(page.locator(".pr-seat-text > b").first()).toContainText(NAME);
  expect(await namesCut(page)).toEqual([]);
  await snap(page, info, "vietnamese-name-pick-room");
  for (const seat of await page.locator(".pr-seat").all()) {
    const pick = (await seat.locator(".pr-seat-art").boundingBox())!;
    expect(
      await roomOver(
        seat.locator(".pr-seat-text > b"),
        pick.y + pick.height + RING,
      ),
      "the name's marks clear the pick's ring",
    ).toBeGreaterThanOrEqual(0.5);
  }
  expect(errors).toEqual([]);
});
