import { expect, test, type Page } from "@playwright/test";
import { AVATARS } from "../../packages/shared/src/avatars";
import { buy, KINDS, openRich } from "./bought-kinds";
import {
  openLobby,
  openWardrobe,
  settle,
  skipTour,
  wearBought,
} from "./helpers";
import { asked, askedSoFar, netServer } from "./net-server";
import { exposeAccount, shopServer } from "./shop-server";

// How much one tap asks of the server, and what the player sees while it
// answers (owner, 30 Dec 2026: skins and avatars changed quickly said "too
// many requests"; "t muốn game được nhanh và snappy"). Each tap is made on
// the real buttons, against the harness's server with the real one's words
// (net-server.ts). docs/network-performance.md, "Requests a tap makes".

const SKINS = ["voltkit-hon-viet", "voltkit-neon-arcade"];
/** Long enough for what waits to be sent, answered and heard about. */
const QUIET = 2600;
const quiet = (page: Page) => page.waitForTimeout(QUIET);
const errors = (page: Page) => page.locator('#toast.show[data-kind="error"]');
const saves = async (page: Page, from: number) =>
  (await asked(page, from)).filter((r) => r.startsWith("POST"));

async function lobby(page: Page, net: Parameters<typeof netServer>[1] = {}) {
  await page.setViewportSize({ width: 844, height: 390 });
  await skipTour(page);
  await netServer(page, { lag: 80, ...net });
  await shopServer(page, { balance: 900, owned: ["galaxy-aura", ...SKINS] });
  await exposeAccount(page);
  await openLobby(page);
}
const worn = (page: Page) =>
  page.evaluate(
    () => (window as any).__shop.looks.voltkit?.skin as string | undefined,
  );
const shown = (page: Page) =>
  page.evaluate(() => {
    const a = (window as any).__account;
    return {
      skin: a.economy.looks.voltkit?.skin as string | undefined,
      avatar: a.avatar as string | null,
      busy: a.wardrobe.busy as boolean,
    };
  });
const wear = (page: Page, skin: string) =>
  page.evaluate((skin) => {
    void (window as any).__account.wardrobe.tap([
      { kind: "skin", champion: "voltkit", skin, stage: 1 },
    ]);
  }, skin);
async function openAvatars(page: Page) {
  await page.click("#account-profile");
  await page.click('.profile-panel [data-ui-profile-tab="avatar"]');
  await settle(page);
}
const tile = (id: string) => `[data-profile-avatar="${id}"]`;
const library = AVATARS.filter((a) => a.style === "expressions").slice(0, 2);

for (const old of [false, true])
  test(`40 fast taps on avatars end on the last one${old ? ", on a 1.x server" : ""}`, async ({
    page,
  }) => {
    await lobby(page, { old });
    await openAvatars(page);
    const from = await askedSoFar(page);
    // As fast as a thumb can: 40 taps on the tiles themselves.
    await page.evaluate(
      async (ids) => {
        for (let i = 0; i < 40; i++) {
          const id = ids[i % ids.length];
          const tile = () =>
            document.querySelector<HTMLButtonElement>(
              `[data-profile-avatar="${id}"]`,
            )!;
          if (tile().disabled) throw new Error(`tap ${i}: the tile is locked`);
          tile().click();
          // On at the tap, before any answer.
          if (tile().getAttribute("aria-pressed") !== "true")
            throw new Error(`tap ${i}: the avatar isn't on yet`);
          await new Promise((r) => setTimeout(r, 60));
        }
      },
      library.map((a) => a.id),
    );
    await quiet(page);
    await expect(page.locator(tile(library[1].id))).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(await page.evaluate(() => (window as any).__avatar)).toBe(
      library[1].id,
    );
    await expect(errors(page)).toHaveCount(0);
    // 2.4 s of tapping: one request on its way, one at the end. A 1.x
    // server is told each piece by itself, and loaded from once after.
    expect((await asked(page, from)).length).toBeLessThanOrEqual(old ? 12 : 3);
  });

test("40 fast taps on skins end on the last one", async ({ page }) => {
  await lobby(page);
  await openWardrobe(page);
  const from = await askedSoFar(page);
  for (let i = 0; i < 40; i++) {
    await wear(page, SKINS[i % 2]);
    expect((await shown(page)).skin).toBe(SKINS[i % 2]);
  }
  await quiet(page);
  expect(await worn(page)).toBe(SKINS[1]);
  expect((await shown(page)).busy).toBe(false);
  await expect(errors(page)).toHaveCount(0);
  const all = await asked(page, from);
  expect(new Set(all)).toEqual(new Set(["POST /api/wear"]));
  expect(all.length).toBeLessThanOrEqual(6);
});

test("18 skins go on in one request", async ({ page }) => {
  await netServer(page, { lag: 80 });
  const roster = KINDS.find((k) => k.name === "roster")!;
  await openRich(page, roster);
  await buy(page, roster);
  await quiet(page);
  const from = await askedSoFar(page);
  await wearBought(page);
  await quiet(page);
  expect(await saves(page, from)).toEqual([
    "POST /api/wear",
    "POST /api/new-items/seen",
  ]);
  expect((await asked(page, from)).length).toBeLessThanOrEqual(3);
});

test("a refusal goes back to what is worn, with one line", async ({ page }) => {
  await lobby(page);
  await wear(page, SKINS[0]);
  await quiet(page);
  await page.evaluate(
    () => ((window as any).__shop.refuseWear = "Unlock this skin first."),
  );
  await wear(page, SKINS[1]);
  expect((await shown(page)).skin).toBe(SKINS[1]);
  await expect(errors(page)).toHaveCount(1);
  expect((await shown(page)).skin).toBe(SKINS[0]);
});

test("a late answer never puts an older choice back", async ({ page }) => {
  await lobby(page);
  await page.evaluate(() => ((window as any).__net.slow["/api/wear"] = [1500]));
  // A load of the whole account, asked for before the taps, comes in late.
  await page.evaluate(
    () => ((window as any).__net.slow["/api/economy"] = [2500]),
  );
  await page.evaluate(() => void (window as any).__account.refresh());
  await wear(page, SKINS[0]);
  await page.waitForTimeout(500);
  await wear(page, SKINS[1]);
  for (let i = 0; i < 16; i++) {
    expect((await shown(page)).skin).toBe(SKINS[1]);
    await page.waitForTimeout(250);
  }
  expect(await worn(page)).toBe(SKINS[1]);
});

test("leaving right after a tap still saves it", async ({ page }) => {
  await lobby(page);
  const from = await askedSoFar(page);
  await wear(page, SKINS[1]);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  // Not a moment later, when the app may be gone.
  await page.waitForTimeout(100);
  expect(await saves(page, from)).toContain("POST /api/wear");
  await quiet(page);
  expect(await worn(page)).toBe(SKINS[1]);
});

test("a match started right after a tap waits for the skin", async ({
  page,
}) => {
  await lobby(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__wornAtStart = [];
    w.__emit = (event: string) => {
      if (event === "bot-match")
        w.__wornAtStart.push(w.__shop.looks.voltkit?.skin);
    };
  });
  await wear(page, SKINS[1]);
  await page.evaluate(
    () => void (window as any).__account.hooks.playBot("easy"),
  );
  await expect
    .poll(() => page.evaluate(() => (window as any).__wornAtStart))
    .toEqual([SKINS[1]]);
});

// The raids' own answer is late, or another one its load waits for.
for (const late of ["/api/raids", "/api/economy"])
  test(`a load from before a save never brings the old frame level back (${late} late)`, async ({
    page,
  }) => {
    await lobby(page);
    const cosmetics = ["conqueror"];
    const after = await page.evaluate(
      async ({ late, cosmetics }) => {
        const w = window as any;
        const clears = (n: number) =>
          (w.__shop.raids = {
            cosmetics,
            bosses: { grumblecrag: { clears: n } },
          });
        clears(16);
        w.__net.late[late] = [1500];
        const from = w.__net.log.length;
        const load = w.__account.refresh();
        const asked = () =>
          w.__net.log.slice(from).some((r: any) => r.path === "/api/economy");
        while (!asked()) await new Promise((r) => setTimeout(r, 10));
        // Its other answers are in; then a clear and the frame are saved.
        await new Promise((r) => setTimeout(r, 400));
        clears(50);
        await w.__account.wardrobe.wear(
          [{ kind: "look", slot: "frame", item: "conqueror" }],
          { now: true },
        );
        const saved = w.__account.raidClears.grumblecrag;
        await load;
        return { saved, loaded: w.__account.raidClears.grumblecrag };
      },
      { late, cosmetics },
    );
    expect(after).toEqual({ saved: 50, loaded: 50 });
    await expect(
      page.locator("#account-profile [data-portrait-frame=conqueror]"),
    ).toHaveAttribute("data-frame-stars", "5");
  });

test("too many requests are tried again, quietly", async ({ page }) => {
  await lobby(page);
  await page.evaluate(() => ((window as any).__net.limit = 2));
  await wear(page, SKINS[1]);
  await expect.poll(() => worn(page), { timeout: 10_000 }).toBe(SKINS[1]);
  await expect(errors(page)).toHaveCount(0);
});

for (const old of [false, true])
  test(`a limit that lasts ends on what the server saved${old ? ", on a 1.x server" : ""}`, async ({
    page,
  }) => {
    await lobby(page, { old });
    await wear(page, SKINS[0]);
    await openAvatars(page);
    await page.click(tile(library[0].id));
    await quiet(page);
    // From here on every request is turned away, however often it is tried.
    await page.evaluate(() => ((window as any).__net.limit = 1e6));
    await wear(page, SKINS[1]);
    await page.click(tile(library[1].id));
    expect(await shown(page)).toMatchObject({
      skin: SKINS[1],
      avatar: library[1].id,
    });
    // Given up: both dropped choices leave the screen, and it says so.
    await expect
      .poll(() => shown(page), { timeout: 30_000 })
      .toEqual({ skin: SKINS[0], avatar: library[0].id, busy: false });
    await expect(page.locator(tile(library[0].id))).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator(tile(library[1].id))).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    const saved = await page.evaluate(() => ({
      skin: (window as any).__shop.looks.voltkit?.skin,
      avatar: (window as any).__avatar,
    }));
    expect(saved).toEqual({ skin: SKINS[0], avatar: library[0].id });
  });
