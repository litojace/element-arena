import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pickRoomMode,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";

// The pet your side brings into a PvP match, in the pick room (owner,
// 6 Dec 2026: "a small icon while picking a champion, right before a
// match"; apps/client/src/screens/pick-room-view.ts, themes/poster/
// pick-room.css). Your pet and a 2v2 teammate's show as a small face on
// their pick, never another side's; a green dot says the power works in
// this match (no person on the other side); a tap says what it does. No
// pet: nothing on the seat. At a small phone held sideways, with the
// Dynamic Island, on a desktop, and in Spanish and Vietnamese.
type Size = {
  name: string;
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
};
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    inset: ISLAND,
  },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];

const MINE = { species: "sproutling", skin: "pet-sproutling-honeybee" };
const MATE = { species: "shellkin", skin: "pet-shellkin-fortress" };

async function enter(
  page: Page,
  size: Size,
  mode: "teams" | "duel",
  lang?: string,
) {
  await skipTour(page);
  if (lang)
    await page.addInitScript((id) => {
      localStorage.setItem("ea-locale", id);
    }, lang);
  const errors = await openHub(page);
  if (size.inset) await setInsets(page, size.inset);
  await page.evaluate((mode) => {
    const w = window as any;
    w.__room("pvp", { mode, phase: "lobby" });
  }, mode);
  await openPlayPanel(page);
  await pickRoomMode(page, mode);
  await createRoom(page);
  await expect
    .poll(async () => {
      await page.evaluate(() => (window as any).__push());
      return page.locator(".room-screen.is-pick > section.pick-room").count();
    })
    .toBe(1);
  return errors;
}

/** Give players pets (by id) and send the room again. */
async function pets(
  page: Page,
  byId: Record<string, { species: string; skin: string; power: boolean }>,
  drop: string[] = [],
) {
  await page.evaluate(
    ({ byId, drop }) => {
      const w = window as any;
      w.__snap.players = w.__snap.players.filter(
        (p: any) => !drop.includes(p.id),
      );
      for (const p of w.__snap.players) {
        if (byId[p.id]) p.pet = byId[p.id];
        else delete p.pet;
      }
      w.__push();
    },
    { byId, drop },
  );
}

/** Each pet chip's box, its tap area, and whether its face is drawn. */
const chips = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".pr-pet")].map((b) => {
      const r = b.getBoundingClientRect();
      const hit = getComputedStyle(b, "::after");
      const seat = b.closest<HTMLElement>(".pr-seat")!;
      const art = seat.querySelector(".pr-seat-art")!.getBoundingClientRect();
      const face = seat.querySelector(".pr-portrait")!.getBoundingClientRect();
      return {
        seat: seat.dataset.roomSeat,
        w: r.width,
        h: r.height,
        hit: [parseFloat(hit.width), parseFloat(hit.height)],
        drawn: !!b.querySelector(".pr-pet-face svg"),
        on: !!b.querySelector(".pr-pet-dot"),
        // Its middle on the pick's upper corner, inside the window.
        corner: {
          x: r.left + r.width / 2 - art.right,
          y: r.top + r.height / 2 - art.top,
        },
        // Never over the player's portrait (the two share the corner).
        overPortrait:
          Math.min(r.right, face.right) - Math.max(r.left, face.left) > 0.5 &&
          Math.min(r.bottom, face.bottom) - Math.max(r.top, face.top) > 0.5,
        inside:
          r.left >= 0 &&
          r.top >= 0 &&
          r.right <= innerWidth &&
          r.bottom <= innerHeight,
      };
    }),
  );

for (const size of SIZES)
  test(`pets on your side in the 2v2 pick room at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await enter(page, size, "teams");
      // You (powered) and Rae, your teammate (asleep); Kai, across, has one
      // too, which never shows: only your side's.
      await pets(page, {
        me: { ...MINE, power: true },
        p3: { ...MATE, power: false },
        p2: { ...MATE, power: true },
      });
      await expect(page.locator(".pr-pet .pr-pet-face svg")).toHaveCount(2);
      await settle(page);
      const got = await chips(page);
      expect(got.map((c) => c.seat).sort()).toEqual(["me", "p3"]);
      for (const c of got) {
        expect(c.drawn).toBe(true);
        expect(c.inside).toBe(true);
        // As big as the portrait on a phone (coordinator, 6 Dec: 20-22 px).
        expect(c.w).toBeGreaterThanOrEqual(21.5);
        expect(c.overPortrait).toBe(false);
        expect(c.hit[0]).toBeGreaterThanOrEqual(43.5);
        expect(c.hit[1]).toBeGreaterThanOrEqual(43.5);
        expect(Math.abs(c.corner.x)).toBeLessThan(c.w);
        expect(Math.abs(c.corner.y)).toBeLessThan(c.h);
        // People on the other side: no power, no dot.
        expect(c.on).toBe(false);
      }
      await expect(page.locator(".pr-pet-note")).toHaveCount(0);
      await snap(page, info, `pick-pet-teams-${size.name}`);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);

      // A tap: its note, under your side's seats; a tap on it puts it away.
      await page.locator('.pr-pet[data-pick-pet="me"]').click();
      const note = page.locator(".pr-pet-note");
      await expect(note).toHaveClass(/is-company/);
      await expect(note).toContainText("Honeybee");
      await expect(note).toContainText("Mend");
      await expect(note).toContainText("Just vibes");
      await settle(page);
      await snap(page, info, `pick-pet-teams-${size.name}-note`);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      await note.click();
      await expect(note).toHaveCount(0);

      // The teammate's (asleep): says where to wake it.
      await page.locator('.pr-pet[data-pick-pet="p3"]').click();
      await expect(note).toHaveClass(/is-asleep/);
      await expect(note).toContainText("Shop");
      await page.locator('.pr-pet[data-pick-pet="p3"]').click();
      await expect(note).toHaveCount(0);

      // Nobody across yet (the match fills it with bots): the power works,
      // a green dot on yours (asleep stays asleep).
      await pets(
        page,
        { me: { ...MINE, power: true }, p3: { ...MATE, power: false } },
        ["p2", "p4"],
      );
      await expect(page.locator('.pr-pet[data-pick-pet="me"]')).toHaveClass(
        /is-on/,
      );
      await expect(page.locator('.pr-pet[data-pick-pet="p3"]')).not.toHaveClass(
        /is-on/,
      );
      await page.locator('.pr-pet[data-pick-pet="me"]').click();
      await expect(note).toHaveClass(/is-on/);
      await settle(page);
      await snap(page, info, `pick-pet-teams-${size.name}-on`);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("no pet: nothing on the seat (a 1v1 pick room)", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await enter(page, SIZES[0], "duel");
    // Your opponent's pet never shows; you have none.
    await pets(page, { p2: { ...MINE, power: true } });
    await settle(page);
    await expect(page.locator(".pr-pet")).toHaveCount(0);
    await snap(page, info, "pick-pet-none-667x375");
    // With one: on your seat, no power against a person.
    await pets(page, { me: { ...MATE, power: true } });
    await expect(page.locator(".pr-pet .pr-pet-face svg")).toHaveCount(1);
    await expect(page.locator(".pr-pet")).not.toHaveClass(/is-on/);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

for (const lang of ["es", "vi"])
  test(`the pet's note in ${lang} at 667x375`, async ({ browser }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await enter(page, SIZES[0], "teams", lang);
      await pets(page, {
        me: { ...MINE, power: true },
        p3: { ...MATE, power: false },
      });
      await page.locator('.pr-pet[data-pick-pet="me"]').click();
      const note = page.locator(".pr-pet-note");
      await expect(note).toBeVisible();
      await settle(page);
      await snap(page, info, `pick-pet-note-${lang}-667x375`);
      // Every word in the note is in sight (the side scrolls; nothing cut
      // sideways).
      const cut = await note.evaluate((n) =>
        [...n.querySelectorAll<HTMLElement>("b, span, small")]
          .filter((e) => e.scrollWidth > e.clientWidth + 1)
          .map((e) => e.textContent),
      );
      expect(cut).toEqual([]);
      expect(
        await layoutProblems(page, { inset: undefined, phone: true }),
      ).toEqual([]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
