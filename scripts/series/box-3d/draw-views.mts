/**
 * Our drawing of the box from every view of views.json, and the numbers
 * Blender needs to look from the same place (render_box.py):
 *   npx tsx scripts/series/box-3d/draw-views.mts <folder> [other views.json]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_URLS } from "../open-film";
import { SHEET } from "./sheet";
import { moduleUrl, withFilmPage, withServer } from "../page";
import { BODY, corners, lidOf } from "../props/box-panels";
import type { KnockedPlank } from "../props/box-knocked-plank";
import { BOX, ROPE } from "../props/box-size";
import { FRONT, MIDDLE, seenBox, type BoxView } from "../props/box-view";

interface Named {
  label: string;
  view: Partial<BoxView>;
  /** Degrees the whole picture is turned. */
  roll?: number;
  lid?: number;
  side?: number;
  plank?: KnockedPlank;
}
const [folder, asked = new URL("views.json", import.meta.url)] =
  process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
const VIEWS = JSON.parse(readFileSync(asked, "utf8")) as Record<string, Named>;
mkdirSync(folder, { recursive: true });

const views = Object.fromEntries(
  Object.entries(VIEWS).map(([name, { view, roll = 0 }]) => {
    const whole = { ...FRONT, ...view },
      seen = seenBox(whole),
      spots = [BODY, lidOf()].flatMap((block) =>
        Object.values(block).flatMap(corners),
      );
    return [
      name,
      {
        ...{ view: whole, roll, camera: seen.camera },
        middle: seen.at([0, MIDDLE, 0]),
        corners: spots.map((spot) => ({ spot, at: seen.at(spot) })),
      },
    ];
  }),
);
writeFileSync(
  join(folder, "cameras.json"),
  JSON.stringify({ sheet: SHEET, box: BOX, rope: ROPE, views }),
);

await withServer(() =>
  withFilmPage(async (page) => {
    const drawn = await page.evaluateHandle(
      async ([url, fonts]) =>
        ((await import(url)) as typeof import("./views-page")).openViews(fonts),
      [moduleUrl("scripts/series/box-3d/views-page.ts"), FONT_URLS] as const,
    );
    for (const [name, { view, roll = 0, lid, side, plank }] of Object.entries(
      VIEWS,
    )) {
      const url = await drawn.evaluate((it, asked) => it.picture(asked), {
        ...{ view, lid, side, plank },
        roll: (roll * Math.PI) / 180,
      });
      writeFileSync(
        join(folder, `${name}.png`),
        Buffer.from(url.split(",")[1], "base64"),
      );
    }
  }),
);
