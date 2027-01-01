/**
 * The legs of one who sits, made from the legs it stands on, so they wear
 * whatever those wear (champion-sits.ts says where they lie):
 *
 * - from the side a leg lies on the ground: thigh, calf and heel on one line,
 *   its foot upright at the end with its toes up. The near one grows out of
 *   its body's side, so it begins without a line;
 * - from the front a foot shows its sole, round, its toes up: a bare one its
 *   toes, a shoe (a crawler track) the grooves under it;
 * - from behind only the round of each foot looks out past the bottom.
 *
 * All in the art's own units (two to a rig unit), from the leg's joint.
 */
import { CHAMPION_OUTLINE } from "../art-outline";
import { pathBox } from "../path-box";
import type { RigAsset } from "./assets";
import type { Facing } from "./controller";

export type Leg = "legL" | "legR";
export type SeatedLegArt = Pick<
  RigAsset,
  "url" | "width" | "height" | "originX" | "originY"
>;

const SVG = "data:image/svg+xml;base64,";
/** How much smaller a body is drawn than its design (champion-redesign). */
const BODY = 0.86;

/** Down a standing leg becomes ahead along the ground, and a little up: what
 *  widens to the foot lies flat underneath. */
const LAID = { long: 1.3, thick: 0.96, rises: 0.29 } as const;
/** A laid leg's crop round its joint. */
const LAID_BOX = { back: 12, ahead: 34, up: 28, down: 13 } as const;
/** The near leg's fur comes out of the body's between these: at once where
 *  the two are one color (a belt ends at the thigh), slowly for socks. */
const GROWS = { fur: [-11, -6], socks: [-11, 5] } as const;
/** Whose legs are another color than the body. */
const SOCKS = /^rig-pyranda-/;

/** Two short creases between a standing foot's toes (plush/soft.ts, `stub`). */
const TOES = /d="M([\d.]+) 171\.5v4\.5M[\d.]+ 171\.5v4\.5"/g;
/** The same on the foot's front, which is its top once it lies. */
const toesOnTop = (svg: string) =>
  svg.replace(TOES, (_, left: string) => {
    const front = +left + 5 - 16;
    return `d="M${front} 163.4l6.6 -.6M${front} 169.6l6.2 -.4"`;
  });

/** A sole, from its middle: rounder at the toes than at the heel. */
const SOLE =
  "M0 -13.6C8.1 -13.6 13 -9 13 -1.6C13 6.4 8.8 11.4 0 11.4C-8.8 11.4 -13 6.4 -13 -1.6C-13 -9 -8.1 -13.6 0 -13.6Z";
const SOLE_TOES = "M-4.8 -14.6v7M4.8 -14.6v7";
const SOLE_BOX = 15;
/** Under a shoe: its rim, and the grooves across it. */
const SHOE_RIM =
  "M0 -10.6C6.3 -10.6 10.2 -7 10.2 -1.3C10.2 5 6.9 8.8 0 8.8C-6.9 8.8 -10.2 5 -10.2 -1.3C-10.2 -7 -6.3 -10.6 0 -10.6Z";
const GROOVES =
  "M-7 -5.2Q0 -3.4 7 -5.2M-8 -.4Q0 1.4 8 -.4M-6.6 4.4Q0 6.2 6.6 4.4";
/** A costume that comes down to here, in the body's design, is a shoe. */
const SHOE_TO = 176;
/** Where on a standing leg its foot's color is, from its joint; and how far
 *  that little field is spread for a sole. */
const FOOT_COLOR = { y: 17.4, spread: 3.2, blur: 2.4 } as const;

const inside = (svg: string) =>
  svg.slice(
    svg.indexOf(">", svg.indexOf("<svg")) + 1,
    svg.lastIndexOf("</svg>"),
  );
/** Whether a costume puts anything on it. */
const isDressed = (svg: string) => svg.includes("skin-accessory");
/** Whether what it wears covers the foot, down to the ground. */
const isShod = (svg: string) =>
  isDressed(svg) &&
  [...svg.slice(svg.indexOf("skin-accessory")).matchAll(/ d="([^"]+)"/g)].some(
    ([, d]) => (pathBox(d)?.y1 ?? 0) >= SHOE_TO,
  );
/** Its fur alone, without a line. */
const unlined = (svg: string) =>
  svg.replace(/stroke="#[^"]+"/g, 'stroke="none"');
/** After a blur: solid again to its edge and a little past it, or the ground
 *  would show through the leg there. */
const SOLID = `<feComponentTransfer><feFuncA type="linear" slope="40"/></feComponentTransfer>`;
const inkOf = (svg: string) =>
  /<g stroke="([^"]+)"/.exec(svg)?.[1] ?? "#2b2320";

type Box = readonly [number, number, number, number];
function picture([x, y, w, h]: Box, drawn: string): SeatedLegArt {
  return {
    url:
      SVG +
      btoa(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}">${drawn}</svg>`,
      ),
    width: w,
    height: h,
    originX: -x / w,
    originY: -y / h,
  };
}

/** A dressed leg along the ground, `ahead` 1 to the picture's right: what it
 *  wears, laid down with it. */
function laid(svg: string, joint: Joint, ahead: 1 | -1, grows?: Grows) {
  const { long, thick, rises } = LAID;
  const lies = `matrix(0 ${-ahead * thick} ${ahead * long} ${-rises} 0 0) translate(${-joint.x} ${-joint.y})`;
  const drawn = `<g transform="${lies}">${toesOnTop(inside(svg))}</g>`;
  const box = laidBox(ahead);
  return picture(box, grows ? grown(drawn, box, ahead, grows) : drawn);
}
const laidBox = (ahead: 1 | -1) => {
  const { back, ahead: far, up, down } = LAID_BOX;
  return [ahead > 0 ? -back : -far, -up, back + far, up + down] as const;
};
/** What comes out of the body's side, with no edge where it does. */
function grown(drawn: string, box: Box, ahead: 1 | -1, [from, to]: Grows) {
  const [x, y, w, h] = box,
    area = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  return (
    `<defs><linearGradient id="grows" gradientUnits="userSpaceOnUse" x1="${from * ahead}" y1="0" x2="${to * ahead}" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>` +
    `<mask id="hip" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="url(#grows)"/></mask></defs>` +
    `<g mask="url(#hip)">${drawn}</g>`
  );
}

/**
 * A bare leg on the ground, `x` ahead of the hip and `y` up from the ground:
 * over the thigh, its dip before the foot, the foot on its heel, and home.
 */
const BARE = {
  fill: "M-13 0L-12.6 -7.4C-9.8 -12.6 -4 -17.4 4 -18.1C7.6 -18.8 11 -18 14 -16.6C13 -23 16.4 -28.4 22.4 -28.4C29 -28.4 32.2 -23 31.8 -15.6C31.4 -7 30 0 22.6 0Z",
  /** Its line has its full weight from here on; the back of the hip has none. */
  line: "M4 -18.1C7.6 -18.8 11 -18 14 -16.6C13 -23 16.4 -28.4 22.4 -28.4C29 -28.4 32.2 -23 31.8 -15.6C31.4 -7 30 0 22.6 0",
  swell:
    "M-12.6 -7.4C-9.8 -12.6 -4 -17.4 4.2 -18.94L4 -17.26C-2.8 -16 -8.6 -12.4 -12.6 -7.4Z",
  fold: "M14 -16.6C14 -14.4 14.6 -12.8 15.8 -11.6",
  toes: "M19.4 -29.6l-1.2 6.4M26 -28.8l-1.4 6.4",
  hip: 10.4,
} as const;
function bare(svg: string, joint: Joint, ahead: 1 | -1, grows?: Grows) {
  const ink = inkOf(svg),
    box = laidBox(ahead);
  // Its own fur, down the leg from behind the hip to the foot, no lines.
  const fur =
    `<g transform="matrix(0 ${-ahead * 1.7} ${ahead * 2.1} -.3 ${-ahead * 18} 0) translate(${-joint.x} ${-joint.y})">` +
    `<g filter="url(#fur)">${unlined(inside(svg))}</g></g>`;
  const line = `fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round"`;
  const at = `transform="scale(${ahead * BODY} ${BODY}) translate(0 ${BARE.hip})"`;
  const coat = `<g clip-path="url(#leg)">${fur}<path d="M-40 -40h90v60h-90z" fill="url(#shade)" ${at}/></g>`;
  return picture(
    box,
    `<defs><clipPath id="leg"><path d="${BARE.fill}" ${at}/></clipPath>` +
      `<filter id="fur" filterUnits="userSpaceOnUse" x="${joint.x - 30}" y="${joint.y - 12}" width="60" height="50"><feGaussianBlur stdDeviation="2.4"/>${SOLID}</filter>` +
      `<radialGradient id="shade" gradientUnits="userSpaceOnUse" cx="24" cy="6" r="19"><stop offset=".2" stop-color="${ink}" stop-opacity=".22"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="joins" gradientUnits="userSpaceOnUse" x1="-13" y1="0" x2="-6" y2="0"><stop offset="0" stop-color="${ink}" stop-opacity="0"/><stop offset="1" stop-color="${ink}"/></linearGradient></defs>` +
      (grows ? grown(coat, box, ahead, grows) : coat) +
      `<g ${at}><g clip-path="url(#lines)" ${line} stroke-width="1.9" opacity=".6"><path d="${BARE.toes}"/><path d="${BARE.fold}"/></g>` +
      `<path d="${BARE.line}" ${line} stroke-width="${CHAMPION_OUTLINE}"/>` +
      `<rect x="-13" y="${-CHAMPION_OUTLINE / 2}" width="36" height="${CHAMPION_OUTLINE}" fill="url(#joins)"/>` +
      `<path d="${BARE.swell}" fill="${ink}"/></g>` +
      `<defs><clipPath id="lines"><path d="${BARE.fill}"/></clipPath></defs>`,
  );
}

/** A foot toward the reader (or away: no toes), in its foot's own color. */
function sole(svg: string, joint: Joint, toes: boolean) {
  const ink = inkOf(svg),
    drawn = isShod(svg) ? SHOE_RIM + GROOVES : SOLE_TOES,
    b = SOLE_BOX,
    box = [-b, -b, 2 * b, 2 * b] as const,
    { y, spread, blur } = FOOT_COLOR;
  return picture(
    box,
    `<defs><clipPath id="sole"><path d="${SOLE}"/></clipPath>` +
      `<filter id="color" filterUnits="userSpaceOnUse" x="${joint.x - 20}" y="${joint.y - 5}" width="40" height="40"><feGaussianBlur stdDeviation="${blur}"/>${SOLID}</filter></defs>` +
      `<g transform="scale(${BODY})" stroke-linecap="round" stroke-linejoin="round">` +
      `<g clip-path="url(#sole)"><g transform="scale(${spread}) translate(${-joint.x} ${-joint.y - y})"><g filter="url(#color)">${unlined(inside(svg))}</g></g>` +
      (toes
        ? `<path d="${drawn}" fill="none" stroke="${ink}" stroke-width="1.9" opacity=".6"/>`
        : "") +
      `</g><path d="${SOLE}" fill="none" stroke="${ink}" stroke-width="${CHAMPION_OUTLINE}"/></g>`,
  );
}

type Grows = (typeof GROWS)[keyof typeof GROWS];
interface Joint {
  x: number;
  y: number;
}
/** A leg's drawing for one who sits, from its drawing for one who stands. */
export function seatedLegArt(
  { key, url, x, y }: Pick<RigAsset, "key" | "url" | "x" | "y">,
  dir: Facing,
  leg: Leg,
  underHem: boolean,
): SeatedLegArt {
  const svg = atob(url.slice(SVG.length)),
    joint = { x: 100 + x * 2, y: 130 + y * 2 };
  if (dir === "left" || dir === "right")
    return (isDressed(svg) ? laid : bare)(
      svg,
      joint,
      dir === "right" ? 1 : -1,
      leg === "legR" && !underHem
        ? GROWS[SOCKS.test(key) ? "socks" : "fur"]
        : undefined,
    );
  return sole(svg, joint, dir === "down");
}
