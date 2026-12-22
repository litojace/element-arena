import { expect, test } from "@playwright/test";
import {
  box,
  inside,
  openHub,
  pushUntilBattle,
  snap,
  openPlayPanel,
  createRoom,
  startPractice,
  exposeBattleGame,
} from "./helpers";
import { cameraAtRest } from "./camera-rest";
import { pictureDiff } from "./picture-diff";
import { slowFrames } from "./slow-frames";

const COURTS = [
  "classic",
  "tide-pools",
  "ember-forge",
  "shifting-ruins",
  "crystal-hollow",
  "neon-rooftop",
  "frostbite-lake",
  "sandstorm-canyon",
] as const;
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
];

for (const size of SIZES)
  for (const arena of COURTS)
    test(`${arena} court fits its frame at ${size.width}×${size.height}`, async ({
      page,
    }, info) => {
      await page.setViewportSize(size);
      const errors = await openHub(page);
      await page.evaluate(
        (arena) =>
          (window as any).__room("practice", {
            arena,
            pos: [380, 380, 1220, 520],
          }),
        arena,
      );
      await openPlayPanel(page);
      await startPractice(page);
      await pushUntilBattle(page);
      // The court view sets the stage's frame; on a slow runner the first
      // layout after the battle starts can still be the old one (the menu
      // button was seen 50 px past the stage's right edge once), so measure
      // once the court view is on and the layout has settled.
      await expect(page.locator("body")).toHaveClass(/court-view/);
      await expect
        .poll(
          async () => {
            const settings = await box(page, "#battle-menu"),
              stage = await box(page, "#game");
            return (
              settings.y >= stage.y &&
              settings.y < stage.y + 60 &&
              settings.x + settings.width <= stage.x + stage.width
            );
          },
          {
            timeout: 10_000,
            message: "the settings button sits inside the stage's top edge",
          },
        )
        .toBe(true);
      await expect(page.locator("#battle-menu")).toHaveAttribute(
        "aria-label",
        "Battle settings",
      );
      const game = await box(page, "#game");
      const canvas = await box(page, "#game canvas");
      // The canvas fills the arena exactly: no overflow, no gap.
      expect(Math.abs(canvas.width - game.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(canvas.height - game.height)).toBeLessThanOrEqual(1);
      expect(
        inside(
          await box(page, ".arena-frame"),
          await box(page, ".arena-stage"),
        ),
      ).toBe(true);
      // Nothing scrolls the page.
      expect(
        await page.evaluate(
          () => document.documentElement.scrollHeight - innerHeight,
        ),
      ).toBeLessThanOrEqual(0);
      await snap(page, info, `${arena}-${size.width}`);
      expect(errors).toEqual([]);
    });

// Every other raid on its own painted arena, with its scenery and boss.
for (const boss of [
  "tidewyrm",
  "gloomshade",
  "storm-twins",
  "emberwing",
  "prismatail",
  "somnara",
] as const)
  test(`${boss} raid arena loads and fits its frame`, async ({
    page,
  }, info) => {
    const errors = await openHub(page);
    await page.evaluate(
      (boss) =>
        (window as any).__room("raid", { boss, pos: [500, 450, 700, 600] }),
      boss,
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await expect(page.locator("body")).toHaveClass(/battle-raid/);
    const game = await box(page, "#game");
    const canvas = await box(page, "#game canvas");
    expect(Math.abs(canvas.width - game.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(canvas.height - game.height)).toBeLessThanOrEqual(1);
    await snap(page, info, `raid-${boss}`);
    expect(errors).toEqual([]);
  });

test("Grumblecrag raid plays on the court with broken pillars", async ({
  page,
}, info) => {
  const errors = await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("raid", {
      boss: "grumblecrag",
      broken: [0, 4],
      pos: [535, 226, 700, 700],
    }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await expect(page.locator("body")).toHaveClass(/battle-raid/);
  // Raids show no stands strip, so the frame keeps its 16:9 layout.
  await expect(page.locator("body")).not.toHaveClass(/court-view/);
  await snap(page, info, "grumblecrag-court");
  expect(errors).toEqual([]);
});

// The stone you see is exactly the area that stops attacks: its picture fills
// the block's footprint and nothing behind it. A shot flying just behind a
// block shows on the open sand there and leaves the stone untouched (it used
// to be drawn over the stone's raised top, looking like it passed through).
//
// Also at a frame every 150 ms, a slow runner's pace: the two pictures are
// compared pixel for pixel, so each is taken with the camera at rest, and
// the camera takes longer to rest there (camera-rest.ts, the issue #1442).
for (const frameMs of [0, 150])
  test(`a block's picture is exactly its solid area${frameMs ? ` (a frame every ${frameMs} ms)` : ""}`, async ({
    page,
  }, info) => {
    // The camera's last parts of a pixel take 65–70 frames to settle: about
    // 4 s here, 8 s at a frame every 150 ms, over a minute on a runner
    // drawing a frame a second (camera-rest.ts waits up to 120 s).
    test.setTimeout(300_000);
    if (frameMs) await slowFrames(page, frameMs);
    // Expose the battle's game, to read the follow camera's view (as
    // tap-target.spec.ts does, through the route).
    await exposeBattleGame(page, "__targetGame");
    const errors = await openHub(page);
    // The top folding screen's footprint is 540–740 × 220–280; the shot is just behind it.
    const shot: [number, number] = [640, 192];
    const enter = async (shots: [number, number][]) => {
      await page.evaluate(
        (shots) =>
          (window as any).__room("practice", {
            arena: "classic",
            character: "tidefin",
            // You stand just below the block, so the follow camera (desktop
            // duels fill the window and follow you, as on phones) has the
            // block and the shot behind it in view.
            pos: [640, 420, 1300, 760],
            shots,
          }),
        shots,
      );
    };
    await enter([shot]);
    await openPlayPanel(page);
    await startPractice(page);
    await pushUntilBattle(page);
    await page.waitForTimeout(1500);
    // World → screen through the follow camera's view (it rests on you).
    const clip = (x0: number, y0: number, x1: number, y1: number) =>
      page.evaluate(
        ([x0, y0, x1, y1]) => {
          const v = (window as any).__targetGame.scene.getScene("arena").cameras
            .main.worldView;
          const c = document
            .querySelector("#game canvas")!
            .getBoundingClientRect();
          const sx = c.width / v.width,
            sy = c.height / v.height;
          return {
            x: c.left + (x0 - v.x) * sx,
            y: c.top + (y0 - v.y) * sy,
            width: (x1 - x0) * sx,
            height: (y1 - y0) * sy,
          };
        },
        [x0, y0, x1, y1],
      );
    // On a cold harness server the game can start late: wait for the arena
    // scene to run before reading its camera.
    await expect
      .poll(
        () =>
          page.evaluate(
            () =>
              !!(window as any).__targetGame?.scene
                ?.getScene("arena")
                ?.sys.isActive(),
          ),
        { timeout: 30_000, message: "the arena scene runs" },
      )
      .toBe(true);
    // The camera eases its zoom in over many frames (a slow renderer draws
    // only a few a second): measure once it has come to rest, to the last
    // part of a pixel (worldView is rounded, and settles long before).
    const resting = () => cameraAtRest(page, "__targetGame");
    await resting();
    const stone = await clip(545, 230, 735, 275);
    const behind = await clip(615, 176, 665, 214);
    const withShot = {
      stone: await page.screenshot({ clip: stone }),
      behind: await page.screenshot({ clip: behind }),
    };
    await snap(page, info, "shot-behind-block");
    await enter([]);
    for (let i = 0; i < 4; i++) {
      await page.evaluate(() => (window as any).__push());
      await page.waitForTimeout(400);
    }
    await page.waitForTimeout(1200);
    await resting();
    // The camera rests in the same place in the second room (you stand on
    // the same spot), so the same clips frame the same court.
    expect(await clip(545, 230, 735, 275)).toEqual(stone);
    const without = {
      stone: await page.screenshot({ clip: stone }),
      behind: await page.screenshot({ clip: behind }),
    };
    expect(withShot.behind.equals(without.behind)).toBe(false);
    // Not one pixel of the stone differs. If any does, the report holds both
    // pictures and the failure says how many, by how much and where.
    const stoneDiff = await pictureDiff(page, withShot.stone, without.stone);
    if (stoneDiff.pixels || stoneDiff.sizes) {
      await info.attach("stone-with-shot.png", { body: withShot.stone });
      await info.attach("stone-without-shot.png", { body: without.stone });
    }
    expect(
      stoneDiff,
      "the stone's picture with a shot behind it, against without one",
    ).toEqual({
      width: stoneDiff.width,
      height: stoneDiff.height,
      pixels: 0,
      largest: 0,
    });
    expect(errors).toEqual([]);
  });
