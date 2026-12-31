import { expect, test } from "@playwright/test";
import { FIGHTER_IDS } from "../../packages/shared/src/index";

/**
 * Every champion sitting (animation/champion-sits.ts), drawn by the real rig
 * from the front, the side and the back: its lowest drawn row lies on the
 * ground its feet stand on (WORLD_ART.fighterFeet, 21 rig units under its
 * anchor), neither sunk into it nor left in the air. Auralynx meditates: it
 * stays clear of the ground (owner, 31 Dec).
 */
const VIEWS = ["down", "left", "right", "up"] as const;
/** Rig units a seat, a toe or a tail tip may lie off the ground line. */
const SLACK = 5;
/** How far under the anchor the ground is: Shadopus stands on arms that reach
 *  lower than anybody's feet (27, measured). */
const groundOf = (id: string) => (id === "shadopus" ? 27 : 21);
const MEDITATES = new Set<string>(["auralynx"]);
/** The least air under one who meditates, rig units: under the crystal that
 *  circles it, which hangs lower than its legs. */
const AIR = 1;

test("every champion sits on the ground, from every side", async ({
  page,
}, info) => {
  await page.route("**/champion-review", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/champion-review");
  const lowest: { id: string; dir: string; low: number | null }[] = [];
  for (const id of FIGHTER_IDS)
    lowest.push(
      ...(await page.evaluate(
        async ({ id, views }) => {
          const path = "/champion-moves.ts";
          const { championMoves } = (await import(
            /* @vite-ignore */ path
          )) as typeof import("./harness/champion-moves");
          const scale = 3,
            cell = 360;
          const sheet = championMoves(
            views.map((dir) => ({ id, move: "sit" as const, dir })),
            [1],
            { scale, cell, canvas: true },
          );
          await sheet.loaded;
          sheet.draw();
          const source = sheet.game.canvas;
          const copy = document.createElement("canvas");
          copy.width = source.width;
          copy.height = source.height;
          const g = copy.getContext("2d", { willReadFrequently: true })!;
          g.drawImage(source, 0, 0);
          const d = g.getImageData(0, 0, copy.width, copy.height).data;
          const rowH = cell * 1.25,
            [r0, g0, b0] = [0x10, 0x18, 0x2b];
          const rows = views.map((dir, i) => {
            const anchor = i * rowH + rowH * 0.72;
            // From just above the sheet's own ground line, upwards.
            for (let y = Math.floor(anchor + 34 * scale) - 4; y > anchor; y--) {
              let drawn = 0;
              for (let x = Math.floor(cell / 3); x < (cell * 2) / 3; x++) {
                const q = (y * copy.width + x) * 4;
                if (
                  Math.abs(d[q] - r0) +
                    Math.abs(d[q + 1] - g0) +
                    Math.abs(d[q + 2] - b0) >
                  40
                )
                  drawn++;
              }
              if (drawn > 2) return { id, dir, low: (y + 1 - anchor) / scale };
            }
            return { id, dir, low: null };
          });
          source.remove();
          sheet.game.destroy(true);
          return rows;
        },
        { id, views: [...VIEWS] },
      )),
    );
  await info.attach("lowest rows", {
    body: JSON.stringify(lowest),
    contentType: "application/json",
  });
  for (const { id, dir, low } of lowest) {
    expect(low, `${id} ${dir}: drawn`).not.toBeNull();
    const ground = groundOf(id);
    if (MEDITATES.has(id))
      expect(ground - low!, `${id} ${dir}: air under it`).toBeGreaterThan(AIR);
    expect(
      Math.abs(low! - ground),
      `${id} ${dir}: seat at ${low}`,
    ).toBeLessThan(SLACK);
  }
});
