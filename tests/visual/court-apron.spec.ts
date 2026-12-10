import { expect, test } from "@playwright/test";
import {
  openHub,
  pushUntilBattle,
  snap,
  openPlayPanel,
  createRoom,
  settle,
} from "./helpers";

// Every PvP court, each visited in one page: switching courts is part of what
// these tests check (a court's cached strips hide when another shows).
const COURTS = [
  "classic",
  "tide-pools",
  "ember-forge",
  "shifting-ruins",
  "crystal-hollow",
  "neon-rooftop",
  "frostbite-lake",
  "sandstorm-canyon",
];
// Each court bakes its pictures on arrival, slow on CI's software renderer
// (a phone-sized corner sweep took 78 s for four courts, 844×390 over 90 s),
// so the time allowed grows with the courts visited.
const perCourt = (ms: number) => test.setTimeout(60_000 + COURTS.length * ms);

for (const size of [
  { width: 844, height: 390 },
  { width: 844, height: 280 },
]) {
  test(`mobile camera reveals themed foreground at the lower court edge ${size.height}`, async ({
    browser,
  }, info) => {
    perCourt(40_000);
    const context = await browser.newContext({
      viewport: size,
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    try {
      const page = await context.newPage();
      await page.route(
        /\/apps\/client\/src\/main\.ts(?:\?|$)/,
        async (route) => {
          const response = await route.fetch();
          await route.fulfill({
            response,
            body: (await response.text()).replace(
              "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
              "window.__edgeGame=gameInstance;gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
            ),
          });
        },
      );
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("pvp", {
          mode: "duel",
          phase: "playing",
          arena: "classic",
          pos: [800, 882, 1300, 300],
        }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      for (const arena of COURTS) {
        await page.evaluate((arena) => {
          const w = window as any;
          w.__snap.arena = arena;
          w.__snap.remaining = 95;
          const me = w.__snap.players.find((p: any) => p.id === "me");
          Object.assign(me, {
            x: 800,
            y: 882,
            vx: 0,
            vy: 0,
            angle: Math.PI / 2,
          });
          w.__push();
        }, arena);
        await expect
          .poll(() =>
            page.evaluate(
              () =>
                (window as any).__edgeGame.scene.getScene("arena").activeCourt,
            ),
          )
          .toBe(arena);
        await expect
          .poll(() =>
            page.evaluate(() => {
              const s = (window as any).__edgeGame.scene.getScene("arena");
              return s.cameras.main.worldView.bottom;
            }),
          )
          .toBeGreaterThan(990);
        const geometry = await page.evaluate(() => {
          const s = (window as any).__edgeGame.scene.getScene("arena"),
            c = s.cameras.main;
          const v = c.worldView,
            // Its strips, each the whole baked picture cropped: the
            // picture's frame is the surround's extent.
            around = [...s.courtSurrounds]
              .filter(([, list]: any) => list.every((i: any) => i.visible))
              .map(([, list]: any) => list);
          return {
            bottom: v.bottom,
            aprons: [...s.courtAprons]
              .filter(([, i]: any) => i.visible)
              .map(([id, i]: any) => ({ id, y: i.y, height: i.displayHeight })),
            zoom: c.zoomX === c.zoomY,
            surround:
              around.length === 1 &&
              around[0].length === 3 &&
              around[0][0].x <= v.left &&
              around[0][0].x + around[0][0].displayWidth >= v.right &&
              around[0][0].y + around[0][0].displayHeight >= v.bottom,
          };
        });
        // The camera may look past the apron as far as a raid's (RAID_OVERSCROLL),
        // over the court's painted surround.
        expect(geometry.bottom).toBeLessThanOrEqual(996.1 + 120);
        expect(geometry.surround).toBe(true);
        expect(geometry.aprons).toEqual([{ id: arena, y: 900, height: 96 }]);
        expect(geometry.zoom).toBe(true);
        await snap(page, info, `court-bottom-${arena}-${size.height}`);
      }
      // A different mode must hide all the cached foreground strips.
      expect(
        await page.evaluate(() => {
          const w = window as any,
            s = w.__edgeGame.scene.getScene("arena");
          s.showArena("classic", true);
          return [...s.courtAprons.values()].some((i: any) => i.visible);
        }),
      ).toBe(false);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

// The PvP badge (and "Ring closing" under it) covers the top of a phone's
// arena, so the camera scrolls up past the stands by its height: what it
// shows there must still be painted (the far tiers, sea, forge wall or
// woods), never the empty background at the top edge.
for (const size of [
  { width: 568, height: 320 },
  { width: 667, height: 375 },
  { width: 852, height: 393 },
])
  test(`phone camera shows painted world above the stands at ${size.width}×${size.height}`, async ({
    browser,
  }, info) => {
    perCourt(40_000);
    const context = await browser.newContext({
      viewport: size,
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    try {
      const page = await context.newPage();
      await page.route(
        /\/apps\/client\/src\/main\.ts(?:\?|$)/,
        async (route) => {
          const response = await route.fetch();
          await route.fulfill({
            response,
            body: (await response.text()).replace(
              "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
              "window.__edgeGame=gameInstance;gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
            ),
          });
        },
      );
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("pvp", {
          mode: "duel",
          phase: "playing",
          arena: "classic",
          pos: [800, 30, 1300, 300],
        }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      for (const arena of COURTS)
        // 95 s left: the badge alone; 3 s left: "Ring closing" under it too.
        for (const remaining of [95, 3]) {
          await page.evaluate(
            ([arena, remaining]) => {
              const w = window as any;
              w.__snap.arena = arena;
              w.__snap.remaining = remaining;
              const me = w.__snap.players.find((p: any) => p.id === "me");
              Object.assign(me, { x: 800, y: 30, vx: 0, vy: 0 });
              w.__push();
            },
            [arena, remaining] as const,
          );
          await expect
            .poll(() =>
              page.evaluate(
                () =>
                  (window as any).__edgeGame.scene.getScene("arena")
                    .activeCourt,
              ),
            )
            .toBe(arena);
          // The camera has reached its top: it scrolled up past the stands.
          await expect
            .poll(
              () =>
                page.evaluate(
                  () =>
                    (window as any).__edgeGame.scene.getScene("arena").cameras
                      .main.worldView.top,
                ),
              {
                message:
                  "the camera scrolls up past the stands under the badge",
              },
            )
            .toBeLessThan(-100);
          await page.waitForTimeout(400);
          const seen = await page.evaluate(() => {
            const s = (window as any).__edgeGame.scene.getScene("arena"),
              view = s.cameras.main.worldView;
            const painted = [...s.stands, ...(s.courtBeyond ?? [])]
              .filter(([, i]: any) => i.visible)
              .map(([, i]: any) => ({
                top: i.y,
                bottom: i.y + i.displayHeight,
                left: i.x,
                right: i.x + i.displayWidth,
              }));
            return {
              top: view.top,
              left: view.left,
              right: view.right,
              painted,
            };
          });
          // Painted from the court's top edge up past the view's top, edge to edge.
          const top = Math.min(...seen.painted.map((p) => p.top));
          expect(
            top,
            `${arena} (${remaining} s left): painted up to the view's top`,
          ).toBeLessThanOrEqual(seen.top + 0.5);
          expect(
            seen.painted.length,
            `${arena}: the stands and the world beyond them are on`,
          ).toBe(2);
          expect(
            Math.max(...seen.painted.map((p) => p.bottom)),
          ).toBeGreaterThanOrEqual(0);
          for (const p of seen.painted) {
            expect(p.left).toBeLessThanOrEqual(seen.left);
            expect(p.right).toBeGreaterThanOrEqual(seen.right);
          }
          // The two pictures meet: no gap between the far side and the stands.
          const [a, b] = seen.painted.sort((x, y) => x.top - y.top);
          expect(Math.abs(a.bottom - b.top)).toBeLessThanOrEqual(0.5);
          await snap(
            page,
            info,
            `court-top-${arena}-${remaining}-${size.width}`,
          );
        }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// A fighter in a corner on a phone: the camera looks past the walls as a
// raid's does, so the fighter stands clear of the joystick and the skill
// buttons (owner, 4 Dec), and what shows past the walls is painted.
for (const size of [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 852, height: 393 },
])
  test(`phone camera keeps a corner fighter clear of the controls at ${size.width}×${size.height}`, async ({
    browser,
  }, info) => {
    // (Three corners a court. A slow runner draws a frame a second: each
    // corner then takes a few frames for the fighter and a dozen for the
    // camera.)
    perCourt(90_000);
    const context = await browser.newContext({
      viewport: size,
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    try {
      const page = await context.newPage();
      await page.route(
        /\/apps\/client\/src\/main\.ts(?:\?|$)/,
        async (route) => {
          const response = await route.fetch();
          await route.fulfill({
            response,
            body: (await response.text()).replace(
              "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
              "window.__edgeGame=gameInstance;gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);",
            ),
          });
        },
      );
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("pvp", {
          mode: "duel",
          phase: "playing",
          arena: "classic",
          pos: [800, 450, 1300, 300],
        }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await settle(page);
      for (const arena of COURTS)
        for (const [x, y, name] of [
          [1560, 860, "bottom-right"],
          [40, 860, "bottom-left"],
          [1560, 40, "top-right"],
        ] as const) {
          await page.evaluate(
            ([arena, x, y]) => {
              const w = window as any;
              w.__snap.arena = arena;
              w.__snap.remaining = 95;
              const me = w.__snap.players.find((p: any) => p.id === "me");
              Object.assign(me, { x, y, vx: 0, vy: 0 });
              w.__push();
            },
            [arena, x, y] as const,
          );
          await expect
            .poll(() =>
              page.evaluate(
                () =>
                  (window as any).__edgeGame.scene.getScene("arena")
                    .activeCourt,
              ),
            )
            .toBe(arena);
          // Where the fighter shows (CSS px) against every control's box.
          const covered = () =>
            page.evaluate(
              ([x, y]) => {
                const s = (window as any).__edgeGame.scene.getScene("arena"),
                  v = s.cameras.main.worldView,
                  frame = s.game.canvas.getBoundingClientRect();
                const sx = (wx: number) =>
                    frame.left + ((wx - v.left) / v.width) * frame.width,
                  sy = (wy: number) =>
                    frame.top + ((wy - v.top) / v.height) * frame.height;
                const me = {
                  left: sx(x - 30),
                  right: sx(x + 30),
                  top: sy(y - 30),
                  bottom: sy(y + 30),
                };
                const boxes = [
                  ...document.querySelectorAll<HTMLElement>(
                    ".touch-buttons > button, .touch-pad .joystick",
                  ),
                ]
                  .filter((e) => e.offsetWidth)
                  .map((e) => e.getBoundingClientRect());
                return boxes
                  .filter(
                    (b) =>
                      b.left < me.right &&
                      b.right > me.left &&
                      b.top < me.bottom &&
                      b.bottom > me.top,
                  )
                  .map((b) => `${Math.round(b.left)},${Math.round(b.top)}`);
              },
              [x, y] as const,
            );
          // Judge only once the fighter is drawn at its spot and the camera
          // has eased there: on the way, the fighter passes clear of all.
          await expect
            .poll(() =>
              page.evaluate(
                ([x, y]) => {
                  const p = (window as any).__edgeGame.scene
                    .getScene("arena")
                    .positions.get("me");
                  return !!p && Math.hypot(p.x - x, p.y - y) < 1;
                },
                [x, y] as const,
              ),
            )
            .toBe(true);
          // The camera at rest: it eases a frame at a time (at most 100 ms
          // of easing a frame, follow-camera.ts), so on a runner that draws
          // a frame a second a fixed wait judged it half way there.
          let seen = { frame: -1, view: "" };
          await expect
            .poll(
              async () => {
                const now = await page.evaluate(() => {
                  const g = (window as any).__edgeGame,
                    v = g.scene.getScene("arena").cameras.main.worldView;
                  return {
                    frame: g.loop.frame as number,
                    view: [v.x, v.y, v.width, v.height]
                      .map((n: number) => Math.round(n * 4) / 4)
                      .join(","),
                  };
                });
                // Still over two frames or more.
                const still =
                  now.view === seen.view && now.frame >= seen.frame + 2;
                if (now.view !== seen.view) seen = now;
                return still;
              },
              { timeout: 40_000 },
            )
            .toBe(true);
          expect(
            await covered(),
            `${arena} ${name}: the fighter is clear of the controls`,
          ).toEqual([]);
          const painted = await page.evaluate(() => {
            const s = (window as any).__edgeGame.scene.getScene("arena"),
              v = s.cameras.main.worldView;
            const around = [...s.courtSurrounds]
              .filter(([, list]: any) => list.every((i: any) => i.visible))
              .map(([, list]: any) => list[0]);
            return (
              around.length === 1 &&
              around[0].x <= v.left &&
              around[0].x + around[0].displayWidth >= v.right &&
              around[0].y <= v.top &&
              around[0].y + around[0].displayHeight >= v.bottom
            );
          });
          expect(
            painted,
            `${arena} ${name}: the view is inside the painted surround`,
          ).toBe(true);
          await snap(page, info, `court-corner-${arena}-${name}-${size.width}`);
        }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
