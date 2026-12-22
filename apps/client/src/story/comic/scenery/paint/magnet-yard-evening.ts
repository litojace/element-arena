/**
 * The Magnet Yard on a fine evening, before the Hum slipped (chapter 7,
 * Superpup's memory): the same gate and the same Ring, no storm, the sun
 * going down behind the roofs, every window lit, the carts put away.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  css,
  fbm,
  hex,
  mix,
  rng,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { cloudBank, type CloudLight } from "./cloud-sea";
import { glowAt, stormShade, underfoot } from "./coilworks-form";
import { layer } from "./coilworks-frame";
import { cinders } from "./coilworks-ground";
import { streetLamp } from "./coilworks-houses";
import { ringFromAfar } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import { SKY_RING, townRoofs } from "./coilworks-town-sky";
import {
  inEvening,
  longShades,
  type EveningGrade,
  type LowSun,
} from "./evening-light";
import {
  cart,
  gateMagnets,
  GATE,
  stuckIron,
  yardFence,
  type CartAt,
} from "./magnet-yard";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** Between the gate's magnets, over the roofs, clear of the Ring. */
const SUN: LowSun = { x: 1610, y: HY - 78 };

/** One evening: its sky, and what its light does to the town and the yard. */
interface Evening {
  dome: readonly (readonly [number, RGB])[];
  clouds: CloudLight;
  far: EveningGrade;
  near: EveningGrade;
  /** The air at the roofs' feet, and the light lying on the ground. */
  air: RGB;
  ground: RGB;
  /** The sun is still up: its disc, and every thing's long shade. */
  sun: boolean;
}

/** The last hour of sun. */
const GOLD: Evening = {
  dome: [
    [0, hex("#5d6fae")],
    [0.34, hex("#a58bb4")],
    [0.62, hex("#eda184")],
    [0.84, hex("#ffc873")],
    [1, hex("#ffe6a4")],
  ],
  clouds: {
    side: -1,
    haze: hex("#f3b48c"),
    cloudLit: hex("#ffe6bd"),
    cloud: hex("#e3a196"),
    cloudShade: hex("#a883a8"),
  },
  far: {
    shade: hex("#6a4a68"),
    body: hex("#c98a72"),
    lit: hex("#ffe0a8"),
    strength: 0.62,
    gain: 1.25,
  },
  near: {
    shade: hex("#4c2f42"),
    body: hex("#c2835c"),
    lit: hex("#ffe2b0"),
    strength: 0.5,
    gain: 1.42,
  },
  air: hex("#f6b98a"),
  ground: hex("#ffc979"),
  sun: true,
};

/** Just after it: the sky still warm, the lamp and the windows doing the work. */
const DUSK: Evening = {
  dome: [
    [0, hex("#27305f")],
    [0.38, hex("#57508c")],
    [0.68, hex("#b0708f")],
    [0.88, hex("#ee9c7c")],
    [1, hex("#ffc48a")],
  ],
  clouds: {
    side: -1,
    haze: hex("#c47e8c"),
    cloudLit: hex("#ffb796"),
    cloud: hex("#a86a8c"),
    cloudShade: hex("#5f4c84"),
  },
  far: {
    shade: hex("#3c2f58"),
    body: hex("#8c5f78"),
    lit: hex("#ffd79a"),
    strength: 0.6,
    gain: 1,
  },
  near: {
    shade: hex("#2c2244"),
    body: hex("#7f587a"),
    lit: hex("#ffd9b0"),
    strength: 0.44,
    gain: 1.1,
  },
  air: hex("#d98a86"),
  ground: hex("#e8948a"),
  sun: false,
};

/** Long low banks with open sky between them, never one ridge right across. */
const BANKS = [
  { x: 620, y: HY - 268, half: 620, high: 34, s: 26, seed: 611 },
  { x: 2760, y: HY - 300, half: 760, high: 40, s: 28, seed: 733 },
  { x: 1900, y: HY - 190, half: 420, high: 20, s: 20, seed: 829 },
  { x: 380, y: HY - 128, half: 500, high: 18, s: 18, seed: 907 },
  { x: 3080, y: HY - 130, half: 560, high: 22, s: 19, seed: 977 },
] as const;

/** The sky, its low sun, the Ring at rest and the town's roofs. */
const eveningSky = (look: Evening) => (c: Ctx) => {
  const g = c.createLinearGradient(0, 0, 0, HY);
  for (const [at, col] of look.dome) g.addColorStop(at, css(col));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  texture(c, 0, 0, W, HY, 6, (x, y) => {
    const n = fbm(x / 420, y / 120, 8, 3) - 0.5;
    const col = n > 0 ? look.dome[4][1] : look.dome[1][1];
    return [col[0], col[1], col[2], Math.abs(n) * 50];
  });
  if (!look.sun) firstStars(c);
  for (const { x, y, half, high, s, seed } of BANKS)
    cloudBank(
      c,
      {
        y,
        wander: 8,
        s,
        near: 0.3,
        seed,
        heap: { x, half, high, thins: true },
      },
      look.clouds,
      Math.max(0, x - half - s * 2),
      Math.min(W, x + half + s * 2),
    );
  const glow = look.sun ? 0.62 : 0.3;
  bloom(c, SUN.x, SUN.y, W * 0.3, HY * 0.72, look.ground, glow);
  bloom(c, SUN.x, SUN.y + 40, 330, 230, hex("#fff0bd"), glow);
  if (look.sun) sunDisc(c);
  inEvening(c, look.far, (s) => {
    ringFromAfar(s, SKY_RING.x, SKY_RING.y, SKY_RING.w, 0.3, { live: false });
    townRoofs(s, () => true);
  });
  // Warm air at their feet, and the sun coming over them.
  bloom(c, W / 2, HY + 30, W * 0.8, 60, look.air, 0.7);
  bloom(c, SUN.x, SUN.y + 20, 420, 150, look.ground, glow * 0.8);
  c.fillStyle = css(mix(COIL.cinder, look.near.body, 0.5));
  c.fillRect(0, HY + 46, W, H);
};

function sunDisc(c: Ctx) {
  bloom(c, SUN.x, SUN.y, 130, 130, hex("#fffbe6"), 0.9);
  c.beginPath();
  c.arc(SUN.x, SUN.y, 46, 0, Math.PI * 2);
  c.fillStyle = css(hex("#fffef4"));
  c.fill();
}

/** The first few stars, high up where it is already night. */
function firstStars(c: Ctx) {
  const r = rng(303);
  for (let i = 0; i < 46; i++) {
    const x = r() * W,
      y = r() * HY * 0.34;
    bloom(c, x, y, 7, 7, hex("#ffeccc"), 0.35);
    c.beginPath();
    c.arc(x, y, 1.1 + r() * 0.9, 0, Math.PI * 2);
    c.fillStyle = css(hex("#fff6e2"), 0.85);
    c.fill();
  }
}

/** Put away for the night, in two rows by the fence. */
const CARTS: readonly CartAt[] = [
  [330, GATE.foot + 6, 220, 0, COIL.wood],
  [600, GATE.foot + 10, 230, 0, COIL.verdigris],
  [880, GATE.foot + 6, 220, 0, COIL.copperDeep],
  [2790, GATE.foot + 6, 220, 0, COIL.steel],
  [3060, GATE.foot + 10, 230, 0, hex("#7c4a35")],
  [3330, GATE.foot + 6, 220, 0, COIL.wood],
];
const LAMP = { x: 2585, y: GATE.foot + 24, h: 430 } as const;
const lamp = (c: Ctx) =>
  streetLamp(c, LAMP.x, LAMP.y, LAMP.h, "east", true, -1);

const eveningYard = (look: Evening) => (c: Ctx) => {
  inEvening(c, look.near, cinders);
  // The sun lies along the ground toward us.
  bloom(c, SUN.x, HY + 60, 900, 90, look.ground, look.sun ? 0.55 : 0.3);
  bloom(c, SUN.x, HY + 190, 330, 260, look.ground, look.sun ? 0.34 : 0.14);
  if (look.sun) sunShades(c);
  else bloom(c, LAMP.x - LAMP.h * 0.2, LAMP.y + 16, 330, 62, COIL.east, 0.5);
  inEvening(c, look.near, (s) => {
    yardFence(s);
    stormShade(s, (d) => {
      for (const x of [GATE.left, GATE.right]) underfoot(d, x, GATE.foot, 300);
      for (const [x, y, w] of CARTS) underfoot(d, x, y + w * 0.2, w);
      underfoot(d, LAMP.x, LAMP.y + 2, 90);
    });
    for (const at of CARTS) cart(s, ...at);
    gateMagnets(s);
    stuckIron(s);
    lamp(s);
  });
  glowAt(
    c,
    LAMP.x - LAMP.h * 0.2,
    LAMP.y - LAMP.h * 0.76,
    LAMP.h * 0.1,
    COIL.east,
    look.sun ? 0.7 : 1,
  );
};

/** Every standing thing's shade, thrown toward us by the sun behind it. */
function sunShades(c: Ctx) {
  const gate = (side: "left" | "right") => ({
    x: GATE[side],
    foot: GATE.foot,
    draw: (s: Ctx) => clipSide(s, side, gateMagnets),
  });
  longShades(
    c,
    SUN,
    [
      ...CARTS.map((at) => ({
        x: at[0],
        foot: at[1] + at[2] * 0.2,
        draw: (s: Ctx) => cart(s, ...at),
      })),
      gate("left"),
      gate("right"),
      { x: LAMP.x, foot: LAMP.y, draw: lamp },
    ],
    { long: 0.5, dark: 0.42, col: hex("#3a2348") },
  );
}

/** What `draw` paints in one half of the frame only. */
function clipSide(c: Ctx, side: "left" | "right", draw: (c: Ctx) => void) {
  c.save();
  c.beginPath();
  c.rect(side === "left" ? 0 : W / 2, 0, W / 2, H);
  c.clip();
  draw(c);
  c.restore();
}

export const MAGNET_YARD_EVENING_SET = {
  id: "magnet-yard-evening",
  pictures: {
    "coilworks-evening": layer(eveningSky(GOLD), { opaque: true }),
    "magnet-yard-evening": layer(eveningYard(GOLD)),
    "coilworks-dusk": layer(eveningSky(DUSK), { opaque: true }),
    "magnet-yard-dusk": layer(eveningYard(DUSK)),
  },
} satisfies ScenerySet;
