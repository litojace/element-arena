/** Cindrake's skills, each as its fight draws it (skill-fx/cindrake). */
import { egg, sign } from "./emblems";
import type { Thing } from "./kit";
import {
  at,
  band,
  contact,
  far,
  glow,
  lin,
  path,
  sky,
  stroke,
  within,
  type Point,
} from "./paint";

/** Its fire (fire/tones.ts, FIRE) and its crust (cindrake/crust-slab.ts). */
const EDGE = "#6b1509",
  DEEP = "#d8391a",
  BODY = "#ff7a22",
  GOLD = "#ffc23c",
  PALE = "#fff0b0";
const CRUST = { lit: "#a8705a", body: "#7a4a3a", side: "#4a261d" },
  CRUST_EDGE = "#2f120c";

/** Under its volcano: dark red, the light orange where the fire is. */
const cavern = (x = 14, y = 4, strength = 0.55, light = "#ff8a3c") =>
  sky(["#7c2b22", "#4c1717", "#23090f"], light, x, y, strength);
const rocks = (d: string, top: string, foot: string) =>
  far(`M-2 66V${d}V66Z`, top, foot);

/** Fire in its three tones, each one lying in the last. */
export const blaze = (body: string, gold: string, pale: string, deep = "") =>
  path(
    body,
    lin([BODY, "#f8601d", DEEP]),
    `stroke="${EDGE}" stroke-width="1.8" stroke-linejoin="round"`,
  ) +
  (deep && path(deep, DEEP)) +
  path(gold, GOLD) +
  path(pale, PALE);
/** A flame, 16 wide and 30 tall, its foot at (0, 0). */
export const lick = (x: number, y: number, turn: number, scale: number) =>
  at(
    x,
    y,
    turn,
    scale,
    blaze(
      "M0 1C-7 1 -9.500 -5 -7.500 -11C-6.500 -14 -5 -15 -4.500 -18C-2.500 -17 -2 -15 -2 -13.500C1 -18 .5 -24 -1.500 -30C5 -26 8 -19 7.500 -14C7.300 -11 8.500 -9.500 8.500 -7C8.500 -2 5 1 0 1Z",
      "M0 0C-4.500 0 -6 -4 -4.500 -8C-3.800 -9.500 -3.500 -10 -3.200 -11.500C-1.500 -10.500 -1 -9.500 -.8 -8.500C1.500 -12 2.500 -16 2 -20C5.500 -15 5 -11 5 -8.500C6 -4 4 0 0 0Z",
      "M.3 -.8C-2.300 -.8 -3 -3.200 -2 -5.500C-.5 -5 .8 -7 1.500 -10C3.500 -7 3.500 -.8 .3 -.8Z",
    ),
  );

/** The sweep of Cinder Snap: its middle, and how far out its crust runs. */
const SWEEP = { x: 26, y: 40, out: 20 };
const onSweep = (turn: number, out = SWEEP.out) => {
  const a = (turn * Math.PI) / 180;
  return [SWEEP.x + Math.cos(a) * out, SWEEP.y + Math.sin(a) * out] as const;
};
/** Its band of crust, a point at both ends, `share` of its width. */
const crescent = (share: number) =>
  band(
    Array.from({ length: 15 }, (_, i): Point => {
      const k = i / 14;
      return [
        ...onSweep(-158 + 226 * k),
        (0.8 + 11.5 * Math.sin(Math.PI * k) ** 0.7) * share,
      ];
    }),
  );
/** A tongue of fire with a round tip, blown along the sweep, up from (0, 0). */
const TONGUE = blaze(
  "M-6.500 3C-7.500 -4 -4.500 -10 1.500 -14.500C4 -16.300 6.800 -14.200 5.800 -11.500C4.500 -7.500 7 -3 6.500 3Z",
  "M-4.300 3C-5 -3 -2.500 -7.500 1.800 -11C3.300 -12.200 4.600 -11 4 -9.400C2.800 -6 4.600 -2 4.300 3Z",
  "M-2.200 3C-2.500 -1.500 -1 -4.500 1.200 -6.500C2.200 -7.300 2.800 -6.500 2.500 -5.500C1.800 -3 2.400 0 2.200 3Z",
);
/** Its six tongues: where on the sweep (degrees), and how big. */
const TONGUES = [
  [-131, 0.6],
  [-104, 0.82],
  [-73, 1],
  [-38, 1.04],
  [-6, 0.86],
  [21, 0.58],
] as const;
/** An ember come loose. */
const loose = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${BODY}" stroke="${EDGE}" stroke-width="1.3"/><circle cx="${x - r * 0.15}" cy="${y - r * 0.15}" r="${r * 0.5}" fill="${PALE}"/>`;

/** The newt in its leap to the right: a round head with its blunt snout, its
 * body stretched long, its legs tucked under it, a thick tail straight out. */
const LEAPING_NEWT =
  egg(15, -3.5, 10.8, 9.4) +
  egg(21.5, 0.5, 6, 4.8) +
  egg(0, 1, 13.5, 6.8, -4) +
  egg(9.5, 9, 5.4, 2.7, 28) +
  egg(-6.5, 8, 6.2, 3, -24) +
  egg(-1.5, 10.2, 4, 2.3, 12) +
  "M-6 7C-14 9 -24 7 -31 3C-24 -1 -16 -4 -6 -5Z";
/** The flame on its head, blown back along it. */
const CREST =
  at(13, -9, -52, 1, lick(0, 0, 0, 1)) + at(4, -4, -74, 0.72, lick(0, 0, 0, 1));

/** The breath of Crest Flare: a point at its root, wide at its torn edge. */
const ROOT = { x: 5, y: 59 };
const FLARE =
  "M5 59C12 49 16 37 14 26C12 17 8 11 3 6C15 7 23 11 26 18C28 13 28 7 25 0C37 4 45 12 45 21C49 19 52 15 53 10C61 20 61 31 53 37C57 38 61 37 65 34C65 45 58 52 48 52C51 55 55 57 60 57C49 63 38 60 28 56C20 53 12 54 5 59Z";
/** It once more round its root, for the hotter fire inside. */
const fromRoot = (tone: string) =>
  at(-ROOT.x, -ROOT.y, 0, 1, path(FLARE, tone));

/** The fire off its tail, streaming down +y from (0, 0) to a point. */
const FIRE_TAIL = blaze(
  "M0 -5C7 -5 9 2 8 8C7.500 12 9.500 13 9 18C7 17 6 16 5 15C5 21 3 27 -2 33C-2 28 -3 25 -5 22C-5 25 -6 27 -8 28C-8 22 -7 19 -8 14C-9 8 -8 -5 0 -5Z",
  "M0 -3C5 -3 6 3 5 8C4 13 3 18 -.5 23C-1 18 -4 15 -5 11C-6 5 -4 -3 0 -3Z",
  "M0 -2C3 -2 3.500 3 2.500 6C2 10 1 12 -.5 15C-1 12 -3 9 -3 6C-3 2 -3 -2 0 -2Z",
);

/** The court's crust in plates round one in the middle, seen from above the
 * near edge; the fire is in what is left between them. */
const FLAT = 0.66;
type Corner = readonly [far: number, turn: number];
const INNER: Corner[] = [
  [13, 12],
  [10, 78],
  [14, 128],
  [10, 190],
  [13, 238],
  [11, 310],
];
const plates = [
  INNER,
  ...INNER.map((corner, i): Corner[] => {
    const next = INNER[(i + 1) % 6]!,
      [from, to] = [corner[1], next[1] + (i === 5 ? 360 : 0)];
    return [
      corner,
      ...[0, 0.3, 0.68, 1].map((k, n): Corner => [
        [27, 29.5, 27.5, 28][(n + i) % 4]!,
        from + (to - from) * k,
      ]),
      next,
    ];
  }),
].map((corners) => {
  const points = corners.map(([d, turn]) => {
      const a = (turn * Math.PI) / 180;
      return { x: 32 + Math.cos(a) * d, y: 36 + Math.sin(a) * d * FLAT };
    }),
    middle = (key: "x" | "y") =>
      points.reduce((sum, p) => sum + p[key], 0) / points.length,
    [x, y] = [middle("x"), middle("y")];
  // Each has drawn back from its neighbors.
  return `M${points
    .map((p) => {
      const [dx, dy] = [x - p.x, y - p.y],
        long = Math.hypot(dx, dy) / 3.3;
      return `${(p.x + dx / long).toFixed(1)} ${(p.y + dy / long).toFixed(1)}`;
    })
    .join("L")}Z`;
});
/** One plate, as thick as a paving stone. */
const plate = (d: string) =>
  path(
    d,
    CRUST.side,
    `stroke="${CRUST_EDGE}" stroke-width="1.6" stroke-linejoin="round" transform="translate(0 2.4)"`,
  ) +
  path(
    d,
    lin([CRUST.lit, CRUST.body]),
    `stroke="${CRUST_EDGE}" stroke-width="1" stroke-linejoin="round"`,
  );

/** The floor it melts, gold at its edge. */
const LAVA =
  `<ellipse cx="32" cy="52" rx="25" ry="8.500" fill="${GOLD}" stroke="${EDGE}" stroke-width="1.8"/>` +
  `<ellipse cx="32" cy="52" rx="22" ry="6.800" fill="${lin([BODY, DEEP])}"/>`;
/** The tornado of its fight: wide above and narrow over its foot, tongues of
 * fire torn off both its sides and its rim. */
const TORNADO_EDGE =
  "M19 53C22.500 50 24.500 47 24 43C19.500 43 15.500 40 13.500 34.500C16.500 36.800 19.500 37 21.500 34.800" +
  "C15 34 9 29.500 6 21.500C9.500 25 13.500 25.500 16 23.200C10.500 20.500 6.500 15 6.500 7.500C9 11.500 12 13 14.800 12" +
  "C14 8.500 15 5.500 18.500 2.500C18.500 6.500 20.500 9 23.800 9C24 5 26.500 2 31 0C30 4 32 7.500 35.800 8C36.800 5 39.500 3 44 2.500" +
  "C42 6 43 9.500 46.300 11C50 10 53.500 8 56.500 4C57.500 12 54.500 18.500 49 22C52.500 22.500 56 21 59 17C58.500 26 52.500 32.500 44.500 34" +
  "C47.500 35.200 50.500 34.500 53.500 32C51.500 38.500 46.500 42.500 40.500 43C40 47 42 50.500 46 53C41 57.500 24 57.500 19 53Z";
/** Its middle and half its width at a height of the tile. */
const stormAt = (y: number) => {
  const up = Math.min(1, Math.max(0, (46 - y) / 36));
  return { x: 32 + 0.6 * Math.sin(y / 7), half: 8 + 14.5 * up ** 1.25 };
};
/** Fire that turns over its front: from `from` to `to` of its width (-1 its
 * left side, 1 its right), rising so far, broadest soon after it comes round, then thinning to a point. */
const turn = (
  [y, from, to, climbs, width]: readonly [
    number,
    number,
    number,
    number,
    number,
  ],
  color: string,
  share = 1,
) => {
  const middle = (from + to) / 2,
    reach = ((to - from) / 2) * (0.84 + 0.16 * share);
  return path(
    band(
      Array.from({ length: 15 }, (_, i): Point => {
        const k = i / 14,
          u = middle + reach * (2 * k - 1),
          { x, half } = stormAt(y),
          // It sags over the front, as a ring seen from above does.
          sag = Math.sqrt(Math.max(0, 1 - u * u)) * half * 0.26;
        return [
          x + u * half,
          y + sag - climbs * ((u + 1) / 2),
          width * share * Math.sin(Math.PI * k ** 0.55) ** 0.9,
        ];
      }),
    ),
    color,
  );
};
/** Its turns, low to high: none as broad as the next. */
const TURNS = [
  [51, -1.1, 0.8, 3.5, 3],
  [44.5, -1.2, 1, 7, 4.2],
  [36.5, -1.1, 0.72, 6.5, 3],
  [28.5, -1.15, 1, 9, 6],
  [20, -1.1, 0.66, 6, 3.4],
  [11.5, -1.15, 1, 8, 6.6],
] as const;
const TORNADO =
  path(TORNADO_EDGE, BODY) +
  within(
    TORNADO_EDGE,
    // Away from the light it burns darker.
    path("M60 0C54 14 46 24 41 33C37 40 37 48 39 60H66V0Z", DEEP) +
      TURNS.map((t) =>
        turn([t[0] + 2, t[1], t[2], t[3], t[4] * 1.1], DEEP),
      ).join("") +
      TURNS.map((t) => turn(t, GOLD)).join("") +
      TURNS.map((t) =>
        turn([t[0] - 0.2, t[1], t[2] - 0.16, t[3], t[4]], PALE, 0.5),
      ).join(""),
  ) +
  stroke(TORNADO_EDGE, EDGE, 1.9);

export const CINDRAKE: Record<string, Thing> = {
  // One curved sweep of crust, tongues of fire along its outer edge.
  "Cinder Snap": {
    el: "fire",
    scene: () =>
      cavern(36, 26, 0.7) +
      rocks("50Q12 44 22 50T44 49T66 47", "#6a2620", "#2a0c10") +
      rocks("58Q16 53 32 57T66 55", "#431517", "#1a070b"),
    draw: () =>
      glow(34, 30, 28, BODY, 0.45) +
      TONGUES.map(([turn, size]) => {
        const [x, y] = onSweep(turn, SWEEP.out + 3 * size);
        return at(x, y, turn + 90, `${size * 1.15} ${size}`, TONGUE);
      }).join("") +
      path(
        crescent(1),
        lin([CRUST.lit, CRUST.body, CRUST.side], [0.2, 0, 0.7, 1]),
        `stroke="${CRUST_EDGE}" stroke-width="1.8" stroke-linejoin="round"`,
      ) +
      path(crescent(0.26), BODY) +
      loose(8.5, 43, 2.2) +
      loose(15, 51, 1.6) +
      loose(22, 40, 1.4),
  },
  // The flame of its crest, thrown: a fan of fire from a point, its far edge
  // torn into tongues.
  "Crest Flare": {
    el: "fire",
    scene: () =>
      cavern(48, 14, 0.7) +
      rocks("44L10 34L20 42L30 36L44 47L66 40", "#6a2420", "#2a0c10") +
      rocks("57Q20 50 40 55T66 53", "#431517", "#1a070b"),
    draw: () =>
      glow(36, 28, 30, BODY, 0.45) +
      at(
        4.5,
        4.5,
        0,
        0.86,
        path(
          FLARE,
          lin([BODY, "#f8601d", DEEP]),
          `stroke="${EDGE}" stroke-width="2" stroke-linejoin="round"`,
        ) +
          at(ROOT.x, ROOT.y, 0, 0.74, fromRoot(GOLD)) +
          at(ROOT.x, ROOT.y, 0, 0.44, fromRoot(PALE)),
      ),
  },
  // The newt in its leap, fire streaming off its tail.
  "Magma Leap": {
    el: "fire",
    scene: () =>
      cavern(50, 8, 0.6) +
      rocks("40L8 30L14 40L24 46L44 47L54 36L66 42", "#672420", "#2a0c10") +
      `<ellipse cx="30" cy="58" rx="34" ry="7" fill="${lin(["#ff9a3c", "#e2491c"])}" opacity=".75"/>`,
    draw: () =>
      glow(14, 46, 20, BODY, 0.5) +
      at(11.5, 49, 56, 0.44, FIRE_TAIL) +
      loose(27, 53, 2.3) +
      loose(34.5, 49.5, 1.6) +
      loose(36, 56, 1.3) +
      at(
        34,
        31,
        -34,
        0.94,
        CREST +
          sign(
            LEAPING_NEWT,
            lin(["#fff6d0", "#ffe49a@50", "#ffc05c"], [0, 0, 0.3, 1]),
            EDGE,
          ),
      ),
  },
  // The floor in plates of crust, the fire up between them.
  "Heat Cracks": {
    el: "fire",
    scene: () =>
      cavern(32, 12, 0.5) +
      far(
        "M-2 -2H66V10L60 20L55 9L46 14L42 6L30 9L24 5L17 17L11 8L4 22L-2 12Z",
        "#310d12",
        "#5c1f1d",
      ) +
      rocks("40Q30 34 66 40", "#5e211d", "#1f080c"),
    draw: () =>
      contact(32, 54, 30, 8) +
      glow(32, 36, 32, BODY, 0.6, 24) +
      `<ellipse cx="32" cy="37" rx="26" ry="${26 * FLAT}" fill="${BODY}"/>` +
      `<ellipse cx="32" cy="37" rx="19" ry="${19 * FLAT}" fill="${GOLD}"/>` +
      plates.map(plate).join("") +
      lick(21, 31, 0, 0.72) +
      lick(47, 40, 0, 0.84),
  },
  // The tornado of fire, wide above and narrow over the floor it melts.
  "Sunfire Pillar": {
    el: "fire",
    scene: () =>
      cavern(32, 4, 0.9, "#ffb04a") +
      rocks("52L12 34L18 34L30 52H40L50 40L55 40L66 50", "#6a2620", "#2a0c10"),
    draw: () => glow(32, 30, 30, BODY, 0.55, 40) + LAVA + TORNADO,
  },
};
