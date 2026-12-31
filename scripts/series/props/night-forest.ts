/**
 * The forest outside the round window on a night of rain: spruces, row
 * behind row in the mist, each leaning with the wind. There are
 * two paintings of it all, by night and by lightning, and the second fades
 * in over the first.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hex,
  mix,
  rng,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { newCanvas, put, type Picture } from "../engine/paint";
import { WINDOW } from "../engine/set-treehouse";
import { wander } from "../engine/time";
import { drawBolt } from "./lightning-bolt";
import { spruce } from "./spruce";

/** Pixels a unit: enough for the closest look at the window. */
const DENSE = 7;
const HALF = WINDOW.r + 10;
const VIEW = {
  x: WINDOW.x - HALF,
  y: WINDOW.y - HALF,
  w: HALF * 2,
  h: HALF * 2,
} as const;

interface Hour {
  skyTop: string;
  skyLow: string;
  cloud: string;
  /** What the air between the rows turns everything toward. */
  mist: string;
  /** The trees, in their own shade and toward the sky. */
  tree: string;
  treeLit: string;
}
const NIGHT: Hour = {
  skyTop: "#1b2850",
  skyLow: "#4a659c",
  cloud: "#2c3d6c",
  mist: "#43609a",
  tree: "#101b38",
  treeLit: "#2f4a78",
};
/** Bright behind the trees, not in the eyes. */
const LIGHTNING: Hour = {
  skyTop: "#8d9fd0",
  skyLow: "#e6ecfa",
  cloud: "#6d7fb4",
  mist: "#c3d0ee",
  tree: "#182649",
  treeLit: "#4d6397",
};

/** Rows of pines, furthest first: where they stand, how tall, how many, how
 *  much air is before them, how soft they are and how far they lean. */
const ROWS = [
  { foot: 366, tall: 62, count: 15, air: 0.66, soft: 0.55, leans: 0.012 },
  { foot: 388, tall: 88, count: 10, air: 0.36, soft: 0.26, leans: 0.022 },
  { foot: 424, tall: 122, count: 6, air: 0.06, soft: 0.1, leans: 0.034 },
] as const;
type Row = (typeof ROWS)[number];

function paintSky(hour: Hour): Picture {
  const { canvas, c } = newCanvas(VIEW.w * 2, VIEW.h * 2);
  const [top, low, cloud] = [hour.skyTop, hour.skyLow, hour.cloud].map(hex);
  c.beginPath();
  c.rect(0, 0, canvas.width, canvas.height);
  grain(
    c,
    { x: 0, y: 0, w: canvas.width, h: canvas.height },
    1,
    (x, y): [number, number, number] => {
      const down = clamp01(y / (canvas.height * 0.72));
      const heap = fbm(x / 120, y / 52, 31, 4);
      return mix(
        mix(top, low, down ** 1.5),
        cloud,
        clamp01((heap - 0.46) * 3.4) * (1 - down * 0.7),
      );
    },
  );
  return { canvas, ...VIEW };
}
/** One pine as that hour shows it, its foot in the mist. */
function paintPine(row: Row, tall: number, seed: number, hour: Hour): Picture {
  const half = tall * 0.32,
    head = tall * 1.05;
  const sharp = newCanvas(half * 2 * DENSE, (head + 4) * DENSE);
  const inAir = (color: string) => mix(hex(color), hex(hour.mist), row.air);
  spruce(
    sharp.c,
    { x: half * DENSE, y: head * DENSE, tall: tall * DENSE, seed },
    { deep: inAir(hour.tree), lit: inAir(hour.treeLit) },
  );
  const { width, height } = sharp.canvas;
  const mist = sharp.c.createLinearGradient(0, 0, 0, height);
  mist.addColorStop(0.4, css(hex(hour.mist), 0));
  mist.addColorStop(1, css(hex(hour.mist), 0.6));
  sharp.c.globalCompositeOperation = "source-atop";
  sharp.c.fillStyle = mist;
  sharp.c.fillRect(0, 0, width, height);
  const { canvas, c } = newCanvas(width, height);
  c.filter = `blur(${row.soft * DENSE}px)`;
  c.drawImage(sharp.canvas, 0, 0);
  return { canvas, x: -half, y: -head, w: half * 2, h: head + 4 };
}
/** Where each pine stands, and what makes it itself. */
function planted() {
  const luck = rng(61);
  return ROWS.flatMap((row) =>
    Array.from({ length: row.count }, (_, i) => ({
      row,
      x: VIEW.x + ((i + 0.2 + luck() * 0.6) / row.count) * VIEW.w,
      y: row.foot + luck() * 5,
      tall: row.tall * (0.72 + luck() * 0.5),
      seed: 300 + Math.floor(luck() * 900),
    })),
  );
}
type Pine = ReturnType<typeof planted>[number];

/** The dark between the nearest trees, down where they stand. */
function paintFloor(hour: Hour): Picture {
  const { canvas, c } = newCanvas(4, VIEW.h);
  const g = c.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0.72, css(hex(hour.tree), 0));
  g.addColorStop(0.96, css(hex(hour.tree), 0.92));
  c.fillStyle = g;
  c.fillRect(0, 0, 4, VIEW.h);
  return { canvas, ...VIEW };
}

/** The wind comes in gusts, and reaches one tree after the other. */
const leanOf = ({ row, x, seed }: Pine, t: number) =>
  row.leans *
  (0.7 +
    wander(t * 1.5 - x * 0.012, 3) +
    0.45 * Math.sin(t * 2.3 + seed) * (0.5 + 0.5 * wander(t, 5)));

const HOURS = [NIGHT, LIGHTNING] as const;

export function paintNightForest() {
  const skies = HOURS.map(paintSky);
  const floors = HOURS.map(paintFloor);
  const nearest = ROWS[ROWS.length - 1];
  const pines = planted().map((pine) => ({
    pine,
    pictures: HOURS.map((hour) =>
      paintPine(pine.row, pine.tall, pine.seed, hour),
    ),
  }));
  const firstNear = pines.find(({ pine }) => pine.row === nearest)?.pine;
  /** `flash`: how much of the lightning there is, 0 to 1; `bolt`: how bright
   *  the bolt itself is, behind the trees. */
  return (
    c: CanvasRenderingContext2D,
    t: number,
    flash: number,
    bolt: number,
  ) => {
    const both = ([night, lit]: readonly Picture[]) => {
      put(c, night);
      if (flash <= 0) return;
      c.globalAlpha = flash;
      put(c, lit);
      c.globalAlpha = 1;
    };
    both(skies);
    drawBolt(c, bolt);
    for (const { pine, pictures } of pines) {
      if (pine === firstNear) both(floors);
      c.save();
      c.transform(1, 0, -leanOf(pine, t), 1, pine.x, pine.y);
      both(pictures);
      c.restore();
    }
  };
}
