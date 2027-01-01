/** The kitchen, put together from kitchen-map.ts, for any lens. */
import { shadowOfItsOwn } from "./air-shadow";
import { swollen, type Swelling } from "./swelling-sack";
import { newCanvas, paintProp, type Picture } from "../../../engine/paint";
import { dust } from "../cast/floured";
import {
  BARE_CAKE,
  BENCH,
  CABINETS,
  CAKE,
  CAKE_BOX,
  DOOR,
  LAMPS,
  LAMP_HANGS,
  OVEN,
  ROOM,
  SACK,
  SHELF,
  WALL_Y,
  WORK_LAMP,
  type Block,
} from "../kitchen-map";
import { BARE, cake, GIANT, TOWERS } from "./cakes";
import { dustWithFlour } from "./flour";
import {
  bowls,
  braids,
  benchFoot,
  breadBasket,
  burstSack,
  cord,
  flourSack,
  jars,
  pans,
  pendant,
  pipe,
  workLamp,
} from "./goods";
import type { Evening } from "./evening";
import { lands, type Lens, type Place } from "./lens";
import { SWEET, type KitchenLook } from "./look";
import { theFire } from "../the-fire";
import { EDGE, INK, shade, type Pen } from "./materials";
import { shopDoor, windowFrame, windowView } from "./openings";
import { paintFace, paintLeaf, paintSide } from "./oven";
import { createOvenFire } from "./oven-fire";
import {
  CM,
  facingDoor,
  facingUs,
  lying,
  painted,
  standing,
  type Corners,
  type Lit,
  type Surface,
} from "./surfaces";

const BEAM = { half: 0.11, deep: 0.26 } as const;
/** Where the cord of a lamp is tied: under its beam. */
const HOOK = ROOM.tall - BEAM.deep;
/** Both windows: 150 by 205 cm of glass, their sill 1.8 up. */
const WINDOW = { wide: 1.5, tall: 2.05, sill: 1.8, frame: 0.3 } as const;
const WINDOWS = { back: -1.97, front: -4.1 } as const;
const windowCorners = (middle: number, y: number): Corners => {
  const half = WINDOW.wide / 2 + WINDOW.frame;
  return facingUs([middle - half, middle + half], y, [
    WINDOW.sill - WINDOW.frame,
    WINDOW.sill + WINDOW.tall + WINDOW.frame,
  ]);
};
/** Sacks put by in the corner by the oven, on our side of it. */
const CORNER = [
  [-4.5, 3.9],
  [-3.75, 4.05],
  [-4.1, 3.3],
] as const;
/** The bench's feet: two rows of seven. */
const FEET = [0.17, 1.33].flatMap((y) =>
  Array.from({ length: 7 }, (_, i) => ({ x: -3.45 + i * 1.2, y })),
);
const cabinetsEnd = CABINETS.left + CABINETS.count * CABINETS.wide;

/** What stands on the cupboards and hangs on the wall behind the row. */
const ON_SHELF = [
  ["jars", -2.68],
  ["bowls", -1.72],
  ["tower1", -0.85],
  ["tower0", 2.95],
  ["bread", 4.35],
] as const;

async function paintGoods(look: KitchenLook) {
  const drawings = {
    giant: cake(GIANT),
    bare: cake(BARE),
    tower0: cake(TOWERS[0]),
    tower1: cake(TOWERS[1]),
    sack: flourSack(),
    cord: cord((HOOK - LAMP_HANGS.up) * CM),
    lamp: pendant(look.shade, "#fffdf0"),
    workLamp: workLamp(),
    jars: jars(),
    bowls: bowls(),
    benchFoot: benchFoot((BENCH.tall - BENCH.slab) * CM + 1, look.benchFoot),
    bread: breadBasket(),
    pans: pans(96),
    braids: braids(),
    pipe: pipe((ROOM.tall - OVEN.tall) * CM),
  };
  const done: [string, Picture][] = [];
  for (const [name, markup] of Object.entries(drawings))
    done.push([name, await paintProp(`Kitchen ${name}`, markup, 5)]);
  return Object.fromEntries(done) as Record<keyof typeof drawings, Picture>;
}

type Goods = Awaited<ReturnType<typeof paintGoods>>;
/** The same after the burst: the sack is empty, the rest has flour on it. */
async function underDust(goods: Goods): Promise<Goods> {
  const dusted = (it: Picture): Picture => {
    const { canvas, c } = newCanvas(it.canvas.width, it.canvas.height);
    c.drawImage(it.canvas, 0, 0);
    dust(c, { deep: 26, much: 0.9 });
    return { ...it, canvas };
  };
  const { giant, bare, tower0, tower1, jars, bowls, bread } = goods;
  return {
    ...goods,
    sack: await paintProp("Kitchen burst sack", burstSack(), 5),
    ...{ giant: dusted(giant), bare: dusted(bare), bread: dusted(bread) },
    ...{ tower0: dusted(tower0), tower1: dusted(tower1) },
    ...{ jars: dusted(jars), bowls: dusted(bowls) },
  };
}

/** Soft and dark: laid under whatever stands on something. */
const paintUnder = () =>
  painted(100, 100, 2, (c) => {
    const g = c.createRadialGradient(50, 50, 10, 50, 50, 50);
    g.addColorStop(0, "rgba(44,20,16,.62)");
    g.addColorStop(0.62, "rgba(44,20,16,.42)");
    g.addColorStop(1, "rgba(44,20,16,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 100, 100);
  });

/** The white card box with its string, one side of it. */
const paintCard = (lid: boolean) =>
  painted(50, lid ? 50 : 42, 8, (c) => {
    const h = lid ? 50 : 42;
    const g = c.createLinearGradient(0, 0, 50, h);
    g.addColorStop(0, "#fffdf8");
    g.addColorStop(1, lid ? "#f1e8dc" : "#e6d8ca");
    c.fillStyle = g;
    c.fillRect(0, 0, 50, h);
    if (!lid) {
      c.fillStyle = "rgba(120,80,70,.22)";
      c.fillRect(0, 11, 50, 1.6);
      c.fillStyle = "#fffdf8";
      c.fillRect(0, 0, 50, 11);
      c.fillStyle = "rgba(120,80,70,.4)";
      c.fillRect(0, 10.6, 50, 0.5);
    }
    c.fillStyle = "rgba(90,50,40,.25)";
    c.fillRect(25.4, 0, 1.4, h);
    c.fillStyle = "#c48a4c";
    c.fillRect(24.2, 0, 1.6, h);
    if (lid) c.fillRect(0, 24.2, 50, 1.6);
    c.strokeStyle = INK;
    c.lineWidth = EDGE * 1.5;
    c.strokeRect(0, 0, 50, h);
  });
/** The string's small knot, its two loops and ends. */
const bow = () => {
  const d =
    "M0 -1C-4 -6 -10 -5 -8 -2C-7 0 -3 0 0 -1C4 -6 10 -5 8 -2C7 0 3 0 0 -1M0 -1L-5 4M0 -1L4.500 4.500";
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#4a2b1c" stroke-width="2.600"/><path d="${d}" stroke="#d9a766" stroke-width="1.400"/></g>`;
};

function paintRoomSurfaces(look: KitchenLook) {
  const wide = (ROOM.right - ROOM.left) * CM,
    deep = (ROOM.front - WALL_Y) * CM,
    tall = ROOM.tall * CM;
  const x = (at: number) => (at - ROOM.left) * CM,
    y = (at: number) => (at - WALL_Y) * CM;
  const floor = painted(wide, deep, 3, (c) => {
    look.floor(c, { x: 0, y: 0, w: wide, h: deep });
    dustWithFlour(c, { x: 0, y: 0, w: wide, h: deep }, 0.14, 81, {
      ...{ x: x(SACK.x), y: y(BENCH.front + 0.3), reach: 210 },
    });
    const under = (
      x0: number,
      x1: number,
      y0: number,
      y1: number,
      [dark, soft]: readonly [number, number] = [0.55, 9],
    ) =>
      shade(
        c,
        { x: x(x0), y: y(y0), w: (x1 - x0) * CM, h: (y1 - y0) * CM },
        dark,
        soft,
      );
    // Deep in the gap between the slab's feet, soft outside it.
    under(BENCH.left, BENCH.right, BENCH.back, BENCH.front - 0.06, [0.86, 7]);
    under(BENCH.left, BENCH.right + 0.06, BENCH.back, BENCH.front + 0.1);
    under(
      CABINETS.left,
      cabinetsEnd + 0.06,
      WALL_Y,
      WALL_Y + CABINETS.deep + 0.1,
    );
    under(OVEN.left, OVEN.face, OVEN.back, OVEN.front + 0.12);
    shade(c, { x: 0, y: 0, w: wide, h: 10 }, 0.4, 14);
  });
  const wall = (inside: (c: Pen) => void) =>
    painted(wide, tall, 3, (c) => {
      look.wall(c, { x: 0, y: 0, w: wide, h: tall });
      inside(c);
      shade(c, { x: 0, y: -10, w: wide, h: 26 }, 0.4, 16);
    });
  const pane = {
    ...{ x: WINDOW.frame * CM, y: WINDOW.frame * CM },
    ...{ w: WINDOW.wide * CM, h: WINDOW.tall * CM },
  };
  const windowArt = (paint: (c: Pen) => void) =>
    painted(pane.w + pane.x * 2, pane.h + pane.y * 2, 4, paint);
  const backWall = wall((c) => {
    const door = DOOR.wide * CM;
    shopDoor(
      c,
      {
        x: x(DOOR.x) - door / 2,
        y: tall - DOOR.tall * CM,
        w: door,
        h: DOOR.tall * CM,
      },
      look.wood,
    );
    // What the row of cupboards keeps from the light.
    shade(
      c,
      {
        x: x(CABINETS.left),
        y: tall - CABINETS.tall * CM - 12,
        w: (cabinetsEnd - CABINETS.left) * CM,
        h: 16,
      },
      0.35,
      7,
    );
  });
  const frontWall = wall(() => {});
  const endWall = painted(deep, tall, 3, (c) => {
    look.wall(c, { x: 0, y: 0, w: deep, h: tall });
    shade(c, { x: 0, y: -10, w: deep, h: 26 }, 0.4, 16);
  });
  const cabinets = painted(
    (cabinetsEnd - CABINETS.left) * CM,
    CABINETS.tall * CM,
    4,
    (c) => {
      for (let i = 0; i < CABINETS.count; i++)
        look.cupboard(c, {
          ...{ x: i * CABINETS.wide * CM, y: 0 },
          ...{ w: CABINETS.wide * CM, h: CABINETS.tall * CM },
        });
      shade(c, { x: 0, y: 0, w: 1000, h: 5 }, 0.4, 3);
    },
  );
  const slab = (w: number, h: number) =>
    painted(w, h, 4, (c) => look.shelf(c, { x: 0, y: 0, w, h }));
  const shelfWide = (cabinetsEnd - CABINETS.left) * CM,
    benchWide = (BENCH.right - BENCH.left) * CM,
    benchDeep = (BENCH.front - BENCH.back) * CM;
  const benchTop = painted(benchWide, benchDeep, 5, (c) => {
    const all = { x: 0, y: 0, w: benchWide, h: benchDeep };
    look.benchTop(c, all);
    dustWithFlour(c, all, 0.3, 19, {
      ...{ x: (SACK.x - BENCH.left) * CM, y: SACK.y * CM, reach: 170 },
    });
    c.strokeStyle = INK;
    c.lineWidth = EDGE * 1.4;
    c.strokeRect(0, 0, benchWide, benchDeep);
  });
  const benchEdge = (w: number) =>
    painted(w, BENCH.slab * CM, 6, (c) =>
      look.benchEdge(c, { x: 0, y: 0, w, h: BENCH.slab * CM }),
    );
  return {
    windowView: windowArt((c) => windowView(c, pane, 3)),
    windowFrame: windowArt((c) => windowFrame(c, pane, look.wood)),
    ...{ floor, backWall, frontWall, endWall, cabinets, benchTop },
    ceiling: painted(wide, deep, 2, (c) =>
      look.ceiling(c, { x: 0, y: 0, w: wide, h: deep }),
    ),
    beam: painted(deep, BEAM.deep * CM, 3, (c) =>
      look.shelf(c, { x: 0, y: 0, w: deep, h: BEAM.deep * CM }),
    ),
    beamFoot: painted(BEAM.half * 2 * CM, deep, 3, (c) =>
      look.beam(c, { x: 0, y: 0, w: BEAM.half * 2 * CM, h: deep }),
    ),
    cabinetEnd: painted(CABINETS.deep * CM, CABINETS.tall * CM, 4, (c) =>
      look.shelf(c, {
        x: 0,
        y: 0,
        w: CABINETS.deep * CM,
        h: CABINETS.tall * CM,
      }),
    ),
    shelfTop: slab(shelfWide, (CABINETS.deep + SHELF.over) * CM),
    shelfEdge: slab(shelfWide, SHELF.tall * CM),
    benchFront: benchEdge(benchWide),
    benchEnd: benchEdge(benchDeep),
    ovenOpen: paintFace(true),
    ovenShut: paintFace(false),
    ovenSide: paintSide(),
    leaf: paintLeaf(),
    under: paintUnder(),
    card: paintCard(false),
    cardLid: paintCard(true),
  };
}

/** One of the pictures the room is laid from, and whose it is. */
export interface Laid extends Surface {
  of?: string;
  /** A shadow under it, and not the thing itself. */
  shades?: boolean;
}
const named = (of: string, surfaces: readonly Surface[]): Laid[] =>
  surfaces.map((it) => ({ ...it, of }));
const shades = (of: string, surfaces: readonly Surface[]): Laid[] =>
  surfaces.map((it) => ({ ...it, of, shades: true }));

/** A shadow lies on the ground, under all that stands on it: whoever is nearer
 *  casts none over what is behind. */
const shadowsFirst = (laid: readonly Laid[]) => [
  ...laid.filter((it) => it.shades),
  ...laid.filter((it) => !it.shades),
];

/** Someone in the kitchen: where its feet are, and its picture there. */
export interface InRoom {
  /** Its name, for the checks: "voltkit's box". */
  whose?: string;
  at: Place;
  /** How wide and deep its shadow is, in cm. */
  shadow: readonly [wide: number, deep: number];
  /** How dark that is, against one right under who stands: 0 to 1. */
  dark?: number;
  /** So much farther it goes to the picture's right, in cm; under 0 to its
   *  left. */
  reaches?: number;
  /** Where that lies, if not right under it; or how the view has it. */
  shadowAt?: Place | ((lens: Lens) => Place);
  /** In the air: its own shadow on what is below, in place of the round one
   *  (none there: it stands, and has the round one). */
  throws?: (lens: Lens) => readonly Surface[] | undefined;
  surfaces: (lens: Lens) => Surface[];
  /** What shines on it, of its own. */
  lights: readonly Lit[];
}
/** Flat things laid on the room, the lowest first: on the back wall, on the
 *  cupboards' fronts, on the floor and on the bench's top. */
export interface Covers {
  wall?: readonly Surface[];
  ceiling?: readonly Surface[];
  cupboards?: readonly Surface[];
  floor?: readonly Surface[];
  bench?: readonly Surface[];
  /** Hanging over the bench's front edge. */
  benchEdge?: readonly Surface[];
  /** Before the bench's front, on the floor. */
  beforeBench?: readonly Surface[];
}
/** What hangs over the bench's edge shows where its front is seen; from hardly
 *  before it, along the bench, that would be edge on. */
const FRONT_SEEN_FROM = BENCH.front + 2;
export const seesBenchFront = ({ looks, eye }: Lens) =>
  looks === "wall" || eye.y > FRONT_SEEN_FROM;
/** Hit and swelling, burst already while the rest is still clean, or left out
 *  where no more than a scrap of it would show. */
export type SackState = Swelling | "burst" | "unseen";
export interface KitchenState {
  /** How far the oven's door stands open, 0 (shut) to 1. */
  ovenOpen: number;
  covers?: Covers;
  /** The sack has burst: it is empty, and dust lies on whatever stands near. */
  dusted?: boolean;
  /** The sack, from the spark until it is empty. */
  sack?: SackState;
  evening: Evening;
  /** Seconds into the shot: what the oven's fire lives by. */
  t?: number;
  cast?: readonly InRoom[];
}
/** From shut to all open, in radians. */
const DOOR_TURNS = 1.77;
/** On the floor between the wall and the bench: the bench hides its feet. */
const isBehindBench = ({ at }: InRoom) =>
  at.up < BENCH.tall && at.y < 0 && at.x < BENCH.right;
export async function paintKitchen(look = SWEET) {
  const flat = paintRoomSurfaces(look),
    goods = await paintGoods(look),
    dusty = await underDust(goods),
    tied = await paintProp("Kitchen bow", bow(), 8),
    ovenFire = createOvenFire(await theFire());
  const surface = (art: HTMLCanvasElement, corners: Corners): Surface => ({
    art,
    corners,
  });
  const wholeX = [ROOM.left, ROOM.right] as const,
    wholeY = [WALL_Y, ROOM.front] as const,
    wholeUp = [0, ROOM.tall] as const,
    benchX = [BENCH.left, BENCH.right] as const,
    benchY = [BENCH.back, BENCH.front] as const,
    rowX = [CABINETS.left, cabinetsEnd] as const,
    rowFront = WALL_Y + CABINETS.deep;

  const sacksInCorner = (lens: Lens) =>
    CORNER.map(([x, y]) => ({ x, y, up: 0 }))
      .sort((a, b) => lands(lens, b).far - lands(lens, a).far)
      .flatMap((at) => [
        ...shades("a corner sack", [shadowUnder(at, 110, 90)]),
        ...named("a corner sack", [standing(lens, goods.sack, at)]),
      ]);
  function shell(lens: Lens, { evening, covers }: KitchenState): Surface[] {
    const beams = LAMPS.flatMap((x) => {
      const foot = ROOM.tall - BEAM.deep,
        near = lens.eye.x > x ? x + BEAM.half : x - BEAM.half;
      return [
        surface(flat.beam, facingDoor(near, wholeY, [foot, ROOM.tall])),
        surface(
          flat.beamFoot,
          lying([x - BEAM.half, x + BEAM.half], wholeY, foot),
        ),
      ];
    });
    const fromTheDoor = lens.looks === "oven";
    const windowAt = (middle: number, y: number): Surface[] => [
      {
        art: flat.windowView,
        corners: windowCorners(middle, y),
        own: evening.dusk * 0.95,
      },
      surface(flat.windowFrame, windowCorners(middle, y)),
    ];
    return [
      surface(flat.ceiling, lying(wholeX, wholeY, ROOM.tall)),
      ...(covers?.ceiling ?? []),
      surface(flat.endWall, facingDoor(ROOM.left, wholeY, wholeUp)),
      surface(flat.backWall, facingUs(wholeX, WALL_Y, wholeUp)),
      ...windowAt(WINDOWS.back, WALL_Y + 0.01),
      ...(fromTheDoor
        ? [
            surface(flat.frontWall, facingUs(wholeX, ROOM.front, wholeUp)),
            ...windowAt(WINDOWS.front, ROOM.front - 0.01),
          ]
        : []),
      ...(covers?.wall ?? []),
      surface(flat.floor, lying(wholeX, wholeY, 0)),
      ...(covers?.floor ?? []),
      ...beams,
      // From A they are nearer than all else, from the door behind it.
      ...(fromTheDoor ? sacksInCorner(lens) : []),
    ];
  }
  const hung = (lens: Lens) => [
    standing(lens, goods.pans, { x: -4.08, y: WALL_Y + 0.04, up: 3.2 }),
    standing(lens, goods.braids, { x: -0.72, y: WALL_Y + 0.04, up: 2.86 }),
  ];
  function row(lens: Lens, { covers, dusted }: KitchenState): Surface[] {
    const stands = dusted ? dusty : goods;
    const top = CABINETS.tall + SHELF.tall;
    return [
      ...(lens.looks === "wall" ? hung(lens) : []),
      surface(flat.cabinets, facingUs(rowX, rowFront, [0, CABINETS.tall])),
      ...(lens.eye.x > cabinetsEnd
        ? [
            surface(
              flat.cabinetEnd,
              facingDoor(cabinetsEnd, [WALL_Y, rowFront], [0, CABINETS.tall]),
            ),
          ]
        : []),
      surface(flat.shelfTop, lying(rowX, [WALL_Y, rowFront + SHELF.over], top)),
      surface(
        flat.shelfEdge,
        facingUs(rowX, rowFront + SHELF.over, [CABINETS.tall, top]),
      ),
      ...(covers?.cupboards ?? []),
      ...ON_SHELF.flatMap(([what, x]) => [
        shadowUnder(
          { x, y: WALL_Y + 0.17, up: top },
          stands[what].w * 0.75,
          26,
        ),
        standing(lens, stands[what], { x, y: WALL_Y + 0.17, up: top }),
      ]),
    ];
  }
  /** `wide` by `deep` cm. */
  function shadowUnder({ x, y, up }: Place, wide: number, deep: number) {
    const w = wide / CM / 2,
      d = deep / CM / 2;
    return surface(
      flat.under,
      lying([x - w, x + w], [y - d, y + d], up + 0.002),
    );
  }
  function oven(
    lens: Lens,
    { ovenOpen, evening, t = 0 }: KitchenState,
  ): Surface[] {
    const { left, face, back, front, mouth, door } = OVEN,
      up = [BENCH.tall, BENCH.tall + mouth.tall] as const;
    // It turns on its hinge at the mouth's back edge; all open, it stands out
    // along the bench, a little toward the wall.
    const turned = ovenOpen * DOOR_TURNS,
      end = {
        x: face + door * Math.sin(turned),
        y: mouth.back + door * Math.cos(turned),
      };
    const leaf = (away: number): Corners => [
      { x: face, y: mouth.back + away, up: up[1] },
      { ...end, y: end.y + away, up: up[1] },
      { ...end, y: end.y + away, up: up[0] },
      { x: face, y: mouth.back + away, up: up[0] },
    ];
    return [
      standing(lens, goods.pipe, { x: -4.7, y: 0.4, up: OVEN.tall }),
      surface(
        ovenOpen ? flat.ovenOpen : flat.ovenShut,
        facingDoor(face, [back, front], [0, OVEN.tall]),
      ),
      ...(ovenOpen
        ? [
            {
              ...{ art: ovenFire(t), moves: true },
              corners: facingDoor(face, [back, front], [0, OVEN.tall]),
              own: evening.fire * 1.05,
            },
          ]
        : []),
      ...(lens.looks === "wall"
        ? [
            surface(
              flat.ovenSide,
              facingUs([left, face], front, [0, OVEN.tall]),
            ),
          ]
        : []),
      ...(ovenOpen
        ? [surface(flat.leaf, leaf(-0.03)), surface(flat.leaf, leaf(0))]
        : []),
    ];
  }
  /** A slab on feet: the floor goes on under it, in its shadow. */
  function bench(lens: Lens, { covers }: KitchenState): Surface[] {
    const under = BENCH.tall - BENCH.slab,
      edge = [under, BENCH.tall] as const;
    return [
      ...FEET.map((at) => ({ ...at, up: 0 }))
        .sort((a, b) => lands(lens, b).far - lands(lens, a).far)
        .flatMap((at) => [
          shadowUnder(at, 34, 26),
          standing(lens, goods.benchFoot, at),
        ]),
      surface(flat.benchTop, lying(benchX, benchY, BENCH.tall)),
      ...(covers?.bench ?? []),
      surface(flat.benchFront, facingUs(benchX, BENCH.front, edge)),
      ...(lens.eye.x > BENCH.right
        ? [surface(flat.benchEnd, facingDoor(BENCH.right, benchY, edge))]
        : []),
      ...(seesBenchFront(lens) ? (covers?.benchEdge ?? []) : []),
      // (Swept up against its front: from over it, that is flat on the floor.)
      ...(lens.looks === "wall" ? (covers?.beforeBench ?? []) : []),
    ];
  }
  function cakeBox(lens: Lens): Surface[] {
    const { x, y, wide, deep, tall } = CAKE_BOX,
      xs = [x - wide / 2, x + wide / 2] as const,
      ys = [y - deep / 2, y + deep / 2] as const,
      up = [BENCH.tall, BENCH.tall + tall] as const,
      nearX = lens.eye.x > x ? xs[1] : xs[0];
    return [
      surface(flat.card, facingDoor(nearX, ys, up)),
      surface(flat.card, facingUs(xs, ys[1], up)),
      surface(flat.cardLid, lying(xs, ys, up[1])),
      standing(lens, tied, { x, y, up: up[1] + 0.02 }),
    ];
  }
  const shadowPlace = (lens: Lens, { at, shadowAt = at }: InRoom) =>
    typeof shadowAt === "function" ? shadowAt(lens) : shadowAt;
  const shadowsOf = (lens: Lens, it: InRoom): readonly Surface[] =>
    it.throws?.(lens) ??
    shadowOfItsOwn(
      lens,
      shadowPlace(lens, it),
      it.shadow,
      it.dark,
      it.reaches,
    ) ?? [
      {
        ...shadowUnder(shadowPlace(lens, it), ...it.shadow),
        opaque: it.dark ?? 1,
      },
    ];
  const standsThere = (lens: Lens, it: InRoom): Laid[] => {
    const of = it.whose ?? "a thing";
    return [
      ...shades(of, shadowsOf(lens, it)),
      ...named(of, it.surfaces(lens)),
    ];
  };
  const withSack = (goods: Goods, sack?: SackState): Goods =>
    sack && sack !== "unseen"
      ? {
          ...goods,
          sack: sack === "burst" ? dusty.sack : swollen(goods.sack, sack),
        }
      : goods;
  /** What stands on the bench, who is on it or before it, and the lamps over
   *  it, the furthest first. */
  function onBench(
    lens: Lens,
    { cast = [], evening }: Pick<KitchenState, "cast" | "evening">,
    goods: Goods,
    withoutSack: boolean,
  ): Laid[] {
    const stands = (
      what: keyof typeof goods,
      it: { x: number; y: number },
      wide: number,
    ) => ({
      it,
      draw: () => [
        ...shades(what, [
          shadowUnder({ ...it, up: BENCH.tall }, wide * 1.25, wide * 0.95),
        ]),
        ...named(what, [
          standing(lens, goods[what], { ...it, up: BENCH.tall }),
        ]),
      ],
    });
    const round = (b: Block) => b.wide * CM;
    const things = [
      ...(withoutSack ? [] : [stands("sack", SACK, round(SACK))]),
      stands("giant", CAKE, round(CAKE)),
      stands("workLamp", WORK_LAMP, 20),
      stands("bare", BARE_CAKE, round(BARE_CAKE)),
      {
        it: CAKE_BOX,
        draw: () => [
          ...shades("cakeBox", [
            shadowUnder({ ...CAKE_BOX, up: BENCH.tall }, 66, 62),
          ]),
          ...named("cakeBox", cakeBox(lens)),
        ],
      },
      ...cast
        .filter((it) => !isBehindBench(it))
        .map((it) => ({ it: it.at, draw: () => standsThere(lens, it) })),
      ...lamps(lens, evening),
    ]
      .map((thing) => ({
        ...thing,
        far: lands(lens, { ...thing.it, up: 0 }).far,
      }))
      .sort((a, b) => b.far - a.far);
    return shadowsFirst(things.flatMap(({ draw }) => draw()));
  }
  const lamps = (lens: Lens, { lamps }: Evening) =>
    LAMPS.map((x, i) => ({ x, ...LAMP_HANGS, power: lamps[i] }))
      .filter((at) => lands(lens, at).far > 0.6)
      .map((at) => ({
        it: at,
        draw: (): Surface[] => [
          standing(lens, goods.cord, at),
          { ...standing(lens, goods.lamp, at), own: at.power * 1.1 },
        ],
      }));
  return {
    /** What one of the cast darkens under it. */
    shadowsOf,
    /** Everything and everyone, from back to front. */
    surfaces: (lens: Lens, { cast = [], ...state }: KitchenState): Laid[] => [
      ...shell(lens, state),
      ...row(lens, state),
      ...oven(lens, state),
      ...shadowsFirst(
        cast
          .filter(isBehindBench)
          .sort((a, b) => lands(lens, b.at).far - lands(lens, a.at).far)
          .flatMap((it) => standsThere(lens, it)),
      ),
      ...bench(lens, state),
      ...onBench(
        lens,
        { cast, evening: state.evening },
        withSack(state.dusted ? dusty : goods, state.sack),
        // (Burst, it is a sliver past the cake from the bench's end.)
        state.sack === "unseen" || (!!state.dusted && lens.looks === "oven"),
      ),
      ...(lens.looks === "wall" ? sacksInCorner(lens) : []),
    ],
  };
}
export type Kitchen = Awaited<ReturnType<typeof paintKitchen>>;
