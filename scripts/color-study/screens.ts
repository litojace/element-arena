/**
 * The screens the color study shoots, staged in the visual harness. One entry
 * per picture: how to get there from a fresh page.
 */
import { expect, type Page } from "@playwright/test";
import {
  createRoom,
  hubMenu,
  openLobby,
  openPlayModes,
  openPlayPanel,
  openPlaza,
  openRaidHall,
  pickRoomMode,
  playMode,
  pushUntilBattle,
  settle,
  startPractice,
} from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { pinShopClock } from "../../tests/visual/shop-clock";
import { FRIENDS, journeyAfter, MAIL, MISSIONS, STATS } from "./fixtures";

export type Screen = { name: string; open: (page: Page) => Promise<void> };

/** A Lobby whose Shop is stocked and whose player has coins to spend. */
async function lobby(page: Page) {
  await pinShopClock(page);
  await shopServer(page, {
    balance: 6240,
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
}
/** One of the Lobby's screens, from its rail (or PLAY, for raids). */
const hub =
  (action: string, then?: (page: Page) => Promise<void>) =>
  async (page: Page) => {
    await lobby(page);
    await hubMenu(page, action);
    await settle(page);
    await then?.(page);
  };
const push = (page: Page, change: string) =>
  page.evaluate((change) => {
    const w = window as any;
    new Function("s", change)(w.__snap);
    w.__push();
  }, change);
/** A match of the harness's prepared room, its court on show. */
async function match(page: Page, kind: string, options: object) {
  await openLobby(page);
  await page.evaluate(([k, o]) => (window as any).__room(k, o), [
    kind,
    options,
  ] as const);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
}
/** A rated duel just ended and saved: its rewards show, tile by tile. */
const results = (win: boolean) => async (page: Page) => {
  await page.addInitScript((journey) => {
    const w = window as any;
    w.__economyPatch = {
      journey: { ...journey, xp: 10, recent: [] },
      balance: 6240,
    };
    w.__after = { journey, balance: 6335 };
    w.__progress = {
      matches: 5,
      wins: 3,
      fighters: { voltkit: { matches: 5, wins: 3 } },
      achievements: [],
      season: { id: "2026-11", matches: 5, wins: 3 },
    };
  }, journeyAfter("match:study"));
  await openLobby(page);
  await page.evaluate(() => (window as any).__room("practice"));
  await startPractice(page);
  await pushUntilBattle(page);
  await page.evaluate(
    ({ win, stats }) => {
      const w = window as any;
      const reply = w.__reply;
      const rating = win ? 1132 : 1096;
      w.__reply = (ev: string, data: unknown) =>
        ev === "match-report"
          ? {
              ok: true,
              report: {
                confirmed: true,
                records: [{ id: "kai-id", name: "Kai", wins: 2, losses: 1 }],
                achievements: [],
                rating: {
                  rating,
                  before: 1110,
                  matches: 9,
                  rank: win ? "Flare III" : "Spark I",
                  previousRank: "Flare III",
                  next: win
                    ? { name: "Flare II", at: 1140 }
                    : { name: "Flare III", at: 1105 },
                },
              },
            }
          : reply(ev, data);
      delete w.__snap.practice;
      const rival = w.__snap.players.find((p: any) => p.id !== "me");
      const me = w.__snap.players.find((p: any) => p.id === "me");
      rival.name = "Kai";
      me.name = "Blaze";
      Object.assign(me.stats, stats[win ? 0 : 1]);
      Object.assign(rival.stats, stats[win ? 1 : 0]);
      Object.assign(w.__snap, {
        phase: "finished",
        matchId: "study",
        winner: win ? "me" : rival.id,
        vsBot: null,
        activityStatus: "saved",
        scores: { me: win ? 3 : 1, [rival.id]: win ? 1 : 3 },
      });
      w.__push();
    },
    { win, stats: STATS },
  );
  await expect(page.locator(".action-overlay h2")).toBeVisible();
  await page.evaluate(() => {
    const w = window as any;
    w.__economyPatch = w.__after;
    w.__sock.fire("economy-changed");
  });
  await expect(page.locator('.rw-tile[data-rw="xp"]')).toBeVisible();
  await page.evaluate(() => (window as any).__push());
  await settle(page);
};
const room = (code: string, host: string, mode: string, rest: object) => ({
  code,
  host,
  mode,
  players: 1,
  size: 4,
  locked: false,
  playing: false,
  ...rest,
});

export const SCREENS: Screen[] = [
  { name: "lobby", open: lobby },
  {
    name: "play-modes",
    async open(page) {
      await lobby(page);
      await openPlayModes(page);
      await settle(page);
    },
  },
  {
    name: "play-modes-party",
    async open(page) {
      await lobby(page);
      await openPlayModes(page);
      await page.click('.play-modes [data-play-tab="party"]');
      await settle(page);
    },
  },
  {
    name: "rooms-list",
    async open(page) {
      await lobby(page);
      await page.evaluate(
        (rooms) => {
          const w = window as any;
          const base = w.__reply;
          w.__reply = (ev: string, data: unknown) =>
            ev === "rooms-list"
              ? {
                  ok: true,
                  rooms,
                  parties: [
                    {
                      code: "PPPP22",
                      host: "Lumi Fan",
                      plan: "teams",
                      players: 2,
                      size: 4,
                    },
                  ],
                }
              : ev === "party-list"
                ? { ok: true }
                : base?.(ev, data);
        },
        [
          room("AAAA22", "Mochi Main", "teams", { players: 3 }),
          room("BBBB33", "kitkat", "duel", { size: 2, locked: true }),
          room("CCCC44", "Zuzu", "ffa", { random: true, players: 2 }),
          room("FFFF77", "Taro", "teams", { players: 4, playing: true }),
        ],
      );
      await openPlayModes(page);
      await page.click('.play-modes [data-play-tab="party"]');
      await page.click('.play-modes [data-play="room"]');
      await expect(page.locator(".rooms-screen")).toBeVisible();
      await settle(page);
    },
  },
  {
    name: "room",
    async open(page) {
      await openLobby(page);
      await page.evaluate(() =>
        (window as any).__room("pvp", { mode: "teams", phase: "lobby" }),
      );
      await openPlayPanel(page);
      await pickRoomMode(page, "teams");
      await createRoom(page);
      await expect
        .poll(async () => {
          await page.evaluate(() => (window as any).__push());
          return page.locator(".room-screen.is-pick > .pick-room").count();
        })
        .toBe(1);
    },
  },
  { name: "roster", open: hub("fighters") },
  {
    name: "roster-end",
    open: hub("fighters", async (page) => {
      await page.locator("[data-roster-card]").last().scrollIntoViewIfNeeded();
    }),
  },
  {
    name: "fighter-page",
    open: hub("fighters", async (page) => {
      await page.click('[data-roster-card="pyranda"]');
      await page.waitForTimeout(600);
      const more = page.locator("[data-roster-details], [data-roster-page]");
      if (await more.count()) await more.first().click();
    }),
  },
  { name: "shop", open: hub("shop") },
  {
    name: "shop-skins",
    open: hub("shop", async (page) => {
      await page.click('[data-ui-section="skins"]');
      await page.click('.fit-room [data-ui-item="pyranda-nova-vanguard"]');
      await settle(page);
    }),
  },
  { name: "wardrobe", open: hub("wardrobe") },
  {
    name: "missions",
    async open(page) {
      await page.addInitScript((m) => {
        (window as any).__missions = m;
      }, MISSIONS);
      await hub("missions")(page);
    },
  },
  { name: "journey", open: hub("journey") },
  { name: "ranks", open: hub("ranks") },
  {
    name: "friends",
    async open(page) {
      await page.addInitScript((f) => {
        (window as any).__friends = f;
      }, FRIENDS);
      await hub("friends")(page);
    },
  },
  {
    name: "mail",
    async open(page) {
      await lobby(page);
      // The harness answers the page's own fetch, so the mail goes there too.
      await page.evaluate((mail) => {
        const asked = window.fetch.bind(window);
        window.fetch = async (input, init) => {
          const url = new URL(
            String(input instanceof Request ? input.url : input),
            location.href,
          );
          return url.pathname === "/api/mail"
            ? Response.json(mail)
            : asked(input, init);
        };
        (window as any).__sock.fire("mail");
      }, MAIL());
      await page.locator("#chat-button").click();
      await settle(page);
      const system = page.locator('[data-chat-tab="system"]');
      if (await system.count()) await system.click();
    },
  },
  {
    name: "settings",
    async open(page) {
      await lobby(page);
      await page.click("#home-settings");
      await settle(page);
    },
  },
  {
    name: "raids",
    async open(page) {
      await lobby(page);
      await openRaidHall(page);
      await settle(page);
    },
  },
  {
    name: "raid-boss",
    async open(page) {
      await lobby(page);
      await openRaidHall(page);
      await page.click('[data-raid-card="grumblecrag"]');
      await settle(page);
    },
  },
  {
    name: "raid-briefing",
    async open(page) {
      await match(page, "raid", { boss: "prismatail" });
      await push(page, `s.phase = "briefing";`);
      await expect(page.locator(".rc-card.is-briefing")).toBeVisible();
    },
  },
  {
    name: "spire",
    async open(page) {
      await lobby(page);
      await playMode(page, "spire");
      await settle(page);
    },
  },
  {
    name: "battle",
    open: (page) => match(page, "pvp", { mode: "duel", phase: "playing" }),
  },
  { name: "results-win", open: results(true) },
  { name: "results-loss", open: results(false) },
  {
    name: "toast",
    async open(page) {
      await lobby(page);
      await page.evaluate(() => {
        const t = document.getElementById("toast")!;
        t.textContent = "Saved. Looking sharp!";
        t.dataset.kind = "ok";
        t.classList.add("show");
      });
    },
  },
  {
    name: "confirm",
    async open(page) {
      await lobby(page);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await page.click(".fit-deal");
      await page.click("[data-fit-buy]");
      await settle(page);
    },
  },
  {
    name: "sign-in",
    async open(page) {
      await lobby(page);
      await page.click("#home-settings");
      await page.click('[data-settings-tab="account"]');
      await page.click("#settings-logout");
      await settle(page);
    },
  },
  { name: "plaza", open: async (page) => void (await openPlaza(page)) },
];
