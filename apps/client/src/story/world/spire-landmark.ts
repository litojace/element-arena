/**
 * The Spire as a landmark (owner's pick "C", 21 Dec 2026): one tapered
 * violet tower on a rock, the map's own dashed road winding up it as a
 * switchback stair to a flag at the top, a lit window in each bend. The
 * story's world map stands it in its middle; PLAY's tile and the rooms
 * list draw the same tower small (menu-icons.ts, "spire").
 *
 * Colour only through tokens (--mode-spire, --mode-spire-deep, --paper,
 * --ink): its shading and rock are mixes of them. The picture keeps its
 * aspect (60 × 110 units); where it stands is the caller's.
 */

/** The picture's box, in its own units. */
export const SPIRE_LANDMARK_BOX = { width: 60, height: 110 } as const;

/** A point in the picture's units. */
export type Point = readonly [x: number, y: number];
/** An arched window: its foot's middle, its width and height. */
export type SpireWindow = { x: number; foot: number; w: number; h: number };

const CX = 30;
/** The body: its foot and top, and its half width at each. */
const BODY = { foot: 97, top: 22, footHalf: 18, topHalf: 7 } as const;
/** The stair's band, as wide as the map's road at this scale. */
export const STAIR_WIDTH = 3.6;
const RUNS = 5;
const RISE = 13.4;
const WINDOW = { w: 3.2, h: 4.8 } as const;
const DOOR = { w: 4.6, h: 6.4 } as const;

/** The body's half width at height `y`. */
const halfAt = (y: number) =>
  BODY.topHalf +
  ((y - BODY.top) / (BODY.foot - BODY.top)) * (BODY.footHalf - BODY.topHalf);

/**
 * The stair's corners, from the foot up: each bend just inside one side,
 * the next on the other.
 */
export function spireStair(): Point[] {
  return Array.from({ length: RUNS + 1 }, (_, i) => {
    const y = BODY.foot - 4 - i * RISE;
    const side = i % 2 === 0 ? -1 : 1;
    return [CX + side * (halfAt(y) - 1.5), y] as const;
  });
}

/**
 * The windows and the door, each in the open wedge a bend leaves on the
 * far side, so no stair run crosses one (tests/unit/spire-landmark.test.ts).
 */
export function spireWindows(): SpireWindow[] {
  const stair = spireStair();
  const bends = stair.slice(1, -1).map(([x, y]) => {
    const side = x > CX ? -1 : 1;
    return {
      x: CX + side * halfAt(y) * 0.5,
      foot: y + WINDOW.h / 2,
      ...WINDOW,
    };
  });
  // The door, at the foot, on the side the first run climbs away from.
  const [x0] = stair[0];
  const door = {
    x: CX + (x0 > CX ? -1 : 1) * halfAt(BODY.foot) * 0.45,
    foot: BODY.foot,
    ...DOOR,
  };
  return [door, ...bends];
}

/** Its shade and rock, mixed from the Spire's two tokens and ink. */
const MIXES =
  "--spire-shade:color-mix(in oklab, var(--mode-spire) 38%, var(--mode-spire-deep));" +
  "--spire-rock:color-mix(in oklab, var(--mode-spire-deep) 55%, var(--ink))";

const r = (n: number) => Math.round(n * 100) / 100;
const INK = `stroke="var(--ink)" stroke-width="1.3" stroke-linejoin="round"`;

const arch = ({ x, foot, w, h }: SpireWindow) =>
  `<path d="M${r(x - w / 2)} ${r(foot)}v${r(-(h - w / 2))}a${r(w / 2)} ${r(w / 2)} 0 0 1 ${r(w)} 0v${r(h - w / 2)}Z" fill="var(--paper)" ${INK} stroke-width="1"/>`;

const sparkle = (x: number, y: number, s: number) =>
  `<path d="M${x} ${r(y - s)}Q${x} ${y} ${r(x + s)} ${y}Q${x} ${y} ${x} ${r(y + s)}Q${x} ${y} ${r(x - s)} ${y}Q${x} ${y} ${x} ${r(y - s)}Z" fill="var(--paper)"/>`;

const rock =
  `<path d="M5 106l3-6 5-1 3-4 7 1 4-2h8l4 2 6-1 3 4 4 1 3 6-2 3H7Z" fill="var(--spire-rock)" ${INK}/>` +
  `<path d="M11 103l4-1M41 102l5 1M26 105h6" stroke="var(--mode-spire-deep)" stroke-width="1.4" stroke-linecap="round"/>`;

function body() {
  const { foot, top, footHalf, topHalf } = BODY;
  const outline = `M${CX - footHalf} ${foot}L${CX - topHalf} ${top}H${CX + topHalf}L${CX + footHalf} ${foot}Z`;
  return (
    `<path d="${outline}" fill="var(--mode-spire)"/>` +
    `<path d="M${CX} ${foot}H${CX + footHalf}L${CX + topHalf} ${top}H${CX}Z" fill="var(--spire-shade)"/>` +
    `<path d="${outline}" fill="none" ${INK}/>`
  );
}

function stair() {
  const points = spireStair()
    .map(([x, y]) => `${r(x)},${r(y)}`)
    .join(" ");
  const line = `points="${points}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  return (
    `<polyline ${line} stroke="var(--ink)" stroke-width="${STAIR_WIDTH}"/>` +
    `<polyline ${line} stroke="var(--paper)" stroke-width="1.5" stroke-dasharray="1 2.6"/>`
  );
}

/** The crown, the pole and the flag, with its star. */
const top =
  `<path d="M${CX - 9} 22h18l-2-4H${CX - 7}Z" fill="var(--mode-spire-deep)" ${INK}/>` +
  `<path d="M${CX} 18V2" stroke="var(--ink)" stroke-width="1.4" stroke-linecap="round"/>` +
  `<path d="M${CX + 0.7} 2.5l11 3.6-11 3.6Z" fill="var(--mode-spire-deep)" ${INK} stroke-width="1"/>` +
  sparkle(CX + 4.2, 6.1, 1.7);

/** The soft violet light round the top (`id` keeps gradient ids apart). */
const glow = (id: string) =>
  `<defs><radialGradient id="${id}"><stop offset="0" stop-color="var(--mode-spire)" stop-opacity=".9"/><stop offset=".45" stop-color="var(--mode-spire)" stop-opacity=".35"/><stop offset="1" stop-color="var(--mode-spire)" stop-opacity="0"/></radialGradient></defs><circle cx="${CX}" cy="14" r="14" fill="url(#${id})"/>`;

/** The landmark's <svg>, decorative (its name is a label beside it). */
export function spireLandmarkArt(className: string, id = "spire-landmark") {
  const { width, height } = SPIRE_LANDMARK_BOX;
  return `<svg class="${className}" viewBox="0 0 ${width} ${height}" style="${MIXES}" aria-hidden="true" focusable="false">${glow(`${id}-glow`)}${rock}${body()}${stair()}${spireWindows().map(arch).join("")}${top}${sparkle(13, 14, 2.4)}${sparkle(48, 20, 2.2)}</svg>`;
}
