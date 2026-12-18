/**
 * The previews' shots (README.md here, "The script"): how each is staged,
 * how long it runs and what happens on which frame. Every shot is the real
 * client; the fights are the game's simulation played by its bots
 * (battles.ts).
 */
import { expect, type Page } from "@playwright/test";
import {
  openHub,
  openLobby,
  openPlaza,
  settle,
} from "../../../tests/visual/helpers";
import { shopServer } from "../../../tests/visual/shop-server";
import { spire as spireScene } from "../scenes";
import { startBattle, tick, type Battle } from "./battles";
import { FPS } from "./film";
import type { PreviewDevice } from "./devices";

/**
 * What a player's thumbs are on, hidden in the film only (the game is
 * unchanged), as scripts/pvp-video's phone view: the touch controls, the
 * settings button and ping, toasts, chat. What a viewer reads stays: names,
 * health, score and clock. The store build has no beta mark either.
 */
export const FILM_CSS = `
  #mobile-controls, #abilities, #battle-menu, .ping-badge, #toast,
  #spectate, .mobile-howto, .brief-keys, #chat-button, #battle-chat,
  .pz-actions, .pz-joy, .beta-tag { display: none !important; }
`;

export type Shot = {
  name: string;
  /** Seconds filmed (the edit takes its part of them). */
  seconds: number;
  /** Stages the scene; the page's clock is installed, still running. */
  stage: (page: Page, device: PreviewDevice) => Promise<void>;
  /** Real-time warm-up after staging (art loads), in frames of game time. */
  warm?: number;
  beforeFrame?: (page: Page, f: number) => Promise<void>;
};

const at = (s: number) => Math.round(s * FPS);

/** A bot fight shot: warm-up ticks, then a tick a frame, ultimates on cue. */
function fight(
  name: string,
  battle: Battle,
  seconds: number,
  ults: [seconds: number, seat: string][] = [],
): Shot {
  return {
    name,
    seconds,
    warm: 75,
    async stage(page) {
      await openHub(page);
      await startBattle(page, battle);
    },
    async beforeFrame(page, f) {
      await tick(
        page,
        ults.filter(([s]) => at(s) === f).map(([, seat]) => seat),
      );
    },
  };
}

export const SHOTS: Shot[] = [
  // Free-for-all: the hook (0–3 s) and the chaos after the 2v2.
  fight(
    "ffa",
    {
      kind: "pvp",
      mode: "ffa",
      arena: "ember-forge",
      fighters: [
        ["Blaze", "pyranda"],
        ["Zap", "voltkit"],
        ["Frost", "glacelle"],
        ["Ink", "shadopus"],
      ],
      seed: 11,
    },
    8,
    [
      [1.2, "p2"],
      [4.6, "p3"],
      [5.4, "me"],
    ],
  ),
  // Duel ending on Pyranda's Chestnut Storm.
  fight(
    "duel",
    {
      kind: "pvp",
      mode: "duel",
      arena: "tide-pools",
      fighters: [
        ["Blaze", "pyranda"],
        ["Frost", "cindrake"],
      ],
      floors: [0.45, 0.2],
      seed: 3,
    },
    8,
    [[5.2, "me"]],
  ),
  fight(
    "teams",
    {
      kind: "pvp",
      mode: "teams",
      arena: "shifting-ruins",
      fighters: [
        ["Blaze", "pyranda"],
        ["Zap", "voltkit"],
        ["Moss", "halcyra"],
        ["Hoot", "tidefin"],
      ],
      seed: 5,
    },
    5,
    [
      [1.0, "p3"],
      [2.6, "p2"],
    ],
  ),
  // Cragmuff (id grumblecrag) and a party of four.
  fight(
    "raid",
    {
      kind: "raid",
      boss: "grumblecrag",
      fighters: [
        ["Blaze", "pyranda"],
        ["Frost", "glacelle"],
        ["Moss", "wombolder"],
        ["Hoot", "lumoth"],
      ],
      floors: [0.5, 0.5, 0.5, 0.5],
      seed: 9,
    },
    7,
    [
      [2.0, "p2"],
      [3.4, "me"],
      [4.6, "p4"],
    ],
  ),
  {
    // The Spire: floor 50's boss fight (scenes.ts), stepped a frame at a time.
    name: "spire",
    seconds: 4,
    async stage(page) {
      await spireScene.capture(page);
    },
    async beforeFrame(page) {
      await page.evaluate((dt) => (window as any).__spireStep(dt), 1 / FPS);
    },
  },
  {
    // The Plaza: the player strolls down from the fountain.
    name: "plaza",
    seconds: 3,
    warm: 60,
    async stage(page) {
      await openPlaza(page);
      await settle(page);
    },
    async beforeFrame(page, f) {
      if (f === at(0.3)) await page.keyboard.down("ArrowDown");
      if (f === at(2.0)) await page.keyboard.up("ArrowDown");
    },
  },
  {
    // The Fitting Room's Wardrobe: one champion through Rare, Epic,
    // Legendary and Mythical. The Wardrobe shows only skins the player
    // owns, so no price is on screen.
    name: "fitting",
    seconds: 5,
    warm: 30,
    async stage(page) {
      await shopServer(page, { balance: 6240, owned: FITS.map((f) => f.id) });
      await openLobby(page);
      await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
      await expect(page.locator(".fit-room")).toBeVisible();
      await pick(page, FITS[0].id);
    },
    async beforeFrame(page, f) {
      const k = FITS.findIndex((_, i) => i > 0 && f === at(i * 1.2));
      if (k > 0) await pick(page, FITS[k].id);
    },
  },
];

/** Pyranda's fits, one of each rarity (packages/shared/src/shop.ts). */
export const FITS = [
  { id: "pyranda-wayfarer", rarity: "rare" },
  { id: "pyranda-hero-squad", rarity: "epic" },
  { id: "pyranda-nova-vanguard", rarity: "legendary" },
  { id: "pyranda-goldmend", rarity: "mythical" },
];

async function pick(page: Page, id: string) {
  const tile = page.locator(`.fit-room [data-ui-item="${id}"]`);
  // A plain DOM click: the page's clock is stopped while filming, and
  // Playwright's own click waits on animation frames.
  await tile.evaluate((e) => {
    e.scrollIntoView({ block: "center" });
    (e as HTMLElement).click();
  });
}
