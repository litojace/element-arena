// A boss's cutout and what the light needs to know of it.
import { blank, context } from "./canvas";

/** The most cutouts a picture can hold: each takes two of a shader's 16 textures. */
export const MOST = 5;
export interface Sheet {
  boss: HTMLCanvasElement;
  /** Red: its outline blurred a little; green: a lot; blue: where it shines. */
  form: HTMLCanvasElement;
}
/** How far its outline is blurred, of its height. */
const A_LITTLE = 0.01,
  A_LOT = 0.045;
/** Clear room round the cutout, of its height, so nothing meets the edge. */
const ROOM = 0.02;

async function load(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode().catch(() => {
    throw Error(`no cutout at ${url}: run scripts/boss-posters/cut.ts`);
  });
  return image;
}
export async function bossSheets(folder: string, pose: string): Promise<Sheet> {
  const [image, shines] = await Promise.all([
      load(`${folder}/${pose}.png`),
      load(`${folder}/${pose}-shines.png`),
    ]),
    room = Math.ceil(image.height * ROOM),
    [w, h] = [image.width + room * 2, image.height + room * 2],
    boss = blank(w, h);
  context(boss).drawImage(image, room, room);
  /** One channel of the form: the cutout, or what shines, all in one color. */
  const channel = (color: string, blur: number, from: CanvasImageSource) => {
    const own = blank(w, h),
      c = context(own);
    c.filter = blur ? `blur(${blur}px)` : "none";
    c.drawImage(from, room, room);
    c.filter = "none";
    c.globalCompositeOperation = "source-in";
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
    return own;
  };
  const form = blank(w, h),
    c = context(form);
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "lighter";
  c.drawImage(channel("#f00", image.height * A_LITTLE, image), 0, 0);
  c.drawImage(channel("#0f0", image.height * A_LOT, image), 0, 0);
  // The mask is white on black: keep its blue.
  const blue = blank(w, h),
    b = context(blue);
  b.drawImage(shines, room, room);
  b.globalCompositeOperation = "multiply";
  b.fillStyle = "#00f";
  b.fillRect(0, 0, w, h);
  c.drawImage(blue, 0, 0);
  return { boss, form };
}
