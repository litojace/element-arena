/**
 * The Promenade down its whole length, once for each time of day: east to
 * the Sun Atrium at a midnight as bright as noon (the Glare), and west to
 * the arch on the first real evening in weeks, its lamps out until each
 * group of them is lit (night.ts).
 */
import { PROMENADE_BOXES } from "../promenade-places";
import { FRAME } from "../vale-frame";
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  mix,
  texture,
  tone,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { NIGHT } from "./heights-light";
import { crescentMoon } from "./heights-sky";
import { moonlit, type Lamp, type Lamps, type NightScene } from "./night";
import {
  ATRIUM,
  atriumFront,
  clouds,
  eveningSky,
  stars,
  westArch,
} from "./promenade-ends";
import {
  beam,
  glassVault,
  glasshouse,
  homeLight,
  type Glasshouse,
} from "./promenade-glass";
import { ionicColumn, marbleFloor } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { cypress, hedgeFill, pottedPalm } from "./promenade-planting";
import {
  LAMP_GLOBE,
  crystalStatue,
  fountain,
  lampGlobe,
  lampPost,
} from "./promenade-props";
import {
  airy,
  groundAt,
  scaleAt,
  see,
  stand,
  viewFrom,
  type View,
} from "./promenade-view";

/** The boulevard's plan, in ground units (promenade-view.ts). */
const PLAN = {
  runway: 470,
  edge: 1560,
  /** The columns' line, their height, the roof they carry. */
  columns: 1400,
  tall: 900,
  far: 8300,
  colonnade: [1150, 2050, 2950, 3850, 4750, 5650, 6550, 7450, 8300],
} as const;

/** The evening's lamps catch in this order: near, half way, by the arch. */
export type DuskLamps = "near" | "middle" | "last";
export const DUSK_GROUPS: readonly DuskLamps[] = ["near", "middle", "last"];
const groupAt = (d: number): DuskLamps =>
  d < 2000 ? "near" : d < 4000 ? "middle" : "last";

const GLARE = viewFrom(1980, { haze: PROM.glareHaze, half: 5200, glare: true });
/** By daylight, for night.ts to darken: its haze is the evening's lilac. */
const DUSK = viewFrom(1740, {
  haze: mix(PROM.duskMid, PROM.duskLow, 0.6),
  half: 9000,
  glare: false,
});

interface Thing {
  d: number;
  draw(): void;
}

const HOUSES: readonly Omit<Glasshouse, "open" | "curtain">[] = [
  {
    side: -1,
    x: 1760,
    deep: 880,
    near: 1500,
    far: 2250,
    wall: 400,
    roof: 190,
    seed: 1,
  },
  {
    side: -1,
    x: 1760,
    deep: 820,
    near: 2620,
    far: 3300,
    wall: 380,
    roof: 210,
    seed: 2,
  },
  {
    side: -1,
    x: 1760,
    deep: 900,
    near: 3800,
    far: 4600,
    wall: 400,
    roof: 190,
    seed: 3,
  },
  {
    side: -1,
    x: 1760,
    deep: 900,
    near: 5200,
    far: 6100,
    wall: 400,
    roof: 190,
    seed: 4,
  },
  {
    side: 1,
    x: 1760,
    deep: 860,
    near: 1420,
    far: 2300,
    wall: 390,
    roof: 210,
    seed: 5,
  },
  {
    side: 1,
    x: 1760,
    deep: 900,
    near: 2700,
    far: 3400,
    wall: 400,
    roof: 190,
    seed: 6,
  },
  {
    side: 1,
    x: 1760,
    deep: 820,
    near: 3900,
    far: 4700,
    wall: 380,
    roof: 210,
    seed: 7,
  },
  {
    side: 1,
    x: 1760,
    deep: 900,
    near: 5200,
    far: 6100,
    wall: 400,
    roof: 190,
    seed: 8,
  },
];

/** Behind the houses: a line of cypresses, thinning toward the town's edge. */
const CYPRESS_AT: readonly (readonly [number, number, number])[] = [
  [3700, 2050, 560],
  [4150, 2200, 640],
  [4900, 2600, 700],
  [5350, 2550, 580],
  [5900, 3000, 760],
  [6500, 2950, 640],
  [7100, 3400, 800],
  [7900, 3600, 700],
  [8700, 4300, 820],
];

/** Where each thing on the pavement stands. */
const LAMP_AT: readonly (readonly [number, number])[] = [
  [-820, 1330],
  [820, 1330],
  [-820, 2500],
  [820, 2500],
  [-820, 3700],
  [820, 3700],
  [-820, 5000],
  [820, 5000],
  [-820, 6400],
  [820, 6400],
];
const PALM_AT: readonly (readonly [number, number, number])[] = [
  [-1190, 1500, 560],
  [1200, 1560, 590],
  [-1120, 2820, 600],
  [1130, 2860, 560],
  [-1120, 4250, 580],
  [1120, 4300, 600],
  [-1120, 5600, 580],
  [1120, 5600, 580],
];

/** The lawn past the paving, mown in stripes, to the far trees' feet. */
function lawn(c: Ctx, v: View) {
  const from = v.horizon + 234 * scaleAt(PLAN.far);
  texture(c, 0, from, FRAME.w, FRAME.h - from, 2.5, (px, py) => {
    const { x, d, s } = groundAt(v, px, py);
    if (Math.abs(x) < PLAN.edge - 20) return [0, 0, 0, 0];
    const stripe = Math.floor(d / 260) % 2 ? 0.07 : -0.05;
    let col = mix(PROM.hedge, PROM.hedgeLit, 0.18 + stripe);
    col = tone(col, (fbm(x / 240, d / 190, 71, 3) - 0.5) * 0.42);
    const blade = valueNoise(x / 6, d / 26, 73) - 0.5;
    col = tone(col, blade * 0.4 * clamp01(s * 1.4));
    return [...airy(v, col, d), 255] as [number, number, number, number];
  });
}

/** A length of clipped hedge along the paving's edge, and its near end. */
const HEDGE = { long: 640, step: 800, h: 92, deep: 130 } as const;
function hedgeLength(c: Ctx, v: View, side: number, d: number) {
  const inner = PLAN.edge + 34,
    far = d + HEDGE.long,
    leaf = Math.max(2.6, 8.5 * scaleAt(d));
  const look = { side: -side, seed: Math.round(d) + side, leaf };
  hedgeFill(c, 1, (col) => airy(v, col, d), {
    ...look,
    pts: [
      see(v, side * inner, 0, far),
      see(v, side * inner, HEDGE.h, far),
      see(v, side * inner, HEDGE.h, d),
      see(v, side * inner, 0, d),
    ],
    tan: v.air.glare,
  });
  hedgeFill(c, 1, (col) => airy(v, tone(col, -0.14), d), {
    ...look,
    pts: [
      see(v, side * inner, 0, d),
      see(v, side * inner, HEDGE.h, d),
      see(v, side * (inner + HEDGE.deep), HEDGE.h, d),
      see(v, side * (inner + HEDGE.deep), 0, d),
    ],
  });
}

/** Soft shade at each thing's foot, short, away from the light. */
function footShade(c: Ctx, v: View) {
  castShade(
    c,
    (g) => {
      const spot = (x: number, d: number, r: number, long: number) => {
        const s = scaleAt(d),
          [px, py] = see(v, x, 0, d - long * 0.5);
        g.beginPath();
        // Under the Glare it falls toward the eye and outward.
        g.ellipse(
          px + Math.sign(x) * r * s * 0.35,
          py,
          r * s,
          Math.max(3, r * s * 0.24),
          0,
          0,
          Math.PI * 2,
        );
        g.fill();
      };
      const long = v.air.glare ? 60 : 10;
      for (const d of PLAN.colonnade)
        for (const k of [-1, 1]) spot(k * PLAN.columns, d, 132, long);
      for (const [x, d] of LAMP_AT) spot(x, d, 62, long);
      for (const [x, d, h] of PALM_AT) spot(x, d, h * 0.2, long);
      for (const [x, d, r] of [...FOUNTAINS, ...STATUES])
        spot(x, d, r * 1.15, long);
    },
    12,
  );
}
const FOUNTAINS: readonly (readonly [number, number, number])[] = [
  [-1010, 2060, 190],
  [1010, 2080, 190],
  [-1010, 4600, 190],
  [1010, 4600, 190],
];
const STATUES: readonly (readonly [number, number, number])[] = [
  [-1000, 3300, 90],
  [1000, 3300, 90],
  [1080, 1120, 90],
  [-1000, 6000, 90],
  [1000, 6000, 90],
];

/** Everything that stands on the boulevard, far to near. */
function boulevard(c: Ctx, v: View, lamps?: Pick<Lamps<DuskLamps>, "add">) {
  const glare = v.air.glare;
  lawn(c, v);
  marbleFloor(c, v, {
    runway: PLAN.runway,
    slab: 230,
    edge: PLAN.edge,
    from: v.horizon + 234 * scaleAt(PLAN.far) - 2,
    shine: glare
      ? (x, d) => {
          // The blade from the doors lies down the runway, widening to us.
          const wide = 90 + (PLAN.far - d) * 0.045;
          const k = clamp01(1 - Math.abs(x) / wide);
          return k * k * (3 - 2 * k) * 0.62 * clamp01(d / 2300);
        }
      : undefined,
  });
  footShade(c, v);
  glassVault(
    c,
    v,
    {
      span: PLAN.columns,
      foot: PLAN.tall + 96,
      rise: 620,
      ribs: PLAN.colonnade,
    },
    glare ? PROM.white : PROM.duskLow,
  );
  const things: Thing[] = [];
  const put = (d: number, draw: () => void) => things.push({ d, draw });
  // A house's road wall stands behind all that lines the road beside it.
  HOUSES.forEach((h, i) =>
    put(h.far, () => {
      const house = glasshouse(c, v, {
        ...h,
        curtain: PROM.curtains[i % PROM.curtains.length],
        open: !glare,
      });
      lamps?.add(groupAt(h.near), homeLight(house, 0.5));
    }),
  );
  for (const side of [-1, 1] as const) {
    for (let d = 700; d < 7600; d += HEDGE.step)
      put(d + HEDGE.long, () => hedgeLength(c, v, side, d));
    CYPRESS_AT.forEach(([x, d, h], i) =>
      put(d, () =>
        stand(c, v, side * x, d, (s, haze) =>
          cypress(c, s, haze, { h, side: -side, tan: glare, seed: 61 + i }),
        ),
      ),
    );
    put(PLAN.colonnade[0] + 1, () =>
      beam(c, v, {
        x: side * PLAN.columns,
        up: PLAN.tall,
        h: 96,
        near: 700,
        far: PLAN.far,
      }),
    );
  }
  PLAN.colonnade.forEach((d, i) => {
    for (const side of [-1, 1])
      put(d, () =>
        stand(c, v, side * PLAN.columns, d, (s, haze) =>
          ionicColumn(c, s, haze, {
            h: PLAN.tall,
            r: 62,
            side: -side,
            seed: 11 + i * 2 + side,
          }),
        ),
      );
  });
  PALM_AT.forEach(([x, d, h], i) =>
    put(d, () =>
      stand(c, v, x, d, (s, haze) =>
        pottedPalm(c, s, haze, {
          h,
          side: -Math.sign(x),
          tan: glare,
          seed: 31 + i,
        }),
      ),
    ),
  );
  FOUNTAINS.forEach(([x, d, r], i) =>
    put(d, () =>
      stand(c, v, x, d, (s, haze) =>
        fountain(c, s, haze, { side: -Math.sign(x), seed: 41 + i, r }),
      ),
    ),
  );
  STATUES.forEach(([x, d], i) =>
    put(d, () =>
      stand(c, v, x, d, (s, haze) =>
        crystalStatue(c, s, haze, {
          side: -Math.sign(x),
          seed: 51 + i,
          tint: i,
        }),
      ),
    ),
  );
  LAMP_AT.forEach(([x, d], i) =>
    put(d, () => {
      stand(c, v, x, d, (s, haze) =>
        lampPost(c, s, haze, { side: -Math.sign(x), on: glare, seed: 21 + i }),
      );
      lamps?.add(groupAt(d), postLamp(v, x, d));
    }),
  );
  things.sort((a, b) => b.d - a.d).forEach(({ draw }) => draw());
}

/** A lamp post's light, for night.ts. */
function postLamp(v: View, x: number, d: number): Lamp {
  const s = scaleAt(d),
    [px, py] = see(v, x, LAMP_GLOBE, d),
    [fx, fy] = see(v, x, 0, d);
  return {
    x: px,
    y: py,
    reach: 620 * s,
    pool: { x: fx, y: fy, rx: 640 * s, ry: 150 * s },
    power: 0.62,
    halo: 300 * s,
    shine: (c) => {
      c.save();
      c.translate(fx, fy);
      c.scale(s, s);
      lampGlobe(c, s, (col) => col, -Math.sign(x), true);
      c.restore();
    },
  };
}

/** Midnight, washed out: a pale sky with its faint stars, and the Atrium. */
export function promenadeFar(c: Ctx) {
  const v = GLARE;
  const foot = v.horizon + 60;
  eveningSky(
    c,
    foot,
    [
      [0, tone(PROM.glareSky, -0.1)],
      [0.55, mix(PROM.glareSky, PROM.glareSkyLow, 0.35)],
      [1, PROM.glareSkyLow],
    ],
    { col: PROM.white, much: 0.35, seed: 3 },
  );
  stars(c, { n: 190, to: foot * 0.7, seed: 5, a: 0.62 });
  // The land past the town, and the glow that hides it.
  c.fillStyle = css(PROM.glareSkyLow);
  c.fillRect(0, foot - 2, FRAME.w, FRAME.h - foot + 2);
  const y = v.horizon + 234 * scaleAt(PLAN.far) + 2;
  blob(c, v.vx, y - 120, 900, 480, PROM.white, 0.85);
  const k = 0.62;
  atriumFront(c, v.vx, y - 24, k, (col) => mix(col, PROM.glareHaze, 0.26));
  // The blade of light, pouring out between the doors.
  c.save();
  c.globalCompositeOperation = "lighter";
  const top = y - 24 - ATRIUM.door.h * k;
  blob(c, v.vx, top + 50, 190, 150, PROM.goldLit, 0.55);
  blob(c, v.vx, top + 50, 54, 230, PROM.white, 0.9);
  c.restore();
}
export const promenadeWide = (c: Ctx) => boulevard(c, GLARE);

/** An evening's sky over the west arch. */
interface Evening {
  /** Its colors, from the top down. */
  sky: Parameters<typeof eveningSky>[2];
  stars: number;
  /** The sun, half down behind the hills past the arch. */
  sun: boolean;
}
const SUNSET: Evening = {
  sky: [
    [0, PROM.duskHigh],
    [0.5, PROM.duskMid],
    [0.82, PROM.duskLow],
    [1, PROM.duskSun],
  ],
  stars: 130,
  sun: true,
};
/** The same a little later: the sun is gone, and its colors are going. */
const AFTERGLOW: Evening = {
  sky: [
    [0, mix(PROM.duskHigh, PROM.nightHigh, 0.6)],
    [0.5, mix(PROM.duskHigh, PROM.duskMid, 0.45)],
    [0.84, mix(PROM.duskMid, PROM.duskLow, 0.4)],
    [1, mix(PROM.duskLow, PROM.duskSun, 0.3)],
  ],
  stars: 210,
  sun: false,
};
function evening(c: Ctx, { sky, stars: many, sun }: Evening) {
  const v = DUSK;
  const foot = v.horizon + 60;
  eveningSky(c, foot, sky, {
    col: mix(PROM.duskLow, PROM.duskSun, 0.5),
    much: 0.5,
    seed: 13,
  });
  stars(c, { n: many, to: foot * 0.55, seed: 15, a: 0.75 });
  const y = v.horizon + 234 * scaleAt(PLAN.far) + 2;
  clouds(
    c,
    [
      [v.vx - 620, 330, 60],
      [v.vx + 540, 290, 72],
      [v.vx + 1210, 372, 54],
      [v.vx - 1300, 300, 64],
    ],
    {
      lit: mix(PROM.duskLow, PROM.duskMid, 0.3),
      shade: mix(PROM.duskMid, PROM.duskLow, 0.12),
      belly: mix(PROM.duskHigh, PROM.duskMid, 0.7),
    },
  );
  blob(c, v.vx, y - 60, 620, 300, PROM.duskSun, sun ? 0.8 : 0.3);
  if (sun) {
    c.beginPath();
    c.arc(v.vx, y - 66, 46, 0, Math.PI * 2);
    c.fillStyle = "#fff0c4";
    c.fill();
  }
  westHills(c, y, [
    mix(PROM.duskMid, PROM.duskLow, 0.45),
    mix(PROM.duskMid, PROM.duskHigh, 0.35),
  ]);
  // The avenue's lamps are on it: rosy marble, as the columns are, paler
  // than the sky round it, so it stands there solid.
  const rosy = mix(PROM.duskMid, PROM.duskLow, 0.34);
  westArch(c, v.vx, y, 0.62, (col) => mix(tone(col, -0.06), rosy, 0.46));
}
/** The first evening: a real sunset over the west arch. */
export const duskFar = (c: Ctx) => evening(c, SUNSET);
export const afterglowFar = (c: Ctx) => evening(c, AFTERGLOW);

/** The hills past the arch, over the road's end at `y`: far, then near. */
function westHills(c: Ctx, y: number, [far, near]: readonly [RGB, RGB]) {
  for (const [dy, amp, col] of [
    [40, 26, far],
    [18, 18, near],
  ] as const) {
    c.beginPath();
    c.moveTo(0, FRAME.h);
    for (let x = 0; x <= FRAME.w; x += 12)
      c.lineTo(
        x,
        y -
          dy -
          amp * Math.sin(x / 210 + dy) -
          amp * 0.5 * Math.sin(x / 73 + dy),
      );
    c.lineTo(FRAME.w, FRAME.h);
    c.closePath();
    c.fillStyle = css(col);
    c.fill();
  }
}

/** Late that night, the same way: no sun left, the moon over the arch. */
export function lateFar(c: Ctx) {
  const v = DUSK,
    foot = v.horizon + 60,
    y = v.horizon + 234 * scaleAt(PLAN.far) + 2;
  const low = mix(PROM.nightLow, PROM.duskHigh, 0.4);
  eveningSky(
    c,
    foot,
    [
      [0, PROM.nightHigh],
      [0.6, mix(PROM.nightHigh, PROM.nightLow, 0.7)],
      [1, low],
    ],
    { col: PROM.nightLow, much: 0.3, seed: 13 },
  );
  stars(c, { n: 260, to: foot * 0.86, seed: 15, a: 0.95 });
  crescentMoon(c, NIGHT, { x: v.vx + 74, y: y - 214, r: 30 });
  westHills(c, y, [
    mix(PROM.nightLow, PROM.nightHigh, 0.35),
    mix(PROM.nightLow, PROM.nightHigh, 0.7),
  ]);
  // By its own lamps: pale, and warm at its foot.
  westArch(c, v.vx, y, 0.62, (col) =>
    mix(moonlit(col), mix(PROM.duskMid, PROM.duskLow, 0.2), 0.34),
  );
}

/** Late that night on the boulevard: every lamp burns, and nothing else. */
export const LATE_SCENE: NightScene<DuskLamps> = {
  w: FRAME.w,
  h: FRAME.h,
  always: DUSK_GROUPS,
  moon: () => 0.6,
  daylight: (c, lamps) => boulevard(c, DUSK, lamps),
};

const scenes = new Map<DuskLamps | "out", NightScene<DuskLamps>>();
/**
 * The boulevard that evening, for night.ts to light: its lamps out, or
 * `group` catching while those that caught before it burn. So each group's
 * picture lies over the ones before it, and where their lights meet
 * neither wipes the other out.
 */
export function duskScene(group: DuskLamps | "out"): NightScene<DuskLamps> {
  const made = scenes.get(group);
  if (made) return made;
  const scene: NightScene<DuskLamps> = {
    w: FRAME.w,
    h: FRAME.h,
    always:
      group === "out" ? [] : DUSK_GROUPS.slice(0, DUSK_GROUPS.indexOf(group)),
    daylight: (c, lamps) =>
      boulevard(c, DUSK, {
        // Lamps lit before have their glow in their own picture already.
        add: (g, ...lit) =>
          lamps.add(
            g,
            ...lit.map((l) => (g === group ? l : { ...l, halo: 0 })),
          ),
      }),
    // Lighter than midnight, lightest toward the sunset.
    moon: (x, y) => {
      const near = Math.hypot((x - DUSK.vx) / 1500, (y - DUSK.horizon) / 520);
      return 1.02 + 0.5 * clamp01(1 - near);
    },
  };
  scenes.set(group, scene);
  return scene;
}

/** The Glare's light hanging in the air, thickest where a caption lies. */
export function roofHaze(c: Ctx) {
  const { w, h } = PROMENADE_BOXES.haze;
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(214,221,230,0.72)");
  g.addColorStop(0.2, "rgba(219,225,232,0.9)");
  g.addColorStop(0.5, "rgba(226,230,233,0.86)");
  g.addColorStop(0.75, "rgba(232,234,233,0.4)");
  g.addColorStop(1, "rgba(236,236,232,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}
