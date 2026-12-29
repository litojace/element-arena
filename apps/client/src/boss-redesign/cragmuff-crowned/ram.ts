// The ram itself, as solids: amber horns, a blunt stubborn head, ears, and
// stout legs on split hooves. Every part is placed about its own joint.
import { vec, type Vec } from "../kit/view";
import {
  amber,
  blend,
  fur,
  plain,
  rgb,
  smooth,
  type Rgb,
} from "../sculpt/materials";
import type { Lit, Part } from "../sculpt/scene";
import {
  ball,
  curve,
  flow,
  limb,
  near,
  posed,
  tube,
  type Field,
} from "../sculpt/shapes";
import type { Anger } from "./anger";
import { cracked, heated } from "./heat";
import type { Stuff } from "./palette";

const HORN = { radius: 38, thick: 19, turns: 1.32, rings: 13, from: 2.3 };

/**
 * One horn, wound out from beside the brow round its own middle, `at`.
 * `side`: 1 the ram's left; `turn`: how far its coil faces out to that side.
 */
export function horn(
  side: 1 | -1,
  { at, turn }: { at: Vec; turn: number },
  m: Stuff,
  { crack, hot }: Anger["horn"] = { crack: 0, hot: 0 },
): Part {
  const { radius, thick, turns, rings, from } = HORN,
    middle = vec(at.x * side, at.y, at.z),
    whole = turns * Math.PI * 2,
    points = curve(
      Array.from({ length: 15 }, (_, i) => {
        const t = i / 14,
          a = from - t * whole,
          r = radius * (1 - 0.66 * t);
        return {
          x: Math.cos(a) * r * side,
          y: Math.sin(a) * r * 1.04,
          z: t * 26 - 14 * Math.cos(t * Math.PI * 0.5),
          r: thick * (1 - 0.74 * t ** 1.15) + 0.6,
        };
      }),
      11,
    ),
    { field, place } = tube(points),
    own = posed(middle, { yaw: turn * side }),
    gem = amber(m.amber),
    burning = heated(m),
    ember = rgb(m.crack[0]);
  /** Growth rings: from the angle round its own middle, so none ever breaks. */
  const wave = (p: Vec) => {
    const t = place(p).way,
      a = Math.atan2(p.y / 1.04, p.x * side),
      off = from - t * whole - a,
      way = t + (off - Math.round(off / (Math.PI * 2)) * Math.PI * 2) / whole;
    return Math.abs(
      Math.sin(Math.max(0, Math.min(1, way)) ** 0.82 * rings * Math.PI),
    );
  };
  return {
    name: `horn${side}`,
    field: near(
      middle,
      radius + thick + 14,
      own.field((x, y, z) => {
        const d = field(x, y, z);
        // Rounded steps with a groove between.
        return d > 4
          ? d - 1
          : (d - 1.5 * (wave(vec(x, y, z)) ** 0.6 - 0.6)) * 0.72;
      }),
    ),
    paint: (h) => {
      const p = own.own(h.p.x, h.p.y, h.p.z),
        groove = smooth(0.5, 0.06, wave(p)),
        // Red-hot from its grooves outward.
        horny = blend(
          gem(h, -0.3 * groove),
          ember,
          hot * (0.42 + 0.5 * groove) * (1 - 0.5 * h.light),
        );
      return burning(horny, cracked(p, crack, 30, 8 + side));
    },
    ink: m.pen,
    fold: 14,
    feel: 1,
  };
}

const hide = (m: Stuff) => fur(m.face, () => vec(0, -0.9, 0.44), 0.05);
const cheek = (side: 1 | -1) => ball(vec(29 * side, -21, 14), vec(25, 21, 25)),
  MUZZLE = { at: vec(0, -19, 34), size: vec(19, 14, 13) };
/** Its head: broad and short, full cheeks past the jaw, a small round muzzle. */
export function skull(m: Stuff): Part {
  const head = flow([
      [ball(vec(0, 0, 0), vec(50, 40, 38)), 0.1],
      [ball(vec(0, -14, 13), vec(44, 28, 33)), 12],
      [cheek(1), 9],
      [cheek(-1), 9],
      [ball(MUZZLE.at, MUZZLE.size), 6],
      [limb(vec(-27, 17, 28), vec(27, 17, 28), 8.5, 8.5), 12],
    ]),
    skin = hide(m),
    pale = plain({ ramp: m.face.slice(1) });
  return {
    name: "skull",
    field: head,
    // Paler on its muzzle alone.
    paint: (h) => {
      const off = Math.hypot(
        (h.p.x - MUZZLE.at.x) / 20,
        (h.p.y - MUZZLE.at.y) / 14.5,
      );
      return blend(
        skin(h, 0.04),
        pale(h, 0.34),
        smooth(1.12, 0.86, off) * smooth(20, 34, h.p.z) * 0.95,
      );
    },
    ink: m.pen,
  };
}

/** An ear hanging from its root at the origin: a leaf, pink where it opens. */
export function ear(side: 1 | -1, tip: Vec, m: Stuff): Part {
  const mid = vec(tip.x / 2, tip.y / 2 + 2, tip.z / 2 + 4),
    along = (t: number, r: number) => {
      const p = (k: "x" | "y" | "z") =>
        2 * mid[k] * t * (1 - t) + tip[k] * t * t;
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
    ),
    skin = hide(m),
    [dark, light]: Rgb[] = [
      [150, 78, 70],
      [222, 140, 126],
    ];
  return {
    name: `ear${side}`,
    field: leaf.field,
    paint: (h) => {
      const { way, across } = leaf.place(h.p),
        inside =
          smooth(0.3, 0.75, h.seen.z) *
          smooth(0.16, 0.34, way) *
          smooth(0.96, 0.78, way) *
          smooth(0.62, 0.4, Math.abs(across));
      return blend(skin(h), blend(dark, light, h.light), inside * 0.8);
    },
    ink: m.pen,
  };
}

/** A leg from its hip at the origin down to its hoof, `long` below. */
export function leg(name: string, long: number, m: Stuff): Part[] {
  const floor = -long,
    toe = (side: number) =>
      ball(vec(side * 7, floor + 7, 5), vec(9.6, 9.5, 13)),
    toes = flow([
      [toe(-1), 0.1],
      [toe(1), 1.5],
    ]),
    hoof: Field = (x, y, z) =>
      toes(x, y, z) + (Math.abs(x) < 1.5 && z > 4 ? 1.6 : 0),
    shin = flow([
      [limb(vec(0, 0, 0), vec(0, floor + 17, 1), 17, 13.5), 0.1],
      [ball(vec(0, floor + 17, 2), vec(16.5, 7, 15.5)), 5],
    ]),
    horny = plain({ ramp: m.hoof, sheen: 0.45, wet: 0.35 }),
    skin = hide(m);
  return [
    {
      name: `${name}shin`,
      field: near(vec(0, -long / 2, 0), long / 2 + 20, shin),
      paint: (h: Lit) => skin(h, -0.02),
      ink: m.pen,
    },
    {
      name: `${name}hoof`,
      field: near(vec(0, floor + 7, 5), 26, hoof),
      paint: (h: Lit) => horny(h),
      ink: m.pen,
    },
  ];
}
