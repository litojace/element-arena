/**
 * The five shadows on the bricks: four huddled friends round the little
 * flame, and the one nobody notices. Each is the outline of who throws it.
 */
import type { Facing } from "../../../../../apps/client/src/animation/controller";
import { petSvgById } from "../../../../../apps/client/src/pets/pet-art";
import { PET_SKINS } from "../../../../../packages/shared/src/pets";
import { newCanvas, rasterize, type Picture } from "../../../engine/paint";
import {
  AIR_CONDITIONERS,
  FIFTH,
  FLAME,
  HOUSE,
  HUDDLE,
  shadowOnBricks,
} from "../roof-map";
import { BOX, dressed, type Who } from "./dressed";
import { partyHat } from "./party-hat";

/** Pixels a unit of a drawing: a shadow's edge needs no more. */
const DENSE = 4;
/** How a drawing's units become the roof's: Voltkit from ears to feet is 1. */
const FEET = 178,
  A_UNIT = 150;
/** Which way each sits, and how much lower than it stands. The bill of the
 *  duck cap only shows from the side. */
const POSES: Record<Who, { facing: Facing; sits: number; sways: number }> = {
  mossloth: { facing: "down", sits: 0, sways: 0.9 },
  voltkit: { facing: "down", sits: 0.1, sways: 1.2 },
  coilemur: { facing: "down", sits: 0.1, sways: 1 },
  pyranda: { facing: "right", sits: 0.1, sways: 1.1 },
};
/** Where the birthday hat sits on Voltkit, a little crooked. */
export const HAT: Record<"front" | "side", Parameters<typeof partyHat>[0]> = {
  front: { x: 104, y: 44, turned: 9 },
  side: { x: 90, y: 45, turned: -7 },
};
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

/** All of a picture in one color. */
function outlineOf({ canvas: from, ...box }: Picture, color: string): Picture {
  const { canvas, c } = newCanvas(from.width, from.height);
  c.drawImage(from, 0, 0);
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
export async function paintShadows(color: string) {
  const friends = await Promise.all(
    (Object.keys(HUDDLE) as Who[]).map(async (name) => ({
      name,
      ...outlineOf(
        await dressed(name, POSES[name].facing, DENSE, {
          over: name === "voltkit" ? partyHat(HAT.front) : "",
        }),
        color,
      ),
    })),
  );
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
  const thrown = friends.map(({ name, canvas }): Shadow => {
    const spot = HUDDLE[name];
    const at = (x: number, y: number) =>
      shadowOnBricks({
        x: spot.x + (x - 100) / A_UNIT,
        y: spot.y,
        up: (FEET - y) / A_UNIT - POSES[name].sits,
      });
    const a = at(BOX.x, BOX.y),
      b = at(BOX.x + BOX.w, BOX.y + BOX.h);
    return {
      ...{ name, art: canvas, soft: softAt(spot.y) },
      ...{ x: [a.x, b.x], up: [b.up, a.up] },
    };
  });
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
  /** As the flame leans by `flicker` (-1 to 1) the four sway, each by its own
   *  share. The fifth never moves. */
  return (flicker: number): Shadow[] => [
    ...still,
    ...thrown.map((it): Shadow => {
      const lean = flicker * POSES[it.name as Who].sways * 0.06;
      return { ...it, x: [it.x[0] + lean, it.x[1] + lean] };
    }),
  ];
}
