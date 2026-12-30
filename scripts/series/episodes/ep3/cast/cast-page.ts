/** In the page: the cast in its clothes from every side, Shadopus as far as
 *  it shows, and the five shadows. For draw-cast.mts. */
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { createLighting } from "../../../engine/light";
import { newCanvas, put } from "../../../engine/paint";
import { FRAME } from "../../../engine/camera";
import { drawWatcher, type Smear } from "../../../props/ink-eye";
import { THE_WALL_ALONE } from "../roof/night";
import { drawRain } from "../roof/rain";
import { createRoof } from "../roof/roof";
import { THE_WALL } from "../roof/views";
import { BOX, LOOKS, dressed, type Who } from "./dressed";
import { paintShadows, type Shadow } from "./five-shadows";
import { createShadowLayer } from "./shadows-on-bricks";
import { partyHat, WORN, wornPartyHat } from "./party-hat";
import { takeOffVoltkitsHat } from "./voltkit-coat";

const PAPER = "#b9c0d6",
  INK = "#211a2c",
  SHADOW = "#1c0f22";
const VIEWS = [
  ["front", "down"],
  ["side", "left"],
  ["back", "up"],
] as const;
/** Pixels a unit of the drawing: four times what a wide shot shows. */
const DENSE = 4;

export interface Drawn {
  name: string;
  url: string;
}
const jpeg = (name: string, canvas: HTMLCanvasElement): Drawn => ({
  ...{ name, url: canvas.toDataURL("image/jpeg", 0.93) },
});
function page(width: number, height: number, color: string) {
  const { canvas, c } = newCanvas(width, height);
  c.fillStyle = color;
  c.fillRect(0, 0, width, height);
  return { canvas, c };
}
function write(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size = 34,
) {
  c.font = `700 ${size}px Archivo`;
  c.fillStyle = INK;
  c.textAlign = "left";
  c.fillText(text, x, y);
}

/** The birthday hat on Voltkit; from the back no elastic shows. */
const hatFrom = (label: (typeof VIEWS)[number][0]) =>
  label === "back" ? partyHat(WORN.front) : wornPartyHat(label);
/** One champion from front, side and back; small below, as in a wide shot. */
async function sheetOf(who: Who, name: string, hatted = false): Promise<Drawn> {
  const w = BOX.w * DENSE,
    h = BOX.h * DENSE,
    { canvas, c } = page(w * VIEWS.length, h + 330, PAPER);
  for (const [i, [label, side]] of VIEWS.entries()) {
    const picture = await dressed(who, side, DENSE, {
      over: hatted ? hatFrom(label) : "",
    });
    c.save();
    c.translate(i * w, 50);
    c.scale(DENSE, DENSE);
    c.translate(-BOX.x, -BOX.y);
    put(c, picture);
    c.restore();
    write(c, `${name}, ${label}`, i * w + 24, 44);
    c.imageSmoothingQuality = "high";
    c.drawImage(picture.canvas, i * w + 24, h + 60, BOX.w, BOX.h);
  }
  return jpeg(who + (hatted ? "-birthday-hat" : ""), canvas);
}

/** Behind the tank: the smear, its eye, and the arm that waits palm up. */
const WATCHER: Smear = {
  ...{ x: 640, y: 420, eye: 150, bark: 0 },
  arms: [
    { root: [500, 470], bend: [330, 900], tip: [110, 800], thick: 48, curl: 1 },
    {
      root: [560, 560],
      bend: [560, 860],
      tip: [430, 1080],
      thick: 40,
      curl: 1,
    },
    {
      root: [760, 540],
      bend: [900, 760],
      tip: [800, 1050],
      thick: 40,
      curl: -1,
    },
    {
      root: [830, 430],
      bend: [1010, 520],
      tip: [1000, 830],
      thick: 36,
      curl: -1,
    },
  ],
};
const MOMENTS = [
  ["the ink soaks in", 0.55, { open: 0, x: 0, y: 0 }],
  ["one eye", 3, { open: 0.75, x: -0.4, y: 0.4 }],
  ["one arm waits", 6, { open: 0.9, x: -0.8, y: 0.6 }],
  ["all of them", 12, { open: 1, x: 0, y: 0 }],
] as const;
const COMES = { soaks: 0, drops: [], arms: [4, 8, 8.3, 8.6] };
function shadopus(): Drawn {
  const { canvas, c } = page(1080 * MOMENTS.length, 1200, "#55566f");
  MOMENTS.forEach(([label, t, look], i) => {
    c.save();
    c.translate(i * 1080, 0);
    drawWatcher(c, WATCHER, t, COMES, look);
    write(c, `Shadopus: ${label}`, 24, 44);
    c.restore();
  });
  return jpeg("shadopus", canvas);
}

/** The five alone, in plain black, `wide` pixels across. */
function plain(shadows: readonly Shadow[], wide: number) {
  const from = shadows[0].x[0],
    to = Math.max(...shadows.map(({ x }) => x[1])) - 0.35,
    top = 2.35,
    size = wide / (to - from),
    { canvas, c } = page(wide, top * size, "#ffffff");
  c.imageSmoothingQuality = "high";
  for (const { art, x, up } of shadows)
    c.drawImage(
      art,
      (x[0] - from) * size,
      (top - up[1]) * size,
      (x[1] - x[0]) * size,
      (up[1] - up[0]) * size,
    );
  return canvas;
}
async function fiveShadows(): Promise<Drawn[]> {
  const black = (await paintShadows("#000000"))(0),
    onWall = await paintShadows(SHADOW),
    small = plain(black, 300);
  const { canvas, c } = page(FRAME.width, FRAME.height, "#000");
  createRoof().draw(
    c,
    createLighting(),
    THE_WALL,
    {
      night: THE_WALL_ALONE,
      ...{ stairsDoor: 0, houseDoor: 0, cabDoors: 0, sunk: 0 },
    },
    { on: [createShadowLayer()(onWall(0.4))] },
  );
  drawRain(c, THE_WALL, 3.2, 1);
  return [
    { name: "five-shadows-300px", url: small.toDataURL("image/png") },
    jpeg("five-shadows-black", plain(black, 2000)),
    jpeg("five-shadows-on-the-wall", canvas),
  ];
}

export async function drawCast(fonts: FontUrls): Promise<Drawn[]> {
  await loadFonts(fonts);
  takeOffVoltkitsHat();
  const names: Record<Who, string> = {
    voltkit: "Voltkit, Rainy Day without the hat",
    pyranda: "Pyranda, Rainy Day",
    mossloth: "Mossloth, Rainy Day",
    coilemur: "Coilemur, no costume",
  };
  const sheets: Drawn[] = [];
  for (const who of Object.keys(LOOKS) as Who[])
    sheets.push(await sheetOf(who, names[who]));
  sheets.push(await sheetOf("voltkit", "Voltkit, birthday hat", true));
  return [...sheets, shadopus(), ...(await fiveShadows())];
}
