/** The street before the bakery, lit for the evening, with whoever is in it. */
import { FRAME } from "../../../engine/camera";
import { createLighting, type Light } from "../../../engine/light";
import { newCanvas } from "../../../engine/paint";
import {
  DOOR,
  DOOR_LAMP,
  doorLamp,
  openTheDoor,
  paintBakeryFront,
  PANE,
  STREET,
} from "./front";

/** What of the street is in the picture: its middle, and pixels a unit. */
export interface StreetView {
  x: number;
  y: number;
  zoom: number;
}
/** From the cake on the roof down to the cobbles. */
export const WHOLE: StreetView = {
  ...{ x: STREET.wide / 2, y: 480, zoom: FRAME.width / STREET.wide },
};
/** Down at the door, close: their feet over what the apps write there. */
export const AT_THE_DOOR: StreetView = { x: 300, y: 731, zoom: 2.35 };
const WARM = [1, 0.74, 0.42] as const;
export interface Hour {
  night: readonly [number, number, number];
  /** How bright the sky still is, 0 to 1. */
  sky: number;
}
const EVENING: Hour = { night: [0.6, 0.53, 0.66], sky: 1 };
/** The same street when it has got dark. */
export const LATER: Hour = { night: [0.4, 0.37, 0.56], sky: 0.42 };
/** The sky keeps its own light, down to the roofs. */
const skyLight = (power: number): Light => ({
  ...{ x: 270, y: 180, reach: 560, color: [0.5, 0.44, 0.48], power },
});
const PANE_MIDDLE = { x: PANE.x + PANE.w / 2, y: PANE.y + PANE.h / 2 };
const LIGHTS: readonly Light[] = [
  { ...PANE_MIDDLE, reach: 150, color: WARM, power: 0.95, flat: 0.8 },
  { x: PANE_MIDDLE.x, y: 838, reach: 170, color: WARM, power: 0.6, flat: 0.42 },
  { ...DOOR_LAMP, reach: 130, color: WARM, power: 0.75 },
  { x: 190, y: 822, reach: 130, color: WARM, power: 0.42, flat: 0.4 },
];
/** What falls out of the shop once its door is open. */
const fromTheDoor = (open: number): Light => ({
  ...{ x: DOOR.x + DOOR.w * 0.7, y: DOOR.y + DOOR.h * 0.8 },
  ...{ reach: 140, color: WARM, power: 0.7 * open },
});

export interface InStreet {
  view: StreetView;
  /** 0 (shut) to 1. */
  doorOpen: number;
  /** Draws whoever stands there, in the street's own units. */
  stand: (c: CanvasRenderingContext2D) => void;
  /** What they shine with. */
  lights?: readonly Light[];
  hour?: Hour;
  /** The lamp by the door, so many radians off its hook. */
  lampTurned?: number;
}
export async function createStreet() {
  const front = await paintBakeryFront(AT_THE_DOOR.zoom),
    lighting = createLighting();
  return {
    picture({
      view,
      doorOpen,
      stand,
      lights = [],
      hour = EVENING,
      lampTurned,
    }: InStreet) {
      const { canvas, c } = newCanvas(FRAME.width, FRAME.height);
      const inStreet = () =>
        c.setTransform(
          ...([view.zoom, 0, 0, view.zoom] as const),
          FRAME.width / 2 - view.x * view.zoom,
          FRAME.height / 2 - view.y * view.zoom,
        );
      inStreet();
      c.drawImage(
        openTheDoor(front, doorOpen),
        ...([0, 0, STREET.wide, STREET.tall] as const),
      );
      doorLamp(c, lampTurned);
      stand(c);
      lighting.lay(c, view, hour.night, [
        skyLight(hour.sky),
        ...LIGHTS,
        ...lights,
        ...(doorOpen > 0 ? [fromTheDoor(doorOpen)] : []),
      ]);
      inStreet();
      lighting.glow(
        c,
        { ...PANE_MIDDLE, reach: 120, color: WARM, power: 0.34 },
        1,
      );
      lighting.glow(c, { ...DOOR_LAMP, reach: 46, color: WARM, power: 0.7 }, 1);
      return canvas;
    },
  };
}
