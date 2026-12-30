/**
 * Coilemur's birthday hat, in a champion's own art units: a cone of striped
 * paper with a pompom, on a thin elastic. Its brim's middle is at (0, 0).
 */
const INK = "#4a2c10";
/** Half its brim, how high it is, and how far the near half of its brim comes
 *  down before the head: we look at it level, so only a little. */
export const CONE = { half: 17, tall: 36, dips: 3.8 } as const;
/** From the brim up. */
const STRIPES = [
  ["#ff6b8a", 0.24],
  ["#fff3da", 0.45],
  ["#4cc3c9", 0.64],
  ["#fff3da", 0.82],
  ["#ffc83d", 1],
] as const;
/** The cone ends under its pompom, this far up. */
const TIP = 0.95;
const TRIM = "#ffd866";

const n = (value: number) => value.toFixed(2);
/** The cone from one height to another, each a share of all of it: every line
 *  round it is a part of a ring, seen as the brim is. */
function ring(from: number, to: number) {
  const at = (up: number) => ({
    w: n(CONE.half * (1 - up)),
    d: n(CONE.dips * (1 - up)),
    y: n(-CONE.tall * up),
  });
  const low = at(from),
    high = at(to);
  return `M-${low.w} ${low.y}A${low.w} ${low.d} 0 0 0 ${low.w} ${low.y}L${high.w} ${high.y}A${high.w} ${high.d} 0 0 1 -${high.w} ${high.y}Z`;
}
function pompom() {
  const up = -CONE.tall - 2;
  const ball = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    return `<circle cx="${n(Math.cos(a) * 3.6)}" cy="${n(up + Math.sin(a) * 3.6)}" r="2.9"/>`;
  }).join("");
  return `<g fill="#ffc83d" stroke="${INK}" stroke-width="2.6">${ball}</g>
    <g fill="#ffd866">${ball}<circle cx="0" cy="${up}" r="3"/></g>
    <circle cx="-1.4" cy="${up - 2}" r="2" fill="#fff3c4"/>`;
}

export interface HatAt {
  x: number;
  y: number;
  /** How far it leans, in degrees. */
  turned: number;
}
export function partyHat({ x, y, turned }: HatAt) {
  const bands = STRIPES.map(([color, to], i) => {
    const from = i ? STRIPES[i - 1][1] : 0;
    return `<path d="${ring(from, Math.min(to, TIP))}" fill="${color}"/>`;
  }).join("");
  const whole = ring(0, TIP);
  return `<g transform="translate(${x} ${y}) rotate(${turned})">
    <defs><linearGradient id="party-shade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a1430" stop-opacity=".42"/></linearGradient></defs>
    ${bands}
    <path d="${ring(0, 0.055)}" fill="${TRIM}"/>
    <path d="${whole}" fill="url(#party-shade)"/>
    <path d="${whole}" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    ${pompom()}
  </g>`;
}

/** How Voltkit wears it, from each side: on the crown between its ears, over
 *  its goggles and clear of them, one lean in every picture. The elastic goes
 *  down behind an ear and comes out under it, to the chin. */
export const WORN = {
  front: {
    ...{ x: 100, y: 42.2, turned: 6 },
    elastic: [
      "M83.4 41.6Q80 44 75.6 47.4",
      "M116.8 44.6Q120.4 45.6 124.4 47.4",
      "M54.6 76C52 92 55 107 69 117.4",
      "M145.4 76C148 92 145 107 131 117.4",
    ],
  },
  side: {
    ...{ x: 98, y: 42.6, turned: 5 },
    elastic: ["M106 46Q111 74 96 122"],
  },
} as const satisfies Record<string, HatAt & { elastic: readonly string[] }>;

type Side = keyof typeof WORN;
const cord = (along: string) =>
  [
    [INK, 1.7],
    ["#fff3da", 0.8],
  ]
    .map(
      ([color, wide]) =>
        `<path d="${along}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="round"/>`,
    )
    .join("");
/** The hat off a head, its elastic hanging loose from the brim. */
export const loosePartyHat = () =>
  cord("M-16.5 .8C-8 10 4 24 13 22S18 8 16.6 .8") +
  partyHat({ x: 0, y: 0, turned: 0 });
/** What is under a worn hat: its shade on the fur, and its elastic. */
export function cordOf(side: Side) {
  const { elastic, x, y } = WORN[side];
  return `<defs><radialGradient id="party-under"><stop offset=".45" stop-color="#5a2a08" stop-opacity=".5"/><stop offset="1" stop-color="#5a2a08" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="${x}" cy="${y + 3}" rx="${CONE.half + 2}" ry="${CONE.dips + 2.4}" fill="url(#party-under)"/>
    ${cord(elastic.join(""))}`;
}
export const wornPartyHat = (side: Side) => cordOf(side) + partyHat(WORN[side]);
