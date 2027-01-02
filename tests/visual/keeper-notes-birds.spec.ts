import { expect, test, type Page } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { notePlace, RIM } from "../../apps/client/src/plaza/notes/note-places";
import { NOTE_IDS } from "../../packages/shared/src/keeper-notes";
import { PLAZA_FOUNTAIN } from "../../packages/shared/src/plaza";
import { openPlaza } from "./helpers";
import { canvasesInMemory } from "./memory-canvases";
import { parkTownsfolk } from "./plaza-townsfolk-parked";

// The owner, 22 Dec 2026: the notes ringing at the Plaza's fountain stand
// over the birds that fly there too (plaza/notes/birds-behind.ts). First the
// drawing, to the pixel; then the Plaza itself, a pigeon and the flock.
const CLIENT = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../apps/client/src",
);

test("a bird on the wing passes behind the ringing notes, whole elsewhere", async ({
  page,
}) => {
  await canvasesInMemory(page);
  const errors = await openPlaza(page);
  const seen = await page.evaluate(
    async ({ dir, ids }) => {
      const from = (file: string) =>
        import(/* @vite-ignore */ `/@fs${dir}/${file}.ts`);
      const { drawFountainNotes } = await from("plaza/notes/fountain-picture"),
        { drawFlyingBird } = await from("plaza/notes/birds-behind"),
        { drawMark } = await from("plaza/notes/notes-art"),
        { flyingPigeon } = await from("plaza/plaza-birds");
      const F = { x: 200, y: 210, rx: 126, ry: 80, wall: 24 },
        look = { low: false, reduced: false },
        now = 50;
      const picture = (draw: (g: CanvasRenderingContext2D) => void) => {
        const c = document.createElement("canvas");
        c.width = c.height = 800;
        const g = c.getContext("2d")!;
        // The camera's own transform: a zoom and a part of a pixel.
        g.setTransform(1.87, 0, 0, 1.87, 3.4, 7.7);
        const out = draw(g);
        return { out, px: g.getImageData(0, 0, 800, 800).data };
      };
      const draws = (g: CanvasRenderingContext2D) =>
        drawFountainNotes(
          g,
          F,
          {
            ringing: new Map(ids.map((id) => [id, { from: 0, until: 99 }])),
            marks: 1,
            jets: ids.map((note) => ({ note, age: 0.7, height: 94 })),
          },
          now,
          look,
        );
      const alone = picture(draws),
        marks = alone.out as unknown as { x: number; y: number }[],
        notes = picture((g) => marks.forEach((m) => drawMark(g, m))).px;
      // (Colors as strong as they show. A layer laid on the canvas rounds a
      // soft edge by a few levels.)
      const differs = (
        a: Uint8ClampedArray,
        b: Uint8ClampedArray,
        i: number,
        by = 6,
      ) =>
        Math.abs(a[i + 3]! - b[i + 3]!) > by ||
        [0, 1, 2].some(
          (k) =>
            Math.abs(a[i + k]! * a[i + 3]! - b[i + k]! * b[i + 3]!) > by * 255,
        );
      // A note's rim, laid a hair aside on the layer, covers a pixel it only
      // touches one step more or less: the canvas smooths edges in 16 steps.
      const RIM_STEP = 16;
      const out = { noteCovered: 0, birdCut: 0, birdSeen: 0, over: 0 };
      // Over every note, its head and its name; its shadow under it too.
      for (const m of marks)
        for (const [dx, dy] of [
          [0, 0],
          [-14, 18],
          [11, -26],
        ] as const) {
          const bird = flyingPigeon({
              kind: "pigeon",
              x: m.x + dx,
              y: m.y + dy + 30,
              z: 30,
              face: 1,
              fly: 1.6,
            }),
            behind = picture((g) => {
              draws(g);
              drawFlyingBird(g, marks, bird);
            }).px,
            before = picture((g) => {
              draws(g);
              drawFlyingBird(g, [], bird);
            }).px;
          for (let i = 0; i < notes.length; i += 4) {
            const flew = differs(before, alone.px, i);
            if (notes[i + 3] === 255) {
              if (flew) out.over++;
              if (differs(behind, alone.px, i)) out.noteCovered++;
            } else if (!notes[i + 3] && flew) {
              out.birdSeen++;
              if (differs(behind, before, i, RIM_STEP)) out.birdCut++;
            }
          }
        }
      return out;
    },
    { dir: CLIENT, ids: [...NOTE_IDS] },
  );
  expect(seen.noteCovered, "a note's pixels under a bird").toBe(0);
  expect(seen.birdCut, "a bird's pixels lost where no note is").toBe(0);
  // Birds did cross the notes, and were seen round them.
  expect(seen.over).toBeGreaterThan(5000);
  expect(seen.birdSeen).toBeGreaterThan(5000);
  expect(errors).toEqual([]);
});

/** Every bird drawn on the wing near (x, y) from now on: straight onto the
 * Plaza's canvas, or on a layer with the notes cut out of it. */
const watchBirds = (page: Page, at: { x: number; y: number }) =>
  page.evaluate(
    async ({ dir, at }) => {
      const { GFX } = await import(
          /* @vite-ignore */ `/@fs${dir}/hub-art/gfx.ts`
        ),
        w = window as any,
        plaza = document.querySelector("#pz-cv");
      const drawn: { kind: string; plain: boolean }[] = (w.__birds = []);
      const bird = (w.__realBird ??= GFX.bird);
      GFX.bird = (g: CanvasRenderingContext2D, ...a: any[]) => {
        const [kind, how, , x, y] = a;
        if (how === "fly" && Math.hypot(x - at.x, y - at.y) < 24)
          drawn.push({ kind, plain: g.canvas === plaza });
        return bird(g, ...a);
      };
    },
    { dir: CLIENT, at },
  );
const birds = (page: Page) =>
  page.evaluate(
    () => (window as any).__birds as { kind: string; plain: boolean }[],
  );

test("on the Plaza a pigeon and the sparrows fly behind a ringing note, as ever when none rings", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as any).__keeperNotes = ["sol"];
  });
  const errors = await openPlaza(page);
  const sol = notePlace(PLAZA_FOUNTAIN, "sol", RIM);
  const stand = (x: number, y: number) =>
    page.evaluate(
      (at) => {
        const w = window as any;
        Object.assign(w.__plazaWorld.bodyOf("local"), at);
        w.__plaza.place(at);
      },
      { x, y },
    );
  /** A pigeon in the air over the note, in front of the basin. It lands well
   *  away from you: it would turn off from a spot somebody stands by. */
  const pigeonOver = async () => {
    await watchBirds(page, sol);
    // Set off again until it is seen: a slow frame can carry it past the note.
    const setOff = () =>
      page.evaluate(async ({ x, y }) => {
        Object.assign((window as any).__plaza.animals().pigeons[0], {
          x: x + 15,
          y: y + 70,
          z: 70,
          tx: x - 260,
          ty: y + 70,
          fly: 1.6,
        });
        for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
        return (window as any).__birds.length as number;
      }, sol);
    await expect.poll(setOff, { message: "a pigeon" }).toBeGreaterThan(0);
    return birds(page);
  };

  await stand(PLAZA_FOUNTAIN.x + 60, 1050);
  // Someone who walks by in front of the note hides it, and what is hidden
  // covers no bird: that failed this now and then (27 Dec).
  await parkTownsfolk(page, sol);
  // Nothing rings: birds are drawn as they always were.
  expect((await pigeonOver()).every((b) => b.plain)).toBe(true);

  await page.locator('#pz-interact[data-id="notes"]').click();
  await page.locator('[data-note="sol"]').dispatchEvent("pointerdown");
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).__plaza.notes().ringing.length),
    )
    .toBe(1);
  expect((await pigeonOver()).some((b) => b.plain)).toBe(false);

  // The flock sets off by chance: it does now, and is brought to the note.
  await watchBirds(page, sol);
  await page.evaluate(async ({ x, y }) => {
    const chance = Math.random,
      flock = () => (window as any).__plaza.animals().flock;
    Math.random = () => 0.0001;
    while (!flock().length) await new Promise(requestAnimationFrame);
    Math.random = chance;
    Object.assign(flock()[0], { x: x - 40, y });
  }, sol);
  await expect
    .poll(async () => (await birds(page)).map((b) => b.kind), {
      message: "a sparrow over the note",
    })
    .toContain("sparrow");
  expect((await birds(page)).filter((b) => b.plain)).toEqual([]);
  expect(errors).toEqual([]);
});
