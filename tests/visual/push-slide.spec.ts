import { expect, test } from "@playwright/test";
import { SCENES } from "../../scripts/push-clip/scenes";
import { openStage, play, type Drawn } from "../../scripts/push-clip/stage";

/*
 * Another fighter's push is drawn as a slide in the real client, not as a
 * leap of two or three frames (battle/shove.ts), with what sits on the body
 * going along and its feet still. The game's server runs in the page on a
 * held clock, so a slow renderer draws the same frames.
 */
const FPS = 60;

// A phone: with a mouse, your aim would follow it while a cast winds up.
test.use({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
});

/** The frames that moved the pushed fighter, and by how far. */
function moves(drawn: Drawn[]) {
  return drawn
    .slice(1)
    .map((d, i) => ({
      frame: i + 1,
      by: Math.hypot(d.x - drawn[i].x, d.y - drawn[i].y),
    }))
    .filter((m) => m.by > 0.05);
}

for (const { name, least, longest, stops = 1 } of [
  // At 60 frames a second: how many frames it takes at least, and the most of
  // the way one of them goes.
  { name: "daybreak", least: 6, longest: 0.35 },
  { name: "shell-up", least: 9, longest: 0.25 },
  { name: "wall", least: 7, longest: 0.3 },
  { name: "knock-out", least: 6, longest: 0.35 },
  // A burn ticks on it meanwhile.
  { name: "laden", least: 9, longest: 0.25 },
  { name: "magnet-lash", least: 9, longest: 0.25 },
  // Dragged to the arm (62 px off), held, then hurled.
  { name: "kraken-grasp", least: 14, longest: 0.3, stops: 2 },
])
  test(`${name}: the pushed fighter slides to where the server put it`, async ({
    page,
  }) => {
    await page.clock.install();
    const scene = SCENES[name];
    await openStage(page, scene, { latency: 40, jitter: 0 });
    const drawn = await play(page, scene, FPS);
    const last = drawn.at(-1)!,
      total = Math.hypot(last.x - drawn[0].x, last.y - drawn[0].y),
      moved = moves(drawn);
    expect([last.x, last.y]).toEqual(last.server);
    expect(total).toBeGreaterThan(50);
    expect(moved.length).toBeGreaterThanOrEqual(least);
    expect(Math.max(...moved.map((m) => m.by)) / total).toBeLessThan(longest);
    // It never stands still on the way (only while the arm holds it).
    const breaks = moved.filter(
      (m, i) => i > 0 && m.frame > moved[i - 1].frame + 1,
    );
    expect(breaks).toHaveLength(stops - 1);
    // Never drawn over whoever pulls it.
    expect(Math.min(...drawn.map((d) => d.apart))).toBeGreaterThan(50);
    const sliding = drawn.slice(moved[0].frame, moved.at(-1)!.frame);
    // It keeps the way it looked.
    expect(new Set(sliding.map((d) => d.view)).size).toBe(1);
    // Its number stays over it (within a third of its body).
    for (const d of sliding)
      if (d.number !== null) expect(Math.abs(d.number)).toBeLessThan(12);
  });

test("a runner slides on still feet, then runs on", async ({ page }) => {
  await page.clock.install();
  const scene = SCENES.runner;
  await openStage(page, scene, { latency: 40, jitter: 0 });
  const drawn = await play(page, scene, FPS);
  // It runs to the left; the push takes it to the right.
  const back = drawn.filter((d, i) => i > 0 && d.x > drawn[i - 1].x + 0.05);
  expect(back.length).toBeGreaterThanOrEqual(8);
  for (const d of back.slice(1)) {
    expect(["run", "walk"]).not.toContain(d.state);
    expect(d.view).toBe("left");
  }
  expect(drawn.at(-1)!.state).toMatch(/run|walk/);
});
