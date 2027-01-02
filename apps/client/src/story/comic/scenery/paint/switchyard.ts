/**
 * The Switchyard's big transformer, whose flat lid Auralynx sits on, for the
 * world trail; and the rain over Coilworks' open places in the comic. (The
 * comic's yards are modeled: scripts/comic-blender/coil_switch, coil_magnets.)
 */

import { FRAME, ROAD_TOP } from "../vale-frame";
import { bloom, css, mix, pen, rng, type Ctx } from "./brush";
import { footprint, plate, slab, stormShade } from "./coilworks-form";
import { layer } from "./coilworks-frame";
import { hazardBand, insulators } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;

/** The transformer's lid: the middle of its flat top, where Auralynx sits. */
export const LID = { x: W * 0.385, y: 372, w: 560 } as const;

/** The big transformer, close: ribbed tank, bushings aside, a flat lid. */
export function bigTransformer(c: Ctx) {
  const { x, y, w } = LID;
  const foot = H * ROAD_TOP - 18;
  stormShade(c, (s) => footprint(s, x, foot + 22, w * 1.16, 54));
  // Cooling pipes each side, then the tank between them.
  for (const side of [-1, 1]) {
    for (let k = 0; k < 4; k++)
      slab(
        c,
        x + side * (w * 0.47 + k * 24) - 9,
        y + 40,
        18,
        foot - y - 62,
        mix(COIL.verdigris, COIL.night, 0.3),
        {
          line: 2,
          r: 8,
          brushed: "upright",
        },
      );
    for (const yy of [y + 34, foot - 40])
      slab(c, x + side * (w * 0.47 + 36) - 58, yy, 116, 16, COIL.steelDeep, {
        line: 2,
        r: 6,
      });
    insulators(c, x + side * (w * 0.47 + 36), y + 32, 24, 4, -1, COIL.copper);
  }
  slab(
    c,
    x - w * 0.46,
    y + 16,
    w * 0.92,
    foot - y - 16,
    mix(COIL.verdigris, COIL.steelDeep, 0.45),
    {
      line: 2.8,
      foot: 0.5,
      grain: 0.8,
      pattern: (p) => {
        for (let k = 0; k < 21; k++) {
          const px = x - w * 0.42 + k * w * 0.04;
          p.fillStyle = css(COIL.night, 0.34);
          p.fillRect(px, y + 66, 8, foot - y - 128);
          p.fillStyle = css(COIL.steelLit, 0.2);
          p.fillRect(px + 8, y + 66, 4, foot - y - 128);
        }
      },
    },
  );
  slab(c, x - w / 2, y, w, 26, COIL.steelLit, {
    line: 2.8,
    r: 7,
    brushed: "along",
  });
  hazardBand(c, x - w * 0.46, foot - 42, w * 0.92, 34);
  slab(c, x - w * 0.5, foot - 10, w, 20, COIL.slate, { line: 2.4 });
  // Its warning plate: a bolt in a triangle, no words.
  plate(
    c,
    [
      [x, y + 96],
      [x + 50, y + 182],
      [x - 50, y + 182],
    ],
    COIL.hazard,
    { line: 3, foot: 0, grain: 0.4 },
  );
  c.beginPath();
  c.moveTo(x + 8, y + 116);
  c.lineTo(x - 14, y + 150);
  c.lineTo(x - 1, y + 150);
  c.lineTo(x - 8, y + 174);
  c.lineTo(x + 15, y + 141);
  c.lineTo(x + 2, y + 141);
  c.closePath();
  c.fillStyle = css(COIL.hazardDark);
  c.fill();
  bloom(c, x, y + 10, w * 0.5, 60, COIL.west, 0.2);
}

/** Rain close to the eye, thin and leaning, over any storm scene. */
function rain(c: Ctx) {
  const r = rng(417);
  c.lineCap = "round";
  for (let i = 0; i < 620; i++) {
    const x = r() * (W + 200) - 100,
      y = r() * H,
      l = 26 + r() * 62;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - l * 0.2, y + l);
    c.lineWidth = pen(1.6 + r() * 2.1);
    c.strokeStyle = css(
      x < W / 2 ? COIL.westCore : COIL.steelLit,
      0.14 + r() * 0.22,
    );
    c.stroke();
  }
}

export const SWITCHYARD_SET = {
  id: "switchyard",
  pictures: {
    "coilworks-rain": layer(rain),
  },
} satisfies ScenerySet;
