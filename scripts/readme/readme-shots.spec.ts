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
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  createRoom,
  openHub,
  openLobby,
  openPlayPanel,
  openPlaza,
  pickRoomMode,
  settle,
} from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { decodePng } from "../../tests/visual/png";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  NO_STORY_PROGRESS,
  buildStoryState,
} from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { comicsRead } from "../../tests/visual/story-comics-read";
import {
  INSET,
  SCENES,
  middayZone,
  pets,
  phone,
  play,
  player,
  shop,
  spire,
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
 * PLAY's mode screen (play-modes.ts), on its Solo tab: what a player alone
 * sees after a tap on PLAY (Solo | Party switch, four cards, the row of
 * tiles under them).
 */
const playModes: Scene = {
  name: "play-modes",
  caption: "",
  async capture(page) {
    await openLobby(page);
    await phone(page);
    await page.click("#lobby-play");
    await expect(page.locator(".play-modes")).toBeVisible();
    await settle(page);
    // The Roulette reel stops and the cards finish popping in.
    await page.waitForTimeout(2800);
  },
};
/**
 * The story mode's world map (story/world/), for a player who has finished
 * two chapters and begun the third: what PLAY's story card opens.
 */
const story: Scene = {
  name: "story",
  caption: "",
  async capture(page) {
    const won = STORY_CHAPTERS.flatMap((c) => c.stages).filter(
      (s) => /^c[12]-/.test(s.id) || s.id === "c3-t1",
    );
    const state = buildStoryState(
      {
        ...NO_STORY_PROGRESS,
        stages: won.map((s) => ({
          id: s.id,
          stars: 7,
          bestSeconds: 70,
          clears: 1,
          encore: false,
        })),
      },
      STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
      STORY_CONTENT,
      STORY_CHAPTERS,
    );
    await page.addInitScript((state) => {
      Object.assign(window, { __story: state });
    }, state);
    await comicsRead(page);
    await openLobby(page);
    await phone(page);
    await page.click("#lobby-play");
    await page.locator('.play-modes [data-play="story"]').click();
    await expect(page.locator(".wm-screen .wm-region").first()).toBeVisible();
    await settle(page);
    await page.waitForTimeout(1500);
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
/** Ranks, open on My ranks: the player's rank in every ranking. */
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
            avatar: "ea-avatar-055",
            character: "tidefin",
            pet: { species: "shellkin", skin: "pet-shellkin-classic" },
          },
          {
            id: "33333333-3333-4333-8333-333333333333",
            name: "Juno",
            avatar: "ea-avatar-066",
            character: "astrabun",
            pet: { species: "quillpup", skin: "pet-quillpup-cometking" },
          },
          {
            id: "66666666-6666-4666-8666-666666666666",
            name: "Bo",
            avatar: "ea-avatar-063",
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
/** The 2v2 pick room: Pangrove on the stage, every fighter in sight,
 * your pet and your teammate's on your side's cards. */
const pickRoom: Scene = {
  name: "pick-room",
  caption: "",
  async capture(page) {
    await openHub(page);
    await phone(page);
    await page.evaluate(() => {
      const w = window as any;
      w.__room("pvp", { mode: "teams", phase: "lobby" });
      // A matchmade room's pick clock.
      w.__snap.pickLeft = 30;
    });
    await openPlayPanel(page);
    await pickRoomMode(page, "teams");
    await createRoom(page);
    await expect
      .poll(async () => {
        await page.evaluate(() => (window as any).__push());
        return page.locator(".room-screen.is-pick .pick-room").count();
      })
      .toBe(1);
    await page.evaluate(() => {
      const w = window as any;
      const pets: Record<string, object> = {
        me: { species: "sproutling", skin: "pet-sproutling-honeybee" },
        p3: { species: "shellkin", skin: "pet-shellkin-fortress" },
      };
      for (const p of w.__snap.players) {
        if (p.id === "me") p.name = "Blaze";
        p.pet = pets[p.id] && { ...pets[p.id], power: true };
      }
      w.__push();
    });
    await page.locator('[data-pick-focus="pangrove"]').click();
    await settle(page);
    await page.waitForTimeout(1200);
    // The clock ran while the room settled: back to its start.
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.pickLeft = 30;
      w.__push();
    });
    await expect(page.locator(".pr-clock-num")).toHaveText(/^(30|29)$/);
  },
};

/** The scenes the README shows, in its order. */
const README = [
  "lobby",
  "play-modes",
  "story",
  "pick-room",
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
  playModes,
  story,
  pickRoom,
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

/**
 * The Lobby's fighters blink every few seconds (animation/rig.ts) and end
 * their entrance with happy, shut eyes (champion-moves.ts; it plays when the
 * Lobby opens and when someone joins the party), so one screenshot at a
 * fixed moment can catch them with their eyes closed (owner, 5 Dec).
 * Scenes with fighters on the Lobby's stage take a burst over about seven
 * seconds and keep the frame where every fighter's eyes are most open: the most dark pixels (pupils) in the top half of each
 * fighter's canvas, each against its own range in the burst. Measured on
 * Pyranda's head: 3,874 dark pixels with shut eyes, 10,360 open.
 */
const STAGE = ".fighter-rig-stage > canvas, #lobby-fighter-art > canvas";
async function eyesOpenShot(page: Page) {
  const boxes = (
    await page.evaluate((sel) => {
      const seen = new Set<Element>();
      return [...document.querySelectorAll(sel)]
        .filter((c) => !seen.has(c) && seen.add(c))
        .map((c) => c.getBoundingClientRect())
        .filter((b) => b.width > 40 && b.height > 40)
        .map((b) => [b.x, b.y, b.width, b.height]);
    }, STAGE)
  ).map((b) => b.map((v) => Math.round(v * 2)));
  const shots: { png: Buffer; dark: number[] }[] = [];
  for (let i = 0; i < 16; i++) {
    const png = await page.screenshot();
    const { width, data } = decodePng(png);
    const dark = boxes.map(([x, y, w, h]) => {
      let n = 0;
      for (let yy = y; yy < y + h / 2; yy++)
        for (let xx = x; xx < x + w; xx++) {
          const k = (yy * width + xx) * 4;
          // Dark by luminance: pupils are near-black or a deep brown/navy.
          if (0.3 * data[k] + 0.59 * data[k + 1] + 0.11 * data[k + 2] < 42) n++;
        }
      return n;
    });
    shots.push({ png, dark });
    await page.waitForTimeout(280);
  }
  // Each fighter against its own range in the burst: the dark background
  // behind it (a den's dark panels) stays the same in every frame, and
  // shut eyes take a few thousand pupil pixels away.
  const lo = boxes.map((_, i) => Math.min(...shots.map((s) => s.dark[i])));
  const hi = boxes.map((_, i) => Math.max(...shots.map((s) => s.dark[i])));
  const score = (s: (typeof shots)[number]) =>
    Math.min(...s.dark.map((d, i) => (d - lo[i]) / Math.max(1, hi[i] - lo[i])));
  // EYES_DEBUG=1 prints each frame's counts, to check a burst caught a blink.
  if (process.env.EYES_DEBUG)
    console.log(shots.map((s) => s.dark.join("/")).join("  "));
  return shots.reduce((a, b) => (score(b) > score(a) ? b : a)).png;
}
const EYES = new Set(["lobby", "party", "languages"]);

/**
 * How the README frames a shared fight scene (scripts/app-store/scenes.ts):
 * where the fighters stand, so no name, prop or HUD covers a face, and how
 * many ticks more it plays. `spots` are offsets from the raid's boss,
 * `places` are points on the court, both in the order the scene adds them.
 */
const FRAMING: Record<
  string,
  { spots?: number[][]; places?: number[][]; more?: number }
> = {
  raid: {
    // All before it: Lumiwick turns to whoever it aims at.
    spots: [
      [-200, 90],
      [200, 90],
      [-90, 210],
      [100, 210],
    ],
    // Until the ring is on its way out.
    more: 21,
  },
  teams: {
    places: [
      [640, 560],
      [430, 540],
      [860, 550],
      [470, 700],
    ],
    more: 6,
  },
  ffa: {
    places: [
      [620, 540],
      [810, 580],
      [420, 440],
      [990, 400],
    ],
  },
};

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
      const framing = FRAMING[scene.name] ?? {};
      await page.addInitScript(({ spots, places }) => {
        Object.assign(window, { __spots: spots, __places: places });
      }, framing);
      await player(page);
      await scene.capture(page);
      // A few ticks at a time: in one leap a boss is caught halfway through a
      // turn, with its back to everyone (Lumiwick, 2 Jan).
      for (let left = framing.more ?? 0; left > 0; left -= 3)
        await play(page, Math.min(left, 3));
      // Poster, the look players have.
      expect(
        await page.evaluate(() => document.documentElement.dataset.ui),
      ).toBe("poster");
      // The picture first: an ultimate's name is only up for a moment, and the
      // check below takes longer than that on a slow machine.
      const picture = EYES.has(scene.name)
        ? await eyesOpenShot(page)
        : await page.screenshot();
      // No word in a fallback font (font-fallback.ts); in the languages
      // scene (Japanese) only the CJK letters may use the system's fonts.
      await assertNoFontFallback(page, `readme ${scene.name}`);
      mkdirSync(OUT, { recursive: true });
      writeFileSync(`${OUT}/${scene.name}.png`, picture);
    } finally {
      await context.close();
    }
  });
