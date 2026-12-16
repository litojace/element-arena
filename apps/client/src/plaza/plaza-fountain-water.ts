/*
 * The wishing fountain's moving parts (owner, 6 Dec: the water should flow
 * and spray in a lively, natural way, and the gem on top looked like a flat
 * sheet of paper as it turned). The stonework stays baked
 * (plaza-fountain-art.ts); this draws, each frame, round it:
 *
 * - the basin's water: coins on the bottom, slow swell lines, rings;
 * - the falls: each bowl spills over its whole lip in thin streams, a pale
 *   sheet between them, glints sliding down, splash rings and foam where
 *   they land. The far half falls behind the stone (drawn before the tiers),
 *   the near half in front of it (after);
 * - the jet: a column out of the top bowl that rises and falls on two
 *   unrelated beats, so it never repeats visibly, with a crown of arcs
 *   falling back into the bowl, beads of water running down them, spray and
 *   a soft mist;
 * - the gem: a slender double point cut in facets,
 *   seen from above as the whole Plaza is, turned in 3D, lit from the top
 *   left and cycling through the rainbow, so its faces brighten and darken as it turns and a highlight
 *   runs across them. It never shows an edge, as a card would.
 *
 * Graphics Low keeps the water flowing (fewer streams, no beads, spray,
 * mist or glints). Reduce motion draws one calm, still moment: the same
 * fountain with time held, the gem at three quarters.
 */
import { GFX } from "../hub-art/gfx";
import { waterOf } from "./plaza-fountain-art";
import { riseThenThin } from "../animation/fade-curves";

/** The lower bowl and the top bowl (fountainTiers): lip height and radii. */
export const BOWLS = [
  { by: -56, rx: 64, ry: 30 },
  { by: -108, rx: 34, ry: 16 },
] as const;
/** Where the gem floats, above the fountain's centre. */
export const GEM_Y = -196;

type Opts = {
  low: boolean;
  reduced: boolean;
  /** Sun glints on the basin (by day). */
  glints: boolean;
};
type Basin = { rx: number; ry: number; wall: number };

/** The time the water runs at: held still for Reduce motion. */
export const fountainTime = (time: number, reduced: boolean) =>
  reduced ? 2.4 : time;

/** A repeatable number in 0–1 for a stream or a drop. */
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** A point on the quadratic from p through c to q, at s. */
const quad = (p: number[], c: number[], q: number[], s: number) => {
  const u = 1 - s;
  return [
    u * u * p[0] + 2 * u * s * c[0] + s * s * q[0],
    u * u * p[1] + 2 * u * s * c[1] + s * s * q[1],
  ];
};

/**
 * One bowl's spill: for each stream, where it leaves the lip, the bend it
 * makes as it leaves, and where it lands on the water below.
 */
function spill(
  bowl: (typeof BOWLS)[number],
  land: { y: number; r: number; k: number },
  a: number,
) {
  const ca = Math.cos(a),
    sa = Math.sin(a);
  const p = [ca * (bowl.rx - 1), bowl.by + sa * (bowl.ry - 0.5)];
  const c = [ca * (bowl.rx + 9), bowl.by + sa * bowl.ry + 7];
  const q = [ca * land.r, land.y + sa * land.r * land.k];
  return { p, c, q };
}
/** Below the lower bowl: the basin's water; below the top bowl: the lower bowl's. */
const landOf = (i: number, F: Basin) => {
  const w = waterOf(F);
  return i === 0
    ? { y: w.dy, r: 80, k: w.ry / w.rx }
    : { y: BOWLS[0].by + 1, r: 47, k: (BOWLS[0].ry - 4.5) / (BOWLS[0].rx - 7) };
};

/** The streams over one bowl's lip, on the near side or the far side. */
function falls(
  g: CanvasRenderingContext2D,
  F: Basin,
  i: number,
  near: boolean,
  t: number,
  o: Opts,
) {
  const bowl = BOWLS[i],
    land = landOf(i, F);
  // The top bowl's far streams would cross its own body: only the near
  // half and the sides fall from it.
  const a0 = near ? (i ? -0.25 : 0) : Math.PI,
    a1 = near ? (i ? Math.PI + 0.25 : Math.PI) : Math.PI * 2;
  const n = Math.round((o.low ? 7 : 13) * (i ? 0.75 : 1) * (near ? 1 : 0.7));
  const streams = [];
  for (let k = 0; k < n; k++) {
    const a = a0 + ((k + 0.5 + (hash(k + i * 31) - 0.5) * 0.5) / n) * (a1 - a0);
    streams.push({ a, k, ...spill(bowl, land, a) });
  }
  // The sheet: pale water between the streams, lip to landing.
  g.fillStyle = near ? "rgba(205,240,255,.2)" : "rgba(205,240,255,.14)";
  g.beginPath();
  const steps = 16;
  for (let s = 0; s <= steps; s++) {
    const { p } = spill(bowl, land, a0 + (s / steps) * (a1 - a0));
    s ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
  }
  for (let s = steps; s >= 0; s--) {
    const { q } = spill(bowl, land, a0 + (s / steps) * (a1 - a0));
    g.lineTo(q[0], q[1]);
  }
  g.closePath();
  g.fill();
  // The streams themselves.
  g.lineCap = "round";
  g.strokeStyle = near ? "rgba(222,248,255,.62)" : "rgba(222,248,255,.42)";
  g.lineWidth = i ? 1.5 : 1.9;
  g.beginPath();
  for (const s of streams) {
    g.moveTo(s.p[0], s.p[1]);
    g.quadraticCurveTo(s.c[0], s.c[1], s.q[0], s.q[1]);
  }
  g.stroke();
  if (!near) return;
  // Glints sliding down each stream, each at its own speed.
  g.strokeStyle = "rgba(255,255,255,.9)";
  g.lineWidth = i ? 1 : 1.3;
  for (const s of streams) {
    const h = hash(s.k * 7 + i * 13);
    g.setLineDash([5 + h * 4, 16 + h * 10]);
    g.lineDashOffset = -(t * (46 + h * 30) + h * 40);
    g.beginPath();
    g.moveTo(s.p[0], s.p[1]);
    g.quadraticCurveTo(s.c[0], s.c[1], s.q[0], s.q[1]);
    g.stroke();
  }
  g.setLineDash([]);
  // Where they land: a fleck of foam, and rings spreading on the water.
  g.fillStyle = "rgba(255,255,255,.42)";
  g.beginPath();
  for (const s of streams)
    g.ellipse(s.q[0], s.q[1], i ? 2.6 : 3.6, i ? 1 : 1.4, 0, 0, 7);
  g.fill();
  g.lineWidth = 1.1;
  for (const s of streams) {
    const h = hash(s.k * 3 + i * 5 + 1),
      ring = (t * (0.9 + h * 0.7) + h) % 1;
    g.strokeStyle = `rgba(255,255,255,${0.5 * riseThenThin(ring)})`;
    g.beginPath();
    g.ellipse(
      s.q[0],
      s.q[1],
      2 + ring * (i ? 6 : 9),
      0.8 + ring * (i ? 2.4 : 3.6),
      0,
      0,
      7,
    );
    g.stroke();
  }
}

/** The basin's water under the falls: coins, swell, rings, glints. */
function basinWater(g: CanvasRenderingContext2D, F: Basin, t: number, o: Opts) {
  const w = waterOf(F);
  g.save();
  g.beginPath();
  g.ellipse(0, w.dy, w.rx, w.ry, 0, 0, 7);
  g.clip();
  // Coins on the bottom, a few catching the light in turn.
  for (let k = 0; k < 16; k++) {
    const a = k * 2.399,
      r = 0.42 + ((k * 37) % 50) / 100,
      cx = Math.cos(a) * 96 * r,
      cy = 2 + Math.sin(a) * 50 * r;
    const tw = o.low ? 0 : Math.max(0, Math.sin(t * 2.2 + k * 5.3));
    g.fillStyle = "rgba(160,110,20,.55)";
    g.beginPath();
    g.ellipse(cx, cy, 4.2, 2.4, 0, 0, 7);
    g.fill();
    g.fillStyle = `rgba(255,${214 + tw * 30},${91 + tw * 120},${0.55 + tw * 0.45})`;
    g.beginPath();
    g.ellipse(cx - 0.5, cy - 0.6, 3.4, 1.9, 0, 0, 7);
    g.fill();
  }
  // A slow swell: soft lines drifting on two beats.
  g.strokeStyle = "rgba(255,255,255,.26)";
  g.lineWidth = 1.4;
  for (let i = 0; i < 8; i++) {
    const yy = w.dy - w.ry + 12 + i * 15,
      ph = t * (0.9 + (i % 3) * 0.23) + i * 1.7;
    g.beginPath();
    for (let xx = -w.rx; xx <= w.rx; xx += 9)
      g.lineTo(
        xx,
        yy +
          Math.sin(xx * 0.045 + ph) * 2 +
          Math.sin(xx * 0.11 - ph * 0.6) * 0.8,
      );
    g.stroke();
  }
  // Rings spreading from under the falls toward the wall.
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.32 + i / 3) % 1;
    g.strokeStyle = `rgba(255,255,255,${0.42 * riseThenThin(k)})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(0, w.dy + 2, 84 + k * 30, 52 + k * 19, 0, 0, 7);
    g.stroke();
  }
  if (!o.low && o.glints) {
    g.fillStyle = "#ffffff";
    for (let i = 0; i < 7; i++) {
      const tw = Math.sin(t * 3.1 + i * 2.7);
      if (tw < 0.6) continue;
      const gx = -70 + ((i * 53) % 140),
        gy = -30 + ((i * 29) % 60);
      g.globalAlpha = (tw - 0.6) * 2.2;
      g.fillRect(gx - 3, gy - 0.6, 6, 1.2);
      g.fillRect(gx - 0.6, gy - 2, 1.2, 4);
    }
    g.globalAlpha = 1;
  }
  g.restore();
}

/** Rings on a bowl's own water, where the water above lands in it. */
function bowlRings(
  g: CanvasRenderingContext2D,
  i: number,
  t: number,
  n: number,
) {
  const b = BOWLS[i],
    rx = b.rx - 7,
    ry = b.ry - 4.5;
  g.save();
  g.beginPath();
  g.ellipse(0, b.by + 1, rx, ry, 0, 0, 7);
  g.clip();
  g.lineWidth = 1.1;
  for (let k = 0; k < n; k++) {
    const r = (t * 0.55 + k / n + i * 0.3) % 1;
    g.strokeStyle = `rgba(255,255,255,${0.5 * riseThenThin(r)})`;
    g.beginPath();
    g.ellipse(
      0,
      b.by + 1,
      rx * (0.25 + r * 0.75),
      ry * (0.25 + r * 0.75),
      0,
      0,
      7,
    );
    g.stroke();
  }
  g.restore();
}

/** The jet's height above the top bowl's water: two beats that never line up. */
export const jetHeight = (t: number) =>
  46 + 5 * Math.sin(t * 1.9) + 3 * Math.sin(t * 3.07 + 1.3);

/** A soft white puff, baked once. */
const mist = () =>
  GFX.memo("fountain-mist", () =>
    GFX.sprite(80, 80, 40, 40, (g: CanvasRenderingContext2D) => {
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 40);
      gr.addColorStop(0, "rgba(240,252,255,.55)");
      gr.addColorStop(0.5, "rgba(240,252,255,.22)");
      gr.addColorStop(1, "rgba(240,252,255,0)");
      g.fillStyle = gr;
      g.fillRect(-40, -40, 80, 80);
    }),
  );

/** The jet out of the top bowl, its crown, beads, spray and mist. */
function jet(g: CanvasRenderingContext2D, t: number, o: Opts) {
  const base = BOWLS[1].by - 2,
    h = jetHeight(t),
    top = base - h,
    sway = Math.sin(t * 5.3) * 0.7;
  if (!o.low)
    GFX.blit(
      g,
      mist(),
      0,
      top + 10,
      0.75,
      false,
      0.55 + 0.2 * Math.sin(t * 1.3),
    );
  // The crown: arcs from the top, out and down into the top bowl.
  const m = o.low ? 6 : 9,
    arcs = [];
  for (let j = 0; j < m; j++) {
    const b = (j / m) * Math.PI * 2 + 0.35,
      reach = 21 + hash(j) * 4;
    arcs.push({
      j,
      p: [sway, top],
      c: [Math.cos(b) * reach * 0.8, top - 9 - hash(j + 9) * 4],
      q: [Math.cos(b) * reach, BOWLS[1].by + Math.sin(b) * (reach * 0.45)],
    });
  }
  g.lineCap = "round";
  g.strokeStyle = "rgba(226,249,255,.6)";
  g.lineWidth = 1.5;
  g.beginPath();
  for (const a of arcs) {
    g.moveTo(a.p[0], a.p[1]);
    g.quadraticCurveTo(a.c[0], a.c[1], a.q[0], a.q[1]);
  }
  g.stroke();
  // The column: wider at its foot, a bright core up its middle.
  g.fillStyle = "rgba(222,249,255,.82)";
  g.beginPath();
  g.moveTo(-4.2, base);
  g.quadraticCurveTo(-2.4 + sway, base - h * 0.6, -1.8 + sway, top);
  g.quadraticCurveTo(sway, top - 3.5, 1.8 + sway, top);
  g.quadraticCurveTo(2.4 + sway, base - h * 0.6, 4.2, base);
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(255,255,255,.9)";
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(-0.6, base - 2);
  g.quadraticCurveTo(-0.6 + sway, base - h * 0.5, sway - 0.3, top + 3);
  g.stroke();
  // Foam where the column leaves the bowl.
  g.fillStyle = "rgba(255,255,255,.55)";
  g.beginPath();
  g.ellipse(0, base + 1, 7, 2.6, 0, 0, 7);
  g.fill();
  if (o.low) return;
  // Beads running down the crown, and drops breaking off as spray.
  g.fillStyle = "rgba(242,253,255,.95)";
  g.beginPath();
  for (const a of arcs)
    for (let k = 0; k < 3; k++) {
      const s = (t * (0.85 + hash(a.j + 4) * 0.4) + k / 3 + hash(a.j)) % 1,
        [px, py] = quad(a.p, a.c, a.q, s);
      g.moveTo(px + 1.5, py);
      g.arc(px, py, 1.5 * (1 - s * 0.35), 0, 7);
    }
  for (let i = 0; i < 12; i++) {
    const life = (t * (0.7 + hash(i + 50) * 0.5) + hash(i + 70)) % 1,
      ang = hash(i + 90) * Math.PI * 2,
      out = 6 + life * (20 + hash(i + 30) * 14),
      px = Math.cos(ang) * out,
      py =
        top +
        life * life * 40 -
        Math.sin(life * Math.PI) * 14 +
        Math.sin(ang) * out * 0.3,
      r = 1.2 * (1 - life * 0.5);
    g.moveTo(px + r, py);
    g.arc(px, py, r, 0, 7);
  }
  g.fill();
  // A glint now and then on the falling water.
  const beat = Math.floor(t * 2.5),
    f = t * 2.5 - beat;
  g.fillStyle = `rgba(255,255,255,${Math.sin(f * Math.PI) * 0.9})`;
  for (let k = 0; k < 2; k++) {
    const a = arcs[Math.floor(hash(beat * 3 + k) * arcs.length)],
      [px, py] = quad(a.p, a.c, a.q, 0.3 + hash(beat + k * 7) * 0.6);
    g.fillRect(px - 3, py - 0.5, 6, 1);
    g.fillRect(px - 0.5, py - 3, 1, 6);
  }
}

/*
 * The gem: the fountain's first gem's shape, a long, slender double point
 * (owner, 6 Dec: "thon dài", "nhọn 2 đầu"), cut in facets: a point on top,
 * the girdle's ring a little above the middle and a point below, about 1.8
 * times as tall as wide. Points in its own space (y down, z toward you).
 */
const SIDES = 10;
const TOP = -28,
  GIRDLE = { r: 10.5, y: -4 },
  BOTTOM = 30;
/** The girdle's ring, then the top point and the bottom point. */
const GEM_POINTS = (() => {
  const pts = [];
  for (let i = 0; i < SIDES; i++) {
    const a = (i / SIDES) * Math.PI * 2;
    pts.push([Math.cos(a) * GIRDLE.r, GIRDLE.y, Math.sin(a) * GIRDLE.r]);
  }
  pts.push([0, TOP, 0], [0, BOTTOM, 0]);
  return pts;
})();
/** The faces as index lists into the points: the upper ones, then the lower. */
const GEM_FACES = (() => {
  const f = [];
  for (let i = 0; i < SIDES; i++) f.push([i, (i + 1) % SIDES, SIDES]);
  for (let i = 0; i < SIDES; i++) f.push([i, (i + 1) % SIDES, SIDES + 1]);
  return f;
})();
/** Whether face `i` is one of the upper ones (toward the top point). */
export const upperFace = (i: number) => i < SIDES;
/** Light from the top left and a little in front, as on the whole Plaza. */
const LIGHT = (() => {
  const v = [-0.5, -0.72, 0.48],
    l = Math.hypot(...v);
  return v.map((x) => x / l);
})();
const HALF = (() => {
  const v = [LIGHT[0], LIGHT[1], LIGHT[2] + 1],
    l = Math.hypot(...v);
  return v.map((x) => x / l);
})();
/**
 * How far the gem's top leans toward you: the Plaza is seen from above, at
 * about the angle the basin shows (its ellipse is 0.63 as tall as wide, so
 * about 39°), so more of its upper facets show than its lower ones and
 * the girdle reads as a ring seen from above (owner, 6 Dec: the first cut
 * looked seen from below).
 */
export const TILT = -0.62;

/**
 * The faces the viewer sees at turn `spin`, back to front: each with its
 * corners on the screen (relative to the gem's centre), how lit it is
 * (0–1) and its shine (0–1).
 */
export function gemFaces(spin: number) {
  const cs = Math.cos(spin),
    sn = Math.sin(spin),
    ct = Math.cos(TILT),
    st = Math.sin(TILT);
  const P = GEM_POINTS.map(([x, y, z]) => {
    const x1 = x * cs + z * sn,
      z1 = -x * sn + z * cs;
    return [x1, y * ct - z1 * st, y * st + z1 * ct];
  });
  const out = [];
  for (const [fi, face] of GEM_FACES.entries()) {
    const v = face.map((i) => P[i]);
    const c = [0, 1, 2].map((k) => v.reduce((s, p) => s + p[k], 0) / v.length);
    const e1 = [0, 1, 2].map((k) => v[1][k] - v[0][k]),
      e2 = [0, 1, 2].map((k) => v[2][k] - v[0][k]);
    let n = [
      e1[1] * e2[2] - e1[2] * e2[1],
      e1[2] * e2[0] - e1[0] * e2[2],
      e1[0] * e2[1] - e1[1] * e2[0],
    ];
    const len = Math.hypot(...n) || 1;
    n = n.map((x) => x / len);
    // The gem is convex: a face's normal points away from its middle.
    if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = n.map((x) => -x);
    if (n[2] <= 0.02) continue;
    const lit = Math.max(
      0,
      n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2],
    );
    const shine =
      Math.max(0, n[0] * HALF[0] + n[1] * HALF[1] + n[2] * HALF[2]) ** 10;
    out.push({ i: fi, pts: v.map((p) => [p[0], p[1]]), z: c[2], lit, shine });
  }
  return out.sort((a, b) => a.z - b.z);
}

/** The gem's colour: the rainbow, turning slowly (owner, 6 Dec). */
const gemHue = (t: number, reduced: boolean) =>
  reduced ? 276 : (t * 40) % 360;

function gem(g: CanvasRenderingContext2D, t: number, o: Opts) {
  const y = GEM_Y + (o.reduced ? 0 : Math.sin(t * 1.6) * 5),
    hue = gemHue(t, o.reduced),
    spin = o.reduced ? 0.42 : t * 0.85;
  // Its glow, behind it.
  const glow = g.createRadialGradient(0, y, 3, 0, y, 46);
  glow.addColorStop(0, `hsla(${hue},95%,80%,.7)`);
  glow.addColorStop(0.45, `hsla(${hue},95%,74%,.28)`);
  glow.addColorStop(1, `hsla(${hue},95%,72%,0)`);
  g.fillStyle = glow;
  g.beginPath();
  g.arc(0, y, 46, 0, 7);
  g.fill();
  g.save();
  g.translate(0, y);
  g.lineJoin = "round";
  for (const f of gemFaces(spin)) {
    g.beginPath();
    f.pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    // Each facet a shade of its own, as light bounces inside a cut stone.
    const own = (hash(f.i + 3) - 0.5) * 8;
    // The shade side stays a clean, bright hue (never olive or brown); the
    // lit side goes paler, so the facets still read.
    g.fillStyle = `hsl(${hue},${92 - f.lit * 12}%,${50 + f.lit * 32 + own}%)`;
    g.fill();
    if (f.shine > 0.04) {
      g.fillStyle = `rgba(255,255,255,${Math.min(0.85, f.shine * 0.9)})`;
      g.fill();
    }
    g.strokeStyle = `hsla(${hue},100%,92%,.55)`;
    g.lineWidth = 0.7;
    g.stroke();
  }
  g.restore();
  // A star of light on the brightest facet, now and then.
  if (!o.low) {
    // On the brightest facet: it runs round the stone as it turns.
    const best = gemFaces(spin).reduce((a, b) => (b.shine > a.shine ? b : a));
    if (best.shine > 0.2) {
      const cx = best.pts.reduce((s, p) => s + p[0], 0) / best.pts.length,
        cy = y + best.pts.reduce((s, p) => s + p[1], 0) / best.pts.length,
        r = 3 + best.shine * 5;
      g.fillStyle = `rgba(255,255,255,${Math.min(1, best.shine)})`;
      g.beginPath();
      g.moveTo(cx, cy - r);
      g.lineTo(cx + 1, cy - 1);
      g.lineTo(cx + r, cy);
      g.lineTo(cx + 1, cy + 1);
      g.lineTo(cx, cy + r);
      g.lineTo(cx - 1, cy + 1);
      g.lineTo(cx - r, cy);
      g.lineTo(cx - 1, cy - 1);
      g.closePath();
      g.fill();
    }
  }
}

/**
 * The fountain's moving parts round its baked stone, in drawing order:
 * call with the basin sprite already drawn; it draws the tiers itself
 * between the far falls and the near ones.
 */
export function drawFountainLive(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  F: Basin,
  time: number,
  o: Opts,
  tiers: () => void,
) {
  const t = fountainTime(time, o.reduced);
  g.save();
  g.translate(x, y);
  basinWater(g, F, t, o);
  falls(g, F, 0, false, t, o);
  g.restore();
  tiers();
  g.save();
  g.translate(x, y);
  bowlRings(g, 0, t, o.low ? 1 : 2);
  falls(g, F, 1, true, t, o);
  falls(g, F, 0, true, t, o);
  bowlRings(g, 1, t, 1);
  jet(g, t, o);
  gem(g, t, o);
  g.restore();
}
