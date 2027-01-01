/** What comes out of the flour sack: thin jets where its stitches jump, then its
 *  cloth in uneven scraps. The flour itself is flour-burst.ts. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";

/** Where a stitch gives, from the sack's foot in cm, which way the flour
 *  shoots, in degrees from up, and how late. */
const STITCHES = [
  { x: 47, up: 34, way: 82, late: 0 },
  { x: -50, up: 58, way: -78, late: 0.09 },
  { x: 42, up: 72, way: 58, late: 0.18 },
  { x: -40, up: 26, way: -104, late: 0.24 },
] as const;
const CM = 0.01;
/** `age` seconds since the first of them jumped. */
export function drawStitchJets(c: Pen, lens: Lens, foot: Place, age: number) {
  for (const [i, { x, up, way, late }] of STITCHES.entries()) {
    const own = age - late;
    if (own <= 0) continue;
    const at = lands(lens, {
        ...foot,
        x: foot.x + x * CM,
        up: foot.up + up * CM,
      }),
      long = at.size * 0.42 * ease(own, 0, 0.12),
      luck = rng(500 + i);
    c.save();
    c.translate(at.x, at.y);
    c.rotate((way * Math.PI) / 180);
    for (let n = 0; n < 16; n++) {
      const k = (luck() + own * (3 + luck())) % 1,
        r = at.size * (0.012 + 0.05 * k);
      c.globalAlpha = 0.9 * (1 - k) * ease(own, 0, 0.05);
      c.fillStyle = n % 3 ? "#fffdf8" : "#eadfd4";
      c.beginPath();
      c.arc((luck() - 0.5) * long * 0.5 * k, -long * k, r, 0, 7);
      c.fill();
    }
    // The two ends of the thread that held there.
    c.globalAlpha = 1;
    Object.assign(c, { strokeStyle: "#6b4a26", lineCap: "round" });
    c.lineWidth = Math.max(1.5, at.size * 0.007);
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(side * at.size * 0.022, 0);
      c.quadraticCurveTo(
        ...([side * at.size * 0.05, -at.size * 0.03] as const),
        ...([side * at.size * 0.03, -at.size * 0.07] as const),
      );
      c.stroke();
    }
    c.restore();
  }
}
/** How thick their edge is, in pixels. */
const THREAD = 5;
/** Torn pieces of burlap, no two alike, one unit wide: a corner with its hem, a
 *  long strip, a wedge, a rag. */
const SCRAPS = {
  corner: [
    ...([-0.42, -0.36, 0.1, -0.44, 0.46, -0.2, 0.3, -0.02] as const),
    ...([0.38, 0.22, 0.12, 0.16, 0, 0.4, -0.18, 0.2, -0.34, 0.3] as const),
  ],
  strip: [
    ...([-0.7, -0.08, -0.3, -0.16, 0.2, -0.06, 0.72, -0.14] as const),
    ...([0.6, 0.04, 0.24, 0.12, -0.1, 0.06, -0.52, 0.15] as const),
  ],
  wedge: [
    ...([-0.3, -0.34, 0.02, -0.2, 0.4, -0.28, 0.16, 0.06] as const),
    ...([0.08, 0.42, -0.08, 0.1] as const),
  ],
  rag: [
    ...([-0.22, -0.4, 0.12, -0.3, 0.2, -0.04, 0.42, 0.1] as const),
    ...([0.18, 0.2, 0.1, 0.46, -0.12, 0.28, -0.36, 0.32] as const),
    ...([-0.24, 0.04, -0.4, -0.12] as const),
  ],
} as const;
type Scrap = keyof typeof SCRAPS;
/** One of them, a unit of it `size` pixels. */
function scrap(c: Pen, of: Scrap, size: number, lit: boolean) {
  const around = SCRAPS[of];
  c.beginPath();
  for (let i = 0; i < around.length; i += 2)
    c.lineTo(around[i] * size, around[i + 1] * size);
  c.closePath();
  Object.assign(c, { lineJoin: "round", strokeStyle: "#5a3d20" });
  c.fillStyle = lit ? "#e3c795" : "#b08a58";
  c.fill();
  c.lineWidth = THREAD;
  c.stroke();
  c.save();
  c.clip();
  Object.assign(c, { strokeStyle: "#8f6a3e", lineWidth: THREAD * 0.6 });
  c.globalAlpha *= 0.6;
  c.beginPath();
  for (let i = -5; i <= 5; i++) {
    c.moveTo(-size, i * 0.15 * size);
    c.lineTo(size, (i * 0.15 + 0.06) * size);
    c.moveTo(i * 0.15 * size, -size);
    c.lineTo((i * 0.15 - 0.06) * size, size);
  }
  c.stroke();
  c.restore();
}
/** How each flies, in units a second, and how big it is, in units: all to
 *  different heights and at different speeds, so that no two make a pair. */
const FLY: readonly {
  of: Scrap;
  from: number;
  x: number;
  y: number;
  up: number;
  spins: number;
  starts: number;
  big: number;
}[] = [
  {
    of: "corner",
    from: -0.2,
    x: -2.6,
    y: 1.7,
    up: 1.5,
    spins: -5,
    starts: 0.4,
    big: 0.4,
  },
  {
    of: "strip",
    from: 0.1,
    x: 0.5,
    y: 1.3,
    up: 5.4,
    spins: 6,
    starts: 1.1,
    big: 0.3,
  },
  {
    of: "rag",
    from: 0.25,
    x: 3,
    y: 2.2,
    up: 3.2,
    spins: 4,
    starts: 2.2,
    big: 0.27,
  },
  {
    of: "wedge",
    from: -0.12,
    x: -1.2,
    y: 1.1,
    up: 4,
    spins: 9,
    starts: 0.2,
    big: 0.17,
  },
  {
    of: "strip",
    from: 0.2,
    x: 1.9,
    y: 0.9,
    up: 0.7,
    spins: -8,
    starts: 2.7,
    big: 0.16,
  },
  {
    of: "wedge",
    from: 0.3,
    x: 1.7,
    y: 0.6,
    up: 5,
    spins: -7,
    starts: 3.6,
    big: 0.12,
  },
];
/** `age` seconds after it burst: they fly out before the white. */
export function drawScraps(c: Pen, lens: Lens, from: Place, age: number) {
  if (age <= 0.03) return;
  for (const { of, from: aside, x, y, up, spins, starts, big } of FLY) {
    const at = lands(lens, {
        x: from.x + aside + x * age,
        y: from.y + y * age,
        up: from.up + up * age - 2.6 * age ** 2,
      }),
      turned = Math.cos(age * spins * 1.4);
    c.save();
    c.translate(at.x, at.y);
    c.rotate(starts + age * spins);
    // (It tumbles: seen thinner, then from its other side.)
    c.scale(1, 0.35 + 0.65 * Math.abs(turned));
    scrap(c, of, at.size * big, turned > 0);
    c.restore();
  }
}
