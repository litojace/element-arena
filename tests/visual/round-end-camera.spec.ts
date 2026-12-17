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
