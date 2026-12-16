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
 * in every mode, and your fighter and their name plate sit clear of the
 * break's words (the round line, "… TAKES THE ROUND", "Next round in…"),
 * near the court's top edge, at its top wall and mid-court
 * (battle/camera-subject.ts, battle/break-banner.ts).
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

/** What overlaps the break's words ("" when nothing does). */
function overlaps(page: Page) {
  return page.evaluate(() => {
    const w = window as any;
    const scene = w.__roundEndGame.scene.getScene("arena"),
      v = scene.cameras.main.worldView,
      game = document.getElementById("game")!.getBoundingClientRect(),
      me = w.__snap.players.find((p: any) => p.id === "me");
    const words = Array.from(
      document.querySelectorAll("#arena-overlay.is-break > .round-break > *"),
    )
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.height > 0);
    if (!words.length) return "no break words";
    const toCss = (x: number, y: number) => ({
      x: game.left + ((x - v.x) / v.width) * game.width,
      y: game.top + ((y - v.y) / v.height) * game.height,
    });
    // The fighter's body, from about its head to under its feet.
    const a = toCss(me.x - 32, me.y - 64),
      b = toCss(me.x + 32, me.y + 14);
    const body = { left: a.x, top: a.y, right: b.x, bottom: b.y };
    const plate = document
      .querySelector('.battle-nameplate[data-fighter="me"]')!
      .getBoundingClientRect();
    const hit = (
      p: { left: number; top: number; right: number; bottom: number },
      q: DOMRect,
    ) =>
      p.left < q.right &&
      q.left < p.right &&
      p.top < q.bottom &&
      q.top < p.bottom;
    const out: string[] = [];
    for (const r of words) {
      if (hit(plate, r)) out.push("name plate");
      if (hit(body, r)) out.push("fighter");
    }
    if (body.bottom > game.bottom) out.push("feet off screen");
    if (body.left < game.left || body.right > game.right)
      out.push("fighter off the side");
    return [...new Set(out)].join(", ");
  });
}

for (const size of SIZES)
  for (const mode of ["duel", "teams"] as const)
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
              mode,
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
          await page.evaluate((at) => {
            const w = window as any,
              s = w.__snap;
            s.phase = "playing";
            s.remaining = 60;
            for (const p of s.players) p.hp = 100;
            Object.assign(
              s.players.find((p: any) => p.id === "me"),
              { x: at[0], y: at[1], vx: 0, vy: 0 },
            );
            w.__push();
          }, spot.at);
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
