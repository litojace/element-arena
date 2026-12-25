/** The things round the tree: presents, Astrabun's box, the big snowball,
 *  the tail's flame. All drawn with form: light from above left. */
import { clamp01, ellipse, lerp, type G } from "./kit";

interface Paper {
  lit: string;
  mid: string;
  deep: string;
  side: string;
  top: string;
  line: string;
  band: string;
  bandDeep: string;
}
export const RED: Paper = {
  lit: "#f2525a",
  mid: "#d62f3a",
  deep: "#a81e30",
  side: "#8b1729",
  top: "#f37a78",
  line: "#5a1020",
  band: "#ffd76a",
  bandDeep: "#cf962d",
};
export const BLUE: Paper = {
  lit: "#62b4ff",
  mid: "#3a8fe6",
  deep: "#2468b8",
  side: "#1d5296",
  top: "#8fcbff",
  line: "#12335f",
  band: "#ffd76a",
  bandDeep: "#cf962d",
};
export const GOLD: Paper = {
  lit: "#ffd766",
  mid: "#f2b233",
  deep: "#c98420",
  side: "#a46716",
  top: "#ffe69a",
  line: "#6b3f12",
  band: "#e0394a",
  bandDeep: "#a01e33",
};
export const VIOLET: Paper = {
  lit: "#b684f5",
  mid: "#9159da",
  deep: "#6c3cb0",
  side: "#562c92",
  top: "#cfa9ff",
  line: "#331a5c",
  band: "#fff0c4",
  bandDeep: "#d3bb80",
};

/** A box: its front's left x, its foot, width, height; `d` its depth (the
 *  top and the right side lean that way). */
export interface Box {
  x: number;
  foot: number;
  w: number;
  h: number;
  dx: number;
  dy: number;
  paper: Paper;
}
const poly = (g: G, ...p: [number, number][]) => {
  g.beginPath();
  for (const q of p) g.lineTo(...q);
  g.closePath();
};
export function boxShadow(g: G, b: Box) {
  g.save();
  g.filter = "blur(7px)";
  poly(
    g,
    [b.x - 6, b.foot + 5],
    [b.x + b.w + 6, b.foot + 7],
    [b.x + b.w + b.dx + 34, b.foot - b.dy + 6],
    [b.x + b.w * 0.6, b.foot - b.dy],
  );
  g.fillStyle = "rgba(62,76,138,.42)";
  g.fill();
  g.restore();
}
export function boxSides(g: G, b: Box) {
  const { x, foot, w, h, dx, dy, paper: p } = b;
  const top = foot - h;
  g.lineJoin = "round";
  g.strokeStyle = p.line;
  g.lineWidth = 2.4;
  // The right side.
  const s = g.createLinearGradient(x + w, 0, x + w + dx, 0);
  s.addColorStop(0, p.deep);
  s.addColorStop(1, p.side);
  poly(
    g,
    [x + w, top],
    [x + w + dx, top - dy],
    [x + w + dx, foot - dy],
    [x + w, foot],
  );
  g.fillStyle = s;
  g.fill();
  g.stroke();
  g.fillStyle = p.bandDeep;
  const m = dx * 0.5,
    n = dy * 0.5,
    bw = w * 0.055;
  poly(
    g,
    [x + w + m - bw * 0.6, top - n + 1],
    [x + w + m + bw * 0.6, top - n - 2],
    [x + w + m + bw * 0.6, foot - n - 2],
    [x + w + m - bw * 0.6, foot - n + 2],
  );
  g.fill();
  // The front.
  const f = g.createLinearGradient(x, top, x + w * 0.6, foot);
  f.addColorStop(0, p.lit);
  f.addColorStop(0.45, p.mid);
  f.addColorStop(1, p.deep);
  g.beginPath();
  g.rect(x, top, w, h);
  g.fillStyle = f;
  g.fill();
  // Little stars printed on the paper.
  g.save();
  g.clip();
  g.fillStyle = "rgba(255,255,255,.2)";
  const step = 34;
  for (let r = 0; r * step < h + step; r++)
    for (let c = 0; c * step < w + step; c++) {
      const cx = x + c * step + (r % 2 ? step / 2 : 0) + 4,
        cy = top + r * step + 12;
      poly(
        g,
        ...Array.from({ length: 8 }, (_, i): [number, number] => {
          const a = (i * Math.PI) / 4,
            q = i % 2 ? 1.7 : 5.4;
          return [cx + Math.sin(a) * q, cy - Math.cos(a) * q];
        }),
      );
      g.fill();
    }
  g.restore();
  // The band down the front, lit on its left edge.
  const bx = x + w / 2 - bw;
  const bf = g.createLinearGradient(bx, 0, bx + bw * 2, 0);
  bf.addColorStop(0, p.band);
  bf.addColorStop(0.6, p.band);
  bf.addColorStop(1, p.bandDeep);
  g.fillStyle = bf;
  g.fillRect(bx, top, bw * 2, h);
  g.strokeRect(x, top, w, h);
}
export function gift(g: G, b: Box, bow = true) {
  boxShadow(g, b);
  boxSides(g, b);
  const { x, foot, w, h, dx, dy, paper: p } = b;
  const top = foot - h;
  poly(g, [x, top], [x + dx, top - dy], [x + w + dx, top - dy], [x + w, top]);
  const f = g.createLinearGradient(0, top - dy, 0, top);
  f.addColorStop(0, p.top);
  f.addColorStop(1, p.lit);
  g.fillStyle = f;
  g.fill();
  const bw = w * 0.055;
  g.fillStyle = p.band;
  poly(
    g,
    [x + w / 2 - bw, top],
    [x + w / 2 - bw + dx, top - dy],
    [x + w / 2 + bw + dx, top - dy],
    [x + w / 2 + bw, top],
  );
  g.fill();
  poly(
    g,
    [x + dx * 0.5 - bw, top - dy * 0.5 + 3],
    [x + w + dx * 0.5 - bw, top - dy * 0.5 + 3],
    [x + w + dx * 0.5 + bw, top - dy * 0.5 - 3],
    [x + dx * 0.5 + bw, top - dy * 0.5 - 3],
  );
  g.fill();
  poly(g, [x, top], [x + dx, top - dy], [x + w + dx, top - dy], [x + w, top]);
  g.stroke();
  if (bow) ribbon(g, x + (w + dx) / 2, top - dy * 0.5, w * 0.0075, p);
}
function ribbon(g: G, x: number, y: number, k: number, p: Paper) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.strokeStyle = p.line;
  g.lineWidth = 1.8 / k;
  for (const s of [-1, 1]) {
    g.save();
    g.scale(s, 1);
    g.beginPath();
    g.moveTo(2, -4);
    g.quadraticCurveTo(16, 2, 24, 13);
    g.lineTo(15, 11);
    g.quadraticCurveTo(9, 4, 0, 0);
    g.fillStyle = p.bandDeep;
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(0, -5);
    g.bezierCurveTo(8, -26, 32, -26, 28, -9);
    g.bezierCurveTo(24, 0, 9, -1, 0, -5);
    g.fillStyle = p.band;
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(5, -7);
    g.bezierCurveTo(11, -17, 22, -17, 21, -10);
    g.bezierCurveTo(18, -5, 11, -5, 5, -7);
    g.fillStyle = p.bandDeep;
    g.fill();
    g.restore();
  }
  ellipse(g, 0, -5, 6, 5.4, p.band);
  g.stroke();
  g.restore();
}
/** An open box's inside: drawn before who is in it. */
export function boxInside(g: G, b: Box) {
  const { x, foot, w, h, dx, dy, paper: p } = b;
  const top = foot - h;
  poly(g, [x, top], [x + dx, top - dy], [x + w + dx, top - dy], [x + w, top]);
  const f = g.createLinearGradient(0, top - dy, 0, top);
  f.addColorStop(0, p.side);
  f.addColorStop(1, "#0c1f3d");
  g.fillStyle = f;
  g.fill();
  g.strokeStyle = p.line;
  g.lineWidth = 2.4;
  g.lineJoin = "round";
  g.stroke();
}
/** The box's lid, lying tipped against its front corner in the snow. */
export function lid(g: G, x: number, foot: number, w: number, p: Paper) {
  g.save();
  g.filter = "blur(6px)";
  ellipse(g, x + 8, foot + 2, w * 0.56, 11, "rgba(62,76,138,.42)");
  g.filter = "none";
  g.translate(x, foot);
  g.rotate(-0.2);
  const h = 26,
    d = 30;
  g.strokeStyle = p.line;
  g.lineWidth = 2.4;
  g.lineJoin = "round";
  poly(
    g,
    [-w / 2, -h],
    [-w / 2 + 26, -h - d],
    [w / 2 + 14, -h - d],
    [w / 2, -h],
  );
  g.fillStyle = p.top;
  g.fill();
  g.stroke();
  const f = g.createLinearGradient(0, -h, 0, 0);
  f.addColorStop(0, p.lit);
  f.addColorStop(1, p.deep);
  g.beginPath();
  g.rect(-w / 2, -h, w, h);
  g.fillStyle = f;
  g.fill();
  g.stroke();
  const bw = w * 0.06;
  g.fillStyle = p.band;
  g.fillRect(-bw, -h, bw * 2, h);
  poly(g, [-bw, -h], [-bw + 20, -h - d], [bw + 20, -h - d], [bw, -h]);
  g.fill();
  g.restore();
}

/** The big snowball, turned by `roll` radians: its dents go round with it. */
export function snowball(
  g: G,
  x: number,
  foot: number,
  r: number,
  roll: number,
) {
  const y = foot - r;
  const f = g.createRadialGradient(
    x - r * 0.4,
    y - r * 0.5,
    r * 0.08,
    x,
    y,
    r * 1.1,
  );
  f.addColorStop(0, "#ffffff");
  f.addColorStop(0.5, "#eef3fd");
  f.addColorStop(0.82, "#c5d3ee");
  f.addColorStop(1, "#9db0d9");
  ellipse(g, x, y, r, r, f);
  g.save();
  g.clip();
  g.translate(x, y);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.399 + roll,
      q = r * (0.2 + 0.72 * Math.sqrt((i + 0.4) / 9));
    g.save();
    g.translate(Math.cos(a) * q, Math.sin(a) * q);
    g.rotate(a + 1.2);
    g.beginPath();
    g.ellipse(0, 0, r * 0.15, r * 0.06, 0, 0, Math.PI * 2);
    g.fillStyle = "rgba(120,142,198,.3)";
    g.fill();
    g.beginPath();
    g.ellipse(0, 2.4, r * 0.14, r * 0.05, 0, 0, Math.PI * 2);
    g.fillStyle = "rgba(255,255,255,.75)";
    g.fill();
    g.restore();
  }
  g.restore();
  g.strokeStyle = "#46587f";
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
}

/**
 * The fire at the tail's tip, `size` 0 to 1, its foot at (x, y), leaning
 * `lean` px at its top. Three tongues inside one another, each swaying in
 * its own slow time.
 */
export function flame(
  g: G,
  x: number,
  y: number,
  size: number,
  lean: number,
  t: number,
) {
  if (size <= 0.01) return;
  const tongue = (
    h: number,
    w: number,
    salt: number,
    fill: string | CanvasGradient,
    line?: string,
  ) => {
    const s1 = Math.sin(t * 9 + salt) * w * 0.16,
      s2 = Math.sin(t * 13 + salt * 2.1) * w * 0.12;
    const tx = x + lean * (h / 150) + s1,
      ty = y - h * (1 + 0.05 * Math.sin(t * 11 + salt));
    g.beginPath();
    g.moveTo(tx, ty);
    g.bezierCurveTo(
      x + w * 0.35 + lean * 0.4 + s2,
      y - h * 0.62,
      x + w * 0.98 + s2,
      y - h * 0.42,
      x + w * 0.72,
      y - h * 0.13,
    );
    g.bezierCurveTo(
      x + w * 0.5,
      y + h * 0.05,
      x - w * 0.5,
      y + h * 0.05,
      x - w * 0.72,
      y - h * 0.13,
    );
    g.bezierCurveTo(
      x - w * 1.02 + s2,
      y - h * 0.42,
      x - w * 0.42 + s1,
      y - h * 0.5,
      x - w * 0.4 + lean * 0.3 + s1,
      y - h * 0.74,
    );
    g.quadraticCurveTo(x - w * 0.02, y - h * 0.62, tx, ty);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = 2.6;
      g.lineJoin = "round";
      g.stroke();
    }
  };
  const h = lerp(16, 168, size),
    w = lerp(8, 47, size);
  g.save();
  g.globalAlpha = clamp01(size * 8);
  const f = g.createLinearGradient(0, y - h, 0, y);
  f.addColorStop(0, "#ff5a24");
  f.addColorStop(0.55, "#ff8a2a");
  f.addColorStop(1, "#ffb03c");
  tongue(h, w, 0, f, "#a83a12");
  const f2 = g.createLinearGradient(0, y - h * 0.7, 0, y);
  f2.addColorStop(0, "#ffab35");
  f2.addColorStop(1, "#ffd85c");
  tongue(h * 0.68, w * 0.68, 1.4, f2);
  const f3 = g.createLinearGradient(0, y - h * 0.42, 0, y);
  f3.addColorStop(0, "#ffe886");
  f3.addColorStop(1, "#fffbe4");
  tongue(h * 0.4, w * 0.4, 2.6, f3);
  g.restore();
}
/** A little grey puff that swells, rises and thins out. */
export function puff(g: G, x: number, y: number, k: number) {
  if (k <= 0 || k >= 1) return;
  const a = clamp01(k * 6) * (1 - k) * 0.8;
  for (const [dx, dy, r] of [
    [0, 0, 15],
    [14, -11, 11],
    [-12, -13, 10],
    [3, -23, 9],
  ]) {
    const rr = r * (0.6 + 0.9 * k),
      px = x + dx * (0.7 + k),
      py = y + dy * (0.7 + k) - 52 * k;
    const f = g.createRadialGradient(
      px - rr * 0.3,
      py - rr * 0.35,
      1,
      px,
      py,
      rr,
    );
    f.addColorStop(0, `rgba(245,247,255,${a})`);
    f.addColorStop(0.7, `rgba(190,198,222,${a * 0.85})`);
    f.addColorStop(1, `rgba(170,180,212,0)`);
    ellipse(g, px, py, rr, rr, f);
  }
}
