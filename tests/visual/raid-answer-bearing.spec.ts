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
import {
  ANSWER_ORBIT,
  ANSWER_ORBIT_CLEAR,
} from "../../apps/client/src/battle/answer-bearing";

/*
 * A raid on a phone keeps one zoom on your raider (owner, 16 Dec 2026), so a
 * court-wide attack's answer can lie off the screen. An arrow circling your
 * raider, the enemy arrow's shape in the "ok" green, points at the nearest
 * piece (battle/answer-bearing.ts), and fades out once one is in sight. A
 * computer shows the whole court: no arrow. Checked on a teal, a lava and a
 * dark court: High Tide's island, Brazier Lighting's brazier, Nightfall's
 * moonlight.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
/** The answer far to the right of your raider, on each court. */
const ANSWER = { x: 1420, y: 330 };
/** Each court, the attack on its way, and where its answer is. */
const COURTS = [
  {
    boss: "tidewyrm",
    name: "tide pools",
    attack: "hightide",
    raid: { islands: [{ ...ANSWER, radius: 70, cracks: 0, sunk: false }] },
  },
  {
    boss: "emberwing",
    name: "brazier terrace",
    attack: "brazier-lighting",
    raid: { braziers: [{ ...ANSWER, progress: 0, litUntil: 0 }] },
  },
  {
    boss: "gloomshade",
    name: "Lantern Yard",
    attack: "nightfall",
    raid: { lanterns: [] },
    warning: { pools: [{ ...ANSWER, radius: 80 }] },
  },
];
/** The arrow circles this far (world px) above your raider's feet (hud-layout.ts BEARING_LIFT). */
const LIFT = 32;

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

/** The arrow, your raider's middle and the answer, in the page's CSS px. */
function bearing(page: Page) {
  return page.evaluate(
    ({ answer, LIFT }) => {
      const mark = document.querySelector<HTMLElement>(".answer-bearing");
      if (!mark) return null;
      const arrow = mark.querySelector("span")!;
      const r = arrow.getBoundingClientRect();
      const v = (window as any).__answerGame.scene.getScene("arena").cameras
          .main.worldView,
        game = document.getElementById("game")!.getBoundingClientRect(),
        me = (window as any).__snap.players.find((p: any) => p.id === "me");
      const toPage = (x: number, y: number) => ({
        x: game.left + ((x - v.x) / v.width) * game.width,
        y: game.top + ((y - v.y) / v.height) * game.height,
      });
      const boxes = (selector: string) =>
        Array.from(document.querySelectorAll<HTMLElement>(selector))
          .filter((e) => !e.closest("[hidden]"))
          .map((e) => e.getBoundingClientRect())
          .filter((b) => b.width > 0);
      const touching = (list: DOMRect[]) =>
        list.some(
          (b) =>
            r.left < b.right &&
            b.left < r.right &&
            r.top < b.bottom &&
            b.top < r.bottom,
        );
      return {
        shown: mark.classList.contains("is-shown"),
        opacity: Number(getComputedStyle(mark).opacity),
        centre: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
        box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
        raider: toPage(me.x, me.y - LIFT),
        target: toPage(answer.x, answer.y),
        game: {
          left: game.left,
          top: game.top,
          right: game.right,
          bottom: game.bottom,
        },
        underControls: touching(
          boxes(".touch-pad .joystick, .touch-buttons > button"),
        ),
        onEnemyArrow: touching(boxes(".enemy-bearing.is-orbit span")),
        onPlate: touching(boxes('.battle-nameplate[data-fighter="me"]')),
        color: getComputedStyle(arrow, "::before").borderLeftColor,
        // Which way the arrow points: its rotation (matrix(a, b, …)).
        turned: (() => {
          const m = new DOMMatrix(getComputedStyle(arrow).transform);
          return Math.atan2(m.b, m.a);
        })(),
      };
    },
    { answer: ANSWER, LIFT },
  );
}

for (const court of COURTS)
  for (const size of SIZES)
    test(`${court.name}: the answer off the screen gets an arrow at ${size.name}`, async ({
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
        await exposeBattleGame(page, "__answerGame");
        const errors = await openHub(page);
        await page.evaluate(
          (boss) => (window as any).__room("raid", { boss }),
          court.boss,
        );
        await openPlayPanel(page);
        await createRoom(page);
        await pushUntilBattle(page);
        if (size.island) await setInsets(page, ISLAND);
        // Your raider in the court's left half, the answer far to the
        // right, and the attack on its way.
        await page.evaluate((court) => {
          const w = window as any,
            s = w.__snap;
          s.phase = "playing";
          Object.assign(s.raid, court.raid);
          const me = s.players.find((p: any) => p.id === "me");
          Object.assign(me, { x: 420, y: 470, vx: 0, vy: 0 });
          s.raid.warnings = [
            {
              id: 4242,
              kind: court.attack,
              x: 800,
              y: 450,
              tx: 800,
              ty: 450,
              radius: 950,
              at: s.time + 60,
              startedAt: s.time,
              ...court.warning,
            },
          ];
          w.__push();
        }, court);
        await beats(page, 6);
        const name = `raid-answer-bearing-${court.boss}-${size.name}`;
        if (!size.phone) {
          // The whole court is on a computer's screen: nothing to point at.
          expect((await bearing(page))?.shown ?? false).toBe(false);
          await snap(page, info, name);
          expect(errors).toEqual([]);
          return;
        }
        // It fades in: shown, then fully opaque.
        await expect.poll(async () => (await bearing(page))?.shown).toBe(true);
        await expect.poll(async () => (await bearing(page))!.opacity).toBe(1);
        const b = (await bearing(page))!;
        // Beside your raider (on its ring, or lifted clear of your name
        // plate as the enemy arrow is: hud-layout.ts bearingSpot), pointing
        // at the answer.
        const off = Math.hypot(
          b.centre.x - b.raider.x,
          b.centre.y - b.raider.y,
        );
        expect(off).toBeGreaterThan(ANSWER_ORBIT - 8);
        expect(off).toBeLessThan(ANSWER_ORBIT + ANSWER_ORBIT_CLEAR + 40);
        const toAnswer = Math.atan2(
          b.target.y - b.raider.y,
          b.target.x - b.raider.x,
        );
        expect(
          Math.abs(
            Math.atan2(
              Math.sin(b.turned - toAnswer),
              Math.cos(b.turned - toAnswer),
            ),
          ),
        ).toBeLessThan(0.05);
        // And on the line toward it (the outer ring when the inner one
        // touches your plate).
        const onLine = Math.atan2(
          b.centre.y - b.raider.y,
          b.centre.x - b.raider.x,
        );
        expect(Math.abs(onLine - toAnswer)).toBeLessThan(0.3);
        // Whole on the screen, clear of the controls, the enemy arrow and
        // your name plate.
        expect(b.box.left).toBeGreaterThanOrEqual(b.game.left);
        expect(b.box.right).toBeLessThanOrEqual(b.game.right);
        expect(b.box.top).toBeGreaterThanOrEqual(b.game.top);
        expect(b.box.bottom).toBeLessThanOrEqual(b.game.bottom);
        expect(b.underControls).toBe(false);
        expect(b.onEnemyArrow).toBe(false);
        expect(b.onPlate).toBe(false);
        // The "ok" green (--tx-ok).
        expect(b.color).toBe("rgb(62, 224, 122)");
        await snap(page, info, name);
        // Your raider walks onto the answer: it is in sight, the arrow fades.
        await page.evaluate((to) => {
          const w = window as any,
            me = w.__snap.players.find((p: any) => p.id === "me");
          Object.assign(me, to);
          w.__push();
        }, ANSWER);
        await beats(page, 6);
        expect((await bearing(page))!.shown).toBe(false);
        await expect.poll(async () => (await bearing(page))!.opacity).toBe(0);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
