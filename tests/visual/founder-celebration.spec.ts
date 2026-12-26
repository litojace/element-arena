import { expect, test, type Locator, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { fakeStore, founderServer } from "./founder-fakes";
import { openLobby, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { shopServer } from "./shop-server";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The Founder pack's thank-you (iap/founder-celebration.ts; owner, 16 Dec:
// after buying it nothing celebrated): the reward reveal's cards, all four
// at once (coins, frame, aura, title), under a heading and a thank-you, with
// a gold Equip all beside Later. Equip all wears the frame and the aura
// (/api/raids/equip) and the title (/api/account/title). Only for a pack
// new to the account: a restore the server had already counted shows none.
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 932, height: 430, phone: true, island: false },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const FOUNDER_TITLE = {
  id: "33333333-3333-4333-8333-333333333333",
  name: "Founder",
  description: "",
  color: "#8c9bff",
  active: true,
};

/**
 * The server's side the harness lacks, outermost over its fake API: a new
 * grant puts the Founder title on the account (or, with __founderDuplicate,
 * answers as for a receipt already counted), and wearing a title is
 * recorded in __titleCalls and shown on the account.
 */
async function founderAccount(page: Page) {
  await page.evaluate((founderTitle) => {
    const w = window as any;
    w.__titleCalls = [];
    const fetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = String(input instanceof Request ? input.url : input);
      const path = new URL(url, location.href).pathname;
      const json = (body: unknown) =>
        new Response(JSON.stringify(body), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      if (/^\/api\/founder\/(apple|google)$/.test(path)) {
        const answer = await fetch(input, init);
        if (w.__founderDuplicate)
          return json({ owned: true, duplicate: true, balance: 7340 });
        w.__accountPatch = {
          ...w.__accountPatch,
          ownedTitles: [
            {
              id: "22222222-2222-4222-8222-222222222221",
              name: "Cragbreaker",
              description: "",
              color: "#d9b98a",
              active: true,
            },
            founderTitle,
          ],
        };
        return answer;
      }
      if (path === "/api/account/title") {
        const { titleId } = JSON.parse(String(init?.body ?? "{}"));
        w.__titleCalls.push(titleId);
        w.__accountPatch = {
          ...w.__accountPatch,
          title: founderTitle.name,
          titleColor: founderTitle.color,
        };
        return json({ ok: true });
      }
      return fetch(input, init);
    };
  }, FOUNDER_TITLE);
}

async function openShop(page: Page, size: Size, lang: Locale) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await fakeStore(page);
  await founderServer(page);
  await shopServer(page, {});
  const errors = await openLobby(page);
  await founderAccount(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".fit-room .founder-card")).toBeVisible();
  return errors;
}

/**
 * The thank-you's own layout: the Shop under its backdrop can't be reached
 * while it is open, so it is hidden while the dialog is measured.
 */
async function packLayoutProblems(
  page: Page,
  o: Parameters<typeof layoutProblems>[1],
) {
  const under = page.locator(".fit-room");
  await under.evaluate((e) => ((e as HTMLElement).style.visibility = "hidden"));
  try {
    return await layoutProblems(page, o);
  } finally {
    await under.evaluate((e) => ((e as HTMLElement).style.visibility = ""));
  }
}

/**
 * The four cards line up: each type label on one line, inside its card,
 * and the pictures and names on the same rows.
 */
function rowProblems(pack: Locator) {
  return pack.evaluate((root) => {
    const out: string[] = [];
    const cards = [...root.querySelectorAll(".reveal-card")];
    const top = (card: Element, sel: string) =>
      card.querySelector(sel)!.getBoundingClientRect();
    for (const card of cards) {
      const slot = card.querySelector(".reveal-slot")!;
      const r = slot.getBoundingClientRect();
      const lh = parseFloat(getComputedStyle(slot).lineHeight);
      if (r.height > lh * 1.5 + 4)
        out.push(`"${slot.textContent}" on two lines`);
      const face = card.getBoundingClientRect();
      if (r.left < face.left || r.right > face.right)
        out.push(`"${slot.textContent}" wider than its card`);
    }
    for (const sel of [".reveal-art", ".reveal-name"]) {
      const tops = cards.map((c) => top(c, sel).top);
      if (Math.max(...tops) - Math.min(...tops) > 1)
        out.push(`${sel} rows ${tops.map((t) => t.toFixed(0)).join(", ")}`);
    }
    return out;
  });
}

/**
 * The title's hearts: their size against the letters', and how far their
 * middle is from the letters' middle (both in em of the words).
 */
function heartFit(card: Locator) {
  return card.evaluate((c) => {
    const words = c.querySelector(".title-tag > span")!;
    const em = parseFloat(getComputedStyle(words).fontSize);
    const range = document.createRange();
    range.selectNodeContents(words);
    const lines = [...range.getClientRects()];
    return [...c.querySelectorAll(".title-tag > .title-heart")].map((h, n) => {
      const r = h.getBoundingClientRect();
      // The line the heart sits on: the first for the first heart, the
      // last for the last.
      const line = n === 0 ? lines[0] : lines[lines.length - 1];
      return {
        size: r.height / em,
        offset: (r.top + r.height / 2 - (line.top + line.height / 2)) / em,
      };
    });
  });
}

/**
 * Each card is a solid panel (owner, 16 Dec: the backdrop's rays showed
 * inside the cards): pixels inside each card, in its padding beside the
 * words and the picture, are the panel's own colour. Read from a
 * screenshot, so whatever paints over the panel (another card's light)
 * counts.
 */
async function panelLeaks(page: Page, pack: Locator) {
  const spots = await pack.evaluate((root) =>
    [...root.querySelectorAll(".reveal-front")].map((face) => {
      const r = face.getBoundingClientRect();
      const ink = getComputedStyle(face).backgroundColor;
      // In from the 3 px border, inside the padding: both sides, at the
      // top, the middle and the foot.
      const xs = [r.left + 5, r.right - 6];
      const ys = [0.12, 0.5, 0.9].map((f) => r.top + r.height * f);
      return { ink, at: xs.flatMap((x) => ys.map((y) => [x, y])) };
    }),
  );
  const shot = (await page.screenshot({ animations: "disabled" })).toString(
    "base64",
  );
  return page.evaluate(
    async ({ shot, spots }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${shot}`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      const scale = img.width / innerWidth;
      // The panel's colour as the page paints it (oklch resolved).
      const probe = document.createElement("canvas").getContext("2d")!;
      const rgb = (css: string) => {
        probe.fillStyle = css;
        probe.fillRect(0, 0, 1, 1);
        return [...probe.getImageData(0, 0, 1, 1).data.slice(0, 3)];
      };
      const out: string[] = [];
      spots.forEach(({ ink, at }, card) => {
        const want = rgb(ink);
        for (const [x, y] of at) {
          const d = g.getImageData(
            Math.round(x * scale),
            Math.round(y * scale),
            1,
            1,
          ).data;
          const off = Math.max(...want.map((v, i) => Math.abs(v - d[i])));
          if (off > 6)
            out.push(
              `card ${card} at ${x.toFixed(0)},${y.toFixed(0)}: rgb(${d[0]},${d[1]},${d[2]}) not the panel's rgb(${want.join(",")})`,
            );
        }
      });
      return out;
    },
    { shot, spots },
  );
}

/**
 * Nothing from the screen under the thank-you reads through its backdrop
 * (LEAD's review, 16 Dec: the Shop card's "Founder pack unlocked!" and
 * "Yours!" showed beside Later): the band of the buttons and the hint,
 * shot with the Shop under it and again with the Shop hidden, is the same
 * picture. Returns the largest difference of a colour channel, 0-255.
 */
async function showsThrough(page: Page, pack: Locator) {
  const band = await pack.evaluate((root) => {
    const a = root.querySelector(".reveal-actions")!.getBoundingClientRect();
    const h = root.querySelector(".reveal-hint")!.getBoundingClientRect();
    return {
      x: 0,
      y: Math.max(0, a.top - 4),
      width: innerWidth,
      height: Math.min(innerHeight, h.bottom + 4) - Math.max(0, a.top - 4),
    };
  });
  const shot = async () =>
    (await page.screenshot({ clip: band, animations: "disabled" })).toString(
      "base64",
    );
  const under = page.locator(".fit-room");
  const withShop = await shot();
  await under.evaluate((e) => ((e as HTMLElement).style.visibility = "hidden"));
  const without = await shot();
  await under.evaluate((e) => ((e as HTMLElement).style.visibility = ""));
  return page.evaluate(
    async ([a, b]) => {
      const pixels = async (png: string) => {
        const img = new Image();
        img.src = `data:image/png;base64,${png}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const [p, q] = await Promise.all([pixels(a), pixels(b)]);
      let most = 0;
      for (let i = 0; i < p.length; i++)
        if (i % 4 !== 3) most = Math.max(most, Math.abs(p[i] - q[i]));
      return most;
    },
    [withShop, without],
  );
}

/** Buttons one size, 44 px tall, labels on one line (rule 5). */
async function buttonProblems(buttons: Locator[]) {
  const out: string[] = [];
  const boxes = await Promise.all(buttons.map((b) => b.boundingBox()));
  for (const [i, b] of boxes.entries()) {
    if (!b) continue;
    if (b.height < 44) out.push(`button ${i} ${b.height.toFixed(1)} px tall`);
    if (Math.abs(b.height - boxes[0]!.height) > 1)
      out.push(`button ${i} not as tall as its neighbour`);
    if (Math.abs(b.width - boxes[0]!.width) > 1)
      out.push(`button ${i} not as wide as its neighbour`);
  }
  for (const btn of buttons) {
    // Lines of its words: the distinct tops of its text's line boxes.
    const lines = await btn.evaluate((e) => {
      const tops: number[] = [];
      const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects())
          if (!tops.some((top) => Math.abs(top - r.top) < 4)) tops.push(r.top);
      }
      return tops.length;
    });
    if (lines !== 1) out.push(`"${await btn.innerText()}" on ${lines} lines`);
  }
  return out;
}

/** At least 1.1 em of gold each side of the label (CLAUDE.md, rule 5). */
function goldRoom(button: Locator) {
  return button.evaluate((e) => {
    const span = e.querySelector("span")!.getBoundingClientRect();
    const icon = e.querySelector("svg")?.getBoundingClientRect();
    const outer = e.getBoundingClientRect();
    const em = parseFloat(getComputedStyle(e).fontSize);
    const left = (icon ? icon.left : span.left) - outer.left;
    return { left: left / em, right: (outer.right - span.right) / em };
  });
}

const RUNS: [Locale, Size][] = [
  ["en", SIZES[1]],
  ["en", SIZES[2]],
  ["en", SIZES[3]],
  ["en", SIZES[4]],
  ["es", SIZES[0]],
  ["vi", SIZES[0]],
];
for (const [lang, size] of RUNS)
  test(`buying the Founder pack celebrates it, and Equip all wears it (${lang} at ${label(size)})`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openShop(page, size, lang);
      await page.locator(".founder-card [data-founder-buy]").click();
      const pack = page.locator("#reward-reveal.is-pack");
      await expect(pack).toBeVisible();
      // Coins, frame, aura and title, every one turned over.
      const cards = pack.locator(".reveal-card");
      await expect(cards).toHaveCount(4);
      await expect(pack.locator(".reveal-card.is-flipped")).toHaveCount(4);
      await expect(cards.nth(0)).toHaveAttribute("data-slot", "coins");
      await expect(cards.nth(0).locator(".reveal-name")).toContainText("6,000");
      for (const [i, slot] of ["frame", "aura", "title"].entries())
        await expect(cards.nth(i + 1)).toHaveAttribute("data-slot", slot);
      // The stagger has played (the last card waits 0.45 s, then 0.7 s).
      await page.waitForTimeout(1600);
      await settle(page);
      // Every card whole on screen, side by side.
      const view = { w: size.width, h: size.height };
      for (const card of await cards.all()) {
        const b = (await card.boundingBox())!;
        expect(b.y).toBeGreaterThanOrEqual(0);
        expect(b.y + b.height).toBeLessThanOrEqual(view.h);
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width).toBeLessThanOrEqual(view.w);
        expect(b.height, "a card tall enough to read").toBeGreaterThan(120);
      }
      const wear = pack.locator(".reveal-wear");
      const later = pack.locator(".reveal-next");
      // The pieces as worn: your portrait in the frame, your fighter on
      // the aura (LEAD's review, 16 Dec: not empty pictures).
      await expect(
        cards.nth(1).locator(".portrait-frame .portrait-disc svg"),
      ).toHaveCount(1);
      await expect(
        cards.nth(2).locator(".reveal-worn-fighter svg[data-fighter]"),
      ).toHaveCount(1);
      // Every piece has its rarity, the title too; the coins have none.
      for (const i of [1, 2, 3])
        await expect(cards.nth(i).locator(".tier-chip")).toHaveText(
          MESSAGES[lang]["fighters.rarity.legendary"],
          { ignoreCase: true },
        );
      await expect(cards.nth(0).locator(".tier-chip")).toHaveCount(0);
      expect(await rowProblems(pack)).toEqual([]);
      expect(await panelLeaks(page, pack)).toEqual([]);
      // The card under it adds no note (the thank-you says it), and
      // nothing under the backdrop reads through.
      await expect(page.locator(".founder-card .founder-note")).toHaveCount(0);
      expect(
        await showsThrough(page, pack),
        "Shop through the backdrop",
      ).toBeLessThanOrEqual(4);
      // The hearts round the title as big beside its letters on every
      // screen, and on the letters' middle (LEAD's review: dots on the
      // baseline at 1440×900).
      const hearts = await heartFit(cards.nth(3));
      expect(hearts).toHaveLength(2);
      for (const h of hearts) {
        expect(h.size, "heart size (em)").toBeGreaterThanOrEqual(0.5);
        expect(h.size, "heart size (em)").toBeLessThanOrEqual(0.75);
        expect(
          Math.abs(h.offset),
          "heart off the letters' middle (em)",
        ).toBeLessThanOrEqual(0.15);
      }
      // On a large screen it grows (LEAD's review: 8 px words at 1440).
      if (!size.phone) {
        const px = await cards
          .nth(1)
          .locator(".reveal-name")
          .evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
        expect(px, "a card's name on a desktop").toBeGreaterThanOrEqual(20);
        const row = (await pack.locator(".reveal-row").boundingBox())!;
        expect(row.height / size.height).toBeGreaterThanOrEqual(0.4);
      }
      // The heading, the buttons and the hint on screen too.
      for (const part of [
        pack.locator(".reveal-heading"),
        wear,
        later,
        pack.locator(".reveal-hint"),
      ]) {
        const b = (await part.boundingBox())!;
        expect(b.y, "on screen").toBeGreaterThanOrEqual(0);
        expect(b.y + b.height, "on screen").toBeLessThanOrEqual(view.h);
      }
      await expect(wear).toHaveClass(/primary/);
      await expect(later).toHaveClass(/secondary/);
      expect(await buttonProblems([wear, later])).toEqual([]);
      const room = await goldRoom(wear);
      expect(room.left).toBeGreaterThanOrEqual(1.05);
      expect(room.right).toBeGreaterThanOrEqual(1.05);
      expect(
        await packLayoutProblems(page, {
          inset: size.island ? ISLAND : undefined,
          phone: size.phone,
        }),
      ).toEqual([]);
      await expectMarksWhole(page, `founder-thanks-${lang}-${label(size)}`);
      await snap(page, info, `founder-thanks-${lang}-${label(size)}`);
      // Equip all: the frame, the aura, then the title.
      await wear.click();
      await expect(wear).toBeDisabled();
      await expect(later).toHaveClass(/primary/);
      const looks = await page.evaluate(() =>
        (window as any).__shop.calls.filter((c: unknown[]) => c[0] === "look"),
      );
      expect(looks).toEqual([
        ["look", { slot: "frame", item: "founder-frame" }],
        ["look", { slot: "aura", item: "founder-aura" }],
      ]);
      expect(await page.evaluate(() => (window as any).__titleCalls)).toEqual([
        FOUNDER_TITLE.id,
      ]);
      await settle(page);
      await snap(page, info, `founder-thanks-${lang}-equipped-${label(size)}`);
      await later.click();
      await expect(page.locator("#reward-reveal")).toHaveCount(0);
      // Back to the Lobby, dressed: the frame round the portrait, the aura.
      await page.keyboard.press("Escape");
      await expect(page.locator(".fit-room")).toBeHidden();
      await page.waitForTimeout(800);
      await settle(page);
      await snap(page, info, `founder-thanks-${lang}-lobby-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("Later closes it and wears nothing", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
  });
  try {
    const page = await context.newPage();
    await openShop(page, SIZES[1], "en");
    await page.locator(".founder-card [data-founder-buy]").click();
    const pack = page.locator("#reward-reveal.is-pack");
    await expect(pack).toBeVisible();
    await pack.locator(".reveal-next").click();
    await expect(page.locator("#reward-reveal")).toHaveCount(0);
    await expect(page.locator(".founder-card .founder-owned")).toBeVisible();
    const looks = await page.evaluate(() =>
      (window as any).__shop.calls.filter((c: unknown[]) => c[0] === "look"),
    );
    expect(looks).toEqual([]);
    expect(await page.evaluate(() => (window as any).__titleCalls)).toEqual([]);
  } finally {
    await context.close();
  }
});

test("a restore the server had already counted: no thank-you", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
  });
  try {
    const page = await context.newPage();
    await openShop(page, SIZES[1], "en");
    await page.evaluate(() => {
      const w = window as any;
      w.__founderDuplicate = true;
      w.__storeFake.restore = async () => [
        {
          store: "apple",
          productId: "com.litojace.elementarena.founder",
          transactionId: "2000000001",
          jws: "h.p.s",
        },
      ];
    });
    await page.locator(".founder-card [data-founder-restore]").click();
    await expect(page.locator(".founder-card .founder-owned")).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator("#reward-reveal")).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test("with Reduce motion every card lands at once, still", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await openShop(page, SIZES[1], "en");
    await page.locator(".founder-card [data-founder-buy]").click();
    const pack = page.locator("#reward-reveal.is-pack");
    await expect(pack.locator(".reveal-card.is-flipped")).toHaveCount(4);
    const moving = await page.evaluate(() => {
      const faces = [
        ...document.querySelectorAll("#reward-reveal .reveal-face"),
      ];
      return faces.filter((e) =>
        getComputedStyle(e)
          .transitionDuration.split(",")
          .some((d) => parseFloat(d) > 0),
      ).length;
    });
    expect(moving, "elements still turning").toBe(0);
  } finally {
    await context.close();
  }
});
