/**
 * Pyranda gone wholly into their own tail: the brush wound up in a ball,
 * drawn with the game's own tail pieces and colors
 * (champion-redesign/plush/pyranda.ts). The ears and the feet that stick out
 * are the rig's own, behind it.
 *
 * Drawn in the champions' art units (half a rig unit), its foot at (0, 0).
 */
import { mixHex } from "../../../apps/client/src/champion-markings";
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import {
  definitions,
  dot,
  flat,
  line,
  swelling,
} from "../../../apps/client/src/champion-redesign/kit";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import { put, rasterize, type Picture } from "../engine/paint";
import type { Placed } from "../engine/stage";
import { ART_IN_RIG, type Studio } from "../engine/studio";
import type { Tip } from "../engine/tails";
import { mix } from "../engine/time";

const DENSE = 7;
const { light, mid, dark, glow } = pyrandaPolished.palette!;
const COAT = mixHex(mid, light, 0.36);
const WARM = mixHex(mid, glow, 0.1);
const DEEP = mixHex(mid, dark, 0.3);

/** The ball: its middle, and how far its fur reaches. */
const BALL = { x: 0, y: -49, rx: 47, ry: 46 } as const;
/** Where the lit tip rests: the light comes from here; and the tail's own end
 *  there, under its flame. */
const EMBER_AT = { x: 3, y: -45 } as const;
const TIP_AT = { x: EMBER_AT.x, y: EMBER_AT.y + 4 } as const;
/** As it comes open it sinks round whoever comes up out of it, until it is what
 *  laid-tail.ts draws round one who sits: as low and as wide, its tip and
 *  what that lights there. */
const OPEN = {
  ...{ wide: 1.35, high: 0.34 },
  ...{ tip: { x: -52, y: 5 }, light: { x: -54, y: -14 } },
} as const;
const f = (v: number) => +v.toFixed(2);

/** The fur's edge: a round of soft locks, all lying the way it is wound. */
function furEdge(locks: number, deep: number) {
  const at = (turn: number, k: number) =>
    `${f(BALL.x + Math.cos(turn) * BALL.rx * k)} ${f(BALL.y + Math.sin(turn) * BALL.ry * k)}`;
  const step = (Math.PI * 2) / locks;
  let d = `M${at(0, 1)}`;
  for (let i = 0; i < locks; i++) {
    const turn = i * step;
    d += `Q${at(turn + step * 0.62, 1 + deep * 1.5)} ${at(turn + step * 0.96, 1 + deep)}Q${at(turn + step * 0.94, 1 + deep * 0.3)} ${at(turn + step, 1)}`;
  }
  return `${d}Z`;
}
/** The coil's turns, from the outside in to the tip, `shift` across it. */
function coil(shift = 0) {
  const points = Array.from({ length: 34 }, (_, i): [number, number] => {
    const k = i / 33,
      turn = 2.5 + k * 8.6,
      out = (1 - k) ** 0.92 * 0.93 + 0.2 + shift;
    return [
      BALL.x + Math.cos(turn) * BALL.rx * out,
      BALL.y + Math.sin(turn) * BALL.ry * out,
    ];
  });
  return points;
}
/** The dark rings of a red panda's tail, laid across the coil's turns. */
function rings() {
  const lay = coil(0);
  return [4, 8, 12, 16, 20, 24]
    .map((i) => {
      const [x, y] = lay[i],
        [nx, ny] = lay[i + 1];
      const across = Math.hypot(x - BALL.x, y - BALL.y) || 1;
      // Inward from this turn to the next one in.
      const ix = (BALL.x - x) / across,
        iy = (BALL.y - y) / across,
        wide = 15;
      return line(
        `M${f(x + ix * 2)} ${f(y + iy * 2)}Q${f(x + ix * wide * 0.5 + (nx - x) * 0.7)} ${f(y + iy * wide * 0.5 + (ny - y) * 0.7)} ${f(x + ix * wide)} ${f(y + iy * wide)}`,
        DEEP,
        7.5,
        0.34,
      );
    })
    .join("");
}

function art() {
  const k = definitions("series-tail");
  const coat = k.radial(
    "coat",
    [EMBER_AT.x, EMBER_AT.y, 58],
    [
      [0, "#fff6c9"],
      [0.18, glow],
      [0.46, COAT],
      [0.78, WARM],
      [1, DEEP],
    ],
  );
  const seam = swelling(coil(), 2.6);
  const light = swelling(coil(-0.055), 3.4);
  const locks = [0.7, 1.9, 3.3, 4.4, 5.5]
    .map((turn) => {
      const x = BALL.x + Math.cos(turn) * BALL.rx * 0.82,
        y = BALL.y + Math.sin(turn) * BALL.ry * 0.82;
      return line(
        `M${f(x)} ${f(y)}q${f(-Math.sin(turn) * 5 + 1)} ${f(Math.cos(turn) * 5 + 1)} ${f(-Math.sin(turn) * 8)} ${f(Math.cos(turn) * 8)}`,
        DEEP,
        1.8,
        0.5,
      );
    })
    .join("");
  const ball = k.form(
    furEdge(17, 0.055),
    coat,
    rings() +
      flat(light, "#fff0c2", 0.35) +
      dot(BALL.x, BALL.y + 40, 44, 14, DEEP, 0.35) +
      dot(BALL.x - 15, BALL.y - 32, 17, 7, "#fff4dc", 0.35) +
      locks +
      flat(seam, dark),
  );
  return `${k.take()}<g stroke="${dark}" stroke-width="${CHAMPION_OUTLINE}" stroke-linejoin="round" stroke-linecap="round">${ball}</g>`;
}

export const paintTailBall = (): Promise<Picture> =>
  rasterize("tail ball", art(), { x: -72, y: -124, w: 144, h: 132 }, DENSE);

/** Where the ball stands, and how large it is, in the place's units. */
function ballOf(studio: Studio, p: Placed) {
  const s = studio.sizeOf(p) * ART_IN_RIG;
  return { x: p.x + (p.ballAside ?? 0) * s, y: p.y, s };
}
/** Where the lit tip of that one's ball is, in the place's units: it goes with
 *  the tail's end as the ball comes open. */
export function emberOf(studio: Studio, p: Placed) {
  const { x, y, s } = ballOf(studio, p),
    { opens = 0 } = p;
  return {
    x: x + mix(EMBER_AT.x, OPEN.light.x, opens) * s,
    y: y + mix(EMBER_AT.y, OPEN.light.y, opens) * s,
  };
}
/** The same as the tail's tip there. */
export function tipInBall(studio: Studio, p: Placed): Tip {
  const { x, y, s } = ballOf(studio, p);
  return {
    at: { x: x + TIP_AT.x * s, y: y + TIP_AT.y * s },
    ...{ turn: 0, unit: s },
  };
}
/** The ball round whoever is wound up in it: it breathes. */
export function drawTailBall(
  c: CanvasRenderingContext2D,
  ball: Picture,
  t: number,
  studio: Studio,
  p: Placed,
  { peek = 0, flame = 1 } = {},
) {
  const { x, y, s } = ballOf(studio, p);
  const { opens = 0 } = p,
    breath = 1 + 0.012 * Math.sin(t * 3.4) * (1 - opens);
  c.save();
  c.translate(x, y - 1);
  const wide = breath * mix(1, OPEN.wide, opens),
    high = (2 - breath) * mix(1, OPEN.high, opens);
  c.scale(s * wide, s * high);
  put(c, ball);
  if (!studio.tails)
    throw new Error("A ball of a tail has its flame, and no film asked for it");
  // (The flame is never pressed flat with it.)
  c.scale(1 / wide, 1 / high);
  const tip = {
    at: {
      x: mix(TIP_AT.x * wide, OPEN.tip.x, opens),
      y: mix(TIP_AT.y * high, OPEN.tip.y, opens),
    },
    ...{ turn: 0, unit: 1 },
  };
  for (const which of ["glow", "end"] as const)
    // (It lands where the tail's own is, and as bright.)
    studio.tails.drawTipAlone(studio, p.id, tip, flame, which, opens);
  c.scale(wide, high);
  drawPeek(c, t, peek);
  c.restore();
}

const IN_THE_FUR = "#2b1210";
/** Where the fur parts for one eye, and how far it opens. */
const PEEK = { x: -17, y: -74, rx: 11, ry: 8.6, tilt: 0.16 } as const;
/**
 * One eye between two turns of the tail, `open` 0 to 1 (or more, in a stare):
 * it looks at the box, and blinks now and then. In the ball's own units, over
 * it.
 */
function drawPeek(c: CanvasRenderingContext2D, t: number, open: number) {
  if (open <= 0.02) return;
  const blink = Math.max(0, 1 - Math.abs(((t + 1.1) % 3.1) - 0.1) / 0.1);
  const stares = Math.max(0, open - 1);
  const lid = open * (1 - blink * 0.94 * (stares ? 0 : 1));
  c.save();
  c.translate(PEEK.x, PEEK.y);
  c.rotate(PEEK.tilt);
  c.beginPath();
  c.ellipse(0, 0, PEEK.rx * (1 + stares * 0.6), PEEK.ry * open, 0, 0, 7);
  c.fillStyle = IN_THE_FUR;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = dark;
  c.stroke();
  c.clip();
  c.beginPath();
  c.fillStyle = "#fffaf0";
  c.ellipse(-0.6, 0, 7.6 * (1 + stares), 7.4 * open, 0, 0, 7);
  c.fill();
  c.beginPath();
  c.ellipse(
    ...[-2.8 + Math.sin(t * 0.9) * 0.7, 0.6],
    ...([5 * (1 - stares * 0.5), 6 * (1 - stares * 0.5), 0, 0, 7] as const),
  );
  c.fillStyle = "#2a1512";
  c.fill();
  c.beginPath();
  c.arc(-4.6 + Math.sin(t * 0.9) * 0.7, -1.8, 1.7, 0, 7);
  c.fillStyle = "#fff";
  c.fill();
  // The dark comes over all of it: cut out along its lid instead, the white
  // would show as a hair round the pupil while it shuts.
  c.beginPath();
  c.ellipse(
    ...([0, 0] as const),
    ...([
      PEEK.rx * (1 + stares * 0.6) - 1,
      Math.max(0, PEEK.ry * open - 1),
    ] as const),
    ...([0, 0, Math.PI * 2] as const),
  );
  c.ellipse(-0.6, 0, 7.6 * (1 + stares), 7.4 * lid, 0, 0, Math.PI * 2);
  c.fillStyle = IN_THE_FUR;
  c.fill("evenodd");
  c.restore();
}
