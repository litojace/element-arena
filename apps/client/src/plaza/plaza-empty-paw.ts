/**
 * An arm's drawing without what a costume put in its paw, and where on its
 * picture that paw is (plaza-hands-paint.ts).
 */
import type { CharacterId } from "@arena/shared";

/** What a costume puts in a paw: a thing by its name (modern-designs.ts,
 *  `slungProp`), and what the paw holds up (free-paw.ts, `heldUp`); what both
 *  hold before the body (Pyranda's chestnut); and an arm drawn with the body it
 *  plays before (free-paw.ts, `playing`). */
const THINGS = [
  /<g data-prop="[^"]*">/,
  /<g data-held-up="1">/,
  /<g data-held="1">/,
  /<g data-playing="1">/,
];
/** Its fills and clips, which draw nothing by themselves. */
const DEFS = /<defs\b[\s\S]*?<\/defs>/g,
  SHAPES = /<(path|ellipse|circle|rect|use)\b/;

/** That drawing with the thing put away: the arm, its sleeve and the paw. Null
 *  for an arm drawn as one with what it holds up (a lucky cat's). */
export function emptied(svg: string) {
  const left = THINGS.reduce(without, svg);
  return SHAPES.test(left.replace(DEFS, "")) ? left : null;
}

/** `svg` without the groups `mark` opens, and all in them. */
function without(svg: string, mark: RegExp) {
  for (let open; (open = mark.exec(svg));) {
    const tag = /<(\/?)g\b[^>]*?(\/?)>/g;
    tag.lastIndex = open.index;
    let depth = 0,
      found;
    do {
      found = tag.exec(svg);
      if (!found) throw new Error(`${open[0]} is never closed in a drawing`);
      depth += found[1] ? -1 : found[2] ? 0 : 1;
    } while (depth);
    svg = svg.slice(0, open.index) + svg.slice(tag.lastIndex);
  }
  return svg;
}

/** The colours of a paw, or of the glove on it: its line, in the shade, and
 *  where the light falls; and its claws, if they show. */
export interface PawColours {
  ink: string;
  deep: string;
  mid: string;
  lit: string;
  claws?: string;
  /** How light it is, 0 to 255. */
  light: number;
}
/** How much of an arm is its paw, from its far end in, how much of that shows
 *  its coat, and how much of the end is claws (art units). */
interface PawSize {
  long: number;
  coat: number;
  claws: number;
  /** It is the lowest of the arm, not the farthest: a wide cuff is that. */
  hangs?: true;
}
const USUAL: PawSize = { long: 17, coat: 14, claws: 0 },
  CLAWED: PawSize = { ...USUAL, claws: 5 };
const SIZES: Partial<Record<CharacterId, PawSize>> = {
  // Only a little hand past its sleeve.
  duskveil: { long: 6, coat: 5, claws: 0, hangs: true },
  mossloth: { ...USUAL, claws: 9 },
  pangrove: CLAWED,
  terradon: CLAWED,
  wombolder: CLAWED,
};
export const pawSize = (id: CharacterId) => SIZES[id] ?? USUAL;

/** As solid as the art is: a glow or a shadow round it isn't the paw. */
const SOLID = 200;
type Pixels = Pick<ImageData, "data" | "width" | "height">;

/** A paw as its arm's picture shows it (pixels). */
export interface PawSeen {
  /** Its middle. */
  x: number;
  y: number;
  /** From there up the arm, as far as that shows its coat: to its cuff. */
  bare: { x: number; y: number };
  colours: PawColours;
}
/**
 * The paw on an arm's picture: what is farthest from the arm's joint. `k`:
 * pixels an art unit.
 */
export function pawIn(
  { data, width, height }: Pixels,
  joint: { x: number; y: number },
  k: number,
  { long, coat, claws, hangs }: PawSize,
): PawSeen | null {
  const eachSolid = (
    at: (x: number, y: number, far: number, i: number) => void,
  ) => {
    for (let y = 0, i = 3; y < height; y++)
      for (let x = 0; x < width; x++, i += 4)
        if (data[i] > SOLID)
          at(x, y, hangs ? y : Math.hypot(x - joint.x, y - joint.y), i - 3);
  };
  let end = 0;
  eachSolid((_x, _y, far) => (end = Math.max(end, far)));
  const paw = new Middle(),
    wrist = new Middle();
  const band: number[] = [],
    tips: number[] = [];
  eachSolid((x, y, far, i) => {
    const inward = (end - far) / k;
    if (inward < claws) tips.push(i);
    else if (inward <= coat) band.push(i);
    if (inward <= long) paw.add(x, y);
    else if (inward <= long + WRIST) wrist.add(x, y);
  });
  if (!band.length) return null;
  const { x, y } = paw.at,
    ink = shadesOf(data, band)(INK),
    coated = mostOf(data, unlined(data, band, ink)),
    shades = shadesOf(data, coated),
    claw = tips.length ? shadesOf(data, tips)(LIT) : null;
  return {
    x,
    y,
    bare: coatedTo({ data, width, height }, { x, y }, wrist.at, shades(MID)),
    colours: {
      ink: css(ink),
      deep: css(shades(DEEP)),
      mid: css(shades(MID)),
      lit: css(shades(LIT)),
      claws:
        claw && apart(claw, shades(LIT)) > CLAW_APART ? css(claw) : undefined,
      light: lightOf(shades(MID)),
    },
  };
}
/** The middle of some pixels. */
class Middle {
  private n = 0;
  private sx = 0;
  private sy = 0;
  add(x: number, y: number) {
    this.n++;
    this.sx += x;
    this.sy += y;
  }
  get at() {
    const n = Math.max(1, this.n);
    return { x: this.sx / n, y: this.sy / n };
  }
}
/** How much of the arm past the paw says which way it goes (art units). */
const WRIST = 7;
/** The way from `from` toward `to` and on, as far as it is all `coat`. */
function coatedTo(
  { data, width, height }: Pixels,
  from: { x: number; y: number },
  to: { x: number; y: number },
  coat: Rgb,
) {
  const long = Math.hypot(to.x - from.x, to.y - from.y);
  if (!long) return { x: 0, y: 0 };
  const ux = (to.x - from.x) / long,
    uy = (to.y - from.y) / long;
  let on = 0;
  for (; on < 2 * long; on++) {
    const x = Math.round(from.x + ux * on),
      y = Math.round(from.y + uy * on),
      i = (y * width + x) * 4;
    if (x < 0 || y < 0 || x >= width || y >= height || data[i + 3] <= SOLID)
      break;
    if (apart([data[i], data[i + 1], data[i + 2]], coat) > COAT_APART) break;
  }
  return { x: ux * on, y: uy * on };
}
/** A coat's own light and shade are nearer than this; its cuff isn't. */
const COAT_APART = 130;
/** Those that aren't its outline: a small paw is a good part line. All of a
 *  glove as dark as its line. */
function unlined(data: Pixels["data"], pixels: number[], ink: Rgb) {
  const past = pixels.filter(
    (i) => apart([data[i], data[i + 1], data[i + 2]], ink) > LINE_APART,
  );
  return past.length > pixels.length / 4 ? past : pixels;
}
const LINE_APART = 45;
/** The pixels of the colour there is most of, in all its shades: the coat, not
 *  the pale toes or the pads. */
function mostOf(data: Pixels["data"], pixels: number[]) {
  // A shade is darker or lighter, the differences between its channels stay.
  const tint = (i: number) => [
    Math.round((data[i] - data[i + 1]) / TINT),
    Math.round((data[i + 1] - data[i + 2]) / TINT),
  ];
  const tints = new Map<string, { n: number; at: number[] }>();
  for (const i of pixels) {
    const at = tint(i),
      seen = tints.get(at.join()) ?? { n: 0, at };
    seen.n++;
    tints.set(at.join(), seen);
  }
  const [{ at: most }] = [...tints.values()].sort((a, b) => b.n - a.n);
  return pixels.filter((i) => {
    const at = tint(i);
    return Math.abs(at[0] - most[0]) + Math.abs(at[1] - most[1]) < 2;
  });
}
const TINT = 32;
/** Where from its outline to where the light falls each colour is taken. */
const INK = 0.05,
  DEEP = 0.4,
  MID = 0.65,
  LIT = 0.88;
/** Claws are another colour than the coat; a glove's ends aren't. */
const CLAW_APART = 60;
type Rgb = readonly [number, number, number];
const css = (c: Rgb) => `rgb(${c.join(",")})`;
const apart = (a: Rgb, b: Rgb) =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
const lightOf = ([r, g, b]: Rgb) => r * 0.3 + g * 0.59 + b * 0.11;
/** The colour at a share of these pixels, from the darkest. */
function shadesOf(data: Pixels["data"], pixels: number[]) {
  const light = (i: number) => lightOf([data[i], data[i + 1], data[i + 2]]);
  pixels.sort((a, b) => light(a) - light(b));
  return (share: number): Rgb => {
    const i = pixels[Math.floor((pixels.length - 1) * share)];
    return [data[i], data[i + 1], data[i + 2]];
  };
}
