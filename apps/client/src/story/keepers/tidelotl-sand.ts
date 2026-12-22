/**
 * Chapter 2's sea and sand (the phase "Nobody Leaves": docs/story/
 * chapter-2.md on claude/story-design, section 8): the seabed the tide
 * leaves dry over the Lagoon Court's floor, the reef line in foam, and the
 * fifth island the mosaic becomes. Painted once with the lagoon's other pieces when the arena is
 * made (raid-tidewyrm-art.ts, lagoonAtlas), in a story room only; each
 * frame only places and fades them.
 */
import type { Snapshot } from "@arena/shared";
import {
  NOBODY_LEAVES,
  seaLevel,
} from "../../../../../packages/shared/src/story/nobody-leaves";
import {
  circ,
  FLOOD,
  islandPieces,
  lagoonName,
  rad,
  rng,
} from "../../raid-lagoon-pieces";
import type { Ctx, MapPiece, PiecePool } from "../../raid-map-atlas";

const { island, mosaic, reefY } = NOBODY_LEAVES;
const TAU = Math.PI * 2;
/** How far the sand keeps from the walls, and over how much it thins out (px). */
const EDGE = 20;
const THINS = 34;
/** The mosaic lies bare in the middle: out to here, and all sand from here (px). */
const BARE = { inner: 78, outer: 128 };

/** Smooth noise, about -1 to 1, along a line or over the floor. */
const waver = (x: number, y = 0) =>
  0.5 * Math.sin(x * 0.011 + y * 0.017) +
  0.3 * Math.sin(x * 0.027 - y * 0.013 + 2) +
  0.2 * Math.sin(x * 0.061 + y * 0.041 + 5);

/** The sand's outline: the floor's with round corners, a little ragged. */
function sandEdge(c: Ctx) {
  const { w, h } = FLOOD;
  c.beginPath();
  for (let i = 0; i < 360; i++) {
    const a = (i / 360) * TAU,
      // a superellipse: nearly the floor's rectangle, its corners rounded
      round = (v: number) => Math.sign(v) * Math.abs(v) ** 0.16,
      ragged = EDGE + 9 * waver(i * 23);
    const x = w / 2 + round(Math.cos(a)) * (w / 2 - ragged),
      y = h / 2 + round(Math.sin(a)) * (h / 2 - ragged);
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.closePath();
}

/**
 * The ripples a tide leaves: long crests side by side, each lit above and
 * shaded below, that run on for a while and die out in the flat patches.
 */
function ripples(c: Ctx) {
  const { w, h } = FLOOD;
  // butt ends: the pieces of a crest are see-through and must not overlap
  c.lineCap = "butt";
  const step = 14;
  for (let row = 0; row * 17 < h + 80; row++) {
    const lie = (x: number) =>
      row * 17 - 40 + 26 * waver(x, row * 9) + 5 * Math.sin(x * 0.05 + row);
    for (let x = 0; x < w; x += step) {
      const y0 = lie(x),
        y1 = lie(x + step),
        deep = Math.min(
          1,
          Math.max(0, 0.55 + 1.3 * waver(x * 1.4 + 300, y0 * 2.6)),
        );
      if (deep < 0.05) continue;
      const crest = (dy: number, rgb: string, a: number, width: number) => {
        c.strokeStyle = `rgba(${rgb},${a * deep})`;
        c.lineWidth = width * (0.5 + 0.5 * deep);
        c.beginPath();
        c.moveTo(x, y0 + dy);
        c.lineTo(x + step, y1 + dy);
        c.stroke();
      };
      crest(3.4, "104,76,42", 0.2, 5);
      crest(0, "255,240,206", 0.24, 3.4);
    }
  }
}

/** A pool the tide forgot: still water in an uneven hollow, a damp rim, one shine. */
function pool(c: Ctx, x: number, y: number, rx: number, ry: number) {
  const shape = (grow: number) => {
    c.beginPath();
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU,
        r =
          grow *
          (1 + 0.11 * Math.sin(a * 2 + x) + 0.07 * Math.sin(a * 3 + x * 2));
      const px = x + Math.cos(a) * rx * r,
        py = y + Math.sin(a) * ry * r;
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.closePath();
  };
  for (const [grow, a] of [
    [1.3, 0.12],
    [1.18, 0.18],
    [1.08, 0.26],
  ]) {
    shape(grow);
    c.fillStyle = `rgba(92,66,36,${a})`;
    c.fill();
  }
  c.save();
  shape(1);
  c.clip();
  c.translate(x, y);
  c.scale(rx, ry);
  c.fillStyle = rad(c, 0.1, 0.15, 0.05, 1.25, [
    [0, "rgba(44,124,136,0.95)"],
    [0.6, "rgba(84,164,166,0.92)"],
    [1, "rgba(168,206,180,0.85)"],
  ]);
  c.fillRect(-2, -2, 4, 4);
  // The bank's shade on the side the sun comes from, and a thin sheet of sky.
  c.fillStyle = "rgba(24,70,80,0.28)";
  c.beginPath();
  c.ellipse(-0.1, -0.86, 1.2, 0.34, 0, 0, TAU);
  c.fill();
  c.fillStyle = "rgba(235,252,248,0.3)";
  c.beginPath();
  c.ellipse(0.25, 0.34, 0.5, 0.13, -0.08, 0, TAU);
  c.fill();
  c.restore();
}

/** A strand of weed left lying: a stem with a few flat blades. */
function weed(c: Ctx, x: number, y: number, a: number, long: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.lineCap = "round";
  for (const [dy, color] of [
    [2.5, "rgba(80,56,28,0.3)"],
    [0, "#4f7a4c"],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, dy);
    c.quadraticCurveTo(long * 0.5, dy - 12, long, dy + 3);
    c.stroke();
    c.lineWidth = 5;
    for (let i = 1; i < 5; i++) {
      const px = (long * i) / 5,
        side = i % 2 ? -1 : 1;
      c.beginPath();
      c.moveTo(px, dy - 5);
      c.lineTo(px + 11, dy - 5 + side * 10);
      c.stroke();
    }
  }
  c.restore();
}

/** A shell on its back, or a sea star, with its shadow to the lower right. */
function shell(c: Ctx, x: number, y: number, a: number, r: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const fan = (color: string, dx: number, dy: number) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(dx, dy + r * 0.7);
    c.arc(dx, dy, r, Math.PI * 0.95, Math.PI * 2.05);
    c.closePath();
    c.fill();
  };
  fan("rgba(80,56,28,0.32)", 2, 3);
  fan("#f3d9cf", 0, 0);
  c.strokeStyle = "rgba(190,120,110,0.75)";
  c.lineWidth = 1.6;
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(0, r * 0.6);
    c.lineTo(Math.sin(i * 0.5) * r * 0.86, -Math.cos(i * 0.5) * r * 0.86);
    c.stroke();
  }
  c.restore();
}
function seaStar(c: Ctx, x: number, y: number, a: number, r: number) {
  const star = (dx: number, dy: number, color: string) => {
    c.fillStyle = color;
    c.strokeStyle = color;
    c.lineJoin = "round";
    c.lineWidth = 4;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.42 : r,
        t = a + (i * TAU) / 10;
      const px = x + dx + Math.cos(t) * rr,
        py = y + dy + Math.sin(t) * rr;
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.closePath();
    c.fill();
    c.stroke();
  };
  star(2.5, 3.5, "rgba(80,56,28,0.35)");
  star(0, 0, "#dc7d58");
  c.fillStyle = "rgba(255,226,190,0.85)";
  for (let i = 0; i < 5; i++) {
    const t = a + (i * TAU) / 5;
    circ(c, x + Math.cos(t) * r * 0.5, y + Math.sin(t) * r * 0.5, 1.8);
    c.fill();
  }
}

/** Where what the sea forgot lies (floor px), clear of the islands and the reef line. */
const POOLS: [number, number, number, number][] = [
  [170, 410, 74, 30],
  [1370, 330, 60, 25],
  [610, 700, 66, 26],
  [1010, 728, 48, 19],
  [1376, 604, 50, 21],
  [262, 728, 54, 21],
];
const WEEDS: [number, number, number, number][] = [
  [300, 392, -0.3, 62],
  [1240, 452, 0.5, 56],
  [742, 742, 0.2, 66],
  [92, 610, -0.8, 54],
  [1330, 742, -0.4, 60],
];
const SHELLS: [number, number, number, number][] = [
  [560, 610, 0.4, 11],
  [1100, 330, -0.6, 10],
  [386, 690, -0.3, 12],
  [1290, 210, 0.8, 11],
  [930, 640, 0.2, 9],
];
const STARS: [number, number, number, number][] = [
  [120, 300, 0.5, 17],
  [1190, 690, 0.1, 16],
  [520, 470, 1.1, 14],
];

/** The whole floor as the tide leaves it. */
function drawSeabed(c: Ctx) {
  const rnd = rng(311),
    { w, h } = FLOOD;
  c.save();
  sandEdge(c);
  c.fillStyle = "#bd9c69";
  c.fill();
  c.clip();
  // Lighter where it has dried, darker where it is still wet.
  for (let i = 0; i < 46; i++) {
    const x = rnd() * w,
      y = rnd() * h,
      r = 70 + rnd() * 170,
      wet = rnd() < 0.5;
    c.save();
    c.translate(x, y);
    c.scale(1, 0.5);
    c.fillStyle = rad(c, 0, 0, 0, r, [
      [0, wet ? "rgba(122,102,72,0.34)" : "rgba(232,206,152,0.36)"],
      [1, wet ? "rgba(122,102,72,0)" : "rgba(232,206,152,0)"],
    ]);
    circ(c, 0, 0, r);
    c.fill();
    c.restore();
  }
  ripples(c);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = rnd() < 0.5 ? "rgba(90,66,36,0.22)" : "rgba(255,244,214,0.3)";
    circ(c, rnd() * w, rnd() * h, 0.8 + rnd() * 1.3);
    c.fill();
  }
  for (const p of POOLS) pool(c, ...p);
  for (const p of WEEDS) weed(c, ...p);
  for (const p of SHELLS) shell(c, ...p);
  for (const p of STARS) seaStar(c, ...p);
  // The mosaic lies bare: the sand thins out over it.
  c.globalCompositeOperation = "destination-out";
  // It thins out to nothing along the walls: no edge, no step.
  sandEdge(c);
  for (let k = 1; k <= 8; k++) {
    c.strokeStyle = "rgba(0,0,0,0.24)";
    c.lineWidth = (THINS * 2 * k) / 8;
    c.stroke();
  }
  const mx = mosaic.x - FLOOD.x,
    my = mosaic.y - FLOOD.y;
  c.fillStyle = rad(c, mx, my, BARE.inner, BARE.outer, [
    [0, "rgba(0,0,0,1)"],
    [0.5, "rgba(0,0,0,0.72)"],
    [1, "rgba(0,0,0,0)"],
  ]);
  circ(c, mx, my, BARE.outer);
  c.fill();
  c.restore();
}

/** The foot of a dune: the slope an island stands on once the sea is gone, and its shadow. */
function drawDuneFoot(c: Ctx, R: number) {
  c.save();
  c.translate(12, 16);
  c.fillStyle = rad(c, 0, 0, R * 0.8, R + 26, [
    [0, "rgba(74,50,22,0.55)"],
    [0.5, "rgba(74,50,22,0.26)"],
    [1, "rgba(74,50,22,0)"],
  ]);
  circ(c, 0, 0, R + 26);
  c.fill();
  c.restore();
  c.fillStyle = rad(c, 0, 0, R - 4, R + 18, [
    [0, "rgba(214,184,128,1)"],
    [0.4, "rgba(206,174,118,0.85)"],
    [1, "rgba(198,166,112,0)"],
  ]);
  circ(c, 0, 0, R + 18);
  c.fill();
}

/** The reef line: from wall to wall, in clumps of foam with gaps between (px). */
const REEF = { x: 58, w: 1484, h: 44, clump: 40, gap: 20 };
function drawReef(c: Ctx, foam: string) {
  const rnd = rng(57);
  for (let x = 12; x < REEF.w - REEF.clump; x += REEF.clump + REEF.gap) {
    const beads = Array.from({ length: 11 }, (_, i) => {
      const u = (i + rnd() * 0.7) / 11;
      return {
        x: x + u * REEF.clump,
        y: 4 * waver(x * 3) + (rnd() - 0.5) * 7,
        // fat in the middle of a clump, small at its ends
        r:
          2 + 4.2 * Math.sin(Math.PI * (0.12 + 0.76 * u)) * (0.7 + rnd() * 0.4),
      };
    });
    const each = (dx: number, dy: number, grow: number, color: string) => {
      c.fillStyle = color;
      for (const b of beads) {
        circ(c, b.x + dx, b.y + dy, b.r + grow);
        c.fill();
      }
    };
    each(1.5, 4, 0.8, "rgb(150,116,70)");
    each(0, 0, 0, foam);
    each(-0.8, -1.2, -2.2, "rgba(255,255,255,0.75)");
  }
}
const reefPiece = (name: string, foam: string): MapPiece => ({
  name,
  w: REEF.w,
  h: REEF.h,
  draw: (c) => drawReef(c, foam),
  ax: 0,
  ay: REEF.h / 2,
});

const SEABED = "seabed";
const FOAM_LINE = "reefFoam";
const RED_LINE = "reefRed";
const duneFoot = (R: number) => `duneFoot${R}`;

/** What chapter 2 adds to the lagoon's atlas, its islands of radius R. */
export const seabedPieces = (R: number): MapPiece[] => [
  {
    name: SEABED,
    w: FLOOD.w,
    h: FLOOD.h,
    draw: drawSeabed,
    ax: 0,
    ay: 0,
    res: 0.5,
  },
  reefPiece(FOAM_LINE, "#eefaf6"),
  // the raids' danger colour, as a raider's warning
  reefPiece(RED_LINE, "#ff4059"),
  ...[R, island.radius].map((r) => ({
    name: duneFoot(r),
    w: 2 * (r + 44),
    h: 2 * (r + 44),
    draw: (c: Ctx) => drawDuneFoot(c, r),
    res: 0.5,
  })),
  ...islandPieces(island.radius),
];

/** An island standing as a dune: its foot on the sand, `a` of the way dry. */
export const putDuneFoot = (
  L: PiecePool,
  at: { x: number; y: number; radius: number },
  a: number,
) => L.put(duneFoot(at.radius), at.x, at.y, { a });

const smooth = (p: number) => {
  const q = Math.max(0, Math.min(1, p));
  return q * q * (3 - 2 * q);
};
/** The water over the floor at its deepest while the tide moves. */
const TIDE_ALPHA = 0.85;
/** The swell's rows, and how fast they walk out north (px, px/s). */
const ROWS = { every: 116, speed: 150 };

/**
 * The sea on its way out or in and the sand it leaves, under the islands.
 * Reduce motion: the two cross-fade, and nothing walks.
 */
export function drawSeabedFrame(
  L: PiecePool,
  state: Snapshot,
  reduced: boolean,
) {
  const rescue = state.raid?.story?.rescue;
  if (!rescue) return;
  const level = seaLevel(rescue, state.time);
  L.put(SEABED, FLOOD.x, FLOOD.y, { a: 1 - level });
  // Water shows only while it moves: none before it starts, none once it's done.
  const moving = 4 * level * (1 - level);
  if (reduced || moving <= 0) return;
  L.put("flood", FLOOD.x, FLOOD.y, { a: TIDE_ALPHA * moving });
  L.put("flood", FLOOD.x, FLOOD.y, { a: TIDE_ALPHA * moving });
  const walked =
    Math.max(0, state.time - rescue.sea.at) *
    ROWS.speed *
    (rescue.sea.out ? -1 : 1);
  const off = ((walked % ROWS.every) + ROWS.every) % ROWS.every;
  for (let j = 0; j < 7; j++) {
    // A row fades in and out at the court's two ends.
    const y = 20 + off + j * ROWS.every;
    const ends = Math.sin((Math.PI * (j + off / ROWS.every)) / 7);
    L.put("swell", 60 + ((j * 67) % 90) - 90, y, { a: 0.7 * moving * ends });
  }
}

/** The king this near the reef line (px): it reddens. */
const NEAR = 150;

/**
 * The line of foam the bubbles must not cross: there while the sea is out,
 * redder the nearer the king drifts, and gone once it is home.
 */
export function drawReefLine(L: PiecePool, state: Snapshot, reduced: boolean) {
  const rescue = state.raid?.story?.rescue;
  if (!rescue) return;
  const { king, islandAt } = rescue;
  const over = islandAt === undefined ? 0 : (state.time - islandAt) / 0.6;
  const shown = (1 - seaLevel(rescue, state.time)) * (1 - smooth(over));
  const near = king ? smooth(1 - (king.y - reefY) / NEAR) : 0;
  const pulse = reduced ? 1 : 0.75 + 0.25 * Math.sin(state.time * 6);
  L.put(FOAM_LINE, REEF.x, reefY, { a: shown });
  L.put(RED_LINE, REEF.x, reefY, { a: shown * near * pulse });
}

/** The mosaic rising as a fifth island, growing till everyone fits. */
export function drawFifthIsland(
  L: PiecePool,
  state: Snapshot,
  reduced: boolean,
) {
  const since = state.raid?.story?.rescue?.islandAt;
  if (since === undefined) return;
  const p = smooth((state.time - since) / island.grows);
  if (p <= 0) return;
  const { x, y } = mosaic,
    R = island.radius,
    s = reduced ? 1 : 0.3 + 0.7 * p,
    // Foam and shallows only once there is water to make them.
    level = seaLevel(state.raid!.story!.rescue, state.time);
  L.put(duneFoot(R), x, y, { s, a: p * (1 - level) });
  L.put(lagoonName.base(R), x, y, { s, a: p * level });
  L.put(lagoonName.body(R), x, y, { s, a: Math.min(1, p * 2) });
  const lap = reduced ? 0 : Math.sin(state.time * 1.4) * 0.01;
  L.put(lagoonName.foamA(R), x, y, { s: s * (1 + lap), a: level });
  L.put(lagoonName.foamB(R), x, y, {
    s: s * (1 - lap),
    rot: 0.4,
    a: 0.6 * level,
  });
}
