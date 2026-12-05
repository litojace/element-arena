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

// The PvP pick room (apps/client/src/screens/pick-room-view.ts, owner
// 5 Dec 2026): your side on the left, the other side on the right, the
// fighter on show large in the middle with one Lock in, every fighter under
// it as a tile, the mode and the pick clock on top. At a small phone held
// sideways, with the Dynamic Island, and on a desktop, for 2v2 (with a
// matchmade room's clock), 1v1 and Free-for-all: it fits, the sides keep
// clear of the middle, every tile and button is a finger big, and Lock in,
// the clock, the teammate's tile and the red leave work as drawn.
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
type Mode = "teams" | "duel" | "ffa";

/** Prepare a PvP room and go into it from PLAY's Private room. */
async function enterPickRoom(
  page: Page,
  mode: Mode,
  o: { clock?: number; rules?: string[] } = {},
) {
  await page.evaluate(
    ({ mode, o }) => {
      const w = window as any;
      w.__events = [];
      w.__emit = (ev: string, data: unknown) => w.__events.push([ev, data]);
      w.__room("pvp", {
        mode,
        phase: "lobby",
        seats: mode === "ffa" ? 3 : undefined,
        rules: o.rules,
      });
      if (o.clock !== undefined) w.__snap.pickLeft = o.clock;
    },
    { mode, o },
  );
  await openPlayPanel(page);
  await pickRoomMode(page, mode);
  await createRoom(page);
  await expect
    .poll(async () => {
      await page.evaluate(() => (window as any).__push());
      return page.locator(".room-screen.is-pick > section.pick-room").count();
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

/** The pick room, measured. */
function measure(page: Page) {
  return page.evaluate(() => {
    const R = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    };
    const q = (s: string) => document.querySelector(s)!;
    const shown = (e: Element) => {
      const r = e.getBoundingClientRect();
      return (
        r.width > 0 &&
        r.height > 0 &&
        getComputedStyle(e).visibility !== "hidden"
      );
    };
    const room = q(".pick-room");
    return {
      top: R(q(".pr-top")),
      mine: R(q(".pr-side.is-mine")),
      center: R(q(".pr-center")),
      theirs: R(q(".pr-side.is-theirs")),
      // The fighter on show, or in a Roulette room the reel in its place.
      splash: R(q(".pr-show, .pr-roulette")),
      cta: R(q(".pr-cta-row")),
      // The fighters' rows (on a small phone they scroll sideways: a tile
      // scrolled out of the row's own box is not on show).
      grid: room.querySelector(".pr-grid")
        ? R(room.querySelector(".pr-grid")!)
        : null,
      tiles: [...room.querySelectorAll<HTMLElement>(".pr-tile")].map((t) => {
        const g = room.querySelector(".pr-grid")!.getBoundingClientRect();
        const r = t.getBoundingClientRect();
        return {
          id: t.dataset.pickFocus!,
          box: R(t),
          shown: r.left >= g.left - 0.5 && r.right <= g.right + 0.5,
        };
      }),
      seats: [
        ...room.querySelectorAll<HTMLElement>(
          ".pr-side .pr-seat, .pr-side .room-seat.is-open",
        ),
      ].map((s) => ({
        side: s.closest(".is-mine") ? "mine" : "theirs",
        box: R(s),
      })),
      // A side that has to scroll to show its seats.
      scrolls: [...room.querySelectorAll<HTMLElement>(".pr-side")]
        .filter((s) => s.scrollHeight > s.clientHeight + 1)
        .map((s) => `${s.className}: ${s.scrollHeight} > ${s.clientHeight}`),
      buttons: [...room.querySelectorAll<HTMLElement>("button")]
        .filter(shown)
        .map((b) => ({
          id:
            b.id ||
            b.dataset.pickFocus ||
            b.getAttribute("aria-label") ||
            b.className,
          box: R(b),
        })),
      cut: [
        ...room.querySelectorAll<HTMLElement>(
          ".pr-mode-name, .pr-kicker, .pr-clock-text b, .pr-side-title, .pr-seat-text > b, .pr-state, .pr-splash-name, .pr-cta span, .pr-change, .room-seat.is-open b",
        ),
      ]
        .filter(shown)
        .filter(
          (e) =>
            e.scrollWidth >
            e.clientWidth +
              (getComputedStyle(e).textOverflow === "ellipsis" ? 0 : 1),
        )
        .map((e) => `${e.className}: ${e.textContent?.trim()}`),
    };
  });
}
type M = Awaited<ReturnType<typeof measure>>;
type B = M["top"];

/** What is out of place, in words (empty when the room is right). */
function problems(m: M, size: Size) {
  const out: string[] = [];
  const f = (b: B) =>
    `${b.x.toFixed(1)},${b.y.toFixed(1)} ${b.w.toFixed(1)}×${b.h.toFixed(1)}`;
  const L = size.inset?.left ?? 0,
    Rt = size.width - (size.inset?.right ?? 0),
    Bt = size.height - (size.inset?.bottom ?? 0);
  const within = (b: B, o: { x: number; y: number; w: number; h: number }) =>
    b.x >= o.x - 0.5 &&
    b.y >= o.y - 0.5 &&
    b.x + b.w <= o.x + o.w + 0.5 &&
    b.y + b.h <= o.y + o.h + 0.5;
  const safe = { x: L, y: 0, w: Rt - L, h: Bt };
  for (const [name, b] of [
    ["top bar", m.top],
    ["your side", m.mine],
    ["the middle", m.center],
    ["their side", m.theirs],
  ] as const)
    if (!within(b, safe)) out.push(`${name} outside the safe area: ${f(b)}`);
  if (m.mine.x + m.mine.w > m.center.x + 0.5)
    out.push(`your side runs into the middle: ${f(m.mine)} / ${f(m.center)}`);
  if (m.center.x + m.center.w > m.theirs.x + 0.5)
    out.push(
      `the middle runs into their side: ${f(m.center)} / ${f(m.theirs)}`,
    );
  if (m.top.y + m.top.h > Math.min(m.mine.y, m.center.y, m.theirs.y) + 0.5)
    out.push("the top bar overlaps the columns");
  if (!within(m.splash, m.center)) out.push(`splash outside the middle`);
  if (!within(m.cta, m.splash)) out.push(`Lock in outside the splash`);
  if (m.grid && !within(m.grid, m.center))
    out.push(`the fighters' rows outside the middle: ${f(m.grid)}`);
  for (const t of m.tiles.filter((t) => t.shown))
    if (!within(t.box, m.center))
      out.push(
        `tile ${t.id} outside the middle: ${f(t.box)} / middle ${f(m.center)}`,
      );
  for (const s of m.seats) {
    const side = s.side === "mine" ? m.mine : m.theirs;
    if (s.box.x < side.x - 0.5 || s.box.x + s.box.w > side.x + side.w + 0.5)
      out.push(`a seat wider than ${s.side}: ${f(s.box)}`);
  }
  for (const s of m.scrolls) out.push(`a side scrolls: ${s}`);
  for (const b of m.buttons)
    if (b.box.w < 43.5 || b.box.h < 43.5)
      out.push(`under 44 px: ${b.id} ${f(b.box)}`);
  for (const c of m.cut) out.push(`words cut: ${c}`);
  return out;
}

/** A computed colour as [r, g, b] (Poster's can be oklch(): a canvas reads
 * any CSS colour back as sRGB). */
const rgbOf = (
  page: Page,
  selector: string,
  prop: "backgroundColor" | "color",
) =>
  page.locator(selector).evaluate((el, prop) => {
    const cx = document.createElement("canvas").getContext("2d")!;
    cx.fillStyle = getComputedStyle(el)[prop];
    cx.fillRect(0, 0, 1, 1);
    return [...cx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
  }, prop);

for (const size of SIZES)
  for (const mode of ["teams", "duel", "ffa"] as const)
    test(`the ${mode} pick room at ${size.name}`, async ({ browser }, info) => {
      test.setTimeout(150_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await skipTour(page);
        const errors = await openHub(page);
        if (size.inset) await setInsets(page, size.inset);
        // 2v2 is a matchmade room here: its clock runs.
        const clocked = mode === "teams";
        await enterPickRoom(page, mode, clocked ? { clock: 20 } : {});
        const room = page.locator(".pick-room");
        await expect(page.locator(".room-seats")).toHaveCount(0);
        await expect(page.locator(".room-screen .roster-room")).toHaveCount(0);
        await expect(page.locator(".lobby-rail")).toHaveCount(0);
        await expect(room.locator(".pr-tile")).toHaveCount(18);
        await expect(room.locator(".pr-side.is-mine [data-me]")).toHaveCount(1);
        await expect(room).toHaveAttribute("data-room-mode", mode);
        await settle(page);
        await page.evaluate(() => document.fonts.ready);
        const s = `${mode}-${size.name}`;
        await snap(page, info, `pick-room-${s}`);
        // Soft: the steps after it still run, and the test still fails.
        expect.soft(problems(await measure(page), size)).toEqual([]);
        expect(
          await layoutProblems(page, { inset: size.inset, phone: size.phone }),
        ).toEqual([]);

        // Leaving is red, everywhere in the game (owner, 5 Dec 2026): here
        // a bare red icon, as the room's other icons are bare.
        const [r, g, b] = await rgbOf(page, "#leave", "color");
        expect(
          r >= 180 && r - g >= 80 && r - b >= 60,
          `leave's icon rgb(${r}, ${g}, ${b})`,
        ).toBe(true);

        // The clock: a matchmade room counts down; a private room counts
        // who is ready.
        const clock = room.locator(".pr-clock");
        const num = room.locator(".pr-clock-num");
        if (clocked) {
          await expect(clock).not.toHaveClass(/is-open/);
          await expect(clock).not.toHaveClass(/is-low/);
          const n = Number(await num.textContent());
          expect(n).toBeGreaterThan(5);
          expect(n).toBeLessThanOrEqual(20);
          await page.evaluate(() => {
            const w = window as any;
            w.__snap.pickLeft = 4;
            w.__push();
          });
          await expect(clock).toHaveClass(/is-low/);
          expect(Number(await num.textContent())).toBeLessThanOrEqual(5);
          await snap(page, info, `pick-room-${s}-clock-low`);
          // Back to a calm clock for the rest.
          await page.evaluate(() => {
            const w = window as any;
            w.__snap.pickLeft = 30;
            w.__push();
          });
          await expect(clock).not.toHaveClass(/is-low/);
        } else {
          await expect(clock).toHaveClass(/is-open/);
          await expect(num).toHaveText(/^\d+\/\d+$/);
        }

        // 2v2: the teammate's fighter has their name on it, framed outside
        // the tile (not inside, where the fighter's own colour is).
        if (mode === "teams") {
          const mate = room.locator(".pr-tile.has-mate");
          await expect(mate).toHaveCount(1);
          await expect(mate).toHaveClass(/is-mate-locked/);
          const mateName = await room
            .locator(".pr-side.is-mine .pr-seat:not([data-me]) .pr-seat-text b")
            .textContent();
          await expect(mate.locator(".pr-mate")).toHaveText(mateName!.trim());
          const ring = await mate.evaluate((el) => {
            const cs = getComputedStyle(el);
            const width = parseFloat(cs.outlineWidth);
            const offset = parseFloat(cs.outlineOffset);
            // The ring, out to its outer edge, isn't clipped by a box
            // around the tile.
            const r = el.getBoundingClientRect();
            const reach = offset + width;
            const clippedBy: string[] = [];
            for (
              let a = el.parentElement;
              a && !a.classList.contains("room-screen");
              a = a.parentElement
            ) {
              const s = getComputedStyle(a);
              if (s.overflowX === "visible" && s.overflowY === "visible")
                continue;
              const b = a.getBoundingClientRect();
              if (
                r.left - reach < b.left - 0.5 ||
                r.right + reach > b.right + 0.5 ||
                r.top - reach < b.top - 0.5 ||
                r.bottom + reach > b.bottom + 0.5
              )
                clippedBy.push(a.className);
            }
            return { style: cs.outlineStyle, width, offset, clippedBy };
          });
          expect(ring.style).not.toBe("none");
          expect(ring.width).toBeGreaterThanOrEqual(2);
          expect(ring.offset).toBeGreaterThanOrEqual(0);
          expect(ring.clippedBy).toEqual([]);
        }

        // A tap on a tile puts that fighter in the middle.
        const tile = room.locator('.pr-tile[data-pick-focus="pangrove"]');
        await tile.click();
        await expect(room.locator(".pr-splash-name")).toHaveText("Pangrove");
        // Its stats and skills are on show; a skill's words open on a tap
        // (a phone shows one skill's words under the row of icons).
        await expect(room.locator(".pr-stat")).toHaveCount(3);
        await expect(room.locator(".pr-skill-btn")).toHaveCount(5);
        await room.locator('.pr-skills [data-pick-skill="3"]').click();
        await expect(
          room.locator('.pr-skills [data-pick-skill="3"]'),
        ).toHaveAttribute("aria-expanded", "true");
        if (size.phone)
          await expect(room.locator(".pr-skill-detail")).toBeVisible();
        await expect(tile).toHaveAttribute("aria-pressed", "true");
        await expect(tile).toHaveClass(/is-focus/);
        await snap(page, info, `pick-room-${s}-looking`);

        // Lock in: locked and ready in one press; the seat reads Ready,
        // Change appears, and the tiles wait.
        await room.locator('.pr-cta[data-pick-lock="pangrove"]').click();
        const state = room.locator(".pr-side.is-mine [data-me] .pr-state");
        await expect(state).toHaveClass(/is-ready/);
        await expect(state).toContainText("Ready");
        await expect(room.locator(".pr-cta.is-ready")).toBeVisible();
        await expect(room.locator(".pr-change")).toBeVisible();
        await expect(tile).toBeDisabled();
        expect(await events(page, "select")).toEqual(["pangrove"]);
        expect(await events(page, "ready")).toHaveLength(1);
        await settle(page);
        await snap(page, info, `pick-room-${s}-ready`);
        // Still in place, Change and Locked in a finger big.
        // Soft: the steps after it still run, and the test still fails.
        expect.soft(problems(await measure(page), size)).toEqual([]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// Roulette with friends: nothing to pick. The middle says what happens
// with Ready in Lock in's place, and every seat is a "?" until the match
// deals the fighters.
test("a Roulette room: Ready, and every seat a ?", async ({
  browser,
}, info) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await skipTour(page);
    const errors = await openHub(page);
    await enterPickRoom(page, "ffa", { rules: ["random"] });
    const room = page.locator(".pick-room");
    await expect(
      room.locator(".pr-center.is-roulette > .pr-roulette"),
    ).toBeVisible();
    await expect(room.locator(".pr-grid, .pr-show")).toHaveCount(0);
    const seats = room.locator(".pr-seat");
    expect(await seats.count()).toBe(3);
    for (const seat of await seats.all())
      await expect(seat.locator(".pr-mystery")).toHaveText("?");
    await settle(page);
    await snap(page, info, "pick-room-roulette-844x390");
    expect(problems(await measure(page), SIZES[1])).toEqual([]);
    await room.locator(".pr-cta[data-pick-ready]").click();
    await expect(room.locator(".pr-cta.is-ready")).toBeVisible();
    await expect(room.locator(".pr-change")).toBeVisible();
    expect(await events(page, "ready")).toHaveLength(1);
    expect(await events(page, "select")).toEqual([]);
    await expect(
      room.locator(".pr-side.is-mine [data-me] .pr-state"),
    ).toHaveClass(/is-ready/);
    for (const seat of await seats.all())
      await expect(seat.locator(".pr-mystery")).toHaveText("?");
    await settle(page);
    await snap(page, info, "pick-room-roulette-ready-844x390");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
