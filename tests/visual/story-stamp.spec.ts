import { expect, test, type Page } from "@playwright/test";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { FINALE_CHAPTER } from "../../packages/shared/src/story/chapters/finale";
import type { StoryState } from "../../packages/shared/src/story/progress";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openLobby, skipTour, snap } from "./helpers";
import { KAI, KAI_FRIEND, kaiHistory, myHistory } from "./history-fixture";
import { expectMarksWhole } from "./marks-cut";
import { pictureDiff } from "./picture-diff";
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
const LOCALES = Object.keys(MESSAGES) as Locale[];
type Size = (typeof SIZES)[number];
const ALL = Array.from({ length: 7 }, (_, i) => ({
  order: i + 1,
  gold: i % 3 !== 2,
}));
/** The finale's too: only a player who has finished it sees that one. */
const WITH_FINALE = [...ALL, { order: FINALE_CHAPTER.order, gold: true }];
const FINISHED: StoryState = {
  content: 1,
  chapters: [
    {
      id: FINALE_CHAPTER.id,
      open: true,
      done: true,
      stars: 5,
      stages: [],
      chests: [],
    },
  ],
  needsUpdate: [],
  upcoming: [],
};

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
        /is-gold/,
      );
      await settled(page, ".friend-card-panel");
      expect(await layoutProblems(page, looks(size))).toEqual([]);
      await snap(page, info, `stamp-friend-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
/** A note that doesn't fit the stamp's face (inside its edge). */
const notesOut = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll(".pf-stamps .story-stamp")].flatMap((el) => {
      const face = el as HTMLElement;
      const words = document.createRange();
      words.selectNodeContents(face.querySelector("b")!);
      // Unturned, so the width is the note's own.
      face.style.rotate = "0deg";
      const wide = words.getBoundingClientRect().width;
      face.style.rotate = "";
      return wide > face.clientWidth
        ? [`${face.textContent}: ${wide.toFixed(1)} in ${face.clientWidth}`]
        : [];
    }),
  );

/**
 * The pixels both a star and a note paint: each drawn alone on a plain sheet,
 * then compared, so a mark's real shape counts, not its line box. On the sheet
 * and not on the stamps: Chromium may smooth a turned stamp's round edge
 * otherwise when it paints it again, and in 3 of 40 runs two pixels of an edge
 * passed for a star over a note.
 */
async function starsOnNotes(page: Page) {
  const list = page.locator(".pf-stamps");
  const sheet = await page.addStyleTag({
    content: `.pf-stamps { background: #fff !important }
      .pf-stamps .story-stamp { border-color: transparent !important;
        background: none !important; box-shadow: none !important }`,
  });
  const shot = async (note: boolean, star: boolean) => {
    await list.evaluate(
      (el, on) => {
        const show = (sel: string, yes: boolean) =>
          el
            .querySelectorAll<HTMLElement | SVGElement>(sel)
            .forEach((x) => (x.style.visibility = yes ? "" : "hidden"));
        show("b", on.note);
        show("svg", on.star);
      },
      { note, star },
    );
    return (await list.screenshot()).toString("base64");
  };
  const shots = [
    await shot(false, false),
    await shot(true, false),
    await shot(false, true),
  ];
  await shot(true, true);
  await sheet.evaluate((style) => (style as HTMLStyleElement).remove());
  return page.evaluate(async (shots) => {
    const [bare, note, star] = await Promise.all(
      shots.map(async (png) => {
        const img = new Image();
        img.src = `data:image/png;base64,${png}`;
        await img.decode();
        const c = document.createElement("canvas");
        [c.width, c.height] = [img.width, img.height];
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      }),
    );
    const painted = (a: Uint8ClampedArray, i: number) =>
      [0, 1, 2].some((k) => Math.abs(a[i + k]! - bare![i + k]!) > 40);
    const seen = { note: 0, star: 0, both: 0 };
    for (let i = 0; i < bare!.length; i += 4) {
      const [n, s] = [painted(note!, i), painted(star!, i)];
      if (n) seen.note++;
      if (s) seen.star++;
      if (n && s) seen.both++;
    }
    return seen;
  }, shots);
}

// Every note in every language, on the smallest phone.
for (const lang of LOCALES)
  test(`a full set's notes in ${lang}`, async ({ browser }, info) => {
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
      await open(page, SIZES[0]!, { [KAI]: ALL });
      await openFriendsCard(page);
      await expect(page.locator(".friend-card-panel .story-stamp")).toHaveCount(
        7,
      );
      await settled(page, ".friend-card-panel");
      expect(await notesOut(page)).toEqual([]);
      const paint = await starsOnNotes(page);
      expect(paint.note).toBeGreaterThan(50);
      expect(paint.star).toBeGreaterThan(50);
      expect(paint.both, "a star over a note").toBe(0);
      await expectMarksWhole(page, `stamps in ${lang}`);
      await snap(page, info, `stamp-notes-${lang}`);
    } finally {
      await context.close();
    }
  });
for (const size of SIZES)
  test(`a full set, the finale's too, at ${size.name}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      // (Its film would greet them over the Lobby: only the finale is here.)
      await skipTour(page);
      await page.addInitScript((story) => {
        Object.assign(window, { __story: story });
      }, FINISHED);
      await open(page, size, { [KAI]: WITH_FINALE });
      await openFriendsCard(page);
      await expect(page.locator(".friend-card-panel .story-stamp")).toHaveCount(
        8,
      );
      await settled(page, ".friend-card-panel");
      expect(await notesOut(page)).toEqual([]);
      await snap(page, info, `stamp-full-${size.name}`);
    } finally {
      await context.close();
    }
  });

/**
 * How far a color may move, in levels of 255, and still be the same picture.
 * CI's Chromium rounds the card's own top edge, which runs through the star's
 * box, 2 levels differently once a frame repaints beside it. A frame that
 * really draws there moves it by dozens.
 */
const ROUNDING = 4;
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
          return page.screenshot({ clip });
        };
        return { stamp: await part(hole, false), star: await part(star, true) };
      };
      const bare = await shot("none");
      const under: string[] = [];
      for (const id of FRAMES) {
        const worn = await shot(id);
        for (const part of ["stamp", "star"] as const) {
          const diff = await pictureDiff(page, bare[part], worn[part]);
          if (diff.sizes || diff.largest > ROUNDING)
            under.push(`${id} under the ${part}: ${JSON.stringify(diff)}`);
        }
      }
      expect(FRAMES.length).toBeGreaterThan(20);
      expect(under).toEqual([]);
    } finally {
      await context.close();
    }
  });
