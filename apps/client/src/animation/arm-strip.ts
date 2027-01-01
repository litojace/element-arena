/**
 * An arm's own picture, straightened once and laid along a bent line
 * (arm-bend.ts) in thin slices: its fur, line, sleeve, cuff, bracelet and
 * claws are the ones the champion or its costume has.
 */
import { STEP, type ArmLine, type ArmPlace } from "./arm-bend";

/** Slices past each end of the line, for the round of the paw and its claws,
 *  art units; and how far to each side of it is taken, for the widest sleeve
 *  there is (a kimono's, 31). */
const PAST = { root: 9, paw: 26 } as const;
const SIDE = 32;
/** An edge with a pixel this solid (of 255) cuts a drawing, not its glow. */
const SOLID = 60;
/** Each slice reaches this far into the next, art units: no seam. */
const LAP = 0.5;
/** A slice is as long as the line runs straight: it turns by no more than this
 *  (radians) from one to the next, so round a bend, this far out from the
 *  line, they still overlap. */
const FANS = SIDE;
const TURNS = LAP / FANS;

/** An arm drawn from its elbow on comes in over this many steps, in cuts of
 *  this many. */
const COMES_IN = 12;
const FADE_CUT = 2;

/** A picture and where its art lies in it: px a unit, and its corner. */
export interface ArmArt {
  image: CanvasImageSource;
  scale: number;
  left: number;
  top: number;
}

/** The line with straight ends on, a place for each slice. */
export function slicesOf(places: readonly ArmPlace[], out: 1 | -1): ArmPlace[] {
  const beyond = (p: ArmPlace, by: number): ArmPlace => ({
    ...p,
    x: p.x + Math.sin(p.heading) * by * out,
    y: p.y + Math.cos(p.heading) * by,
  });
  const end = places[places.length - 1];
  const run = (n: number, at: (i: number) => ArmPlace) =>
    Array.from({ length: n }, (_, i) => at(i));
  const root = PAST.root / STEP,
    paw = PAST.paw / STEP;
  return [
    ...run(root, (i) => beyond(places[0], (i - root) * STEP)),
    ...places,
    ...run(paw, (i) => beyond(end, (i + 1) * STEP)),
  ];
}

/** How far from its shoulder an arm may be drawn however it bends, claws and
 *  all, art units: its picture reaches as far to every side. */
export const reachOf = ({ headings, jointAt }: ArmLine) =>
  Math.ceil((headings.length - jointAt) * STEP + PAST.paw);

/** Where each slice starts, in steps, whole or not: closer where it bends. */
function cutsOf(places: readonly ArmPlace[], fadesTo: number): number[] {
  const cuts = [0];
  let from = 0;
  for (let i = 0; i < places.length - 1; i++) {
    const turns = Math.abs(places[i + 1].heading - places[i].heading),
      n = Math.ceil(turns / TURNS);
    if (i > from && n <= 1) {
      const far = Math.abs(places[i + 1].heading - places[from].heading);
      if (far <= TURNS && (i >= fadesTo || i - from < FADE_CUT)) continue;
      cuts.push((from = i));
    }
    for (let cut = 1; cut < n; cut++) cuts.push(i + cut / n);
    if (n > 1) cuts.push((from = i + 1));
  }
  return [...cuts, places.length - 1];
}
/** The place at step `i`, whole or not. */
function placeAt(places: readonly ArmPlace[], i: number): ArmPlace {
  const p = places[Math.floor(i)],
    next = places[Math.ceil(i)],
    t = i - Math.floor(i);
  return {
    x: p.x + (next.x - p.x) * t,
    y: p.y + (next.y - p.y) * t,
    heading: p.heading + (next.heading - p.heading) * t,
  };
}

/** Where a slice from `i` to `next` starts, turned as its middle is. */
const middleOf = (places: readonly ArmPlace[], i: number, next: number) => ({
  ...placeAt(places, i),
  heading: (placeAt(places, i).heading + placeAt(places, next).heading) / 2,
});

const context = (canvas: HTMLCanvasElement) => {
  const c = canvas.getContext("2d");
  if (!c)
    throw new Error(
      `arm-strip: no 2D context for ${canvas.width}×${canvas.height}`,
    );
  return c;
};

/** Whether anything solid runs over the strip's long sides or its paw's end. */
function runsOver(strip: HTMLCanvasElement): boolean {
  const { width, height } = strip,
    c = context(strip),
    edges = [
      c.getImageData(0, 0, 1, height),
      c.getImageData(width - 1, 0, 1, height),
      c.getImageData(0, height - 1, width, 1),
    ];
  return edges.some(({ data }) => {
    for (let a = 3; a < data.length; a += 4) if (data[a] > SOLID) return true;
    return false;
  });
}

export class ArmStrip {
  private readonly strip = document.createElement("canvas");
  /** All of the drawing is on it. If not, the paw holds a thing longer than
   *  any sleeve is wide (a staff, a sword, a fan), which would be cut or bent
   *  with the arm. */
  readonly whole: boolean;

  /** `rest`: the line the picture was drawn along. */
  constructor(
    art: ArmArt,
    rest: readonly ArmPlace[],
    private readonly out: 1 | -1,
  ) {
    const { strip } = this,
      slices = slicesOf(rest, out),
      { scale } = art;
    this.scale = scale;
    strip.width = Math.ceil(SIDE * 2 * scale);
    strip.height = Math.ceil(slices.length * STEP * scale);
    const c = context(strip);
    const cuts = cutsOf(slices, 0);
    cuts.slice(0, -1).forEach((i, n) => {
      const p = middleOf(slices, i, cuts[n + 1]);
      c.save();
      c.beginPath();
      c.rect(
        0,
        i * STEP * scale,
        strip.width,
        ((cuts[n + 1] - i) * STEP + LAP) * scale,
      );
      c.clip();
      // The place p, its heading straight down, lands on the middle.
      c.translate(SIDE * scale, i * STEP * scale);
      c.rotate(p.heading * out);
      c.translate((art.left - p.x) * scale, (art.top - p.y) * scale);
      c.drawImage(art.image, 0, 0);
      c.restore();
    });
    this.whole = !runsOver(strip);
  }
  private readonly scale: number;

  /**
   * Draws it along `places`; the pen is in art units. `from`: only from that
   * step on, coming in softly: what lies over the body of an arm whose
   * shoulder is under it.
   */
  draw(
    c: CanvasRenderingContext2D,
    places: readonly ArmPlace[],
    from?: number,
  ) {
    const all = slicesOf(places, this.out),
      start = from === undefined ? 0 : from + PAST.root / STEP,
      slices = all.slice(start),
      cuts = cutsOf(slices, from === undefined ? 0 : COMES_IN);
    cuts.slice(0, -1).forEach((i, n) => {
      if (from !== undefined) c.globalAlpha = Math.min(1, (i + 1) / COMES_IN);
      const long = cuts[n + 1] - i;
      this.slice(c, start + i, long, middleOf(slices, i, cuts[n + 1]));
    });
    c.globalAlpha = 1;
  }

  /** The strip's slice from step `i`, `long` steps, laid from `p` on. */
  private slice(
    c: CanvasRenderingContext2D,
    i: number,
    long: number,
    p: ArmPlace,
  ) {
    const { strip, scale, out } = this,
      y = i * STEP * scale,
      tall = Math.min((long * STEP + LAP) * scale, strip.height - y);
    if (tall <= 0) return;
    c.save();
    c.translate(p.x, p.y);
    c.rotate(-p.heading * out);
    c.drawImage(
      strip,
      ...([0, y, strip.width, tall] as const),
      ...([-SIDE, 0, SIDE * 2, tall / scale] as const),
    );
    c.restore();
  }
}
