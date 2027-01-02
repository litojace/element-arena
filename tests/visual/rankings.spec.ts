import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { expectMarksWhole } from "./marks-cut";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

/**
 * Ranks: every kind of ranking in one panel (docs/rankings-2-0.md). It opens
 * on My ranks; the list on the left picks a ranking, the masthead its ranks
 * or your friends. PvP's page has its own specs (rank-road, ranks-friends,
 * weekend-cup). The harness's player: floor 24, 12 kinds, 9 days, 4 people.
 */
const PHONE = { width: 667, height: 375, phone: true };
const SIZES = [
  ...(["vi", "es", "en", "zh-Hans", "ja", "ko"] as const).map((lang) => ({
    ...PHONE,
    name: `667-${lang}`,
    lang,
  })),
  { name: "844", width: 844, height: 390, phone: true, lang: "es" },
  {
    name: "852",
    width: 852,
    height: 393,
    phone: true,
    lang: "vi",
    island: true,
  },
  { name: "1024", width: 1024, height: 768, phone: false, lang: "es" },
  { name: "1180", width: 1180, height: 820, phone: false, lang: "vi" },
  { name: "desktop", width: 1440, height: 900, phone: false, lang: "en" },
];
type Size = (typeof SIZES)[number] & { island?: boolean };
const PAGES = [
  ["mine", ""],
  ["pvp", ""],
  ["champions", "ladder"],
  ["champions", "friends"],
  ["spire", "ladder"],
  ["spire", "friends"],
  ["fishing", "ladder"],
  ["together", "ladder"],
  ["together", "friends"],
] as const;
const RANKS = '.lobby-rail [data-lobby-action="ranks"]';
const rail = (page: string) => `.rnk-rail [data-ranking-page="${page}"]`;

async function open(page: Page, size: Size) {
  await skipTour(page);
  await page.addInitScript(
    (l) => localStorage.setItem("ea-locale", l),
    size.lang,
  );
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.click(RANKS);
  await expect(page.locator(".rnk-tile")).toHaveCount(6);
  return errors;
}

/** Words or boxes that spill out of the panel's body or their own box. */
const spills = (page: Page) =>
  page.evaluate(() => {
    const body = document.querySelector(".ranks-panel > .ui-panel-body")!,
      edge = body.getBoundingClientRect(),
      out: string[] = [];
    for (const el of body.querySelectorAll<HTMLElement>("*")) {
      // (A closed list of rules keeps its boxes: not visible, not measured.)
      if (el.closest("svg, .sr-only") || !el.checkVisibility()) continue;
      const who = `${el.className} "${el.textContent!.trim().slice(0, 30)}"`;
      if (el.getBoundingClientRect().right > edge.right + 1)
        out.push(`past the edge: ${who}`);
      if (!el.children.length && el.textContent && el.clientWidth)
        if (el.scrollWidth > el.clientWidth + 1) out.push(`cut: ${who}`);
    }
    return out;
  });

async function check(page: Page, info: TestInfo, size: Size, shot: string) {
  await settle(page);
  await expectMarksWhole(page, shot);
  await snap(page, info, shot);
  expect(
    await layoutProblems(page, {
      inset: size.island ? ISLAND : undefined,
      phone: size.phone,
    }),
    `${shot}: layout`,
  ).toEqual([]);
  expect(await spills(page), `${shot}: spills`).toEqual([]);
}

for (const size of SIZES as Size[])
  test(`every ranking fits, ${size.name}`, async ({ browser }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      deviceScaleFactor: 2,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await open(page, size);
      for (const [kind, view] of PAGES) {
        await page.click(rail(kind));
        if (view) await page.click(`[data-ui-ranking-view="${view}"]`);
        await check(
          page,
          info,
          size,
          `rankings-${size.name}-${kind}${view && `-${view}`}`,
        );
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("finds its way: tiles, a fighter's board, the last row whole", async ({
  browser,
}, info) => {
  const context = await browser.newContext({ viewport: PHONE, hasTouch: true });
  try {
    const page = await context.newPage();
    const errors = await open(page, { ...PHONE, name: "way", lang: "vi" });
    const list = page.locator("[data-rankings-list]");
    const wholeAtEnd = async (last: string) => {
      await list.evaluate((el) => (el.scrollTop = el.scrollHeight));
      await expect(page.locator(last).last()).toBeInViewport({ ratio: 0.99 });
    };
    await wholeAtEnd(".rnk-tile");
    // A tile opens its ranking, with your own rank in sight.
    await page.click('.rnk-tile[data-ranking-page="spire"]');
    await expect(page.locator(rail("spire"))).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator(".rnk-rank.is-now")).toBeInViewport({
      ratio: 0.99,
    });
    await wholeAtEnd(".rnk-rank");
    // PvP's rules open under your rank, every line within reach.
    await page.click(rail("pvp"));
    await page.click(".rk-rules > summary");
    await page.locator(".rk-rules li").last().scrollIntoViewIfNeeded();
    await expect(page.locator(".rk-rules li").last()).toBeInViewport();
    await snap(page, info, "rankings-pvp-rules");
    expect(await spills(page)).toEqual([]);
    // A fighter opens your friends' wins with it; Ranks goes back.
    await page.click(rail("champions"));
    await expect(page.locator(".rnk-champion")).toHaveCount(18);
    await page.click('[data-ranking-champion="cindrake"]');
    await expect(page.locator(".rnk-head .rnk-name")).toContainText("Cindrake");
    await expect(page.locator(".ui-empty")).toBeVisible();
    await page.click('[data-ui-ranking-view="ladder"]');
    await expect(page.locator(".rnk-champion")).toHaveCount(18);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("says so when the counts can't be had, and tries again", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await skipTour(page);
  // Counts of a shape the app can't read, as a broken answer would be.
  await page.addInitScript(() => {
    (window as unknown as { __rankings?: unknown }).__rankings = { me: 1 };
  });
  await openLobby(page);
  await page.click(RANKS);
  await expect(page.locator("[data-ranks-retry]")).toBeVisible();
  await page.evaluate(() => {
    delete (window as unknown as { __rankings?: unknown }).__rankings;
  });
  await page.click("[data-ranks-retry]");
  await expect(page.locator(".rnk-tile")).toHaveCount(6);
});
