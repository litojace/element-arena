import { PEN, type Ctx } from "./kit";

/**
 * What flies off the corgi: earth from under its paws as it digs, and drops
 * as it shakes itself dry. In its own units, from its feet, facing right.
 */
const EARTH = { dark: "#4a2f1e", mid: "#7a5233", light: "#a87a4f" },
  WATER = { body: "#bfe9ff", line: "#3f86ad" };
/** Where its forepaws dig. */
const HOLE = 15;

interface Throw {
  /** From here, this way (units a second), and how big. */
  from: readonly [number, number];
  vx: number;
  vy: number;
  r: number;
}
const FALL = 150;
/** A bit's place `age` seconds after it was thrown; on the ground it lies. */
function at(o: Throw, age: number): [number, number] {
  return [
    o.from[0] + o.vx * age,
    Math.min(0, o.from[1] + o.vy * age + (FALL * age * age) / 2),
  ];
}
/** A number from 0 to 1, the same each time for the same bit. */
const odd = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** The patch it has opened (`open`, 0 to 1): under the dog, on the grass. */
export function drawHole(g: Ctx, open: number) {
  if (open <= 0.02) return;
  g.save();
  g.globalAlpha *= Math.min(1, open * 1.6);
  const w = 4 + 4.6 * open;
  // A low heap thrown up behind it, and the hole's near lip in the light.
  g.fillStyle = EARTH.light;
  g.beginPath();
  g.ellipse(HOLE - 0.4, 0.5, w + 1.6, 2.9, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = EARTH.mid;
  g.beginPath();
  g.ellipse(HOLE, 0.1, w + 0.5, 2.3, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = EARTH.dark;
  g.beginPath();
  g.ellipse(HOLE + 0.3, -0.4, w - 0.9, 1.5, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Bits thrown one after another for as long as it goes on (`k`). */
function stream(
  g: Ctx,
  t: number,
  k: number,
  o: {
    n: number;
    lives: number;
    thrown: (i: number, round: number) => Throw;
    bit: (r: number, i: number) => void;
  },
) {
  if (k <= 0.02) return;
  for (let i = 0; i < o.n; i++) {
    const clock = t / o.lives + i / o.n,
      round = Math.floor(clock),
      age = (clock - round) * o.lives,
      b = o.thrown(i, round),
      [x, y] = at(b, age),
      part = age / o.lives;
    g.save();
    g.globalAlpha *= k * Math.min(1, part * 9, (1 - part) * 3.4);
    g.translate(x, y);
    g.rotate(part * 5 + i);
    o.bit(b.r, i);
    g.restore();
  }
}

/** Clods going out behind it, low, between its hind legs and past them. */
export function drawClods(g: Ctx, t: number, k: number, few: boolean) {
  stream(g, t, k, {
    n: few ? 4 : 9,
    lives: 0.62,
    thrown: (i, round) => ({
      from: [HOLE - 2, -1],
      vx: -52 - odd(i, round) * 62,
      vy: -30 - odd(i + 9, round) * 30,
      r: 1 + odd(i + 3, round) * 1,
    }),
    bit: (r, i) => {
      g.fillStyle = i % 3 ? EARTH.mid : EARTH.light;
      g.strokeStyle = EARTH.dark;
      g.lineWidth = PEN * 0.7;
      g.beginPath();
      g.moveTo(-r, 0.2 * r);
      g.lineTo(-0.3 * r, -0.9 * r);
      g.lineTo(0.9 * r, -0.4 * r);
      g.lineTo(0.7 * r, 0.8 * r);
      g.closePath();
      g.fill();
      g.stroke();
    },
  });
}

/** Drops off its coat, out to both sides. */
export function drawDrops(g: Ctx, t: number, k: number, few: boolean) {
  stream(g, t, k, {
    n: few ? 6 : 14,
    lives: 0.5,
    thrown: (i, round) => {
      const side = i % 2 ? 1 : -1;
      return {
        from: [side * (5 + odd(i, round) * 9), -20 - odd(i + 5, round) * 8],
        vx: side * (26 + odd(i + 2, round) * 40),
        vy: -44 - odd(i + 7, round) * 34,
        r: 0.9 + odd(i + 4, round) * 0.7,
      };
    },
    bit: (r) => {
      g.fillStyle = WATER.body;
      g.strokeStyle = WATER.line;
      g.lineWidth = PEN * 0.5;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    },
  });
}
