/**
 * The house's front door from inside: a plank wall, the door, and past it
 * the step in the rain and the dark wood. The box waits on the step.
 *
 * Its own drawing, on the Treehouse's scale: the threshold at y 580, a
 * champion about 190 tall where the box stands.
 */
import type { CharacterId } from "@arena/shared";
import { rng } from "../../../apps/client/src/lobby-dens/kit";
import { K, thinInk } from "../../../apps/client/src/lobby-dens/kit";
import { cameraAt, FRAME, lookThrough } from "../engine/camera";
import type { FigurePose } from "../engine/figures";
import type { Light, Rgb } from "../engine/light";
import { newCanvas, paintProp, put, type Picture } from "../engine/paint";
import type { SceneScript } from "../engine/scene";
import type { Placed, ScenePicture } from "../engine/stage";
import type { BoxPose, Studio } from "../engine/studio";
import { mix } from "../engine/time";

export const DOOR = { x: 490, y: 268, w: 232, h: 312, foot: 580 } as const;
export const KNOB = { x: 694, y: 444 } as const;
/** A champion's height with its feet at `y` here. */
export const tallAt = (y: number) => 0.6 * (y - 288);

export interface DoorwayStage {
  boxNumber: number;
  placedAt(t: number): Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
  boxAt(t: number): BoxPose & { x: number; y: number };
  /** The door: how far it stands open, and how far its knob is turned. */
  doorAt(t: number): { open: number; knob: number };
  /** The lamp in the room behind us, and the sky's own light. */
  lampAt(t: number): number;
  lightningAt(t: number): number;
}

const plank = (x: number, w: number, top: number, foot: number, i: number) => {
  const fill = ["#a9774a", "#9c6c42", "#b07f50", "#a27247"][i % 4];
  const mid = x + w / 2;
  return `<rect x="${x}" y="${top}" width="${w}" height="${foot - top}" fill="${fill}" ${K} stroke-width="3"/><path d="M${x + 4} ${top + 4}V${foot - 4}" stroke="#fff" stroke-opacity=".14" stroke-width="3"/><path d="M${mid - 8} ${top + 20}c5 ${(foot - top) * 0.3} -6 ${(foot - top) * 0.55} 3 ${(foot - top) * 0.85}M${mid + 9} ${top + 50}c-4 ${(foot - top) * 0.2} 5 ${(foot - top) * 0.4} -1 ${(foot - top) * 0.6}" fill="none" ${K} stroke-width="1.8" stroke-opacity=".28"/>`;
};
function wallArt() {
  const { x, y, w, foot } = DOOR;
  const wide = 62;
  const left = Array.from({ length: 6 }, (_, i) =>
    plank(x - 14 - wide * (i + 1), wide, -160, foot, i),
  );
  const right = Array.from({ length: 6 }, (_, i) =>
    plank(x + w + 14 + wide * i, wide, -160, foot, i + 2),
  );
  const over = Array.from({ length: 5 }, (_, i) =>
    plank(x - 14 + 52 * i, 52, -160, y - 12, i + 1),
  );
  return [
    ...left,
    ...right,
    ...over,
    // The skirting, and the frame the door hangs in.
    `<path d="M${x - 400} ${foot - 26}H${x - 14}V${foot}H${x - 400}ZM${x + w + 14} ${foot - 26}H${x + w + 400}V${foot}H${x + w + 14}Z" fill="#74492c" ${K} stroke-width="3"/>`,
    `<path d="M${x - 20} ${foot}V${y - 18}H${x + w + 20}V${foot}H${x + w}V${y}H${x}V${foot}Z" fill="#7d5231" ${K} stroke-width="4" stroke-linejoin="round"/>`,
    `<path d="M${x - 15} ${foot - 6}V${y - 13}H${x + w + 12}" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="3"/>`,
  ].join("");
}
function floorArt() {
  const { foot } = DOOR;
  const boards = Array.from({ length: 15 }, (_, i) => {
    const at = i - 7;
    return `M${606 + at * 58} ${foot}L${606 + at * 128} 960`;
  }).join("");
  return `<rect x="60" y="${foot}" width="1090" height="380" fill="#6e4730" ${K} stroke-width="3"/><path d="${boards}" ${K} stroke-width="2.6" stroke-opacity=".6"/><path d="M60 ${foot + 5}H1150" stroke="#fff" stroke-opacity=".12" stroke-width="5"/>
<path d="M${DOOR.x - 8} ${foot - 4}H${DOOR.x + DOOR.w + 8}L${DOOR.x + DOOR.w + 14} ${foot + 9}H${DOOR.x - 14}Z" fill="#94643b" ${K} stroke-width="3" stroke-linejoin="round"/>`;
}
function doorArt() {
  const { x, y, w, h } = DOOR;
  const boards = Array.from({ length: 4 }, (_, i) =>
    plank(x + (w / 4) * i, w / 4, y, y + h, i + 1),
  ).join("");
  const strap = (at: number) =>
    `<path d="M${x + 2} ${at}H${x + w - 14}l8 8l-8 8H${x + 2}Z" fill="#5b3a24" ${K} stroke-width="3" stroke-linejoin="round"/>${[20, 78, 136, 194].map((d) => `<circle cx="${x + d}" cy="${at + 8}" r="3" fill="#a99a80" ${K} stroke-width="1.8"/>`).join("")}`;
  return `${boards}${strap(y + 34)}${strap(y + h - 58)}<rect x="${KNOB.x - 13}" y="${KNOB.y - 22}" width="26" height="54" rx="8" fill="#8a6a35" ${K} stroke-width="3"/><path d="M${KNOB.x} ${KNOB.y + 17}a4 4 0 1 0 .01 0M${KNOB.x - 2.4} ${KNOB.y + 23}h4.8l1.6 7h-8Z" fill="#241409"/>`;
}
/** The knob about its own middle: an oval grip, so that its turning shows. */
const knobArt = `<circle r="12.5" fill="#b98a3e" ${K} stroke-width="3"/><path d="M-15 0C-15 -8.4 -7 -8.6 0 -8.6S15 -8.4 15 0S7 8.6 0 8.6S-15 8.4 -15 0Z" fill="#e0b45c" ${K} stroke-width="3"/><path d="M-11 -2.6C-9 -6 -3 -6 3 -5.8" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/><path d="M-11 3.6C-6 6.6 6 6.6 11 3.4" fill="none" ${K} stroke-width="1.8" stroke-opacity=".4" stroke-linecap="round"/>`;
/** The step outside: wet boards, and a post of the rail. */
const stepArt = `<rect x="380" y="486" width="460" height="98" fill="#5d4a44" ${K} stroke-width="3"/><path d="M380 503H840M380 524H840M380 550H840" ${K} stroke-width="2.4" stroke-opacity=".7"/><path d="M380 506H840M380 527H840M380 553H840" stroke="#cfe0ff" stroke-opacity=".22" stroke-width="2.4"/>
<path d="M380 404H840V414H380Z" fill="#54423e" ${K} stroke-width="3"/>${[508, 560, 652, 704].map((x) => `<rect x="${x - 5}" y="414" width="10" height="76" fill="#4c3b38" ${K} stroke-width="3"/>`).join("")}`;

/** The wood across the clearing on a wet night. */
function nightWood(): Picture {
  const at = { x: DOOR.x - 20, y: DOOR.y - 20, w: DOOR.w + 40, h: 300 };
  const dense = 4;
  const { canvas, c } = newCanvas(at.w * dense, at.h * dense);
  c.scale(dense, dense);
  c.translate(-at.x, -at.y);
  const sky = c.createLinearGradient(0, at.y, 0, at.y + 220);
  sky.addColorStop(0, "#2a3a68");
  sky.addColorStop(1, "#56729f");
  c.fillStyle = sky;
  c.fillRect(at.x, at.y, at.w, at.h);
  const r = rng(33);
  for (const [foot, tall, step, color, blur] of [
    [440, 120, 22, "#3a5284", 2.6],
    [470, 170, 38, "#263a66", 1.4],
    [500, 230, 64, "#182647", 0.5],
  ] as const) {
    c.filter = `blur(${blur * dense}px)`;
    c.fillStyle = color;
    c.fillRect(at.x - 10, foot - 16, at.w + 20, 90);
    for (let x = at.x - 20; x < at.x + at.w + 30; x += step * (0.7 + r() * 0.6))
      pineShape(c, x, foot, tall * (0.7 + r() * 0.5));
  }
  return { canvas, ...at };
}
function pineShape(
  c: CanvasRenderingContext2D,
  x: number,
  foot: number,
  tall: number,
) {
  c.beginPath();
  for (let tier = 0; tier < 4; tier++) {
    const top = foot - tall + tier * tall * 0.19,
      wide = tall * (0.09 + tier * 0.05);
    c.moveTo(x, top);
    c.lineTo(x + wide, top + tall * 0.36);
    c.lineTo(x - wide, top + tall * 0.36);
    c.closePath();
  }
  c.fill();
}

const random = rng(12);
const DROPS = Array.from({ length: 130 }, () => ({
  x: DOOR.x - 60 + random() * (DOOR.w + 120),
  from: random(),
  speed: 520 + random() * 260,
  long: 16 + random() * 22,
  alpha: 0.18 + random() * 0.36,
}));
function drawRainOutside(c: CanvasRenderingContext2D, t: number) {
  const { y, h } = DOOR;
  c.save();
  c.lineCap = "round";
  c.strokeStyle = "#d6e4ff";
  c.lineWidth = 1;
  for (const d of DROPS) {
    const fall = (d.from * (h + 60) + t * d.speed) % (h + 60);
    const x = d.x - fall * 0.14;
    c.globalAlpha = d.alpha;
    c.beginPath();
    c.moveTo(x, y - 30 + fall);
    c.lineTo(x + d.long * 0.14, y - 30 + fall - d.long);
    c.stroke();
  }
  // Where it lands: small rings on the wet boards.
  for (let i = 0; i < 22; i++) {
    const age = (t * 2.3 + i * 0.37) % 1,
      n = Math.floor(t * 2.3 + i * 0.37) * 37 + i * 61;
    const x = DOOR.x + (n % DOOR.w),
      row = 494 + ((n * 7) % 74);
    c.globalAlpha = 0.45 * (1 - age);
    c.beginPath();
    c.ellipse(x, row, 1 + age * 6, 0.4 + age * 1.8, 0, 0, 7);
    c.stroke();
  }
  c.restore();
}
/** The door on its hinges at the left, swung in toward us: strips of it,
 *  each taller the nearer it comes. */
function drawDoor(c: CanvasRenderingContext2D, door: Picture, open: number) {
  const { x, y, w, h } = DOOR;
  const turn = open * 1.32,
    STRIPS = 58,
    NEAR = 0.34;
  const k = door.canvas.width / door.w;
  for (let i = 0; i < STRIPS; i++) {
    const at = i / STRIPS,
      nearer = 1 + Math.sin(turn) * at * NEAR;
    const wide = (w * Math.cos(turn)) / STRIPS;
    // It swings about its top corner's height and its foot on the floor.
    const top = y + h * 0.4 - h * 0.4 * nearer,
      tall = h * nearer;
    c.drawImage(
      door.canvas,
      (x + at * w - door.x) * k,
      (y - door.y) * k,
      (w / STRIPS) * k,
      h * k,
      x + at * w * Math.cos(turn),
      top,
      wide + 0.3,
      tall,
    );
  }
  // Turned from the lamp, its face falls into shade.
  if (open > 0) {
    c.fillStyle = `rgba(20,10,14,${0.34 * open})`;
    const edge = x + w * Math.cos(turn),
      up = h * 0.4 * Math.sin(turn) * NEAR,
      down = h * 0.6 * Math.sin(turn) * NEAR;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(edge, y - up);
    c.lineTo(edge, y + h + down);
    c.lineTo(x, y + h);
    c.fill();
  }
}

const paintParts = async () => ({
  wall: await paintProp("door wall", thinInk(wallArt()), 3),
  floor: await paintProp("door floor", thinInk(floorArt()), 3),
  door: await paintProp("door", thinInk(doorArt()), 6),
  knob: await paintProp("door knob", thinInk(knobArt), 14),
  step: await paintProp("door step", thinInk(stepArt), 4),
  wood: nightWood(),
});
let painted: ReturnType<typeof paintParts> | undefined;
const NIGHT: Rgb = [0.27, 0.3, 0.5];
const FLASH: Rgb = [0.95, 0.98, 1];

export async function openDoorway(
  studio: Studio,
  script: SceneScript,
  stage: DoorwayStage,
): Promise<ScenePicture> {
  const { c, lighting } = studio;
  const { wall, floor, door, knob, step, wood } = await (painted ??=
    paintParts());
  const box = await studio.box(stage.boxNumber);

  function outside(t: number, flash: number) {
    c.save();
    c.beginPath();
    c.rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h + 4);
    c.clip();
    put(c, wood);
    if (flash > 0) {
      c.fillStyle = `rgba(214,228,255,${0.62 * flash})`;
      c.fillRect(DOOR.x, DOOR.y, DOOR.w, 180);
    }
    put(c, step);
    c.restore();
  }
  function draw(t: number) {
    const view = cameraAt(t, script.camera);
    const { open, knob: turned } = stage.doorAt(t);
    const flash = stage.lightningAt(t),
      lamp = stage.lampAt(t);
    const placed = stage.placedAt(t);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#120c0a";
    c.fillRect(0, 0, FRAME.width, FRAME.height);
    lookThrough(c, view);
    if (open > 0) outside(t, flash);
    put(c, wall);
    put(c, floor);
    if (open > 0) {
      const b = stage.boxAt(t);
      c.save();
      c.beginPath();
      // Through the door, and out over the floor in front of it.
      c.rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h + 200);
      c.clip();
      for (const p of placed) if (!p.before) figure(p);
      studio.boxShadow(b.x, b.y, 0.42);
      studio.drawBox(box, b.x, b.y, b);
      c.save();
      c.beginPath();
      c.rect(DOOR.x, DOOR.y, DOOR.w, DOOR.h - 2);
      c.clip();
      drawRainOutside(c, t);
      c.restore();
      c.restore();
    }
    drawDoor(c, door, open);
    if (open < 0.02) {
      c.save();
      c.translate(KNOB.x + 1.5, KNOB.y + 2.5);
      c.fillStyle = "rgba(30,14,6,.35)";
      c.beginPath();
      c.arc(0, 0, 14, 0, 7);
      c.fill();
      c.translate(-1.5, -2.5);
      c.rotate(turned);
      put(c, knob);
      c.restore();
    }
    for (const p of placed) if (p.before) figure(p);
    const night = NIGHT.map((v, i) =>
      mix(v, FLASH[i], flash),
    ) as unknown as Rgb;
    const spill: Light = {
      x: 600,
      y: 560,
      reach: 430,
      flat: 0.95,
      color: [1, 0.83, 0.58],
      power: lamp * 0.92,
    };
    lighting.lay(c, view, night, [spill]);
  }
  function figure(p: Placed) {
    if (p.shadow) studio.contactShadow(p.x, p.y, studio.sizeOf(p) * 34, 0.6);
    studio.drawCell(p);
  }
  return { poseAt: stage.poseAt, draw };
}
