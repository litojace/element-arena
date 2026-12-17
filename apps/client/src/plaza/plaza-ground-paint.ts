/*
 * The Plaza's ground, painted once into one picture when the Plaza opens
 * (and again after a battle let it go): the square's stones, the paths,
 * the track, the pitch, the pond's banks, the stage and the catwalk, the
 * verge and the world past the edges. The scene (plaza-scene.ts) owns the
 * canvas and draws from it each frame.
 */
import {
  PLAZA_LANDINGS,
  PLAZA_PATHS,
  PLAZA_TREES,
  inSquare,
  plazaPathGap,
  segmentDistance,
} from "../../../../packages/shared/src/plaza";
import {
  cobble as stoneAt,
  fallenLeaves,
  grassEdge,
  grassLight,
  grit,
  meadowLife,
  pathCobble,
  tuft,
} from "./plaza-ground-art";
import { paintPitch } from "./plaza-pitch-art";
import { paintSurroundings, paintVerge } from "./plaza-surround-art";
import { GFX } from "../hub-art/gfx";
import { canvasDisplay } from "../canvas-fonts";
import { canvas2d } from "../app/canvas2d";
import { t } from "../i18n";
import { fitText } from "./plaza-words";
import {
  GATE,
  GH,
  GM,
  GW,
  H,
  PADS,
  PHOTO,
  PITCH,
  POND,
  SQ,
  STAGE,
  STAGE_BULBS,
  TRACK,
  W,
  WALK,
  WALK_BULBS,
  clear,
  trackPt,
} from "./plaza-scene-layout";
import type { PavedSegment } from "./plaza-scene-types";
/** The ground's own random numbers: paintBg reseeds them each time, so
 * the ground comes out the same on every paint. */
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function paintBg(bg: HTMLCanvasElement) {
  const g = canvas2d(bg, "the Plaza's ground");
  g.setTransform(1, 0, 0, 1, GM, GM);
  seed = 11;
  // grass: soft gradient, painterly dabs, tufts, clover, little flowers,
  // over the whole meadow at the same density everywhere
  const more = (GW * GH) / (W * H),
    gx = () => -GM + rnd() * GW,
    gy = () => -GM + rnd() * GH;
  g.fillStyle = "#77c25b";
  g.fillRect(-GM, -GM, GW, GH);
  for (let i = 0; i < 70 * more; i++) {
    const x = gx(),
      y = gy(),
      r = 120 + rnd() * 320,
      gr = g.createRadialGradient(x, y, 0, x, y, r),
      c = rnd() < 0.5 ? "150,220,110" : "70,150,70";
    gr.addColorStop(0, `rgba(${c},.28)`);
    gr.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const greens = ["#6cb851", "#82cc63", "#5fae4a", "#8fd46e", "#71bd55"];
  for (let i = 0; i < 26000 * more; i++) {
    const x = gx(),
      y = gy();
    g.fillStyle = greens[i % 5];
    g.beginPath();
    g.ellipse(x, y, 2.4 + rnd() * 2.6, 1.3 + rnd(), rnd() * 3, 0, 7);
    g.fill();
  }
  // Big soft patches of sunlit and shaded grass, as the land rolls.
  grassLight(g, rnd, -GM, -GM, GW, GH, Math.round(40 * more));
  // Tufts: dark at the root, lit at the tips (light from the top left).
  for (let i = 0; i < 2000 * more; i++)
    tuft(g, rnd, gx(), gy(), 0.8 + rnd() * 0.5);
  // Flowers in drifts, clover patches and dandelion clocks, rather than
  // an even sprinkle of one flower.
  meadowLife(g, rnd, 0, 0, W, H, (x, y) => clear(x, y), 230);
  // Leaves (and the odd fruit) fallen round each tree's foot.
  for (const t of PLAZA_TREES)
    fallenLeaves(g, rnd, t.x, t.y, t.kind, (x, y) => clear(x, y));
  // stone paths: soft bed + rounded cobbles. Drawn in layers (every
  // path's bed, then every path's sand, then the stones) so where paths
  // meet they run into each other instead of one's edge lying on another.
  // One stroke over every path at a width: the canvas paints their union,
  // so overlapping paths don't darken or edge each other where they meet.
  const strokeAll = (extra: number, style: string) => {
    g.lineCap = "round";
    g.lineJoin = "round";
    for (const w of new Set(PLAZA_PATHS.map((p) => p.w))) {
      g.strokeStyle = style;
      g.lineWidth = w + extra;
      g.beginPath();
      for (const p of PLAZA_PATHS)
        if (p.w === w)
          p.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
  };
  // Landings (where paths arrive) are part of the same bed and sand.
  const landings = (grow: number, style: string) => {
    g.fillStyle = style;
    g.beginPath();
    for (const l of PLAZA_LANDINGS) {
      g.moveTo(l.x + l.rx + grow, l.y);
      g.ellipse(l.x, l.y, l.rx + grow, l.ry + grow, 0, 0, Math.PI * 2);
    }
    g.fill();
  };
  strokeAll(18, "rgba(70,120,50,.22)");
  landings(9, "rgba(70,120,50,.22)");
  strokeAll(6, "#d9c9a3");
  landings(3, "#d9c9a3");
  // Grit in the sand: the joints between the stones show it.
  {
    const onSand = (x: number, y: number) => plazaPathGap(x, y).gap < -2;
    for (const { pts, w } of PLAZA_PATHS) {
      const xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]),
        x0 = Math.min(...xs) - w / 2,
        y0 = Math.min(...ys) - w / 2,
        bw = Math.max(...xs) - x0 + w / 2,
        bh = Math.max(...ys) - y0 + w / 2;
      grit(g, rnd, x0, y0, bw, bh, onSand, Math.min(9000, (bw * bh) / 60));
    }
  }
  // A worn stone (plaza-ground-art.ts). Stones lie wider than tall
  // whichever way the path runs: the ground is seen at a slant.
  const cobble = (x: number, y: number) => pathCobble(g, rnd, x, y);
  // A landing's stones first, in rows; the paths' stones stop at its edge.
  const inLanding = (x: number, y: number, inset: number) =>
    PLAZA_LANDINGS.some(
      (l) =>
        ((x - l.x) / (l.rx - inset)) ** 2 + ((y - l.y) / (l.ry - inset)) ** 2 <
        1,
    );
  for (const l of PLAZA_LANDINGS)
    for (let y = l.y - l.ry, row = 0; y <= l.y + l.ry; y += 17, row++)
      for (let x = l.x - l.rx + (row % 2) * 12; x <= l.x + l.rx; x += 24) {
        const sx = x + (rnd() - 0.5) * 4,
          sy = y + (rnd() - 0.5) * 4;
        if (
          ((sx - l.x) / (l.rx - 12)) ** 2 + ((sy - l.y) / (l.ry - 9)) ** 2 <
          1
        )
          cobble(sx, sy);
      }
  /** Segments already paved: a stone that would land on one is left out. */
  const paved: PavedSegment[] = [];
  const onPaved = (x: number, y: number) =>
    inLanding(x, y, 2) ||
    paved.some((s) => segmentDistance(x, y, s.a, s.b) < s.w / 2 - 10);
  for (const { pts, w } of PLAZA_PATHS) {
    const mine: PavedSegment[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1],
        L = Math.hypot(x1 - x0, y1 - y0),
        ux = (x1 - x0) / L,
        uy = (y1 - y0) / L;
      // Rows across the path, centred on its line: 0, ±24... on even rows
      // and ±12, ±36... on odd ones, as far as a stone stays on the sand.
      for (let d = 0, row = 0; d < L; d += 22, row++)
        for (
          let k =
            -Math.floor((w / 2 - 8 + (row % 2) * 12) / 24) * 24 +
            (row % 2) * 12;
          k <= w / 2 - 8;
          k += 24
        ) {
          const jx = (rnd() - 0.5) * 6,
            jy = (rnd() - 0.5) * 6,
            x = x0 + ux * d - uy * k + jx,
            y = y0 + uy * d + ux * k + jy;
          if (!onPaved(x, y)) cobble(x, y);
        }
      // The segment before this one counts once this one is laid, so a
      // bend's stones don't pile up either.
      mine.push({
        a: { x: x0, y: y0 },
        b: { x: x1, y: y1 },
        w,
      });
      if (mine.length > 1) paved.push(mine[mine.length - 2]);
    }
    paved.push(mine[mine.length - 1]);
  }
  // Grass grown up to the paths' edges, leaning over the sand (not where
  // a path meets another, the square or a landing).
  {
    const edgeAt = (x: number, y: number) => {
      const gap = plazaPathGap(x, y).gap;
      return (
        gap > -7 &&
        gap < 2 &&
        !inSquare(x, y, 1.06) &&
        !PLAZA_LANDINGS.some(
          (l) =>
            ((x - l.x) / (l.rx + 8)) ** 2 + ((y - l.y) / (l.ry + 8)) ** 2 < 1,
        )
      );
    };
    for (const { pts, w } of PLAZA_PATHS) grassEdge(g, rnd, pts, w, edgeAt);
  }
  // plaza square: concentric pavers + elemental mosaic
  g.save();
  g.translate(SQ.x, SQ.y);
  g.scale(1, SQ.ry / SQ.rx);
  g.fillStyle = "rgba(60,50,30,.35)";
  g.beginPath();
  g.arc(0, 14, SQ.rx + 16, 0, 7);
  g.fill();
  // The kerb round the square: a raised ring of dressed stone, its
  // front (south) face in shade below a lit top.
  g.fillStyle = "#9a8a6c";
  g.beginPath();
  g.arc(0, 7, SQ.rx + 10, 0, 7);
  g.fill();
  g.fillStyle = "#b9a98a";
  g.beginPath();
  g.arc(0, 0, SQ.rx + 10, 0, 7);
  g.fill();
  // The grout under the pavers: what shows between them.
  g.fillStyle = "#bba985";
  g.beginPath();
  g.arc(0, 0, SQ.rx, 0, 7);
  g.fill();
  const tones = ["#f2e8d4", "#e9dcc2", "#efe2c9", "#e2d3b5", "#f6eedd"];
  for (let r0 = 130; r0 < SQ.rx; r0 += 30) {
    const r1 = Math.min(SQ.rx, r0 + 30),
      n = Math.round((2 * Math.PI * r1) / 44),
      off = rnd(),
      edge = r0 > SQ.rx - 40;
    for (let k = 0; k < n; k++) {
      const a0 = ((k + off) / n) * Math.PI * 2,
        a1 = ((k + 1 + off) / n) * Math.PI * 2,
        c = edge
          ? GFX.mix("#d2c2a2", "#c4b391", rnd() * 0.6)
          : tones[Math.floor(rnd() * tones.length)];
      const paver = (i0: number, i1: number) => {
        g.beginPath();
        g.arc(0, 0, r1 - i1, a0 + 0.008, a1 - 0.008);
        g.arc(0, 0, r0 + i0, a1 - 0.008, a0 + 0.008, true);
        g.closePath();
      };
      // Each paver: its shaded edge, then its face set up and in from it
      // so a sliver of shade shows on the side away from the light, and a
      // lit edge on the side toward it (the top left).
      paver(2.6, 2.6);
      g.fillStyle = GFX.dk(c, 0.1);
      g.fill();
      const mid = (a0 + a1) / 2,
        lx = Math.cos(mid),
        ly = Math.sin(mid),
        // How much this paver's outer edge faces the light (top left).
        face = -(lx + ly) * 0.7071;
      g.save();
      g.translate(-1.2, -1.8);
      paver(3.2, 3.8);
      g.fillStyle = c;
      g.fill();
      g.restore();
      g.strokeStyle = `rgba(255,255,255,${0.22 + 0.3 * Math.max(0, -face)})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, r0 + 3.4, a0 + 0.03, a1 - 0.03);
      g.stroke();
      // Now and then a stain or a chip, so the stones read as worn.
      if (rnd() < 0.18) {
        const ra = a0 + (a1 - a0) * (0.25 + rnd() * 0.5),
          rr = r0 + 6 + rnd() * 18;
        g.fillStyle = "rgba(140,115,75,.16)";
        g.beginPath();
        g.ellipse(
          Math.cos(ra) * rr,
          Math.sin(ra) * rr,
          5 + rnd() * 6,
          3 + rnd() * 3,
          ra,
          0,
          7,
        );
        g.fill();
      }
    }
  }
  g.fillStyle = "#c2b08c";
  g.beginPath();
  g.arc(0, 0, 130, 0, 7);
  g.fill();
  g.fillStyle = "#e9dcc2";
  g.beginPath();
  g.arc(0, 0, 127, 0, 7);
  g.fill();
  const EL = [
    "#ffd84a",
    "#ff7a45",
    "#4fb3ff",
    "#7fe7ff",
    "#fff1a8",
    "#c47dff",
    "#c8955a",
    "#8a6bff",
  ];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    g.save();
    g.rotate(a);
    const ray = () => {
      g.beginPath();
      g.moveTo(0, -60);
      g.lineTo(150, -10);
      g.lineTo(220, 0);
      g.lineTo(150, 10);
      g.lineTo(0, 60);
      g.closePath();
    };
    ray();
    g.fillStyle = GFX.rgba(EL[i], 0.5);
    g.fill();
    // Set in small tiles, with a fine dark edge and a bright spine.
    g.save();
    g.clip();
    g.strokeStyle = "rgba(255,255,255,.28)";
    g.lineWidth = 1;
    g.beginPath();
    for (let t = 14; t < 222; t += 12) {
      g.moveTo(t, -62);
      g.lineTo(t, 62);
    }
    g.moveTo(0, -24);
    g.lineTo(222, -24);
    g.moveTo(0, 24);
    g.lineTo(222, 24);
    g.stroke();
    g.restore();
    ray();
    g.strokeStyle = GFX.rgba(GFX.dk(EL[i], 0.4), 0.55);
    g.lineWidth = 1.5;
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,.55)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(8, 0);
    g.lineTo(212, 0);
    g.stroke();
    g.restore();
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2,
      x = Math.cos(a) * (SQ.rx - 70),
      y = Math.sin(a) * (SQ.rx - 70);
    g.fillStyle = "#a99877";
    g.beginPath();
    g.arc(x + 1, y + 2.5, 25, 0, 7);
    g.fill();
    g.fillStyle = "#f8f2e4";
    g.beginPath();
    g.arc(x, y, 24, 0, 7);
    g.fill();
    g.strokeStyle = "rgba(180,160,120,.7)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(x, y, 19.5, 0, 7);
    g.stroke();
    g.fillStyle = GFX.dk(EL[i], 0.25);
    g.beginPath();
    g.arc(x, y, 15, 0, 7);
    g.fill();
    g.fillStyle = EL[i];
    g.beginPath();
    g.arc(x - 0.6, y - 1, 13.6, 0, 7);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.6)";
    g.beginPath();
    g.arc(x - 5, y - 5, 5, 0, 7);
    g.fill();
  }
  g.restore();
  // bounce pads
  PADS.forEach(([x, y]) => {
    g.fillStyle = "rgba(20,25,60,.45)";
    g.beginPath();
    g.ellipse(x, y + 6, 52, 32, 0, 0, 7);
    g.fill();
    g.fillStyle = "#2a3170";
    g.beginPath();
    g.ellipse(x, y + 3, 50, 31, 0, 0, 7);
    g.fill();
    const gr = g.createRadialGradient(x - 12, y - 8, 4, x, y, 48);
    gr.addColorStop(0, "#c8f0ff");
    gr.addColorStop(0.5, "#5f8cff");
    gr.addColorStop(1, "#3a4fd0");
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(x, y, 47, 29, 0, 0, 7);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.75)";
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(x, y, 30, 18, 0, 0, 7);
    g.stroke();
    g.fillStyle = "#fff";
    g.beginPath();
    g.moveTo(x, y - 12);
    g.lineTo(x + 9, y - 2);
    g.lineTo(x + 4, y - 2);
    g.lineTo(x + 4, y + 8);
    g.lineTo(x - 4, y + 8);
    g.lineTo(x - 4, y - 2);
    g.lineTo(x - 9, y - 2);
    g.closePath();
    g.fill();
  });
  // track: rubber surface with lanes
  g.save();
  g.fillStyle = "rgba(60,30,20,.35)";
  g.beginPath();
  g.ellipse(
    TRACK.cx,
    TRACK.cy + 10,
    TRACK.ro[0] + 14,
    TRACK.ro[1] + 14,
    0,
    0,
    7,
  );
  g.fill();
  // The ring: two closed ellipses of exactly one turn each. (Drawn to
  // 7 radians, more than a turn, the overlap and the join between the two
  // cut a wedge out of the lane with "evenodd".)
  g.beginPath();
  g.moveTo(TRACK.cx + TRACK.ro[0], TRACK.cy);
  g.ellipse(TRACK.cx, TRACK.cy, TRACK.ro[0], TRACK.ro[1], 0, 0, Math.PI * 2);
  g.closePath();
  g.moveTo(TRACK.cx + TRACK.ri[0], TRACK.cy);
  g.ellipse(
    TRACK.cx,
    TRACK.cy,
    TRACK.ri[0],
    TRACK.ri[1],
    0,
    0,
    Math.PI * 2,
    true,
  );
  g.closePath();
  const tg = g.createLinearGradient(
    0,
    TRACK.cy - TRACK.ro[1],
    0,
    TRACK.cy + TRACK.ro[1],
  );
  tg.addColorStop(0, "#e8735a");
  tg.addColorStop(1, "#c9503c");
  g.fillStyle = tg;
  g.fill("evenodd");
  g.restore();
  for (let i = 0; i < 3000; i++) {
    const a = rnd() * Math.PI * 2,
      k = rnd(),
      p = trackPt(a, k);
    g.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,.08)" : "rgba(80,20,10,.08)";
    g.fillRect(p.x, p.y, 2, 2);
  }
  g.strokeStyle = "#fff5ea";
  g.lineWidth = 4;
  [TRACK.ro, TRACK.ri].forEach(([a, b]) => {
    g.beginPath();
    g.ellipse(TRACK.cx, TRACK.cy, a, b, 0, 0, 7);
    g.stroke();
  });
  g.lineWidth = 2.5;
  g.strokeStyle = "rgba(255,245,234,.7)";
  [1 / 3, 2 / 3].forEach((k) => {
    g.beginPath();
    g.ellipse(
      TRACK.cx,
      TRACK.cy,
      TRACK.ri[0] + (TRACK.ro[0] - TRACK.ri[0]) * k,
      TRACK.ri[1] + (TRACK.ro[1] - TRACK.ri[1]) * k,
      0,
      0,
      7,
    );
    g.stroke();
  });
  const y0 = TRACK.cy - TRACK.ro[1],
    y1 = TRACK.cy - TRACK.ri[1];
  for (let y = y0, i = 0; y < y1; y += 12, i++)
    for (let k = 0; k < 3; k++) {
      g.fillStyle = (i + k) % 2 ? "#1c1c24" : "#fafafa";
      g.fillRect(TRACK.cx - 18 + k * 12, y, 12, 12);
    }
  {
    // Lane numbers just past the start line, and arrows the way you run.
    g.font = `400 22px ${canvasDisplay()}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "rgba(255,245,234,.85)";
    const lw = (TRACK.ro[1] - TRACK.ri[1]) / 3;
    for (let k = 0; k < 3; k++) {
      const y = TRACK.cy - TRACK.ri[1] - lw * (k + 0.5);
      g.fillText(String(k + 1), TRACK.cx + 42, y + 1);
      g.beginPath();
      g.moveTo(TRACK.cx + 66, y - 5);
      g.lineTo(TRACK.cx + 78, y);
      g.lineTo(TRACK.cx + 66, y + 5);
      g.closePath();
      g.fill();
    }
    g.textBaseline = "alphabetic";
  }
  g.save();
  g.beginPath();
  g.ellipse(TRACK.cx, TRACK.cy, TRACK.ri[0] - 3, TRACK.ri[1] - 3, 0, 0, 7);
  g.clip();
  for (let i = 0; i < 10; i++) {
    g.fillStyle = i % 2 ? "rgba(140,210,100,.35)" : "rgba(80,150,60,.25)";
    g.fillRect(TRACK.cx - 270 + i * 54, TRACK.cy - 180, 54, 360);
  }
  g.restore();
  // The infield's kerb: a low concrete ring just inside the lane, lit
  // on its top, with the infield in its shadow along the north side.
  g.save();
  g.lineWidth = 7;
  g.strokeStyle = "rgba(30,60,30,.25)";
  g.beginPath();
  g.ellipse(
    TRACK.cx + 1,
    TRACK.cy + 4,
    TRACK.ri[0] - 7,
    TRACK.ri[1] - 7,
    0,
    0,
    7,
  );
  g.stroke();
  g.lineWidth = 6;
  g.strokeStyle = "#d9d6cc";
  g.beginPath();
  g.ellipse(TRACK.cx, TRACK.cy, TRACK.ri[0] - 5, TRACK.ri[1] - 5, 0, 0, 7);
  g.stroke();
  g.lineWidth = 2;
  g.strokeStyle = "#f6f4ee";
  g.beginPath();
  g.ellipse(
    TRACK.cx - 0.6,
    TRACK.cy - 1.2,
    TRACK.ri[0] - 5,
    TRACK.ri[1] - 5,
    0,
    0,
    7,
  );
  g.stroke();
  g.restore();
  // The lane's rubber worn paler where runners run (lane 1's line).
  g.save();
  g.lineWidth = 16;
  g.strokeStyle = "rgba(255,200,170,.07)";
  g.beginPath();
  g.ellipse(TRACK.cx, TRACK.cy, TRACK.ri[0] + 22, TRACK.ri[1] + 22, 0, 0, 7);
  g.stroke();
  g.restore();
  const trackWords = t("plaza.sign.dashTrack");
  const trackRoom = fitText(
    g,
    trackWords,
    (s) => `400 ${s}px ${canvasDisplay()}`,
    50,
    34,
    TRACK.ri[0] * 1.5,
  );
  g.textAlign = "center";
  g.fillStyle = "rgba(255,255,255,.88)";
  g.fillText(trackWords, TRACK.cx, TRACK.cy + 18, trackRoom);
  // pitch: a stadium pitch, painted once (plaza-pitch-art.ts).
  paintPitch(g, rnd, PITCH);
  // pond rim stones
  g.fillStyle = "rgba(40,60,40,.35)";
  g.beginPath();
  g.ellipse(POND.x, POND.y + 10, POND.rx + 26, POND.ry + 18, 0, 0, 7);
  g.fill();
  // Bank stones: rounded grey stones of mixed sizes, lit top left, with
  // moss in the joints and grass growing up between them.
  for (let i = 0; i < 70; i++) {
    const a = ((i + (rnd() - 0.5) * 0.4) / 70) * Math.PI * 2,
      x = POND.x + Math.cos(a) * (POND.rx + 10),
      y = POND.y + Math.sin(a) * (POND.ry + 8);
    const c = ["#c3c8d2", "#aab0bd", "#d2d6de", "#b6bbb0"][i % 4];
    stoneAt(g, rnd, x, y, 36 + rnd() * 6, 22 + rnd() * 4, c, a);
  }
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2,
      x = POND.x + Math.cos(a) * (POND.rx + 10 + (rnd() - 0.5) * 16),
      y = POND.y + Math.sin(a) * (POND.ry + 8 + (rnd() - 0.5) * 10);
    g.fillStyle = rnd() < 0.5 ? "rgba(90,140,70,.55)" : "rgba(130,175,90,.5)";
    g.beginPath();
    g.ellipse(x, y, 3 + rnd() * 3, 1.6 + rnd() * 1.2, a, 0, 7);
    g.fill();
  }
  for (let i = 0; i < 40; i++) {
    const a = rnd() * Math.PI * 2;
    tuft(
      g,
      rnd,
      POND.x + Math.cos(a) * (POND.rx + 24),
      POND.y + Math.sin(a) * (POND.ry + 18),
      0.8 + rnd() * 0.4,
    );
  }
  // runway floor & catwalk
  g.fillStyle = "rgba(10,5,25,.5)";
  g.fillRect(
    STAGE.x0 - 10,
    STAGE.y0 + 6,
    STAGE.x1 - STAGE.x0 + 20,
    STAGE.y1 - STAGE.y0 + 24,
  );
  g.fillRect(
    WALK.x0 - 8,
    WALK.y0,
    WALK.x1 - WALK.x0 + 16,
    WALK.y1 - WALK.y0 + 22,
  );
  g.fillStyle = "#231a3d";
  g.fillRect(STAGE.x0, STAGE.y1, STAGE.x1 - STAGE.x0, 18);
  g.fillRect(WALK.x0, WALK.y1, WALK.x1 - WALK.x0, 16);
  const fl = g.createLinearGradient(0, STAGE.y0, 0, STAGE.y1);
  fl.addColorStop(0, "#3a2b66");
  fl.addColorStop(1, "#2a1f4c");
  g.fillStyle = fl;
  g.fillRect(STAGE.x0, STAGE.y0, STAGE.x1 - STAGE.x0, STAGE.y1 - STAGE.y0);
  const fw = g.createLinearGradient(WALK.x0, 0, WALK.x1, 0);
  fw.addColorStop(0, "#2a1f4c");
  fw.addColorStop(0.5, "#3d2d6e");
  fw.addColorStop(1, "#2a1f4c");
  g.fillStyle = fw;
  g.fillRect(WALK.x0, WALK.y0 - 1, WALK.x1 - WALK.x0, WALK.y1 - WALK.y0 + 1);
  {
    // The stage dressed for a show: lacquered boards with a sheen, a gold
    // star in a ring at its centre, and a pink carpet down the catwalk
    // with gold piping. (It was a bare purple floor.)
    const sw = STAGE.x1 - STAGE.x0,
      sh = STAGE.y1 - STAGE.y0,
      scx = (STAGE.x0 + STAGE.x1) / 2,
      scy = (STAGE.y0 + STAGE.y1) / 2;
    g.save();
    g.beginPath();
    g.rect(STAGE.x0, STAGE.y0, sw, sh);
    g.clip();
    g.strokeStyle = "rgba(10,6,24,.35)";
    g.lineWidth = 1;
    for (let y = STAGE.y0 + 11, r = 0; y < STAGE.y1; y += 11, r++) {
      g.beginPath();
      g.moveTo(STAGE.x0, y);
      g.lineTo(STAGE.x1, y);
      g.stroke();
      for (let x = STAGE.x0 + ((r * 53) % 90); x < STAGE.x1; x += 90) {
        g.beginPath();
        g.moveTo(x, y - 11);
        g.lineTo(x, y);
        g.stroke();
      }
    }
    // The sheen: a soft diagonal band of light across the boards.
    const sg = g.createLinearGradient(STAGE.x0, STAGE.y0, STAGE.x1, STAGE.y1);
    sg.addColorStop(0.25, "rgba(255,255,255,0)");
    sg.addColorStop(0.42, "rgba(255,220,255,.12)");
    sg.addColorStop(0.5, "rgba(255,255,255,.04)");
    sg.addColorStop(0.62, "rgba(255,220,255,.1)");
    sg.addColorStop(0.8, "rgba(255,255,255,0)");
    g.fillStyle = sg;
    g.fillRect(STAGE.x0, STAGE.y0, sw, sh);
    g.restore();
    // The star in its ring (flattened: the floor is seen at a slant).
    g.save();
    g.translate(scx, scy + 4);
    g.scale(1, 0.5);
    g.strokeStyle = "rgba(255,214,91,.75)";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(0, 0, 70, 0, 7);
    g.stroke();
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(0, 0, 80, 0, 7);
    g.stroke();
    const star = (r0: number, r1: number) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          r = i % 2 ? r1 : r0;
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
    };
    star(56, 23);
    const st = g.createLinearGradient(0, -56, 0, 56);
    st.addColorStop(0, "#fff1a8");
    st.addColorStop(1, "#e0a020");
    g.fillStyle = st;
    g.fill();
    g.strokeStyle = "#8a5a10";
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    // The catwalk's carpet.
    const cw = 40,
      cx0 = (WALK.x0 + WALK.x1) / 2 - cw / 2;
    const cg = g.createLinearGradient(cx0, 0, cx0 + cw, 0);
    cg.addColorStop(0, "#d04a8a");
    cg.addColorStop(0.5, "#ff7fb8");
    cg.addColorStop(1, "#d04a8a");
    g.fillStyle = cg;
    g.fillRect(cx0, STAGE.y1, cw, WALK.y1 - STAGE.y1);
    g.fillStyle = "#ffd65b";
    g.fillRect(cx0 - 2, STAGE.y1, 2, WALK.y1 - STAGE.y1);
    g.fillRect(cx0 + cw, STAGE.y1, 2, WALK.y1 - STAGE.y1);
    g.fillStyle = "rgba(255,255,255,.18)";
    for (let y = STAGE.y1 + 8; y < WALK.y1 - 6; y += 16)
      g.fillRect(cx0 + 6, y, cw - 12, 2);
    // Steps up at both ends of the stage's front.
    for (const sx of [STAGE.x0 + 30, STAGE.x1 - 90])
      for (let k = 0; k < 2; k++) {
        g.fillStyle = k ? "#3d2d6e" : "#2a1f4c";
        g.fillRect(sx, STAGE.y1 + 18 + k * 9, 60, 9);
        g.fillStyle = "rgba(255,214,91,.6)";
        g.fillRect(sx, STAGE.y1 + 18 + k * 9, 60, 1.5);
      }
  }
  g.strokeStyle = "#ffd65b";
  g.lineWidth = 3;
  g.strokeRect(STAGE.x0, STAGE.y0, STAGE.x1 - STAGE.x0, STAGE.y1 - STAGE.y0);
  g.beginPath();
  g.moveTo(WALK.x0, WALK.y0);
  g.lineTo(WALK.x0, WALK.y1);
  g.lineTo(WALK.x1, WALK.y1);
  g.lineTo(WALK.x1, WALK.y0);
  g.stroke();
  // Bulbs: warm white along the stage's front, pink down the catwalk.
  // The two rows used to meet where the catwalk joins the stage, white
  // and pink mixed (STAGE_BULBS, WALK_BULBS keep them apart).
  const bulb = (x: number, y: number, r: number, c: string) => {
    g.fillStyle = "#15102a";
    g.beginPath();
    g.arc(x, y + 0.6, r + 1.6, 0, 7);
    g.fill();
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.fillStyle = "rgba(255,255,255,.85)";
    g.beginPath();
    g.arc(x - r * 0.35, y - r * 0.35, r * 0.35, 0, 7);
    g.fill();
  };
  for (const [x, y] of STAGE_BULBS) bulb(x, y, 3, "#fff4c2");
  for (const [x, y] of WALK_BULBS) bulb(x, y, 2.6, "#ff9bd2");
  // photo spot pad
  // (On the landing's stones, so a warm outline that shows on them.)
  g.fillStyle = "rgba(255,255,255,.14)";
  g.beginPath();
  g.ellipse(PHOTO.x, PHOTO.y + 30, 74, 40, 0, 0, 7);
  g.fill();
  g.strokeStyle = "rgba(150,110,50,.75)";
  g.setLineDash([8, 8]);
  g.lineWidth = 2.5;
  g.stroke();
  g.setLineDash([]);
  // The flower border along the south fence. (It was rows of vegetable
  // beds, left from the Farm that has gone: now a park's flower walk, a
  // trimmed box hedge with beds of tulips in drifts of one colour.)
  g.fillStyle = "#5fa444";
  g.fillRect(0, GATE.y + 20, W, H - GATE.y - 20);
  {
    const y0 = GATE.y + 34,
      y1 = H - 8;
    const BLOOM = [
      ["#ff6f9a", "#ffd0de"],
      ["#ffd65b", "#fff4b8"],
      ["#ffffff", "#ffe9f2"],
      ["#c47dff", "#ecd6ff"],
      ["#ff8a3d", "#ffd2a8"],
      ["#4fb3ff", "#d3ecff"],
    ];
    for (let x = 30, k = 0; x < W - 30; k++) {
      const w = 150 + ((k * 37) % 60);
      if (Math.abs(x + w / 2 - GATE.x) < 110 + w / 2) {
        x += 40;
        continue;
      }
      // The bed: dark soil inside a clipped box edge.
      g.fillStyle = "#3f8a37";
      g.beginPath();
      g.roundRect(x - 6, y0 - 6, w + 12, y1 - y0 + 12, 14);
      g.fill();
      g.fillStyle = "#6a4a2c";
      g.beginPath();
      g.roundRect(x, y0, w, y1 - y0, 10);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.08)";
      for (let i = 0; i < 40; i++)
        g.fillRect(x + rnd() * w, y0 + rnd() * (y1 - y0), 2, 2);
      // Box hedge highlights along its top edge.
      g.fillStyle = "#5fb34c";
      for (let hx = x; hx < x + w; hx += 12) {
        g.beginPath();
        g.arc(hx + 6, y0 - 4, 5, 0, 7);
        g.fill();
      }
      // Tulips: leaves, then a cup of petals, in rows staggered.
      const [c, hi] = BLOOM[k % BLOOM.length];
      for (let ty = y0 + 12, row = 0; ty < y1 - 4; ty += 14, row++)
        for (let tx = x + 10 + (row % 2) * 8; tx < x + w - 8; tx += 16) {
          const jx = (rnd() - 0.5) * 4,
            jy = (rnd() - 0.5) * 3;
          g.fillStyle = "#3f9a3a";
          g.beginPath();
          g.ellipse(tx + jx - 3, ty + jy + 2, 2, 5, -0.5, 0, 7);
          g.ellipse(tx + jx + 3, ty + jy + 2, 2, 5, 0.5, 0, 7);
          g.fill();
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(tx + jx - 4.5, ty + jy - 6);
          g.lineTo(tx + jx - 2, ty + jy - 3);
          g.lineTo(tx + jx, ty + jy - 7);
          g.lineTo(tx + jx + 2, ty + jy - 3);
          g.lineTo(tx + jx + 4.5, ty + jy - 6);
          g.quadraticCurveTo(tx + jx + 5, ty + jy + 1, tx + jx, ty + jy + 1);
          g.quadraticCurveTo(
            tx + jx - 5,
            ty + jy + 1,
            tx + jx - 4.5,
            ty + jy - 6,
          );
          g.fill();
          g.fillStyle = hi;
          g.fillRect(tx + jx - 2.5, ty + jy - 4, 1.5, 3);
        }
      x += w + 26;
    }
  }
  // The south fence: pickets with pointed tops, lit on their left, each
  // throwing a short shadow down-right, and two rails with a lit top
  // edge and grain.
  for (let x = 10; x < W; x += 30) {
    if (Math.abs(x - GATE.x) < 72) continue;
    g.fillStyle = "rgba(30,50,20,.28)";
    g.beginPath();
    g.ellipse(x + 9, GATE.y + 31, 8, 3, 0, 0, 7);
    g.fill();
    const picket = () => {
      g.beginPath();
      g.moveTo(x, GATE.y + 30);
      g.lineTo(x, GATE.y + 4);
      g.lineTo(x + 5, GATE.y - 2);
      g.lineTo(x + 10, GATE.y + 4);
      g.lineTo(x + 10, GATE.y + 30);
      g.closePath();
    };
    picket();
    g.fillStyle = "#8f6034";
    g.fill();
    g.fillStyle = "#b57d45";
    g.fillRect(x + 1, GATE.y + 4, 5, 26);
    g.fillStyle = "rgba(255,228,180,.55)";
    g.fillRect(x + 1, GATE.y + 4, 1.4, 26);
    g.strokeStyle = "#5e3c1e";
    g.lineWidth = 1;
    picket();
    g.stroke();
    g.strokeStyle = "rgba(94,60,30,.4)";
    g.beginPath();
    g.moveTo(x + 6.5, GATE.y + 8);
    g.lineTo(x + 6, GATE.y + 26);
    g.stroke();
  }
  for (const [x0, x1] of [
    [0, GATE.x - 72],
    [GATE.x + 72, W],
  ])
    for (const ry of [GATE.y + 10, GATE.y + 21]) {
      g.fillStyle = "#8f6034";
      g.fillRect(x0, ry, x1 - x0, 5);
      g.fillStyle = "#c48a4a";
      g.fillRect(x0, ry, x1 - x0, 2);
      g.fillStyle = "rgba(60,40,20,.25)";
      g.fillRect(x0, ry + 5, x1 - x0, 1.5);
      g.strokeStyle = "rgba(94,60,30,.35)";
      g.lineWidth = 0.7;
      g.beginPath();
      for (let gx = x0 + 12; gx < x1; gx += 47) {
        g.moveTo(gx, ry + 3.2);
        g.lineTo(gx + 16, ry + 3.4);
      }
      g.stroke();
    }
  // The river bank's verge and railing along the north edge, and the
  // world past the edges.
  paintVerge(g);
  paintSurroundings(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
}
