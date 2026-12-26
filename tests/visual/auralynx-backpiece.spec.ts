import { expect, test } from "@playwright/test";
import { showAskedCast } from "./cast";
import { FIGHTER_IDS } from "../../packages/shared/src/index";

// Auralynx's "wings" layer is its aura ring, which the rig spins. A skin's
// back pieces (the Spectral Warden's cape and sword fan, the Prism Mech's
// pack) used to be drawn on that layer and spun with the ring (owner,
// 7 Dec). They are worn on the still "backpiece" layer now
// (creature-design SPINNING_WINGS): on the real battle rig, the ring turns
// from frame to frame while the back piece keeps the body's lean.
test("Auralynx's ring spins while its Mythic cape stays on its back", async ({
  page,
}, info) => {
  test.setTimeout(120_000);
  const group = Math.floor(FIGHTER_IDS.indexOf("auralynx") / 8);
  await page.setViewportSize({ width: 1440, height: 2080 });
  await page.route("**/champion-review", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<body style="margin:0;background:#10182b"></body>',
    }),
  );
  await page.goto("/champion-review");
  await showAskedCast(page);
  await page.evaluate(async (group) => {
    const { reviewChampions } = await import("/champion-rigs.ts");
    const review = ((window as any).review = reviewChampions(false, group));
    await review.loaded;
    await review.appearance("mythical");
  }, group);
  const row = FIGHTER_IDS.slice(group * 8, group * 8 + 8).indexOf("auralynx");
  const frames: { dir: string; wings: number; back: number; body: number }[][] =
    [];
  for (let i = 0; i < 6; i++) {
    const at = await page.evaluate((elapsed) => {
      const review = (window as any).review;
      review.frame("idle", elapsed);
      return review.audit();
    }, i * 300);
    frames.push(
      at
        .filter((r: any) => r.id === "auralynx")
        .map((r: any) => {
          const p = (part: string) =>
            r.points.find((q: any) => q.part === part);
          expect(r.key, "the Mythic is worn").toContain("celestial-sage");
          expect(p("backpiece"), `${r.dir}: a back piece layer`).toBeTruthy();
          return {
            dir: r.dir,
            wings: p("wings").rotation,
            back: p("backpiece").rotation,
            body: p("body").rotation,
          };
        }),
    );
    await page.screenshot({
      path: info.outputPath(`frame-${i}.png`),
      clip: { x: 0, y: Math.max(0, row * 260 - 20), width: 1440, height: 280 },
    });
  }
  // Left, right and back.
  expect(frames[0]).toHaveLength(3);
  for (const [v, view] of frames[0].entries()) {
    const turns = frames.map((f) => f[v].wings);
    // The ring goes round...
    expect(
      Math.max(...turns) - Math.min(...turns),
      `${view.dir}: the ring spins`,
    ).toBeGreaterThan(0.1);
    // ...and the cape keeps the body's lean, whatever the ring does.
    for (const f of frames)
      expect(
        Math.abs(f[v].back - f[v].body),
        `${view.dir}: the cape moves with the body`,
      ).toBeLessThan(1e-6);
  }
  if (process.env.VISUAL_SHOTS)
    for (let i = 0; i < 6; i++)
      await page.screenshot({
        path: `${process.env.VISUAL_SHOTS}/auralynx-backpiece-${i}.png`,
        clip: {
          x: 0,
          y: Math.max(0, row * 260 - 20),
          width: 1440,
          height: 280,
        },
      });
});
