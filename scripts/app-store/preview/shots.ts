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
import { readFileSync } from "node:fs";
import type { Spot } from "./battle-sim";
import { cameraView, show, showSteered, startBattle } from "./battles";
import { OUT } from "./devices";
import { direct } from "./director";
import { keepClear } from "./callout-room";
import { FIGHTS, WARM } from "./fights";
import { FPS } from "./film";
import type { PreviewDevice } from "./devices";

/**
 * What a player's thumbs are on, hidden in the film only (the game is
 * unchanged), as scripts/pvp-video's phone view: the touch controls, the
 * settings button and ping, toasts, chat, the Plaza's Dash and Jump, the
 * Wardrobe stage's Hold to compare, and a PvP match's score badge (names,
 * scores, clock, round: owner, 18 Dec: "Bỏ thanh tỉ số trong video apple
 * ra đi"; a raid's and the Spire's boss bars stay, they are no score).
 * What a viewer reads stays: the names and health over the fighters. The
 * store build has no beta mark either.
 */
export const FILM_CSS = `
  #mobile-controls, #abilities, #battle-menu, .ping-badge, #toast,
  #spectate, .mobile-howto, .brief-keys, #chat-button, #battle-chat,
  .pz-actions, .pz-joy, .beta-tag,
  [data-preview-compare="hold"],
  #hud.hud-badge { display: none !important; }
`;

export type Shot = {
  name: string;
  /** Seconds filmed (the edit takes its part of them). */
  seconds: number;
  /** Stages the scene; the page's clock is installed, still running. */
  stage: (page: Page, device: PreviewDevice) => Promise<void>;
  /**
   * Frames of game time played before filming (art loads, a fight's bots
   * close in): beforeFrame gets -warm to -1 for them.
   */
  warm?: number;
  beforeFrame?: (page: Page, f: number) => Promise<void>;
  /** After the warm-up, before the first filmed frame. */
  beforeFilm?: (page: Page, device: PreviewDevice) => Promise<void>;
};

const at = (s: number) => Math.round(s * FPS);

/**
 * A fight shot (fights.ts): the snapshots cast.ts dumped, one a frame, the
 * warm-up's first (the bots close in, the art loads), then the filmed part
 * with the director's camera (director.ts) on the game camera.
 */
function fight(name: string): Shot {
  const f = FIGHTS[name];
  let track: ReturnType<typeof direct> = [];
  return {
    name,
    seconds: f.seconds,
    warm: WARM,
    async stage(page) {
      if (f.battle.kind === "spire") await openLobby(page);
      else await openHub(page);
      await startBattle(page, f.battle, name);
    },
    async beforeFilm(page, device) {
      const where: Spot[][] = JSON.parse(
        readFileSync(`${OUT}/dumps/${name}-spots.json`, "utf8"),
      );
      const framing = {
        view: await cameraView(page),
        maxZoom: f.camera.maxZoom,
        wholeParty: f.camera.wholeParty,
      };
      // Ultimates' names clear of the HUD and the captions, from the last
      // measuring run of this shot (callout-room.ts).
      const clear = keepClear(device.name, name, device.viewport);
      track = direct(where.slice(WARM), { ...framing, keepClear: clear });
      const plain = direct(where.slice(WARM), framing);
      const moved = track.filter(
        (s, i) => s.y !== plain[i].y || s.z !== plain[i].z,
      ).length;
      console.log(
        `${device.name} ${name} camera: view ${framing.view.width.toFixed(0)} x ${framing.view.height.toFixed(0)}, ` +
          (clear
            ? `${moved} frames moved to keep ultimates' names clear`
            : "not measured yet: framed without keeping names clear"),
      );
    },
    // Frames count from the filmed part's start; the warm-up's are negative.
    async beforeFrame(page, frame) {
      if (frame < 0) await show(page, WARM + frame);
      else await showSteered(page, WARM + frame, track[frame]);
    },
  };
}

export const SHOTS: Shot[] = [
  fight("ffa"),
  fight("duel"),
  fight("teams"),
  fight("raid"),
  fight("spire"),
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
      // The Plaza's balance (the harness's 2,340): one balance on every screen.
      await shopServer(page, { balance: 2340, owned: FITS.map((f) => f.id) });
      await openLobby(page);
      await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
      await expect(page.locator(".fit-room")).toBeVisible();
      await pick(page, FITS[0].id);
    },
    async beforeFrame(page, f) {
      const k = FITS.findIndex((_, i) => i > 0 && f === at(i * FIT_EVERY));
      if (k > 0) await pick(page, FITS[k].id);
    },
  },
];

/**
 * Seconds each fit is on the stage before the next: long enough to see,
 * short enough that the Mythical, last, holds the end of the cut.
 */
const FIT_EVERY = 0.9;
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
