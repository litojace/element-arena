/**
 * The one track of the box along the floured bench, for every lens: where it
 * stood the marble is bare, behind it scraped, with a low ridge along both its
 * sides, what is too much hanging over the bench's edge, Cindrake's footprints
 * in it and Voltkit's two grooves before it. Where they are: shots/push-marks.ts.
 */
import {
  fbm,
  texture,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { newCanvas } from "../../../engine/paint";
import { clamp } from "../../../engine/time";
import { BENCH, BOX } from "../kitchen-map";
import { TRACK_STARTS, type PushMarks } from "../shots/push-marks";
import { hollow } from "./fallen-flour";
import { FLOUR_LYING } from "./flour";
import type { InRoom } from "./room";
import { SWEET } from "./look";
import {
  CM,
  facingUs,
  lying,
  painted,
  standing,
  type Surface,
} from "./surfaces";

const DENSE = 6;
/** All of the bench it can be on, in cm from there: back to the far ridge. */
const LEFT = BENCH.left,
  BACK = BENCH.lane - BOX.deep / 2 - 0.12,
  WIDE = (TRACK_STARTS - LEFT) * CM,
  DEEP = (BENCH.front - BACK) * CM;
/** The box's two sides, and its lane, in cm from the back of that. */
const FAR = (BENCH.lane - BOX.deep / 2 - BACK) * CM,
  NEAR = (BENCH.lane + BOX.deep / 2 - BACK) * CM,
  LANE = (BENCH.lane - BACK) * CM;
const on = (x: number) => (x - LEFT) * CM;
/** Where the box stood when the flour came down: bare, to there. */
const STOOD = on(TRACK_STARTS - BOX.wide);

const sheet = (wide: number, high: number) => {
  const it = newCanvas(wide * DENSE, high * DENSE);
  it.c.scale(DENSE, DENSE);
  return it;
};
type Pen = CanvasRenderingContext2D;

/** Scraped: the marble under a haze of flour, in lines along its way. */
function paintScraped() {
  const { canvas, c } = sheet(WIDE, DEEP);
  c.beginPath();
  c.rect(0, FAR, WIDE, NEAR - FAR);
  c.clip();
  c.save();
  c.translate(0, (BENCH.back - BACK) * CM);
  SWEET.benchTop(c, {
    ...{ x: 0, y: 0, w: (BENCH.right - LEFT) * CM },
    h: (BENCH.front - BENCH.back) * CM,
  });
  c.restore();
  // (Darker than the bench is: under the lamps cream on white is white on white.)
  c.fillStyle = "rgba(176,122,96,.5)";
  c.fillRect(0, FAR, WIDE, NEAR - FAR);
  c.fillStyle = "rgba(255,255,255,.14)";
  c.fillRect(0, FAR, STOOD, NEAR - FAR);
  for (let y = FAR; y < NEAR; y += 0.7) {
    const thick = fbm(3, y / 3.4, 41, 2);
    for (let x = 0; x < STOOD; x += 14) {
      const here = thick * 1.5 - 0.62 + 0.7 * (fbm(x / 60, y / 5, 57, 2) - 0.5);
      if (here <= 0) continue;
      c.fillStyle = `rgba(255,255,255,${Math.min(0.8, here).toFixed(2)})`;
      c.fillRect(x, y, 14.3, 0.75);
    }
  }
  // The far ridge's shade falls in; the near one stands before a light rim.
  const shade = c.createLinearGradient(0, FAR, 0, FAR + 5);
  shade.addColorStop(0, "rgba(84,70,100,.55)");
  shade.addColorStop(1, "rgba(84,70,100,0)");
  c.fillStyle = shade;
  c.fillRect(0, FAR, WIDE, 5);
  // (And at the end, where it stood against the flour.)
  const end = c.createLinearGradient(WIDE - 3, 0, WIDE, 0);
  end.addColorStop(0, "rgba(84,70,100,0)");
  end.addColorStop(1, "rgba(84,70,100,.5)");
  c.fillStyle = end;
  c.fillRect(WIDE - 3, FAR, 3, NEAR - FAR);
  return canvas;
}
/** One soft lump after the other along `y`, each lit above and in shade below. */
function lumps(c: Pen, y: number, high: number, seed: number) {
  for (let i = 0, x = 0; x < STOOD + 4; i++) {
    const r = high * (0.7 + 0.6 * fbm(i * 3.1, 2, seed, 1)),
      down = y + (fbm(i * 2.3, 7, seed, 1) - 0.5) * 1.6;
    const g = c.createLinearGradient(0, down - r, 0, down + r);
    g.addColorStop(0.3, "#ffffff");
    g.addColorStop(1, "#d3ced9");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, down, r * 1.9, r, 0, 0, 7);
    c.save();
    c.shadowColor = "rgba(84,70,100,.6)";
    c.shadowOffsetY = 1.1 * DENSE;
    c.shadowBlur = 1.4 * DENSE;
    c.fill();
    c.restore();
    x += r * 1.5;
  }
}
function paintRidges() {
  const { canvas, c } = sheet(WIDE, DEEP);
  lumps(c, FAR - 2.6, 3.1, 11);
  lumps(c, NEAR + 1, 1.7, 23);
  return canvas;
}
/** Over the bench's edge: a rim of it, and here and there a tongue hanging. */
const HANGS = BENCH.slab * CM;
function paintSpill() {
  const { canvas, c } = sheet(WIDE, HANGS);
  const edge = new Path2D("M0 0");
  for (let x = 0; x <= STOOD; x += 1) {
    const much = fbm(x / 9, 4, 77, 2),
      long = 1 + 13 * Math.max(0, much - 0.47);
    edge.lineTo(x, Math.min(HANGS * 0.86, long));
  }
  edge.lineTo(STOOD, 0);
  edge.closePath();
  const g = c.createLinearGradient(0, 0, 0, HANGS * 0.8);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(1, "#f2f0ef");
  c.fillStyle = g;
  c.fill(edge);
  c.strokeStyle = "rgba(168,158,156,.7)";
  c.lineWidth = 0.35;
  c.stroke(edge);
  return canvas;
}
/** One of Cindrake's soles, its toes to the left, in cm. */
const SOLE = new Path2D(
  "M5 -.2C5 1.9 2.500 2.300 0 2.100C-2.200 2.700-4.600 2.300-5 1C-5.700 .4-5.700-.8-5-1.200C-4.500-2.400-2.200-2.700 0-2.100C2.500-2.300 5-2.100 5-.2Z",
);
const GROOVES = { apart: 16, wide: 8 } as const;
/** What the blast threw up, come down on it again: a thin even veil, and more
 *  and more of it toward its end by the cake, all of it over the place where the
 *  box first stood. In cm from that end, and how much the veil hides, 0 to 1. */
const DUST = { dense: 2, veil: 0.14, fades: 130, gone: 50 } as const;
const paintDust = (hides: (x: number, y: number) => number) =>
  painted(WIDE, DEEP, DUST.dense, (c) =>
    texture(c, 0, 0, WIDE, DEEP, 1, (x, y) => [
      ...([255, 254, 253] as const),
      252 * clamp(hides(x, y)),
    ]),
  );
const paintVeil = () =>
  paintDust((x, y) => DUST.veil * (0.7 + 0.6 * fbm(x / 40, y / 12, 91, 2)));
const paintFading = () =>
  paintDust((x, y) => {
    const uneven = 0.3 * (fbm(x / 26, y / 7, 97, 3) - 0.5),
      goes = clamp(
        (DUST.fades - (WIDE - x)) / (DUST.fades - DUST.gone) + uneven,
      );
    return goes * goes * (3 - 2 * goes);
  });
/** Before the box, in cm: against its foot, running out to the left. */
const HEAP = new Path2D(
  "M3 1C3-4 1.500-7-1-7.400C-3.500-7.800-4.500-6-6.500-5.600C-9-5.200-9.500-3.600-11.500-3C-13.500-2.500-15-.6-18 1Z",
);
const HEAP_ART = { x: -20, y: -10, w: 25, h: 12 } as const;
function paintHeap() {
  const { canvas, c } = sheet(HEAP_ART.w, HEAP_ART.h);
  c.translate(-HEAP_ART.x, -HEAP_ART.y);
  const g = c.createLinearGradient(0, -8, 0, 1);
  g.addColorStop(0.35, "#ffffff");
  g.addColorStop(1, "#e2dde4");
  c.fillStyle = g;
  c.strokeStyle = "#cfc6cc";
  c.lineWidth = 0.6;
  c.fill(HEAP);
  c.stroke(HEAP);
  return canvas;
}

export function createPushTrack() {
  const scraped = paintScraped(),
    ridges = paintRidges(),
    hangs = paintSpill(),
    veil = paintVeil(),
    fading = paintFading(),
    heap = paintHeap(),
    top = sheet(WIDE, DEEP),
    spill = sheet(WIDE, HANGS);
  /** Of `art`, what is right of `from`; its end there `slants` so many cm. */
  const revealed = (
    c: Pen,
    art: HTMLCanvasElement,
    from: number,
    { high, slants = 0 }: { high: number; slants?: number },
  ) => {
    c.save();
    c.beginPath();
    c.moveTo(from, 0);
    c.quadraticCurveTo(from + slants, high * 0.1, from + slants, high);
    c.lineTo(WIDE, high);
    c.lineTo(WIDE, 0);
    c.clip();
    c.drawImage(art, 0, 0, WIDE, high);
    c.restore();
  };
  /** Only on the track: beside it the flour is as it was. */
  const dusts = (c: Pen, art: HTMLCanvasElement, much: number) => {
    if (!much) return;
    c.save();
    c.globalAlpha = much;
    c.globalCompositeOperation = "source-atop";
    c.drawImage(art, 0, 0, WIDE, DEEP);
    c.restore();
  };
  const paintTop = ({ to, front, feet, heels }: PushMarks, dusted: number) => {
    const { c } = top;
    c.clearRect(0, 0, WIDE, DEEP);
    revealed(c, scraped, on(to), { high: DEEP });
    // (Under the prints: they stay as clear as they were.)
    dusts(c, veil, dusted);
    for (const { x, y } of feet) {
      c.save();
      c.translate(on(x), LANE + y * CM);
      hollow(c, SOLE, 0.7);
      c.restore();
    }
    if (heels && heels.to - heels.from > 0.02)
      for (const side of [-1, 1]) {
        const groove = new Path2D(),
          { apart, wide } = GROOVES;
        groove.roundRect(
          on(heels.from),
          LANE + 3 + (side * apart) / 2 - wide / 2,
          (heels.to - heels.from) * CM,
          ...([wide, wide / 2] as const),
        );
        hollow(c, groove, 1.5);
      }
    if (on(front) < STOOD) revealed(c, ridges, on(front), { high: DEEP });
    dusts(c, fading, dusted);
  };
  /** `dusted`: so much of the blast's flour has come down on it, 0 to 1. */
  return (marks: PushMarks, dusted = 0) => {
    paintTop(marks, dusted);
    spill.c.clearRect(0, 0, WIDE, HANGS);
    if (on(marks.front) < STOOD)
      revealed(spill.c, hangs, on(marks.front), { high: HANGS, slants: 9 });
    const xs = [LEFT, TRACK_STARTS] as const;
    return {
      bench: {
        ...{ art: top.canvas, moves: true, spared: FLOUR_LYING },
        trace: "the box's track",
        corners: lying(xs, [BACK, BENCH.front], BENCH.tall + 0.001),
      } satisfies Surface,
      benchEdge: {
        ...{ art: spill.canvas, moves: true, spared: FLOUR_LYING },
        trace: "flour over the bench's edge",
        corners: facingUs(xs, BENCH.front + 0.002, [
          BENCH.tall - BENCH.slab,
          BENCH.tall,
        ]),
      } satisfies Surface,
      /** Before the box's foot: from over it, the box hides that. */
      heap: {
        at: { x: marks.front, y: BENCH.front - 0.03, up: BENCH.tall },
        ...{ shadow: [22 * marks.heap, 8], lights: [] },
        // (From the bench's end it isn't drawn, and darkens nothing.)
        throws: (lens) => (lens.looks === "wall" ? undefined : []),
        surfaces: (lens) => {
          if (!marks.heap || lens.looks !== "wall") return [];
          const big = marks.heap,
            { x, y, w, h } = HEAP_ART;
          return [
            {
              ...standing(
                lens,
                {
                  ...{ canvas: heap, x: x * big, y: y * big },
                  ...{ w: w * big, h: h * big },
                },
                { x: marks.front, y: BENCH.front - 0.03, up: BENCH.tall },
              ),
              own: 1.15,
            },
          ];
        },
      } satisfies InRoom,
    };
  };
}
export type PushTrack = ReturnType<typeof createPushTrack>;
