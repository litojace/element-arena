import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";

/** Four in the Lobby, each with the badge of the title they wear. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
const ME = "11111111-1111-4111-8111-111111111111";
const IDS = ["3", "6", "7"].map((d) =>
  "33333333-3333-4333-8333-333333333333".replaceAll("3", d),
);
const FIGHTERS = ["lumoth", "astrabun", "mossloth"];
const NAMES = {
  // Twenty characters each: the widest letters, and Vietnamese marks.
  long: ["WWWWWWWWWWWWWWWWWWWW", "Nguyễn Ỗ Ắ Hoàng Mỹ", "MOMOMOMOMOMOMOMOMOMO"],
  ordinary: ["Mina", "KaiStorm", "Rae"],
};
const SETS = {
  tiers: ["Zoomies", "Nothing Left to Prove", "Boss Hunter", "Flawless"],
  own: ["Lone Current", "Legend", "Founder", "Salt"],
};
const SIZES = {
  667: [667, 375],
  852: [852, 393],
  ipad: [1180, 820],
  desktop: [1440, 900],
} as const;
const inPage = (page: Page, call: string, args: unknown[]) =>
  page.evaluate(
    async ({ here, call, args }) =>
      (await import(/* @vite-ignore */ `${here}/lobby-badges.ts`))[call](
        ...args,
      ),
    { here: HERE, call, args },
  );
/** A party of four, you leading. */
async function party(page: Page, names: string[]) {
  await page.evaluate(
    ([id, members]) =>
      (window as any).__sock.fire("party", {
        code: "PARTY9",
        leader: id,
        members,
      }),
    [
      ME,
      [
        { id: ME, name: "tester", character: "voltkit" },
        ...names.map((name, i) => ({
          id: IDS[i],
          name,
          character: FIGHTERS[i],
        })),
      ],
    ] as const,
  );
  await expect(page.locator(".lobby-member-art.is-ready")).toHaveCount(3);
  await settle(page);
  await page.waitForTimeout(600);
}
for (const size of Object.keys(SIZES) as (keyof typeof SIZES)[])
  test(`lobby badges ${size}`, async ({ browser }) => {
    const [width, height] = SIZES[size];
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: size !== "desktop",
      hasTouch: size !== "desktop",
      deviceScaleFactor: 3,
    });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
    await openLobby(page);
    const draft = (call: string, ...args: unknown[]) =>
      inPage(page, call, args);
    for (const d of [1, 2]) {
      await draft("wearAlone", d, "Lone Current");
      await page.screenshot({ path: `${OUT}/badge-${size}-${d}-alone.png` });
    }
    for (const [kind, names] of Object.entries(NAMES)) {
      await party(page, names);
      await draft("takeOff");
      if (kind === "long")
        await page.screenshot({ path: `${OUT}/badge-${size}-today.png` });
      for (const d of [1, 2])
        for (const [set, titles] of Object.entries(SETS)) {
          await draft("wearBadges", d, titles);
          await page.screenshot({
            path: `${OUT}/badge-${size}-${d}-${kind}-${set}.png`,
          });
        }
      console.log(
        `BADGES ${size} ${kind}: ${JSON.stringify(await draft("badgeRows"))}`,
      );
    }
    await context.close();
  });

/** One round of a party whose badges move, as frames for a clip. */
test("lobby badges clip", async ({ browser }) => {
  test.setTimeout(400_000);
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 4,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
  await openLobby(page);
  await party(page, NAMES.ordinary);
  const draft = (call: string, ...args: unknown[]) => inPage(page, call, args);
  const titles = [
    "Certified Show-Off",
    "Nothing Left to Prove",
    "Lone Current",
    "Overachiever",
  ];
  for (let i = 0; i < 180; i++) {
    // The Lobby redraws your own name now and then: worn again each frame.
    await draft("wearBadges", 1, titles);
    await draft("atMoment", 12_000 + (i * 12_000) / 180);
    await page.screenshot({
      path: `${OUT}/clip/${String(i).padStart(3, "0")}.png`,
      clip: { x: 90, y: 150, width: 500, height: 150 },
    });
  }
  await context.close();
});
