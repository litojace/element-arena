/**
 * What is built of brick and iron: the parapet, the stairs' house and
 * Coilemur's house, painted flat in cm. A doorway is a real hole in its wall.
 */
import {
  css,
  fbm,
  hex,
  mix,
  rng,
  valueNoise,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import {
  EDGE,
  INK,
  SEAM,
  boards,
  grain,
  iron,
  rivet,
  shade,
  type Area,
  type Pen,
} from "../../ep2/kitchen/materials";
import { CM, painted } from "../../ep2/kitchen/surfaces";
import {
  DOORBELL,
  HOUSE,
  HOUSE_DOOR,
  PARAPET,
  ROOF,
  STAIRS,
  STAIRS_DOOR,
} from "../roof-map";
import { PARAPET_LAMPS } from "./night";

const BRICK = { w: 23, h: 9 } as const;
const WET_BRICKS = ["#8c4a50", "#7d4048", "#99565a", "#713a46", "#92504e"];

/** The city's wet brickwork: plum red, pale joints, dark runs of rain. */
function wetBricks(c: Pen, area: Area, seed: number) {
  const r = rng(seed);
  c.save();
  c.beginPath();
  c.rect(area.x, area.y, area.w, area.h);
  c.clip();
  c.fillStyle = "#5a4450";
  c.fillRect(area.x, area.y, area.w, area.h);
  for (let row = 0; row * BRICK.h < area.h; row++)
    for (
      let x = area.x - (row % 2) * (BRICK.w / 2);
      x < area.x + area.w;
      x += BRICK.w
    ) {
      const y = area.y + row * BRICK.h,
        color = mix(
          hex(WET_BRICKS[Math.floor(r() * WET_BRICKS.length)]),
          hex("#4a2836"),
          r() * 0.4,
        );
      c.fillStyle = css(color);
      c.beginPath();
      c.roundRect(
        x + r() * 0.4,
        y + r() * 0.3,
        BRICK.w - 1.4,
        BRICK.h - 1.3,
        1,
      );
      c.fill();
      c.fillStyle = "rgba(255,206,206,.2)";
      c.fillRect(x + 1.4, y + 0.6, BRICK.w - 4.4, 0.8);
      c.fillStyle = "rgba(24,8,24,.3)";
      c.fillRect(x + 1.2, y + BRICK.h - 2.4, BRICK.w - 4, 1);
    }
  grain(c, area, 0.28, (x, y) => fbm(x / 6, y / 5, seed, 3), 0.9);
  // Rain runs down from the top; the foot stays damp.
  for (let x = area.x + r() * 20; x < area.x + area.w; x += 14 + r() * 46) {
    const long = area.h * (0.15 + r() * 0.5),
      g = c.createLinearGradient(0, area.y, 0, area.y + long);
    g.addColorStop(0, "rgba(28,14,34,.42)");
    g.addColorStop(1, "rgba(28,14,34,0)");
    c.fillStyle = g;
    c.fillRect(x, area.y, 3 + r() * 9, long);
  }
  const damp = c.createLinearGradient(
    0,
    area.y + area.h - 46,
    0,
    area.y + area.h,
  );
  damp.addColorStop(0, "rgba(22,14,34,0)");
  damp.addColorStop(1, "rgba(22,14,34,.55)");
  c.fillStyle = damp;
  c.fillRect(area.x, area.y + area.h - 46, area.w, 46);
  for (let x = area.x; x < area.x + area.w; x += 4) {
    const grows = valueNoise(x / 34, 1, seed + 3) - 0.5;
    if (grows <= 0) continue;
    c.fillStyle = `rgba(92,122,78,${grows * 1.3})`;
    c.fillRect(x, area.y + area.h - 3 - grows * 14, 4, 3 + grows * 14);
  }
  c.restore();
}
/** Bent sheet metal over a wall's top, `h` high, with its drip and shadow. */
function coping(c: Pen, { x, y, w, h }: Area) {
  shade(c, { x, y: y + h, w, h: 5 }, 0.55, 2);
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#c5cbe0");
  g.addColorStop(0.3, "#9399b4");
  g.addColorStop(1, "#5d6280");
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.strokeStyle = INK;
  c.lineWidth = EDGE;
  c.strokeRect(x, y, w, h);
  c.fillStyle = "rgba(30,28,50,.6)";
  for (let at = x + 118; at < x + w - 8; at += 118) c.fillRect(at, y, SEAM, h);
}
/** A caged lamp's body; its light is night.ts's. */
export const paintLampBody = () =>
  painted(24, 24, 8, (c) => {
    c.fillStyle = "#2c293e";
    c.beginPath();
    c.roundRect(3, 5, 18, 14, 3);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = EDGE * 0.7;
    c.stroke();
    c.fillStyle = "#cfa974";
    c.beginPath();
    c.ellipse(12, 12, 6.6, 4.8, 0, 0, 7);
    c.fill();
  });
export const paintLampLight = () =>
  painted(24, 24, 8, (c) => {
    const g = c.createRadialGradient(12, 12, 0, 12, 12, 6.6);
    g.addColorStop(0, "#fffbe6");
    g.addColorStop(0.7, "#ffdc96");
    g.addColorStop(1, "#e89c4a");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(12, 12, 6.6, 4.8, 0, 0, 7);
    c.fill();
    c.strokeStyle = "rgba(40,26,30,.8)";
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(5.4, 12);
    c.lineTo(18.6, 12);
    c.moveTo(12, 7);
    c.lineTo(12, 17);
    c.stroke();
  });

const wide = (it: { x0: number; x1: number }) => (it.x1 - it.x0) * CM;
export function paintParapet() {
  const w = wide(ROOF),
    h = PARAPET.tall * CM;
  return painted(w, h, 3.2, (c) => {
    wetBricks(c, { x: 0, y: 0, w, h }, 71);
    // A conduit from lamp to lamp, clamped to the bricks.
    const y = 26;
    c.fillStyle = "rgba(20,10,28,.45)";
    c.fillRect(0, y + 2.6, w, 2);
    c.fillStyle = "#6d7190";
    c.fillRect(0, y, w, 3);
    c.fillStyle = "rgba(235,238,255,.45)";
    c.fillRect(0, y, w, 0.9);
    c.fillStyle = "#3b3a55";
    for (let x = 34; x < w; x += 88) c.fillRect(x, y - 1.2, 3.4, 5.6);
    for (const x of PARAPET_LAMPS)
      c.fillRect((x - ROOF.x0) * CM - 1.5, y, 3, 8);
    coping(c, { x: 0, y: 0, w, h: 11 });
  });
}

/** A brick front with a doorway cut out of it: `door` in cm from its left. */
function frontWithDoor(
  size: { w: number; h: number },
  door: { x: number; w: number; h: number },
  seed: number,
  dress: (c: Pen) => void,
) {
  const { w, h } = size,
    top = h - door.h;
  return painted(w, h, 3.6, (c) => {
    wetBricks(c, { x: 0, y: 0, w, h }, seed);
    coping(c, { x: 0, y: 0, w, h: 12 });
    dress(c);
    // The frame round the door, with a stone lintel.
    iron(
      c,
      { x: door.x - 7, y: top - 7, w: door.w + 14, h: door.h + 7 },
      seed,
      "#4d4a62",
    );
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.strokeRect(door.x - 7, top - 7, door.w + 14, door.h + 9);
    c.fillStyle = "#a59aa8";
    c.fillRect(door.x - 15, top - 20, door.w + 30, 13);
    c.fillStyle = "rgba(255,250,255,.35)";
    c.fillRect(door.x - 15, top - 20, door.w + 30, 2);
    c.strokeRect(door.x - 15, top - 20, door.w + 30, 13);
    c.clearRect(door.x, top, door.w, door.h + 1);
    c.strokeRect(door.x, top, door.w, door.h + 2);
  });
}
export const paintStairsFront = () =>
  frontWithDoor(
    { w: wide(STAIRS), h: STAIRS.tall * CM },
    {
      x: (STAIRS_DOOR.x0 - STAIRS.x0) * CM,
      ...{ w: wide(STAIRS_DOOR), h: STAIRS_DOOR.tall * CM },
    },
    72,
    () => {},
  );
export const paintHouseFront = () =>
  frontWithDoor(
    { w: wide(HOUSE), h: HOUSE.tall * CM },
    {
      x: (HOUSE_DOOR.x0 - HOUSE.x0) * CM,
      ...{ w: wide(HOUSE_DOOR), h: HOUSE_DOOR.tall * CM },
    },
    73,
    (c) => {
      // The pipe the wet thing slides along, high over the shadows.
      const y = 34,
        w = wide(HOUSE);
      shade(c, { x: 0, y: y + 6, w, h: 5 }, 0.5, 2);
      const g = c.createLinearGradient(0, y, 0, y + 9);
      g.addColorStop(0, "#c0b6c8");
      g.addColorStop(0.35, "#8b8199");
      g.addColorStop(1, "#4a4560");
      c.fillStyle = g;
      c.fillRect(0, y, w, 9);
      c.strokeStyle = INK;
      c.lineWidth = SEAM;
      c.strokeRect(-2, y, w + 4, 9);
      for (let x = 62; x < w; x += 128) {
        c.fillStyle = "#5e5974";
        c.fillRect(x, y - 2.5, 7, 14);
        c.strokeRect(x, y - 2.5, 7, 14);
      }
      // The bell's plate. The bell itself comes off, so it is a thing.
      const bx = (DOORBELL.x - HOUSE.x0) * CM,
        by = (HOUSE.tall - DOORBELL.up) * CM;
      c.fillStyle = "#6d6888";
      c.beginPath();
      c.roundRect(bx - 8, by - 10, 16, 20, 3);
      c.fill();
      c.stroke();
    },
  );
/** The plain side of a brick house, `deep` by `tall` units. */
export const paintSide = (deep: number, tall: number, seed: number) =>
  painted(deep * CM, tall * CM, 3.2, (c) => {
    const w = deep * CM,
      h = tall * CM;
    wetBricks(c, { x: 0, y: 0, w, h }, seed);
    coping(c, { x: 0, y: 0, w, h: 12 });
  });

/** A leaf of iron with a keyhole big enough to look through. */
export const paintIronDoor = (w: number, h: number, color: string) =>
  painted(w, h, 5, (c) => {
    iron(c, { x: 0, y: 0, w, h }, 81, color);
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.strokeRect(0.5, 0.5, w - 1, h - 1);
    for (const [y, tall] of [
      [12, h * 0.36],
      [h * 0.36 + 24, h * 0.64 - 36],
    ]) {
      c.fillStyle = "rgba(16,12,30,.28)";
      c.fillRect(10, y, w - 20, tall);
      c.fillStyle = "rgba(230,230,255,.2)";
      c.fillRect(10, y + tall - 1.4, w - 20, 1.4);
      c.lineWidth = SEAM;
      c.strokeRect(10, y, w - 20, tall);
    }
    for (let y = 6; y < h; y += (h - 12) / 6)
      for (const x of [5, w - 5]) rivet(c, x, y, 1.8);
    // Lever and keyhole, on the side away from the hinges.
    const x = 17,
      y = h * 0.56;
    c.fillStyle = "#c9a24d";
    c.beginPath();
    c.roundRect(x - 6, y - 14, 12, 34, 4);
    c.fill();
    c.stroke();
    c.beginPath();
    c.roundRect(x - 3, y - 9, 20, 5, 2.5);
    c.fill();
    c.stroke();
    c.fillStyle = "#120c1a";
    c.beginPath();
    c.arc(x, y + 7, 2.6, 0, 7);
    c.fill();
    c.fillRect(x - 1.1, y + 7, 2.2, 7.5);
  });

/** Seen through the stairs' door: steps going down into black. */
export const paintStairsDown = () => {
  const w = wide(STAIRS_DOOR) + 60,
    h = STAIRS_DOOR.tall * CM + 30;
  return painted(w, h, 4, (c) => {
    c.fillStyle = "#5b4a5e";
    c.fillRect(0, 0, w, h);
    // The well narrows as it goes down: each step lower, smaller, darker.
    const steps = 9,
      floor = h - 2;
    c.fillStyle = "#07050d";
    c.fillRect(18, 34, w - 36, h);
    for (let i = steps - 1; i >= 0; i--) {
      const k = i / steps,
        inset = 14 + k * 34,
        y = floor - 100 * (1 - (1 - k) ** 1.7),
        dark = (1 - k) ** 2.1;
      c.fillStyle = css(mix([7, 5, 13], hex("#9a8fae"), dark * 0.85));
      c.fillRect(inset, y - 6, w - inset * 2, 6);
      c.fillStyle = css(mix([7, 5, 13], hex("#54496a"), dark * 0.8));
      c.fillRect(inset, y, w - inset * 2, 13);
    }
    // The handrail goes down with them.
    c.strokeStyle = "#8a7a52";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(16, h - 82);
    c.lineTo(56, h - 128);
    c.stroke();
    const g = c.createRadialGradient(
      w / 2,
      h * 0.36,
      4,
      w / 2,
      h * 0.36,
      w * 0.52,
    );
    g.addColorStop(0, "rgba(4,2,9,.95)");
    g.addColorStop(1, "rgba(4,2,9,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
};
/** Coilemur's room behind the door: warm boards, shelves of lost metal. */
export const paintRoom = () => {
  const w = 300,
    h = 230;
  return painted(w, h, 3.6, (c) => {
    boards(
      c,
      { x: 0, y: 0, w, h },
      {
        colors: ["#b98458", "#ad794f", "#c48f62"],
        ...{ wide: 21, long: 160, seed: 91, worn: 0.4 },
      },
    );
    const r = rng(92);
    for (const y of [74, 128]) {
      for (let x = 22; x < w - 30; x += 24 + r() * 12) {
        const tall = 14 + r() * 22,
          across = 12 + r() * 9;
        c.fillStyle = ["#a9adc4", "#d0a14e", "#8890b0", "#c46a5a"][
          Math.floor(r() * 4)
        ];
        c.strokeStyle = INK;
        c.lineWidth = SEAM;
        c.beginPath();
        c.roundRect(x, y - tall, across, tall, [
          across * 0.3,
          across * 0.3,
          1,
          1,
        ]);
        c.fill();
        c.stroke();
        c.fillStyle = "rgba(255,255,255,.35)";
        c.fillRect(x + 2, y - tall + 4, 2, tall - 7);
      }
      shade(c, { x: 12, y: y + 6, w: w - 24, h: 7 }, 0.4, 3);
      c.fillStyle = "#7a4c30";
      c.fillRect(12, y, w - 24, 7);
      c.strokeRect(12, y, w - 24, 7);
    }
  });
};
/** The room's floor, `w` by `h` cm. */
export const paintRoomFloor = (w: number, h: number) =>
  painted(w, h, 3, (c) =>
    boards(
      c,
      { x: 0, y: 0, w, h },
      {
        colors: ["#8c5c3c", "#7f5236", "#996645"],
        ...{ wide: 16, long: 140, seed: 95, worn: 0.6 },
      },
    ),
  );
/** The low curb along the roof's open left edge, one face of it. */
export const paintCurb = (w: number, h: number) =>
  painted(w, h, 2.4, (c) => coping(c, { x: 0, y: 0, w, h }));
