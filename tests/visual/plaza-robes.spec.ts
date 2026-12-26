import { expect, test } from "@playwright/test";
import { showWaiting } from "../../scripts/costumes-2-0/show-waiting";
import { openPlaza } from "./helpers";

/*
 * A robe crosses left over right whichever way its wearer walks: the Plaza
 * never mirrors its front or back, and shows it from the right with the right
 * side's own picture (plaza-one-way.ts).
 */
const SKIN = "glacelle-wa-no-kokoro";

test("a robe crosses the same way walking left and right", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await showWaiting(page, SKIN);
  const errors = await openPlaza(page);
  await page.evaluate((skin) => {
    const w = window as any,
      me = w.__plazaWorld.bodyOf("local");
    w.__plazaWorld.join("robe", "acct-robe", {
      name: "Robe",
      level: 7,
      character: "glacelle",
      skin: { skin, stage: 1 },
    });
    Object.assign(w.__plazaWorld.bodyOf("robe"), { x: me.x - 90, y: me.y });
  }, SKIN);
  /** How the visitor is drawn, turned to `face`. */
  const drawn = (face: number) =>
    page.evaluate(async (face) => {
      const w = window as any;
      w.__plazaWorld.bodyOf("robe").face = face;
      const robe = () =>
        [...w.__plaza.others.values()].find((o: any) => o.name === "Robe");
      for (let i = 0; i < 600; i++) {
        await new Promise(requestAnimationFrame);
        const b: any = robe();
        if (b?.face === face && b.look && b.img?.sprite)
          return { shown: b.shown, face: b.look.face };
      }
      return null;
    }, face);
  for (const face of [1, -1])
    expect(await drawn(face)).toEqual({ shown: "down", face: -1 });

  // Side on, facing right: the walking rig is the sprite, and its front is not
  // the left side's mirrored.
  let side: { off: number; painted: number } | null = null;
  await expect
    .poll(
      async () =>
        (side = await page.evaluate(
          (skin) =>
            (window as any).__plaza.rigVsSprite("glacelle", 3, 0, "left", {
              skin,
              stage: 1,
            }),
          SKIN,
        )) !== null,
      { timeout: 60_000 },
    )
    .toBe(true);
  expect(side!.off / side!.painted).toBeLessThan(0.04);
  expect(
    await page.evaluate(
      async ([src, skin]) => {
        const { plazaRig } = await import(`${src}plaza-rig.ts`);
        return plazaRig("glacelle", { skin, stage: 1 }, "left")
          .parts.filter((p: any) => p.fromRight)
          .map((p: any) => p.part);
      },
      [`/@fs${process.cwd()}/apps/client/src/plaza/`, SKIN] as const,
    ),
  ).toEqual(["body"]);
  expect(errors).toEqual([]);
});
