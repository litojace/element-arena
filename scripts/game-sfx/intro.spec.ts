/**
 * The way into a match for the owner to hear with it: the Lobby, PLAY, 2v2,
 * the search, the pick room and the loading screen, on the real client, up to
 * the match's first countdown.
 *
 *   ROUND=<dump.json> PLAYER=<seat> OUT=<folder> npx playwright test \
 *     --config scripts/game-sfx/playwright.config.ts intro.spec.ts --trace off
 *
 * Writes intro.mp4 and intro.json: every sound the menus asked the game for
 * and when (wired, not guessed), which skill-sfx/play-match.spec.ts plays
 * before the match (BEFORE=intro.json). STILLS=1 saves a PNG every second.
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { openHub, skipTour } from "../../tests/visual/helpers";
import { FPS, film, freezeClock } from "../app-store/preview/film";
import { asSeat, followSeat } from "../pvp-video/timeline";

const OUT = resolve(process.env.OUT ?? "game-sfx");
const SECONDS = 15;
const NAMES = (process.env.NAMES ?? "You,Milo,Juno,Kai").split(",");

/** Answers PLAY's search as the server does, and keeps the match's players. */
async function serveMatch(page: Page, opening: object) {
  await page.evaluate((opening) => {
    const w = window as any;
    w.__room("pvp", { mode: "teams", phase: "lobby" });
    const base = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "quick-join"
        ? { ok: true, queued: true, online: 3 }
        : base(ev, data);
    const { code } = w.__snap;
    w.__opening = { ...opening, code };
    // Come in before anyone fights: yours still to choose.
    w.__snap = {
      ...w.__opening,
      phase: "lobby",
      players: w.__opening.players.map((p: any) => ({
        ...p,
        character: p.id === "me" ? "astrabun" : p.character,
        ready: false,
        locked: p.id !== "me" || undefined,
      })),
    };
    w.__found = () =>
      w.__sock.fire("quick-found", { ok: true, id: "me", token: "t", code });
    w.__brief = () => {
      w.__snap = { ...w.__opening, phase: "briefing", remaining: 20 };
    };
  }, opening);
}

/** Every sound the menus ask the game for, with the frame it came on. */
const listen = (page: Page, module: string) =>
  page.evaluate(async (module) => {
    const w = window as any;
    const { AudioManager } = await import(/* @vite-ignore */ module);
    w.__asked = [];
    w.__frame = 0;
    for (const name of ["cue", "menu", "setTheme"]) {
      const real = AudioManager.prototype[name];
      AudioManager.prototype[name] = function (id: string) {
        w.__asked.push([w.__frame, name, id]);
        return real.call(this, id);
      };
    }
  }, module);

test("the way into the match", async ({ browser }) => {
  test.setTimeout(3_600_000);
  mkdirSync(OUT, { recursive: true });
  const dump = JSON.parse(readFileSync(resolve(process.env.ROUND!), "utf8"));
  const seat = Number(process.env.PLAYER ?? followSeat(dump));
  const opening = asSeat(dump.snaps[0], seat) as any;
  opening.players.forEach((p: any, i: number) => (p.name = NAMES[i]));
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await skipTour(page);
  // The page's own copy of the module: the address it loads it by.
  let module = "";
  page.on("request", (r) => {
    if (/\/client\/src\/audio\.ts(\?|$)/.test(r.url())) module = r.url();
  });
  await page.clock.install();
  const errors = await openHub(page);
  await serveMatch(page, opening);
  expect(module, "audio.ts on the page").not.toBe("");
  await listen(page, module);
  await freezeClock(page);
  const press = (selector: string) => page.locator(selector).first().tap();
  const mine = opening.players.find((p: any) => p.id === "me").character;
  const steps: [at: number, what: () => Promise<unknown>][] = [
    [1, () => press('[data-lobby-step="1"]')],
    [2.4, () => press("#lobby-play")],
    [4.2, () => press('.play-modes .pm-card[data-play="teams"]')],
    [6.5, () => page.evaluate(() => (window as any).__found())],
    [
      8.4,
      () =>
        press(
          `.pick-room [data-pick-focus="${mine}"], .pick-room [data-character="${mine}"]`,
        ),
    ],
    [9.8, () => press("[data-pick-lock]")],
    [11, () => page.evaluate(() => (window as any).__brief())],
  ];
  const at = (s: number) => Math.round(s * FPS);
  await film(
    page,
    join(OUT, "intro.mp4"),
    at(SECONDS),
    async (_, f) => {
      await page.evaluate((f) => ((window as any).__frame = f), f);
      for (const [s, act] of steps) if (f === at(s)) await act();
      if (f > at(6.5)) await page.evaluate(() => (window as any).__push());
    },
    async (_, f) => {
      if (process.env.STILLS && f % FPS === 0)
        await page.screenshot({
          path: join(OUT, `intro-${String(f / FPS).padStart(2, "0")}.png`),
          animations: "allow",
        });
    },
  );
  const asked: [number, string, string][] = await page.evaluate(
    () => (window as any).__asked,
  );
  // A screen redrawn asks for its song again: only the change is heard.
  let song = "";
  const sounds = asked
    .filter(
      ([, how, id]) => how !== "setTheme" || (song !== id && !!(song = id)),
    )
    .map(([f, how, id]) => ({ at: f / FPS, how, id }));
  writeFileSync(
    join(OUT, "intro.json"),
    JSON.stringify({ seconds: SECONDS, sounds }, null, 1),
  );
  console.log(JSON.stringify(sounds));
  expect(errors).toEqual([]);
  await context.close();
});
