/**
 * Between shots 2 and 3: forty floors. Up along the tower in the rain, its top
 * lost in the neon's glow: landing after landing lights up, and Voltkit goes
 * by in it with the box on its head, to and fro as stairs turn, tired.
 */
import {
  css,
  hex,
  mix,
  rng,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { clamp, ease } from "../../../engine/time";
import { drawThreads } from "../roof/rain";
import { seenFromBelow, standWall, uprightPath } from "./looking-up";
import type { Scenery } from "./scenery";
import {
  FLOOR,
  STAIR_WINDOW,
  STAIR_WINDOW_X,
  TOWER,
  paintTower,
} from "./tower-art";
import { LANDINGS_AT } from "../plan/moments";

const SECONDS = 2.3;
/** The tower's stairwell is a little left of the picture's middle. */
const TOWER_AT = {
  z: 1292,
  left: -40 - STAIR_WINDOW_X - STAIR_WINDOW.wide / 2,
} as const;
/** The floor of the first landing that lights up. */
const FIRST_FLOOR = 2;
/** A landing's light comes on in that long, and is gone that long after the
 *  next one's came. */
const COMES = 0.13,
  GOES = 0.2;
/** Between these rows of the picture the tower's top melts into the glow. */
const LOST = { from: 0, to: 210 } as const;
/** The camera creeps closer by so much. */
const CREEP = 0.02;

/** Other houses past its corner, paler, with few windows lit. */
const HOUSES = [
  { x: [1150, 2400], high: 3300, z: 4300 },
  { x: [1650, 3400], high: 5200, z: 6200 },
] as const;
function drawHouses(c: CanvasRenderingContext2D) {
  const r = rng(88);
  for (const { x, high, z } of [...HOUSES].sort((a, b) => b.z - a.z)) {
    const far = (z - 4000) / 4400,
      wall = c.createLinearGradient(0, 300, 0, FRAME.height);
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
/** All that stands still. */
function paintNight() {
  const { width, height } = FRAME,
    { canvas, c } = newCanvas(width, height),
    tower = paintTower();
  const sky = c.createLinearGradient(0, 0, 0, height);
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
    [0, height],
  );
  // Night on the bricks, the signs' pink higher up, then the mist.
  w.globalCompositeOperation = "source-atop";
  const night = w.createLinearGradient(0, 150, 0, height);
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
  return canvas;
}

/** A landing's window: its glass, and from the wall's cm about the middle of
 *  its foot (up is up) to the picture. */
interface Landing {
  glass: Path2D;
  onWall: DOMMatrix;
  middle: { x: number; y: number };
}
function landing(k: number): Landing {
  const foot = (FIRST_FLOOR + k) * FLOOR + STAIR_WINDOW.foot,
    left = TOWER_AT.left + STAIR_WINDOW_X,
    middle = left + STAIR_WINDOW.wide / 2,
    [low, high] = [foot, foot + STAIR_WINDOW.tall].map((up) =>
      seenFromBelow(middle, up, TOWER_AT.z),
    ),
    size = (low.size + high.size) / 2;
  return {
    glass: uprightPath(
      [left, left + STAIR_WINDOW.wide],
      [foot, foot + STAIR_WINDOW.tall],
      TOWER_AT.z,
    ),
    onWall: new DOMMatrix()
      .translate(low.x, low.y)
      .scale(size, (low.y - high.y) / STAIR_WINDOW.tall),
    middle: { x: (low.x + high.x) / 2, y: (low.y + high.y) / 2 },
  };
}
/** How bright the `k`th landing is, 0 to 1: one at a time, each softly on and
 *  softly off. */
const brightAt = (t: number, k: number) =>
  ease(t, LANDINGS_AT[k] - COMES / 2, LANDINGS_AT[k] + COMES / 2) *
  (1 - goneAt(t, k));
/** The last one is still lit at the cut. */
function goneAt(t: number, k: number) {
  const next = LANDINGS_AT[k + 1];
  return next ? ease(t, next - COMES / 2, next + GOES - COMES / 2) : 0;
}

function drawLanding(
  c: CanvasRenderingContext2D,
  { glass, onWall, middle }: Landing,
  bright: number,
  climber: (c: CanvasRenderingContext2D) => void,
) {
  const { canvas, c: room } = newCanvas(FRAME.width, FRAME.height);
  room.clip(glass);
  room.transform(onWall.a, 0, 0, onWall.d, onWall.e, onWall.f);
  const { wide, tall } = STAIR_WINDOW,
    lamp = room.createRadialGradient(
      ...([0, -tall * 0.72, 0] as const),
      ...([0, -tall * 0.6, wide] as const),
    );
  lamp.addColorStop(0, "#fff0bf");
  lamp.addColorStop(0.45, "#ffd27a");
  lamp.addColorStop(1, "#d98a45");
  room.fillStyle = lamp;
  room.fillRect(-wide, -tall * 1.2, wide * 2, tall * 1.4);
  climber(room);
  // A lamp that dies turns to embers, not to gray.
  room.fillStyle = `rgba(176,78,40,${0.6 * (1 - bright)})`;
  room.fillRect(-wide, -tall * 1.2, wide * 2, tall * 1.4);
  c.save();
  c.globalAlpha = bright;
  c.drawImage(canvas, 0, 0);
  // Its light on the frame, the bricks round it and in the wet air.
  c.globalCompositeOperation = "screen";
  const reach = wide * onWall.a * 1.7,
    g = c.createRadialGradient(
      ...([middle.x, middle.y, 0] as const),
      ...([middle.x, middle.y, reach] as const),
    );
  g.addColorStop(0, "rgba(255,190,104,.3)");
  g.addColorStop(0.45, "rgba(255,170,92,.2)");
  g.addColorStop(1, "rgba(255,160,90,0)");
  // (Not over the glass: whoever is in it stays dark.)
  const round = new Path2D();
  round.rect(middle.x - reach, middle.y - reach, reach * 2, reach * 2);
  round.addPath(glass);
  c.fillStyle = g;
  c.fill(round, "evenodd");
  c.restore();
}

export const FORTY_FLOORS: Scenery = {
  key: "forty-floors",
  seconds: SECONDS,
  async opens() {
    const { width, height } = FRAME,
      night = paintNight(),
      // (Its rig needs a page; the plan's tests read this file without one.)
      { paintClimber } = await import("./climber"),
      climber = await paintClimber(),
      landings = LANDINGS_AT.map((_, k) => landing(k));
    return (c, t) => {
      const near = 1 + CREEP * clamp(t / SECONDS, 0, 1);
      c.save();
      c.translate(width / 2, height / 2);
      c.scale(near, near);
      c.translate(-width / 2, -height / 2);
      c.drawImage(night, 0, 0);
      landings.forEach((it, k) => {
        const bright = brightAt(t, k);
        if (bright > 0.01)
          drawLanding(c, it, bright, (room) => climber(room, t, k));
      });
      c.restore();
      drawThreads(c, t, 1);
    };
  },
};
