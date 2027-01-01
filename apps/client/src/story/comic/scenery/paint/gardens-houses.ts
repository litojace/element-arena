/**
 * The teahouse on Inkwell Gardens' hill (gardens-hill.ts), for chapter 3's trail.
 */
import { css, ink, mix, tone, trace, type Ctx } from "./brush";
import { GARDEN } from "./gardens-palette";
import { paperScreen, stoneBlock, tileRoof, timber } from "./gardens-build";
import { across, at } from "./gardens-hill";
import type { Garden } from "./gardens-lamps";
import { paperLantern } from "./gardens-lanterns";
import type { Lamp } from "./night";

// ─────────────────────────────── buildings ───

/** The teahouse: a long low house with its roof well over the veranda. */
export function teahouse(c: Ctx, lamps: Garden) {
  const z = 1.44,
    k = 1 / z;
  const [x0, y] = at(across(0.145, z), z),
    [x1] = at(across(0.345, z), z);
  const u = 100 * k;
  const w = x1 - x0;
  const burn = (...l: Lamp[]) => lamps.add("middle", ...l);
  // The stone footing and the veranda's boards.
  stoneBlock(
    c,
    [
      [x0 - u * 0.1, y - u * 0.16],
      [x1 + u * 0.1, y - u * 0.16],
      [x1 + u * 0.14, y],
      [x0 - u * 0.14, y],
    ],
    4,
    -0.05,
    0.14,
  );
  // The wall behind the veranda, in its own shade, with its paper screens.
  const wallTop = y - u * 1.3,
    floor = y - u * 0.3;
  trace(c, [
    [x0 + u * 0.12, wallTop],
    [x1 - u * 0.12, wallTop],
    [x1 - u * 0.12, floor],
    [x0 + u * 0.12, floor],
  ]);
  c.fillStyle = css(tone(GARDEN.plasterShade, -0.12));
  c.fill();
  const bays = 7,
    bw = (w - u * 0.24) / bays;
  for (let i = 0; i < bays; i++) {
    const bx = x0 + u * 0.12 + i * bw;
    if (i === 3) {
      // The way in, a short cloth hanging over it.
      c.fillStyle = css(GARDEN.timberDeep);
      c.fillRect(bx + 5, wallTop + u * 0.1, bw - 10, floor - wallTop - u * 0.1);
      burn(
        paperScreen(
          c,
          bx + bw * 0.24,
          floor - u * 0.62,
          bw * 0.52,
          u * 0.62,
          2,
          3,
          0.7,
        ),
      );
      for (let f = 0; f < 3; f++) {
        const fx = bx + 6 + (f * (bw - 12)) / 3;
        trace(c, [
          [fx, wallTop + u * 0.1],
          [fx + (bw - 12) / 3 - 2, wallTop + u * 0.1],
          [fx + (bw - 12) / 3 - 3, wallTop + u * 0.42],
          [fx + 1, wallTop + u * 0.44],
        ]);
        c.fillStyle = css(
          mix(GARDEN.maple, GARDEN.mapleDeep, f % 2 ? 0.35 : 0.1),
        );
        c.fill();
        ink(c, 1.3, 0.7);
      }
    } else
      burn(
        paperScreen(
          c,
          bx + 5,
          wallTop + u * 0.16,
          bw - 10,
          floor - wallTop - u * 0.2,
          3,
          4,
          0.6,
        ),
      );
  }
  timber(
    c,
    [
      [x0 - u * 0.02, floor],
      [x1 + u * 0.02, floor],
      [x1 + u * 0.06, floor + u * 0.14],
      [x0 - u * 0.06, floor + u * 0.14],
    ],
    1.8,
    0.25,
  );
  for (let i = 0; i <= bays; i++) {
    const px = x0 + u * 0.06 + (i * (w - u * 0.12)) / bays;
    timber(
      c,
      [
        [px - u * 0.045, wallTop - u * 0.05],
        [px + u * 0.045, wallTop - u * 0.05],
        [px + u * 0.045, floor + 2],
        [px - u * 0.045, floor + 2],
      ],
      1.5,
    );
  }
  // Shade under the eaves, then the roof over it all.
  const eaves = y - u * 1.18;
  const shade = c.createLinearGradient(0, eaves, 0, eaves + u * 0.42);
  shade.addColorStop(0, css(GARDEN.timberDeep, 0.6));
  shade.addColorStop(1, css(GARDEN.timberDeep, 0));
  c.fillStyle = shade;
  c.fillRect(x0, eaves, w, u * 0.42);
  tileRoof(c, x0 - u * 0.46, x1 + u * 0.46, eaves, u * 0.98, 6, 0.13);
  // A little upper roof over the middle room.
  const mx = (x0 + x1) / 2,
    ub = eaves - u * 0.92;
  c.fillStyle = css(GARDEN.plasterShade);
  c.fillRect(mx - w * 0.19, ub - u * 0.42, w * 0.38, u * 0.46);
  for (const dx of [-0.15, -0.045, 0.06])
    burn(
      paperScreen(c, mx + w * dx, ub - u * 0.36, w * 0.09, u * 0.32, 3, 2, 0.5),
    );
  tileRoof(c, mx - w * 0.27, mx + w * 0.27, ub - u * 0.36, u * 0.6, 7, 0.17);
  // Two paper lanterns from the eaves by the door.
  for (const dx of [-0.13, 0.13])
    burn(paperLantern(c, mx + w * dx, eaves - 3, u * 0.12, GARDEN.lanterns[1]));
}
