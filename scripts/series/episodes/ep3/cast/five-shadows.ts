/**
 * The five shadows on the bricks: four huddled friends round the little
 * flame, and the one nobody notices. The four are thrown by the film's own
 * figures (shadow-friends.ts), moment by moment, from wherever the flame leans
 * just then; the fifth is one still picture, and that is how it is found.
 */
import { petSvgById } from "../../../../../apps/client/src/pets/pet-art";
import { PET_SKINS } from "../../../../../packages/shared/src/pets";
import { newCanvas, rasterize, type Picture } from "../../../engine/paint";
import { CM } from "../../ep2/kitchen/surfaces";
import {
  AIR_CONDITIONERS,
  FIFTH,
  FLAME,
  HOUSE,
  HUDDLE,
  shadowGrows,
  shadowOnBricks,
} from "../roof-map";
import { flameLeans, flameLow } from "../clips/flickers";
import type { Who } from "./dressed";
import { FIGURE_MIDDLE } from "./figure-sheet";
import { openFriends } from "./shadow-friends";

/** Pixels a unit of a drawing: a shadow's edge needs no more. */
const DENSE = 4;
/** The Sproutling is this high, in units. */
const PIP_TALL = 0.8,
  PIP_BOX = { x: 0, y: 0, w: 100, h: 100 },
  PIP_FEET = 92;
/** It is turned a little and leans, or its two even leaves would read as a
 *  bow: thrown like this, one stands higher than the other. */
const PIP_LEANS = { turned: 24, tilted: 10 } as const;
/** The flame is so many units across: the further off the bricks somebody is,
 *  the wider the soft edge of the shadow. */
const FLAME_WIDE = 0.08;
const softAt = (y: number) => (FLAME_WIDE * (y - HOUSE.front)) / (FLAME.y - y);

/** All of a picture in one color, `dense` of its pixels a pixel. */
function outlineOf(
  { canvas: from, ...box }: Picture,
  color: string,
  dense = 1,
): Picture {
  const { canvas, c } = newCanvas(from.width * dense, from.height * dense);
  c.drawImage(from, 0, 0, canvas.width, canvas.height);
  // Glows are light, not body: they throw nothing.
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 3; i < pixels.data.length; i += 4)
    pixels.data[i] = Math.max(0, Math.min(255, (pixels.data[i] - 150) * 4));
  c.putImageData(pixels, 0, 0);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = color;
  c.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, ...box };
}

export interface Shadow {
  name: Who | "the fifth" | "its seat";
  art: HTMLCanvasElement;
  /** On the bricks: from left to right, from foot to top, in units. */
  x: readonly [number, number];
  up: readonly [number, number];
  /** How wide its soft edge is, in units. */
  soft: number;
  /** From its foot to its top it leans so many units to the right. */
  leans?: number;
}
/** Turned and leaning over its own feet. */
function leaning({ canvas: from, ...box }: Picture): Picture {
  const { canvas, c } = newCanvas(from.width, from.height),
    feet = { x: from.width / 2, y: (from.height * PIP_FEET) / PIP_BOX.h };
  c.translate(feet.x, feet.y);
  c.rotate((PIP_LEANS.tilted * Math.PI) / 180);
  c.scale(Math.cos((PIP_LEANS.turned * Math.PI) / 180), 1);
  c.drawImage(from, -feet.x, -feet.y);
  return { canvas, ...box };
}
/** The air conditioner's: its near edge is thrown higher than its far one. */
function paintSeat(color: string): Shadow {
  const { x1, back, front, tall } = AIR_CONDITIONERS.house,
    near = shadowOnBricks({ x: x1, y: front, up: tall }),
    far = shadowOnBricks({ x: x1, y: back, up: tall }),
    wide = far.x - HOUSE.x0,
    size = 200;
  const { canvas, c } = newCanvas(wide * size, near.up * size);
  c.scale(size, size);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(near.x - HOUSE.x0, 0);
  c.lineTo(wide, near.up - far.up);
  c.lineTo(wide, near.up);
  c.lineTo(0, near.up);
  c.fill();
  return {
    ...{ name: "its seat", art: canvas },
    ...{ x: [HOUSE.x0, far.x], up: [0, near.up], soft: softAt(front) },
  };
}
/** A shadow is soft: half of what a figure is drawn at is plenty. */
const HALF = 0.5;
export async function paintShadows(color: string) {
  const friends = await openFriends();
  const skin = PET_SKINS.find(({ species }) => species === "sproutling");
  if (!skin) throw new Error("Shadows: the game has no Sproutling");
  const pip = leaning(
    outlineOf(
      await rasterize(
        "Pip",
        petSvgById(skin.id, { scope: "pip" }),
        PIP_BOX,
        DENSE * 2,
      ),
      color,
    ),
  );
  const seat = paintSeat(color);
  const pipAt = (x: number, y: number) =>
    shadowOnBricks({
      x: FIFTH.x + ((x - 50) / 100) * PIP_TALL,
      y: FIFTH.y,
      up: FIFTH.up + ((PIP_FEET - y) / 100) * PIP_TALL,
    });
  const [a, b] = [pipAt(0, 0), pipAt(100, 100)];
  const still: Shadow[] = [
    seat,
    {
      ...{ name: "the fifth", art: pip.canvas, soft: softAt(FIFTH.y) },
      ...{ x: [a.x, b.x], up: [b.up, a.up] },
    },
  ];
  /** The four at `t`; the fifth never moves. In their order: they move on
   *  from the moment before. */
  return (t: number): Shadow[] => {
    const from = flameLeans(t);
    return [
      ...still,
      ...friends(t).map(({ name, picture }): Shadow => {
        const { x, y, w, h, canvas } = outlineOf(picture, color, HALF),
          spot = HUDDLE[name];
        const at = (right: number, down: number) =>
          shadowOnBricks(
            {
              x: spot.x + right / CM,
              y: spot.y,
              up: FIGURE_MIDDLE - down / CM,
            },
            from,
          );
        const a = at(x, y),
          b = at(x + w, y + h),
          { taller, leans } = shadowGrows(spot.x, flameLow(t));
        return {
          ...{ name, art: canvas, soft: softAt(spot.y) },
          ...{ x: [a.x, b.x], up: [b.up, b.up + (a.up - b.up) * taller] },
          leans,
        };
      }),
    ];
  };
}
