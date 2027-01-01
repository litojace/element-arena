/**
 * How far past a court's edges the camera sees, in the running client: a
 * fighter at each wall in play, with a hit's hardest push, at a round's end
 * and the match's, watched, and in practice. Prints the furthest of each
 * screen; docs/modeled-courts.md, "Room for the camera".
 *
 *   SIZES=667x375,1024x768 npx playwright test --config scripts/court-blender/look/playwright.config.ts "/reach.spec"
 */
import { test, type Page } from "@playwright/test";
import { CAMERA_PUSH } from "../../../apps/client/src/battle/camera-push";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  startPractice,
} from "../../../tests/visual/helpers";

const COURT = process.env.COURT ?? "sandstorm-canyon";
const SIZES = (
  process.env.SIZES ??
  "667x375,844x390,852x393,932x430,1024x768,1376x1032,1440x900,2560x1080"
).split(",");
const WALLS = [
  [800, 20],
  [20, 20],
  [1580, 20],
  [20, 880],
  [1580, 880],
];

type Reach = { top: number; left: number; right: number; bottom: number };

/** Keeps the furthest seen of every frame drawn, the hardest push added. */
const record = (page: Page) =>
  page.evaluate((strong) => {
    const w = window as any,
      scene = w.__reachGame.scene.getScene("arena");
    const none = () => ({ top: 0, left: 0, right: 0, bottom: 0 });
    w.__reach = none();
    w.__reachSoFar = () => {
      const seen = w.__reach;
      w.__reach = none();
      return seen;
    };
    w.__reachGame.events.on("postrender", () => {
      const camera = scene.cameras.main,
        view = camera.worldView,
        push = (strong * camera.width) / camera.zoom,
        seen = w.__reach;
      seen.top = Math.max(seen.top, -view.y + push);
      seen.left = Math.max(seen.left, -view.x + push);
      seen.right = Math.max(seen.right, view.right - 1600 + push);
      seen.bottom = Math.max(seen.bottom, view.bottom - 900 + push);
    });
  }, CAMERA_PUSH.strong);

const told = async (page: Page, size: string, when: string) => {
  const seen: Reach = await page.evaluate(() => (window as any).__reachSoFar());
  const words = Object.entries(seen).map(([k, v]) => `${k} ${Math.round(v)}`);
  console.log(
    `REACH ${size.padEnd(10)} ${when.padEnd(12)} ${words.join("  ")}`,
  );
};

/** `changes` in the snapshot, then some beats for the camera to get there. */
async function shown(page: Page, changes: object, me: object = {}, beats = 6) {
  for (let i = 0; i < beats; i++) {
    await page.evaluate(
      ({ changes, me }) => {
        const w = window as any,
          mine = w.__snap.players.find((p: any) => !p.raidBoss);
        Object.assign(w.__snap, changes);
        Object.assign(mine, { vx: 0, vy: 0 }, me);
        w.__snap.time += 0.2;
        w.__push();
      },
      { changes, me },
    );
    await page.waitForTimeout(160);
  }
}

for (const size of SIZES)
  test(`how far the camera sees at ${size}`, async ({ browser }) => {
    const [width, height] = size.split("x").map(Number),
      touch = width < 1400;
    const open = async (room: "pvp" | "practice") => {
      const context = await browser.newContext({
        viewport: { width, height },
        isMobile: touch,
        hasTouch: touch,
      });
      const page = await context.newPage();
      await exposeBattleGame(page, "__reachGame");
      await openHub(page);
      await page.evaluate(
        ([room, arena]) =>
          (window as any).__room(
            room,
            room === "pvp" ? { mode: "duel", phase: "playing", arena } : {},
          ),
        [room, COURT],
      );
      await openPlayPanel(page);
      return page;
    };
    const match = await open("pvp");
    await createRoom(match);
    await pushUntilBattle(match);
    await record(match);
    for (const [x, y] of WALLS)
      await shown(match, { phase: "playing", remaining: 3 }, { x, y });
    await told(match, size, "play");
    const won = { roundWinner: "me", roundWinnerTeam: 0, winner: "me" };
    for (const phase of ["intermission", "finished"])
      for (const [x, y] of WALLS.slice(0, 3)) {
        await shown(match, { phase: "playing", remaining: 60 }, { x, y }, 3);
        await shown(match, { phase, remaining: 6, ...won }, { x, y }, 12);
      }
    await told(match, size, "round, match");
    await match.context().close();

    const practice = await open("practice");
    await startPractice(practice);
    await pushUntilBattle(practice);
    await record(practice);
    for (const [x, y] of WALLS) await shown(practice, {}, { x, y });
    await told(practice, size, "practice");
    await practice.context().close();

    // Nobody in this room is you: you are watching.
    const watched = await open("pvp");
    await watched.evaluate(() => {
      const w = window as any,
        reply = w.__reply;
      for (const p of w.__snap.players) if (p.id === "me") p.id = "m1";
      w.__reply = (ev: string, d: unknown) =>
        ev === "watch" ? { ok: true, code: w.__snap.code } : reply(ev, d);
    });
    await watched.fill(
      "#code",
      await watched.evaluate(() => (window as any).__snap.code),
    );
    await watched.click("#watch");
    await shown(watched, {}, {}, 10);
    await record(watched);
    await shown(watched, {}, { x: 800, y: 20 });
    await told(watched, size, "watching");
    await watched.context().close();
  });
