import { expect, test } from "@playwright/test";
import { openBossReview } from "./boss-review-page";
import { CLASSIC } from "./cast";
import { STRAND, draw, ids, knowsTheRepo, rig } from "./tidelotl-page";

// Tidelotl in 2.0: the crab king in a sandcastle
// (boss-redesign/tidelotl-castle/), drawn by the battle's own rig from the
// page it ships. Where each piece goes is measured in
// tests/unit/boss-redesign-tidelotl-castle.test.ts; this holds what only a
// browser shows: the page, the pieces on screen, the water over them.
test.skip(CLASSIC, "version 1 draws the axolotl (tidelotl.spec.ts)");
test.beforeEach(({ page }) => knowsTheRepo(page));

const PAGE = "lotl-main-castle";
/** The piece without its cell: a large one lies in several (`castle~1`). */
const pieces = (parts: Record<string, unknown>) =>
  new Set(Object.keys(parts).map((id) => id.replace(/~\d+$/, "")));
/** The crab and what it wears, without the water round it. */
const OF_THE_CRAB =
  /^(castle|tower|cloth|stuck|leg|hind|body|head|mouth|pearl|upper|fore|claw|thumb)/;

test("the crab king turns through eight facings, from the one page it ships", async ({
  page,
}) => {
  const requests: string[] = [];
  const errors = await openBossReview(page, requests);
  await draw(page, { clock: 0, angle: Math.PI / 2, frames: 3 });
  const front = await rig(page);
  expect(front.visible).toBe(true);
  expect(front.textures).toEqual([PAGE]);
  // No heavier than the axolotl's page was.
  expect(front.bytes).toBeLessThanOrEqual(7.4 * 1024 * 1024);
  expect(
    requests.flatMap(
      (u) => u.match(/(tidelotl|tidewyrm)[^/?]*\.(webp|png)$/)?.[0] ?? [],
    ),
  ).toEqual(["tidelotl-castle-raid.webp"]);
  const seen: number[] = [];
  for (let i = 0; i < 8; i++) {
    await draw(page, {
      clock: 1 + i,
      angle: Math.PI / 2 - (i * Math.PI) / 4,
      frames: 4,
    });
    const v = await rig(page),
      shown = pieces(v.parts),
      crab = [...shown].filter((id) => OF_THE_CRAB.test(id));
    seen.push(v.facing);
    for (const k of ["castle", "body", "head", "cloth", "upperR", "clawL"])
      expect(shown.has(k), `${k}, facing ${i}`).toBe(true);
    expect(crab.length, `facing ${i}`).toBeLessThanOrEqual(22);
    // From behind its castle hides its face.
    const face = i <= 2 || i >= 6;
    expect(shown.has("mouth"), `mouth, facing ${i}`).toBe(face);
    expect(shown.has("pearl"), `pearl, facing ${i}`).toBe(face);
    if (i === 2) expect(v.parts.head.x).toBeGreaterThan(0);
    if (i === 6) expect(v.parts.head.x).toBeLessThan(0);
  }
  expect(seen).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  expect(errors).toEqual([]);
});

test("it goes under, is stranded, loses its castle and gives in", async ({
  page,
}) => {
  const errors = await openBossReview(page);
  await draw(page, { clock: 0, angle: Math.PI / 2, frames: 20 });
  const calm = await rig(page);
  expect(ids(calm.parts, /^tower[LR]/).length).toBeGreaterThanOrEqual(2);
  // Diving: it blows its bubble first, then sinks, the water closing over its lower part, then is gone.
  await draw(page, {
    clock: 10,
    frames: 7,
    setup: "row.state.raid.submerged = true",
  });
  const ready = await rig(page);
  expect(ids(ready.parts, /^dome/).length).toBeGreaterThanOrEqual(2);
  expect(ready.parts.head.y).toBeLessThan(calm.parts.head.y + 10);
  await draw(page, { clock: 10.35, frames: 5 });
  const sinking = await rig(page);
  expect(sinking.visible).toBe(true);
  expect(sinking.parts.head.y).toBeGreaterThan(calm.parts.head.y + 20);
  await draw(page, { clock: 10.6, frames: 10 });
  expect((await rig(page)).visible).toBe(false);
  // Out on the sand: dizzy, no moat, its weak point ringed.
  await draw(page, {
    clock: 20,
    frames: 20,
    setup: `row.state.raid.submerged = false; ${STRAND}`,
  });
  const flat = await rig(page);
  expect(flat.parts.head.frame).toMatch(/_dizzy$/);
  expect(ids(flat.parts, /^moat/)).toEqual([]);
  expect(flat.ring).toBeGreaterThan(0);
  // Furious: no towers, its spade stuck in the sand; on the page it has.
  await draw(page, {
    phase: 3,
    clock: 30,
    frames: 400,
    step: 1 / 60,
    setup: "row.state.raid.exposedUntil = 0; row.state.raid.islands = []",
  });
  const furious = await rig(page);
  expect(furious.textures).toEqual([PAGE]);
  expect(ids(furious.parts, /^tower/)).toEqual([]);
  expect(ids(furious.parts, /^stuck/).length).toBeGreaterThan(0);
  // Beaten: under its bucket, waving a white flag, and then gone.
  await draw(page, {
    phase: 3,
    clock: 40,
    frames: 6,
    setup: 'row.state.raid.result = "victory"; boss.hp = 0',
  });
  const beaten = await rig(page);
  expect(beaten.parts.head?.frame ?? beaten.parts["head~1"]?.frame).toMatch(
    /^bucket/,
  );
  expect(beaten.ring).toBe(0);
  await draw(page, { phase: 3, clock: 41, frames: 80 });
  expect(ids((await rig(page)).parts, OF_THE_CRAB)).toEqual([]);
  expect(errors).toEqual([]);
});

test("its pearl is round where it is seen whole, no step bitten out of it", async ({
  page,
}) => {
  await openBossReview(page, []);
  const dents = await page.evaluate(
    async ({ names, painted }) => {
      const { frames } = (await import(
        /* @vite-ignore */ `${painted}.json`
      )) as {
        frames: Record<string, { x: number; y: number; w: number; h: number }>;
      };
      const sheet = new Image();
      sheet.src = `${painted}.webp`;
      await sheet.decode();
      return names.map((name) => {
        const { x, y, w, h } = frames[name],
          canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(sheet, -x, -y);
        const { data } = ctx.getImageData(0, 0, w, h),
          left: number[] = [];
        for (let row = 0; row < h; row++)
          for (let at = 0; at < w; at++)
            if (data[(row * w + at) * 4 + 3] > 127) {
              left.push(at);
              break;
            }
        // How far a row's left end lies inside the line between two others'.
        let dent = 0;
        for (let a = 0; a < left.length; a++)
          for (let b = a + 2; b < left.length; b++)
            for (let k = a + 1; k < b; k++)
              dent = Math.max(
                dent,
                left[k] - left[a] - ((left[b] - left[a]) * (k - a)) / (b - a),
              );
        return dent;
      });
    },
    {
      names: ["pearl_0", "pearl_1", "pearl_1_gilt"],
      painted: `/@fs${process.cwd()}/apps/client/src/boss-redesign/painted/tidelotl-castle-raid`,
    },
  );
  // A pixel or so is the stairs of its outline.
  for (const dent of dents) expect(dent).toBeLessThan(1.5);
});
