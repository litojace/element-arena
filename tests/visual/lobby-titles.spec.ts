import { expect, test, type Page } from "@playwright/test";
import { expectMarksWhole } from "./marks-cut";
import { openLobby, settle, skipTour, snap } from "./helpers";

// Titles on the Lobby's stage (owner, 2 Jan 2027): under each name, whole,
// between two icons; the rank's badge before the name. Alone, the title
// stands under the fighter's name and the badge on your player card.
const SIZES = [
  { name: "667", width: 667, height: 375 },
  { name: "852", width: 852, height: 393 },
  { name: "desktop", width: 1440, height: 900 },
];
const ME = "11111111-1111-4111-8111-111111111111";
type Worn = { title?: string; titleColor?: string; rank?: string };
const ROWS: Record<string, (Worn & { name: string })[]> = {
  ordinary: [
    { name: "tester", title: "Lone Current", titleColor: "#4fb3ff" },
    { name: "Mina", title: "Cragbreaker", rank: "Spark II" },
    { name: "KaiStorm", rank: "Flare III" },
    { name: "Rae", title: "Founder", titleColor: "#8c9bff", rank: "Legend I" },
  ],
  // The longest names and titles there are.
  long: [
    { name: "tester", title: "International Grandmaster" },
    { name: "WWWWWWWWWWWWWWWWWWWW", title: "Stormbreaker of the Spire" },
    { name: "Nguyễn Ỗ Ắ Hoàng Mỹ", title: "Mountain Conqueror" },
    { name: "MOMOMOMOMOMOMOMOMOMO", title: "Legendary Grandmaster" },
  ],
};
const FIGHTERS = ["voltkit", "lumoth", "astrabun", "mossloth"];

async function open(page: Page, lang: string, title: string | null) {
  await skipTour(page);
  await page.addInitScript(
    ([lang, title]) => {
      localStorage.setItem("ea-locale", lang!);
      (window as any).__dens = { den: "beach", owned: ["beach"] };
      (window as any).__accountPatch = { title, titleColor: null };
      (window as any).__progress = {
        matches: 62,
        wins: 36,
        fighters: {},
        achievements: [],
        season: { id: "2026-11", matches: 0, wins: 0 },
        rating: {
          rating: 1110,
          matches: 30,
          peak: 1110,
          rank: "Flare III",
          placementLeft: 0,
          shield: false,
        },
      };
    },
    [lang, title],
  );
  return openLobby(page);
}
async function party(page: Page, row: (Worn & { name: string })[]) {
  await page.evaluate(
    ([me, members]) =>
      (window as any).__sock.fire("party", {
        code: "PARTY9",
        leader: me,
        members,
      }),
    [
      ME,
      row.map((m, i) => ({
        ...m,
        id: i
          ? `3333333${i}-3333-4333-8333-333333333333`
          : "11111111-1111-4111-8111-111111111111",
        character: FIGHTERS[i],
      })),
    ] as const,
  );
  await expect(page.locator(".lobby-member-art.is-ready")).toHaveCount(3);
  await settle(page);
}
/** What the captions run into, and what of them is cut, in words. */
const problems = (page: Page) =>
  page.evaluate(() => {
    const box = (e: Element) => e.getBoundingClientRect(),
      seen = (e: Element) => box(e).width > 0,
      all = (s: string) =>
        [...document.querySelectorAll<HTMLElement>(s)].filter(seen),
      meet = (a: DOMRect, b: DOMRect) =>
        Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 &&
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5,
      own = all(".lobby-layer :is(.title-tag, .seat-name)"),
      others = all(
        "#lobby-play, #lobby-party-bar, #lobby-journey, #lobby-invite .lobby-slot, .lobby-rail, .lobby-step, .lobby-name h2",
      ),
      out: string[] = [];
    own.forEach((a, i) => {
      for (const b of [...own.slice(i + 1), ...others])
        if (meet(box(a), box(b)))
          out.push(`"${a.textContent}" meets "${b.textContent?.trim()}"`);
      const r = box(a);
      if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight)
        out.push(`"${a.textContent}" leaves the screen`);
      if (!a.matches(".title-tag")) return;
      if (parseFloat(getComputedStyle(a).fontSize) < 9)
        out.push(`"${a.textContent}" is under 9 px`);
      const rich = /legendary|mythic/.test(a.dataset.tier!);
      if (a.querySelectorAll(".title-badge").length !== (rich ? 2 : 0))
        out.push(`"${a.textContent}" has the wrong icons for its tier`);
      const place = a.closest("figcaption");
      if (place && r.width > box(place).width + 0.5)
        out.push(`"${a.textContent}" is wider than its fighter's place`);
      if (!rich) return;
      // Both stand beside the words, never under them.
      const [l, e] = [...a.querySelectorAll(".title-badge")].map(box),
        words = box(a.querySelector(":scope > span")!);
      if (l.right > words.left || e.left < words.right)
        out.push(`"${a.textContent}" has an icon out of its place`);
    });
    return out;
  });

for (const size of SIZES)
  for (const lang of ["en", "vi", "es"])
    test(`titles in the Lobby at ${size.name}, ${lang}`, async ({
      browser,
    }, info) => {
      test.setTimeout(240_000);
      const phone = size.name !== "desktop";
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
        deviceScaleFactor: 3,
      });
      try {
        const page = await context.newPage();
        const errors = await open(page, lang, "International Grandmaster");
        await settle(page);
        const worn = page.locator("#lobby-worn-title .title-tag");
        await expect(worn).toBeVisible();
        // The sign on the fighter's plate, the badge on your card.
        await expect(page.locator("#lobby-fighter-element svg")).toBeVisible();
        await expect(
          page.locator("#account-profile .card-rank svg"),
        ).toBeVisible();
        await snap(page, info, `lobby-titles-${size.name}-${lang}-alone`);
        expect(await problems(page)).toEqual([]);
        await expectMarksWhole(page, `lobby-title-${lang}-${size.name}`);
        for (const [kind, row] of Object.entries(ROWS)) {
          await party(page, row);
          await snap(page, info, `lobby-titles-${size.name}-${lang}-${kind}`);
          expect(await problems(page), kind).toEqual([]);
          // A badge for everyone with a rank, yours from your own rating.
          await expect(page.locator(".seat-name .rank-badge")).toHaveCount(
            1 + row.filter((m) => m.rank).length,
          );
          // One size for the whole row.
          const sizes = await page
            .locator(".lobby-party .title-tag")
            .evaluateAll((tags) =>
              tags.map((e) => getComputedStyle(e).fontSize),
            );
          expect(new Set(sizes).size, kind).toBe(1);
        }
        // Titles come one light at a time.
        const waits = await page
          .locator(".lobby-party .title-tag > span")
          .evaluateAll((words) =>
            words.map((w) => getComputedStyle(w).animationDelay),
          );
        expect(new Set(waits).size).toBe(waits.length);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

test("a name too long for its place ends in an ellipsis, clear of its neighbor", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await open(page, "en", null);
  await party(page, ROWS.long);
  const names = await page.locator(".seat-name-words").evaluateAll((all) =>
    all.map((e) => ({
      name: e.textContent,
      cut: e.scrollWidth > e.clientWidth,
      dots: getComputedStyle(e).textOverflow,
    })),
  );
  expect(names.filter((n) => n.cut).length).toBeGreaterThan(0);
  for (const n of names.filter((n) => n.cut)) expect(n.dots).toBe("ellipsis");
  expect(await problems(page)).toEqual([]);
});
