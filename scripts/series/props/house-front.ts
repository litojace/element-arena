/**
 * Their home from outside, by the light of the next morning: a great old
 * trunk with the door of the night before at its foot, its porch, and the
 * round window over it. Painted with the story comic's brushes, in the units
 * of places/long-road-ground.ts.
 */
import { K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  rng,
  tone,
  trace,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import { paintProp, put } from "../engine/paint";
import { bump } from "../engine/time";
import { DOOR_SIZE, paintDoorFromRoad } from "./door-art";
import { paintTuft } from "./tuft";

/** The door's left side and its foot. */
const DOOR = { x: 172, foot: 1468 } as const;
const WINDOW = { x: 250, y: 930, r: 92 } as const;
/** The porch's roof: its eaves, and the ridge line over them. */
const EAVES = { from: 112, to: 512, y: 1140, ridge: 1062 } as const;
/** The deck and its near edge. */
const DECK = { from: 74, to: 510, back: 1462, front: 1500, lip: 13 } as const;
/** The roof's posts, one on each side of the way in; the rail goes from each
 *  out to the deck's end. */
const POSTS = [150, 434] as const;
const RAILS = [
  { from: 88, to: POSTS[0] },
  { from: POSTS[1], to: 496 },
] as const;
const RAIL_TOP = 1396;
/** Down from the deck before the door: each tread's middle line and front,
 *  and half as wide. */
const MIDDLE = DOOR.x + DOOR_SIZE.wide / 2;
const TREAD = { back: DECK.front + 11, front: 1525, riser: 11, half: 104 };

const wood = `stroke-linejoin="round" stroke-linecap="round"`;
function porchBehind() {
  const { x, foot } = DOOR,
    { wide, high } = DOOR_SIZE;
  return `<path d="M${x - 20} ${foot}V${foot - high - 18}H${x + wide + 20}V${foot}Z" fill="#7d5231" ${K} stroke-width="5" ${wood}/><path d="M${x - 14} ${foot - 4}V${foot - high - 12}H${x + wide + 12}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3.4"/>`;
}
function porchBefore() {
  const { from, to, back, front, lip } = DECK,
    { from: a, to: b, y, ridge } = EAVES;
  const boards = [0.28, 0.6]
    .map((k) => {
      const h = back + (front - back) * k,
        out = 10 * k;
      return `M${from + 10 - out} ${h}H${to - 10 + out}`;
    })
    .join("");
  const post = (x: number) =>
    `<rect x="${x - 9}" y="${y - 8}" width="18" height="${front - 8 - y}" fill="#8a5b37" ${K} stroke-width="4.4" ${wood}/><path d="M${x - 5} ${y}V${front - 20}" stroke="#ffe9c4" stroke-opacity=".35" stroke-width="3"/>`;
  const rows = 4,
    shingles = Array.from({ length: rows }, (_, row) => {
      const k0 = row / rows,
        k1 = (row + 1) / rows;
      const left = (k: number) => a + 44 * (1 - k),
        right = (k: number) => b - 44 * (1 - k),
        at = (k: number) => ridge + (y - ridge) * k;
      const n = 11 + row;
      return Array.from({ length: n }, (_, i) => {
        const x = (k: number, j: number) =>
          left(k) + ((right(k) - left(k)) * j) / n;
        const fill = ["#8f4b34", "#a4583b", "#9a5238", "#b06443"][
          (i * 7 + row * 5) % 4
        ];
        const drop = 7;
        return `<path d="M${x(k0, i)} ${at(k0)}L${x(k0, i + 1)} ${at(k0)}L${x(k1, i + 1)} ${at(k1)}Q${(x(k1, i) + x(k1, i + 1)) / 2} ${at(k1) + drop * 1.7} ${x(k1, i)} ${at(k1)}Z" fill="${fill}" ${K} stroke-width="2.6" stroke-linejoin="round"/>`;
      }).join("");
    })
      .reverse()
      .join("");
  const newel = (x: number) =>
    `<rect x="${x - 7}" y="${RAIL_TOP - 10}" width="14" height="${front - 8 - RAIL_TOP + 10}" fill="#8a5b37" ${K} stroke-width="4" ${wood}/><circle cx="${x}" cy="${RAIL_TOP - 15}" r="8.5" fill="#a9774a" ${K} stroke-width="3.6"/>`;
  const rail = ({ from: a, to: b }: (typeof RAILS)[number]) => {
    const bars = [1, 2]
      .map((i) => a + ((b - a) * i) / 3)
      .map(
        (x) =>
          `<rect x="${x - 5}" y="${RAIL_TOP + 8}" width="10" height="${front - 16 - RAIL_TOP}" fill="#7a4e30" ${K} stroke-width="3.6"/>`,
      )
      .join("");
    return `${bars}<path d="M${a} ${RAIL_TOP}H${b}V${RAIL_TOP + 13}H${a}Z" fill="#9c6c42" ${K} stroke-width="4.4" ${wood}/><path d="M${a + 10} ${RAIL_TOP + 4}H${b - 10}" stroke="#ffe9c4" stroke-opacity=".5" stroke-width="3"/>`;
  };
  const { half, riser } = TREAD,
    left = MIDDLE - half,
    right = MIDDLE + half;
  const step = `<path d="M${left + 5} ${TREAD.back}H${right - 5}L${right} ${TREAD.front}H${left}Z" fill="#b5834f" ${K} stroke-width="4" ${wood}/><path d="M${left + 12} ${TREAD.back + 5}H${right - 12}" stroke="#4a2a14" stroke-opacity=".35" stroke-width="6"/><path d="M${left} ${TREAD.front}H${right}V${TREAD.front + riser}H${left}Z" fill="#6b4427" ${K} stroke-width="4" ${wood}/>`;
  return `<path d="M${from + 10} ${back}H${to - 10}L${to} ${front}H${from}Z" fill="#a9774a" ${K} stroke-width="4.4" ${wood}/><path d="${boards}" ${K} stroke-width="2.6" stroke-opacity=".55"/><path d="M${from} ${front}H${to}V${front + lip}H${from}Z" fill="#6b4427" ${K} stroke-width="4.4" ${wood}/>
${step}${RAILS.map(rail).join("")}${newel(RAILS[0].from)}${newel(RAILS[1].to)}
${POSTS.map(post).join("")}
<path d="M${a + 44} ${ridge - 8}H${b - 44}L${b} ${y}H${a}Z" fill="#7a3f2c" ${K} stroke-width="5" ${wood}/>${shingles}<path d="M${a + 38} ${ridge - 9}H${b - 38}v13H${a + 38}Z" fill="#7d5231" ${K} stroke-width="4" ${wood}/>`;
}
/** The window of their one room, the morning sky in its panes. */
function windowArt() {
  const { x, y, r } = WINDOW;
  const bolts = Array.from({ length: 8 }, (_, i) => {
    const turn = (i / 8) * Math.PI * 2 + 0.4;
    return `<circle cx="${x + Math.cos(turn) * (r + 11)}" cy="${y + Math.sin(turn) * (r + 11)}" r="4" fill="#c79a63" ${K} stroke-width="2"/>`;
  }).join("");
  return `<defs><linearGradient id="panes" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#a9cfe6"/><stop offset=".6" stop-color="#cfe3e6"/><stop offset="1" stop-color="#f3dcb2"/></linearGradient></defs><circle cx="${x}" cy="${y}" r="${r + 23}" fill="#7d4a2c" ${K} stroke-width="5"/><path d="M${x - r - 12} ${y - 20}A${r + 14} ${r + 14} 0 0 1 ${x + 10} ${y - r - 14}" fill="none" stroke="#ffe0b0" stroke-opacity=".45" stroke-width="6" stroke-linecap="round"/>${bolts}<circle cx="${x}" cy="${y}" r="${r}" fill="url(#panes)" ${K} stroke-width="4.4"/><path d="M${x - 62} ${y + 20}L${x - 14} ${y - 62}M${x - 46} ${y + 44}L${x - 30} ${y + 18}" stroke="#fff" stroke-opacity=".6" stroke-width="9" stroke-linecap="round"/><path d="M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}" ${K} stroke-width="17"/><path d="M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}" stroke="#8a5533" stroke-width="10.5"/><circle cx="${x}" cy="${y}" r="13" fill="#8a5533" ${K} stroke-width="4"/>`;
}

/** The trunk's outline, from its left root round to its right one. */
const TRUNK: readonly (readonly [number, number])[] = [
  ...([
    [-190, 1560],
    [-110, 1500],
    [-84, 1380],
    [-70, 1180],
    [-60, 900],
    [-40, 640],
  ] as const),
  ...([
    [500, 640],
    [486, 900],
    [498, 1180],
    [514, 1350],
    [534, 1444],
    [556, 1484],
    [566, 1502],
  ] as const),
  // Along the ground: root, gap, root.
  ...([
    [552, 1512],
    [530, 1500],
    [500, 1486],
    [300, 1490],
    [104, 1488],
    [92, 1520],
    [66, 1552],
    [30, 1550],
    [12, 1510],
    [-8, 1494],
    [-30, 1520],
    [-60, 1566],
    [-120, 1580],
  ] as const),
];
/** The folds between its roots, from the ground up into the bark. */
type Spot = readonly [number, number];
const FOLDS: readonly (readonly [Spot, Spot, Spot])[] = [
  [
    [-4, 1500],
    [-2, 1440],
    [-22, 1380],
  ],
  [
    [96, 1500],
    [78, 1450],
    [86, 1390],
  ],
  [
    [552, 1494],
    [536, 1450],
    [506, 1392],
  ],
];
/** Grass that grows up against it. */
const TUFTS = [
  [-2, 1522, 30],
  [100, 1534, 26],
  [20, 1566, 24],
  [566, 1512, 24],
] as const;
function trunkPath(c: CanvasRenderingContext2D) {
  const at = (i: number) => TRUNK[(i + TRUNK.length) % TRUNK.length],
    half = (i: number) =>
      [(at(i)[0] + at(i + 1)[0]) / 2, (at(i)[1] + at(i + 1)[1]) / 2] as const;
  c.beginPath();
  c.moveTo(...half(-1));
  TRUNK.forEach((spot, i) => c.quadraticCurveTo(...spot, ...half(i)));
  c.closePath();
}
function drawTrunk(c: CanvasRenderingContext2D) {
  castShade(c, (s) => {
    s.beginPath();
    s.ellipse(620, 1486, 300, 26, 0, 0, 7);
    s.fill();
  });
  // Where it stands on the ground.
  for (const [x, y, wide] of [
    [36, 1540, 96],
    [548, 1508, 48],
    [MIDDLE, 1537, 122],
  ])
    castShade(c, (s) => {
      s.beginPath();
      s.ellipse(x, y, wide, 15, 0, 0, 7);
      s.fill();
    });
  trunkPath(c);
  c.fillStyle = css(VALE.bark);
  c.fill();
  trunkPath(c);
  grain(c, { x: -200, y: 620, w: 840, h: 940 }, 2, (x, y) => {
    // Round, lit from the left, its bark in long ridges.
    const across = clamp01((x + 80) / 590),
      ridges = fbm((x + 26 * Math.sin(y / 170)) / 15, y / 150, 4, 3),
      fine = fbm(x / 5, y / 26, 9, 2);
    const light = clamp01(
      1.02 - across * 1.05 + (ridges - 0.5) * 1.1 + (fine - 0.5) * 0.4,
    );
    const bark = mix(tone(VALE.bark, -0.28), tone(VALE.barkLit, 0.16), light);
    // Moss where the roots stay wet.
    const moss =
      clamp01((y - 1330) / 160) *
      clamp01((fbm(x / 34, y / 30, 21, 3) - 0.46) * 5);
    return [...mix(bark, VALE.moss, moss * 0.75), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
  trunkPath(c);
  ink(c, 4.6);
  for (const [foot, bend, top] of FOLDS) {
    c.beginPath();
    c.moveTo(...foot);
    c.quadraticCurveTo(...bend, ...top);
    ink(c, 3, 0.7);
  }
}
function drawTufts(c: CanvasRenderingContext2D) {
  const luck = rng(31);
  for (const [x, y, s] of TUFTS) paintTuft(c, x, y, s, luck);
}
/** The crown over it: heaps of leaves, the furthest first, each lit from the
 *  left and above and scalloped at its edge. [x, y, half as wide] */
const HEAPS = [
  [300, 40, 300],
  [470, 330, 170],
  [-30, 200, 300],
  [330, 300, 210],
  [510, 520, 130],
  [130, 400, 250],
  [-90, 560, 200],
  [400, 590, 160],
  [30, 640, 150],
  [230, 640, 150],
] as const;
function drawCrown(c: CanvasRenderingContext2D) {
  const luck = rng(12);
  HEAPS.forEach(([x, y, r], heap) => {
    const edges = Array.from({ length: 17 }, (_, i) => {
      const turn = (i / 17) * Math.PI * 2 + luck() * 0.22;
      return [
        x + Math.cos(turn) * r * 0.8,
        y + Math.sin(turn) * r * 0.74,
        r * (0.18 + luck() * 0.08),
      ] as const;
    });
    const leaves = (grow = 0) => {
      c.beginPath();
      c.ellipse(x, y, r * 0.84 + grow, r * 0.78 + grow, 0, 0, Math.PI * 2);
      for (const [ex, ey, er] of edges) {
        c.moveTo(ex + er + grow, ey);
        c.arc(ex, ey, er + grow, 0, Math.PI * 2);
      }
    };
    // Each throws a soft shade on the heap behind it.
    c.save();
    c.shadowColor = "rgba(28,44,20,.55)";
    c.shadowBlur = 26;
    c.shadowOffsetY = 12;
    leaves(3);
    c.fillStyle = "rgba(48,44,22,.85)";
    c.fill();
    c.restore();
    leaves();
    c.fillStyle = css(VALE.leafDeep);
    c.fill();
    leaves();
    grain(
      c,
      { x: x - r * 1.1, y: y - r * 1.05, w: r * 2.2, h: r * 2.1 },
      2,
      (tx, ty) => {
        const u = (tx - x) / r,
          v = (ty - y) / r;
        const clump = fbm(tx / 26, ty / 19, 31 + heap, 3) - 0.5,
          leaf = fbm(tx / 7, ty / 5, 33, 2) - 0.5;
        const light = clamp01(
          0.5 - u * 0.34 - v * 0.52 + clump * 1.05 + leaf * 0.55,
        );
        const col =
          light < 0.42
            ? mix(tone(VALE.leafDeep, -0.18), VALE.leaf, light / 0.42)
            : mix(VALE.leaf, VALE.leafLit, (light - 0.42) / 0.58);
        return [...col, 255] as [number, number, number, number];
      },
    );
  });
}

/** Where last night's rain still drips from the eaves: how far along, and
 *  how many seconds after the first one. */
const DRIPS = [
  ...([
    [0.08, 0],
    [0.31, 0.62],
    [0.47, 0.3],
    [0.68, 0.95],
    [0.93, 0.45],
  ] as const),
] as const;
const DRIP = { every: 1.25, hangs: 0.6, falls: 0.42 } as const;
export function drawDrips(c: CanvasRenderingContext2D, t: number) {
  const { from, to, y } = EAVES;
  for (const [along, late] of DRIPS) {
    const own = (t + 5 - late) % DRIP.every,
      x = from + (to - from) * along,
      lands = DECK.front + 6;
    const falls = Math.min(1, Math.max(0, (own - DRIP.hangs) / DRIP.falls)),
      at = y + 8 + (lands - y - 8) * falls * falls;
    c.save();
    c.fillStyle = "#e4f3fb";
    c.strokeStyle = "rgba(60,84,110,.75)";
    c.lineWidth = 1.6;
    if (falls < 1) {
      const size = 5.4 * Math.min(1, own / DRIP.hangs + 0.15);
      c.beginPath();
      c.ellipse(x, at, size * 0.72, size * (1 + 0.8 * falls), 0, 0, 7);
      c.fill();
      c.stroke();
    } else {
      const since = own - DRIP.hangs - DRIP.falls;
      c.globalAlpha = bump(since + 0.05, 0, 0.28);
      for (const side of [-1, 1]) {
        c.beginPath();
        c.arc(
          x + side * (4 + since * 60),
          lands - 8 - 12 * bump(since, 0, 0.23),
          2.6,
          0,
          7,
        );
        c.fill();
        c.stroke();
      }
    }
    c.restore();
  }
}

export async function paintHouseFront() {
  const [door, behind, before, pane] = await Promise.all([
    paintDoorFromRoad(),
    paintProp("porch, behind", thinInk(porchBehind()), 1.6),
    paintProp("porch, before", thinInk(porchBefore()), 1.6),
    paintProp("round window", thinInk(windowArt()), 1.6),
  ]);
  return (c: CanvasRenderingContext2D) => {
    drawTrunk(c);
    drawCrown(c);
    put(c, pane);
    put(c, behind);
    c.save();
    c.translate(DOOR.x, DOOR.foot - DOOR_SIZE.high);
    put(c, door);
    c.restore();
    // The porch's roof keeps the light off the door's head.
    const { x, foot } = DOOR,
      top = foot - DOOR_SIZE.high - 18;
    const shade = c.createLinearGradient(0, top, 0, top + 190);
    shade.addColorStop(0, "rgba(40,20,10,.5)");
    shade.addColorStop(1, "rgba(40,20,10,0)");
    c.fillStyle = shade;
    trace(c, [
      [x - 20, top],
      [x + DOOR_SIZE.wide + 20, top],
      [x + DOOR_SIZE.wide + 20, top + 190],
      [x - 20, top + 190],
    ]);
    c.fill();
    put(c, before);
    drawTufts(c);
  };
}
