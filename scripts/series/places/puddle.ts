/** A puddle on their road, from low down: the wet earth round it, and in it
 *  whatever stands behind it, upside down. In frame pixels. */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  mix,
  rng,
  tone,
  valueNoise,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import { newCanvas, put, type Picture } from "../engine/paint";
import { clamp, ease } from "../engine/time";
import { drawRipple } from "../props/ripple";
import { paintTuft } from "../props/tuft";
import { FOOT } from "./morning-view";

const EARTH = { x: -70, y: 1150, w: 1220, h: 860 } as const;
const WATER = { x: 556, y: 1530, rx: 556, ry: 262 } as const;
/** How much flatter than round a circle on the ground looks. */
export const LYING = WATER.ry / WATER.rx;

function shore(grow = 0): Path2D {
  const path = new Path2D(),
    steps = 240;
  for (let i = 0; i < steps; i++) {
    const turn = (i / steps) * Math.PI * 2;
    const ragged =
      1 +
      0.09 * Math.sin(turn * 3 + 1.2) +
      0.045 * Math.sin(turn * 5 + 0.4) +
      0.018 * Math.sin(turn * 11);
    path.lineTo(
      WATER.x + Math.cos(turn) * (WATER.rx * ragged + grow),
      WATER.y + Math.sin(turn) * (WATER.ry * ragged + grow * 0.6),
    );
  }
  path.closePath();
  return path;
}
function paintEarth(): Picture {
  const { canvas, c } = newCanvas(EARTH.w, EARTH.h);
  c.translate(-EARTH.x, -EARTH.y);
  c.beginPath();
  c.rect(EARTH.x, EARTH.y, EARTH.w, EARTH.h);
  grain(c, EARTH, 2, (x, y) => {
    const near = clamp01((y - EARTH.y) / 700),
      flat = 9 + near * 34;
    const lumps = fbm(x / (26 + near * 60), y / flat, 14, 4) - 0.5,
      grit = valueNoise(x / 3, y / 2.4, 6) - 0.5;
    const wet = clamp01(
      1.5 -
        Math.hypot((x - WATER.x) / WATER.rx, (y - WATER.y) / WATER.ry) +
        lumps * 0.8,
    );
    const dry = mix(VALE.road, VALE.roadRut, clamp01(0.45 + lumps * 1.6));
    return [
      ...tone(
        mix(dry, VALE.soil, wet * 0.72),
        lumps * 0.34 + grit * 0.15 - wet * 0.2,
      ),
      255 * clamp01((y - EARTH.y) / 26),
    ] as [number, number, number, number];
  });
  const luck = rng(52);
  const water = shore(26);
  for (let i = 0; i < 46; i++) {
    const x = EARTH.x + luck() * EARTH.w,
      y = 1200 + luck() ** 0.8 * 760,
      s = (7 + 26 * luck() ** 2) * (0.45 + (y - 1200) / 760);
    if (c.isPointInPath(water, x - EARTH.x, y - EARTH.y)) continue;
    pebble(c, x, y, s, luck);
  }
  for (const [x, y, s] of [
    [30, 1240, 60],
    [120, 1222, 44],
    [1010, 1236, 58],
    [1080, 1290, 78],
    [-6, 1890, 150],
    [1064, 1880, 170],
    [940, 1945, 120],
  ])
    paintTuft(c, x, y, s, luck);
  // Its wet lip, a little down to the water.
  c.fillStyle = css(VALE.soilDeep, 0.8);
  c.fill(shore(11));
  return { canvas, ...EARTH };
}
function pebble(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  luck: () => number,
) {
  castShade(
    c,
    (s2) => {
      s2.beginPath();
      s2.ellipse(x + s * 0.3, y + s * 0.24, s * 1.1, s * 0.4, 0, 0, 7);
      s2.fill();
    },
    s * 0.12,
  );
  const lit = mix(VALE.pebble, VALE.road, luck());
  const g = c.createLinearGradient(x - s, y - s * 0.6, x + s, y + s * 0.5);
  g.addColorStop(0, css(tone(lit, 0.3)));
  g.addColorStop(0.55, css(lit));
  g.addColorStop(1, css(tone(VALE.pebbleShade, -0.15)));
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(x, y, s, s * (0.52 + luck() * 0.16), luck() * 0.4 - 0.2, 0, 7);
  c.fill();
  c.lineWidth = 1.6;
  c.strokeStyle = "rgba(52,32,20,.6)";
  c.stroke();
}

/** Rings that go out from where a drop came down, `since` seconds ago: the
 *  first, and a fainter one behind it. */
const RINGS = [
  { late: 0, strong: 1 },
  { late: 0.16, strong: 0.45 },
] as const;
const GOES = 640;
const RING_WIDE = 170;

export function paintPuddle(view: Picture) {
  const earth = paintEarth(),
    water = shore();
  const soft = newCanvas(view.canvas.width, view.canvas.height);
  soft.c.filter = "blur(1.6px)";
  soft.c.drawImage(view.canvas, 0, 0);
  const inIt: Picture = { ...view, canvas: soft.canvas };

  /** What stands behind it, hung from its own foot. */
  function mirrored(c: CanvasRenderingContext2D) {
    c.save();
    c.translate(0, FOOT * 2);
    c.scale(1, -1);
    put(c, inIt);
    c.restore();
  }
  function ring(
    c: CanvasRenderingContext2D,
    at: { x: number; y: number },
    since: number,
    strong: number,
  ) {
    const power =
      strong * (1 - 0.6 * clamp(since / 1.1)) * ease(since, 0, 0.06);
    drawRipple(
      c,
      {
        ...{ at, flat: LYING, wide: RING_WIDE },
        out: GOES * since ** 0.86 + RING_WIDE / 2,
        waves: 2.5,
        pushes: { x: 8 * power, y: 2.6 * power },
        light: 0.6 * power,
        shade: 0.44 * power,
      },
      () => mirrored(c),
    );
  }
  /** `since`: seconds since a drop came down `at` a spot; none yet, below 0. */
  return (
    c: CanvasRenderingContext2D,
    at: { x: number; y: number },
    since: number,
  ) => {
    put(c, earth);
    c.save();
    c.clip(water);
    mirrored(c);
    if (since > 0)
      for (const { late, strong } of RINGS)
        if (since > late) ring(c, at, since - late, strong);
    // Nearer to us we look down into it: less sky, more of its bed.
    const bed = c.createLinearGradient(0, WATER.y, 0, WATER.y + WATER.ry * 1.1);
    bed.addColorStop(0, css(VALE.soilDeep, 0));
    bed.addColorStop(1, css(VALE.soilDeep, 0.26));
    c.fillStyle = bed;
    c.fillRect(EARTH.x, WATER.y, EARTH.w, WATER.ry * 1.2);
    c.lineWidth = 16;
    c.strokeStyle = css(VALE.soilDeep, 0.4);
    c.stroke(water);
    c.restore();
    c.lineWidth = 2.2;
    c.strokeStyle = css(VALE.cloudLit, 0.55);
    c.stroke(water);
  };
}
