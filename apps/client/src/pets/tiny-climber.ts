import type { PetSpecies } from "../../../../packages/shared/src/pets";
import type { BodyView } from "./pet-bodies";
import { dark, light } from "./pet-colour";

/**
 * Tiny Climber, every pet's look from the Spire (floor 20,
 * packages/shared/src/spire-items.ts): a felt hat, a canvas pack and a coil
 * of rope bigger than the climber. One kit for all three species, cut to
 * each by where its head and its back are in each view (FIT).
 *
 * The hat rides the head, the pack and the rope the body. The rope hangs on
 * the pack, behind the climber from the front, over it from behind.
 */
const n1 = (v: number) => Math.round(v * 10) / 10;

const FELT = "#e8743b";
const BAND = "#ffd65b";
const CANVAS = "#2f9c95";
const LEATHER = "#9a5a2e";
const ROPE = "#f3dfae";
const FLECK = "#e2574c";
const INK = "#3a2350";

interface HatFit {
  /** The middle of its brim, on the head. */
  x: number;
  y: number;
  /** Half the brim, half the crown where it sits on the brim, and its height. */
  brim: number;
  crown: number;
  tall: number;
  /** Tilt, degrees. */
  tilt?: number;
}
interface CoilFit {
  x: number;
  y: number;
  /** Half its width (small from the side: a coil seen edge on), half its height. */
  rx: number;
  ry: number;
}
interface PackFit {
  /** Its foot's middle, its width and height. */
  x: number;
  y: number;
  w: number;
  h: number;
}
interface HangFit {
  /** The middle of the bedroll behind the climber, and half its length. */
  x: number;
  y: number;
  half: number;
  /** Where round the coil its two ties are: degrees from its right. */
  tie: number;
}
interface Fit {
  hat?: HatFit;
  coil: CoilFit;
  /** From the front, where its pack is hidden: what the coil hangs from. */
  hang?: HangFit;
  /** Seen from here at all. */
  pack?: PackFit;
  /** What holds it on, drawn over the body. */
  straps?: string;
  buckle?: readonly [number, number];
}

/** Where the kit differs on another drawing of the same pet. */
export type ClimberFit = Partial<Record<BodyView, Partial<Fit>>>;
const FIT: Record<PetSpecies, Record<BodyView, Fit>> = {
  sproutling: {
    front: {
      hat: { x: 50, y: 42.5, brim: 25, crown: 17.5, tall: 13 },
      coil: { x: 50, y: 53, rx: 41, ry: 35 },
      hang: { x: 50, y: 48, half: 27, tie: -38 },
      straps:
        "M29.6 48 C 27.6 58 28.4 68 31.4 75.6 M70.4 48 C 72.4 58 71.6 68 68.6 75.6 M31 75.4 Q 50 85.6 69 75.4",
      buckle: [50, 80.4],
    },
    front3q: {
      hat: { x: 50.5, y: 42.5, brim: 23, crown: 16.2, tall: 13 },
      coil: { x: 59, y: 53, rx: 33, ry: 35 },
      hang: { x: 57, y: 48, half: 22, tie: -38 },
      straps:
        "M28 49 C 26 58 26.4 66 28.8 73 M61 46.6 C 65.6 56 64.8 69 61.2 77.4 M28.6 73 Q 42 84.6 61.4 77.6",
      buckle: [41, 78.4],
    },
    side: {
      hat: { x: 50.5, y: 42.5, brim: 22, crown: 15.6, tall: 13 },
      coil: { x: 80, y: 52, rx: 9, ry: 35 },
      pack: { x: 75.5, y: 77, w: 19, h: 33 },
      straps: "M66 44.6 C 53 47 46.6 59 51 71 C 55 77.6 62 78.6 69.4 76.6",
    },
    back3q: {
      hat: { x: 50.5, y: 42.5, brim: 23, crown: 16.2, tall: 13 },
      coil: { x: 59, y: 53, rx: 31, ry: 35 },
      pack: { x: 59.5, y: 80, w: 28, h: 33 },
    },
    back: {
      hat: { x: 50, y: 42.5, brim: 25, crown: 17.5, tall: 13 },
      coil: { x: 50, y: 53, rx: 41, ry: 35 },
      pack: { x: 50, y: 80, w: 33, h: 34 },
    },
  },
  quillpup: {
    front: {
      hat: { x: 50, y: 34.5, brim: 21, crown: 14, tall: 14 },
      coil: { x: 50, y: 56, rx: 41, ry: 33 },
      hang: { x: 50, y: 74, half: 22, tie: 24 },
      straps:
        "M40.4 71.6 C 38.4 76 38.6 82 41 87 M59.6 71.6 C 61.6 76 61.4 82 59 87 M39.4 79.6 Q 50 83.4 60.6 79.6",
      buckle: [50, 81.6],
    },
    front3q: {
      hat: { x: 49.5, y: 34.5, brim: 19.4, crown: 13, tall: 14 },
      coil: { x: 60, y: 57, rx: 32, ry: 32 },
      hang: { x: 58, y: 74, half: 20, tie: 24 },
      straps:
        "M39 72 C 36.6 77 36.8 82 38.6 86.4 M55.6 71 C 60 76 59.6 83 56 88 M37.4 80 Q 46 84.4 58.6 80.6",
      buckle: [46, 82.4],
    },
    side: {
      hat: { x: 49.6, y: 34.5, brim: 18.6, crown: 12.6, tall: 14 },
      coil: { x: 83, y: 60, rx: 8.4, ry: 31 },
      pack: { x: 78.5, y: 88, w: 18, h: 27 },
      straps: "M62 69.6 C 53 70 48.6 78 52 85 C 55.6 89 63 89 69.6 86",
    },
    back3q: {
      hat: { x: 51.5, y: 34.5, brim: 19.4, crown: 13, tall: 14 },
      coil: { x: 57, y: 57, rx: 31, ry: 32 },
      pack: { x: 57, y: 89, w: 26, h: 29 },
    },
    back: {
      hat: { x: 50, y: 34.5, brim: 21, crown: 14, tall: 14 },
      coil: { x: 50, y: 56, rx: 41, ry: 33 },
      pack: { x: 50, y: 89, w: 30, h: 30 },
    },
  },
  shellkin: {
    front: {
      hat: { x: 50, y: 56, brim: 16.6, crown: 11.4, tall: 10.5 },
      coil: { x: 50, y: 27, rx: 31, ry: 22.5 },
      pack: { x: 50, y: 39, w: 27, h: 25 },
      straps:
        "M37 37.6 C 30 45 25.4 56 24.6 69 M63 37.6 C 70 45 74.6 56 75.4 69",
    },
    front3q: {
      hat: { x: 31, y: 57, brim: 15.4, crown: 10.6, tall: 10.5 },
      coil: { x: 57, y: 29, rx: 27, ry: 21.5 },
      pack: { x: 55, y: 42, w: 25, h: 25 },
      straps: "M44 41.6 C 41 46 39.4 50 38.6 54 M66 41.6 C 73 49 77 59 78 70",
    },
    side: {
      hat: { x: 14.6, y: 49.6, brim: 12.6, crown: 8.8, tall: 9.6 },
      coil: { x: 69, y: 29, rx: 8, ry: 24 },
      pack: { x: 57, y: 43.6, w: 21, h: 26 },
      straps:
        "M51 42.6 C 46.6 50 44.6 59 44.4 70 M64 42.6 C 69 50 71.4 59 71.6 70",
    },
    back3q: {
      coil: { x: 54, y: 33, rx: 27, ry: 25 },
      pack: { x: 55, y: 45, w: 27, h: 28 },
      straps: "M43 43 C 37 50 33.6 59 33 70 M67 43 C 73 50 77 59 78 70",
    },
    back: {
      coil: { x: 50, y: 31, rx: 31, ry: 26 },
      pack: { x: 50, y: 43, w: 30, h: 28 },
      straps:
        "M36.6 41 C 30 47 25.4 57 24.6 69 M63.4 41 C 70 47 74.6 57 75.4 69",
    },
  },
};

const stroke = (d: string, color: string, width: number, more = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const shape = (d: string, fill: string, width = 1.5) =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"/>`;

/** One loop of rope: its ink, its body in shade below, a lit top, the twist. */
function loop(x: number, y: number, rx: number, ry: number, w: number) {
  const ring = (color: string, width: number, more = "", dy = 0) =>
    `<ellipse cx="${n1(x)}" cy="${n1(y + dy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="none" stroke="${color}" stroke-width="${width}"${more}/>`;
  return (
    ring(INK, w + 2.2) +
    ring(dark(ROPE, 0.24), w) +
    ring(ROPE, w * 0.66, "", -w * 0.1) +
    ring(FLECK, w * 0.6, ` stroke-dasharray="2.6 9.4"`) +
    ring(light(ROPE, 0.7), w * 0.2, "", -w * 0.24)
  );
}
/** The bedroll across the climber's back, a strap from each end to the coil. */
function bedroll(
  { x, y, half }: HangFit,
  ties: readonly (readonly [number, number, number])[],
) {
  const straps = ties.map(([tx, ty], i) => {
    const d = `M${n1(x + (i ? 1 : -1) * (half - 3))} ${y} L ${n1(tx)} ${n1(ty)}`;
    return stroke(d, INK, 4.8) + stroke(d, LEATHER, 2.8);
  });
  return (
    straps.join("") +
    `<rect x="${n1(x - half)}" y="${n1(y - 5)}" width="${n1(half * 2)}" height="10" rx="4.4" fill="#a98bf0" stroke="${INK}" stroke-width="1.5"/>` +
    stroke(
      `M${n1(x - half + 3)} ${n1(y - 2.6)} H ${n1(x + half - 3)}`,
      "#d8c8ff",
      1.6,
    )
  );
}
/** The coil: two thick turns, close enough that nothing shows between
 * them (thin ones flicker at the size of a fight), tied in leather. */
function coil({ x, y, rx, ry }: CoilFit, hang?: HangFit) {
  const edge = rx < ry * 0.4;
  const w = edge ? 3.8 : 5.4;
  const loops = edge
    ? [
        [-3.2, 0, rx - 3.6, ry - 1.5],
        [3.4, 0.6, rx - 4, ry - 2.2],
        [0, -0.4, rx - 4.6, ry],
      ]
    : [
        [0.5, 0.5, rx - 0.9, ry - 0.7],
        [-0.4, -0.2, rx - 5.6, ry - 5.4],
      ];
  const tie = (tx: number, ty: number, turn: number) =>
    `<g transform="translate(${n1(tx)} ${n1(ty)}) rotate(${turn})">` +
    shape(
      "M-2.7 -6.4 Q 0 -7.4 2.7 -6.4 V 6.4 Q 0 7.4 -2.7 6.4 Z",
      LEATHER,
      1.2,
    ) +
    stroke("M-1.2 -5.2 V 5.2", light(LEATHER, 0.35), 0.9) +
    `</g>`;
  const at = (deg: number): [number, number, number] => {
    const a = (deg * Math.PI) / 180;
    return [
      x + Math.cos(a) * (rx - 3.6),
      y + Math.sin(a) * (ry - 3.6),
      deg + 90,
    ];
  };
  const right = hang?.tie ?? -38;
  return (
    (hang ? bedroll(hang, [at(180 - right), at(right)]) : "") +
    loops
      .map(([dx, dy, lx, ly]) => loop(x + dx!, y + dy!, lx!, ly!, w))
      .join("") +
    (edge
      ? tie(x, y - ry + 1.5, 90)
      : [right, 180 - right].map((d) => tie(...at(d))).join(""))
  );
}

/** The pack: canvas, a leather lid with a buckle, a pocket, a rolled mat. */
function pack({ x, y, w, h }: PackFit, back: boolean) {
  const l = n1(x - w / 2),
    r = n1(x + w / 2),
    t = n1(y - h);
  const lid = n1(t + h * 0.36);
  let b = shape(
    `M${l} ${n1(t + 5)} Q ${l} ${t} ${n1(l + 5)} ${t} H ${n1(r - 5)} Q ${r} ${t} ${r} ${n1(t + 5)} L ${n1(r + 1)} ${n1(y - 4)} Q ${n1(r + 1)} ${y} ${n1(r - 4)} ${y} H ${n1(l + 4)} Q ${n1(l - 1)} ${y} ${n1(l - 1)} ${n1(y - 4)} Z`,
    CANVAS,
  );
  b += `<path d="M${n1(l + 0.4)} ${n1(y - 7)} H ${n1(r - 0.4)} V ${n1(y - 4)} Q ${r} ${n1(y - 1)} ${n1(r - 4)} ${n1(y - 1)} H ${n1(l + 4)} Q ${l} ${n1(y - 1)} ${n1(l + 0.4)} ${n1(y - 4)} Z" fill="${dark(CANVAS, 0.25)}"/>`;
  b += stroke(`M${n1(l + 2.4)} ${lid} V ${n1(y - 8)}`, light(CANVAS, 0.4), 1.2);
  if (back)
    b +=
      shape(
        `M${n1(x - w * 0.27)} ${n1(y - h * 0.44)} H ${n1(x + w * 0.27)} V ${n1(y - 5)} Q ${n1(x + w * 0.27)} ${n1(y - 3)} ${n1(x + w * 0.27 - 2)} ${n1(y - 3)} H ${n1(x - w * 0.27 + 2)} Q ${n1(x - w * 0.27)} ${n1(y - 3)} ${n1(x - w * 0.27)} ${n1(y - 5)} Z`,
        light(CANVAS, 0.16),
        1.1,
      ) +
      stroke(
        `M${n1(x - w * 0.2)} ${n1(y - h * 0.37)} H ${n1(x + w * 0.2)}`,
        light(CANVAS, 0.55),
        0.9,
      );
  b += shape(
    `M${n1(l - 1)} ${n1(t + 5)} Q ${l} ${n1(t - 1)} ${n1(l + 5)} ${n1(t - 1)} H ${n1(r - 5)} Q ${r} ${n1(t - 1)} ${n1(r + 1)} ${n1(t + 5)} V ${n1(lid - 2)} Q ${x} ${n1(lid + 3)} ${n1(l - 1)} ${n1(lid - 2)} Z`,
    LEATHER,
  );
  b += stroke(
    `M${n1(l + 3)} ${n1(t + 1.8)} H ${n1(r - 5)}`,
    light(LEATHER, 0.45),
    1.3,
  );
  b += `<rect x="${n1(x - 2.2)}" y="${n1(lid - 2.6)}" width="4.4" height="5.4" rx="1" fill="${BAND}" stroke="${INK}" stroke-width="1"/>`;
  // The mat rolled on its lid.
  const m = w * 0.5 + 1.6;
  b +=
    `<rect x="${n1(x - m)}" y="${n1(t - 6.6)}" width="${n1(m * 2)}" height="7.4" rx="3.7" fill="#a98bf0" stroke="${INK}" stroke-width="1.4"/>` +
    stroke(
      `M${n1(x - m + 3.4)} ${n1(t - 4.8)} H ${n1(x + m - 3.4)}`,
      "#d8c8ff",
      1.2,
    ) +
    [-0.5, 0.5]
      .map((k) =>
        stroke(`M${n1(x + m * k)} ${n1(t - 6)} V ${n1(t + 0.4)}`, LEATHER, 1.9),
      )
      .join("");
  return b;
}

/** A felt hat: a round brim, a pinched crown, a gold cord and a feather. */
function hat({ x, y, brim, crown, tall, tilt = 0 }: HatFit, behind: boolean) {
  const X = (dx: number) => n1(x + dx),
    Y = (dy: number) => n1(y + dy);
  const dip = brim * 0.2;
  const way = behind ? -1 : 1;
  let b = "";
  // The feather is tucked in the cord on its right, so behind the crown.
  const fx = way * crown * 0.72;
  b += shape(
    `M${X(fx)} ${Y(-2)} C ${X(fx + way * 9)} ${Y(-5)} ${X(fx + way * 13)} ${Y(-tall * 0.8)} ${X(fx + way * 10)} ${Y(-tall * 1.4)} C ${X(fx + way * 5)} ${Y(-tall * 1.2)} ${X(fx)} ${Y(-tall * 0.7)} ${X(fx)} ${Y(-2)} Z`,
    "#fff6e4",
    1.2,
  );
  b += stroke(
    `M${X(fx + way * 0.8)} ${Y(-3)} Q ${X(fx + way * 6)} ${Y(-tall * 0.6)} ${X(fx + way * 9)} ${Y(-tall * 1.25)}`,
    "#a98bf0",
    1.1,
  );
  // Brim: its underside at the far edge, then the felt.
  b += `<ellipse cx="${X(0)}" cy="${Y(0)}" rx="${brim}" ry="${n1(dip)}" fill="${dark(FELT, 0.18)}" stroke="${INK}" stroke-width="1.6"/>`;
  b += `<ellipse cx="${X(0)}" cy="${Y(-0.9)}" rx="${n1(brim - 1.4)}" ry="${n1(dip - 1.1)}" fill="${FELT}"/>`;
  b += stroke(
    `M${X(-brim + 3)} ${Y(-0.2)} Q ${X(-brim * 0.5)} ${Y(-dip * 0.9)} ${X(-crown * 0.7)} ${Y(-dip * 0.8)}`,
    light(FELT, 0.45),
    1,
  );
  b += shape(
    `M${X(-crown)} ${Y(-0.4)} C ${X(-crown)} ${Y(-tall * 0.75)} ${X(-crown * 0.72)} ${Y(-tall * 1.02)} ${X(-crown * 0.3)} ${Y(-tall)} Q ${X(0)} ${Y(-tall * 0.82)} ${X(crown * 0.3)} ${Y(-tall)} C ${X(crown * 0.72)} ${Y(-tall * 1.02)} ${X(crown)} ${Y(-tall * 0.75)} ${X(crown)} ${Y(-0.4)} Q ${X(0)} ${Y(dip * 0.9)} ${X(-crown)} ${Y(-0.4)} Z`,
    FELT,
  );
  // Shade on its right, light on its left, the pinch in the middle.
  b += `<path d="M${X(crown * 0.42)} ${Y(-tall * 0.92)} C ${X(crown * 0.74)} ${Y(-tall * 0.9)} ${X(crown * 0.93)} ${Y(-tall * 0.7)} ${X(crown * 0.94)} ${Y(-0.6)} Q ${X(crown * 0.7)} ${Y(1.4)} ${X(crown * 0.5)} ${Y(1.6)} Q ${X(crown * 0.72)} ${Y(-tall * 0.5)} ${X(crown * 0.42)} ${Y(-tall * 0.92)} Z" fill="${dark(FELT, 0.2)}"/>`;
  b += stroke(
    `M${X(-crown * 0.78)} ${Y(-tall * 0.42)} Q ${X(-crown * 0.7)} ${Y(-tall * 0.82)} ${X(-crown * 0.4)} ${Y(-tall * 0.88)}`,
    light(FELT, 0.5),
    1.5,
  );
  // The gold cord, twice round.
  const cord = (dy: number, color: string, w: number) =>
    stroke(
      `M${X(-crown + 0.5)} ${Y(dy)} Q ${X(0)} ${Y(dy + dip * 1.1)} ${X(crown - 0.5)} ${Y(dy)}`,
      color,
      w,
    );
  b +=
    cord(-2.3, INK, 4.6) + cord(-2.3, BAND, 2.9) + cord(-2.9, "#fff3b8", 0.8);
  if (!behind)
    b +=
      `<path d="M${X(crown * 0.55)} ${Y(-3.4)} l 2.5 2.9 l -2.5 3.4 l -2.5 -3.4 Z" fill="#b57bff" stroke="${INK}" stroke-width="1"/>` +
      `<path d="M${X(crown * 0.55)} ${Y(-2.6)} l -1.4 2 l 1.4 .6 Z" fill="#f0dcff"/>`;
  return tilt ? `<g transform="rotate(${tilt} ${X(0)} ${Y(0)})">${b}</g>` : b;
}

/** A gold ring where a strap is hooked to a Shellkin's rim. */
const hooks = (d: string) =>
  d
    .split("M")
    .filter(Boolean)
    .map((run) => {
      const [y, x] = run.trim().split(/[ ,]+/).reverse();
      return `<circle cx="${x}" cy="${n1(Number(y) + 1.4)}" r="2.6" fill="${BAND}" stroke="${INK}" stroke-width="1.1"/><circle cx="${x}" cy="${n1(Number(y) + 1.4)}" r=".8" fill="${INK}"/>`;
    })
    .join("");
const strapped = (d: string, buckle?: readonly [number, number]) =>
  stroke(d, INK, 4.6) +
  stroke(d, LEATHER, 3) +
  stroke(d, light(LEATHER, 0.4), 0.7) +
  (buckle
    ? `<rect x="${n1(buckle[0] - 3)}" y="${n1(buckle[1] - 2.6)}" width="6" height="5.2" rx="1.2" fill="${BAND}" stroke="${INK}" stroke-width="1.1"/><path d="M${n1(buckle[0] - 1)} ${n1(buckle[1])} h 2.4" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>`
    : "");

export interface ClimberKit {
  /** Behind the climber. */
  back?: string;
  /** Over its body, under its near arm. */
  straps?: string;
  /** Over the climber, from behind. */
  over?: string;
  /** On its head. */
  hat?: string;
}
/** The kit as a species wears it in a view. */
export function climberKit(
  species: PetSpecies,
  view: BodyView,
  moved?: ClimberFit,
): ClimberKit {
  const fit: Fit = { ...FIT[species][view], ...moved?.[view] };
  const behind = view === "back" || view === "back3q";
  // From behind the coil hangs on the pack; from the side it is beyond it.
  const load = fit.pack
    ? behind
      ? pack(fit.pack, true) + coil(fit.coil)
      : coil(fit.coil) + pack(fit.pack, false)
    : coil(fit.coil, fit.hang);
  const straps = fit.straps && strapped(fit.straps, fit.buckle);
  // A Shellkin carries it all on top of its shell, whichever way it faces.
  const onTop = species === "shellkin";
  return {
    back: behind || onTop ? undefined : load,
    straps: behind || onTop ? undefined : straps,
    over: onTop
      ? (straps ?? "") + hooks(fit.straps ?? "") + load
      : behind
        ? load
        : undefined,
    hat: fit.hat && hat(fit.hat, behind),
  };
}
