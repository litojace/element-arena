import { expect, test, type Page } from "@playwright/test";
import { openHub, openPlayModes, settle, skipTour, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets, type Insets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// PLAY's mode screen (apps/client/src/play-modes.ts, owner 5 Dec 2026):
// PLAY covers the Lobby with every way to play, under a Solo | Party switch
// (6 Dec 2026). Solo: four big PvP cards (Quick Match, 2v2, Free-for-all,
// Roulette) and a row of tiles (Vs AI with its three levels, Practice,
// Raids, Spire). Party: Duel, 2v2, Free-for-all, Roulette, then Raids,
// Spire and Rooms; alone there, Invite friends. All in sight inside the
// safe area at a small phone held sideways, with the Dynamic Island, and on
// a desktop: nothing overlapping, every button a finger wide and tall,
// every name whole.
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

const CARDS = ["quick", "teams", "ffa", "roulette"];
// The harness is a development build, where story screens are allowed
// (apps/client/src/story/story-flag.ts): Solo opens with the story's card.
// A player the server hasn't opened the story to has the PvP cards alone
// (tests/unit/story-intro-off.test.ts).
const SOLO_CARDS = ["story", ...CARDS];
const TILES = ["bot-easy", "practice", "raid", "spire"];
const PARTY_TILES = ["raid", "spire", "room"];

/** Everything on the mode screen, measured. */
function measure(page: Page) {
  return page.evaluate(() => {
    const R = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    };
    const layer = document.querySelector(".play-modes")!;
    const named = (e: Element) =>
      (e as HTMLElement).dataset.play ??
      e.getAttribute("aria-label") ??
      e.className;
    /** Words cut with "…", spilling out, or a word broken over lines. */
    const cut = (e: HTMLElement) => {
      const cs = getComputedStyle(e);
      if (
        e.scrollWidth >
        e.clientWidth + (cs.textOverflow === "ellipsis" ? 0 : 1)
      )
        return "spills or ellipsis";
      // A box that clips: its lines past its bottom. Anton's line box runs
      // a few px past a 1.05 line-height with no ink there (looked at on
      // the screenshots), so a quarter of the font size is allowed.
      if (
        cs.overflow !== "visible" &&
        e.scrollHeight > e.clientHeight + parseFloat(cs.fontSize) * 0.25
      )
        return `cut at the bottom (${e.scrollHeight} > ${e.clientHeight} px)`;
      // A word whose letters land on two lines (overflow-wrap: anywhere).
      const text = e.firstChild;
      if (!text || text.nodeType !== Node.TEXT_NODE) return "";
      const s = text.textContent ?? "";
      const re = /\S+/g;
      for (let m = re.exec(s); m; m = re.exec(s)) {
        const range = document.createRange();
        range.setStart(text, m.index);
        range.setEnd(text, m.index + m[0].length);
        const tops = new Set(
          [...range.getClientRects()]
            .filter((q) => q.width > 0.5)
            .map((q) => Math.round(q.top)),
        );
        if (tops.size > 1) return `"${m[0]}" broken over ${tops.size} lines`;
      }
      return "";
    };
    return {
      cards: [...layer.querySelectorAll<HTMLElement>(".pm-card")].map((c) => ({
        id: c.dataset.play!,
        box: R(c),
        disabled: c.getAttribute("aria-disabled") === "true",
      })),
      tiles: [...layer.querySelectorAll<HTMLElement>(".pm-tile")].map((t) => ({
        id: t.dataset.play ?? "bots",
        box: R(t),
      })),
      head: R(layer.querySelector(".pm-heading")!),
      tabs: R(layer.querySelector(".pm-tabs")!),
      note: layer.querySelector(".pm-note")
        ? R(layer.querySelector(".pm-note")!)
        : undefined,
      close: R(layer.querySelector(".pm-close")!),
      // Buttons on show (Vs AI's levels give way to its reason in a party).
      buttons: [...layer.querySelectorAll<HTMLElement>("button")]
        .filter((b) => b.getClientRects().length > 0)
        .map((b) => ({
          id: named(b),
          box: R(b),
        })),
      cut: [
        ...layer.querySelectorAll<HTMLElement>(
          ".pm-name, .pm-tile-text b, .pm-title, .pm-tags i, .pm-tabs > button, .pm-note-title, .pm-note-act span",
        ),
      ]
        .filter((e) => e.getBoundingClientRect().width > 0)
        .map((e) => ({ text: e.textContent ?? "", why: cut(e) }))
        .filter((c) => c.why)
        .map((c) => `${c.text}: ${c.why}`),
    };
  });
}
type M = Awaited<ReturnType<typeof measure>>;
type B = M["head"];

/** What is wrong on the screen, in words (empty when it is right). */
function problems(
  m: M,
  size: { width: number; height: number; inset?: Insets },
) {
  const out: string[] = [];
  const L = size.inset?.left ?? 0,
    Rt = size.width - (size.inset?.right ?? 0),
    Bt = size.height - (size.inset?.bottom ?? 0);
  const inside = (b: B) =>
    b.x >= L - 0.5 &&
    b.x + b.w <= Rt + 0.5 &&
    b.y >= -0.5 &&
    b.y + b.h <= Bt + 0.5;
  const overlap = (a: B, b: B) =>
    a.x < b.x + b.w - 1 &&
    b.x < a.x + a.w - 1 &&
    a.y < b.y + b.h - 1 &&
    b.y < a.y + a.h - 1;
  const f = (b: B) =>
    `${b.x.toFixed(0)},${b.y.toFixed(0)} ${b.w.toFixed(0)}×${b.h.toFixed(0)}`;
  const all: [string, B][] = [
    ["heading", m.head],
    ["tabs", m.tabs],
    ["close", m.close],
    ...(m.note ? [["note", m.note] as [string, B]] : []),
    ...m.cards.map((c) => [`card ${c.id}`, c.box] as [string, B]),
    ...m.tiles.map((t) => [`tile ${t.id}`, t.box] as [string, B]),
  ];
  for (const [name, b] of all)
    if (!inside(b)) out.push(`${name} outside the safe area: ${f(b)}`);
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++)
      if (overlap(all[i][1], all[j][1]))
        out.push(`${all[i][0]} overlaps ${all[j][0]}`);
  for (const b of m.buttons)
    if (b.box.w < 44 - 0.5 || b.box.h < 44 - 0.5)
      out.push(`button under 44 px: ${b.id} ${f(b.box)}`);
  for (const c of m.cut) out.push(`words cut: ${c}`);
  return out;
}

async function setUp(
  page: Page,
  size: { inset?: Insets },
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
  await page.evaluate(() => {
    const w = window as any;
    w.__emitted = [];
    w.__emit = (ev: string, data: unknown) => w.__emitted.push({ ev, data });
    const base = w.__reply;
    // The queue's answer for a lone searcher (as fill-match.spec.ts).
    w.__reply = (ev: string, data: unknown) =>
      ev === "quick-join"
        ? { ok: true, queued: true, online: 1 }
        : ev === "quick-leave" || ev === "quick-fill"
          ? { ok: true }
          : base?.(ev, data);
  });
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

for (const size of SIZES)
  test.describe(`PLAY's mode screen at ${size.name}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });

    test("every card and tile in sight, whole, a finger big", async ({
      page,
    }, info) => {
      test.setTimeout(90_000);
      const errors = await setUp(page, size);
      await openPlayModes(page);
      await settle(page);
      await page.evaluate(() => document.fonts.ready);
      const m = await measure(page);
      expect(m.cards.map((c) => c.id)).toEqual(SOLO_CARDS);
      expect(m.tiles.map((t) => t.id)).toEqual(["bots", ...TILES.slice(1)]);
      await expect(
        page.locator(".play-modes .pm-level[data-play^='bot-']"),
      ).toHaveCount(3);
      for (const id of [...SOLO_CARDS, ...TILES])
        await expect(
          page.locator(`.play-modes [data-play="${id}"]`),
        ).toBeVisible();
      await snap(page, info, `play-modes-${size.name}`);
      expect(problems(m, size)).toEqual([]);
      expect(
        await layoutProblems(page, { inset: size.inset, phone: size.phone }),
      ).toEqual([]);
      expect(errors).toEqual([]);
    });

    test("Roulette asks the queue for a roulette match", async ({
      page,
    }, info) => {
      const errors = await setUp(page, size);
      await openPlayModes(page);
      await page.click('.play-modes [data-play="roulette"]');
      await expect(page.locator(".play-modes")).toHaveCount(0);
      await expect
        .poll(() => sent(page, "quick-join"))
        .toEqual([expect.objectContaining({ mode: "roulette" })]);
      await expect(page.locator("#quick-search")).toBeVisible();
      await snap(page, info, `play-modes-roulette-search-${size.name}`);
      expect(errors).toEqual([]);
    });

    test("Close and Escape put focus back on PLAY", async ({ page }, info) => {
      const errors = await setUp(page, size);
      for (const how of ["close", "escape"] as const) {
        await openPlayModes(page);
        await settle(page);
        if (how === "close") await page.click(".play-modes [data-play-close]");
        else await page.keyboard.press("Escape");
        await expect(page.locator(".play-modes")).toHaveCount(0);
        await expect
          .poll(() => page.evaluate(() => document.activeElement?.id))
          .toBe("lobby-play");
        // Nothing was started.
        expect(await sent(page, "quick-join")).toEqual([]);
        expect(await sent(page, "create")).toEqual([]);
      }
      await snap(page, info, `play-modes-closed-${size.name}`);
      expect(errors).toEqual([]);
    });

    test("alone, the Party tab asks you to invite friends", async ({
      page,
    }, info) => {
      const errors = await setUp(page, size);
      await openPlayModes(page);
      const solo = page.locator('.play-modes [data-play-tab="solo"]');
      const partyTab = page.locator('.play-modes [data-play-tab="party"]');
      await expect(solo).toHaveAttribute("aria-pressed", "true");
      await partyTab.click();
      await expect(partyTab).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".play-modes .pm-card")).toHaveCount(0);
      const invite = page.locator(".play-modes [data-play-invite]");
      await expect(invite).toBeVisible();
      await expect(
        page.locator('.play-modes [data-play="room"]'),
      ).toBeVisible();
      await settle(page);
      const m = await measure(page);
      expect(m.tiles.map((t) => t.id)).toEqual(["room"]);
      expect(problems(m, size)).toEqual([]);
      // Gold: the thing to press (rule 2).
      expect(
        await invite.evaluate((b) => getComputedStyle(b).backgroundColor),
      ).toBe(
        await page.evaluate(() => {
          const probe = document.createElement("i");
          probe.style.color = "var(--gold)";
          document.body.append(probe);
          const c = getComputedStyle(probe).color;
          probe.remove();
          return c;
        }),
      );
      // Find players beside it, one size with Invite friends (rule 5), in
      // Rooms' own colour (rule 3: it leads into Rooms).
      const find = page.locator(".play-modes [data-play-find]");
      await expect(find).toBeVisible();
      const [a, b] = [await invite.boundingBox(), await find.boundingBox()];
      expect(Math.round(a!.width)).toBe(Math.round(b!.width));
      expect(Math.round(a!.height)).toBe(Math.round(b!.height));
      expect(Math.round(a!.y)).toBe(Math.round(b!.y));
      await snap(page, info, `play-modes-party-alone-${size.name}`);
      await invite.click();
      await expect(page.locator(".party-invite")).toBeVisible();
      expect(errors).toEqual([]);
    });

    test("alone, Find players opens Rooms on Your party", async ({ page }) => {
      const errors = await setUp(page, size);
      await openPlayModes(page);
      await page.click('.play-modes [data-play-tab="party"]');
      await page.click(".play-modes [data-play-find]");
      await expect(page.locator(".play-modes")).toHaveCount(0);
      await expect(
        page.locator('.rooms-screen [data-rooms-what="party"]'),
      ).toHaveAttribute("aria-checked", "true");
      await expect(page.locator(".rooms-screen [data-rooms-plan]")).toHaveCount(
        6,
      );
      expect(errors).toEqual([]);
    });

    test("a party of two: Duel, why the others wait, and Solo says leave first", async ({
      page,
    }, info) => {
      const errors = await setUp(page, size);
      const me = "11111111-1111-4111-8111-111111111111",
        pal = "33333333-3333-4333-8333-333333333333";
      await page.evaluate(
        ([me, pal]) =>
          (window as any).__sock.fire("party", {
            code: "PARTY2",
            leader: me,
            members: [
              { id: me, name: "tester", character: "voltkit" },
              { id: pal, name: "Pal", character: "tidefin" },
            ],
          }),
        [me, pal],
      );
      await expect(page.locator("#lobby-party-bar")).toContainText(
        "Party · 2/4",
      );
      await openPlayModes(page);
      await settle(page);
      // In a party it opens on Party, its size on the tab.
      const partyTab = page.locator('.play-modes [data-play-tab="party"]');
      await expect(partyTab).toHaveAttribute("aria-pressed", "true");
      await expect(partyTab.locator(".pm-tab-count")).toHaveText("2");
      const duel = page.locator('.play-modes .pm-card[data-play="duel"]');
      const teams = page.locator('.play-modes .pm-card[data-play="teams"]');
      const ffa = page.locator('.play-modes .pm-card[data-play="ffa"]');
      await expect(page.locator('.play-modes [data-play="quick"]')).toHaveCount(
        0,
      );
      await expect(duel).toBeVisible();
      await expect(duel).not.toHaveAttribute("aria-disabled", "true");
      // 2v2 is open to a party of two (bots on the other side, 6 Dec 2026),
      // and Free-for-all too, with two bots (9 Dec 2026).
      await expect(teams).not.toHaveAttribute("aria-disabled", "true");
      await expect(teams.locator(".pm-line")).toHaveText(
        "Your party on one side · bots fill the rest",
      );
      await expect(ffa).not.toHaveAttribute("aria-disabled", "true");
      await expect(ffa.locator(".pm-line")).toHaveText(
        "Two of you + two bots, everyone for themselves",
      );
      // No "Solo only" tiles: the Party list has none.
      await expect(
        page.locator('.play-modes [data-play="practice"]'),
      ).toHaveCount(0);
      const m = await measure(page);
      expect(m.cards.map((c) => c.id)).toEqual([
        "duel",
        "teams",
        "ffa",
        "roulette",
      ]);
      expect(m.tiles.map((t) => t.id)).toEqual(PARTY_TILES);
      expect(problems(m, size)).toEqual([]);
      await snap(page, info, `play-modes-party2-${size.name}`);
      // Solo in a party: one line and a red Leave, asked first.
      await page.click('.play-modes [data-play-tab="solo"]');
      await expect(page.locator(".play-modes .pm-card")).toHaveCount(0);
      const leave = page.locator(".play-modes [data-play-leave]");
      await expect(leave).toBeVisible();
      await settle(page);
      expect(problems(await measure(page), size)).toEqual([]);
      await snap(page, info, `play-modes-party2-solo-${size.name}`);
      await leave.click();
      const ask = page.locator("[data-ui-confirm]");
      await expect(ask).toBeVisible();
      await expect(ask.locator(".ui-btn.is-danger")).toBeVisible();
      await ask.locator("[data-ui-cancel]").click();
      await expect(ask).toHaveCount(0);
      expect(await sent(page, "party-leave")).toEqual([]);
      await leave.click();
      await page.locator("[data-ui-confirm-ok]").click();
      await expect.poll(() => sent(page, "party-leave")).toHaveLength(1);
      expect(errors).toEqual([]);
    });
  });

test("PLAY's mode screen with reduced motion runs no animation", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    const errors = await setUp(page, {});
    await expect(page.locator("html")).toHaveAttribute(
      "data-motion",
      "reduced",
    );
    await openPlayModes(page);
    // Read at once, before anything could have finished on its own.
    const running = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => {
          const t = (a.effect as KeyframeEffect | null)?.target;
          return (
            t instanceof Element &&
            !!t.closest(".play-modes") &&
            a.playState === "running"
          );
        })
        .map((a) => {
          const t = (a.effect as KeyframeEffect).target as Element;
          return `${(a as CSSAnimation).animationName ?? "?"} on ${t.className}`;
        }),
    );
    expect(running).toEqual([]);
    await snap(page, info, "play-modes-reduced-motion-844x390");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// The two longest languages at the smallest phone: every card and tile name
// whole (no "…", no word broken over two lines), still in sight.
for (const lang of ["es", "vi"] as const)
  test(`PLAY's mode screen in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    const size = SIZES[0];
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await setUp(page, size, lang);
      expect(await page.evaluate(() => document.documentElement.lang)).toBe(
        lang,
      );
      await openPlayModes(page);
      await settle(page);
      await page.evaluate(() => document.fonts.ready);
      await snap(page, info, `play-modes-${lang}-667x375`);
      expect(problems(await measure(page), size)).toEqual([]);
      // Vietnamese marks (and Spanish accents) whole over the capitals.
      await expectMarksWhole(page, `play-modes-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Roulette in a party of two or three (owner, 9 Dec 2026: friends want to
// play it without bots): a tap on Roulette asks "Just us, or bots?" in the
// cards' place. Just us is gold (the main action, first under the finger),
// Fill with bots wears the bots' colour; both one size, side by side. Two
// on Just us play a 1v1 Roulette, three a Free-for-all of three; with bots
// it is a Free-for-all of four, as before. Free-for-all asks a party of
// three the same (Just us: today's three; bots: one more); a party of two
// goes straight in with two bots (just two is the Duel card beside it).
const ROULETTE_CASES = [
  // [card, language, party size, the button (none: no question), what
  // PLAY creates]
  ["roulette", "en", 2, "us", { mode: "duel", random: true, fill: false }],
  ["roulette", "es", 3, "us", { mode: "ffa", random: true, fill: false }],
  ["roulette", "vi", 3, "bots", { mode: "ffa", random: true }],
  ["ffa", "en", 3, "bots", { mode: "ffa", fill: true }],
  ["ffa", "vi", 3, "us", { mode: "ffa" }],
  ["ffa", "es", 2, null, { mode: "ffa", fill: true }],
] as const;
for (const size of SIZES)
  for (const [card, lang, n, choice, made] of ROULETTE_CASES)
    test(`${card} in a party of ${n}: Just us or bots (${lang}, ${size.name})`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        const errors = await setUp(page, size, lang);
        const me = "11111111-1111-4111-8111-111111111111";
        const members = [
          { id: me, name: "tester", character: "voltkit" },
          {
            id: "33333333-3333-4333-8333-333333333333",
            name: "Pal",
            character: "tidefin",
          },
          {
            id: "44444444-4444-4444-8444-444444444444",
            name: "Bea",
            character: "cindrake",
          },
        ].slice(0, n);
        await page.evaluate(
          ([me, members]) =>
            (window as any).__sock.fire("party", {
              code: "PARTYR",
              leader: me,
              members,
            }),
          [me, members] as const,
        );
        await expect(page.locator("#lobby-party-bar")).toContainText(`${n}/4`);
        await openPlayModes(page);
        const picked = page.locator(
          `.play-modes .pm-card[data-play="${card}"]`,
        );
        await expect(picked).not.toHaveAttribute("aria-disabled", "true");
        await picked.click();
        const created = () =>
          expect
            .poll(async () =>
              (await sent(page, "create")).map((d: any) => ({
                mode: d.mode,
                ...("random" in d ? { random: d.random } : {}),
                ...("fill" in d ? { fill: d.fill } : {}),
              })),
            )
            .toEqual([made]);
        if (!choice) {
          // No question: straight into the room, bots to come.
          await expect(page.locator(".play-modes")).toHaveCount(0);
          await created();
          expect(errors).toEqual([]);
          return;
        }
        // The question in the cards' place; nothing created yet.
        const note = page.locator(`.play-modes .pm-note[data-note="${card}"]`);
        await expect(note).toBeVisible();
        await expect(page.locator(".play-modes .pm-card")).toHaveCount(0);
        expect(await sent(page, "create")).toEqual([]);
        const us = note.locator('[data-play-seats="us"]');
        const bots = note.locator('[data-play-seats="bots"]');
        await expect(us).toBeFocused();
        await settle(page);
        await page.evaluate(() => document.fonts.ready);
        await snap(
          page,
          info,
          `play-modes-${card}-party${n}-${lang}-${size.name}`,
        );
        expect(problems(await measure(page), size)).toEqual([]);
        // Neighbours one size (rule 5).
        const [a, b] = [await us.boundingBox(), await bots.boundingBox()];
        expect(Math.abs(a!.width - b!.width)).toBeLessThan(1);
        expect(Math.abs(a!.height - b!.height)).toBeLessThan(1);
        expect(Math.abs(a!.y - b!.y)).toBeLessThan(1);
        // Gold is the main action; the bots wear their own mode colour.
        const fill = (el: typeof us) =>
          el.evaluate((e) => getComputedStyle(e).backgroundColor);
        const token = (name: string) =>
          page.evaluate((name) => {
            const probe = document.createElement("i");
            probe.style.background = `var(${name})`;
            document.body.append(probe);
            const c = getComputedStyle(probe).backgroundColor;
            probe.remove();
            return c;
          }, name);
        expect(await fill(us)).toBe(await token("--gold"));
        expect(await fill(bots)).toBe(await token("--mode-bots"));
        // The panel wears the mode's own colour (rule 3).
        expect(
          await note
            .locator(".pm-note-kicker")
            .evaluate((e) => getComputedStyle(e).backgroundColor),
        ).toBe(await token(`--mode-${card}`));
        if (lang === "vi") await expectMarksWhole(page, ".play-modes");
        await (choice === "us" ? us : bots).click();
        await expect(page.locator(".play-modes")).toHaveCount(0);
        await created();
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
