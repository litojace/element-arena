// The axolotl both of Tidelotl's ideas share: wet freckled skin, coral gills
// like feathers, the pearl on its brow, soft paws and a leaf of a tail.
import {
  dot,
  line,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  openEye,
  type EyeColors,
  type Look,
} from "../../../../apps/client/src/boss-redesign/kit/eye";
import {
  vec,
  type Vec,
  type View,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import {
  at as scaledTo,
  blend,
  noise,
  over,
  plain,
  rgb,
  smooth,
  type Rgb,
} from "../../../../apps/client/src/boss-redesign/sculpt/materials";
import type {
  Lit,
  Part,
} from "../../../../apps/client/src/boss-redesign/sculpt/scene";
import {
  ball,
  curve,
  flow,
  limb,
  near,
  tube,
  type Field,
} from "../../../../apps/client/src/boss-redesign/sculpt/shapes";

export const INK: Rgb = [10, 44, 58];
export const SKIN = [
  "#0a4a5c",
  "#127f8c",
  "#2bb3b0",
  "#62d8cb",
  "#a8f0e0",
  "#e6fff6",
];
const BELLY = ["#8a7f68", "#c9b48c", "#ecdcb4", "#fbf2d6", "#fffdf0"],
  CORAL = ["#7a1f45", "#c23c68", "#ee6a88", "#ff9fae", "#ffd4d6"];
const wet = plain({
    ramp: SKIN,
    sheen: 0.4,
    wet: 0.95,
    rim: 0.4,
    sky: "#d9fff8",
  }),
  belly = plain({ ramp: BELLY, sheen: 0.3, wet: 0.7, rim: 0.2 }),
  coral = plain({
    ramp: CORAL,
    sheen: 0.35,
    wet: 0.5,
    rim: 0.25,
    sky: "#ffe3ea",
  });

/** Its skin, with `pale` of it the cream of its belly, and freckles above. */
export const skin = (h: Lit, pale = 0, freckled = 1): Rgb => {
  const c = wet(h, 0.05),
    f = noise(scaledTo(h.p, 0.105), 21),
    spot =
      smooth(0.7, 0.745, f) * freckled * smooth(-0.1, 0.35, h.seen.y) * 0.55;
  return blend(
    blend(c, blend(c, rgb("#0d6a80"), 0.75), spot),
    belly(h, 0.08),
    pale,
  );
};

export interface GillShape {
  root: Vec;
  mid: Vec;
  tip: Vec;
  /** How long its longest feather is. */
  plume?: number;
}
/** One gill: a stalk with soft plumes down both of its sides. */
export function gill(
  name: string,
  { root, mid, tip, plume = 19 }: GillShape,
): Part {
  const spine = curve(
      [root, mid, tip].map((p, i) => ({ ...p, r: [7.6, 5, 3][i] })),
      9,
    ),
    stalk = tube(spine).field,
    plumes: Field[] = [];
  // One more at the very end, so no gill is forked.
  const end = spine[spine.length - 1],
    last = spine[spine.length - 4],
    run = plume / 2 / (Math.hypot(end.x - last.x, end.y - last.y) || 1);
  plumes.push(
    limb(
      end,
      vec(
        end.x + (end.x - last.x) * run,
        end.y + (end.y - last.y) * run,
        end.z,
      ),
      3.4,
      2,
    ),
  );
  const count = 8;
  for (let i = 0; i < count; i++) {
    const t = 0.2 + (0.72 * i) / (count - 1),
      k = Math.min(spine.length - 2, Math.round(t * (spine.length - 1))),
      p = spine[k],
      q = spine[k + 1],
      l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      dx = (q.x - p.x) / l,
      dy = (q.y - p.y) / l,
      long = plume * (0.5 + 0.62 * Math.sin(Math.PI * (0.16 + t * 0.72)));
    for (const side of [-1, 1]) {
      const nx = -dy * side,
        ny = dx * side,
        lean = 0.72,
        a = vec(p.x + nx * 1.5, p.y + ny * 1.5, p.z),
        b = vec(
          p.x + (nx * 0.86 + dx * lean) * long * 0.6,
          p.y + (ny * 0.86 + dy * lean) * long * 0.6,
          p.z + 3,
        ),
        c = vec(
          p.x + (nx * 0.78 + dx * lean * 1.5) * long,
          p.y + (ny * 0.78 + dy * lean * 1.5) * long,
          p.z + 1,
        );
      plumes.push(limb(a, b, 2.7, 3.4), limb(b, c, 3.4, 2));
    }
  }
  const middle = vec(
      (root.x + tip.x) / 2,
      (root.y + tip.y) / 2,
      (root.z + tip.z) / 2,
    ),
    reach = Math.hypot(tip.x - root.x, tip.y - root.y) / 2 + plume + 14;
  return {
    name,
    field: near(middle, reach, (x, y, z) => {
      let d = Infinity;
      for (const f of plumes) d = Math.min(d, f(x, y, z));
      const s = stalk(x, y, z),
        k = Math.max(3 - Math.abs(d - s), 0) / 3;
      return Math.min(d, s) - k * k * 0.75;
    }),
    paint: (h) => {
      // From its root's deep coral to pale rosy tips.
      const far = Math.min(
        1,
        Math.hypot(h.p.x - root.x, h.p.y - root.y) /
          Math.hypot(tip.x - root.x, tip.y - root.y),
      );
      return coral(h, -0.1 + far * 0.22);
    },
    ink: [96, 22, 56],
    fold: 2.2,
    feel: 0.5,
  };
}

/** The pearl it rules the tides with, in its shell. */
export function pearl(at: Vec, r = 13): Part[] {
  const cup: Field = (x, y, z) => {
    const px = x - at.x,
      py = y - at.y + r * 0.2,
      a = Math.atan2(px, -py),
      ribs = Math.cos(a * 9),
      wide = r * (1.95 + 0.14 * ribs);
    return (
      Math.max(
        ball(vec(0, 0, 0), vec(wide, wide * 0.92, r * 0.5))(
          px,
          py,
          z - at.z + r * 0.5,
        ),
        py - r * 0.35,
      ) * 0.8
    );
  };
  const nacre = plain({
    ramp: ["#8f86b8", "#c6bfe0", "#efe9f7", "#ffffff"],
    sheen: 0.5,
    wet: 1,
  });
  return [
    {
      name: "shell",
      field: near(at, r * 2.4, cup),
      paint: (h) => {
        const a = Math.atan2(h.p.x - at.x, -(h.p.y - at.y + r * 0.35));
        return coral(h, 0.12 + 0.16 * Math.cos(a * 9));
      },
      ink: [96, 22, 56],
      feel: 0.8,
    },
    {
      name: "pearl",
      field: near(
        at,
        r + 4,
        ball(vec(at.x, at.y + 1, at.z + r * 0.3), vec(r, r, r)),
      ),
      paint: (h) => {
        const c = nacre(h, 0.2),
          turn = h.seen.x * 1.4 + h.seen.y;
        // Rose on one side and sea-green on the other, as nacre shows them.
        return over(
          blend(
            blend(c, rgb("#ffc6dc"), 0.34 * smooth(0.1, 0.9, turn)),
            rgb("#a9f0e2"),
            0.4 * smooth(-0.1, -1, turn),
          ),
          [255, 255, 255],
          0.1,
        );
      },
      ink: [70, 52, 96],
    },
  ];
}
/** A soft paw with three round toes and no thumb. */
export function paw(
  name: string,
  from: Vec,
  elbow: Vec,
  hand: Vec,
  /** Which way its toes point. */
  out: Vec,
  k = 1,
): Part {
  const across = vec(-out.y, out.x, 0),
    toes: [Field, number][] = [-1, 0, 1].map((i) => [
      limb(
        hand,
        vec(
          hand.x + (out.x * 13 + across.x * i * 8.5) * k,
          hand.y + (out.y * 13 + across.y * i * 8.5) * k,
          hand.z + (out.z * 13 + 2) * k,
        ),
        7 * k,
        5 * k,
      ),
      2.5,
    ]);
  return {
    name,
    field: near(
      vec((from.x + hand.x) / 2, (from.y + hand.y) / 2, (from.z + hand.z) / 2),
      Math.hypot(from.x - hand.x, from.y - hand.y, from.z - hand.z) / 2 +
        40 * k,
      flow([
        [limb(from, elbow, 13 * k, 11 * k), 0.1],
        [limb(elbow, hand, 11 * k, 10 * k), 7],
        [ball(hand, vec(12 * k, 12 * k, 10 * k)), 5],
        ...toes,
      ]),
    ),
    paint: (h) => skin(h, 0, 0.5),
    ink: INK,
    fold: 3,
  };
}

export const EYES: EyeColors = {
  skin: SKIN,
  iris: ["#052c3a", "#0c6673", "#1fb0a6", "#8ff5da"],
  gleam: "#ffffff",
  dark: "#04202c",
  sky: "#c9fbff",
};
export function lotlEye(
  ctx: Ctx,
  view: View,
  at: Vec,
  side: 1 | -1,
  look: Look,
  w = 19,
  h = 20,
) {
  openEye(
    ctx,
    {
      at: view.at(at),
      w,
      h,
      out: side,
      plump: true,
      fine: 1.1,
      lashes: [
        [0, 0.4, -0.22, 2.6],
        [2, 0.34, -0.42, 2.2],
        [4, 0.2, -0.5, 1.8],
      ],
    },
    look,
    EYES,
  );
}
/** A drop of the sea, falling or flung, its tail behind it. */
export function drop(ctx: Ctx, x: number, y: number, r: number, turn = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  const p = new Path2D();
  p.moveTo(0, -r * 2.1);
  p.bezierCurveTo(r * 0.3, -r * 1.2, r, -r * 0.7, r, 0);
  p.arc(0, 0, r, 0, Math.PI);
  p.bezierCurveTo(-r, -r * 0.7, -r * 0.3, -r * 1.2, 0, -r * 2.1);
  line(ctx, p, "#0a4a5c", Math.min(3.6, r * 0.9));
  ctx.fillStyle = "#7fe0ea";
  ctx.fill(p);
  dot(ctx, 0, r * 0.3, r * 0.6, r * 0.5, "#c9fbff");
  dot(ctx, -r * 0.35, -r * 0.25, r * 0.22, r * 0.34, "#ffffff", 0.3);
  ctx.restore();
}
