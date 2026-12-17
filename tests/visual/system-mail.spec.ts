import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { openHub, settle, skipTour, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The chat's System tab (docs/system-mail.md; chat/mailbox-view.ts): mail
// from the team in English, Spanish and Vietnamese, on the small phones
// held sideways, with the Dynamic Island, and on a desktop. The badge
// counts unread mail and gifts waiting; CLAIM is a finger tall; the team's
// words are shown as written; claiming opens the reward reveal.
const LANGS: Locale[] = ["en", "es", "vi"];
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const TITLE = "33333333-3333-4333-8333-333333333333";

/** The team's words: English, and its own for Spanish and Vietnamese
 *  (the notice below has English only: every language reads it). */
const WORDS: Record<string, { title: string; body: string }> = {
  en: {
    title: "Sorry for the long maintenance!",
    body: "Servers are back. Thanks for waiting: a little something for your trouble. <b>not bold</b>",
  },
  es: {
    title: "¡Perdón por el mantenimiento!",
    body: "Ya volvimos. Gracias por esperar: un regalito por la molestia. <b>not bold</b>",
  },
  vi: {
    title: "Xin lỗi vì bảo trì lâu nha!",
    body: "Máy chủ đã hoạt động lại. Cảm ơn bạn đã chờ: có chút quà nhỏ gửi bạn. <b>not bold</b>",
  },
};

/** The mail routes, faked in the page (wrapping the harness's fetch). */
async function fakeMail(page: Page, lang: string) {
  await page.evaluate(
    ({ words, TITLE }) => {
      const w = window as any;
      const at = (hours: number) =>
        new Date(Date.now() + hours * 3_600_000).toISOString();
      w.__mailState = {
        claims: 0,
        reads: [] as number[][],
        mail: [
          {
            id: 4,
            title: words.en.title,
            body: words.en.body,
            translations: { es: words.es, vi: words.vi },
            gift: {
              coins: 500,
              shards: { champion: "pangrove", amount: 120 },
              items: [{ id: "candy-frame", name: "Candy Frame", owned: true }],
              titles: [{ id: TITLE, name: "Patient Hero", color: "#ffd65b" }],
            },
            createdAt: at(-2),
            expiresAt: at(70),
            ended: false,
            read: false,
            claimedAt: null,
            given: null,
          },
          {
            id: 3,
            title: "Season 3 starts Friday",
            body: "New courts, new titles.",
            gift: null,
            createdAt: at(-30),
            expiresAt: at(5),
            ended: false,
            read: false,
            claimedAt: null,
            given: null,
          },
          {
            id: 2,
            title: "Welcome gift",
            body: "Thanks for playing!",
            gift: { coins: 200 },
            createdAt: at(-90),
            expiresAt: at(400),
            ended: false,
            read: true,
            claimedAt: at(-80),
            given: null,
          },
          {
            id: 1,
            title: "Halloween treats",
            body: "Boo!",
            gift: { coins: 300 },
            createdAt: at(-400),
            expiresAt: at(-200),
            ended: false,
            read: true,
            claimedAt: null,
            given: null,
          },
        ],
      };
      const state = w.__mailState;
      const reply = (body: unknown, status = 200) =>
        new Response(JSON.stringify(body), {
          status,
          headers: { "Content-Type": "application/json" },
        });
      const fetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const url = new URL(
          String(input instanceof Request ? input.url : input),
          location.href,
        );
        const body = init?.body ? JSON.parse(String(init.body)) : undefined;
        if (url.pathname === "/api/mail")
          return reply({ now: new Date().toISOString(), mail: state.mail });
        if (url.pathname === "/api/mail/read") {
          state.reads.push(body.ids);
          for (const m of state.mail)
            if (body.ids.includes(m.id)) m.read = true;
          return reply({ ok: true });
        }
        if (url.pathname === "/api/mail/claim") {
          state.claims++;
          const m = state.mail.find((x: any) => x.id === body.id);
          if (m.claimedAt)
            return reply({ error: "You already claimed this gift." }, 400);
          m.claimedAt = new Date().toISOString();
          return reply({
            coins: 500,
            shards: { champion: "pangrove", amount: 120 },
            items: [],
            titles: [{ id: TITLE, name: "Patient Hero", color: "#ffd65b" }],
            alreadyOwned: ["Candy Frame"],
          });
        }
        return fetch(input, init);
      };
      // The server says mail came: the game loads it.
      w.__sock.fire("mail");
    },
    { words: WORDS, TITLE },
  );
}

async function start(page: Page, lang: Locale, size: Size) {
  await skipTour(page);
  await page.addInitScript((id) => {
    localStorage.setItem("ea-locale", id);
  }, lang);
  const errors = await openHub(page);
  if (size.island) await setInsets(page, ISLAND);
  await fakeMail(page, lang);
  return errors;
}

for (const lang of LANGS)
  for (const size of SIZES)
    test(`the System tab in ${lang} at ${label(size)}`, async ({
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
        const errors = await start(page, lang, size);
        // Two to see: the unread gift and the unread notice.
        await expect(page.locator("#chat-button .chat-unread")).toHaveText("2");
        await page.locator("#chat-button").click();
        const tab = page.locator('.chat-tab[data-chat-tab="system"]');
        await expect(tab).toBeVisible();
        await tab.click();
        await expect(tab).toHaveAttribute("aria-selected", "true");
        const rows = page.locator(".chat-mail .mail-row");
        await expect(rows).toHaveCount(4);
        // Nothing is read until its row is opened; unread rows wear the mark.
        await expect(
          page.locator(".chat-mail .mail-row.is-unread"),
        ).toHaveCount(2);
        const gift = rows.nth(0);
        await expect(gift).toHaveAttribute("data-state", "claimable");
        await expect(rows.nth(1)).toHaveAttribute("data-state", "notice");
        await expect(rows.nth(2)).toHaveAttribute("data-state", "claimed");
        await expect(rows.nth(3)).toHaveAttribute("data-state", "expired");
        await expect(rows.nth(3).locator(".mail-claim")).toHaveCount(0);
        await expect(gift.locator(".mail-gift-owned")).toHaveCount(1);
        await settle(page);
        await snap(page, info, `system-mail-unread-${lang}-${label(size)}`);
        // The player's language, or the English where none was written.
        await expect(gift.locator(".mail-title")).toHaveText(WORDS[lang].title);
        await expect(rows.nth(1).locator(".mail-title")).toHaveText(
          "Season 3 starts Friday",
        );
        // The team's words as written, never markup. Opening reads it, on
        // the server; the gift still counts on the button until claimed.
        await gift.locator(".mail-head").click();
        await expect(gift.locator(".mail-body")).toBeVisible();
        await expect
          .poll(() => page.evaluate(() => (window as any).__mailState.reads))
          .toEqual([[4]]);
        await page.locator(".chat-close").click();
        await expect(page.locator("#chat-button .chat-unread")).toHaveText("2");
        await page.locator("#chat-button").click();
        await expect(gift.locator(".mail-body")).toBeVisible();
        await expect(gift.locator(".mail-body b")).toHaveCount(0);
        await expect(gift.locator(".mail-body")).toContainText(
          "<b>not bold</b>",
        );
        // CLAIM: a finger tall, inside the drawer, its words on one line.
        await settle(page);
        const claim = await gift.locator(".mail-claim").boundingBox();
        const drawer = await page.locator("#chat-drawer").boundingBox();
        expect(claim!.height).toBeGreaterThanOrEqual(44);
        expect(claim!.x + claim!.width).toBeLessThanOrEqual(
          drawer!.x + drawer!.width + 0.5,
        );
        // Its label's rendered lines (distinct line tops of its text).
        const lines = await gift.locator(".mail-claim span").evaluate((e) => {
          const range = document.createRange();
          range.selectNodeContents(e);
          return new Set(
            [...range.getClientRects()].map((r) => Math.round(r.top)),
          ).size;
        });
        expect(lines).toBeLessThanOrEqual(1);
        // The tab row: System whole inside it.
        const [tabBox, rowBox] = await Promise.all([
          tab.boundingBox(),
          page.locator(".chat-tabs").boundingBox(),
        ]);
        expect(tabBox!.x).toBeGreaterThanOrEqual(rowBox!.x - 0.5);
        expect(tabBox!.x + tabBox!.width).toBeLessThanOrEqual(
          rowBox!.x + rowBox!.width + 0.5,
        );
        expect(tabBox!.height).toBeGreaterThanOrEqual(36);
        expect(
          await layoutProblems(page, {
            phone: size.phone,
            inset: size.island ? ISLAND : undefined,
          }),
        ).toEqual([]);
        await expectMarksWhole(page, `system-mail-${lang}-${label(size)}`);
        await snap(page, info, `system-mail-${lang}-${label(size)}`);
        // Claim: the reward reveal shows what came, then the row says so.
        if (size.width === 844) {
          await gift.locator(".mail-claim").click();
          const reveal = page.locator("#reward-reveal");
          await expect(reveal).toBeVisible();
          await expect(reveal.locator(".reveal-card")).toHaveAttribute(
            "data-slot",
            "coins",
          );
          await settle(page);
          await snap(page, info, `system-mail-reveal-${lang}-${label(size)}`);
          // The Void Shards card: the gem, its amount and its champion.
          await reveal.locator(".reveal-next").click();
          await expect(reveal.locator(".reveal-card")).toHaveAttribute(
            "data-slot",
            "shards",
          );
          await expect(reveal.locator(".reveal-name")).toContainText(
            "Pangrove",
          );
          await settle(page);
          await snap(page, info, `system-mail-shards-${lang}-${label(size)}`);
          for (let i = 0; i < 2; i++)
            await reveal.locator(".reveal-next").click();
          await expect(reveal).toHaveCount(0);
          expect(
            await page.evaluate(() => (window as any).__mailState.claims),
          ).toBe(1);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
