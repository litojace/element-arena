import { expect, test } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { NOTE_IDS } from "../../packages/shared/src/keeper-notes";
import { openPlaza } from "./helpers";
import { canvasesInMemory } from "./memory-canvases";

// The owner, 22 Dec 2026: at the Plaza's fountain the notes stand over every
// effect the water makes (plaza/notes/fountain-picture.ts). The picture is
// painted twice, whole and with the notes alone: wherever a note is solid,
// the whole picture shows that note and nothing else, on the rim and riding.
const NOTES = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../apps/client/src/plaza/notes",
);

for (const low of [false, true])
  test(`no water lies over a note, on the rim or riding a jet (${low ? "Low" : "High"})`, async ({
    page,
  }) => {
    await canvasesInMemory(page);
    const errors = await openPlaza(page);
    const seen = await page.evaluate(
      async ({ dir, low, ids }) => {
        const from = (file: string) =>
          import(/* @vite-ignore */ `/@fs${dir}/${file}.ts`);
        const { drawFountainNotes } = await from("fountain-picture"),
          { drawRinging } = await from("notes-art"),
          { drawRiders } = await from("note-riders"),
          { spoutsOf } = await from("note-jets");
        const F = { x: 200, y: 210, rx: 126, ry: 80, wall: 24 },
          look = { low, reduced: false };
        const pixels = (draw: (g: CanvasRenderingContext2D) => void) => {
          const c = document.createElement("canvas");
          c.width = c.height = 800;
          const g = c.getContext("2d")!;
          g.scale(2, 2);
          draw(g);
          return g.getImageData(0, 0, 800, 800).data;
        };
        /** Solid pixels of `notes`, and those the picture shows otherwise. */
        const compare = (notes: Uint8ClampedArray, all: Uint8ClampedArray) => {
          let solid = 0,
            covered = 0;
          for (let i = 0; i < notes.length; i += 4) {
            if (notes[i + 3] !== 255) continue;
            solid++;
            if (
              [0, 1, 2].some((k) => Math.abs(notes[i + k]! - all[i + k]!) > 3)
            )
              covered++;
          }
          return { solid, covered };
        };
        const out = [];
        // The scale as the fountain plays it: jets rising, up and falling at
        // once, then the last chord with its splash.
        for (let t = 0.1; t < 5.2; t += 0.17) {
          const now = 50 + t,
            rings = new Map(ids.map((id) => [id, { from: 0, until: 99 }])),
            jets = ids.flatMap((note, i) => [
              { note, age: t - i * 0.32, height: 94 },
              { note, age: t - 3, height: 94 },
            ]),
            whole = pixels((g) =>
              drawFountainNotes(
                g,
                F,
                { ringing: rings, marks: 1, jets, splash: t - 3 },
                now,
                look,
              ),
            ),
            riders = (g: CanvasRenderingContext2D) =>
              drawRiders(g, F, spoutsOf(F, jets), now, look);
          // (A riding note may pass before one on the rim's flag, never the
          // other way round: the rim is judged where nothing rides.)
          const riding = pixels(riders),
            rim = pixels((g) => drawRinging(g, F, rings, 1, now, look));
          for (let i = 3; i < rim.length; i += 4) if (riding[i]) rim[i] = 0;
          out.push({
            t: +t.toFixed(2),
            riding: compare(riding, whole),
            rim: compare(rim, whole),
          });
        }
        return out;
      },
      { dir: NOTES, low, ids: [...NOTE_IDS] },
    );
    expect(
      seen.filter((s) => s.riding.covered || s.rim.covered),
      "moments with water over a note",
    ).toEqual([]);
    // Notes were there to be covered: all eight on the rim, and riding ones.
    expect(Math.min(...seen.map((s) => s.rim.solid))).toBeGreaterThan(8000);
    expect(seen.filter((s) => s.riding.solid > 1000).length).toBeGreaterThan(
      10,
    );
    expect(errors).toEqual([]);
  });
