/**
 * The big pine: the Plaza's pine painter made tall, snow on its boughs,
 * baubles, and one string of lights that starts at Voltkit's tail and winds
 * up to the star. The lights run along the string; none ever blinks.
 */
import { pine } from "../../../apps/client/src/plaza/paint/greenery";
import {
  canvas,
  clamp01,
  ease,
  ellipse,
  glow,
  hash,
  lerp,
  putStill,
  snowOn,
  spring,
  STILL,
  still,
  type G,
} from "./kit";
import { treeShade } from "./shadows";
import { LIGHTS, LIT, STAR } from "./story";

const X = 540;
const FOOT = 1316;
/** The Plaza's pine is 108 wide and 1.55 as tall. */
const PINE = 108;
const GROW = 3.55;
const TOP = FOOT - (PINE * 1.55 + 2) * GROW;
const BOTTOM = 1222;
export const STAR_AT = { x: X, y: TOP - 4 };

/** Half the tree's width at a height, inside its boughs' tips. */
const half = (y: number) => {
  const t = clamp01((BOTTOM - y) / (BOTTOM - TOP));
  return (PINE / 2) * GROW * (0.9 * (1 - t) ** 0.88 + 0.05);
};

interface Bulb {
  x: number;
  y: number;
  /** When it lights, seconds. */
  on: number;
  warm: number;
}
/** The string: rows that sag across the front, each joined to the next
 *  behind the tree, from the bottom left up. */
const ROWS = 8;
function rowPoint(row: number, u: number) {
  const t = row / (ROWS - 1);
  const y = lerp(BOTTOM - 28, TOP + 60, t ** 0.94);
  const w = half(y) * 0.95;
  // Every row climbs to the right: the string winds one way round.
  const climb = lerp(24, 10, t) * (u - 0.5);
  const sag = lerp(27, 10, t) * (1 - (2 * u - 1) ** 2);
  return { x: X - w + 2 * w * u, y: y + sag - climb };
}
const BULBS: Bulb[] = [];
{
  const all: Omit<Bulb, "on">[] = [];
  for (let r = 0; r < ROWS; r++) {
    const a = rowPoint(r, 0),
      b = rowPoint(r, 1);
    const n = Math.max(3, Math.round((b.x - a.x) / 32));
    for (let i = 0; i <= n; i++)
      all.push({ ...rowPoint(r, i / n), warm: hash(all.length, 31) });
  }
  all.forEach((b, i) =>
    BULBS.push({
      ...b,
      on: lerp(LIGHTS + 0.12, LIT, (i / (all.length - 1)) ** 0.82),
    }),
  );
}
/** Where the string starts: the cord to Voltkit's tail hangs from here. */
export const STRING_START = rowPoint(0, 0);

interface Bauble {
  x: number;
  y: number;
  r: number;
  red: boolean;
}
const BAUBLES: Bauble[] = [];
for (let r = 0; r < ROWS - 1; r++) {
  const n = [6, 5, 5, 4, 4, 3, 3, 2][r];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5 + (r % 2 ? 0.22 : -0.18)) / n;
    const a = rowPoint(r, u),
      b = rowPoint(r + 1, u);
    BAUBLES.push({
      x: lerp(a.x, b.x, 0.5) + (hash(r * 9 + i, 41) - 0.5) * 12,
      y: lerp(a.y, b.y, 0.52),
      r: lerp(12.5, 8.5, r / ROWS),
      red: (i + r) % 2 === 0,
    });
  }
}

function bauble(g: G, b: Bauble) {
  const { x, y, r } = b;
  // Its hook and cap, hanging from the bough above it.
  g.strokeStyle = "#5b4030";
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(x, y - r - 11);
  g.quadraticCurveTo(x + 3, y - r - 7, x, y - r - 3);
  g.stroke();
  g.fillStyle = "#d9a441";
  g.strokeStyle = "#6b3f1f";
  g.lineWidth = 1.1;
  g.beginPath();
  g.roundRect(x - r * 0.28, y - r - 4, r * 0.56, 5.5, 1.5);
  g.fill();
  g.stroke();
  const f = g.createRadialGradient(
    x - r * 0.35,
    y - r * 0.4,
    1,
    x,
    y,
    r * 1.05,
  );
  const [a, m, d] = b.red
    ? ["#ff8d7e", "#d62f3a", "#7d1226"]
    : ["#ffe9a4", "#eaa62d", "#8f5216"];
  f.addColorStop(0, a);
  f.addColorStop(0.5, m);
  f.addColorStop(1, d);
  ellipse(g, x, y, r, r, f);
  g.strokeStyle = b.red ? "#5e1020" : "#6b3f1f";
  g.lineWidth = 1.4;
  g.stroke();
  g.save();
  g.translate(x - r * 0.36, y - r * 0.42);
  g.rotate(-0.7);
  ellipse(g, 0, 0, r * 0.26, r * 0.15, "rgba(255,255,255,.9)");
  g.restore();
}

/** Everything of the tree that never moves, by day's light. */
function paintTree() {
  const tufts: [number, number, number][] = [];
  const bare = still((g) => {
    g.translate(X, FOOT);
    g.scale(GROW, GROW);
    // The painter's boughs, noted as it draws them: the snow lies on them.
    const real = g.arc.bind(g);
    g.arc = (x: number, y: number, r: number, a: number, b: number) => {
      tufts.push([x, y, r]);
      real(x, y, r, a, b);
    };
    pine(g as never, PINE, 40);
  });
  const caps = snowOn(bare, 24, { gap: 12, salt: 3, above: 4 });
  // Snow in the tree's own folds: on the outer boughs, along each tier.
  const snow = still((g) => {
    g.save();
    g.translate(X, FOOT);
    g.scale(GROW, GROW);
    const boughs = tufts.slice(0, tufts.length / 2);
    boughs.forEach(([x, y, r], i) => {
      const out = Math.abs(x) / (half(FOOT + y * GROW) / GROW);
      if (hash(i, 51) > 0.16 + out * 0.3) return;
      // A few small lumps each, no two alike, hanging down the bough.
      const lumps = [0, 1, 2, 3].map((k) => ({
        x: x + (k - 1.5) * r * 0.42 + (hash(i, 60 + k) - 0.5) * r * 0.2,
        y: y - r * (0.42 + 0.2 * hash(i, 65 + k)) + Math.abs(k - 1.5) * 0.7,
        r: r * (0.17 + 0.16 * hash(i, 70 + k)),
      }));
      for (const l of lumps)
        ellipse(g, l.x, l.y + 0.7, l.r * 1.3, l.r * 1.05, "#9fb4da");
      for (const l of lumps)
        ellipse(g, l.x, l.y, l.r * 1.25, l.r * 0.9, "#f4f8ff");
    });
    g.restore();
    putStill(g, caps);
  });
  // The string itself, and all that hangs on it.
  const trim = still((g) => {
    g.strokeStyle = "rgba(26,44,34,.75)";
    g.lineWidth = 2;
    for (let r = 0; r < ROWS; r++) {
      g.beginPath();
      for (let i = 0; i <= 24; i++) {
        const p = rowPoint(r, i / 24);
        g.lineTo(p.x, p.y - 5);
      }
      g.stroke();
    }
    for (const b of BAUBLES) bauble(g, b);
    for (const b of BULBS) {
      ellipse(g, b.x, b.y - 4.4, 2.3, 2.6, "#33473a");
      ellipse(g, b.x, b.y, 4, 5, "#8d7a5c");
    }
  });
  return { boughs: bare, snow, trim };
}

/** `art` in a light: multiplied by `tint`, keeping its own shape, and warmed
 *  round each bulb (`warm` 0 to 1, `reach` px). */
function graded(art: HTMLCanvasElement, tint: string, warm = 0, reach = 46) {
  const { c, g } = canvas(art.width, art.height);
  g.drawImage(art, 0, 0);
  g.globalCompositeOperation = "multiply";
  g.fillStyle = tint;
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = "destination-in";
  g.drawImage(art, 0, 0);
  if (!warm) return c;
  g.globalCompositeOperation = "source-atop";
  g.scale(STILL, STILL);
  for (const b of BULBS) {
    const f = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, reach);
    f.addColorStop(0, `rgba(255,206,112,${warm})`);
    f.addColorStop(0.4, `rgba(255,190,92,${warm * 0.38})`);
    f.addColorStop(1, "rgba(255,180,80,0)");
    g.fillStyle = f;
    g.fillRect(b.x - reach, b.y - reach, reach * 2, reach * 2);
  }
  return c;
}

export function makeTree() {
  const { boughs, snow, trim } = paintTree();
  const stack = (...layers: HTMLCanvasElement[]) =>
    still((g) => layers.forEach((c) => putStill(g, c)));
  const dark = graded(stack(boughs, snow, trim), "#66749f");
  // Lit by its own bulbs: the needles stay green and the snow white, each
  // warm only close to a bulb.
  const lit = stack(
    graded(boughs, "#d3dcc0", 0.5, 38),
    graded(snow, "#fbf4ec", 0.42, 20),
    graded(trim, "#f0e6d4", 0.2, 30),
  );
  const climbing = canvas(lit.width, lit.height);

  return {
    draw(g: G, t: number) {
      putStill(g, dark);
      if (t > LIGHTS) {
        // The light climbs with the string, its upper edge soft.
        const front = lerp(
          BOTTOM + 60,
          TOP - 160,
          clamp01((t - LIGHTS) / (LIT - LIGHTS)) ** 0.9,
        );
        const c = climbing.g;
        c.globalCompositeOperation = "copy";
        c.drawImage(lit, 0, 0);
        c.globalCompositeOperation = "destination-in";
        const f = c.createLinearGradient(0, front * 2, 0, (front + 150) * 2);
        f.addColorStop(0, "rgba(0,0,0,0)");
        f.addColorStop(1, "#000");
        c.fillStyle = f;
        c.fillRect(0, 0, lit.width, lit.height);
        putStill(g, climbing.c);
      }
      drift(g, ease(t, LIGHTS + 0.05, LIGHTS + 0.5));
      for (const [i, b] of BULBS.entries()) {
        const on = ease(t, b.on, b.on + 0.16);
        if (!on) continue;
        // A slow breath, each bulb in its own time: never a blink.
        const breath = 0.9 + 0.1 * Math.sin(t * 2.1 + i * 1.7);
        // The one just lit flares a little: the spark running up.
        const fresh = on * (1 - ease(t, b.on + 0.1, b.on + 0.5));
        glow(
          g,
          b.x,
          b.y,
          25 + 26 * fresh,
          "255,190,92",
          on * breath * (0.5 + 0.4 * fresh),
        );
        ellipse(g, b.x, b.y, 4.6, 5.8, `rgba(255,214,120,${on})`);
        ellipse(g, b.x, b.y, 2.7, 3.7, `rgba(255,251,232,${on})`);
      }
    },
    /** The star on the tip: dull until STAR, then it shines. */
    star(g: G, t: number) {
      const on = ease(t, STAR, STAR + 0.3);
      const { x, y } = STAR_AT;
      const pop = 1 + 0.16 * (spring(t, STAR, 0.7) - on);
      if (on) {
        glow(g, x, y, 250, "255,196,104", 0.4 * on);
        rays(g, x, y, on, t);
      }
      star(g, x, y, 47 * pop, on);
    },
  };
}
/** The snow banked up round the trunk, and the tree's shade on it. */
function drift(g: G, on: number) {
  treeShade(g, X, FOOT + 6);
  const y = FOOT + 9;
  const f = g.createLinearGradient(0, y - 20, 0, y + 9);
  const mix = (a: number[], b: number[], alpha: number) =>
    `rgba(${a.map((v, i) => Math.round(lerp(v, b[i], on))).join(",")},${alpha})`;
  f.addColorStop(0, mix([150, 162, 212], [247, 238, 222], 1));
  f.addColorStop(0.8, mix([138, 149, 200], [240, 230, 218], 1));
  // Its foot melts into the snow it lies on.
  f.addColorStop(1, mix([128, 138, 190], [232, 222, 214], 0));
  g.fillStyle = f;
  g.beginPath();
  g.moveTo(X - 62, y + 5);
  g.bezierCurveTo(X - 42, y - 6, X - 30, y - 17, X - 13, y - 16);
  g.bezierCurveTo(X, y - 11, X + 10, y - 19, X + 25, y - 16);
  g.bezierCurveTo(X + 38, y - 11, X + 46, y - 3, X + 64, y + 5);
  g.quadraticCurveTo(X, y + 13, X - 62, y + 5);
  g.filter = "blur(1.5px)";
  g.fill();
  g.filter = "none";
}
/** The star's rays: the three on top stop short of the wordmark. */
const RAYS = { up: 80, long: 150, short: 105 };
const rayLength = (i: number) =>
  i < 2 || i === 9 ? RAYS.up : i % 2 ? RAYS.short : RAYS.long;
/** Soft long rays that turn very slowly. */
function rays(g: G, x: number, y: number, on: number, t: number) {
  g.save();
  g.translate(x, y);
  g.rotate((t - STAR) * 0.05);
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 10; i++) {
    const len = rayLength(i) * on;
    const f = g.createLinearGradient(0, 0, 0, -len);
    f.addColorStop(0, `rgba(255,220,140,${0.3 * on})`);
    f.addColorStop(1, "rgba(255,220,140,0)");
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(-8, 0);
    g.lineTo(0, -len);
    g.lineTo(8, 0);
    g.fill();
    g.rotate(Math.PI / 5);
  }
  g.restore();
}
/** Five points, each folded down its middle: a lit side and a shaded one. */
function star(g: G, x: number, y: number, r: number, on: number) {
  const at = (i: number, k: number): [number, number] => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k];
  };
  const mix = (a: number[], b: number[]) =>
    `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], on))).join(",")})`;
  const light = mix([150, 142, 138], [255, 236, 150]),
    shade = mix([104, 98, 116], [246, 184, 58]);
  const outline = () => {
    g.beginPath();
    for (let i = 0; i < 10; i++) g.lineTo(...at(i, i % 2 ? 0.47 : 1));
    g.closePath();
  };
  g.lineJoin = "round";
  outline();
  g.strokeStyle = mix([58, 52, 74], [122, 70, 22]);
  g.lineWidth = 6;
  g.stroke();
  for (let i = 0; i < 10; i++) {
    g.fillStyle = i % 2 ? shade : light;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(...at(i, i % 2 ? 0.47 : 1));
    g.lineTo(...at(i + 1, i % 2 ? 1 : 0.47));
    g.closePath();
    g.fill();
    g.strokeStyle = g.fillStyle;
    g.lineWidth = 0.7;
    g.stroke();
  }
}
/** The cord from the string's start to the plug at the tail's tip. */
export function cord(g: G, to: { x: number; y: number }, t: number) {
  const a = { x: STRING_START.x + 2, y: STRING_START.y - 5 };
  const line = (dy: number) => {
    g.beginPath();
    g.moveTo(a.x, a.y + dy);
    g.bezierCurveTo(
      a.x - 6,
      a.y + 44 + dy,
      to.x + 30,
      to.y + 40 + dy,
      to.x + 9,
      to.y + 1 + dy,
    );
  };
  g.lineCap = "round";
  line(0);
  g.strokeStyle = "#1d2b26";
  g.lineWidth = 4.4;
  g.stroke();
  line(-0.8);
  g.strokeStyle = "#4b6a55";
  g.lineWidth = 1.5;
  g.stroke();
  // The socket the tail's tip sits in.
  g.save();
  g.translate(to.x + 8, to.y + 1);
  g.fillStyle = "#3a3f4a";
  g.strokeStyle = "#1b1d24";
  g.lineWidth = 1.6;
  g.beginPath();
  g.roundRect(-5, -8, 15, 16, 4);
  g.fill();
  g.stroke();
  g.fillStyle = "rgba(255,255,255,.3)";
  g.fillRect(-2, -5.6, 9, 2.4);
  g.restore();
  const on = ease(t, LIGHTS, LIGHTS + 0.1);
  if (on) glow(g, to.x, to.y, 40, "150,240,255", 0.4 * on);
}
