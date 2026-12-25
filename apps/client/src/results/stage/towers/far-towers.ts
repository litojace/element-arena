/**
 * The Spire's sister towers beyond the platform, at a climb's end: a picture
 * painted ahead of time (paint.ts), in the zone's own air, its foot in the
 * clouds and its windows lit. Loaded and drawn while the match loads
 * (ground.ts).
 */
import { paintKit } from "../../../arena-courts";
import { spireHeight, type SpireZoneTheme } from "../../../spire-court-art";
import { TOWERS, TOWERS_BOX, windowsOf } from "./plan";
import url from "./far-towers.webp?url";

type Ctx = CanvasRenderingContext2D;
const { x, y, w, h } = TOWERS_BOX;
const WINDOWS = TOWERS.flatMap(windowsOf);
/** Lamplight, the same in every zone. */
const LAMP = { core: "rgb(255,226,150)", glow: "rgb(255,184,92)" };

let loading: Promise<HTMLImageElement | undefined> | undefined;
/** The picture; undefined when it can't load (the sky then stays bare). */
function picture() {
  if (!loading) {
    const image = new Image();
    image.src = url;
    loading = image.decode().then(
      () => image,
      () => {
        console.warn(`results: the far towers did not load (${url})`);
        return undefined;
      },
    );
  }
  return loading;
}

/** "rgb(…)" see-through. */
const thin = (rgb: string, alpha: number) =>
  rgb.replace(/^rgb\((.*)\)$/, `rgba($1,${alpha})`);
/** How dark a sky is: 0 noon, 1 black. */
function darkness(rgb: string) {
  const [r, g, b] = rgb.match(/\d+/g)!.map(Number);
  return 1 - (0.3 * r + 0.59 * g + 0.11 * b) / 255;
}
/** The zone's air at this floor: at the towers' tops, at the clouds, its dark. */
function airOf(t: SpireZoneTheme, floor: number) {
  const height = spireHeight(floor),
    sky = paintKit.mix(t.skyLow[0], t.skyHigh[0], height);
  return {
    sky,
    clouds: paintKit.mix(t.cloud[0], t.cloud[1], height),
    dark: darkness(sky),
  };
}

function lightWindows(c: Ctx, dark: number) {
  for (const { x, y, w, h, far } of WINDOWS) {
    const half = w / 2,
      strong = 1 - far * 0.4,
      reach = h * (1.8 + 0.6 * dark),
      glow = c.createRadialGradient(x, y - half, 0, x, y - half, reach);
    glow.addColorStop(0, thin(LAMP.glow, (0.3 + 0.2 * dark) * strong));
    glow.addColorStop(1, thin(LAMP.glow, 0));
    c.fillStyle = glow;
    c.fillRect(x - reach, y - half - reach, reach * 2, reach * 2);
    c.fillStyle = thin(LAMP.core, strong);
    c.beginPath();
    c.moveTo(x - half, y);
    c.lineTo(x - half, y - h + half);
    c.arc(x, y - h + half, half, Math.PI, 0);
    c.lineTo(x + half, y);
    c.closePath();
    c.fill();
  }
}

/** Fills the box from `top` down to `foot`, `from` of the way down on. */
function wash(c: Ctx, top: string, foot: string, from: number) {
  const g = c.createLinearGradient(0, y + h * from, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, foot);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

/**
 * Draws them on a layer of their own, about (0, 0), the middle of the
 * platform's far edge.
 */
export async function farTowers(t: SpireZoneTheme, floor: number) {
  const image = await picture();
  return (c: Ctx) => {
    if (!image) return;
    const { sky, clouds, dark } = airOf(t, floor);
    c.drawImage(image, x, y, w, h);
    // The air colors only the towers, more the nearer the clouds.
    c.globalCompositeOperation = "source-atop";
    wash(c, thin(sky, 0.2 + 0.35 * dark), thin(clouds, 0.75), 0.2);
    c.globalCompositeOperation = "source-over";
    lightWindows(c, dark);
    // Their feet sink into the clouds.
    c.globalCompositeOperation = "destination-out";
    wash(c, "rgba(0,0,0,0)", "rgba(0,0,0,1)", 0.62);
    c.globalCompositeOperation = "source-over";
  };
}
