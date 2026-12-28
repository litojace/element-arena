import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { setGoldenClock } from "./golden-clock";
import { expectMarksWhole } from "./marks-cut";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { GOLDEN_HOUR } from "../../packages/shared/src/golden-hour";

// The party bar sits in the stage's bottom-left corner, along the folded
// slab's slanted edge (owner, 5 Dec: "dời party bar xuống góc trái dưới,
// canh theo đường xéo của panel trái"): over the fighters' heads it covered
// the den's wall and clock. It covers no fighter, name, INVITE, PLAY, tab or
// safe area, and stays a finger tall.
const SIZES = [
  { width: 667, height: 375, island: false },
  { width: 844, height: 390, island: false },
  { width: 852, height: 393, island: true },
  { width: 1440, height: 900, island: false },
];
const ME = "11111111-1111-4111-8111-111111111111";
const LEAD = "44444444-4444-4444-8444-444444444444";
const OTHERS = [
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
const CASES = [
  { name: "lead2", count: 2, leader: true },
  { name: "lead3", count: 3, leader: true },
  { name: "member4", count: 4, leader: false },
] as const;

type Rect = { l: number; t: number; r: number; b: number };
const apart = (a: Rect, b: Rect) =>
  a.r <= b.l + 0.5 || b.r <= a.l + 0.5 || a.b <= b.t + 0.5 || b.b <= a.t + 0.5;

async function party(page: Page, count: number, leader: boolean) {
  const others = OTHERS.slice(0, count - 1);
  const members = leader
    ? [{ id: ME, name: "tester", character: "voltkit" }, ...others]
    : [
        { id: LEAD, name: "Leader", character: "tidefin" },
        { id: ME, name: "tester", character: "voltkit" },
        ...others.slice(0, count - 2),
      ];
  await page.evaluate(
    ([members, leader]) =>
      (window as any).__sock.fire("party", {
        code: "PARTY9",
        leader,
        members,
        // A member whose party room is open: Rejoin shows, the bar's widest.
        ...(leader === "11111111-1111-4111-8111-111111111111"
          ? {}
          : { room: { code: "ROOM77", mode: "ffa" } }),
      }),
    [members, leader ? ME : LEAD] as const,
  );
  await expect(page.locator("#lobby-party-bar")).toContainText(`${count}/4`);
}

for (const size of SIZES)
  for (const c of CASES)
    test(`the party bar sits in the stage's bottom-left corner, clear of everyone (${c.name}, ${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
      browser,
    }, info) => {
      const phone = size.width < 1000;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        const errors = await openLobby(page);
        await page.evaluate(() => {
          (window as any).__reply = () => ({
            ok: false,
            error: "Room not found.",
          });
        });
        if (size.island) await setInsets(page, ISLAND);
        await party(page, c.count, c.leader);
        await expect(page.locator(".lobby-layer")).toHaveClass(/is-folded/);
        // Folded first (owner, 6 Dec): the chip alone. A member whose
        // leader's room is open has Rejoin room in PLAY's place.
        await expect(page.locator("#lobby-party-chip")).toBeVisible();
        await expect(page.locator(".lobby-party-open")).toBeHidden();
        if (!c.leader)
          await expect(page.locator("#lobby-play")).toHaveClass(/is-rejoin/);
        await page.evaluate(() =>
          document.getElementById("toast")?.classList.remove("show"),
        );
        await settle(page);
        await snap(
          page,
          info,
          `party-chip-${c.name}-${size.width}x${size.height}${size.island ? "-island" : ""}`,
        );
        const chip = await page.locator("#lobby-party-chip").boundingBox();
        expect(chip!.height).toBeGreaterThanOrEqual(44);
        // Unfolded: the whole ticket, measured below.
        await page.locator("#lobby-party-chip").click();
        await expect(page.locator(".lobby-party-open")).toBeVisible();
        // The fake's "Room not found." (it keeps the room open to rejoin) isn't
        // what a player sees: the picture leaves it out.
        await page.evaluate(() =>
          document.getElementById("toast")?.classList.remove("show"),
        );
        await settle(page);
        const shot = `party-corner-${c.name}-${size.width}x${size.height}${size.island ? "-island" : ""}`;
        await snap(page, info, shot);
        if (process.env.PARTY_CORNER_SHOTS_ONLY) return;
        const m = await page.evaluate(() => {
          const r = (e: Element | null): Rect | null => {
            if (!e) return null;
            const b = e.getBoundingClientRect();
            if (!b.width || !b.height) return null;
            return { l: b.left, t: b.top, r: b.right, b: b.bottom };
          };
          const all = (s: string) =>
            [...document.querySelectorAll(s)]
              .filter((e) => !(e as HTMLElement).closest("[hidden]"))
              .map(r)
              .filter(Boolean) as Rect[];
          const bar = document.querySelector("#lobby-party-bar")!;
          const buttons = [...bar.querySelectorAll("button")]
            .filter((b) => !b.hidden)
            .map((b) => {
              const box = b.getBoundingClientRect();
              const after = getComputedStyle(b, "::after");
              const label = b.querySelector("span");
              return {
                // An icon-only stub (Leave beside Rejoin) and the chip
                // (the ticket's head) have no words to match a neighbour's.
                iconOnly:
                  b.classList.contains("lobby-party-chip") ||
                  (!!label && getComputedStyle(label).display === "none"),
                head: b.matches(".lobby-party-chip, .lobby-party-open"),
                h: box.height,
                // The finger's reach: the drawn box plus its ::after's inset.
                reach: box.height - 2 * Math.min(0, parseFloat(after.top) || 0),
                w: box.width,
                text: b.textContent!.trim(),
                overflow: b.scrollWidth > b.clientWidth + 1,
              };
            });
          const safe = (k: string) =>
            parseFloat(
              getComputedStyle(document.documentElement).getPropertyValue(
                `--safe-${k}`,
              ),
            ) || 0;
          // The slab's slanted edge (its white stripe's outer side) at y.
          const layer = document.querySelector(".lobby-layer")!;
          const cs = getComputedStyle(layer);
          return {
            vw: innerWidth,
            vh: innerHeight,
            safeL: safe("left"),
            safeB: safe("bottom"),
            bar: r(bar)!,
            buttons,
            fighters: all(
              ".lobby-party > :not([hidden]) :is(.lobby-member-art, .lobby-fighter-art)",
            ),
            names: all(
              ".lobby-party > :not([hidden]) :is(.lobby-member figcaption, .lobby-fighter-tag:not(:empty))",
            ),
            invite: r(
              document.querySelector("#lobby-invite:not([hidden]) .lobby-slot"),
            ),
            play: r(document.querySelector(".lobby-play")),
            star: r(document.querySelector("#lobby-journey")),
            rail: r(document.querySelector(".lobby-rail")),
            slabTop: cs.getPropertyValue("--slab-top"),
          };
        });
        // Bottom-left: in the lower part of the screen, the left half.
        expect(m.bar.t).toBeGreaterThan(m.vh * 0.6);
        expect(m.bar.l).toBeLessThan(m.vw * 0.5);
        // Inside the screen and its safe areas.
        expect(m.bar.l).toBeGreaterThanOrEqual(m.safeL - 0.5);
        expect(m.bar.b).toBeLessThanOrEqual(m.vh - m.safeB + 0.5);
        // Clear of the fighters, their names, the INVITE, PLAY, the star
        // and the rail's icons.
        for (const f of m.fighters)
          expect(apart(m.bar, f), "a fighter").toBe(true);
        for (const n of m.names) expect(apart(m.bar, n), "a name").toBe(true);
        if (m.invite) expect(apart(m.bar, m.invite), "INVITE").toBe(true);
        for (const [what, box] of [
          ["PLAY", m.play],
          ["the star", m.star],
          ["the rail", m.rail],
        ] as const)
          if (box) expect(apart(m.bar, box), what).toBe(true);
        // Every button reads in full, a finger tall, and the buttons beside
        // the party's label share one width.
        for (const b of m.buttons) {
          expect(b.overflow, `${b.text} reads in full`).toBe(false);
          expect(b.reach, `${b.text} is a finger tall`).toBeGreaterThanOrEqual(
            44,
          );
        }
        const actions = m.buttons.filter((b) => !b.head && !b.iconOnly);
        for (const a of actions)
          expect(Math.abs(a.w - actions[0].w)).toBeLessThanOrEqual(1);
        // The bar opens the Party sheet.
        await page.locator(".lobby-party-open").click();
        await expect(page.locator("#party-sheet")).toBeVisible();
        expect(errors.filter((e) => !/Room not found/.test(e))).toEqual([]);
      } finally {
        await context.close();
      }
    });

// Golden Hour's sticker, in a party: the ticket stands beside PLAY on its
// row, so the sticker sits over PLAY in a band the stage gives up for it,
// clear of the ticket, the names, PLAY and the star.
for (const size of SIZES.filter((s) => s.width < 1000))
  test(`Golden Hour's sticker clears the party ticket and the names (${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      // Friday 7:10 PM Pacific: Golden Hour is on.
      await setGoldenClock(page, "on");
      const errors = await openLobby(page);
      await page.evaluate(() => {
        (window as any).__reply = () => ({
          ok: false,
          error: "Room not found.",
        });
      });
      if (size.island) await setInsets(page, ISLAND);
      await party(page, 4, false);
      await page.locator("#lobby-party-chip").click();
      await expect(page.locator("#lobby-golden")).toBeVisible();
      // The fake's "Room not found." (it keeps the room open to rejoin) isn't
      // what a player sees: the picture leaves it out.
      await page.evaluate(() =>
        document.getElementById("toast")?.classList.remove("show"),
      );
      await settle(page);
      await snap(
        page,
        info,
        `party-corner-golden-${size.width}x${size.height}${size.island ? "-island" : ""}`,
      );
      const r = await page.evaluate(() => {
        const box = (e: Element | null) => {
          const b = e!.getBoundingClientRect();
          return { l: b.left, t: b.top, r: b.right, b: b.bottom };
        };
        return {
          golden: box(document.querySelector("#lobby-golden")),
          bar: box(document.querySelector("#lobby-party-bar")),
          play: box(document.querySelector(".lobby-play-button")),
          star: box(document.querySelector("#lobby-journey")),
          names: [
            ...document.querySelectorAll(
              ".lobby-party > :not([hidden]) :is(.lobby-member figcaption, .lobby-fighter-tag:not(:empty))",
            ),
          ].map(box),
          vw: innerWidth,
        };
      });
      for (const [what, b] of [
        ["the ticket", r.bar],
        ["PLAY", r.play],
        ["the star", r.star],
        ...r.names.map((n) => ["a name", n] as const),
      ] as const)
        expect(apart(r.golden, b), `Golden Hour over ${what}`).toBe(true);
      expect(r.golden.r).toBeLessThanOrEqual(r.vw);
      expect(errors.filter((e) => !/Room not found/.test(e))).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The same corner in the two longest languages (docs/localization.md), on
// the smallest phone the game is checked on: the sticker's words whole,
// before Golden Hour and during it, clear of the ticket, PLAY, the star
// and the names, and no fighter behind the star.
for (const lang of ["es", "vi"] as const)
  for (const golden of ["soon", "on"] as const)
    test(`Golden Hour's sticker in a party reads whole in ${lang} (${golden}, 667x375)`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: 667, height: 375 },
        isMobile: true,
        hasTouch: true,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (id) => localStorage.setItem("ea-locale", id),
          lang,
        );
        await setGoldenClock(page, golden);
        const errors = await openLobby(page);
        await page.evaluate(() => {
          (window as any).__reply = () => ({
            ok: false,
            error: "Room not found.",
          });
        });
        await party(page, 4, false);
        await page.locator("#lobby-party-chip").click();
        const sticker = page.locator("#lobby-golden");
        await expect(sticker).toBeVisible();
        await expect(sticker).toHaveText(
          MESSAGES[lang][golden === "on" ? "hub.golden.on" : "hub.golden.soon"]
            .replace("{times}", String(GOLDEN_HOUR.coins))
            .replace("{time}", golden === "on" ? "1:50" : "1:30"),
        );
        await page.evaluate(() =>
          document.getElementById("toast")?.classList.remove("show"),
        );
        await settle(page);
        // No "…": the words fit their strip.
        expect(
          await sticker.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        ).toBe(true);
        const r = await page.evaluate(() => {
          const box = (e: Element | null) => {
            const b = e!.getBoundingClientRect();
            return { l: b.left, t: b.top, r: b.right, b: b.bottom };
          };
          const all = (sel: string) =>
            [...document.querySelectorAll(sel)].map(box);
          return {
            golden: box(document.querySelector("#lobby-golden")),
            bar: box(document.querySelector("#lobby-party-bar")),
            play: box(document.querySelector(".lobby-play-button")),
            star: box(document.querySelector("#lobby-journey")),
            names: all(
              ".lobby-party > :not([hidden]) :is(.lobby-member figcaption, .lobby-fighter-tag:not(:empty))",
            ),
            frames: all(
              ".lobby-party > .lobby-fighter, .lobby-party > .lobby-slot-wrap:not(.lobby-invite):not([hidden]) .lobby-member-art",
            ),
            vw: innerWidth,
          };
        });
        for (const [what, b] of [
          ["the ticket", r.bar],
          ["PLAY", r.play],
          ["the star", r.star],
          ...r.names.map((n) => ["a name", n] as const),
        ] as const)
          expect(apart(r.golden, b), `Golden Hour over ${what}`).toBe(true);
        expect(r.golden.r).toBeLessThanOrEqual(r.vw);
        expect(apart(r.bar, r.play), "the ticket and PLAY").toBe(true);
        expect(r.frames.length).toBe(4);
        for (const m of r.frames)
          expect(
            m.r <= r.star.l ||
              m.l >= r.star.r ||
              m.t + (m.b - m.t) * 0.11 >= r.star.b,
            "a fighter's drawing reaches the star",
          ).toBe(true);
        const name = `party-corner-golden-${golden}-${lang}-667x375`;
        await expectMarksWhole(page, name);
        await snap(page, info, name);
        expect(errors.filter((e) => !/Room not found/.test(e))).toEqual([]);
      } finally {
        await context.close();
      }
    });

// The Journey's star stands in the top-right corner, over the stage's right
// end. No one's drawing reaches it, whatever the party's size and with or
// without Golden Hour's band (which lifts the row 30 px): a fighter stands
// beside the star, or under it below the frame's empty top band (11%), and
// the INVITE keeps clear of it (lobby-party.css, "The Journey's star").
// The clock is fixed: the sticker follows the real one (golden-clock.ts).
const STAR_SIZES = [
  { width: 568, height: 320, island: false },
  { width: 667, height: 375, island: false },
  { width: 736, height: 414, island: false },
  { width: 812, height: 375, island: false },
  { width: 844, height: 390, island: false },
  { width: 852, height: 393, island: true },
  { width: 932, height: 430, island: false },
  { width: 1440, height: 900, island: false },
];
for (const size of STAR_SIZES)
  for (const golden of ["off", "on"] as const)
    test(`no one in a party reaches the Journey's star (${size.width}x${size.height}${size.island ? " island" : ""}, Golden Hour ${golden})`, async ({
      browser,
    }, info) => {
      const phone = size.width < 1000;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        await setGoldenClock(page, golden);
        const errors = await openLobby(page);
        if (size.island) await setInsets(page, ISLAND);
        for (const count of [2, 3, 4]) {
          await party(page, count, true);
          await expect(page.locator(".lobby-party")).toHaveAttribute(
            "data-count",
            String(count),
          );
          if (golden === "on")
            await expect(page.locator("#lobby-golden")).toBeVisible();
          else await expect(page.locator("#lobby-golden")).toBeHidden();
          await settle(page);
          const r = await page.evaluate(() => {
            const box = (e: Element) => {
              const b = e.getBoundingClientRect();
              return { l: b.left, t: b.top, r: b.right, b: b.bottom };
            };
            const shown = (sel: string) =>
              [...document.querySelectorAll(sel)]
                .map(box)
                .filter((b) => b.r > b.l && b.b > b.t);
            const row = box(document.querySelector(".lobby-party")!);
            return {
              star: box(document.querySelector("#lobby-journey")!),
              // Each fighter's frame: yours and the seats'.
              frames: shown(
                ".lobby-party > .lobby-fighter, .lobby-party > .lobby-slot-wrap:not(.lobby-invite):not([hidden]) .lobby-member-art",
              ),
              invite: shown(
                ".lobby-party > #lobby-invite:not([hidden]) .lobby-slot",
              ),
              middle: (row.l + row.r) / 2,
              vw: innerWidth,
            };
          });
          const where = `${count} in the party`;
          expect(r.frames.length, where).toBe(count);
          expect(r.invite.length, where).toBe(count < 4 ? 1 : 0);
          // The row still stands in the screen's middle (owner, 9 Dec).
          expect(Math.abs(r.middle - r.vw / 2), where).toBeLessThanOrEqual(1);
          for (const m of r.frames)
            expect(
              m.r <= r.star.l ||
                m.l >= r.star.r ||
                m.t + (m.b - m.t) * 0.11 >= r.star.b,
              `${where}: a fighter's drawing (frame ${Math.round(m.l)} to ${Math.round(m.r)}, drawn from ${Math.round(m.t + (m.b - m.t) * 0.11)}) reaches the star (from ${Math.round(r.star.l)}, down to ${Math.round(r.star.b)})`,
            ).toBe(true);
          for (const b of r.invite)
            expect(apart(b, r.star), `${where}: INVITE over the star`).toBe(
              true,
            );
          if (count === 4 || size.width === 667)
            await snap(
              page,
              info,
              `party-star-${count}-${golden}-${size.width}x${size.height}${size.island ? "-island" : ""}`,
            );
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

// The chip unfolds on a tap and folds on a second one, a tap elsewhere,
// Esc, or using the ticket (owner, 6 Dec).
test("the party chip unfolds and folds", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    const errors = await openLobby(page);
    await party(page, 3, true);
    const chip = page.locator("#lobby-party-chip");
    const open = page.locator(".lobby-party-open");
    await expect(chip).toHaveAttribute("aria-expanded", "false");
    await expect(chip).toHaveAttribute("aria-label", "Show your party (3/4)");
    await chip.click();
    await expect(open).toBeVisible();
    await expect(chip).toHaveAttribute("aria-expanded", "true");
    await chip.click();
    await expect(open).toBeHidden();
    await chip.click();
    await page.mouse.click(330, 120);
    await expect(open).toBeHidden();
    await chip.click();
    await page.keyboard.press("Escape");
    await expect(open).toBeHidden();
    // The Party sheet from the ticket folds it as it opens.
    await chip.click();
    await open.click();
    await expect(page.locator("#party-sheet")).toBeVisible();
    await expect(chip).toHaveAttribute("aria-expanded", "false");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// PLAY's place in someone's party (owner, 6 Dec): while the leader picks,
// a status card says who; once their room is open, PLAY is Rejoin room,
// gold, its mode named under it. Every language reads in full on a small
// phone and on a desktop.
for (const size of [
  { width: 667, height: 375, island: false },
  { width: 852, height: 393, island: true },
  { width: 1440, height: 900, island: false },
])
  for (const lang of ["en", "es", "vi", "zh-Hans", "ja", "ko"])
    test(`PLAY's place for a member: picking, then Rejoin room (${lang}, ${size.width}x${size.height}${size.island ? " island" : ""})`, async ({
      browser,
    }, info) => {
      const phone = size.width < 1000;
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (l) => localStorage.setItem("ea-locale", l),
          lang,
        );
        const errors = await openLobby(page);
        await page.evaluate(() => {
          (window as any).__reply = () => ({
            ok: false,
            error: "Room not found.",
          });
        });
        if (size.island) await setInsets(page, ISLAND);
        const members = [
          { id: LEAD, name: "Leader", character: "tidefin" },
          { id: ME, name: "tester", character: "voltkit" },
          OTHERS[0],
          OTHERS[1],
        ];
        const fire = (room: unknown) =>
          page.evaluate(
            ([members, lead, room]) =>
              (window as any).__sock.fire("party", {
                code: "PARTY9",
                leader: lead,
                members,
                ...(room ? { room } : {}),
              }),
            [members, LEAD, room] as const,
          );
        const fits = (sel: string) =>
          page.locator(sel).evaluate((el) => {
            const box = el.getBoundingClientRect();
            const kids = [...el.querySelectorAll("b, small")].filter(
              (k) => (k as HTMLElement).offsetWidth,
            );
            return {
              h: box.height,
              cut: kids
                .filter((k) => k.scrollWidth > k.clientWidth + 1)
                .map((k) => k.textContent),
            };
          });
        await fire(null);
        const status = page.locator("#lobby-play-status");
        await expect(status).toBeVisible();
        await expect(page.locator("#lobby-play")).toBeHidden();
        await expect(status).toContainText("Leader");
        await settle(page);
        const s = await fits("#lobby-play-status");
        expect(s.cut, "the status card reads in full").toEqual([]);
        expect(s.h).toBeGreaterThanOrEqual(44);
        await snap(
          page,
          info,
          `member-picking-${lang}-${size.width}x${size.height}`,
        );
        await expectMarksWhole(page, `picking ${lang}`);
        await fire({ code: "ROOM77", mode: "ffa" });
        const play = page.locator("#lobby-play");
        await expect(play).toHaveClass(/is-rejoin/);
        await expect(status).toBeHidden();
        await expect(play).toHaveAttribute("data-room-mode", "ffa");
        await page.evaluate(() =>
          document.getElementById("toast")?.classList.remove("show"),
        );
        await settle(page);
        const r = await fits("#lobby-play");
        expect(r.cut, "Rejoin room reads in full").toEqual([]);
        await snap(
          page,
          info,
          `member-rejoin-${lang}-${size.width}x${size.height}`,
        );
        await expectMarksWhole(page, `rejoin ${lang}`);
        expect(errors.filter((e) => !/Room not found/.test(e))).toEqual([]);
      } finally {
        await context.close();
      }
    });
