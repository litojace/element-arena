// Snoozaku A: the pillow that swallows dreams. It stands on its two lower
// corners; its zipper is its mouth, and the zip's pull is the gold star. What
// it has swallowed glows and bulges under the cover. It sleeps in its mask.
import {
  inside,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import type { Look } from "../../../../apps/client/src/boss-redesign/kit/eye";
import {
  vec,
  viewAt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { floorShade } from "../floor";
import { blush } from "../marks";
import { blend, brass, BRASS_INK, noise, plain, smooth } from "../materials";
import { paintScene, type Part } from "../scene";
import {
  any,
  ball,
  box,
  flow,
  frontOf,
  near,
  posed,
  star,
  type Field,
} from "../shapes";
import { gold, GOLD_INK } from "../snoozaku/baku";
import { paintDream, type Dream } from "../snoozaku/vacuum/dreams";
import { brows, dizzy, eyes } from "./face";
import {
  blast,
  feather,
  NIGHT_EYES,
  NIGHT_INK,
  NIGHTMARE_EYES,
  satin,
  stitched,
} from "./night";

const FRONT = viewAt(0, 0);
const cotton = plain({
    ramp: ["#9a88b8", "#d8c8dc", "#fbf0e2", "#fffbf2", "#ffffff"],
    sheen: 0.12,
    rim: 0.2,
    grain: 0.03,
    fine: 0.5,
  }),
  ticking = plain({
    ramp: ["#2c2a88", "#4a50c4", "#7c8cf0", "#b4c4ff", "#e6ecff"],
    rim: 0.2,
  }),
  gullet = plain({ ramp: ["#120a38", "#231564", "#402aa0", "#6c52d8"] });

/** How stuffed it is: half its width and height, how thick, how high its middle. */
interface Stuffing {
  wide: number;
  high: number;
  thick: number;
  y: number;
  /** How many creases an empty case has. */
  limp?: number;
}
function pillow({ wide, high, thick, y: up, limp = 0 }: Stuffing) {
  /** 1 on the seam, along each way; the sides are drawn in between corners. */
  const across = (x: number, y: number) => {
    const a = Math.min(1.1, Math.abs(x) / wide),
      b = Math.min(1.1, Math.abs(y - up) / high);
    return {
      u: Math.abs(x) / (wide * (0.87 + 0.17 * b ** 3)),
      // Its weight lies along the floor.
      v:
        Math.abs(y - up) /
        (high * (y < up ? 0.97 + 0.05 * a ** 3 : 0.88 + 0.16 * a ** 3)),
    };
  };
  const field: Field = (x, y, z) => {
    const { u, v } = across(x, y),
      full = Math.max(0, 1 - u * u) * Math.max(0, 1 - v * v),
      out = Math.hypot(Math.max(u - 1, 0) * wide, Math.max(v - 1, 0) * high),
      // It settles: more of it lies low.
      sag = 1 - 0.16 * Math.max(-1, Math.min(1, (y - up) / high)),
      crease = limp
        ? limp * Math.sin(x * 0.11 + y * 0.05) * Math.sin(y * 0.09 - x * 0.03)
        : 0,
      deep = thick * sag * full ** 0.56 + crease * full;
    return (
      (Math.hypot(Math.max(Math.abs(z) - deep, 0), out) +
        Math.min(0, Math.abs(z) - deep) -
        2) *
      0.42
    );
  };
  const cord: Field = (x, y, z) => {
    const { u, v } = across(x, y);
    return (
      (Math.hypot(z, (Math.max(u, v) - 1) * Math.min(wide, high)) - 5.4) * 0.6
    );
  };
  return { field, cord, across };
}
interface Bulge {
  at: [x: number, y: number];
  r: number;
  dream: Dream["what"];
}
interface Mouth {
  /** How low the shut zip lies, and which way it bends, if not as it smiles. */
  sad?: boolean;
  /** Shut: a zipped smile. Open: half its width and height. */
  open?: { w: number; h: number; y: number };
  dreams?: Dream[];
}
interface Mood {
  stuffing: Stuffing;
  bulges: Bulge[];
  mouth: Mouth;
  /** Its sleep mask: the height of its middle, and its tilt. */
  mask: { y: number; roll: number; x?: number };
  look?: Look | "dizzy";
  rage?: boolean;
  feathers: Part[];
  back?: (ctx: Ctx) => void;
  over?: (ctx: Ctx) => void;
}
/** The shut zip: a smile across its lower front. */
const ZIP = { half: 66, y: 54, rise: 20 },
  /** Beaten, the zip lies low and turns down. */
  zipLine =
    (sad = false) =>
    (x: number) =>
      sad
        ? 34 - 12 * (x / ZIP.half) ** 2
        : ZIP.y + ZIP.rise * (x / ZIP.half) ** 2;

function teethShut(skin: Field, zipY: (x: number) => number): Part {
  const list = Array.from({ length: 17 }, (_, i) => {
      const x = -ZIP.half + 4 + i * 8,
        at = frontOf(skin, x, zipY(x) + (i % 2 ? 3 : -3), 1.4);
      return at;
    }),
    tooth = box(vec(3.3, 5.8, 4), 1.6);
  return {
    name: "zip",
    field: near(
      vec(0, zipY(0) + 8, 50),
      76,
      any(
        ...list.map(
          (at): Field =>
            (x, y, z) =>
              tooth(x - at.x, y - at.y, z - at.z),
        ),
      ),
    ),
    paint: (h) => brass(h, 0.06),
    ink: BRASS_INK,
  };
}
function teethOpen(skin: Field, { w, h, y }: NonNullable<Mouth["open"]>): Part {
  const n = 20,
    list = Array.from({ length: n }, (_, i) => {
      const a = ((i + 0.5) / n) * Math.PI * 2,
        at = frontOf(skin, Math.cos(a) * w, y + Math.sin(a) * h, 1);
      // Each points at the middle of the mouth.
      return posed(at, {
        roll: Math.atan2(Math.cos(a) * h, -Math.sin(a) * w),
      }).field(box(vec(5, 10.5, 5), 2));
    });
  return {
    name: "zip",
    field: near(vec(0, y, 56), Math.max(w, h) + 26, any(...list)),
    paint: (l) => brass(l, 0.06),
    ink: BRASS_INK,
  };
}
/** The zip's pull: a slider, and the star that hangs from it. */
function pull(at: Vec, r = 17, roll = 0.16): Part[] {
  const hang = vec(at.x + 4, at.y - r - 9, at.z + 8);
  return [
    {
      name: "slider",
      field: near(
        at,
        20,
        flow([
          [
            (x, y, z) => box(vec(8, 9, 5), 3)(x - at.x, y - at.y, z - at.z),
            0.1,
          ],
          [ball(vec(at.x + 1, at.y - 9, at.z + 5), vec(4, 8, 3.4)), 2],
        ]),
      ),
      paint: (h) => brass(h, 0.05),
      ink: BRASS_INK,
    },
    {
      name: "star",
      field: near(
        hang,
        r + 6,
        posed(hang, { roll, tip: -0.12 }).field(star(r, 7)),
      ),
      paint: (h) => gold(h, 0.1),
      ink: GOLD_INK,
      feel: 0.9,
    },
  ];
}
/** Its satin mask lies on the cover, and its strap goes all the way round. */
function mask(skin: Field, { y, roll, x = 0 }: Mood["mask"]): Part[] {
  const turned = posed(vec(x, y, 0), { roll }),
    shape = (px: number, py: number) => {
      const lobe = (s: number) =>
          (Math.hypot((px - s * 42) / 49, (py + 1) / 31) - 1) * 31,
        a = lobe(-1),
        b = lobe(1),
        h = Math.max(14 - Math.abs(a - b), 0) / 14;
      return Math.min(a, b) - h * h * 3.5;
    };
  return [
    {
      name: "strap",
      field: (px, py, pz) =>
        Math.max(
          skin(px, py, pz) - 1.4,
          (Math.abs(turned.own(px, py, pz).y - 4) - 5.5) * 0.6,
        ),
      paint: (h) => satin(h, -0.06),
      ink: NIGHT_INK,
    },
    {
      name: "mask",
      field: (px, py, pz) => {
        const p = turned.own(px, py, pz);
        return Math.max(skin(px, py, pz) - 2.6, shape(p.x, p.y) * 0.62, -pz);
      },
      paint: (h) => {
        const p = turned.own(h.p.x, h.p.y, h.p.z);
        return blend(
          satin(h, 0.02),
          gold(h, 0.04),
          smooth(-5.4, -4.2, shape(p.x, p.y)),
        );
      },
      ink: NIGHT_INK,
    },
  ];
}
function paintPillow(ctx: Ctx, mood: Mood) {
  const { stuffing, bulges, mouth, look } = mood,
    { field: plump, cord, across } = pillow(stuffing),
    lumps = bulges.map(({ at: [x, y], r }) => frontOf(plump, x, y, -r * 0.2)),
    skin: Field = bulges.length
      ? flow([
          [plump, 0.1],
          ...lumps.map((at, i): [Field, number] => [
            near(
              at,
              bulges[i].r,
              ball(at, vec(bulges[i].r, bulges[i].r * 0.86, bulges[i].r)),
            ),
            18,
          ]),
        ])
      : plump,
    { open } = mouth,
    throat = open && ball(vec(0, open.y, 74), vec(open.w, open.h, 74)),
    cover: Field = throat
      ? (x, y, z) => Math.max(skin(x, y, z), -throat(x, y, z) * 0.6)
      : skin;
  const zipY = zipLine(mouth.sad);
  mood.back?.(ctx);
  floorShade(ctx, 0, 0, stuffing.wide * 1.22, 34, "#241a4a", 0.62);
  const slider = open
    ? frontOf(skin, open.w * 0.8, open.y - open.h * 0.62, 6)
    : frontOf(skin, ZIP.half - 2, zipY(ZIP.half - 2), 5);
  paintScene(
    ctx,
    [
      {
        name: "cover",
        field: cover,
        paint: (h) => {
          if (throat && throat(h.p.x, h.p.y, h.p.z) < 1.2)
            return gullet(h, 0.02);
          const { u, v } = across(h.p.x, h.p.y),
            corner = smooth(0.5, 1, u) * smooth(0.5, 1, v),
            fold =
              0.12 * corner * Math.sin(Math.atan2(1.15 - v, 1.15 - u) * 13) -
              0.07 * smooth(0.82, 1, Math.max(u, v)),
            bend = h.p.x + (h.p.x * (h.p.y - stuffing.y) ** 2) / 90000,
            k = ((((bend + 14) / 28) % 1) + 1) % 1,
            wide = smooth(0.1, 0.13, k) * smooth(0.4, 0.37, k),
            fine = smooth(0.6, 0.62, k) * smooth(0.68, 0.66, k),
            tape =
              !open && Math.abs(h.p.x) < ZIP.half + 3 && h.p.z > 0
                ? smooth(11, 9.5, Math.abs(h.p.y - zipY(h.p.x)))
                : 0,
            weave = 0.02 * (noise(vec(h.p.x * 0.8, h.p.y * 0.8, 3), 2) - 0.5);
          return blend(
            blend(
              cotton(h, 0.04 + fold + weave),
              ticking(h, 0.03 + fold),
              Math.max(wide, fine),
            ),
            satin(h, 0),
            tape,
          );
        },
        ink: NIGHT_INK,
        fold: 9,
        feel: 1,
      },
      {
        name: "cord",
        field: cord,
        paint: (h) => satin(h, 0.1),
        ink: NIGHT_INK,
      },
      open ? teethOpen(skin, open) : teethShut(skin, zipY),
      ...pull(slider, open ? 18 : 17),
      ...mask(skin, mood.mask),
      ...mood.feathers,
    ],
    FRONT,
  );
  // The dreams, seen through the cloth.
  bulges.forEach(({ dream, r, at: [x, y] }, i) => {
    const p = FRONT.at(frontOf(skin, x, y));
    ctx.save();
    ctx.globalAlpha = 0.86;
    paintDream(ctx, {
      what: dream,
      x: p.x,
      y: p.y,
      size: r * 0.72,
      turn: (i - 0.5) * 0.3,
    });
    ctx.restore();
  });
  if (open && mouth.dreams) {
    const p = FRONT.at(vec(0, open.y, 62)),
      lens = new Path2D();
    lens.ellipse(
      p.x,
      p.y + 1,
      open.w - 11,
      open.h * 0.97 - 11,
      0,
      0,
      Math.PI * 2,
    );
    inside(ctx, lens, () => {
      for (const d of mouth.dreams ?? [])
        paintDream(ctx, { ...d, x: p.x + d.x, y: p.y + d.y });
    });
  }
  const at = (x: number, y: number) => FRONT.at(frontOf(skin, x, y)),
    turned = posed(vec(mood.mask.x ?? 0, mood.mask.y, 0), {
      roll: -mood.mask.roll,
    });
  for (const s of [-1, 1]) {
    const q = turned.own((mood.mask.x ?? 0) + s * 42, mood.mask.y - 2, 0);
    const seat = at(q.x + (mood.mask.x ?? 0), q.y + mood.mask.y);
    stitched(ctx, { x: seat.x, y: seat.y - 2 }, s, 1.36, "#ffd66a");
  }
  const EYE_Y = stuffing.y + (look === "dizzy" ? 0 : 16);
  if (look === "dizzy")
    for (const s of [-1, 1])
      dizzy(ctx, at(34 * s, EYE_Y), 15, "#1e1450", "#ffffff");
  else if (look) {
    const pair = [at(-37, EYE_Y), at(37, EYE_Y)] as [Vec, Vec];
    eyes(
      ctx,
      pair,
      { w: 25, h: 23 },
      look,
      mood.rage ? NIGHTMARE_EYES : NIGHT_EYES,
    );
    brows(
      ctx,
      [at(-38, EYE_Y + 25), at(38, EYE_Y + 25)],
      24,
      12,
      "#241a68",
      8.5,
    );
  }
  if (!open && !look)
    for (const s of [-1, 1])
      blush(ctx, at(88 * s, 82), 15, 10, "#ff7aa8", 0.55);
  mood.over?.(ctx);
}
const FULL: Stuffing = { wide: 122, high: 100, thick: 86, y: 104 };
/** Feathers bristling out of a burst seam. */
const bristle = (s: number): Part[] =>
  [
    [54, 188, 62, 0.2],
    [78, 191, 72, 0.5],
    [102, 194, 70, 0.84],
    [110, 170, 62, 1.26],
    [104, 144, 54, 1.62],
  ].map(([x, y, long, lean], i) =>
    feather(
      `quill${s}${i}`,
      vec(s * x, y, -6 + (i % 2) * 8),
      long,
      -s * lean,
      true,
    ),
  );
const MOODS: Record<string, Mood> = {
  pillow: {
    stuffing: FULL,
    bulges: [
      { at: [60, 176], r: 25, dream: "fish" },
      { at: [-90, 62], r: 25, dream: "sheep" },
    ],
    mouth: {},
    mask: { y: 122, roll: 0.05 },
    feathers: [
      feather("loose", vec(-112, 206, 8), 34, 0.7),
      feather("fallen", vec(-140, 5, 60), 40, 1.35),
    ],
  },
  "pillow-furious": {
    stuffing: { ...FULL, wide: 126, thick: 92, y: 106 },
    bulges: [
      { at: [-92, 108], r: 27, dream: "sheep" },
      { at: [94, 100], r: 27, dream: "boat" },
    ],
    mouth: { open: { w: 60, h: 24, y: 58 } },
    mask: { y: 176, roll: -0.12 },
    look: { lid: 0.12, tilt: 0.56, lit: true },
    rage: true,
    feathers: [...bristle(1), ...bristle(-1)],
  },
  "pillow-snore": {
    stuffing: { ...FULL, wide: 128, high: 104, thick: 98, y: 108 },
    bulges: [],
    mouth: {
      open: { w: 56, h: 45, y: 66 },
      dreams: [
        { what: "sheep", x: -20, y: -6, size: 21, turn: -0.2 },
        { what: "boat", x: 24, y: 10, size: 19, turn: 0.2 },
      ],
    },
    mask: { y: 148, roll: 0.04 },
    feathers: [
      feather("puff0", vec(-132, 60, 70), 44, 1.1),
      feather("puff1", vec(128, 44, 76), 46, -1.9),
      feather("puff2", vec(142, 176, 30), 38, -0.7),
      feather("puff3", vec(-140, 164, 30), 40, 0.9),
    ],
    over: (ctx) => blast(ctx, { x: 0, y: -66 }, [126, 150, 174]),
  },
  "pillow-beaten": {
    stuffing: { wide: 126, high: 64, thick: 38, y: 64, limp: 7 },
    bulges: [],
    mouth: { sad: true },
    mask: { y: 114, roll: 0.3, x: 46 },
    look: "dizzy",
    feathers: [
      feather("bed0", vec(-156, 6, 60), 46, -1.3),
      feather("bed1", vec(-96, 4, 88), 48, -1.75),
      feather("bed2", vec(20, 4, 96), 50, -1.4),
      feather("bed3", vec(154, 6, 62), 48, 1.25),
      feather("bed4", vec(-128, 130, 10), 38, 0.5),
      feather("bed5", vec(132, 144, 10), 40, -0.4),
    ],
    over: (ctx) => {
      for (const d of [
        { what: "sheep", x: -62, y: -178, size: 25, turn: -0.12 },
        { what: "boat", x: 20, y: -206, size: 23, turn: 0.14 },
        { what: "fish", x: 88, y: -176, size: 20, turn: -0.3 },
      ] as Dream[])
        paintDream(ctx, d);
    },
  },
};
export const PILLOW = Object.fromEntries(
  Object.entries(MOODS).map(([name, mood]) => [
    name,
    (ctx: Ctx) => paintPillow(ctx, mood),
  ]),
);
