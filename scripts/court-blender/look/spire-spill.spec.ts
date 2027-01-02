/**
 * How far each Spire zone's cover was drawn past its solid footprint by the
 * code that painted it before its remake (spire-court-art.ts): the most the
 * remake's own spill.py may ask for, as today_spill.py measures a court's.
 *
 *   npx playwright test --config scripts/court-blender/look/playwright.config.ts spire-spill
 *
 * Writes ../today_spill_spire.json, a row for each piece in the order of the
 * model's cover. A piece was painted anew on each floor: its row is the least
 * it had on any of them. The stairs ask for nothing more, so they have zeros.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "@playwright/test";
import { SPIRE_FLOORS } from "../../../packages/shared/src/spire";
import { spireCourtLayout } from "../../../packages/shared/src/spire-court";
import { SPIRE_ZONE_IDS, spireModelId, spireModelOf } from "../spire-layout";
import { SIDES, type Spill } from "../spill";

const RECORD = fileURLToPath(
  new URL("../today_spill_spire.json", import.meta.url),
);
const ART = fileURLToPath(
  new URL("../../../apps/client/src/spire-court-art.ts", import.meta.url),
);
const SHARP = 2; // texture px to a game px at High

test("how far each zone's cover reached before its remake", async ({
  page,
}) => {
  await page.route("**/blank.html", (route) =>
    route.fulfill({ contentType: "text/html", body: "<html></html>" }),
  );
  await page.goto("/blank.html");
  const record: Record<string, Required<Spill>[]> = {};
  for (const zone of SPIRE_ZONE_IDS) {
    const { cover, sets } = spireModelOf(zone);
    const row = cover.map(() => ({
      above: Infinity,
      left: Infinity,
      right: Infinity,
    }));
    for (const { floor, kind, ...of } of Object.values(SPIRE_FLOORS)) {
      const layout = of.zone === zone && spireCourtLayout(floor, kind);
      if (!layout) continue;
      const reached = await page.evaluate(measure, {
        art: `/@fs${ART}`,
        zone,
        floor,
        kind,
        sharp: SHARP,
        feet: layout.blocks.map(({ x, y, w }) => ({ x, y, w })),
      });
      reached.forEach((sides, i) => {
        const piece = row[sets[layout.id][i]];
        for (const side of SIDES)
          piece[side] = Math.min(piece[side], sides[side]);
      });
    }
    record[spireModelId(zone)] = row.map((piece) =>
      piece.above === Infinity ? { above: 0, left: 0, right: 0 } : piece,
    );
  }
  writeFileSync(RECORD, JSON.stringify(record, null, 2) + "\n");
});

/** In the page: paints each block of a floor and reads how far its paint goes. */
async function measure(a: {
  art: string;
  zone: number;
  floor: number;
  kind: "wave" | "elite" | "boss";
  sharp: number;
  feet: { x: number; y: number; w: number }[];
}) {
  const { spireFloorPieces } = await import(/* @vite-ignore */ a.art);
  const pieces: any[] = spireFloorPieces(a.zone, a.floor, a.kind, a.sharp);
  return a.feet.map((foot, i) => {
    const piece = pieces.find(({ name }) => name === `block${i}`);
    const canvas = document.createElement("canvas");
    canvas.width = piece.w * a.sharp;
    canvas.height = piece.h * a.sharp;
    const c = canvas.getContext("2d", { willReadFrequently: true })!;
    c.scale(a.sharp, a.sharp);
    c.translate(-piece.x, -piece.y);
    piece.paint(c);
    const { data, width } = c.getImageData(0, 0, canvas.width, canvas.height);
    let top = Infinity,
      left = Infinity,
      right = 0;
    for (let n = 3; n < data.length; n += 4)
      if (data[n] > 128) {
        const at = ((n - 3) / 4) % width;
        top = Math.min(top, Math.floor((n - 3) / 4 / width));
        left = Math.min(left, at);
        right = Math.max(right, at + 1);
      }
    return {
      above: foot.y - piece.y - top / a.sharp,
      left: foot.x - piece.x - left / a.sharp,
      right: piece.x + right / a.sharp - foot.x - foot.w,
    };
  });
}
