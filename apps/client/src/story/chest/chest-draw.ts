/**
 * The parts a star chest is drawn from (chest-art.ts puts them together,
 * chest-tiers.ts says what each chest has). Face on, lit from above: the
 * lid's top is the brightest, the body's foot and its east side in shade.
 */
import { ELEMENT, MATERIALS, type ChestTier, type Seam } from "./chest-tiers";

/** The drawing's box, and the line the chest stands on. */
export const BOX = { w: 44, h: 40, ground: 36.5 } as const;
/** How high a chest with feet is held off the ground. */
const FOOT = 1.8;
/** Inside a chest that opened: how far down its mouth shows, its lid up. */
const MOUTH = 5;

export const INK = "var(--ink)";
const n1 = (n: number) => +n.toFixed(1);
export type Point = readonly [x: number, y: number];
const poly = (pts: readonly Point[]) =>
  `M${pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join("L")}Z`;

const fill = (d: string, paint: string, more = "") =>
  `<path d="${d}" fill="${paint}"${more}/>`;
const shade = (d: string, a: number, more = "") =>
  fill(d, INK, ` fill-opacity="${a}"${more}`);
/** An ink line, `w` wide. */
const line = ({ d, w, a }: Seam) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-opacity="${a}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A piece of trim laid on the chest, its own ink edge round it. */
const piece = (d: string, paint: string, w = 1.1) =>
  fill(
    d,
    paint,
    ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`,
  );
const EDGE = { w: 0.9, a: 0.75 } as const;

/** Where a chest's body stands: its middle, its foot and its mouth. */
export function standing(tier: ChestTier) {
  const foot = BOX.ground - (tier.feet ? FOOT : 0);
  return { cx: BOX.w / 2, foot, mouth: foot - tier.body.tall };
}
/** Its outlines, middle at 0 and foot at 0. */
export const bodyShape = ({ body }: ChestTier) =>
  poly([
    [-body.foot, 0],
    [body.foot, 0],
    [body.half - 0.6, -body.tall],
    [0.6 - body.half, -body.tall],
  ]);
export const feetShape = ({ body, feet }: ChestTier) =>
  feet
    ? [-1, 1]
        .map((k) => `M${n1(k * (body.foot - 1) - 3)} -1h6l-1 ${FOOT + 1}h-4Z`)
        .join("")
    : "";

/** Both straps of a pair, each lit on its west edge. */
const straps = (
  pair: { at: number; half: number } | undefined,
  trim: { mid: string; hi: string },
) =>
  pair
    ? [-pair.at, pair.at]
        .map((x) => {
          const [w, e] = [n1(x - pair.half), n1(x + pair.half)];
          const lit = n1(x - pair.half * 0.2);
          return (
            fill(`M${w} -30H${e}V4H${w}Z`, trim.mid) +
            fill(`M${w} -30H${lit}V4H${w}Z`, trim.hi) +
            line({ d: `M${w} -30V4M${e} -30V4`, ...EDGE })
          );
        })
        .join("")
    : "";
const rivets = (at: number, ys: readonly number[], paint: string) =>
  [-at, at]
    .flatMap((x) =>
      ys.map(
        (y) =>
          `<circle cx="${n1(x)}" cy="${n1(y)}" r=".95" fill="${paint}" stroke="${INK}" stroke-width=".6"/>`,
      ),
    )
    .join("");

/** The body, foot at 0. `clip` keeps its boards and bands inside it. */
export function drawBody(tier: ChestTier, clip: string) {
  const { body } = tier;
  const of = MATERIALS[body.of],
    trim = MATERIALS[tier.trim];
  const up = (k: number) => n1(-body.tall * k);
  const inside = [
    fill(`M-22 ${up(0.32)}H22V4H-22Z`, of.lo),
    shade(`M${n1(body.half * 0.72)} -30H22V4H${n1(body.half * 0.64)}Z`, 0.22),
    ...(body.seams ?? []).map(line),
    straps(body.straps, trim),
  ];
  if (body.base)
    inside.push(
      fill(`M-22 ${up(body.base)}H22V4H-22Z`, trim.mid),
      line({ d: `M-22 ${up(body.base)}H22`, ...EDGE }),
    );
  if (body.panels)
    for (const k of [-1, 1]) {
      const d = poly([
        [k * 5.4, up(0.72)],
        [k * 13, up(0.72)],
        [k * 11.8, up(0.2)],
        [k * 5.4, up(0.2)],
      ]);
      inside.push(
        fill(d, trim.lo),
        fill(d, trim.mid, ' transform="translate(.8 1.2)"'),
        line({ d, ...EDGE }),
      );
    }
  if (body.diamonds)
    for (const x of [-body.diamonds, body.diamonds])
      inside.push(
        piece(`M${x} ${up(0.76)}l2.3 2.7-2.3 2.7-2.3-2.7Z`, trim.hi, 0.8),
      );
  // The lid's shade on it.
  inside.push(shade(`M-22 ${up(1)}H22v1.9H-22Z`, 0.34));
  return [
    tier.feet ? fill(feetShape(tier), trim.lo) : "",
    fill(bodyShape(tier), of.mid),
    `<g clip-path="url(#${clip})">${inside.join("")}</g>`,
    body.rivets
      ? rivets(
          body.rivets.at,
          body.rivets.ups.map((k) => -body.tall * k),
          trim.hi,
        )
      : "",
  ].join("");
}

/** The chapter's crest: a gold leaf round its element and a star. */
export const CREST =
  "M0 -21.4L2 -18.2Q5.4 -19 7.4 -17Q5.8 -15 5.4 -12.8Q4.6 -8.8 0 -6.9Q-4.6 -8.8 -5.4 -12.8Q-5.8 -15 -7.4 -17Q-5.4 -19 -2 -18.2Z";
const crest = (gold: string) => {
  const star = poly(
    Array.from({ length: 10 }, (_, i): Point => {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2,
        r = i % 2 ? 1.2 : 2.7;
      return [Math.cos(a) * r, -13.6 + Math.sin(a) * r];
    }),
  );
  return (
    piece(CREST, gold) +
    piece(
      "M0 -17.6Q3.6 -17.4 3.6 -13.8Q3 -10.4 0 -8.8Q-3 -10.4 -3.6 -13.8Q-3.6 -17.4 0 -17.6Z",
      ELEMENT,
      0.9,
    ) +
    piece(star, "var(--paper)", 0.5)
  );
};

/** A closed lid, sill at 0: its rounded back edge first, then its front. */
export function drawLid(tier: ChestTier, clip: string) {
  const { lid, body } = tier;
  const of = MATERIALS[body.of],
    trim = MATERIALS[tier.trim];
  const inside = [
    fill(lid.d, of.mid),
    fill(lid.d, of.hi, ` transform="translate(0 ${n1(-lid.top * 0.62)})"`),
    shade(`M${n1(body.half * 0.7)} -30H30V4H${n1(body.half * 0.7)}Z`, 0.2),
    ...(lid.seams ?? []).map(line),
    straps(lid.straps, trim),
  ];
  if (lid.band)
    inside.push(
      fill(`M-20 -${lid.band.tall}H20V1H-20Z`, trim.mid),
      fill(`M-20 -${lid.band.tall}H20v${lid.band.lit}H-20Z`, trim.hi),
      line({ d: `M-20 -${lid.band.tall}H20`, w: 0.9, a: 0.7 }),
    );
  return [
    `<g transform="translate(0 -1.8)">${fill(lid.d, of.hi)}${line({ d: lid.d, w: 0.9, a: 0.5 })}</g>`,
    `<g clip-path="url(#${clip})">${inside.join("")}</g>`,
    line({ d: `M${-body.half} 0H${body.half}`, w: 1.1, a: 0.95 }),
    lid.crest ? crest(trim.mid) : "",
    lid.rivets ? rivets(lid.rivets.at, lid.rivets.ups, trim.hi) : "",
  ].join("");
}

/** What lines a chest: the element's cloth in a rich one, else bare wood. */
const liningOf = (tier: ChestTier) =>
  tier.feet
    ? `color-mix(in srgb, ${ELEMENT} 46%, #3a1630)`
    : MATERIALS[tier.body.of].lo;

/** A lid thrown back, seen from inside, its sill at 0. */
export function drawOpenLid(tier: ChestTier, clip: string) {
  const { d, top } = tier.lid;
  const trim = MATERIALS[tier.trim],
    w = tier.body.half * 0.78;
  return [
    fill(d, trim.lo, ' transform="translate(0 -1.8)"'),
    fill(d, trim.mid),
    `<g clip-path="url(#${clip})">`,
    fill(d, trim.hi, ' transform="translate(0 1.4) scale(.94)"'),
    fill(
      d,
      liningOf(tier),
      ` stroke="${INK}" transform="translate(0 1.4) scale(.83 .82)"`,
    ),
    fill(
      `M${n1(-w)} ${n1(-top * 0.32)}H${n1(w)}V${top}H${n1(-w)}Z`,
      "#fff",
      ' fill-opacity=".12"',
    ),
    "</g>",
  ].join("");
}

/** The mouth of an open chest, its rim at 0: dark, its lining behind. */
export function drawMouth(tier: ChestTier) {
  const w = tier.body.half;
  return (
    piece(
      poly([
        [0.6 - w, 0],
        [w - 0.6, 0],
        [w - 2, -MOUTH],
        [2 - w, -MOUTH],
      ]),
      "#150e14",
      1,
    ) +
    fill(
      poly([
        [3 - w, -2.2],
        [w - 3, -2.2],
        [w - 3.4, -4.6],
        [3.4 - w, -4.6],
      ]),
      liningOf(tier),
    )
  );
}

/** Light out of a lid ajar by `gap`, the mouth at 0. */
export function drawLight({ body }: ChestTier, gap: number) {
  const w = body.half - 1;
  return (
    fill(`M${-w} 0H${w}V${-gap}H${-w}Z`, "#fff6cf") +
    fill(`M${-w} 0H${w}v-1.6H${-w}Z`, MATERIALS.gold.mid)
  );
}

/** The gem that locks the gold chest, cut in six. */
function gem(gold: string) {
  const at = (i: number, k = 1): Point => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(a) * 3.7 * k, 2.8 + Math.sin(a) * 4.07 * k];
  };
  const setting: Point[] = [
    [0, -3.2],
    [5.4, 0.8],
    [4.4, 7.4],
    [0, 9.2],
    [-4.4, 7.4],
    [-5.4, 0.8],
  ];
  const facet = (outer: number[]) =>
    poly([
      ...outer.map((i) => at(i)),
      ...[...outer].reverse().map((i) => at(i, 0.45)),
    ]);
  return (
    piece(poly(setting), gold) +
    piece(poly([0, 1, 2, 3, 4, 5].map((i) => at(i))), ELEMENT) +
    fill(facet([5, 0, 1]), "#fff", ' fill-opacity=".55"') +
    shade(facet([2, 3, 4]), 0.34)
  );
}

/** The lock, the mouth at 0; `ajar`, sprung, its hasp up on the lid. */
export function drawLock(tier: ChestTier, ajar: number) {
  const metal = MATERIALS[tier.trim].hi;
  if (tier.lock === "gem") return gem(metal);
  const plate = tier.lock === "plate";
  const w = plate ? 2.7 : 3.3,
    y = ajar ? 0.8 : -1.6;
  const shape = plate
    ? `M${-w} ${y}h${2 * w}v5.2h${-2 * w}Z`
    : `M${-w} ${y}h${2 * w}v3.4q0 2.6-${w} 3.8q-${w}-1.2-${w}-3.8Z`;
  if (!ajar)
    return (
      piece(shape, metal) +
      fill(
        `M0 ${n1(y + 1.4)}a1.1 1.1 0 0 1 .55 2l.35 1.5h-1.8l.35-1.5a1.1 1.1 0 0 1 .55-2Z`,
        INK,
      )
    );
  const h = n1(w - 0.5);
  return (
    piece(shape, metal) +
    line({ d: `M-1 ${n1(y + 2.4)}h2`, w: 1.2, a: 1 }) +
    piece(
      `M${-h} ${n1(-ajar - 1.6)}h${2 * h}v2.6q${-h} 1.8${-2 * h} 0Z`,
      metal,
      1,
    )
  );
}

/** The check on a chest that was opened. */
export const CHECK = `<circle cx="37.4" cy="32.6" r="5.2" fill="var(--paper)" stroke="${INK}" stroke-width="1.8"/>${line({ d: "M34.9 32.8l1.8 1.9 3.2-3.8", w: 2, a: 1 })}`;

/** Short rays over a chest, on a squarish ring clear of its ink. */
export function drawRays(tier: ChestTier, gap: number) {
  const { cx, mouth } = standing(tier);
  const rx = tier.body.half + 5.4,
    ry = gap + tier.lid.top + (tier.lid.crest ? 1 : 5.4);
  // A crest stands where the middle rays would be.
  const angles = tier.lid.crest
    ? [-66, -44, 44, 66]
    : [-66, -42, -20, 0, 20, 42, 66];
  return angles
    .map((deg) => {
      const a = (deg * Math.PI) / 180,
        s = Math.sin(a),
        k = Math.cos(a);
      const r = 1 / ((Math.abs(s) / rx) ** 4 + (k / ry) ** 4) ** 0.25;
      const q = (out: number, w: number): Point => [
        cx + s * out + k * w,
        mouth - k * out + s * w,
      ];
      return piece(
        poly([q(r, -0.9), q(r + 4.4, -1.5), q(r + 4.4, 1.5), q(r, 0.9)]),
        "#fff3c4",
        0.9,
      );
    })
    .join("");
}
