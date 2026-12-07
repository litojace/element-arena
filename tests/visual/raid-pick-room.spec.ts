import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The raid and Spire pick room (owner, 7 Dec 2026: "the raid and Spire
// pick room in the new style; in a party everyone is a teammate, so it
// differs a little"): the PvP pick room's layout (pick-room-view.ts) with
// your whole party on the left and the boss in the other side's place, in
// its own colour, with the fighters that have a trick against it. Nothing
// hidden, nothing taken. It fits at a small phone held sideways, with the
// Dynamic Island, and on a desktop, every button a finger big.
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

/** A raid (or Spire) room in its lobby, entered as a room is. */
async function enterRaidRoom(
  page: Page,
  kind: "raid" | "spire" = "raid",
  o: Record<string, unknown> = {},
) {
  await page.evaluate(
    ({ kind, o }) => {
      const w = window as any;
      w.__events = [];
      w.__emit = (ev: string, data: unknown) => w.__events.push([ev, data]);
      w.__room(kind, { phase: "lobby", ...o });
    },
    { kind, o },
  );
  await openPlayPanel(page);
  await createRoom(page);
  await expect
    .poll(async () => {
      await page.evaluate(() => (window as any).__push());
      return page.locator(".room-screen.is-pick > .pick-room.is-raid").count();
    })
    .toBe(1);
}
const events = (page: Page, name: string) =>
  page.evaluate(
    (name) =>
      (window as any).__events
        .filter(([ev]: [string]) => ev === name)
        .map(([, data]: [string, unknown]) => data),
    name,
  );
/** Every button on show under 44 px, by what it is. */
const small = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".pick-room button")]
      .filter((b) => {
        const r = b.getBoundingClientRect();
        if (!r.width || !r.height) return false;
        // A tile scrolled out of its row is not on show.
        const row = b.closest(".pr-grid, .pr-foe-row");
        if (row) {
          const g = row.getBoundingClientRect();
          if (r.left < g.left - 0.5 || r.right > g.right + 0.5) return false;
        }
        return Math.min(r.width, r.height) < 43.5;
      })
      .map(
        (b) =>
          b.dataset.pickFocus ?? b.getAttribute("aria-label") ?? b.className,
      ),
  );

for (const size of SIZES)
  test.describe(`the raid pick room at ${size.name}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });

    test("your party on the left, the boss on the right, Lock in readies you", async ({
      page,
    }, info) => {
      test.setTimeout(120_000);
      await skipTour(page);
      const errors = await openHub(page);
      if (size.inset) await setInsets(page, size.inset);
      await enterRaidRoom(page);
      await settle(page);
      const room = page.locator(".pick-room.is-raid");
      // One side: you and Kai, both teammates, then open seats to invite.
      const mine = room.locator(".pr-side.is-mine");
      await expect(mine.locator(".pr-seat")).toHaveCount(2);
      await expect(mine.locator(".pr-seat").first()).toHaveAttribute(
        "data-me",
        "",
      );
      // The two open seats: one Invite under the cards.
      await expect(mine.locator(".room-seat.is-open")).toHaveCount(1);
      await expect(mine.locator(".room-seat.is-open")).toContainText("2 open");
      // Nothing hidden: Kai's Cindrake is on show.
      await expect(mine.locator(".pr-seat").nth(1)).toContainText("Cindrake");
      await expect(room.locator(".pr-seat.is-hidden")).toHaveCount(0);
      // The boss in the other side's place, its tricks, no hidden-picks note.
      const foe = room.locator(".pr-side.is-foe");
      await expect(foe.locator(".pr-foe-name")).toHaveText("Cragmuff");
      await expect(room.locator(".pr-hidden-note")).toHaveCount(0);
      const tricks = await foe.locator(".pr-foe-pick").count();
      expect(tricks).toBeGreaterThan(0);
      await expect(room.locator(".pr-tile.has-trick")).toHaveCount(tricks);
      // A trick's face puts that fighter on show, with its trick beside it.
      const first = foe.locator(".pr-foe-pick").first();
      const id = await first.getAttribute("data-pick-focus");
      await first.click();
      await expect(
        room.locator(`.pr-tile[data-pick-focus="${id}"]`),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(room.locator(".pr-trick")).toBeVisible();
      await settle(page);
      await snap(page, info, `raid-pick-room-${size.name}`);
      expect(await small(page)).toEqual([]);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      // Leave is the PvP pick room's red leave, in the same place.
      await expect(room.locator(".pr-leave")).toBeVisible();
      // Lock in: the fighter on show, then ready.
      await room.locator("[data-pick-lock]").click();
      await expect.poll(() => events(page, "select")).toEqual([id]);
      await expect
        .poll(async () => (await events(page, "ready")).length)
        .toBe(1);
      expect(errors).toEqual([]);
    });
  });

test("the Spire's pick room: the climb in violet, no tricks", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await skipTour(page);
  const errors = await openHub(page);
  await enterRaidRoom(page, "spire", { floor: 1, seats: 2 });
  await settle(page);
  const room = page.locator(".pick-room.is-raid");
  await expect(room.locator(".pr-foe-name")).toHaveText("The Spire");
  await expect(room.locator(".pr-foe-pick")).toHaveCount(0);
  await expect(room.locator(".pr-tile.has-trick")).toHaveCount(0);
  await expect(room.locator(".pr-raid-notes li")).toHaveCount(2);
  await snap(page, info, "spire-pick-room-844x390");
  expect(await small(page)).toEqual([]);
  expect(errors).toEqual([]);
});

for (const lang of ["es", "vi"] as const)
  test(`the raid pick room in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript(
        (id) => localStorage.setItem("ea-locale", id),
        lang,
      );
      const errors = await openHub(page);
      await enterRaidRoom(page);
      await settle(page);
      await snap(page, info, `raid-pick-room-${lang}-667x375`);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, `raid-pick-room-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// A full party of four on a phone (owner, 7 Dec 2026: "show me the pick
// room with four in the party"): each card is a row, the pick as tall as
// the card (never the 25 px four stacked cards left it), a long name on
// two lines rather than "…", nothing overlapping.
for (const size of SIZES.filter((s) => s.phone))
  test(`a full raid party of four at ${size.name}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      const errors = await openHub(page);
      if (size.inset) await setInsets(page, size.inset);
      await enterRaidRoom(page);
      await page.evaluate(() => {
        const w = window as any,
          s = w.__snap;
        const kai = s.players.find((p: any) => p.id === "p2");
        kai.ready = true;
        s.players.push(
          {
            ...kai,
            id: "p3",
            name: "Mira",
            character: "tidefin",
            ready: false,
          },
          {
            ...kai,
            id: "p4",
            name: "Bao Long",
            character: "terradon",
            ready: false,
          },
        );
        w.__push();
      });
      const side = page.locator(".pr-side.is-mine.is-crowded");
      await expect(side.locator(".pr-seat")).toHaveCount(4);
      await expect(side.locator(".room-seat.is-open")).toHaveCount(0);
      await settle(page);
      const cards = await side.locator(".pr-seat").evaluateAll((els) =>
        els.map((el) => {
          const fig = el
            .querySelector(".pr-seat-figure")!
            .getBoundingClientRect();
          const name = el.querySelector<HTMLElement>(".pr-seat-text > b")!;
          return {
            fig: Math.round(Math.min(fig.width, fig.height)),
            cut: name.scrollWidth > name.clientWidth + 1,
          };
        }),
      );
      for (const c of cards) {
        expect(c.fig, "a pick's size").toBeGreaterThanOrEqual(44);
        expect(c.cut, "a name ends in …").toBe(false);
      }
      expect(
        await layoutProblems(page, { inset: size.inset, phone: true }),
      ).toEqual([]);
      await snap(page, info, `raid-pick-room-four-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
