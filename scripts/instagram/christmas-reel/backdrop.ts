/**
 * The night behind everyone: the sky, the Plaza's own painted houses graded
 * to night with their windows lit, and the snowy ground. Painted once.
 */
import manifest from "../../../apps/client/src/plaza/painted/manifest.json";
import {
  canvas,
  ellipse,
  glow,
  H,
  hash,
  picture,
  putStill,
  snowOn,
  still,
  W,
  type G,
} from "./kit";

const FILES = import.meta.glob(
  "../../../apps/client/src/plaza/painted/plaza-house-*.webp",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
interface House {
  file: string;
  w: number;
  h: number;
  ax: number;
  ay: number;
  meta: { win: number[][]; lamp: number[] };
}
const HOUSES = Object.values(
  manifest.sprites as unknown as Record<string, House>,
).filter((s) => s.file.startsWith("plaza-house-"));
const house = (roof: string) => {
  const found = HOUSES.find((s) => s.file.includes(`roof-${roof}`));
  if (!found) throw new Error(`no painted house with roof ${roof}`);
  return found;
};
/** The street, back to front: a roof's colour, the door's x, the size. */
const STREET: [string, number, number][] = [
  ["3f6fd0", 592, 1.32],
  ["e8564a", 30, 1.36],
  ["8a4ad0", 842, 1.36],
  ["2a8a7a", 300, 1.36],
  ["ef7a3a", 1105, 1.36],
];
const STREET_FOOT = 978;
/** Pixels a house unit is painted at here. */
const SHARP = 3;

async function nightHouse(s: House, salt: number) {
  const url = Object.entries(FILES).find(([k]) => k.endsWith("/" + s.file))![1];
  const im = await picture(url);
  const { c, g } = canvas(s.w * SHARP, s.h * SHARP);
  g.scale(SHARP, SHARP);
  g.drawImage(im, 0, 0, s.w, s.h);
  g.globalCompositeOperation = "source-atop";
  const night = g.createLinearGradient(0, 0, 0, s.h);
  night.addColorStop(0, "rgba(24,32,82,.52)");
  night.addColorStop(1, "rgba(38,46,98,.5)");
  g.fillStyle = night;
  g.fillRect(0, 0, s.w, s.h);
  g.globalCompositeOperation = "source-over";
  const caps = snowOn(c, 15, { once: true, salt });
  for (const [x, y, w, h] of s.meta.win) window_(g, s.ax + x, s.ay + y, w, h);
  const [lx, ly] = s.meta.lamp;
  glow(g, s.ax + lx, s.ay + ly, 24, "255,190,96", 0.7);
  ellipse(g, s.ax + lx, s.ay + ly, 2.6, 3.4, "#ffe9b0");
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 0.92;
  g.drawImage(caps, 0, 0);
  g.restore();
  return c;
}
/** A lit window: warm glass, curtains, its bars, snow on the flower box. */
function window_(g: G, x: number, y: number, w: number, h: number) {
  const glass = g.createLinearGradient(x, y, x, y + h);
  glass.addColorStop(0, "#ffd88a");
  glass.addColorStop(0.6, "#ffc062");
  glass.addColorStop(1, "#f39a45");
  g.save();
  g.beginPath();
  g.roundRect(x + 1.4, y + 1.4, w - 2.8, h - 2.2, 2.2);
  g.clip();
  g.fillStyle = glass;
  g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(255,240,205,.75)";
  for (const s of [0, 1]) {
    const ex = s ? x + w : x,
      to = s ? -1 : 1;
    g.beginPath();
    g.moveTo(ex, y);
    g.lineTo(ex + to * w * 0.34, y);
    g.quadraticCurveTo(
      ex + to * w * 0.3,
      y + h * 0.6,
      ex + to * w * 0.1,
      y + h,
    );
    g.lineTo(ex, y + h);
    g.fill();
  }
  g.fillStyle = "#6d5048";
  g.fillRect(x + w / 2 - 0.8, y, 1.6, h);
  g.fillRect(x, y + h * 0.5 - 0.8, w, 1.6);
  g.restore();
  glow(g, x + w / 2, y + h / 2, w * 1.25, "255,178,84", 0.42);
  g.fillStyle = "#e6edfb";
  g.beginPath();
  g.moveTo(x - 2, y + h + 5);
  for (let i = 0; i <= 6; i++) {
    const px = x - 2 + ((w + 4) * i) / 6;
    g.quadraticCurveTo(px - (w + 4) / 12, y + h - 1.5 - (i % 2), px, y + h + 1);
  }
  g.lineTo(x + w + 2, y + h + 5);
  g.closePath();
  g.fill();
}

export function sky(g: G) {
  const f = g.createLinearGradient(0, 0, 0, 1000);
  f.addColorStop(0, "#131638");
  f.addColorStop(0.45, "#1f2a63");
  f.addColorStop(1, "#47589c");
  g.fillStyle = f;
  g.fillRect(0, 0, W, 1010);
  for (let i = 0; i < 90; i++)
    ellipse(
      g,
      hash(i, 1) * W,
      hash(i, 2) ** 1.4 * 640,
      0.8 + hash(i, 3) * 1.1,
      0.8 + hash(i, 3) * 1.1,
      `rgba(255,246,222,${0.25 + hash(i, 4) * 0.5})`,
    );
}
/** Far pines, hazy, between the roofs. */
function farPines(g: G) {
  for (let i = 0; i < 19; i++) {
    const x = i * 62 - 20 + hash(i, 7) * 30,
      h = 190 + hash(i, 8) * 130,
      w = h * 0.36,
      foot = 960;
    g.fillStyle = "#33437f";
    g.beginPath();
    for (let k = 0; k < 4; k++) {
      const y = foot - h + (h * k) / 4.6,
        half = (w * (k + 1.4)) / 5.4;
      g.moveTo(x, y);
      g.quadraticCurveTo(x - half * 0.4, y + h * 0.2, x - half, y + h * 0.3);
      g.lineTo(x + half, y + h * 0.3);
      g.quadraticCurveTo(x + half * 0.4, y + h * 0.2, x, y);
    }
    g.fill();
  }
}
export function ground(g: G) {
  const edge = () => {
    g.beginPath();
    g.moveTo(0, 992);
    g.bezierCurveTo(260, 974, 420, 984, 620, 982);
    g.bezierCurveTo(820, 980, 960, 972, W, 984);
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.closePath();
  };
  const f = g.createLinearGradient(0, 975, 0, H);
  f.addColorStop(0, "#a9b6dc");
  f.addColorStop(0.22, "#c3cfec");
  f.addColorStop(0.6, "#d3dcf3");
  f.addColorStop(1, "#aebbe0");
  edge();
  g.fillStyle = f;
  g.fill();
  g.save();
  edge();
  g.clip();
  // Soft drifts: a lit crest with its cool side under it, bigger nearer.
  g.filter = "blur(9px)";
  for (let i = 0; i < 26; i++) {
    const near = hash(i, 11) ** 0.8;
    const y = 1015 + near * 860,
      x = hash(i, 12) * W,
      rx = 70 + near * 170,
      ry = 7 + near * 17;
    const d = g.createLinearGradient(0, y - ry, 0, y + ry);
    d.addColorStop(0, "rgba(255,255,255,.34)");
    d.addColorStop(0.45, "rgba(255,255,255,.05)");
    d.addColorStop(0.5, "rgba(112,130,186,.16)");
    d.addColorStop(1, "rgba(112,130,186,0)");
    ellipse(g, x, y, rx, ry, d);
  }
  g.filter = "none";
  // The snow's grain, and a few crystals.
  for (let i = 0; i < 1500; i++) {
    const near = hash(i, 13);
    const y = 1000 + near * 910;
    g.fillStyle = i % 3 ? "rgba(112,130,186,.16)" : "rgba(255,255,255,.55)";
    g.fillRect(hash(i, 14) * W, y, 2 + near * 5, 1 + near * 0.7);
  }
  g.restore();
}

export async function paintBackdrop() {
  const { sky: back, front } = await paintBackdropLayers();
  return still((g) => {
    putStill(g, back);
    putStill(g, front);
  });
}

/**
 * The same night in two layers, for what happens between them: the sky
 * alone, and everything in front of it (pines, houses, haze, snow), so
 * fireworks can sink behind the roofs instead of ending on a line.
 */
export async function paintBackdropLayers() {
  const houses = await Promise.all(
    STREET.map(async ([roof, x, size], i) => {
      const s = house(roof);
      return { s, x, size, art: await nightHouse(s, 20 + i * 9) };
    }),
  );
  const front = still((g) => {
    farPines(g);
    for (const { s, x, size, art } of houses)
      g.drawImage(
        art,
        x - s.ax * size,
        STREET_FOOT - s.ay * size,
        s.w * size,
        s.h * size,
      );
    // A veil of cold air over the street, so the friends stand out.
    const haze = g.createLinearGradient(0, 640, 0, 985);
    haze.addColorStop(0, "rgba(70,86,150,0)");
    haze.addColorStop(1, "rgba(92,108,172,.34)");
    g.fillStyle = haze;
    g.fillRect(0, 640, W, 350);
    ground(g);
    // The windows' light on the snow before the doors.
    for (const { s, x, size } of houses)
      for (const [wx, , w] of s.meta.win)
        glow(g, x + (wx + w / 2) * size, 1004, 66, "255,176,92", 0.2);
  });
  return { sky: still(sky), front };
}
