import { expect, test } from "@playwright/test";
import type { CharacterId } from "@arena/shared";
import {
  CREATURE_VIEWBOX,
  creatureSvgRenderer,
  proportioned,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import {
  seenPoint,
  type PartViews,
} from "../../apps/client/src/animation/part-point";
import { risingArms } from "../../apps/client/src/animation/assets";
import { LANDMARKS } from "../../apps/client/src/fx-bits/landmarks";
import { CLASSIC } from "./cast";

/**
 * A move leaves the tail, paw or jewel its champion is drawn with: every
 * landmark (fx-bits/landmarks.ts) lies on the drawing, from each side it is
 * seen from. Five tails' tips were read off the finished picture and then
 * went through its proportions a second time, 8 to 17 units off the tail
 * (23 Dec). New bodies need new numbers, which this asks for by name.
 */
type Row = readonly [CreaturePart, number, number, PartViews?];
/** How far off the drawing a point may lie, for a tip's rounding. */
const NEAR = 2;

const spots = Object.entries(LANDMARKS).flatMap(([id, rows]) =>
  Object.entries(rows as Record<string, Row>).flatMap(
    ([name, [part, x, y, views]]) =>
      // In its own look, and in each costume that has it somewhere else.
      [undefined, ...Object.keys(views?.skins ?? {})].flatMap((skin) =>
        (["down", "left", "right", "up"] as const).flatMap((dir) => {
          const who = id as CharacterId,
            look = skin ? { skin, stage: 3 } : undefined,
            lifts: readonly string[] = risingArms(who, dir);
          // An arm that is drawn again to be raised is checked on both drawings;
          // in profile the far one never is.
          return (lifts.includes(part) ? [false, true] : [false]).map(
            (raised) => {
              const seen = seenPoint(who, dir, part, [x, y], views, {
                  raised,
                  skin,
                }),
                draw = creatureSvgRenderer(
                  who,
                  dir,
                  "normal",
                  look,
                  false,
                  raised ? "raised" : "rest",
                );
              return {
                name: `${skin ?? id} ${name} ${dir}${raised ? " raised" : ""}`,
                part: draw(part),
                // A landmark on an arm is on that arm, not on the belly behind it.
                svg: part.startsWith("arm") ? draw(part) : draw(),
                at: proportioned(part, ...seen),
              };
            },
          );
        }),
      ),
  ),
);

test.skip(CLASSIC, "the points lie on 2.0's bodies");
test("every landmark a move leaves is on its champion's drawing", async ({
  page,
}) => {
  await page.route("**/landmarks-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/landmarks-page");
  const off = await page.evaluate(
    async ({ spots, near, box }) => {
      const [left, top, w, h] = box,
        scale = 4,
        canvas = document.createElement("canvas");
      canvas.width = w * scale;
      canvas.height = h * scale;
      const g = canvas.getContext("2d", { willReadFrequently: true })!;
      const paint = async (svg: string) => {
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        await image.decode();
        g.clearRect(0, 0, canvas.width, canvas.height);
        g.drawImage(image, 0, 0, canvas.width, canvas.height);
      };
      /** The most solid pixel within `r` units of a place. */
      const solid = ([x, y]: number[], r: number) => {
        const size = 2 * r * scale,
          { data } = g.getImageData(
            (x - left - r) * scale,
            (y - top - r) * scale,
            size,
            size,
          );
        let most = 0;
        for (let i = 3; i < data.length; i += 4) most = Math.max(most, data[i]);
        return most;
      };
      const out: string[] = [];
      for (const { name, part, svg, at } of spots) {
        // A part its art doesn't draw from here has no landmark (partPoint).
        await paint(part);
        if (!solid([left + w / 2, top + h / 2], w / 2)) continue;
        await paint(svg);
        if (solid(at, near) < 230)
          out.push(`${name} at ${at.map(Math.round).join(", ")}`);
      }
      return out;
    },
    { spots, near: NEAR, box: CREATURE_VIEWBOX.split(" ").map(Number) },
  );
  expect(off, "landmarks that are off their champion's drawing").toEqual([]);
});
