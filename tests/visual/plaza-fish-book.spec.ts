import { expect, test, type Page } from "@playwright/test";
import { fishArt } from "../../apps/client/src/plaza/plaza-fish-art";
import { openPlaza, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";
import {
  PLAZA_FISH,
  PLAZA_FISH_PRIZE,
  PLAZA_FISH_RARITY,
  PLAZA_FISH_TITLES,
  plazaFishGoalProgress,
} from "../../packages/shared/src/plaza";
import { MESSAGES } from "../../apps/client/src/i18n/all";

// The Fish book (plaza/plaza-fish-book.ts): 52 fish sorted by the rail, the
// titles fishing earns and wearing one; and the prize on a catch's card
// (plaza/plaza-catch-card.ts), shown only once the server has paid it.
const SIZES = [
  { width: 667, height: 375, inset: null, phone: true },
  { width: 844, height: 390, inset: null, phone: true },
  { width: 852, height: 393, inset: ISLAND, phone: true },
  { width: 1440, height: 900, inset: null, phone: false },
];
const sizeName = (s: (typeof SIZES)[number]) =>
  `${s.width}x${s.height}${s.inset ? "-island" : ""}`;
/** A player part of the way: every other fish, and the titles for it. */
const BOOK = Object.fromEntries(
  PLAZA_FISH.filter((_, i) => i % 2 === 0).map((f, i) => [f.id, 1 + (i % 9)]),
);
const HELD = PLAZA_FISH_TITLES.filter((x) => {
  const { n, max } = plazaFishGoalProgress(x.goal, BOOK);
  return n >= max;
}).map((x) => x.name);
const own = (name: string, i: number) => ({
  id: `00000000-0000-4000-8000-0000000000${10 + i}`,
  name,
  description: "",
  color: "#9fd8c4",
  active: true,
});

async function atPlaza(page: Page, size: (typeof SIZES)[number], lang = "en") {
  if (lang !== "en")
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  await page.addInitScript((owned) => {
    (window as any).__accountPatch = {
      title: "Pond Pal",
      titleColor: "#8fd07a",
      ownedTitles: owned,
    };
  }, HELD.map(own));
  const errors = await openPlaza(page);
  if (size.inset) await setInsets(page, size.inset);
  await page.evaluate(
    ([book, held]) => {
      const w = window as any;
      Object.assign(w.__plazaProgress, {
        fishBook: book,
        fishTitles: held,
        fishTitle: false,
        fishToday: 12,
        fishShards: 1,
      });
      w.__sock.fire("plaza-progress", structuredClone(w.__plazaProgress));
    },
    [BOOK, HELD] as const,
  );
  // The titles' toast, out of the pictures' way.
  await expect(page.locator("#toast")).not.toHaveClass(/show/);
  return errors;
}
async function openBook(page: Page) {
  await page.locator(".plaza-layer").focus();
  await page.keyboard.press("b");
  await expect(page.locator("#pz-fishbook")).toBeVisible();
  await settle(page);
}
/** What sticks out of its box or falls short of a finger, in the book. */
const problems = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [],
      panel = document
        .querySelector(".pz-fishbook-panel")!
        .getBoundingClientRect();
    const shown = (sel: string) =>
      [
        ...document.querySelectorAll<HTMLElement>(`.pz-fishbook-panel ${sel}`),
      ].filter((el) => el.offsetParent);
    for (const el of shown("button")) {
      const r = el.getBoundingClientRect(),
        what = el.textContent || el.getAttribute("aria-label");
      if (r.height < 43.5 || r.width < 43.5)
        out.push(`${what}: ${r.width.toFixed(1)}×${r.height.toFixed(1)}`);
      if (el.scrollWidth > el.clientWidth + 1) out.push(`${what}: words cut`);
      if (r.right > panel.right + 0.5 || r.left < panel.left - 0.5)
        out.push(`${what}: outside the panel`);
    }
    for (const el of shown(
      "header > b, header > span, .pz-fish, .pz-fishtitle, .what",
    ))
      if (el.scrollWidth > el.clientWidth + 1)
        out.push(`${el.textContent}: wider than its box`);
    // The rail never scrolls: every filter is in view.
    const rail = document.querySelector<HTMLElement>("#pz-fishbook-rail")!;
    for (const el of shown("#pz-fishbook-rail button"))
      if (el.getBoundingClientRect().bottom > panel.bottom + 0.5)
        out.push(`${el.textContent}: under the panel's foot`);
    if (!rail.hidden && rail.scrollHeight > rail.clientHeight + 1)
      out.push("the rail scrolls");
    return out;
  });

for (const size of SIZES)
  test(`the Fish book at ${sizeName(size)}: every fish, the rail, the titles`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage(),
        errors = await atPlaza(page, size),
        name = sizeName(size);
      await openBook(page);
      const tab = (id: string) => page.locator(`[data-ui-fishbook="${id}"]`);
      await expect(tab("fish")).toContainText(
        `${Object.keys(BOOK).length}/${PLAZA_FISH.length}`,
      );
      await expect(page.locator(".pz-fish")).toHaveCount(PLAZA_FISH.length);
      await expect(page.locator(".pz-fish.unknown")).toHaveCount(
        PLAZA_FISH.length - Object.keys(BOOK).length,
      );
      // The day's shards, of the most a day pays.
      await expect(page.locator("#pz-fishbook-shards")).toHaveText(
        `Shards today 1/${PLAZA_FISH_PRIZE.perDay.shard}`,
      );
      expect(await problems(page)).toEqual([]);
      await snap(page, info, `fish-book-${name}`);
      // Scrolled to its end, the last fish and the note are in view.
      const list = page.locator("#pz-fishbook-list");
      await list.evaluate((el) => (el.scrollTop = el.scrollHeight));
      await expect(page.locator(".pz-fish").last()).toBeInViewport();
      await expect(page.locator(".pz-fishbook-list .note")).toContainText("12");
      await snap(page, info, `fish-book-end-${name}`);
      // One rarity's fish, from the top.
      await page.click('[data-fb-filter="legendary"]');
      const legendary = PLAZA_FISH.filter((f) => f.rarity === "legendary");
      await expect(page.locator(".pz-fish")).toHaveCount(legendary.length);
      await expect(page.locator('[data-fb-filter="legendary"]')).toHaveText(
        `${PLAZA_FISH_RARITY.legendary.name}${legendary.filter((f) => BOOK[f.id]).length}/${legendary.length}`,
      );
      expect(await list.evaluate((el) => el.scrollTop)).toBe(0);
      await snap(page, info, `fish-book-legendary-${name}`);
      // The titles.
      await tab("titles").click();
      await expect(page.locator(".pz-fishtitle")).toHaveCount(
        PLAZA_FISH_TITLES.length,
      );
      await expect(tab("titles")).toContainText(
        `${HELD.length}/${PLAZA_FISH_TITLES.length}`,
      );
      await expect(page.locator(".pz-fishtitle .ui-btn")).toHaveCount(
        HELD.length,
      );
      expect(await problems(page)).toEqual([]);
      await snap(page, info, `fish-titles-${name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("wearing a title from the Fish book, and its keys", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  const errors = await atPlaza(page, SIZES[3]);
  await openBook(page);
  const tab = (id: string) => page.locator(`[data-ui-fishbook="${id}"]`);
  // Tab goes round the book's own controls; the arrows change its tab.
  await page.keyboard.press("Tab");
  expect(
    await page.evaluate(
      () => !!document.activeElement?.closest("#pz-fishbook"),
    ),
  ).toBe(true);
  await tab("fish").focus();
  await page.keyboard.press("ArrowRight");
  await expect(tab("titles")).toHaveAttribute("aria-selected", "true");
  await expect(tab("titles")).toBeFocused();
  const row = (id: string) => page.locator(`[data-title="${id}"] .ui-btn`);
  await expect(row("ten")).toHaveText("Wearing");
  await expect(row("ten")).toHaveAttribute("aria-pressed", "true");
  await expect(row("first")).toHaveText("Wear");
  // The server says yes: the account comes back wearing it.
  await page.evaluate(() => {
    const w = window as any,
      real = window.fetch;
    window.fetch = (input, init) => {
      const url = new URL(
        String((input as Request).url ?? input),
        location.href,
      );
      if (url.pathname !== "/api/account/title") return real(input, init);
      w.__worn = JSON.parse(String(init?.body)).titleId;
      w.__accountPatch = { ...w.__accountPatch, title: "First Nibble" };
      return Promise.resolve(
        new Response('{"ok":true}', {
          headers: { "Content-Type": "application/json" },
        }),
      );
    };
  });
  await row("first").focus();
  await page.keyboard.press("Space");
  await expect(page.locator("#toast")).toContainText("Title on");
  await expect(row("first")).toHaveText("Wearing");
  expect(await page.evaluate("__worn")).toBe(own("First Nibble", 0).id);
  await expect(row("ten")).toHaveText("Wear");
  await page.keyboard.press("Escape");
  await expect(page.locator("#pz-fishbook")).toBeHidden();
  expect(errors).toEqual([]);
});

/** A catch's card as the scene shows it, from the client's own module. */
async function catchWithPrize(
  page: Page,
  fish: string,
  first: boolean,
  prize: object,
) {
  await page.evaluate(
    async ([fish, first, prize]) => {
      const url = performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .find((n) => n.includes("/src/plaza/plaza-catch-card.ts"))!;
      const { createCatchCard } = await import(url);
      const w = window as any;
      w.__card?.clear();
      w.__late = [];
      w.__card = createCatchCard(
        document.getElementById("pz-catch")!,
        (s: string) => w.__late.push(s),
      );
      w.__card.show(fish, first, "a");
      w.__card.prize({ receipt: "a", ...(prize as object) }, false);
    },
    [PLAZA_FISH.find((f) => f.id === fish)!, first, prize] as const,
  );
  await settle(page);
}
const PRIZES = [
  ["xp", "teapot-hermit", false, { kind: "xp", amount: 15 }],
  ["coins", "boba-octopus", true, { kind: "coins", amount: 10 }],
  [
    "shard",
    "galaxy-dreamwhale",
    false,
    { kind: "shard", amount: 1, champion: "voltkit" },
  ],
] as const;

for (const size of [SIZES[0], SIZES[2], SIZES[3]])
  test(`a catch's prize on its card at ${sizeName(size)}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage(),
        errors = await atPlaza(page, size);
      await page.evaluate(() =>
        document.querySelector(".plaza-layer")!.classList.add("fishing"),
      );
      for (const [kind, fish, first, prize] of PRIZES) {
        await catchWithPrize(page, fish, first, prize);
        await expect(
          page.locator(`#pz-catch .prize[data-kind="${kind}"]`),
        ).toBeVisible();
        const b = (await page.locator(".pz-catch-card").boundingBox())!;
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width).toBeLessThanOrEqual(
          size.width - (size.inset?.right ?? 0),
        );
        // It stops at the action button's side of the screen, never on it.
        await snap(page, info, `catch-prize-${kind}-${sizeName(size)}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("a prize never shows before it is paid, waits for a leaping fish, and is said in words once its card is gone", async ({
  page,
}) => {
  const errors = await atPlaza(page, SIZES[3]);
  const coins = { kind: "coins", amount: 5 };
  await catchWithPrize(page, "ember-minnow", false, coins);
  const prize = page.locator("#pz-catch .prize");
  await expect(prize).toHaveCount(1);
  const say = (js: string) => page.evaluate(js);
  const minnow = JSON.stringify(PLAZA_FISH[0]);
  // Another catch's prize: not on this card.
  await say(`__card.show(${minnow}, false, "b")`);
  await expect(prize).toHaveCount(0);
  await say(`__card.prize({ receipt: "a", kind: "xp", amount: 10 }, false)`);
  await expect(prize).toHaveCount(0);
  expect(await say("__late")).toEqual(["Bonus: +10 XP"]);
  // It came while its fish was still leaping: on the card as it opens.
  await say(`__card.prize({ receipt: "c", kind: "xp", amount: 10 }, true)`);
  await expect(prize).toHaveCount(0);
  await say(`__card.show(${minnow}, false, "c")`);
  await expect(prize).toHaveText("Bonus: +10 XP");
  // It fades away on its own.
  await expect(page.locator("#pz-catch")).toBeHidden({ timeout: 10_000 });
  expect(errors).toEqual([]);
});

test("with Reduce motion on Low graphics, a shard is still there: it fades in, and nothing moves", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  const errors = await atPlaza(page, SIZES[3]);
  await expect(page.locator(".plaza-layer")).toHaveAttribute(
    "data-graphics",
    "low",
  );
  await catchWithPrize(page, "wishhorn-narwhal", false, PRIZES[2][3]);
  const prize = page.locator('#pz-catch .prize[data-kind="shard"]');
  await expect(prize).toBeVisible();
  expect(
    await prize.evaluate((el) => [
      getComputedStyle(el).animationName,
      getComputedStyle(el, "::after").content,
    ]),
  ).toEqual(["pz-prize-fade", "none"]);
  await snap(page, info, "catch-shard-low-reduced");
  expect(errors).toEqual([]);
});

for (const lang of ["vi", "es", "zh-Hans", "ja", "ko"] as const)
  test(`the Fish book and the shard's card in ${lang} at 667x375`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage(),
        errors = await atPlaza(page, SIZES[0], lang);
      await openBook(page);
      await expect(page.locator(".pz-fishbook-panel header > b")).toHaveText(
        MESSAGES[lang]["plaza.fish.book"],
      );
      expect(await problems(page)).toEqual([]);
      await expectMarksWhole(page, `fish book ${lang}`);
      await snap(page, info, `fish-book-${lang}`);
      await page.click('[data-ui-fishbook="titles"]');
      expect(await problems(page)).toEqual([]);
      await expectMarksWhole(page, `fish titles ${lang}`);
      await snap(page, info, `fish-titles-${lang}`);
      await page.click('[data-fb="close"]');
      await page.evaluate(() =>
        document.querySelector(".plaza-layer")!.classList.add("fishing"),
      );
      await catchWithPrize(page, "wishhorn-narwhal", true, PRIZES[2][3]);
      await snap(page, info, `catch-shard-${lang}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The hidden card keeps its last fish in the page. When two drawings of a
// fish shared their ids, the book's took the hidden one's gradients and lost
// its colors.
test("the fish just caught keeps its colors in the book", async ({
  page,
}, info) => {
  const errors = await atPlaza(page, SIZES[0]);
  const fish = PLAZA_FISH.find((f) => BOOK[f.id])!;
  await catchWithPrize(page, fish.id, false, PRIZES[0][3]);
  await expect(page.locator("#pz-catch")).toBeHidden({ timeout: 10_000 });
  await openBook(page);
  await settle(page);
  const ids = await page.evaluate(
    (id) =>
      [...document.querySelectorAll(`[id^="pzf-${id}-"]`)].map((el) => el.id),
    fish.id,
  );
  // Both drawings are there, and share no id.
  await expect(page.locator("#pz-catch svg").first()).toBeAttached();
  await expect(
    page.locator(`#pz-fishbook-list [data-fish="${fish.id}"] svg`),
  ).toBeVisible();
  expect(ids.length).toBeGreaterThan(0);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  await snap(page, info, "book-after-a-catch");
  expect(errors).toEqual([]);
});

// Every fish is whole in its picture: no fin, foot or outline on the edge
// (Teapot Hermit's feet were cut flat, 26 Dec). In colour and as a shadow.
test("no fish is cut at its picture's edge", async ({ page }) => {
  const drawings = PLAZA_FISH.flatMap((f) =>
    [true, false].map((known) => [
      `${f.id}${known ? "" : " (shadow)"}`,
      fishArt(f, known),
    ]),
  );
  const cut = await page.evaluate(async (drawings) => {
    const w = 640,
      h = 400,
      cut: string[] = [];
    for (const [name, svg] of drawings) {
      const img = new Image();
      img.src =
        "data:image/svg+xml," +
        encodeURIComponent(
          svg.replace(
            "<svg ",
            `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `,
          ),
        );
      await img.decode();
      const g = Object.assign(document.createElement("canvas"), {
        width: w,
        height: h,
      }).getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, 0, 0, w, h);
      // The outer 4 px of 640 (half a pixel on a card) hold nothing solid.
      const solid = [
        [0, 0, w, 4],
        [0, h - 4, w, 4],
        [0, 0, 4, h],
        [w - 4, 0, 4, h],
      ].some(([x, y, bw, bh]) => {
        const d = g.getImageData(x, y, bw, bh).data;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 100) return true;
        return false;
      });
      if (solid) cut.push(name);
    }
    return cut;
  }, drawings);
  expect(cut).toEqual([]);
});
