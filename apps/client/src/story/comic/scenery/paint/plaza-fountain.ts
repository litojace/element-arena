/**
 * The wishing fountain at eye level: the Plaza's own (plaza-fountain-art.ts:
 * dressed stone, a coping, two bowls on fluted pillars, the long gem over
 * them), larger. Its water is apart, so it can move and falter: the falls
 * (`bowls` paints the stone alone, `falls` what runs off it) and the jets
 * (plaza-jets.ts), which a panel places as props.
 */
import {
  blob,
  bloom,
  css,
  fbm,
  hex,
  ink,
  mix,
  pen,
  rng,
  texture,
  type Ctx,
  type RGB,
} from "./brush";
import { onSquare } from "./plaza-view";
import { gemFaces } from "../../../../plaza/plaza-fountain-water";

const TAU = Math.PI * 2;
const STONE = hex("#e6dcc6");
const STONE_LIT = hex("#fffaf0");
const STONE_DARK = hex("#8f8268");
const JOINT = hex("#78684e");
const WATER = {
  lit: hex("#a8f2ff"),
  mid: hex("#43bcdc"),
  deep: hex("#1b7aa6"),
};
const FOAM: RGB = [236, 251, 255];

const FOOT = onSquare(0, 0);
/** The basin: its rim's half width and depth, the rim's height, the wall's. */
const BASIN = { x: FOOT.x, foot: FOOT.y, rx: 372, ry: 66, wall: 74 } as const;
const RIM = BASIN.foot - BASIN.wall;
/** The water inside its coping, a little under the rim. */
export const POOL = { x: BASIN.x, y: RIM + 6, rx: 332, ry: 54 } as const;

/** The bowls and pillars over it, in a box of their own. */
export const TIERS_BOX = { w: 560, h: 560 } as const;
/** Where its first pillar stands in the box: over the falls' near landings. */
const BOTTOM = TIERS_BOX.h - 46;
/** The box's foot in the painting: the pillar stands in the pool's middle. */
export const TIERS_FOOT = { x: POOL.x, y: POOL.y + 6 + 46 } as const;
const MID = TIERS_BOX.w / 2;
const BOWLS = [
  { y: BOTTOM - 132, rx: 196, ry: 30, deep: 50 },
  { y: BOTTOM - 262, rx: 104, ry: 16, deep: 30 },
] as const;
/** The gem's middle over the box's foot. */
const GEM_Y = 100;
/** Where the jet out of the top bowl springs, over the pool's middle. */
export const TOP_JET = TIERS_FOOT.y - (TIERS_BOX.h - BOWLS[1].y);

/** Stone round a cylinder: lit from the west, dark round to the east. */
function round(c: Ctx, x0: number, x1: number) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, css(mix(STONE, STONE_DARK, 0.25)));
  g.addColorStop(0.24, css(STONE_LIT));
  g.addColorStop(0.58, css(STONE));
  g.addColorStop(1, css(STONE_DARK));
  return g;
}

/** Weathering inside the current clip. */
const weather = (
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
) =>
  texture(c, x, y, w, h, 1.5, (px, py) => {
    const n =
      fbm(px / 26, py / 22, seed, 3) -
      0.5 +
      (fbm(px / 5, py / 5, seed, 2) - 0.5) * 0.6;
    const to = n > 0 ? STONE_LIT : JOINT;
    return [to[0], to[1], to[2], Math.min(120, Math.abs(n) * 210)];
  });

function pool(c: Ctx, x: number, y: number, rx: number, ry: number) {
  const path = () => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
  };
  c.save();
  path();
  c.clip();
  const g = c.createLinearGradient(0, y - ry, 0, y + ry);
  g.addColorStop(0, css(WATER.deep));
  g.addColorStop(0.45, css(WATER.mid));
  g.addColorStop(1, css(mix(WATER.mid, WATER.lit, 0.45)));
  c.fillStyle = g;
  c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  texture(c, x - rx, y - ry, rx * 2, ry * 2, 1.5, (px, py) => {
    const n = fbm(px / 40, py / 5, 17, 3) - 0.5;
    const to = n > 0 ? WATER.lit : WATER.deep;
    return [to[0], to[1], to[2], Math.min(150, Math.abs(n) * 330)];
  });
  // The shade of the wall it stands in, along its far edge.
  c.beginPath();
  c.ellipse(x, y - 3, rx, ry, 0, Math.PI, TAU);
  c.strokeStyle = css([18, 56, 86], 0.45);
  c.lineWidth = pen(14);
  c.stroke();
  c.restore();
  path();
  ink(c, 1.6, 0.4);
}

/** The basin on the square: its wall of dressed stone, the coping, the pool. */
export function basin(c: Ctx) {
  const { x, foot, rx, ry, wall } = BASIN;
  const front = () => {
    c.beginPath();
    c.ellipse(x, RIM, rx - 8, ry - 2, 0, Math.PI, 0, true);
    c.ellipse(x, foot, rx - 8, ry - 2, 0, 0, Math.PI);
    c.closePath();
  };
  front();
  c.fillStyle = round(c, x - rx, x + rx);
  c.fill();
  c.save();
  front();
  c.clip();
  weather(c, x - rx, RIM - 4, rx * 2, wall + ry + 8, 5);
  // Two courses of blocks, their joints staggered, closer toward the sides.
  for (let row = 0; row < 2; row++) {
    const top = (row * wall) / 2;
    c.strokeStyle = css(JOINT, 0.75);
    c.lineWidth = pen(2.2);
    c.beginPath();
    c.ellipse(x, RIM + top, rx - 8, ry - 2, 0, 0, Math.PI);
    c.stroke();
    for (let k = 0; k <= 22; k++) {
      const a = ((k + (row ? 0.5 : 0)) / 22) * Math.PI;
      const px = x + Math.cos(a) * (rx - 8),
        py = RIM + top + Math.sin(a) * (ry - 2);
      c.strokeStyle = css(JOINT, 0.75);
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px, py + wall / 2);
      c.stroke();
      c.strokeStyle = css(STONE_LIT, 0.55);
      c.beginPath();
      c.moveTo(px + 2.4, py + 3);
      c.lineTo(px + 2.4, py + wall / 2 - 3);
      c.stroke();
    }
  }
  // Damp and moss at its foot, shade under the coping.
  const g = c.createLinearGradient(0, RIM + ry, 0, foot + ry);
  g.addColorStop(0, css(JOINT, 0));
  g.addColorStop(1, css([74, 84, 52], 0.5));
  c.fillStyle = g;
  c.fillRect(x - rx, RIM, rx * 2, wall + ry);
  c.strokeStyle = css([52, 40, 26], 0.42);
  c.lineWidth = pen(16);
  c.beginPath();
  c.ellipse(x, RIM + 8, rx - 6, ry - 1, 0, 0, Math.PI);
  c.stroke();
  c.restore();
  front();
  ink(c, 2.2, 0.7);
  // The coping: a ring of stones with its own thickness, lit on top.
  const lip = 15;
  const edge = () => {
    c.beginPath();
    c.ellipse(x, RIM, rx, ry, 0, Math.PI, 0, true);
    c.ellipse(x, RIM + lip, rx, ry, 0, 0, Math.PI);
    c.closePath();
  };
  edge();
  c.fillStyle = round(c, x - rx, x + rx);
  c.fill();
  c.save();
  edge();
  c.clip();
  weather(c, x - rx, RIM, rx * 2, ry + lip, 8);
  c.restore();
  edge();
  ink(c, 2, 0.6);
  const ring = () => {
    c.beginPath();
    c.ellipse(x, RIM, rx, ry, 0, 0, TAU);
    c.ellipse(x, RIM, POOL.rx + 2, POOL.ry + 1, 0, 0, TAU, true);
    c.closePath();
  };
  // (Under the ring's hole lie the inner wall, then the water.)
  c.beginPath();
  c.ellipse(x, RIM, rx - 4, ry - 2, 0, 0, TAU);
  c.fillStyle = css(mix(STONE, STONE_DARK, 0.62));
  c.fill();
  c.save();
  c.beginPath();
  c.ellipse(x, RIM, POOL.rx + 2, POOL.ry + 1, 0, 0, TAU);
  c.clip();
  pool(c, POOL.x, POOL.y, POOL.rx, POOL.ry);
  c.restore();
  ring();
  c.fillStyle = css(mix(STONE, STONE_LIT, 0.45));
  c.fill();
  c.save();
  ring();
  c.clip();
  weather(c, x - rx, RIM - ry, rx * 2, ry * 2, 11);
  c.lineWidth = pen(1.8);
  for (let k = 0; k < 36; k++) {
    const a = ((k + 0.5) / 36) * TAU,
      [cs, sn] = [Math.cos(a), Math.sin(a)];
    c.strokeStyle = css(JOINT, 0.6);
    c.beginPath();
    c.moveTo(x + cs * POOL.rx, RIM + sn * POOL.ry);
    c.lineTo(x + cs * rx, RIM + sn * ry);
    c.stroke();
  }
  c.restore();
  c.beginPath();
  c.ellipse(x, RIM, rx, ry, 0, 0, TAU);
  ink(c, 1.8, 0.55);
  c.beginPath();
  c.ellipse(x, RIM, POOL.rx + 2, POOL.ry + 1, 0, 0, TAU);
  ink(c, 1.8, 0.6);
}

function pillar(c: Ctx, top: number, foot: number, r: number) {
  const x = MID;
  c.fillStyle = round(c, x - r, x + r);
  c.fillRect(x - r, top, r * 2, foot - top);
  c.save();
  c.beginPath();
  c.rect(x - r, top, r * 2, foot - top);
  c.clip();
  weather(c, x - r, top, r * 2, foot - top, 3);
  for (let k = -3; k <= 3; k++) {
    const gx = x + Math.sin((k / 3.6) * (Math.PI / 2)) * r;
    c.strokeStyle = css(JOINT, 0.42);
    c.lineWidth = pen(2);
    c.beginPath();
    c.moveTo(gx, top);
    c.lineTo(gx, foot);
    c.stroke();
  }
  // The bowl over it throws its shade down it.
  const g = c.createLinearGradient(0, top, 0, top + 40);
  g.addColorStop(0, css([52, 40, 26], 0.5));
  g.addColorStop(1, css([52, 40, 26], 0));
  c.fillStyle = g;
  c.fillRect(x - r, top, r * 2, 40);
  c.restore();
  c.beginPath();
  c.rect(x - r, top, r * 2, foot - top);
  ink(c, 1.8, 0.6);
  // A moulded ring at its foot.
  c.beginPath();
  c.ellipse(x, foot - 5, r + 10, 9, 0, 0, TAU);
  c.fillStyle = round(c, x - r - 10, x + r + 10);
  c.fill();
  ink(c, 1.8, 0.6);
}

function bowl(c: Ctx, b: (typeof BOWLS)[number]) {
  const { y, rx, ry, deep } = b,
    x = MID;
  const cup = () => {
    c.beginPath();
    c.moveTo(x - rx, y);
    c.bezierCurveTo(
      x - rx * 0.96,
      y + deep * 0.95,
      x - rx * 0.5,
      y + deep + ry * 0.4,
      x,
      y + deep + ry * 0.4,
    );
    c.bezierCurveTo(
      x + rx * 0.5,
      y + deep + ry * 0.4,
      x + rx * 0.96,
      y + deep * 0.95,
      x + rx,
      y,
    );
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI);
    c.closePath();
  };
  // (The body under the lip's near edge.)
  c.beginPath();
  c.moveTo(x - rx, y);
  c.bezierCurveTo(
    x - rx * 0.96,
    y + deep * 0.95,
    x - rx * 0.5,
    y + deep + ry * 0.4,
    x,
    y + deep + ry * 0.4,
  );
  c.bezierCurveTo(
    x + rx * 0.5,
    y + deep + ry * 0.4,
    x + rx * 0.96,
    y + deep * 0.95,
    x + rx,
    y,
  );
  c.closePath();
  c.fillStyle = round(c, x - rx, x + rx);
  c.fill();
  ink(c, 2, 0.65);
  c.save();
  cup();
  c.clip();
  weather(c, x - rx, y, rx * 2, deep + ry, 9);
  // A carved band of scallops, and shade toward the pillar.
  for (let k = -9; k <= 9; k++) {
    const a = Math.PI / 2 + (k / 9.6) * (Math.PI / 2);
    c.strokeStyle = css(JOINT, 0.5);
    c.lineWidth = pen(1.8);
    c.beginPath();
    c.arc(
      x + Math.cos(a) * rx * 0.96,
      y + Math.sin(a) * ry + deep * 0.22,
      rx * 0.07 * Math.max(0.35, Math.sin(a)),
      0,
      Math.PI,
    );
    c.stroke();
  }
  blob(c, x, y + deep + ry, rx * 0.8, deep * 0.7, [52, 40, 26], 0.42);
  c.restore();
  // The lip, and its water.
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fillStyle = css(mix(STONE, STONE_LIT, 0.55));
  c.fill();
  ink(c, 1.8, 0.6);
  pool(c, x, y + 1.5, rx - 13, ry - 5);
}

/** The gem over the fountain, the Plaza's own cut (plaza-fountain-water.ts). */
function gem(c: Ctx) {
  const k = 1.75;
  bloom(c, MID, GEM_Y, 88, 88, [150, 226, 255], 0.5);
  c.save();
  c.translate(MID, GEM_Y);
  c.scale(k, k);
  for (const f of gemFaces(0.42)) {
    c.beginPath();
    f.pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.closePath();
    c.fillStyle = `hsl(192 ${92 - f.lit * 12}% ${50 + f.lit * 32}%)`;
    c.fill();
    if (f.shine > 0.04) {
      c.fillStyle = `rgba(255,255,255,${Math.min(0.85, f.shine * 0.9)})`;
      c.fill();
    }
    c.strokeStyle = "hsla(192,100%,92%,.55)";
    c.lineWidth = pen(1);
    c.stroke();
  }
  c.restore();
}

/** Two pillars, two bowls, and the gem: the stone alone. */
export function tiers(c: Ctx) {
  pillar(c, BOWLS[0].y + 40, BOTTOM, 38);
  bowl(c, BOWLS[0]);
  pillar(c, BOWLS[1].y + 22, BOWLS[0].y + 6, 24);
  bowl(c, BOWLS[1]);
  gem(c);
}

/**
 * The water off both bowls' lips: streams, foam where they land. In two
 * pictures (`beat` 0 and 1) a half beat apart, which a panel fades between
 * while it runs.
 */
export function falls(c: Ctx, beat: 0 | 1) {
  const r = rng(41 + beat);
  const lands = [
    { y: BOTTOM - 2, rx: 236, ry: 30 },
    { y: BOWLS[0].y + 1, rx: 140, ry: 17 },
  ] as const;
  BOWLS.forEach((b, i) => {
    const land = lands[i],
      n = i ? 13 : 23;
    for (let k = 0; k < n; k++) {
      const a = ((k + 0.5) / n) * Math.PI;
      const [cs, sn] = [Math.cos(a), Math.sin(a)];
      const p = [MID + cs * b.rx, b.y + sn * b.ry],
        q = [MID + cs * land.rx, land.y + sn * land.ry];
      const run = () => {
        c.beginPath();
        c.moveTo(p[0], p[1]);
        c.quadraticCurveTo(
          p[0] + cs * (land.rx - b.rx) * 0.9,
          p[1] + 14,
          q[0],
          q[1],
        );
      };
      c.lineCap = "round";
      c.setLineDash([]);
      run();
      c.strokeStyle = css(FOAM, 0.42);
      c.lineWidth = pen(i ? 5 : 6.5);
      c.stroke();
      run();
      c.setLineDash([22 + r() * 16, 14 + r() * 20]);
      c.lineDashOffset = r() * 60;
      c.strokeStyle = css([255, 255, 255], 0.85);
      c.lineWidth = pen(i ? 2.2 : 2.8);
      c.stroke();
      c.setLineDash([]);
      blob(c, q[0], q[1], i ? 9 : 14, i ? 3.4 : 5, FOAM, 0.8);
      c.beginPath();
      const ring = 10 + r() * 12;
      c.ellipse(q[0], q[1], ring, ring * 0.26, 0, 0, TAU);
      c.strokeStyle = css(FOAM, 0.45);
      c.lineWidth = pen(1.8);
      c.stroke();
    }
  });
}
