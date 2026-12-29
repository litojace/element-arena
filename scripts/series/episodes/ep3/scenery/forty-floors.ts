/**
 * Between shots 2 and 3: forty floors. The tower from down in the street, in
 * the rain, its top lost in the neon's glow; a light jumps up the stairwell's
 * windows, quicker and quicker, and we cut to the door that bangs open.
 */
import {
  css,
  hex,
  mix,
  rng,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { clamp } from "../../../engine/time";
import { drawThreads } from "../roof/rain";
import {
  seenFromTheStreet,
  standWall,
  uprightPath,
  type Seen,
} from "./looking-up";
import type { Scenery } from "./scenery";
import {
  FLOOR,
  FLOORS,
  STAIR_WINDOW,
  STAIR_WINDOW_X,
  TOWER,
  paintTower,
} from "./tower-art";

const SECONDS = 1.38;
/** The tower stands across the street, its middle before us. */
const TOWER_AT = { z: 2600, left: -TOWER.wide / 2 } as const;
/** The climb: from the lowest window whole in the picture to the last. */
const CLIMB = { from: 3, to: FLOORS - 1, ends: 1.32, quickens: 2.1 } as const;
/** The light comes on in that long, and is gone that long after. */
const COMES = 0.05,
  FADES = 0.075;
/** Between these rows of the picture the tower's top melts into the glow. */
const LOST = { from: 150, to: 330 } as const;
/** The camera creeps closer by so much. */
const CREEP = 0.025;

/** When the light reaches each window, in order: a step's sound, too. */
export const STEPS_AT: readonly number[] = Array.from(
  { length: CLIMB.to - CLIMB.from + 1 },
  (_, k) => CLIMB.ends * (k / (CLIMB.to - CLIMB.from)) ** (1 / CLIMB.quickens),
);
/** How bright the `k`th window is, 0 to 1. The first is lit when we come,
 *  the last until we leave. */
function brightAt(t: number, k: number) {
  const on = STEPS_AT[k],
    off = STEPS_AT[k + 1] ?? Infinity;
  if (t < on) return 0;
  const came = k ? clamp((t - on) / COMES + 0.4) : 1;
  return t < off ? came : Math.exp(-(t - off) / FADES);
}

/** Other houses, further off and paler, with few windows lit. */
const HOUSES = [
  { x: [-2900, -1500], high: 5200, z: 4300 },
  { x: [1650, 3100], high: 6400, z: 4600 },
  { x: [-4600, -3100], high: 7600, z: 6200 },
  { x: [-1900, -950], high: 9800, z: 7400 },
  { x: [1150, 2500], high: 11200, z: 7800 },
  { x: [3300, 4900], high: 8600, z: 6600 },
] as const;
function drawHouses(c: CanvasRenderingContext2D) {
  const r = rng(88);
  for (const { x, high, z } of [...HOUSES].sort((a, b) => b.z - a.z)) {
    const far = (z - 4000) / 4400,
      wall = c.createLinearGradient(0, 300, 0, 1560);
    wall.addColorStop(0, css(mix(hex("#4a2c66"), hex("#56356f"), far)));
    wall.addColorStop(1, css(mix(hex("#1d1838"), hex("#33254f"), far)));
    c.fillStyle = wall;
    c.fill(uprightPath([x[0], x[1]], [0, high], z));
    for (let up = 150; up < high - 250; up += 330)
      for (let at = x[0] + 90; at < x[1] - 200; at += 270) {
        const lit = r() < 0.16,
          warm = r() < 0.55 ? "214,158,112" : "122,140,214";
        c.fillStyle = lit
          ? `rgba(${warm},${0.5 - far * 0.2})`
          : "rgba(12,9,30,.4)";
        c.fill(uprightPath([at, at + 140], [up, up + 170], z));
      }
  }
}
/** Pink and cyan, from signs one can't see from here. */
function drawGlow(c: CanvasRenderingContext2D, k: number) {
  c.save();
  c.globalCompositeOperation = "screen";
  for (const [x, y, r, color, alpha] of [
    [470, 60, 760, "255,84,190", 0.62],
    [660, 20, 560, "74,196,255", 0.4],
    [560, 120, 300, "255,170,226", 0.5],
  ] as const) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${color},${alpha * k})`);
    g.addColorStop(0.45, `rgba(${color},${alpha * k * 0.34})`);
    g.addColorStop(1, `rgba(${color},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, FRAME.width, 900);
  }
  c.restore();
}
/** Where the wet street begins: the walls' foot. */
const GROUND = Math.round(seenFromTheStreet(0, 0, TOWER_AT.z).y);

function drawStreet(c: CanvasRenderingContext2D, tower: HTMLCanvasElement) {
  const { width, height } = FRAME,
    road = c.createLinearGradient(0, GROUND, 0, height);
  road.addColorStop(0, "#2a2148");
  road.addColorStop(1, "#151230");
  c.fillStyle = road;
  c.fillRect(0, GROUND, width, height - GROUND);
  // The house stands on its head in the wet, a little torn by the drops.
  const { canvas, c: wet } = newCanvas(width, height);
  standWall(
    wet,
    tower,
    { left: TOWER_AT.left, wide: TOWER.wide, high: TOWER.high },
    TOWER_AT.z,
    [GROUND, height],
  );
  c.save();
  c.globalAlpha = 0.42;
  c.filter = "blur(3px)";
  for (let y = GROUND; y < height; y += 4) {
    const torn = Math.sin(y * 0.21) * 2 + Math.sin(y * 0.077) * 5,
      sways = torn * ((y - GROUND) / (height - GROUND));
    c.drawImage(canvas, 0, y, width, 4, sways, y, width, 4);
  }
  c.restore();
  // The sidewalk before the house, and its curb.
  const strip = (z: number, thick: number, color: string) => {
    const { y } = seenFromTheStreet(0, 0, z);
    c.fillStyle = color;
    c.fillRect(0, y, width, thick);
  };
  c.fillStyle = "rgba(126,114,160,.3)";
  const curb = seenFromTheStreet(0, 0, 1750).y;
  c.fillRect(0, GROUND, width, curb - GROUND);
  strip(1750, 5, "rgba(196,186,226,.75)");
  strip(1700, 9, "rgba(20,13,38,.75)");
  const { canvas: shine, c: s } = newCanvas(width, height);
  s.filter = "blur(26px)";
  for (const [x, y, w, h, color] of [
    [330, 1790, 250, 36, "rgba(255,96,190,.4)"],
    [800, 1850, 280, 40, "rgba(86,190,255,.3)"],
    [560, 1690, 170, 18, "rgba(255,150,214,.26)"],
  ] as const) {
    s.fillStyle = color;
    s.beginPath();
    s.ellipse(x, y, w, h, 0, 0, 7);
    s.fill();
  }
  c.drawImage(shine, 0, 0);
}
/** A street lamp on the sidewalk, `x` across: it stands on its own mirror. */
const LAMP = { x: -790, z: 1830, high: 470 } as const;
function drawStreetLamp(c: CanvasRenderingContext2D) {
  const foot = seenFromTheStreet(LAMP.x, 0, LAMP.z),
    top = seenFromTheStreet(LAMP.x, LAMP.high, LAMP.z),
    head = seenFromTheStreet(LAMP.x + 110, LAMP.high + 14, LAMP.z);
  const pole = (wide: number, color: string) => {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(foot.x, foot.y);
    c.lineTo(top.x, top.y);
    c.quadraticCurveTo(top.x, top.y - 34, head.x, head.y - 20);
    c.stroke();
  };
  c.save();
  c.lineCap = "round";
  c.fillStyle = "#1a1026";
  c.beginPath();
  c.ellipse(foot.x, foot.y, 24, 8, 0, 0, 7);
  c.fill();
  pole(15, "#1a1026");
  pole(9, "#57506f");
  c.translate(-2, 0);
  pole(2.4, "#a79fc0");
  c.translate(2, 0);
  c.fillStyle = "#1a1026";
  c.beginPath();
  c.ellipse(head.x, head.y - 18, 34, 15, 0, Math.PI, 0);
  c.fill();
  c.fillStyle = "#ffd9a0";
  c.beginPath();
  c.ellipse(head.x, head.y - 18, 26, 9, 0, 0, Math.PI);
  c.fill();
  const g = c.createRadialGradient(
    ...([head.x, head.y - 14, 4] as const),
    ...([head.x, head.y - 14, 210] as const),
  );
  g.addColorStop(0, "rgba(255,196,124,.55)");
  g.addColorStop(0.3, "rgba(255,170,110,.17)");
  g.addColorStop(1, "rgba(255,160,110,0)");
  c.fillStyle = g;
  c.fillRect(head.x - 210, head.y - 224, 420, 420);
  c.restore();
}

/** All that stands still. */
function paintStreet() {
  const { width, height } = FRAME,
    { canvas, c } = newCanvas(width, height),
    tower = paintTower();
  const sky = c.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, "#4b2160");
  sky.addColorStop(1, "#1a1438");
  c.fillStyle = sky;
  c.fillRect(0, 0, width, height);
  drawHouses(c);
  drawGlow(c, 0.7);
  const { canvas: wall, c: w } = newCanvas(width, height);
  w.imageSmoothingQuality = "high";
  standWall(
    w,
    tower,
    { left: TOWER_AT.left, wide: TOWER.wide, high: TOWER.high },
    TOWER_AT.z,
    [0, GROUND],
  );
  // Night on the bricks, the signs' pink higher up, then the mist.
  w.globalCompositeOperation = "source-atop";
  const night = w.createLinearGradient(0, 150, 0, GROUND);
  for (const [at, color] of [
    [0, "rgba(196,92,190,.97)"],
    [0.1, "rgba(150,70,168,.86)"],
    [0.26, "rgba(92,46,128,.6)"],
    [0.5, "rgba(34,20,66,.5)"],
    [1, "rgba(20,12,46,.42)"],
  ] as const)
    night.addColorStop(at, color);
  w.fillStyle = night;
  w.fillRect(0, 0, width, height);
  // Its top is lost: no edge of the roof shows.
  const lost = w.createLinearGradient(0, LOST.from, 0, LOST.to);
  lost.addColorStop(0, "#0000");
  lost.addColorStop(1, "#000");
  w.globalCompositeOperation = "destination-in";
  w.fillStyle = lost;
  w.fillRect(0, 0, width, height);
  c.drawImage(wall, 0, 0);
  drawGlow(c, 0.8);
  drawStreet(c, tower);
  drawStreetLamp(c);
  return canvas;
}

/** A stairwell window's four sides and its middle, in the picture. */
function windowOf(k: number): { path: Path2D; at: Seen } {
  const foot = (CLIMB.from + k) * FLOOR + STAIR_WINDOW.foot,
    left = TOWER_AT.left + STAIR_WINDOW_X;
  return {
    path: uprightPath(
      [left, left + STAIR_WINDOW.wide],
      [foot, foot + STAIR_WINDOW.tall],
      TOWER_AT.z,
    ),
    at: seenFromTheStreet(
      left + STAIR_WINDOW.wide / 2,
      foot + STAIR_WINDOW.tall / 2,
      TOWER_AT.z,
    ),
  };
}
function drawLitWindow(
  c: CanvasRenderingContext2D,
  { path, at }: ReturnType<typeof windowOf>,
  bright: number,
) {
  const reach = Math.max(74, at.size * 520),
    g = c.createRadialGradient(at.x, at.y, 0, at.x, at.y, reach);
  g.addColorStop(0, `rgba(255,214,130,${0.8 * bright})`);
  g.addColorStop(0.3, `rgba(255,178,92,${0.3 * bright})`);
  g.addColorStop(1, "rgba(255,160,90,0)");
  c.save();
  c.globalCompositeOperation = "screen";
  c.fillStyle = g;
  c.fillRect(at.x - reach, at.y - reach, reach * 2, reach * 2);
  c.restore();
  c.save();
  c.globalAlpha = bright;
  // Dying it turns to embers, not to gray.
  c.fillStyle = css(mix(hex("#e08a3c"), hex("#ffeab0"), bright));
  c.fill(path);
  c.strokeStyle = css(mix(hex("#e08a3c"), hex("#fff6d8"), bright));
  c.lineWidth = Math.max(1.5, at.size * 8);
  c.stroke(path);
  c.restore();
}

export const FORTY_FLOORS: Scenery = {
  key: "forty-floors",
  seconds: SECONDS,
  async opens() {
    const { width, height } = FRAME,
      street = paintStreet(),
      windows = STEPS_AT.map((_, k) => windowOf(k));
    return (c, t) => {
      const near = 1 + CREEP * (t / SECONDS);
      c.save();
      c.translate(width / 2, height / 2);
      c.scale(near, near);
      c.translate(-width / 2, -height / 2);
      c.drawImage(street, 0, 0);
      windows.forEach((it, k) => {
        const bright = brightAt(t, k);
        if (bright > 0.01) drawLitWindow(c, it, bright);
      });
      c.restore();
      drawThreads(c, t, 1);
    };
  },
};
