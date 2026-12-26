import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { holdClock } from "./canvas-on-top";
import { ROUND_END_SHOT } from "../../apps/client/src/battle/round-end-shot";

/*
 * A PvP round's end (owner, 16 Dec 2026): the camera stays on your fighter,
 * in every mode (Arcade included), near the court's top edge, at its top
 * wall and mid-court. Your fighter and its ring keep 8 px from the break's
 * words (the round line, "… TAKES THE ROUND", "Next round in…"); the name
 * plate is whole, 8 px from the words and the score and off the fighter's
 * art, or hidden for the break; the view never goes past the court's
 * painted world (battle/camera-subject.ts, battle/break-banner.ts).
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "932x430", width: 932, height: 430, phone: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
const SPOTS = [
  { name: "near the top edge", at: [1250, 230] },
  { name: "at the top wall", at: [400, 40] },
  { name: "mid-court", at: [700, 520] },
] as const;

/** Push the fake server's snapshot `n` times, a beat apart. */
async function beats(page: Page, n: number) {
  for (let i = 0; i < n; i++) {
    await page.evaluate(() => {
      const w = window as any;
      w.__snap.time += 0.2;
      w.__push();
    });
    await page.waitForTimeout(200);
  }
}

/**
 * Once the round's push-in (battle/round-end-shot.ts) has run its course
 * and the camera holds still: the shot whose clearances count. Returns the
 * push's zoom, or 0 while it is still moving.
 *
 * "Run its course" is read from the push itself: the zoom the scene last
 * drew has reached the push's target. The clock alone is not enough. The
 * scene works the zoom out once a frame, so after a stall (CI's renderer
 * can go most of a second without a frame) the push's time is up while the
 * last frame drawn is still part-way in, and with no frame the camera
 * "holds still" too: a phone's 1.2 read 1.1914 (main's full run
 * 50625596135, 20 Dec 2026).
 */
function pushSettled(page: Page) {
  return page.evaluate(async () => {
    const w = window as any;
    const scene = w.__roundEndGame.scene.getScene("arena"),
      shot = scene.roundEndShot,
      zoom = () => scene.cameras.main.zoomX as number;
    const arrived = () =>
      !!shot.push && Math.abs(shot.last - shot.push.target) < 1e-9;
    if (!arrived()) return 0;
    const before = zoom();
    await new Promise((done) => setTimeout(done, 300));
    return arrived() && Math.abs(zoom() - before) < 1e-4
      ? (shot.last as number)
      : 0;
  });
}

/** Room kept from the break's words and the score (CSS px; LEAD's review, 16 Dec 2026). */
const CLEAR = 8;

/** What is too close to the break's words or the score ("" when nothing). */
function overlaps(page: Page) {
  return page.evaluate((CLEAR) => {
    const w = window as any;
    const scene = w.__roundEndGame.scene.getScene("arena"),
      v = scene.cameras.main.worldView,
      game = document.getElementById("game")!.getBoundingClientRect(),
      me = w.__snap.players.find((p: any) => p.id === "me");
    type Box = { left: number; top: number; right: number; bottom: number };
    const boxes = (selector: string): Box[] =>
      Array.from(document.querySelectorAll(selector))
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.height > 0 && r.width > 0);
    const words = boxes("#arena-overlay.is-break > .round-break > *");
    if (!words.length) return "no break words";
    // The score badge and the phase chip under it.
    const score = boxes("#hud, #phase-label");
    const toCss = (x: number, y: number) => ({
      x: game.left + ((x - v.x) / v.width) * game.width,
      y: game.top + ((y - v.y) / v.height) * game.height,
    });
    // The fighter: its art from the head down, and its ring under the feet.
    const a = toCss(me.x - 36, me.y - 60),
      b = toCss(me.x + 36, me.y + 34);
    const body = { left: a.x, top: a.y, right: b.x, bottom: b.y };
    const near = (p: Box, q: Box, room: number) =>
      p.left < q.right + room &&
      q.left - room < p.right &&
      p.top < q.bottom + room &&
      q.top - room < p.bottom;
    const out: string[] = [];
    for (const r of words) if (near(body, r, CLEAR)) out.push("fighter");
    // The plate: whole and clear, or hidden for the break (never faded).
    const plateEl = document.querySelector<HTMLElement>(
      '.battle-nameplate[data-fighter="me"]',
    )!;
    const plate = plateEl.getBoundingClientRect();
    if (!plateEl.hidden && plate.height > 0) {
      if (Number(getComputedStyle(plateEl).opacity) < 1)
        out.push("plate half shown");
      for (const r of words)
        if (near(plate, r, CLEAR)) out.push("name plate on the words");
      for (const r of score)
        if (near(plate, r, CLEAR)) out.push("name plate on the score");
      // Its health bar never covers the fighter's art.
      if (plate.bottom > body.top + 0.5) out.push("name plate on the fighter");
    }
    // Never under the touch controls (the joystick, the skill buttons).
    for (const r of boxes(".touch-pad .joystick, .touch-buttons > button"))
      if (near(body, r, 0)) out.push("fighter under the controls");
    if (body.bottom > game.bottom) out.push("feet off screen");
    if (body.left < game.left || body.right > game.right)
      out.push("fighter off the side");
    // Never past the court's painted world (its stands and what lies
    // beyond them: arena-courts.ts STANDS + COURT_BEYOND).
    if (v.y < -(96 + 192) - 0.5) out.push("view past the painted world");
    return [...new Set(out)].join(", ");
  }, CLEAR);
}

for (const size of SIZES)
  for (const mode of ["duel", "teams", "arcade"] as const)
    test(`a ${mode} round's end keeps your fighter clear of its words at ${size.name}`, async ({
      browser,
    }, info) => {
      test.setTimeout(180_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await exposeBattleGame(page, "__roundEndGame");
        await openHub(page);
        await page.evaluate(
          (mode) =>
            (window as any).__room("pvp", {
              mode: mode === "arcade" ? "duel" : mode,
              phase: "playing",
              arena: "classic",
            }),
          mode,
        );
        await openPlayPanel(page);
        await createRoom(page);
        await pushUntilBattle(page);
        if (size.island) await setInsets(page, ISLAND);
        for (const spot of SPOTS) {
          // In play, there…
          await page.evaluate(
            ([at, arcade]) => {
              const w = window as any,
                s = w.__snap;
              s.phase = "playing";
              s.remaining = 60;
              // Arcade (owner, 16 Dec 2026): it follows your fighter too.
              if (arcade)
                s.arcade = {
                  id: "meteor-mayhem",
                  week: "2026-12-14",
                  meteors: [],
                };
              for (const p of s.players) p.hp = 100;
              Object.assign(
                s.players.find((p: any) => p.id === "me"),
                { x: at[0], y: at[1], vx: 0, vy: 0 },
              );
              w.__push();
            },
            [spot.at, mode === "arcade"] as const,
          );
          await beats(page, 8);
          // …and your side takes the round.
          await page.evaluate(() => {
            const w = window as any,
              s = w.__snap,
              me = s.players.find((p: any) => p.id === "me");
            for (const p of s.players)
              if (p.id !== "me" && (s.mode === "duel" || p.team !== me.team))
                p.hp = 0;
            s.phase = "intermission";
            s.remaining = 6;
            s.roundWinner = "me";
            s.roundWinnerTeam = me.team ?? 0;
            w.__push();
          });
          await expect(page.locator("#arena-overlay")).toHaveClass(
            /\bis-break\b/,
          );
          // Measured once the win's push-in has finished: the closest shot.
          let pushed = 0;
          await expect
            .poll(
              async () => {
                await beats(page, 1);
                pushed = await pushSettled(page);
                return pushed > 0;
              },
              { timeout: 30_000, message: `${spot.name}: push settled` },
            )
            .toBe(true);
          // A phone follows your fighter, so your round's win pushes in.
          if (size.phone) expect(pushed).toBeCloseTo(ROUND_END_SHOT.round, 3);
          await expect
            .poll(
              async () => {
                await beats(page, 1);
                return overlaps(page);
              },
              { timeout: 20_000, message: spot.name },
            )
            .toBe("");
          await snap(
            page,
            info,
            `round-end-${mode}-${spot.name.replace(/\W+/g, "-")}-${size.name}`,
          );
        }
      } finally {
        await context.close();
      }
    });

/*
 * Every frame of a break's start, as the camera moves your fighter clear of
 * the words: no name plate ever touches them (a plate shows whole and clear
 * of them, or not at all). The break used to measure its words a quarter
 * second late, and a hidden plate measured 0 × 0, so it "fitted", showed,
 * overlapped and hid again, frame after frame.
 */
test("no name plate touches the break's words on any frame while the camera moves", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await exposeBattleGame(page, "__roundEndGame");
    await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", {
        mode: "duel",
        phase: "playing",
        arena: "classic",
      }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(() => {
      const w = window as any,
        s = w.__snap;
      s.phase = "playing";
      s.remaining = 60;
      const me = s.players.find((p: any) => p.id === "me");
      const rival = s.players.find((p: any) => p.id !== "me");
      Object.assign(me, { x: 760, y: 470, vx: 0, vy: 0, hp: 40 });
      Object.assign(rival, { x: 900, y: 450, vx: 0, vy: 0, hp: 20 });
      w.__push();
    });
    await beats(page, 8);
    await holdClock(page);
    // The knockout and the round's end in one snapshot, as the server
    // sends them.
    await page.evaluate(() => {
      const w = window as any,
        s = w.__snap,
        rival = s.players.find((p: any) => p.id !== "me");
      rival.hp = 0;
      s.phase = "intermission";
      s.remaining = 6;
      s.roundWinner = "me";
      s.roundWinnerTeam = s.players.find((p: any) => p.id === "me").team ?? 0;
      s.events = [
        ...(s.events ?? []),
        {
          id: 900001,
          kind: "hit",
          x: rival.x,
          y: rival.y,
          color: 0xffffff,
          source: "me",
          target: rival.id,
          value: 40,
          ko: true,
          at: s.time,
        },
      ];
      w.__push();
    });
    const touching: string[] = [];
    // Two seconds, a frame every 40 ms of the page's own clock.
    for (let frame = 0; frame < 50; frame++) {
      await page.clock.runFor(40);
      if (frame % 5 === 4)
        await page.evaluate(() => {
          const w = window as any;
          w.__snap.time += 0.2;
          w.__push();
        });
      const found = await page.evaluate((CLEAR) => {
        const rects = (selector: string) =>
          Array.from(document.querySelectorAll<HTMLElement>(selector))
            .map((e) => ({ e, r: e.getBoundingClientRect() }))
            .filter(({ r }) => r.width > 0 && r.height > 0);
        const words = rects("#arena-overlay.is-break > .round-break > *");
        // What the scene measured of the words (break-banner.ts), for the log.
        const measured = (window as any).__roundEndGame.scene.getScene(
          "arena",
        ).breakWords;
        const out: string[] = [];
        for (const { e, r } of rects(".battle-nameplate")) {
          if (e.hidden) continue;
          for (const { r: q } of words)
            if (
              r.left < q.right + CLEAR &&
              q.left - CLEAR < r.right &&
              r.top < q.bottom + CLEAR &&
              q.top - CLEAR < r.bottom
            )
              out.push(
                `${e.dataset.fighter ?? "?"}'s plate ${Math.round(r.top)}-${Math.round(r.bottom)}, words ${Math.round(q.top)}-${Math.round(q.bottom)}, measured ${JSON.stringify(measured)}`,
              );
        }
        return [...new Set(out)];
      }, CLEAR);
      for (const what of found) touching.push(`frame ${frame}: ${what}`);
    }
    expect(touching).toEqual([]);
  } finally {
    await context.close();
  }
});
