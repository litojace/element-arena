/**
 * The rod in your hands and the line to the fish: the Plaza's brown wood
 * rod with its cork grip and dark reel (plaza-rod-art.ts), close
 * up. The grip runs down out of the picture to where you hold it; the reel
 * hangs under it just above your hands; the line runs from the reel through
 * the rings under the rod to its tip. It bends with the tension.
 */
import type { FightView } from "../plaza-fishing";
import { mouthOf, roundSnout, type FishSpot } from "./fish-pose";
import { mix, tackleScale, type Scene, wrap } from "./scene";
import { drawRings } from "../water/moves";
import { bothTones, depthAt, flatAt } from "../water/fight-water";
import { waterLook } from "../water/look";

type G = CanvasRenderingContext2D;
interface Pt {
  x: number;
  y: number;
}
/** Where the parts sit along the rod: 0 the butt, 1 the tip. */
const SEAT = { from: 0.27, reel: 0.325, to: 0.375 } as const;
const FOREGRIP_END = 0.44;
const RINGS = [0.53, 0.65, 0.76, 0.85, 0.925] as const;
/** The rod's half width at its butt and its tip. */
const BUTT = 7.4,
  TIP = 1.1;

/** Night takes the light off the tackle, as it does off the scene. */
const dusk = (c: string, night: number) => mix(c, "#101c44", night * 0.42);

/** The rod's curve for this tension: a point and its left-hand side at u. */
function curve(v: FightView, s: Scene) {
  const { w, h } = s,
    bend = v.tension,
    b: Pt = { x: w * 0.74, y: h + 40 },
    c: Pt = { x: w * 0.63, y: h * (0.55 - bend * 0.05) + bend * 30 },
    t: Pt = { x: w * (0.55 + bend * 0.03), y: h * (0.3 + bend * 0.18) },
    q = tackleScale(s);
  const at = (u: number): Pt => ({
    x: (1 - u) ** 2 * b.x + 2 * u * (1 - u) * c.x + u * u * t.x,
    y: (1 - u) ** 2 * b.y + 2 * u * (1 - u) * c.y + u * u * t.y,
  });
  /** Across the rod at u, toward its underside (the water's side). */
  const under = (u: number): Pt => {
    const dx = 2 * (1 - u) * (c.x - b.x) + 2 * u * (t.x - c.x),
      dy = 2 * (1 - u) * (c.y - b.y) + 2 * u * (t.y - c.y),
      L = Math.hypot(dx, dy) || 1;
    return { x: dy / L, y: -dx / L };
  };
  return {
    at,
    under,
    half: (u: number) => (BUTT + (TIP - BUTT) * u ** 0.8) * q,
    q,
  };
}
type Curve = ReturnType<typeof curve>;

/** The strip of the rod from u0 to u1, between two offsets across it. */
function strip(
  g: G,
  r: Curve,
  u0: number,
  u1: number,
  a: number,
  b: number,
  extra = 0,
) {
  const n = Math.max(2, Math.ceil((u1 - u0) * 30));
  g.beginPath();
  for (const [side, back] of [
    [a, false],
    [b, true],
  ] as const)
    for (let i = 0; i <= n; i++) {
      const u = u0 + ((u1 - u0) * (back ? n - i : i)) / n,
        p = r.at(u),
        o = r.under(u),
        d = side * (r.half(u) + extra * r.q);
      g.lineTo(p.x + o.x * d, p.y + o.y * d);
    }
  g.closePath();
}
/** A round length of the rod: its colour, shaded under, lit on top, inked. */
function turned(
  g: G,
  r: Curve,
  u0: number,
  u1: number,
  col: string,
  night: number,
  extra = 0,
) {
  strip(g, r, u0, u1, -1, 1, extra);
  g.fillStyle = dusk(col, night);
  g.fill();
  strip(g, r, u0, u1, 0.25, 1, extra);
  g.fillStyle = "rgba(40,20,10,.34)";
  g.fill();
  strip(g, r, u0, u1, -0.62, -0.22, extra);
  g.fillStyle = `rgba(255,240,208,${0.42 - night * 0.2})`;
  g.fill();
  strip(g, r, u0, u1, -1, 1, extra);
  g.strokeStyle = "rgba(44,26,16,.9)";
  g.lineWidth = 1.2 * r.q;
  g.lineJoin = "round";
  g.stroke();
}

/** Whether the line comes to it from behind: it faces away from the rod. */
export const lineBehind = (v: FightView, f: FishSpot, s: Scene) =>
  (curve(v, s).at(1).x - f.x) * f.dir < 0;

/** How the line looks now: taut, slack, or red as it nears snapping. */
function lineState(v: FightView) {
  return {
    hot: v.strain > 0 || v.tension >= 0.93,
    slack: v.tension < v.lo,
  };
}
/** Stroke a run of the line; `path` lays it out, `dy` lower. */
function strokeLine(g: G, v: FightView, s: Scene, path: (dy: number) => void) {
  const { hot, slack } = lineState(v),
    a0 = g.globalAlpha;
  g.lineCap = "round";
  // A dark edge under it, so it reads over the bright bank and glints.
  g.strokeStyle = "rgba(6,34,56,.55)";
  g.lineWidth = (hot ? 3.6 : 2.8) * (0.7 + s.h / 1300);
  path(0.6);
  g.stroke();
  g.strokeStyle = hot ? "#ff786e" : "#ffffff";
  g.globalAlpha = a0 * (slack ? 0.75 : 1);
  g.lineWidth = (hot ? 2 : 1.4) * (0.7 + s.h / 1300);
  path(0);
  g.stroke();
  g.globalAlpha = a0;
}

/** The line's last bit, over the fish: from its brow round to its mouth. */
export function drawLineEnd(g: G, v: FightView, f: FishSpot, s: Scene) {
  const { brow, bend } = roundSnout(f),
    m = mouthOf(f);
  strokeLine(g, v, s, (dy) => {
    g.beginPath();
    g.moveTo(brow.x, brow.y + dy);
    g.quadraticCurveTo(bend.x, bend.y + dy, m.x, m.y + dy);
  });
}

/** The line, from the tip to the fish's mouth (to its brow, from behind):
 * slack it sags, tight it hums, near snapping it goes red. */
export function drawLine(
  g: G,
  v: FightView,
  f: FishSpot,
  s: Scene,
  clock: number,
  behind = false,
) {
  const tip = curve(v, s).at(1),
    m = behind ? roundSnout(f).brow : mouthOf(f),
    { hot, slack } = lineState(v),
    hum = hot && !s.calm ? Math.sin(clock * 90) * 2.5 : 0;
  strokeLine(g, v, s, (dy) => {
    g.beginPath();
    g.moveTo(tip.x, tip.y + dy);
    if (slack)
      g.quadraticCurveTo(
        (tip.x + m.x) / 2,
        Math.max(tip.y, m.y) + 50 + dy,
        m.x,
        m.y + dy,
      );
    else
      g.quadraticCurveTo(
        (tip.x + m.x) / 2 + hum,
        (tip.y + m.y) / 2 + hum + dy,
        m.x,
        m.y + dy,
      );
  });
  // Where it cuts the water: rings, one leaving after another.
  if (waterLook() !== "now") {
    if (f.foam < 1)
      for (const lag of s.low ? [0] : [0, 0.5])
        bothTones(g, s.night, (tone) =>
          drawRings(
            g,
            tone,
            m.x,
            m.y,
            4 * f.s,
            30 * f.s,
            flatAt(depthAt(m.y, s.h)) * 1.3,
            wrap(clock * (s.calm ? 0.25 : 0.7) + lag),
            1 - f.foam,
          ),
        );
    return;
  }
  if (!s.low && f.foam <= 0) {
    g.strokeStyle = "rgba(244,252,255,.65)";
    g.lineWidth = 1.1;
    g.beginPath();
    g.ellipse(m.x, m.y, 8 * f.s + Math.sin(clock * 8) * 2, 3 * f.s, 0, 0, 7);
    g.stroke();
  }
}

/** The rod, its rings and its reel; the reel's spool wears `tier`. */
export function drawRod(
  g: G,
  v: FightView,
  s: Scene,
  clock: number,
  tier: string,
) {
  const r = curve(v, s),
    { night } = s,
    { q } = r;
  /** A point `d` px under the rod at u. */
  const below = (u: number, d: number): Pt => {
    const p = r.at(u),
      o = r.under(u),
      k = r.half(u) + d * q;
    return { x: p.x + o.x * k, y: p.y + o.y * k };
  };
  reel(g, r, v, clock, tier, night, below(SEAT.reel, 21));
  // The blank: brown wood, a darker band of thread at each ring.
  turned(g, r, FOREGRIP_END - 0.02, 1, "#8a5630", night);
  for (const u of RINGS)
    turned(g, r, u - 0.011, u + 0.011, "#a8322c", night, 0.3);
  // The line under it, reel to tip, through the rings.
  g.strokeStyle = "rgba(255,255,255,.85)";
  g.lineWidth = 0.9 * q;
  g.beginPath();
  const from = below(SEAT.reel + 0.03, 12);
  g.moveTo(from.x, from.y);
  for (const u of RINGS) {
    const p = below(u, 4.4 * (1.25 - u));
    g.lineTo(p.x, p.y);
  }
  const tip = r.at(1);
  g.lineTo(tip.x, tip.y);
  g.stroke();
  for (const u of RINGS) {
    const size = 4.6 * (1.3 - u) * q,
      p = below(u, 4.4 * (1.25 - u)),
      o = r.under(u),
      turn = Math.atan2(o.y, o.x);
    for (const [col, lw] of [
      ["rgba(44,26,16,.9)", 2.5],
      [dusk("#e4e8f0", night), 1.3],
    ] as const) {
      g.strokeStyle = col;
      g.lineWidth = lw * q;
      g.beginPath();
      g.ellipse(p.x, p.y, size, size * 0.72, turn, 0, 7);
      g.stroke();
    }
  }
  // The seat's dark metal with a bright ring either end; the cork.
  turned(g, r, SEAT.from, SEAT.to, "#4c4550", night, 0.4);
  for (const u of [SEAT.from + 0.008, SEAT.to - 0.008])
    turned(g, r, u - 0.007, u + 0.007, "#d9b25a", night, 1.4);
  for (const [u0, u1] of [
    [0, SEAT.from],
    [SEAT.to, FOREGRIP_END],
  ] as const) {
    turned(g, r, u0, u1, "#d3a269", night, 2.4);
    cork(g, r, u0, u1);
  }
}

/** Cork: its glued rings and dark pits, the same every frame. */
function cork(g: G, r: Curve, u0: number, u1: number) {
  g.strokeStyle = "rgba(112,70,36,.55)";
  g.lineWidth = 1 * r.q;
  g.beginPath();
  const n = Math.round((u1 - u0) / 0.032);
  for (let i = 1; i < n; i++) {
    const u = u0 + ((u1 - u0) * i) / n,
      p = r.at(u),
      o = r.under(u),
      k = r.half(u) + 1.6 * r.q;
    g.moveTo(p.x - o.x * k, p.y - o.y * k);
    g.lineTo(p.x + o.x * k, p.y + o.y * k);
  }
  g.stroke();
  g.fillStyle = "rgba(92,54,28,.6)";
  for (let i = 0; i < n * 3; i++) {
    const u = u0 + (u1 - u0) * ((i * 0.618 + 0.1) % 1),
      p = r.at(u),
      o = r.under(u),
      k = (((i * 0.7549 + 0.3) % 1) * 1.4 - 0.7) * r.half(u);
    g.beginPath();
    g.ellipse(p.x + o.x * k, p.y + o.y * k, 1.3 * r.q, 0.7 * r.q, i, 0, 7);
    g.fill();
  }
}

/** The reel hanging at `at` on its foot: a dark rim, a drilled plate, the
 * spool in the fish's tier, the crank turning as you hold. */
function reel(
  g: G,
  r: Curve,
  v: FightView,
  clock: number,
  tier: string,
  night: number,
  at: Pt,
) {
  const { q } = r,
    R = 21;
  const foot = r.at(SEAT.reel);
  g.strokeStyle = "rgba(44,26,16,.95)";
  g.lineWidth = 9.5 * q;
  g.lineCap = "butt";
  g.beginPath();
  g.moveTo(foot.x, foot.y);
  g.lineTo(at.x, at.y);
  g.stroke();
  g.strokeStyle = dusk("#6d6570", night);
  g.lineWidth = 7 * q;
  g.stroke();
  g.save();
  g.translate(at.x, at.y);
  g.scale(q, q);
  const disc = (rad: number, fill: string | CanvasGradient, line = 1.2) => {
    g.beginPath();
    g.arc(0, 0, rad, 0, 7);
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = "rgba(44,26,16,.9)";
    g.lineWidth = line;
    g.stroke();
  };
  const metal = g.createLinearGradient(R * 0.7, -R * 0.7, -R * 0.7, R * 0.7);
  metal.addColorStop(0, dusk("#b9b0b4", night));
  metal.addColorStop(0.45, dusk("#6f6670", night));
  metal.addColorStop(1, dusk("#3c3540", night));
  disc(R, metal, 1.5);
  // The spool of line, wound, in the tier's colour.
  const wound = g.createLinearGradient(R * 0.5, -R * 0.5, -R * 0.5, R * 0.5);
  wound.addColorStop(0, mix(tier, "#ffffff", 0.45));
  wound.addColorStop(0.5, tier);
  wound.addColorStop(1, mix(tier, "#2a1610", 0.3));
  disc(R - 4.5, wound);
  g.strokeStyle = "rgba(44,26,16,.28)";
  g.lineWidth = 0.8;
  for (const rad of [8.5, 10.7, 12.9]) {
    g.beginPath();
    g.arc(0, 0, rad, 0, 7);
    g.stroke();
  }
  // It turns as you hold, and runs back as line goes out.
  const turn = v.holding ? clock * 12 : -clock * (v.tension < v.lo ? 1 : 4);
  g.save();
  g.rotate(turn);
  // The crank: a counterweight one end, a wooden knob the other.
  g.beginPath();
  g.roundRect(-10, -2.7, 28, 5.4, 2.7);
  g.fillStyle = dusk("#e6e2dc", night);
  g.fill();
  g.strokeStyle = "rgba(44,26,16,.9)";
  g.lineWidth = 1.1;
  g.stroke();
  g.translate(16.5, 0);
  disc(5.2, dusk("#c23f34", night));
  g.restore();
  // Knob and hub shine stay where the light is, whatever turns.
  g.fillStyle = "rgba(255,255,255,.6)";
  g.beginPath();
  g.arc(Math.cos(turn) * 16.5 + 1.4, Math.sin(turn) * 16.5 - 1.6, 1.4, 0, 7);
  g.fill();
  disc(4.2, metal, 1);
  g.strokeStyle = "rgba(255,250,235,.7)";
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(0, 0, R - 2, -1.25, -0.2);
  g.stroke();
  g.restore();
}
