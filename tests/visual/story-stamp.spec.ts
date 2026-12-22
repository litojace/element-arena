import { expect, test, type Page } from "@playwright/test";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { openLobby, snap } from "./helpers";
import { KAI, KAI_FRIEND, kaiHistory, myHistory } from "./history-fixture";
import { settled } from "./ui-checks";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// Story mode's chapter stamps on the player card (story/chapter-stamp.ts,
// docs/story-rewards.md): yours and a friend's, read from the server, in
// the Keeper's colour once the Keeper is beaten and gold with every star.
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];
/** Every portrait frame a player can wear. */
const FRAMES = [
  ...new Set(
    [
      ...Object.entries(RAID_COSMETICS).map(([id, item]) => ({ id, ...item })),
      ...LOOK_ITEMS,
      ...REWARD_ITEMS,
    ]
      .filter((i) => i.slot === "frame")
      .map((i) => i.id),
  ),
];
type Size = (typeof SIZES)[number];
const ALL = Array.from({ length: 7 }, (_, i) => ({
  order: i + 1,
  gold: i % 3 === 0,
}));

async function open(
  page: Page,
  size: Size,
  stamps: Record<string, unknown[]> | undefined,
) {
  await page.addInitScript(
    ({ stamps, mine, kai, friend, KAI }) => {
      Object.assign(window, {
        __stamps: stamps,
        __history: { me: mine, [KAI]: kai },
        __friends: {
          code: "ABCDEF12",
          friends: [friend],
          incoming: [],
          outgoing: [],
        },
      });
    },
    {
      stamps,
      mine: myHistory(),
      kai: kaiHistory(),
      friend: { ...KAI_FRIEND, look: { frame: "stonewool-frame" } },
      KAI,
    },
  );
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  return errors;
}
const looks = (size: Size) => ({
  inset: size.island ? ISLAND : undefined,
  phone: size.phone,
});
async function openFriendsCard(page: Page) {
  await page.click('.lobby-rail [data-lobby-action="friends"]');
  const sheet = page.locator(".friends-sheet");
  await sheet.locator(`[data-friend-menu="${KAI}"]`).click();
  await sheet.locator(`[data-friend-card="${KAI}"]`).click();
  await expect(
    page.locator(".friend-card-panel .mh-row").first(),
  ).toBeVisible();
}

for (const size of SIZES)
  test(`stamps on your card and a friend's at ${size.name}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await open(page, size, {
        me: [{ order: 1, gold: false }],
        [KAI]: [{ order: 1, gold: true }],
      });
      await page.click("#account-profile");
      await expect(page.locator(".profile-panel .story-stamp")).toHaveCount(1);
      await expect(page.locator(".profile-panel .story-stamp")).toHaveClass(
        /is-earned/,
      );
      await settled(page, ".profile-panel");
      expect(await layoutProblems(page, looks(size))).toEqual([]);
      await snap(page, info, `stamp-mine-${size.name}`);
      await page.keyboard.press("Escape");
      await openFriendsCard(page);
      await expect(page.locator(".friend-card-panel .story-stamp")).toHaveCount(
        1,
      );
      await expect(page.locator(".friend-card-panel .story-stamp")).toHaveClass(
        /is-full/,
      );
      await settled(page, ".friend-card-panel");
      expect(await layoutProblems(page, looks(size))).toEqual([]);
      await snap(page, info, `stamp-friend-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
for (const size of SIZES)
  test(`a full set at ${size.name}`, async ({ browser }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await open(page, size, { [KAI]: ALL });
      await openFriendsCard(page);
      await expect(page.locator(".friend-card-panel .story-stamp")).toHaveCount(
        7,
      );
      await settled(page, ".friend-card-panel");
      await snap(page, info, `stamp-full-${size.name}`);
    } finally {
      await context.close();
    }
  });

// A tall phone draws the biggest portrait, so its frames reach furthest.
for (const [width, height] of [
  [667, 375],
  [844, 390],
  [956, 440],
] as const)
  test(`no portrait frame reaches under chapter 1's stamp at ${width}x${height}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    try {
      const page = await context.newPage();
      await open(page, SIZES[1]!, { [KAI]: [{ order: 1, gold: true }] });
      await openFriendsCard(page);
      await settled(page, ".friend-card-panel");
      const stamp = page.locator(".pf-stamps .story-stamp");
      const star = (await stamp.locator("svg").boundingBox())!;
      // What is under the stamp, seen through it: a hole its size (its ring
      // too) in a black sheet, and then its star's box. A frame that draws
      // there changes the picture. A rarity's halo fades out and may
      // (as in frame-reach.spec.ts).
      await page.addStyleTag({
        content: `.tier-glow { display: none !important }
        .story-stamp > * { visibility: hidden }
        .pf-stamps .story-stamp { border-color: transparent !important; background: none !important;
          box-shadow: 0 0 0 40px #000 !important }
        .pf-stamps.is-star .story-stamp { box-shadow: none !important }`,
      });
      const hole = (await stamp.boundingBox())!;
      const card = page.locator(".friend-card-panel");
      const shot = async (id: string) => {
        await card.evaluate((root, id) => {
          const el = root.querySelector("[data-portrait-frame]")!;
          el.setAttribute("data-cosmetic", id);
          el.setAttribute("data-portrait-frame", id);
        }, id);
        const part = async (clip: typeof star, on: boolean) => {
          await card.evaluate(
            (root, on) =>
              root.querySelector(".pf-stamps")!.classList.toggle("is-star", on),
            on,
          );
          return (await page.screenshot({ clip })).toString("base64");
        };
        return (await part(hole, false)) + (await part(star, true));
      };
      const bare = await shot("none");
      const under: string[] = [];
      for (const id of FRAMES) if ((await shot(id)) !== bare) under.push(id);
      expect(FRAMES.length).toBeGreaterThan(20);
      expect(under).toEqual([]);
    } finally {
      await context.close();
    }
  });
