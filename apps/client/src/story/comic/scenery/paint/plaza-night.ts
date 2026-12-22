/**
 * The Plaza by its wishing fountain in the dead of night (chapter 5's last
 * pages; backdrops/plaza-night.ts): chapter 4's square (plaza.ts), and
 * nothing of its evening left. The moon and four lamps are all the light
 * there is: every window is dark, the strings of bulbs are out.
 *
 * - `plaza-night-sky`: the night, the moon and the wooded hills, opaque;
 * - `plaza-night-square`: the square, the town and the fountain's basin;
 * - `plaza-night-tiers`: the fountain's bowls, by the same moon.
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  castShade,
  css,
  fbm,
  hex,
  mix,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { NIGHT, type HeightsLight } from "./heights-light";
import { crescentMoon, dome, starField, type Moon } from "./heights-sky";
import { paintMoonlit, type Lamp, type NightScene } from "./night";
import { basin, tiers, TIERS_BOX } from "./plaza-fountain";
import { plazaGround } from "./plaza-ground";
import { LAMPS, lantern, town } from "./plaza-town";
import { HY, onSquare } from "./plaza-view";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;

/** Home's night: blue where the Heights' is violet, and darker. */
const HOME_NIGHT: HeightsLight = {
  ...NIGHT,
  sky: [
    [0, hex("#070b22")],
    [0.4, hex("#0f1838")],
    [0.75, hex("#1b2a56")],
    [1, hex("#2b3d70")],
  ],
  glow: hex("#33477f"),
  glowCore: hex("#5d74b0"),
  glowAt: [0.63, 0.16],
};
const MOON: Moon = { x: W * 0.63, y: H * 0.17, r: 44 };

function sky(c: Ctx) {
  dome(c, HOME_NIGHT);
  starField(c, HOME_NIGHT, MOON);
  crescentMoon(c, HOME_NIGHT, MOON);
  // The country past the last houses: wooded hills, all but black.
  for (const [base, high, seed, col] of [
    [HY + 14, 74, 3, hex("#18264c")],
    [HY + 30, 48, 8, hex("#0f1a38")],
  ] as const)
    texture(c, 0, base - high - 30, W, H - base + high + 30, 1.5, (x, y) => {
      const top =
        base -
        high * (0.35 + fbm(x / 420, 1, seed, 3) * 0.9) -
        8 * fbm(x / 17, 5, seed, 2);
      if (y < top) return [0, 0, 0, 0];
      const leaf = fbm(x / 12, y / 9, seed + 4, 2) - 0.5;
      const lit: RGB = leaf > 0 ? [58, 78, 128] : [8, 12, 30];
      return [...mix(col, lit, Math.abs(leaf) * 0.7), 255] as [
        number,
        number,
        number,
        number,
      ];
    });
}

/** A street lamp burning, for night.ts. */
function streetLamp(t: { x: number; z: number }): Lamp {
  const { x, y, s, top } = lantern(t);
  return {
    x,
    y: top,
    reach: 330 * s,
    pool: { x, y: y + 8, rx: 400 * s, ry: 84 * s },
    power: 0.95,
    halo: 210 * s,
    shine: (c) => {
      bloom(c, x, top, 40 * s, 46 * s, [255, 226, 160], 0.9);
      c.beginPath();
      c.ellipse(x, top, 15 * s, 19 * s, 0, 0, Math.PI * 2);
      c.fillStyle = css([255, 246, 214]);
      c.fill();
    },
  };
}

/** The square with its lamps burning: painted by day, lit by night.ts. */
const SQUARE_BY_NIGHT: NightScene<"street"> = {
  w: W,
  h: H,
  always: ["street"],
  moon: () => 0.62,
  daylight(c, lamps) {
    plazaGround(c, { star: false });
    town(c);
    const { x, y } = onSquare(0, 0);
    castShade(c, (s) => {
      s.beginPath();
      s.ellipse(x, y + 8, 402, 74, 0, 0, Math.PI * 2);
      s.fill();
    });
    lamps.add("street", ...LAMPS.map(streetLamp));
    basin(c);
  },
};
const TIERS_BY_NIGHT: NightScene = {
  ...TIERS_BOX,
  moon: () => 0.78,
  daylight: tiers,
};

const whole = { w: W, h: H, scale: DEN_SCALE };
export const PLAZA_NIGHT_SET = {
  id: "plaza-night",
  pictures: {
    "plaza-night-sky": { ...whole, opaque: true, paint: sky },
    "plaza-night-square": {
      ...whole,
      paint: (c) => paintMoonlit(c, SQUARE_BY_NIGHT),
    },
    "plaza-night-tiers": {
      ...TIERS_BOX,
      scale: 1.4,
      paint: (c) => paintMoonlit(c, TIERS_BY_NIGHT),
    },
  },
} satisfies ScenerySet;
