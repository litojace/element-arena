// The ram both of Cragmuff's ideas share: amber horns, a stubborn face, stout
// legs on split hooves, and the crystal on its chest.
import {
  dot,
  line,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import { openEye } from "../../../../apps/client/src/boss-redesign/kit/eye";
import {
  vec,
  type Vec,
  type View,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { RAID } from "../../../../apps/client/src/boss-redesign/cragmuff/palette";
import {
  blush,
  stroke,
} from "../../../../apps/client/src/boss-redesign/sculpt/marks";
import {
  amber,
  blend,
  fur,
  noise,
  plain,
  smooth,
  tones,
  type Rgb,
} from "../../../../apps/client/src/boss-redesign/sculpt/materials";
import type {
  Lit,
  Part,
} from "../../../../apps/client/src/boss-redesign/sculpt/scene";
import {
  ball,
  crystal,
  curve,
  flow,
  limb,
  near,
  posed,
  tube,
  type Field,
} from "../../../../apps/client/src/boss-redesign/sculpt/shapes";

export const INK: Rgb = [46, 28, 19];
const HORN = ["#7a2c03", "#b85408", "#ea8a10", "#ffb52e", "#ffd766", "#fff2b8"];
export const gem = amber(HORN);

/** A cut face of crystal: each side one clear tone, with a lit edge. */
const FACET = tones(HORN);
const facet = (h: Lit): Rgb => {
  const turned = h.seen.x * -0.62 + h.seen.y * 0.5 + h.seen.z * 0.25,
    lit = 0.44 + turned * 0.6 + (h.open - 1) * 0.25 + h.sun * 0.1,
    vein = noise(vec(h.p.x * 0.2, h.p.y * 0.05, h.p.z * 0.2), 3) - 0.5;
  return FACET(lit + vein * 0.16);
};

/** One horn, wound out and forward from beside the brow. `side`: 1 its left. */
export function horn(
  side: number,
  middle: Vec,
  { radius = 38, thick = 19, turns = 1.32 } = {},
): Part {
  const from = 2.3,
    rings = 13,
    points = curve(
      Array.from({ length: 15 }, (_, i) => {
        const t = i / 14,
          a = from - t * turns * Math.PI * 2,
          r = radius * (1 - 0.66 * t);
        return {
          x: (middle.x + Math.cos(a) * r) * side,
          y: middle.y + Math.sin(a) * r * 1.04,
          z: middle.z + t * 26 - 14 * Math.cos(t * Math.PI * 0.5),
          r: thick * (1 - 0.74 * t ** 1.15) + 0.6,
        };
      }),
      11,
    ),
    { field, place } = tube(points);
  const whole = turns * Math.PI * 2;
  /** Growth rings: from the angle round its own middle, so none ever breaks. */
  const wave = (p: Vec) => {
    const t = place(p).way,
      a = Math.atan2((p.y - middle.y) / 1.04, p.x * side - middle.x),
      off = from - t * whole - a,
      way = t + (off - Math.round(off / (Math.PI * 2)) * Math.PI * 2) / whole;
    return Math.abs(
      Math.sin(Math.max(0, Math.min(1, way)) ** 0.82 * rings * Math.PI),
    );
  };
  const middleOf = vec(middle.x * side, middle.y, middle.z + 6);
  return {
    name: `horn${side}`,
    field: near(middleOf, radius + thick + 8, (x, y, z) => {
      const d = field(x, y, z);
      // Growth rings: rounded steps with a groove between.
      return d > 4
        ? d - 1
        : (d - 1.5 * (wave(vec(x, y, z)) ** 0.6 - 0.6)) * 0.72;
    }),
    paint: (h) => gem(h, -0.3 * smooth(0.5, 0.06, wave(h.p))),
    ink: INK,
    fold: 14,
    feel: 1,
  };
}

const skin = fur(RAID.face, () => vec(0, -0.9, 0.44), 0.05);
const FACE = {
  skull: vec(0, 0, 0),
  muzzle: vec(0, -20, 27),
};
/** The head about its middle: a broad skull and a blunt, square muzzle. */
export function face(middle: Vec, k = 1): Part {
  const p = posed(middle, {}),
    head = flow([
      [ball(FACE.skull, vec(43, 37, 36)), 0.1],
      [ball(vec(0, -14, 12), vec(36, 28, 34)), 12],
      [ball(FACE.muzzle, vec(25, 19, 19)), 12],
      // The brow stands out over the eyes.
      [limb(vec(-24, 15, 28), vec(24, 15, 28), 8, 8), 12],
    ]);
  return {
    name: "face",
    field: p.field((x, y, z) => head(x / k, y / k, z / k) * k),
    paint: (h) => {
      const o = p.own(h.p.x, h.p.y, h.p.z),
        y = o.y / k,
        z = o.z / k;
      // Paler round the nose, dusky toward the crown.
      return blend(
        skin(h, 0.04),
        plain({ ramp: ["#6d4a3b", "#a67f6a", "#dcb9a0", "#f3dcc6"] })(h, 0.1),
        smooth(-6, -22, y) * smooth(22, 38, z) * 0.75,
      );
    },
    ink: INK,
  };
}
/** An ear, hanging out from under the horn: a leaf, pink where it opens. */
export function ear(root: Vec, tip: Vec, side: number): Part {
  const mid = vec(
      (root.x + tip.x) / 2,
      (root.y + tip.y) / 2 - 1,
      (root.z + tip.z) / 2 + 4,
    ),
    along = (t: number, r: number) => {
      const p = (k: "x" | "y" | "z") =>
        root[k] * (1 - t) ** 2 + 2 * mid[k] * t * (1 - t) + tip[k] * t * t;
      return { x: p("x") * side, y: p("y"), z: p("z"), r };
    },
    leaf = tube(
      curve(
        [
          along(0, 6),
          along(0.3, 9.4),
          along(0.6, 11.4),
          along(0.84, 8.4),
          along(1.1, 2.2),
        ],
        14,
      ),
    );
  return {
    name: `ear${side}`,
    field: near(vec(mid.x * side, mid.y, mid.z), 48, leaf.field),
    paint: (h) => {
      const { way, across } = leaf.place(h.p),
        inside =
          smooth(0.3, 0.75, h.seen.z) *
          smooth(0.16, 0.34, way) *
          smooth(0.96, 0.78, way) *
          smooth(0.62, 0.4, Math.abs(across));
      return blend(
        skin(h),
        blend([150, 78, 70], [222, 140, 126], h.light),
        inside * 0.8,
      );
    },
    ink: INK,
  };
}

export function leg(x: number, z: number, top = 40, k = 1): Part[] {
  const hoof: Field = (px, py, pz) => {
      const split = Math.abs(px - x) < 1.5 && pz > z + 4 ? 1.6 : 0;
      return (
        flow([
          [ball(vec(x - 7 * k, 7, z + 5), vec(9.6 * k, 9.5, 13 * k)), 0.1],
          [ball(vec(x + 7 * k, 7, z + 5), vec(9.6 * k, 9.5, 13 * k)), 1.5],
        ])(px, py, pz) + split
      );
    },
    shin = flow([
      [limb(vec(x, top, z), vec(x, 17, z + 1), 16 * k, 13.5 * k), 0.1],
      [ball(vec(x, 17, z + 2), vec(16.5 * k, 7, 15.5 * k)), 5],
    ]);
  const horny = plain({ ramp: RAID.hoof, sheen: 0.45, wet: 0.35 });
  return [
    {
      name: `leg${x}${z}`,
      field: near(vec(x, 24, z), 34, shin),
      paint: (h) => skin(h, -0.02),
      ink: INK,
    },
    {
      name: `hoof${x}${z}`,
      field: near(vec(x, 7, z + 5), 26, hoof),
      paint: (h) => horny(h),
      ink: INK,
    },
  ];
}
/** Crystals grown from one place: how each leans, how tall, how wide. */
export function cluster(
  name: string,
  root: Vec,
  points: [roll: number, tip: number, tall: number, wide: number, dx: number][],
): Part {
  const list = points.map(([roll, tip, tall, wide, dx]) =>
      posed(vec(root.x + dx, root.y, root.z), { roll, tip }).field(
        crystal(tall, wide),
      ),
    ),
    tall = Math.max(...points.map((p) => p[2]));
  return {
    name,
    field: near(root, tall + 10, (x, y, z) => {
      let d = Infinity;
      for (const f of list) d = Math.min(d, f(x, y, z));
      return d * 0.85;
    }),
    paint: (h) => facet(h),
    ink: INK,
    fold: 2.5,
    feel: 0.3,
  };
}

/** The crystal in its chest, that its wool parts for: where it can be hurt. */
export const heart = (at: Vec): Part =>
  cluster("heart", at, [
    [0.62, 0.42, 25, 7.5, -9],
    [-0.04, 0.36, 36, 10, 0],
    [-0.7, 0.42, 25, 7.5, 9],
  ]);

export interface RamLook {
  lid: number;
  tilt: number;
  /** How far one end of its mouth is pulled up. */
  smirk?: number;
  /** Its brows: the inner and the outer end's height, for each eye. */
  brows: [inner: number, outer: number][];
  glance?: number;
  drop?: number;
}
const COLORS = {
  skin: RAID.face,
  iris: RAID.iris,
  gleam: "#fffdf4",
  dark: "#1b0d08",
  sky: "#bfe4ff",
};
/** Its face's features, on the head `middle` is the middle of. */
export function paintRamFace(
  ctx: Ctx,
  view: View,
  middle: Vec,
  look: RamLook,
  k = 1,
) {
  const at = (x: number, y: number, z: number) =>
    view.at(vec(middle.x + x * k, middle.y + y * k, middle.z + z * k));
  for (const [i, side] of [-1, 1].entries()) {
    const out = side as 1 | -1;
    blush(ctx, at(30 * side, -13, 34), 11 * k, 7 * k, "#ff6a4a", 0.55);
    openEye(
      ctx,
      {
        at: at(20.5 * side, 0.5, 37),
        w: 13.4 * k,
        h: 13.2 * k,
        out,
        fine: 0.9 * k,
        lashes: [
          [0, 0.34, -0.2, 1.9 * k],
          [2, 0.28, -0.36, 1.5 * k],
        ],
      },
      {
        lid: look.lid,
        tilt: look.tilt,
        lower: 0.12,
        glance: (look.glance ?? 0) * -side,
        drop: look.drop,
        pupil: 0.95,
      },
      COLORS,
    );
    const [inner, outer] = look.brows[i],
      a = at(6 * side, 17 + inner, 40),
      c = at(38 * side, 19 + outer, 32),
      b = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 - 5.5 * k };
    stroke(ctx, [a, b, c], 4.6 * k, "#2e1c13", 0.4);
    stroke(
      ctx,
      [a, { x: b.x, y: b.y - 0.8 * k }, c].map((p) => ({
        x: p.x,
        y: p.y - 0.4,
      })) as never,
      3 * k,
      "#fff6df",
      0.4,
    );
  }
  // A broad soft nose, and a mouth pushed up in the middle: hmph.
  const n = at(0, -12.5, 47);
  ctx.save();
  ctx.translate(n.x, n.y);
  ctx.scale(k, k);
  const nose = new Path2D();
  nose.moveTo(0, 6.5);
  nose.bezierCurveTo(-4, 5.4, -12, 1.6, -10, -3);
  nose.bezierCurveTo(-8, -6.4, 8, -6.4, 10, -3);
  nose.bezierCurveTo(12, 1.6, 4, 5.4, 0, 6.5);
  line(ctx, nose, "#2e1c13", 2.6);
  ctx.fillStyle = "#c9786a";
  ctx.fill(nose);
  dot(ctx, -3.4, -2.8, 3.6, 1.5, "#ffd9cc", -0.12);
  dot(ctx, -5.2, 0.8, 1.7, 1.2, "#4a1f18", 0.5);
  dot(ctx, 5.2, 0.8, 1.7, 1.2, "#4a1f18", -0.5);
  const lip = new Path2D();
  lip.moveTo(0, 6.5);
  lip.lineTo(0, 11);
  const up = (look.smirk ?? 0) * 11;
  lip.moveTo(-14, 17.5);
  lip.bezierCurveTo(-10, 10, -4, 11.4, 0, 11.2);
  lip.bezierCurveTo(4, 11.4 + up * 0.5, 10, 10 + up * 0.6, 16, 17.5 - up);
  line(ctx, lip, "#2e1c13", 2.6);
  stroke(
    ctx,
    [
      { x: -7, y: 18.6 },
      { x: 0, y: 16.4 },
      { x: 7, y: 18.6 },
    ],
    1,
    "rgba(46,28,19,0.55)",
  );
  ctx.restore();
}
