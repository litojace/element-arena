import { expect, test, type Page } from "@playwright/test";
import { openLobby, openRaidHall, settle } from "./helpers";

// The Lobby is one screen that never scrolls. Its layer hides what
// overflows it, but a hidden overflow can still be scrolled to: a row of an
// open panel brought into view (scrollIntoView, or the scroll a test's tap
// makes first) moved the whole layer by what reached past it, and the game
// put it back only on the next frame (lobby-screen.ts). Until then the rail
// and the open panel stood up under the header, over the player card and
// the Lobby / Plaza switch. On a slow renderer that frame comes late: main's
// full run of 9 Dec 2026 measured it (item-preview.spec.ts at 1280x720,
// "profile overlaps rail", the rail 33 px too high).
//
// What reached past it was the fighter's live canvas, which keeps room
// below the fighter for its entrance: 33 px past the bottom at 1280x720,
// 46 px at 1440x900, 3 px at 1024x768, none on a phone. It is ink only now
// (lobby.css, `contain: layout`), so the layer has nothing to scroll.
const SIZES = [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
];
const ME = "11111111-1111-4111-8111-111111111111";
const PARTY = [
  { id: ME, name: "tester", character: "voltkit" },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Pal",
    character: "tidefin",
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    name: "Bo",
    character: "lumoth",
  },
  {
    id: "77777777-7777-4777-8777-777777777777",
    name: "Rae",
    character: "cindrake",
  },
];

/** What the layer could be scrolled by (px), and where it is scrolled to. */
const room = (page: Page) =>
  page.evaluate(() => {
    const layer = document.querySelector<HTMLElement>(".lobby-layer")!;
    return {
      down: layer.scrollHeight - layer.clientHeight,
      across: layer.scrollWidth - layer.clientWidth,
      top: layer.scrollTop,
      left: layer.scrollLeft,
    };
  });
const NONE = { down: 0, across: 0, top: 0, left: 0 };

for (const size of SIZES)
  test(`nothing can scroll the Lobby at ${size.width}x${size.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    const errors = await openLobby(page);
    // Your fighter's live canvas is up (its room is what reached past).
    await expect(page.locator("#lobby-fighter-art.is-ready")).toBeVisible();
    expect(await room(page)).toEqual(NONE);

    // A full party: every seat has a live canvas with the same room.
    await page.evaluate(
      ([members, leader]) =>
        (window as any).__sock.fire("party", {
          code: "PARTY9",
          leader,
          members,
        }),
      [PARTY, ME] as const,
    );
    await expect(page.locator("#lobby-party-bar")).toContainText("4/4");
    await expect(page.locator(".lobby-member-art.is-ready")).toHaveCount(3);
    await settle(page);
    expect(await room(page)).toEqual(NONE);

    // A panel open, and a button far down it brought into view each way:
    // the panel's own list scrolls, the Lobby stays. Read in the same task
    // as the scroll, before any frame could put the layer back.
    await openRaidHall(page);
    await settle(page);
    const moved = await page.evaluate(() => {
      const layer = document.querySelector<HTMLElement>(".lobby-layer")!,
        rail = document.querySelector(".lobby-rail")!,
        rows = document.querySelectorAll(".ui-panel button"),
        last = rows[rows.length - 1],
        before = rail.getBoundingClientRect().top;
      const out: number[] = [];
      for (const block of ["start", "center", "end", "nearest"] as const) {
        last?.scrollIntoView({ block });
        out.push(layer.scrollTop, rail.getBoundingClientRect().top - before);
      }
      return { rows: rows.length, out };
    });
    expect(moved.rows).toBeGreaterThan(0);
    expect(moved.out).toEqual(moved.out.map(() => 0));
    expect(await room(page)).toEqual(NONE);
    expect(errors).toEqual([]);
  });
