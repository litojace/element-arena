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
  mode: "teams" | "duel" | "ffa",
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
  // Its stylesheet loads on demand (pick-room-sheet.ts) and is on the page,
  // right after Poster's, whenever the room is (never drawn unstyled).
  expect(
    await page.evaluate(
      () =>
        document.getElementById("ui-theme-css")?.nextElementSibling?.id ?? null,
    ),
  ).toBe("ui-pick-room-css");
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
      // Titles as players wear them (the pick room shows none).
      const titles: Record<string, [string, string]> = {
        me: ["Echo Breaker", "#7fd1ff"],
        p3: ["Voltkit Master", "#ffd65b"],
        p2: ["Tidecaller of the Spire", "#5fb8ff"],
      };
      for (const p of w.__snap.players) {
        if (byId[p.id]) p.pet = byId[p.id];
        else delete p.pet;
        [p.title, p.titleColor] = titles[p.id] ?? [null, null];
      }
      w.__push();
    },
    { byId, drop },
  );
}

/** Each pet row: its box, its tap area, its face, and where it sits. */
const chips = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".pr-pet")].map((b) => {
      const r = b.getBoundingClientRect();
      const after = getComputedStyle(b, "::after");
      const hitH =
        after.content === "none" ? r.height : parseFloat(after.height);
      const seat = b.closest<HTMLElement>(".pr-seat")!;
      const card = seat.getBoundingClientRect();
      const ring = b.querySelector(".pr-pet-ring")!.getBoundingClientRect();
      const fig = seat
        .querySelector(".pr-seat-figure")!
        .getBoundingClientRect();
      const words = b.querySelector<HTMLElement>(".pr-pet-words b")!;
      return {
        seat: seat.dataset.roomSeat,
        w: r.width,
        h: r.height,
        hit: [r.width, Math.max(r.height, hitH)],
        face: ring.width,
        drawn: !!b.querySelector(".pr-pet-face svg"),
        on: !!b.querySelector(".pr-pet-dot"),
        // Its name in sight (not cut to nothing).
        named:
          getComputedStyle(words).display !== "none" &&
          words.getBoundingClientRect().width > 20,
        // Inside its card, under the pick (never over it).
        inCard:
          r.left >= card.left - 0.5 &&
          r.right <= card.right + 0.5 &&
          r.top >= card.top - 0.5 &&
          r.bottom <= card.bottom + 0.5,
        underPick: r.top >= fig.bottom - 0.5,
        inside:
          r.left >= 0 &&
          r.top >= 0 &&
          r.right <= innerWidth &&
          r.bottom <= innerHeight,
      };
    }),
  );

/** The cards of a column: one size each, inside the window, no side scrolls. */
const cards = (page: Page) =>
  page.evaluate(() => {
    const sides = [...document.querySelectorAll<HTMLElement>(".pr-side")];
    return {
      sizes: sides.map((side) =>
        [...side.querySelectorAll<HTMLElement>(".pr-seat")].map((c) => {
          const r = c.getBoundingClientRect();
          return [Math.round(r.width), Math.round(r.height)];
        }),
      ),
      figures: sides.map((side) =>
        [...side.querySelectorAll<HTMLElement>(".pr-seat-figure")].map((f) =>
          Math.round(f.getBoundingClientRect().height),
        ),
      ),
      scrolls: sides
        .filter((s) => s.scrollHeight > s.clientHeight + 1)
        .map((s) => s.className),
      // Cut, or ended in "…": a pet's name and state read in full
      // (coordinator, 6 Dec 2026). A player's name may still end in "…"
      // (a name typed long).
      cut: [
        ...document.querySelectorAll<HTMLElement>(
          ".pr-state, .pr-pet-words b, .pr-pet-words small",
        ),
      ]
        .filter((e) => e.getBoundingClientRect().width > 0)
        .filter(
          (e) =>
            e.scrollWidth > e.clientWidth + 1 ||
            e.scrollHeight > e.clientHeight + 1,
        )
        .map((e) => e.textContent),
      // The crown and the portrait never over the pick (owner, 6 Dec 2026:
      // the pick reads whole); the crown is bare (no block behind it).
      covered: [...document.querySelectorAll<HTMLElement>(".pr-seat")]
        .filter((c) => {
          const art = c.querySelector(".pr-seat-art")!.getBoundingClientRect();
          return [
            ...c.querySelectorAll<HTMLElement>(".room-crown, .pr-portrait"),
          ].some((e) => {
            const b = e.getBoundingClientRect();
            return (
              Math.min(b.right, art.right) - Math.max(b.left, art.left) > 1 &&
              Math.min(b.bottom, art.bottom) - Math.max(b.top, art.top) > 1
            );
          });
        })
        .map((c) => c.dataset.roomSeat),
      crownBlock: [
        ...document.querySelectorAll<HTMLElement>(".pr-seat .room-crown"),
      ]
        .map((e) => getComputedStyle(e).backgroundColor)
        .filter((bg) => bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent"),
      // Nothing spills out of its card.
      spill: [...document.querySelectorAll<HTMLElement>(".pr-seat")]
        .filter((c) => {
          const r = c.getBoundingClientRect();
          // The card's parts (the art inside a pick is clipped by it).
          return [
            ...c.querySelectorAll<HTMLElement>(
              ":scope > .pr-seat-figure, :scope > .pr-seat-text, :scope > .pr-pet, :scope > .pr-pet-space, .pr-pet-words > *",
            ),
          ].some((e) => {
            const b = e.getBoundingClientRect();
            return (
              b.width > 0 && (b.bottom > r.bottom + 0.5 || b.top < r.top - 0.5)
            );
          });
        })
        .map((c) => c.dataset.roomSeat),
    };
  });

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
      // Players wear titles, and the cards show none (owner, 6 Dec 2026:
      // "no player titles in the pick room").
      await expect(page.locator(".pr-seat .title-tag")).toHaveCount(0);
      await settle(page);
      const got = await chips(page);
      expect(got.map((c) => c.seat).sort()).toEqual(["me", "p3"]);
      for (const c of got) {
        expect(c.drawn).toBe(true);
        expect(c.inside).toBe(true);
        expect(c.inCard).toBe(true);
        expect(c.underPick).toBe(true);
        expect(c.named).toBe(true);
        // Its face clearly visible (owner, 6 Dec: "not a tiny overlay").
        expect(c.face).toBeGreaterThanOrEqual(27.5);
        expect(c.hit[0]).toBeGreaterThanOrEqual(43.5);
        expect(c.hit[1]).toBeGreaterThanOrEqual(43.5);
        // People on the other side: no power, no dot.
        expect(c.on).toBe(false);
      }
      const k = await cards(page);
      expect(k.scrolls).toEqual([]);
      expect(k.cut).toEqual([]);
      expect(k.spill).toEqual([]);
      // The cards of a column share one size, and so do their picks.
      for (const side of k.sizes)
        for (const c of side) expect(c).toEqual(side[0]);
      for (const side of k.figures)
        for (const f of side)
          expect(Math.abs(f - side[0])).toBeLessThanOrEqual(1);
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

// Pictures and fit for every mode, with and without pets (coordinator,
// 6 Dec 2026): 1v1, 2v2 and Free-for-all's three opponents, at every size;
// the cards of a column one size, nothing cut, no side scrolls.
const GALLERY: { size: Size; lang?: string }[] = [
  ...SIZES.map((size) => ({ size })),
  // The longest languages at the smallest phone (coordinator, 6 Dec 2026).
  { size: SIZES[0], lang: "es" },
  { size: SIZES[0], lang: "vi" },
];
for (const { size, lang } of GALLERY)
  for (const mode of ["duel", "teams", "ffa"] as const)
    test(`player cards, ${mode}, with and without pets, at ${size.name}${lang ? ` in ${lang}` : ""}`, async ({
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
        const errors = await enter(page, size, mode, lang);
        for (const withPets of [false, true]) {
          await pets(
            page,
            withPets
              ? { me: { ...MINE, power: true }, p3: { ...MATE, power: false } }
              : {},
          );
          await expect(page.locator(".pr-pet .pr-pet-face svg")).toHaveCount(
            withPets ? (mode === "teams" ? 2 : 1) : 0,
          );
          await expect(page.locator(".pr-seat .title-tag")).toHaveCount(0);
          await settle(page);
          await snap(
            page,
            info,
            `pick-cards-${mode}-${withPets ? "pets" : "nopets"}-${size.name}${lang ? `-${lang}` : ""}`,
          );
          const k = await cards(page);
          expect(k.scrolls).toEqual([]);
          expect(k.cut).toEqual([]);
          expect(k.spill).toEqual([]);
          expect(k.crownBlock).toEqual([]);
          // A phone's card has its crown and portrait beside the pick.
          if (size.phone) expect(k.covered).toEqual([]);
          for (const side of k.sizes)
            for (const c of side) expect(c).toEqual(side[0]);
          // The picks stay a good size (the old seats' were 36 px); in the
          // longest languages a pet's name and state can take two lines
          // each, and the pick gives them the room.
          for (const side of k.figures)
            for (const f of side)
              expect(f).toBeGreaterThanOrEqual(lang ? 28 : 36);
          expect(
            await layoutProblems(page, {
              inset: size.inset,
              phone: size.phone,
            }),
          ).toEqual([]);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
