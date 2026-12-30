import { expect, test, type Browser } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";

// The Lobby's account corner (#account-profile, top-left) with a portrait
// frame worn. The card has a fixed width (lobby.css, --hub-card-w), so any
// room a frame took went out of the name: at 667×375 "TESTER" came out
// "TES…" with the Winter frame on (15 Dec). The cause was the older
// card's frame room (portrait-frames.css: a 14 px gap and 8 px of left
// padding for the ornaments), which reached this card too. Now the avatar,
// the gap and the padding are the same with or without a frame, and the
// ring overhangs, as on the player card (profile.spec.ts, "a framed avatar
// fits the card").
const SIZES = [
  { name: "667x375", width: 667, height: 375, inset: [0, 0, 0] },
  { name: "844x390", width: 844, height: 390, inset: [47, 47, 21] },
  { name: "852x393-island", width: 852, height: 393, inset: [59, 59, 21] },
  { name: "1440x900", width: 1440, height: 900, inset: [0, 0, 0] },
];
const FRAME = "winter-frame";
// How far a frame's ring reaches past the portrait at its sides
// (frame-reach.spec.ts, ROOM.left and ROOM.right).
const RING_REACH = 0.2;

type Corner = {
  avatar: { width: number; height: number; right: number };
  name: {
    left: number;
    width: number;
    clientWidth: number;
    scrollWidth: number;
  };
  text: string;
};

async function corner(
  browser: Browser,
  size: (typeof SIZES)[number],
  frame: string | undefined,
  shot?: { info: Parameters<typeof snap>[1]; name: string },
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(
      ([inset, worn]) => {
        const [left, right, bottom] = inset as number[];
        const set = () => {
          for (const [k, v] of Object.entries({ left, right, bottom, top: 0 }))
            document.documentElement.style.setProperty(`--safe-${k}`, `${v}px`);
        };
        if (document.documentElement) set();
        document.addEventListener("DOMContentLoaded", set);
        if (worn)
          (window as unknown as { __raids: unknown }).__raids = {
            loadout: { frame: worn },
            bosses: {},
            clears: 0,
            highestPeril: 0,
            bestSeconds: null,
            titles: [],
            cosmetics: [worn],
          };
      },
      [size.inset, frame ?? null] as const,
    );
    const errors = await openLobby(page);
    if (frame)
      await expect(
        page.locator(`#account-profile [data-portrait-frame="${frame}"]`),
      ).toBeVisible();
    else
      await expect(
        page.locator("#account-profile [data-portrait-frame]"),
      ).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    await settle(page);
    const measured = await page.evaluate((): Corner => {
      const card = document.querySelector<HTMLElement>("#account-profile")!;
      const avatar = card
        .querySelector<HTMLElement>(".account-avatar")!
        .getBoundingClientRect();
      const name = card.querySelector<HTMLElement>(".account-name")!;
      const box = name.getBoundingClientRect();
      return {
        avatar: {
          width: avatar.width,
          height: avatar.height,
          right: avatar.right,
        },
        name: {
          left: box.left,
          width: box.width,
          clientWidth: name.clientWidth,
          scrollWidth: name.scrollWidth,
        },
        text: name.textContent ?? "",
      };
    });
    if (shot) await snap(page, shot.info, shot.name);
    expect(errors).toEqual([]);
    return measured;
  } finally {
    await context.close();
  }
}

for (const size of SIZES) {
  test(`a worn frame leaves the account corner's name whole at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const bare = await corner(browser, size, undefined, {
      info,
      name: `account-corner-bare-${size.name}`,
    });
    const framed = await corner(browser, size, FRAME, {
      info,
      name: `account-corner-${FRAME}-${size.name}`,
    });
    expect(framed.text.toUpperCase()).toBe("TESTER");
    // The name reads whole, not "TES…".
    expect(
      framed.name.scrollWidth,
      `the name is cut: ${framed.name.scrollWidth} px of text in ${framed.name.clientWidth} px`,
    ).toBeLessThanOrEqual(framed.name.clientWidth);
    // The avatar is one size, and the name keeps its room, frame or not.
    expect(framed.avatar.width).toBe(bare.avatar.width);
    expect(framed.avatar.height).toBe(bare.avatar.height);
    expect(framed.name.width).toBeCloseTo(bare.name.width, 0);
    expect(framed.name.left).toBeCloseTo(bare.name.left, 0);
    // The ring overhangs the avatar but stays clear of the name.
    const ringRight = framed.avatar.right + framed.avatar.width * RING_REACH;
    expect(ringRight).toBeLessThanOrEqual(framed.name.left);
  });
}

// The coins and XP a match paid are written on the corner as its results
// open. The avatar beside them stays the one it was: written anew, its picture
// is asked for again (results-opens.spec.ts, on CI's browser).
test("new coins leave the avatar's picture as it was", async ({ page }) => {
  await openLobby(page);
  const picture = page.locator("#account-profile .portrait-avatar");
  await expect(picture).toBeVisible();
  await page.evaluate(() => {
    document.querySelector<HTMLElement>(
      "#account-profile .portrait-avatar",
    )!.dataset.stays = "yes";
    document.getElementById("account-coins")!.dataset.old = "yes";
    (window as any).__sock.fire("economy-changed");
  });
  await expect(page.locator("#account-coins:not([data-old])")).toBeVisible();
  await expect(picture).toHaveAttribute("data-stays", "yes");
});
