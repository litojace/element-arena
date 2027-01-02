import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { RULES, type RaidBossId, type Rect } from "../../packages/shared/src";
import {
  box,
  inside,
  settle,
  openHub,
  pushUntilBattle,
  snap,
  openPlayPanel,
  createRoom,
  exposeBattleGame,
} from "./helpers";

/**
 * An element's line, without its padding: the boss's name keeps room over
 * its capitals' accents there (themes/poster/screens.css).
 */
async function lineBox(page: Page, selector: string) {
  const { x, y, width, height } = await box(page, selector);
  const [top, right, bottom, left] = await page
    .locator(selector)
    .evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(
        parseFloat,
      );
    });
  return {
    x: x + left!,
    y: y + top!,
    width: width - left! - right!,
    height: height - top! - bottom!,
  };
}

/** Peril · NAME · Phase in one centred row, the bar below, the callout under it. */
async function expectBossFrame(page: Page, boss: string) {
  const name = await lineBox(page, ".raid-boss-heading > b"),
    phase = await box(page, ".raid-boss-phase"),
    health = await box(
      page,
      boss === "storm-twins" ? ".raid-twin-health" : ".raid-boss-health",
    ),
    cue = await box(page, ".raid-callout"),
    hud = await box(page, "#raid-hud");
  const mid = (b: { y: number; height: number }) => b.y + b.height / 2;
  // One difficulty: no Peril chip beside the name.
  await expect(page.locator(".raid-boss-peril")).toHaveCount(0);
  expect(name.x + name.width).toBeLessThanOrEqual(phase.x);
  expect(Math.abs(mid(phase) - mid(name))).toBeLessThanOrEqual(2);
  expect(health.y).toBeGreaterThanOrEqual(name.y + name.height);
  expect(cue.y).toBeGreaterThanOrEqual(health.y + health.height);
  // Centred on the bar, and the bar inside the HUD.
  expect(
    Math.abs(name.x + name.width / 2 - (health.x + health.width / 2)),
  ).toBeLessThanOrEqual(2);
  expect(
    Math.abs(cue.x + cue.width / 2 - (health.x + health.width / 2)),
  ).toBeLessThanOrEqual(2);
  expect(health.x).toBeGreaterThanOrEqual(hud.x - 1);
  expect(health.x + health.width).toBeLessThanOrEqual(hud.x + hud.width + 1);
  await expect(page.locator(".raid-party-bars")).toHaveCount(0);
}

async function floorHudGap(page: Page) {
  const hud = await box(page, "#raid-hud"),
    game = await box(page, "#game");
  const floorTop = await page.evaluate(() => {
    const scene = (window as any).__raidLayoutGame.scene.getScene("arena"),
      c = scene.cameras.main;
    return (
      (-c.worldView.y *
        c.zoomY *
        document.getElementById("game")!.clientHeight) /
      scene.scale.height
    );
  });
  return game.y + floorTop - hud.y - hud.height;
}
/** Move "me" in the fake snapshot (the server's word on where it stands). */
async function heroTo(page: Page, x: number, y: number) {
  await page.evaluate(
    ([x, y]) => {
      const w = window as any;
      const hero = w.__snap.players.find((p: any) => p.id === "me");
      hero.x = x;
      hero.y = y;
      w.__snap.time += 1;
      w.__push();
    },
    [x, y],
  );
}
/**
 * Mark (or clear) a court-wide warning: a High Tide marked over the whole
 * court, so the camera's frame (what the moment needs) is the whole court.
 */
async function courtWarning(page: Page, on: boolean) {
  await page.evaluate((on) => {
    const w = window as any,
      s = w.__snap;
    s.raid.warnings = on
      ? [
          {
            id: 777,
            kind: "hightide",
            startedAt: s.time,
            at: s.time + 3,
            x: 800,
            y: 450,
            tx: 800,
            ty: 450,
            radius: 950,
          },
        ]
      : [];
    w.__push();
  }, on);
}
async function heroOnScreen(page: Page) {
  return page.evaluate(() => {
    const w = window as any,
      r = w.__raidLayoutGame.scene.getScene("arena").cameras.main.worldView,
      hero = w.__snap.players.find((p: any) => p.id === "me");
    return (
      hero.x > r.x && hero.x < r.right && hero.y > r.y && hero.y < r.bottom
    );
  });
}
async function cameraSignature(page: Page) {
  return page.evaluate(() => {
    const c = (window as any).__raidLayoutGame.scene.getScene("arena").cameras
      .main;
    return [c.zoomX, c.zoomY, c.scrollX, c.scrollY];
  });
}

/** The whole court below the raid HUD's zoom (raid-camera.ts, raidCameraView). */
async function wholeCourtZoom(page: Page) {
  return page.evaluate(() => {
    const scene = (window as any).__raidLayoutGame.scene.getScene("arena"),
      game = document.getElementById("game")!,
      frame = game.parentElement!.getBoundingClientRect(),
      hud = document.getElementById("raid-hud")!.getBoundingClientRect(),
      dpr = scene.scale.width / game.clientWidth,
      top = Math.max(0, hud.bottom - frame.top + 6) * dpr;
    return Math.min(scene.scale.width / 1600, (scene.scale.height - top) / 900);
  });
}

/** The client's files the page asks an arena's reach and its strips of. */
const clientFile = (path: string) =>
  `/@fs${fileURLToPath(new URL(`../../apps/client/src/${path}`, import.meta.url))}`;
const ARENA_ART = clientFile("raid-arena-art.ts");
const CRISP = clientFile("courts/raid-crisp.ts");
/**
 * What covers a boss's world, "x,y,w,h" each: the four bands round the court
 * (an arena modeled in Blender reaches further up than one painted in code),
 * and the crisp strips along its walls where it has them. None lies under the
 * court.
 */
async function bandsRound(page: Page, boss: RaidBossId): Promise<string[]> {
  const { world, strips } = await page.evaluate<
      { world: Rect; strips: Rect[] },
      [string, string, RaidBossId]
    >(
      async ([artFile, crispFile, boss]) => {
        const art = await import(artFile);
        const crisp = await import(crispFile);
        const arena = art.RAID_BOSS_ARENA[boss];
        return {
          world: art.raidWorldRect(arena),
          strips: crisp.CRISP_RAIDS.has(arena)
            ? crisp.crispPieces().map((piece: { at: Rect }) => piece.at)
            : [],
        };
      },
      [ARENA_ART, CRISP, boss],
    ),
    { x, y, w, h } = world,
    { width: W, height: H } = RULES;
  for (const { x, y, w, h } of strips)
    expect(
      x + w <= 0 || x >= W || y + h <= 0 || y >= H,
      `${boss}: the strip at ${x},${y} lies outside the court`,
    ).toBe(true);
  return [
    [x, y, w, -y],
    [x, H, w, y + h - H],
    [x, 0, -x, H],
    [W, 0, x + w - W, H],
    ...strips.map(({ x, y, w, h }) => [x, y, w, h]),
  ]
    .map((band) => band.join(","))
    .sort();
}

/**
 * How long a new boss's arena may take to answer. Its floor and world are
 * painted at once, and the page waits for both (finishPainting,
 * world-art/index.ts): on CI's emulated GPU it can't answer for up to 12 s
 * (28 Dec 2026, on Tidelotl's), too near the 20 s a check gets.
 */
const ARENA_PAINTED_MS = 60_000;

for (const size of [
  { width: 1440, height: 900 },
  { width: 1280, height: 1024 },
  { width: 1024, height: 500 },
  { width: 844, height: 390 },
  { width: 844, height: 280 },
]) {
  test(`raid choices are centred and the mobile court clears the HUD at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    // Seven bosses, then the rites: up to 2.2 minutes on CI (844x390,
    // durations.json), and room for two arenas slow to paint.
    test.setTimeout(300_000);
    const mobile = size.width < 1200;
    const context = await browser.newContext({
      viewport: size,
      isMobile: mobile,
      hasTouch: mobile,
    });
    try {
      const page = await context.newPage();
      // Inspect the actual renderer's camera, without adding production hooks.
      await exposeBattleGame(page, "__raidLayoutGame");
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "grumblecrag" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      // On a cold harness server Phaser's chunk can still be loading when the
      // battle shows (ensureBattleRenderer waits for it): wait until the arena
      // scene has been created before reading what it built.
      await expect
        .poll(
          () =>
            page.evaluate(
              () =>
                !!(window as any).__raidLayoutGame?.scene
                  .getScene("arena")
                  ?.sys.isActive(),
            ),
          { timeout: 60_000, intervals: [250] },
        )
        .toBe(true);

      for (const boss of [
        "grumblecrag",
        "tidewyrm",
        "gloomshade",
        "somnara",
        "prismatail",
        "emberwing",
        "storm-twins",
      ] as const) {
        await page.evaluate((boss) => {
          const w = window as any;
          w.__room("raid", { boss });
          const s = w.__snap,
            friend = s.players.find((p: any) => p.id === "p2");
          s.players.push(
            { ...friend, id: "p3", name: "Third raider", x: 700 },
            { ...friend, id: "p4", name: "Fourth raider", x: 900 },
          );
          s.raid.partySize = 4;
          if (boss === "somnara") {
            s.raid.dream = {
              id: 1,
              dreamerId: "me",
              step: 0,
              length: 6,
              startedAt: s.time,
              until: s.time + 14,
              backwards: false,
            };
            s.raidDream = {
              id: 1,
              full: true,
              backwards: false,
              runes: ["circle", "star", "moon", "wave", "circle", "star"],
            };
          }
          w.__push();
        }, boss);
        await expect
          .poll(
            async () => {
              const frame = await box(page, "#game"),
                stage = await box(page, ".arena-stage");
              return Math.abs(frame.height - stage.height);
            },
            { timeout: ARENA_PAINTED_MS },
          )
          .toBeLessThanOrEqual(2);
        // Beyond the walls: the arena's painted world (world-art/), as four
        // bands that cover it round the court and never lie under it
        // (that would draw the court's pixels twice every frame).
        await expect
          .poll(() =>
            page.evaluate(() => {
              const s = (window as any).__raidLayoutGame.scene.getScene(
                "arena",
              );
              return s.raidWorld.bands
                .filter((b: any) => b.visible)
                .map((b: any) =>
                  [b.x, b.y, b.displayWidth, b.displayHeight]
                    .map(Math.round)
                    .join(","),
                )
                .sort();
            }),
          )
          .toEqual(await bandsRound(page, boss));
        // The boss frame: Peril, name, Phase on one centred row; the bar
        // below; the callout centred under it. No party bars (fighters'
        // health is on their nameplates).
        await expectBossFrame(page, boss);
        if (mobile) {
          const compactHud = await box(page, "#raid-hud");
          expect(compactHud.height).toBeLessThanOrEqual(
            size.height <= 350 ? 42 : 48,
          );
          if (boss === "storm-twins")
            await expect(
              page.locator("#raid-hud > .raid-boss-health"),
            ).toBeHidden();
          // Phones follow the raider: at the court's top edge, that edge
          // still sits below the HUD.
          if (mobile) await heroTo(page, 800, 20);
          await expect.poll(() => floorHudGap(page)).toBeGreaterThanOrEqual(5);
          const clock = await box(page, ".raid-elapsed"),
            gear = await box(page, "#battle-menu");
          expect(clock.y).toBeGreaterThanOrEqual(gear.y + gear.height + 2);
          expect(
            Math.abs(clock.x + clock.width / 2 - gear.x - gear.width / 2),
          ).toBeLessThanOrEqual(2);
          // Desktop: all four arena corners are visible. Phones: one steady
          // zoom on the raider that a court-wide cast never changes (owner,
          // 16 Dec 2026: no zooming out to the whole court on a boss's cast).
          if (mobile) {
            // The fight's steady zoom, as the camera worked it out
            // (raid-camera.ts, RaidCamera's steady), and the zoom on screen.
            const zooms = () =>
              page.evaluate(() => {
                const scene = (window as any).__raidLayoutGame.scene.getScene(
                  "arena",
                );
                return {
                  target: scene.raidCamera.steady.zoom as number,
                  shown: scene.cameras.main.zoomX as number,
                };
              });
            // Snoozaku's harness dream shows the whole court on purpose
            // (raidDreaming): its view is the whole court's, not the target.
            const dream = boss === "somnara";
            // Settled on the target first (CI renders a frame or two a
            // second, so the camera may still be easing from the last boss).
            const before = await zooms();
            if (!dream)
              await expect
                .poll(
                  async () => {
                    const z = await zooms();
                    return Math.abs(z.shown - z.target);
                  },
                  { timeout: 30_000 },
                )
                .toBeLessThan(1e-6);
            const court = await wholeCourtZoom(page);
            await courtWarning(page, true);
            for (let i = 0; i < 6; i++) {
              await page.waitForTimeout(250);
              const z = await zooms();
              // The warning moves neither the target nor the view.
              expect(z.target).toBe(before.target);
              if (!dream) {
                expect(Math.abs(z.shown - z.target)).toBeLessThan(1e-6);
                // No pull-out toward the whole court (the old camera went a
                // quarter further out on 844x390).
                expect(z.shown / court).toBeGreaterThan(1.1);
              }
            }
            await courtWarning(page, false);
          } else
            await expect
              .poll(() =>
                page.evaluate(() => {
                  const c = (window as any).__raidLayoutGame.scene.getScene(
                    "arena",
                  ).cameras.main;
                  const r = c.worldView;
                  return (
                    r.x <= 0.5 &&
                    r.y <= 0.5 &&
                    r.right >= 1599.5 &&
                    r.bottom >= 899.5
                  );
                }),
              )
              .toBe(true);
          for (const selector of [
            "#raid-prism-controls",
            "#raid-dream-panel",
            "#raid-storm-targets",
          ]) {
            const panel = page.locator(selector);
            if (await panel.isVisible()) {
              const controls = await box(page, selector),
                game = await box(page, "#game");
              const hud = await box(page, "#raid-hud");
              const obstacles = await page
                .locator(".touch-buttons > button, #battle-menu, .raid-elapsed")
                .evaluateAll((items) =>
                  items.map((item) => {
                    const r = item.getBoundingClientRect();
                    return { x: r.x, y: r.y, width: r.width, height: r.height };
                  }),
                );
              expect(controls.y).toBeGreaterThanOrEqual(hud.y + hud.height);
              // On a screen bigger than a phone's, Prismell's two buttons
              // stand round Dash: their shared box holds a part of it, so
              // each is checked by itself (adaptive-controls.spec.ts).
              const arc = await panel.evaluate(
                (e) => !!e.closest(".touch-context.is-arc"),
              );
              for (const obstacle of arc ? [] : obstacles) {
                const overlaps =
                  controls.x < obstacle.x + obstacle.width - 1 &&
                  controls.x + controls.width > obstacle.x + 1 &&
                  controls.y < obstacle.y + obstacle.height - 1 &&
                  controls.y + controls.height > obstacle.y + 1;
                expect(
                  overlaps,
                  `${boss}: ${selector} overlaps another control`,
                ).toBe(false);
              }
              if (selector === "#raid-prism-controls" && mobile) {
                // Phones: Prismatail's two actions fill the touch cluster's
                // contextual slot, left of the target button
                // (prism-context.spec.ts covers what they show).
                const slot = await box(page, ".touch-buttons .touch-context"),
                  aim = await box(page, ".touch-buttons [data-aim]");
                expect(Math.abs(controls.x - slot.x)).toBeLessThanOrEqual(1);
                expect(Math.abs(controls.y - slot.y)).toBeLessThanOrEqual(1);
                if (!arc)
                  expect(slot.x + slot.width).toBeLessThanOrEqual(aim.x);
              }
              expect(controls.x).toBeGreaterThanOrEqual(0);
              expect(controls.x + controls.width).toBeLessThanOrEqual(
                size.width,
              );
              expect(
                await panel.evaluate((e) => e.scrollWidth - e.clientWidth),
              ).toBeLessThanOrEqual(1);
            }
          }
          const before = await box(page, "#game");
          await page.evaluate(() => {
            const w = window as any,
              s = w.__snap,
              boss = s.players.find((p: any) => p.raidBoss);
            s.raid.warnings = [
              {
                id: 501,
                kind: "charge",
                startedAt: s.time,
                at: s.time + 2,
                lockAt: s.time + 1,
                targetId: "me",
                x: boss.x,
                y: boss.y,
                tx: 500,
                ty: 450,
                radius: 80,
              },
            ];
            w.__push();
          });
          // The callout tells who is targeted (no party bars).
          await expect(page.locator(".raid-callout")).not.toBeEmpty();
          const after = await box(page, "#game");
          expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
          expect(Math.abs(after.height - before.height)).toBeLessThanOrEqual(1);
          const canvas = await box(page, "#game canvas");
          expect(inside(canvas, after)).toBe(true);
          if (boss === "prismatail")
            await snap(page, info, `raid-wide-${size.width}x${size.height}`);
        }
        await expect.poll(() => floorHudGap(page)).toBeGreaterThanOrEqual(5);
        if (boss === "somnara")
          await page.evaluate(() => {
            const w = window as any;
            delete w.__snap.raid.dream;
            delete w.__snap.raidDream;
            w.__push();
          });
        await heroTo(page, 300, 300);
        await expect.poll(() => heroOnScreen(page)).toBe(true);
        const camera = await cameraSignature(page);
        // Desktop fits the whole court: a raider running to a corner
        // doesn't move it. Phones follow the raider there, closer up.
        await heroTo(page, 1500, 800);
        if (mobile) {
          await expect.poll(() => cameraSignature(page)).not.toEqual(camera);
          await expect.poll(() => heroOnScreen(page)).toBe(true);
          // Fighters larger than the whole-court view draws them, not as
          // close as PvP: halfway between the two (raid-camera.ts,
          // raidFollowZoom), about 1.25× the whole court on a 1024×500
          // phone and 1.3× on 844×390. (A squat 844×280 under its tall HUD
          // more.)
          const swing = async () =>
            (await cameraSignature(page))[0] / (await wholeCourtZoom(page));
          await expect.poll(swing).toBeGreaterThan(1.15);
          if (size.height >= 300) expect(await swing()).toBeLessThan(1.45);
        } else await expect.poll(() => cameraSignature(page)).toEqual(camera);
        if (boss === "prismatail") {
          // Review screenshots show the loaded floor art and the boss's vector rig.
          await expect
            .poll(() =>
              page.evaluate(() => {
                const s = (window as any).__raidLayoutGame.scene.getScene(
                  "arena",
                );
                return (
                  s.floor.texture.getSourceImage().dataset?.raidArtwork ===
                    "sun-atrium" &&
                  s.children.list.some(
                    (o: any) => o.name === "prismell-boss" && o.visible,
                  )
                );
              }),
            )
            .toBe(true);
          await snap(page, info, `raid-art-wide-${size.width}x${size.height}`);
        }
      }

      if (mobile) {
        await page.evaluate(() => {
          const w = window as any;
          w.__room("raid", { boss: "prismatail" });
          w.__snap.players = w.__snap.players.filter(
            (p: any) => p.raidBoss || p.id === "me",
          );
          w.__snap.raid.partySize = 1;
          w.__push();
        });
        await expect(page.locator(".raid-party-bars")).toHaveCount(0);
        // The follow camera at the court's top edge.
        await heroTo(page, 800, 20);
        await expect.poll(() => floorHudGap(page)).toBeGreaterThanOrEqual(5);
        // Resizing the canvas clears its drawing buffer. Capture after Phaser
        // has painted the new solo layout, rather than that transient clear.
        await page.evaluate(
          () =>
            new Promise<void>((resolve) => {
              const game = (window as any).__raidLayoutGame;
              let frames = 0;
              const painted = () => {
                if (++frames === 2) {
                  game.events.off("postrender", painted);
                  resolve();
                }
              };
              game.events.on("postrender", painted);
            }),
        );
        await snap(page, info, `raid-solo-wide-${size.width}x${size.height}`);
      }
      for (const offers of [
        ["shelter", "sharing", "core", "rescue", "courage", "mending"],
        [
          "grounded",
          "fireproof",
          "polished",
          "lucid",
          "footing",
          "lamplighter",
        ],
      ]) {
        await page.evaluate((offers) => {
          const w = window as any;
          w.__snap.phase = "intermission";
          w.__snap.remaining = 15;
          w.__snap.raid.offers.me = offers;
          w.__push();
        }, offers);
        await expect(page.locator("[data-raid-rite]")).toHaveCount(6);
        await page.locator(".rites-screen").evaluate(async (el) => {
          await Promise.all(
            el.getAnimations().map((a) => a.finished.catch(() => {})),
          );
        });
        await settle(page);
        // Every tile measured in one pass: one round trip per tile part
        // took longer than the test's time on software rendering.
        // Very short screens keep the words in Rite details.
        const parts = [
          ".cc-art",
          ".cc-name",
          ...(size.height > 350 ? [".cc-text"] : []),
        ];
        const tiles = await page.evaluate(
          ([offers, parts]) =>
            offers.map((id) => {
              const button = document.querySelector(
                `[data-raid-rite="${id}"]`,
              )!;
              const rect = (e: Element) => {
                const r = e.getBoundingClientRect();
                return { x: r.x, y: r.y, width: r.width, height: r.height };
              };
              return {
                id,
                button: rect(button),
                parts: parts.map((part) => rect(button.querySelector(part)!)),
              };
            }),
          [offers, parts] as const,
        );
        for (const { id, button, parts: boxes } of tiles) {
          for (const [i, part] of boxes.entries())
            expect(inside(part, button), `${id} ${parts[i]}`).toBe(true);
        }
        if (offers[0] === "shelter")
          await snap(
            page,
            info,
            `raid-rites-cards-${size.width}x${size.height}`,
          );
      }
      if (size.height === 390) {
        // Safari expands/collapses its browser bars during an active encounter.
        await page.evaluate(() => {
          const w = window as any;
          w.__snap.phase = "playing";
          w.__push();
        });
        // The steady zoom refits to the new size (a court-wide mechanic
        // marked or not), the raider still on screen.
        await courtWarning(page, true);
        // The camera's zoom once it has settled on its own target for the
        // new size (raid-camera.ts, RaidCamera's steady). CI draws a frame
        // or two a second, so a read straight after the resize still sees
        // the old size's zoom.
        const settled = () =>
          page.evaluate(() => {
            const scene = (window as any).__raidLayoutGame.scene.getScene(
              "arena",
            );
            const target = scene.raidCamera.steady.zoom as number;
            const shown = scene.cameras.main.zoomX as number;
            return Math.abs(shown - target) < 1e-6 ? shown : null;
          });
        const zooms: (number | null)[] = [];
        for (const height of [280, 390]) {
          await expect.poll(settled, { timeout: 30_000 }).not.toBeNull();
          const before = await settled();
          await page.setViewportSize({ width: size.width, height });
          await expect
            .poll(
              async () => {
                const z = await settled();
                return z !== null && z !== before;
              },
              { timeout: 30_000 },
            )
            .toBe(true);
          await expect.poll(() => floorHudGap(page)).toBeGreaterThanOrEqual(5);
          await expect.poll(() => heroOnScreen(page)).toBe(true);
          zooms.push(await settled());
        }
        expect(zooms[0]).not.toBeNull();
        expect(zooms[1]).not.toBeNull();
        expect(zooms[0]).not.toBe(zooms[1]);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}
