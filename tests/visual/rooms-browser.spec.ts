import { expect, test, type Page } from "@playwright/test";
import { openHub, openPlayModes, settle, skipTour, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// Rooms (apps/client/src/rooms-browser.ts, owner 5 Dec 2026): the list of
// rooms players opened for anyone, from PLAY's Rooms tile (the only way in,
// owner 5 Dec). Every state at a small phone held sideways, with the
// Dynamic Island, and on a desktop: the empty list (what players see most
// today), a full list, a locked room's password, and Create. Rows line up,
// every action is one width on one edge, buttons are a finger big, and the
// password goes only to the server, in the join it belongs to.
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

const ROOMS = [
  {
    code: "AAAA22",
    host: "Mochi Main",
    mode: "teams",
    players: 3,
    size: 4,
    locked: false,
    playing: false,
  },
  {
    code: "BBBB33",
    host: "kitkat",
    mode: "duel",
    players: 1,
    size: 2,
    locked: true,
    playing: false,
  },
  {
    code: "CCCC44",
    host: "Zuzu",
    mode: "ffa",
    random: true,
    players: 2,
    size: 4,
    locked: false,
    playing: false,
  },
  {
    code: "DDDD55",
    host: "Nova",
    mode: "ffa",
    players: 1,
    size: 4,
    locked: false,
    playing: false,
  },
  {
    code: "EEEE66",
    host: "Bramble",
    mode: "duel",
    players: 2,
    size: 2,
    locked: false,
    playing: false,
  },
  {
    code: "FFFF77",
    host: "Taro",
    mode: "teams",
    players: 4,
    size: 4,
    locked: false,
    playing: true,
  },
];

// Parties open to everyone (6 Dec 2026, docs/rooms.md): listed first.
const PARTIES = [
  { code: "PPPP22", host: "Lumi Fan", plan: "teams", players: 2, size: 4 },
  { code: "QQQQ33", host: "Snoozy", plan: "raid", players: 1, size: 4 },
];

async function setUp(
  page: Page,
  size: Size,
  rooms: unknown[],
  lang?: string,
): Promise<string[]> {
  await skipTour(page);
  if (lang)
    await page.addInitScript(
      (id) => localStorage.setItem("ea-locale", id),
      lang,
    );
  const errors = await openHub(page);
  if (size.inset) await setInsets(page, size.inset);
  await page.evaluate(
    ([rooms, parties]) => {
      const w = window as any;
      w.__emitted = [];
      w.__emit = (ev: string, data: unknown) => w.__emitted.push({ ev, data });
      const base = w.__reply;
      w.__rooms = rooms;
      w.__parties = parties;
      w.__reply = (ev: string, data: any) => {
        if (ev === "rooms-list")
          return {
            ok: true,
            rooms: w.__rooms,
            parties: w.__rooms.length ? w.__parties : [],
          };
        if (ev === "party-join" || ev === "party-list") return { ok: true };
        if (ev === "join" && data?.code === "BBBB33")
          return data.password === "tea4two"
            ? base?.(ev, data)
            : {
                ok: false,
                error: data.password
                  ? "Wrong password. Try again."
                  : "This room needs a password.",
                password: true,
              };
        return base?.(ev, data);
      };
    },
    [rooms, PARTIES] as const,
  );
  return errors;
}
const sent = (page: Page, ev: string) =>
  page.evaluate(
    (ev) =>
      (window as any).__emitted
        .filter((e: any) => e.ev === ev)
        .map((e: any) => e.data),
    ev,
  );
async function openFromTile(page: Page) {
  // Rooms is on PLAY's Party tab (6 Dec 2026), alone or in a party.
  await openPlayModes(page);
  await page.click('.play-modes [data-play-tab="party"]');
  await page.click('.play-modes [data-play="room"]');
  await expect(page.locator(".rooms-screen")).toBeVisible();
  await settle(page);
}

/** Rows, their actions and every button, measured. */
function measure(page: Page) {
  return page.evaluate(() => {
    const R = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    };
    const layer = document.querySelector(".rooms-screen")!;
    const rows = [...layer.querySelectorAll(".rooms-row")].map(R);
    const acts = [...layer.querySelectorAll(".rooms-act")].map(R);
    const buttons = [...layer.querySelectorAll("button")]
      .filter((b) => (b as HTMLElement).offsetParent)
      .map((b) => ({
        id: b.textContent?.trim() || b.getAttribute("aria-label") || "",
        box: R(b),
      }));
    /** Words spilling out of their box (names may end in "…"). */
    const cut = [
      ...layer.querySelectorAll<HTMLElement>(
        "button span, .rooms-mode small, .rooms-host small, .rooms-empty b, .rooms-empty p, .rooms-hint, .rooms-label, .pm-title",
      ),
    ]
      .filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1)
      .map((e) => e.textContent?.trim() ?? "");
    return { rows, acts, buttons, cut };
  });
}
/**
 * Each status and mode word's contrast on its row (Poster's colours can come
 * back as oklch: resolved through a canvas), its opacity counted.
 */
function rowContrast(page: Page) {
  return page.evaluate(() => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    const rgb = (c: string) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "#000";
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      return [r, g, b];
    };
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    return [
      ...document.querySelectorAll<HTMLElement>(
        ".rooms-row .rooms-state, .rooms-row .rooms-kind-word, .rooms-row .rooms-lock",
      ),
    ].map((e) => {
      const row = e.closest(".rooms-row")!;
      const bg = rgb(getComputedStyle(row).backgroundColor);
      const fg = rgb(getComputedStyle(e).color);
      const a = Number(getComputedStyle(e).opacity);
      const seen = fg.map((v, i) => v * a + bg[i] * (1 - a));
      const [hi, lo] = [lum(seen), lum(bg)].sort((x, y) => y - x);
      return { word: e.textContent!.trim(), ratio: (hi + 0.05) / (lo + 0.05) };
    });
  });
}
function problems(m: Awaited<ReturnType<typeof measure>>) {
  const out: string[] = [];
  for (const b of m.buttons)
    if (b.box.w < 43.5 || b.box.h < 43.5)
      out.push(`button under 44 px: ${b.id} ${b.box.w}×${b.box.h}`);
  if (new Set(m.rows.map((r) => Math.round(r.h))).size > 1)
    out.push(`rows of different heights: ${m.rows.map((r) => r.h)}`);
  if (new Set(m.acts.map((a) => Math.round(a.w))).size > 1)
    out.push(`actions of different widths: ${m.acts.map((a) => a.w)}`);
  if (new Set(m.acts.map((a) => Math.round(a.x + a.w))).size > 1)
    out.push(`actions not on one right edge`);
  for (const c of m.cut) out.push(`words cut: ${c}`);
  return out;
}

for (const size of SIZES)
  test.describe(`Rooms at ${size.name}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });

    test("the Lobby: PLAY says it picks a mode, and Rooms is only behind it", async ({
      page,
    }, info) => {
      const errors = await setUp(page, size, []);
      await expect(page.locator("#lobby-play-sub")).toBeVisible();
      // One way to Rooms (owner, 5 Dec): PLAY's Rooms tile, no second
      // button on the Lobby.
      await expect(page.locator(".lobby-layer .lobby-rooms")).toHaveCount(0);
      await settle(page);
      const boxes = await page.evaluate(() => {
        const R = (s: string) => {
          const r = document.querySelector(s)!.getBoundingClientRect();
          return { x: r.x, y: r.y, w: r.width, h: r.height };
        };
        return { play: R("#lobby-play"), sub: R("#lobby-play-sub") };
      });
      // The second line sits inside PLAY.
      expect(boxes.sub.x).toBeGreaterThanOrEqual(boxes.play.x);
      expect(boxes.sub.x + boxes.sub.w).toBeLessThanOrEqual(
        boxes.play.x + boxes.play.w,
      );
      expect(boxes.sub.y + boxes.sub.h).toBeLessThanOrEqual(
        boxes.play.y + boxes.play.h,
      );
      await snap(page, info, `rooms-lobby-${size.name}`);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      expect(errors).toEqual([]);
    });

    test("an empty list invites you to open one, or Quick Match", async ({
      page,
    }, info) => {
      const errors = await setUp(page, size, []);
      await openFromTile(page);
      await expect(page.locator(".rooms-empty")).toBeVisible();
      await expect(
        page.locator(".rooms-empty [data-rooms-create]"),
      ).toBeVisible();
      await expect(
        page.locator(".rooms-empty [data-rooms-quick]"),
      ).toBeVisible();
      await settle(page);
      await snap(page, info, `rooms-empty-${size.name}`);
      expect(problems(await measure(page))).toEqual([]);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      // Quick Match from the empty list searches as PLAY's card does.
      await page.click(".rooms-empty [data-rooms-quick]");
      await expect(page.locator(".rooms-screen")).toHaveCount(0);
      await expect.poll(() => sent(page, "quick-join")).toHaveLength(1);
      expect(errors).toEqual([]);
    });

    test("a full list: rows line up, one action width, Join and Watch", async ({
      page,
    }, info) => {
      const errors = await setUp(page, size, ROOMS);
      await openFromTile(page);
      await expect(page.locator(".rooms-row")).toHaveCount(
        ROOMS.length + PARTIES.length,
      );
      // Parties first, each in its plan's colour, Join in gold.
      await expect(page.locator(".rooms-row").first()).toHaveClass(/is-party/);
      await expect(page.locator(".rooms-row.is-party")).toHaveCount(2);
      // Custom rooms don't move rank: the head says so.
      await expect(page.locator(".rooms-unranked")).toHaveText(
        "Custom rooms are unranked: coins and XP as usual.",
      );
      // A full room and a match without a lock: no Join; Watch for the match.
      await expect(page.locator(".rooms-act")).toHaveCount(8);
      await expect(page.locator(".rooms-act.is-full")).toBeDisabled();
      // The lock is drawn, in ink.
      expect(
        await page.evaluate(() => {
          const svg = document.querySelector(".rooms-lock svg")!;
          return getComputedStyle(svg).color;
        }),
      ).toBe("rgb(13, 13, 15)");
      await expect(page.locator('[data-rooms-watch="FFFF77"]')).toBeVisible();
      await snap(page, info, `rooms-list-${size.name}`);
      expect(problems(await measure(page))).toEqual([]);
      // The colour-coded words read on their rows (AA, 4.5:1).
      const low = (await rowContrast(page)).filter((c) => c.ratio < 4.5);
      expect(low).toEqual([]);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      await page.click('[data-rooms-join="AAAA22"]');
      await expect
        .poll(() => sent(page, "join"))
        .toEqual([expect.objectContaining({ code: "AAAA22" })]);
      expect((await sent(page, "join"))[0]).not.toHaveProperty("password");
      expect(errors).toEqual([]);
    });

    test("a party's Join puts you in that party, in the Lobby", async ({
      page,
    }) => {
      const errors = await setUp(page, size, ROOMS);
      await openFromTile(page);
      await page.click('[data-rooms-party="QQQQ33"]');
      await expect(page.locator(".rooms-screen")).toHaveCount(0);
      expect(await sent(page, "party-join")).toEqual([
        { code: "QQQQ33", character: expect.any(String) },
      ]);
      expect(await sent(page, "join")).toEqual([]);
      expect(errors).toEqual([]);
    });

    test("Create opens your party first: a plan, then Open party", async ({
      page,
    }, info) => {
      const errors = await setUp(page, size, ROOMS);
      await openFromTile(page);
      await page.click(".rooms-tools [data-rooms-create]");
      await expect(page.locator('[data-rooms-what="party"]')).toHaveAttribute(
        "aria-checked",
        "true",
      );
      // The four PvP modes, a raid and the Spire, each in its own colour.
      await expect(page.locator("[data-rooms-plan]")).toHaveCount(6);
      await expect(page.locator(".rooms-switch")).toHaveCount(0);
      await settle(page);
      await snap(page, info, `rooms-create-party-${size.name}`);
      expect(problems(await measure(page))).toEqual([]);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      await page.click('[data-rooms-plan="spire"]');
      await page.click(".rooms-go");
      await expect(page.locator(".rooms-screen")).toHaveCount(0);
      expect(await sent(page, "party-list")).toEqual([
        { plan: "spire", character: expect.any(String) },
      ]);
      expect(await sent(page, "create")).toEqual([]);
      expect(errors).toEqual([]);
    });

    test("a locked room asks for its password, and says when it's wrong", async ({
      page,
    }, info) => {
      const errors = await setUp(page, size, ROOMS);
      await openFromTile(page);
      await page.click('[data-rooms-join="BBBB33"]');
      const field = page.locator("#rooms-join-password");
      await expect(field).toBeVisible();
      await expect(field).toBeFocused();
      await settle(page);
      await snap(page, info, `rooms-password-${size.name}`);
      expect(problems(await measure(page))).toEqual([]);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      await field.fill("nope");
      await page.click(".rooms-go");
      await expect(page.locator(".rooms-error")).toHaveText(
        "Wrong password. Try again.",
      );
      await expect(field).toHaveValue("");
      await snap(page, info, `rooms-password-wrong-${size.name}`);
      await field.fill("tea4two");
      await page.keyboard.press("Enter");
      await expect
        .poll(() => sent(page, "join"))
        .toEqual([
          { name: expect.any(String), code: "BBBB33", password: "nope" },
          { name: expect.any(String), code: "BBBB33", password: "tea4two" },
        ]);
      expect(errors).toEqual([]);
    });

    test("Create: a mode, a password if you like, into the list", async ({
      page,
    }, info) => {
      const errors = await setUp(page, size, ROOMS);
      await openFromTile(page);
      await page.click(".rooms-tools [data-rooms-create]");
      await page.click('[data-rooms-what="room"]');
      await expect(page.locator(".rooms-kind")).toHaveCount(4);
      await settle(page);
      await snap(page, info, `rooms-create-${size.name}`);
      expect(problems(await measure(page))).toEqual([]);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      await page.click('[data-rooms-kind="roulette"]');
      await page.click(".rooms-switch");
      const field = page.locator("#rooms-password");
      await expect(field).toBeVisible();
      await expect(field).toBeFocused();
      await field.fill("ab");
      await page.click(".rooms-go");
      await expect(page.locator(".rooms-error")).toHaveText("4–16 characters");
      await field.fill("letmein");
      await settle(page);
      await snap(page, info, `rooms-create-locked-${size.name}`);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      await page.click(".rooms-go");
      await expect
        .poll(() => sent(page, "create"))
        .toEqual([
          {
            name: expect.any(String),
            mode: "ffa",
            random: true,
            listed: true,
            password: "letmein",
          },
        ]);
      expect(errors).toEqual([]);
    });
  });

// Every language at both small phones (owner, 5 Dec: the colour-coded
// lines checked in all six; English is the tests above).
for (const lang of ["es", "vi", "zh-Hans", "ja", "ko"])
  for (const size of [SIZES[0], SIZES[1]])
    test.describe(`Rooms in ${lang} at ${size.name}`, () => {
      test.use({
        viewport: { width: size.width, height: size.height },
        isMobile: true,
        hasTouch: true,
      });
      test("the list, Create and the Lobby read in full", async ({
        page,
      }, info) => {
        const errors = await setUp(page, size, ROOMS, lang);
        await settle(page);
        await snap(page, info, `rooms-lobby-${lang}-${size.name}`);
        await openFromTile(page);
        await snap(page, info, `rooms-list-${lang}-${size.name}`);
        expect(problems(await measure(page))).toEqual([]);
        expect(await layoutProblems(page, { phone: true })).toEqual([]);
        expect((await rowContrast(page)).filter((c) => c.ratio < 4.5)).toEqual(
          [],
        );
        await page.click(".rooms-tools [data-rooms-create]");
        await settle(page);
        await snap(page, info, `rooms-create-party-${lang}-${size.name}`);
        expect(problems(await measure(page))).toEqual([]);
        expect(await layoutProblems(page, { phone: true })).toEqual([]);
        if (lang === "vi") await expectMarksWhole(page, ".rooms-screen");
        await page.click('[data-rooms-what="room"]');
        await page.click(".rooms-switch");
        await settle(page);
        await snap(page, info, `rooms-create-${lang}-${size.name}`);
        expect(problems(await measure(page))).toEqual([]);
        if (lang === "vi") await expectMarksWhole(page, ".rooms-screen");
        await page.click("[data-rooms-back]");
        await page.evaluate(() => ((window as any).__rooms = []));
        await page.click("[data-rooms-refresh]");
        await expect(page.locator(".rooms-empty")).toBeVisible();
        await settle(page);
        await snap(page, info, `rooms-empty-${lang}-${size.name}`);
        expect(problems(await measure(page))).toEqual([]);
        expect(errors).toEqual([]);
      });
    });

const events = (page: Page, name: string) =>
  page.evaluate(
    (name) =>
      (window as any).__events
        .filter(([ev]: [string]) => ev === name)
        .map(([, d]: [string, unknown]) => d),
    name,
  );

for (const size of [SIZES[0], SIZES[3]])
  test.describe(`A listed room's host at ${size.name}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    test("the room says it is listed; ⋯ fills with bots or removes a player", async ({
      page,
    }, info) => {
      const errors = await setUp(page, size, []);
      // A Free-for-all room of three made in Rooms, you its host.
      await page.evaluate(() => {
        const w = window as any;
        w.__events = [];
        w.__emit = (ev: string, data: unknown) => w.__events.push([ev, data]);
        w.__room("pvp", { mode: "ffa", phase: "lobby", seats: 3 });
        w.__snap.listing = { locked: true };
        w.__snap.unranked = true;
      });
      await openFromTile(page);
      await page.click(".rooms-empty [data-rooms-create]");
      await page.click('[data-rooms-what="room"]');
      await page.click('[data-rooms-kind="ffa"]');
      await page.click(".rooms-go");
      await expect(page.locator(".rooms-screen")).toHaveCount(0);
      await expect
        .poll(async () => {
          await page.evaluate(() => (window as any).__push());
          return page.locator("section.pick-room").count();
        })
        .toBe(1);
      await expect(page.locator(".pr-kicker")).toHaveText("Unranked");
      await page.click("[data-room-more]");
      await expect(page.locator('[data-room-menu="bots"]')).toBeVisible();
      const kicks = page.locator('[data-room-menu^="kick:"]');
      await expect(kicks).toHaveCount(2);
      await settle(page);
      await snap(page, info, `rooms-host-menu-${size.name}`);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      const target = (await kicks.first().getAttribute("data-room-menu"))!;
      await kicks.first().click();
      // It can't be taken back: a red confirm first, then the request.
      const ok = page.locator("[data-ui-confirm-ok]");
      await expect(ok).toBeVisible();
      await settle(page);
      await snap(page, info, `rooms-kick-confirm-${size.name}`);
      expect(
        await events(page, "room-kick"),
        "nothing sent before the confirm",
      ).toEqual([]);
      await ok.click();
      expect(
        await page.evaluate(() =>
          (window as any).__events
            .filter(([ev]: [string]) => ev === "room-kick")
            .map(([, d]: [string, unknown]) => d),
        ),
      ).toEqual([{ playerId: target.slice(5) }]);
      expect(errors).toEqual([]);
    });
  });
