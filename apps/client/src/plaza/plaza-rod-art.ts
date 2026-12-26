/**
 * The fishing rod an angler holds in the Plaza (plaza-fishing.ts): a wooden
 * blank with its grain, red thread at the line's guides, a cork grip and a
 * small round reel with a crank. The same tackle as the fight's close-up
 * (fight/rod.ts), at the size it has in the world.
 *
 * Drawn from the paw that holds it (0, 0) out to the tip along +x, the reel's
 * side down (+y); the caller turns and mirrors it. One rod a frame: a few
 * dozen small fills, no gradients made anew and no glow.
 */
type G = CanvasRenderingContext2D;

const INK = "#2c1a10";
/** The outline past the wood (world px): a champion's own line at this size. */
const EDGE = 0.7;
/** Along the rod (px from the paw): the cork, the reel's seat, the guides. */
const CORK_END = 8,
  SEAT = { from: 8, to: 17 },
  REEL = { drop: 6.4, r: 4.1 },
  GUIDES = [33, 49, 62, 72, 79];

export interface RodShape {
  /** Paw to tip, and how far the grip reaches back past the paw (px). */
  length: number;
  butt: number;
  /** How far it bends under a fish: 0 straight, 1 the most. */
  bend: number;
  /** The reel's crank (radians). */
  crank: number;
  /** The line runs through the guides (it is out). */
  line: boolean;
}

/** The rod's middle at `x` px along it: a curve that ends at the tip. */
function curve({ length: L, bend }: RodShape) {
  // Bent, its middle lifts as the tip is pulled down.
  const cx = L * 0.5 + L * 0.05 * bend,
    cy = -L * 0.234 * bend;
  return (x: number) => {
    if (x <= 0) {
      // The grip runs straight on, the way the rod leaves the paw.
      const k = Math.hypot(cx, cy);
      return { x: (x * cx) / k, y: (x * cy) / k, nx: -cy / k, ny: cx / k };
    }
    const u = Math.min(1, x / L),
      dx = 2 * (1 - u) * cx + 2 * u * (L - cx),
      dy = 2 * (1 - u) * cy - 2 * u * cy,
      k = Math.hypot(dx, dy) || 1;
    return {
      x: 2 * u * (1 - u) * cx + u * u * L,
      y: 2 * u * (1 - u) * cy,
      // Its underside.
      nx: -dy / k,
      ny: dx / k,
    };
  };
}

export function drawRodArt(g: G, rod: RodShape) {
  const at = curve(rod),
    L = rod.length;
  /** Half its thickness at x: the blank thins to the tip. */
  const half = (x: number) => 1.75 - 1.2 * Math.max(0, x / L) ** 0.8;
  /** A strip along it, between two offsets across it. */
  const strip = (
    x0: number,
    x1: number,
    a: (x: number) => number,
    b: (x: number) => number,
    fill: string,
  ) => {
    const n = Math.max(1, Math.ceil((x1 - x0) / 7));
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n,
        p = at(x);
      g.lineTo(p.x + p.nx * a(x), p.y + p.ny * a(x));
    }
    for (let i = n; i >= 0; i--) {
      const x = x0 + ((x1 - x0) * i) / n,
        p = at(x);
      g.lineTo(p.x + p.nx * b(x), p.y + p.ny * b(x));
    }
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  /** A round length: inked, its colour, shaded below and lit on top. */
  const turned = (
    x0: number,
    x1: number,
    r: (x: number) => number,
    colour: string,
  ) => {
    strip(
      x0 - EDGE,
      x1 + EDGE,
      (x) => -r(x) - EDGE,
      (x) => r(x) + EDGE,
      INK,
    );
    strip(
      x0,
      x1,
      (x) => -r(x),
      (x) => r(x),
      colour,
    );
    strip(
      x0,
      x1,
      (x) => r(x) * 0.25,
      (x) => r(x),
      "rgba(46,22,10,.36)",
    );
    strip(
      x0,
      x1,
      (x) => -r(x) * 0.72,
      (x) => -r(x) * 0.2,
      "rgba(255,238,204,.5)",
    );
  };

  g.lineCap = "round";
  g.lineJoin = "round";
  // The reel hangs under its seat, whichever way the rod bends there.
  const seat = at((SEAT.from + SEAT.to) / 2),
    turn = Math.atan2(-seat.nx, seat.ny),
    spool = {
      x: seat.x + seat.nx * REEL.drop,
      y: seat.y + seat.ny * REEL.drop,
    };
  g.save();
  g.translate(seat.x, seat.y);
  g.rotate(turn);
  drawReel(g, rod.crank);
  g.restore();
  // The blank: brown wood and two long streaks of its grain.
  turned(SEAT.to, L, half, "#8a5630");
  for (const [from, to, off] of [
    [20, 45, 0.05],
    [38, 66, 0.4],
  ])
    strip(
      from,
      to,
      (x) => half(x) * off - 0.14,
      (x) => half(x) * off + 0.14,
      "rgba(66,34,14,.7)",
    );
  // The line's guides: rings under the rod, bound with red thread.
  const eye = (x: number) => {
    const p = at(x),
      drop = half(x) + 1.7 - x / 90;
    return { x: p.x + p.nx * drop, y: p.y + p.ny * drop, r: 1.75 - x / 90 };
  };
  if (rod.line) {
    g.strokeStyle = "rgba(255,255,255,.85)";
    g.lineWidth = 0.55;
    g.beginPath();
    g.moveTo(
      spool.x + (seat.ny - seat.nx) * 2.4,
      spool.y - (seat.nx + seat.ny) * 2.4,
    );
    for (const x of GUIDES) {
      const e = eye(x);
      g.lineTo(e.x, e.y);
    }
    const tip = at(L);
    g.lineTo(tip.x, tip.y);
    g.stroke();
  }
  for (const x of GUIDES) {
    const e = eye(x);
    for (const [colour, width] of [
      [INK, 1.3],
      ["#e4e8f0", 0.6],
    ] as const) {
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      g.arc(e.x, e.y, e.r, 0, 7);
      g.stroke();
    }
    strip(
      x - 1.5,
      x + 1.5,
      (u) => -half(u) - 0.25,
      (u) => half(u) + 0.25,
      "#b8362e",
    );
  }
  // The reel's seat: dark metal, a brass ring at each end.
  turned(SEAT.from, SEAT.to, () => 1.9, "#5a525e");
  for (const x of [SEAT.from + 0.6, SEAT.to - 0.6])
    turned(x - 0.55, x + 0.55, () => 2.25, "#dcb45c");
  // The cork, its glued rings, and a dark cap on the butt.
  const cork = (x: number) => 2.35 + 0.25 * Math.cos(x * 0.28);
  turned(-rod.butt, CORK_END, cork, "#dcae74");
  g.strokeStyle = "rgba(112,66,30,.75)";
  g.lineWidth = 0.4;
  g.beginPath();
  for (let x = 3 - rod.butt; x < CORK_END - 1; x += 2.9) {
    const p = at(x);
    g.moveTo(p.x - p.nx * 2.2, p.y - p.ny * 2.2);
    g.lineTo(p.x + p.nx * 2.2, p.y + p.ny * 2.2);
  }
  g.stroke();
  turned(-rod.butt, 1.6 - rod.butt, () => 2.5, "#5b3620");
}

/** The reel, hanging on its foot under the seat's middle (0, 0). */
function drawReel(g: G, crank: number) {
  const { drop: y, r } = REEL,
    x = 0;
  for (const [colour, width] of [
    [INK, 3.2],
    ["#8d8592", 1.8],
  ] as const) {
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x, 1);
    g.lineTo(x, y);
    g.stroke();
  }
  const disc = (cx: number, cy: number, rad: number, colour: string) => {
    g.beginPath();
    g.arc(cx, cy, rad, 0, 7);
    g.fillStyle = colour;
    g.fill();
  };
  // Its rim, lit from above and shaded below, and the wound line in it.
  disc(x, y, r + EDGE, INK);
  disc(x, y, r, "#77707e");
  g.lineWidth = 0.8;
  for (const [from, to, colour] of [
    [3.5, 5.6, "#d9d3da"],
    [0.4, 2.5, "#443d4a"],
  ] as const) {
    g.strokeStyle = colour;
    g.beginPath();
    g.arc(x, y, r - 0.5, from, to);
    g.stroke();
  }
  disc(x, y, 2.75, INK);
  disc(x, y, 2.35, "#efe3c4");
  g.strokeStyle = "rgba(120,84,44,.7)";
  g.lineWidth = 0.3;
  g.beginPath();
  g.arc(x, y, 1.7, 0, 7);
  g.stroke();
  // The crank and its red knob.
  const kx = x + Math.cos(crank) * 4.6,
    ky = y + Math.sin(crank) * 4.6;
  for (const [colour, width] of [
    [INK, 2],
    ["#e6e2dc", 0.9],
  ] as const) {
    g.strokeStyle = colour;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(kx, ky);
    g.stroke();
  }
  disc(kx, ky, 1.95, INK);
  disc(kx, ky, 1.35, "#c23f34");
  disc(kx - 0.4, ky - 0.45, 0.45, "rgba(255,255,255,.75)");
}
