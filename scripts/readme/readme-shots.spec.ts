/**
 * The README's pictures: the App Store scenes (scripts/app-store/scenes.ts),
 * the Lobby and one scene for each block of "What's in the game" (the Spire,
 * the Shop, pets, ranks, a party in a den, the Lobby in Japanese), in the
 * look players have (Poster), at 844×390 (a notched iPhone in landscape) and
 * 2x. PNGs land in readme-shots/ (not committed);
 * scripts/readme/to-webp.py turns them into docs/readme/*.webp.
 *
 *   npx playwright test --config scripts/readme/playwright.config.ts
 *   SCENES=lobby,plaza npx playwright test --config scripts/readme/playwright.config.ts
 */
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import {
  createRoom,
  openLobby,
  openPlaza,
  openPlayPanel,
  pushUntilBattle,
  settle,
} from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import {
  INSET,
  SCENES,
  middayZone,
  phone,
  player,
  type Scene,
} from "../app-store/scenes";

const OUT = "readme-shots";
// A notched iPhone in landscape (iPhone 14: 47 pt each side, 21 pt home bar).
Object.assign(INSET, { left: 47, right: 47, bottom: 21, top: 0 });

/** The Lobby, with the pet the player takes along beside their fighter. */
const lobby: Scene = {
  name: "lobby",
  caption: "",
  async capture(page) {
    await shopServer(page, {
      pets: {
        pets: {
          sproutling: { adopted: true, trialUsed: true, powerUntil: null },
        },
        skins: ["pet-sproutling-grove"],
        active: "sproutling",
        wearing: { sproutling: "pet-sproutling-grove" },
      },
    });
    await openLobby(page);
    await phone(page);
    await page.waitForTimeout(2500);
  },
};
/**
 * The Plaza at midday, with players' titles over their names: the player's
 * own (the one the Lobby's corner shows) and two neighbours' in higher
 * tiers (title-tier.ts), and the pets that follow the player and Juno. The App Store's Plaza scene is left as it is.
 */
const plaza: Scene = {
  name: "plaza",
  caption: "",
  async capture(page) {
    await openPlaza(page);
    await phone(page);
    await page.evaluate(() => {
      const w = window as any,
        world = w.__plazaWorld,
        me = world.bodyOf("local");
      const join = (
        key: string,
        name: string,
        title: string,
        titleColor: string,
        character: string,
        dx: number,
        dy: number,
      ) => {
        world.join(key, `acct-${key}`, {
          name,
          title,
          titleColor,
          level: 31,
          character,
          skin: null,
        });
        Object.assign(world.bodyOf(key), { x: me.x + dx, y: me.y + dy });
      };
      join("mika", "Mika", "Lone Mountain", "#c9a46a", "tidefin", -125, 70);
      join(
        "juno",
        "Juno",
        "Mountain Conqueror",
        "#ffcf66",
        "astrabun",
        225,
        96,
      );
      // Pets follow their people around the Plaza (docs/pets.md).
      world.updateProfile("juno", {
        pet: { species: "shellkin", skin: "pet-shellkin-captain" },
      });
      const profile = world.profileOf("local");
      // The Lobby's corner says who the player is: the same name and title here.
      Object.assign(profile, {
        name: "Blaze",
        title: "Cragbreaker",
        titleColor: "#e5bc73",
        pet: { species: "quillpup", skin: "pet-quillpup-cometking" },
      });
      w.__sock.fire("plaza-profiles", [profile]);
    });
    await expect
      .poll(() => page.evaluate(() => (window as any).__plaza.P.titleTier))
      .toBe("rare");
    await page.waitForTimeout(2500);
  },
};
/**
 * The Spire: floor 50, the Ascendant Prismell at the top of zone 5 (the Sun
 * Atrium), a real Spire room run on the page (harness/rooms.ts), a few
 * seconds into the fight with a teammate.
 */
const spire: Scene = {
  name: "spire",
  caption: "",
  async capture(page) {
    await openLobby(page);
    await phone(page);
    await page.evaluate(
      (floor) =>
        (window as any).__room("spire", { stage: "playing", floor, seats: 2 }),
      Number(process.env.SPIRE_FLOOR ?? 50),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(() => {
      const w = window as any;
      // The player in every shot (the harness's climber is "tester").
      w.__spireArena.players.find((p: any) => p.id === "me").name = "Blaze";
    });
    for (let i = 0; i < 4; i++)
      await page.evaluate(() => (window as any).__spireStep(0.4));
    await page.waitForTimeout(800);
  },
};
/** The Shop: Pyranda's Legendary Cinder Medic on the stage, in a gold halo. */
const shop: Scene = {
  name: "shop",
  caption: "",
  async capture(page) {
    await shopServer(page, { balance: 6240, cost: 500 });
    await openLobby(page);
    await phone(page);
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.click('[data-ui-section="skins"]');
    await page.click('.fit-room [data-ui-item="pyranda-nova-vanguard"]');
    await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(
      /is-ready/,
    );
    await settle(page);
    await page.waitForTimeout(1500);
  },
};
/** The Shop's Pets tab: the crowned Quillpup on the stage, its power awake. */
const pets: Scene = {
  name: "pets",
  caption: "",
  async capture(page) {
    await shopServer(page, {
      balance: 6240,
      pets: {
        pets: {
          quillpup: {
            adopted: true,
            trialUsed: true,
            powerUntil: new Date(Date.now() + 6 * 86_400_000).toISOString(),
          },
        },
        skins: ["pet-quillpup-cometking"],
        active: "quillpup",
        wearing: { quillpup: "pet-quillpup-cometking" },
      },
    });
    await openLobby(page);
    await phone(page);
    await page.click('.lobby-rail [data-lobby-action="shop"]');
    await expect(page.locator(".fit-room")).toBeVisible();
    await page.click('[data-ui-section="pets"]');
    await page.click('[data-pet-species="quillpup"]');
    await page.click('.pet-grid [data-pet-skin="pet-quillpup-cometking"]');
    await settle(page);
    await page.waitForTimeout(1500);
  },
};
/** Ranks: the rank road, each tier's rating and coins, the player on it. */
const ranks: Scene = {
  name: "ranks",
  caption: "",
  async capture(page) {
    await openLobby(page);
    await phone(page);
    await page.click('.lobby-rail [data-lobby-action="ranks"]');
    await settle(page);
    await page.waitForTimeout(1500);
  },
};
/**
 * A party of four in the leader's den (the Space Deck), the leader in the
 * middle; three take a pet along, each beside them (docs/pets.md).
 */
const party: Scene = {
  name: "party",
  caption: "",
  async capture(page) {
    await page.addInitScript(() => {
      (window as any).__dens = { den: "space", owned: ["space"] };
    });
    await shopServer(page, {
      pets: {
        pets: {
          sproutling: { adopted: true, trialUsed: true, powerUntil: null },
        },
        skins: ["pet-sproutling-grove"],
        active: "sproutling",
        wearing: { sproutling: "pet-sproutling-grove" },
      },
    });
    await openLobby(page);
    await phone(page);
    const me = "11111111-1111-4111-8111-111111111111";
    await page.evaluate((me) => {
      (window as any).__sock.fire("party", {
        code: "PARTY4",
        leader: me,
        members: [
          { id: me, name: "Blaze", character: "pyranda" },
          {
            id: "22222222-2222-4222-8222-222222222222",
            name: "Mika",
            avatar: "ea-avatar-003",
            character: "tidefin",
            pet: { species: "shellkin", skin: "pet-shellkin-classic" },
          },
          {
            id: "33333333-3333-4333-8333-333333333333",
            name: "Juno",
            avatar: "ea-avatar-014",
            character: "astrabun",
            pet: { species: "quillpup", skin: "pet-quillpup-cometking" },
          },
          {
            id: "66666666-6666-4666-8666-666666666666",
            name: "Bo",
            avatar: "ea-avatar-011",
            character: "glacelle",
          },
        ],
        room: null,
        invites: [],
      });
    }, me);
    await expect(page.locator("#lobby-party-bar")).toContainText("4/4");
    await page.waitForTimeout(2500);
  },
};
/** The Lobby in Japanese (the phone's language, or Settings → Display → Language). */
const languages: Scene = {
  name: "languages",
  caption: "",
  async capture(page) {
    await page.addInitScript(() => localStorage.setItem("ea-locale", "ja"));
    await lobby.capture(page);
  },
};
/** The scenes the README shows, in its order. */
const README = [
  "lobby",
  "roster",
  "duel",
  "teams",
  "ffa",
  "raid",
  "spire",
  "plaza",
  "shop",
  "pets",
  "ranks",
  "party",
  "languages",
];
const scenes = [
  lobby,
  ...SCENES.filter((s) => s.name !== "plaza"),
  plaza,
  spire,
  shop,
  pets,
  ranks,
  party,
  languages,
].filter((s) => README.includes(s.name));
const only = process.env.SCENES?.split(",");

for (const scene of scenes.filter((s) => !only || only.includes(s.name)))
  test(`readme ${scene.name}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      timezoneId: middayZone(),
    });
    try {
      const page = await context.newPage();
      await player(page);
      await scene.capture(page);
      // Poster, the look players have.
      expect(
        await page.evaluate(() => document.documentElement.dataset.ui),
      ).toBe("poster");
      mkdirSync(OUT, { recursive: true });
      await page.screenshot({ path: `${OUT}/${scene.name}.png` });
    } finally {
      await context.close();
    }
  });
