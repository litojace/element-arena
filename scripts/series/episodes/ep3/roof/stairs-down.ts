/**
 * Behind the stairs' door: a small landing, then treads going down, each
 * lower and darker, and the rail falling away with them. They stand in true
 * depth. What the landing's edge hides from the eye is cut off by hand, for
 * the floor in front of the door is laid before all this.
 */
import {
  css,
  hex,
  mix,
  type RGB,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Lens, Place } from "../../ep2/kitchen/lens";
import { EDGE, INK, SEAM } from "../../ep2/kitchen/materials";
import {
  CM,
  facingUs,
  lying,
  painted,
  type Corners,
  type Surface,
} from "../../ep2/kitchen/surfaces";
import { STAIRS, STAIRS_DOOR } from "../roof-map";

const BLACK: RGB = [6, 4, 12];
/** From the doorway back: the landing, then so many treads. The landing is
 *  short, or from the front it reads as a step up. All of it stays
 *  inside the stairs' house, or it would stick out behind it from the side. */
export const LANDING = 0.087;
const TREADS = 4,
  TREAD = { deep: 0.27, down: 0.1 } as const;
/** Walls stand this far outside the doorway's own edges. */
const ASIDE = 0.12;
const X0 = STAIRS_DOOR.x0 - ASIDE,
  X1 = STAIRS_DOOR.x1 + ASIDE;
const EDGE_Y = STAIRS.front - LANDING,
  FAR_Y = EDGE_Y - TREADS * TREAD.deep;
/** The rail along the left wall, over the steps' edges. */
const RAIL = { up: 1.05, thick: 0.05 } as const;

/** 1 at the door to 0 where nothing is seen any more. */
const lightAt = (step: number) => (1 - step / (TREADS + 0.4)) ** 1.5;

function paintTread(step: number) {
  const w = (X1 - X0) * CM,
    h = (step ? TREAD.deep : LANDING) * CM,
    dim = (color: string) => css(mix(BLACK, hex(color), lightAt(step)));
  return painted(w, h, 4, (c) => {
    c.fillStyle = dim("#8f88a6");
    c.fillRect(0, 0, w, h);
    // Worn paler in the middle, where everybody treads.
    const worn = c.createLinearGradient(0, 0, w, 0),
      pale = hex("#c4bdd2");
    worn.addColorStop(0.15, css(pale, 0));
    worn.addColorStop(0.5, css(pale, 0.5 * lightAt(step)));
    worn.addColorStop(0.85, css(pale, 0));
    c.fillStyle = worn;
    c.fillRect(0, 0, w, h);
    // It lies in the shade of the step above it: a drop, not a rise.
    if (step) {
      const shade = c.createLinearGradient(0, h, 0, 0);
      shade.addColorStop(0, css(BLACK, 0.95));
      shade.addColorStop(0.45, css(BLACK, 0.7));
      shade.addColorStop(0.85, css(BLACK, 0));
      c.fillStyle = shade;
      c.fillRect(0, 0, w, h);
    }
    // The edge that is stepped over: the one away from us.
    c.fillStyle = dim("#d6a63c");
    c.fillRect(0, 0, w, 5);
    c.fillStyle = dim("#4b4460");
    c.fillRect(0, 5, w, SEAM);
    c.strokeStyle = css(mix(BLACK, hex(INK), 0.5));
    c.lineWidth = EDGE * 0.6;
    c.strokeRect(0, 0, w, h);
  });
}
/** A wall beside the stairs, plain plaster: dim at the door (left), black
 *  below. (Its quad is slanted: a level line on it would come out bent.) */
const paintWall = () =>
  painted(120, 120, 2, (c) => {
    c.fillStyle = "#6c5a6e";
    c.fillRect(0, 0, 120, 120);
    const dark = c.createLinearGradient(0, 0, 120, 0);
    dark.addColorStop(0, css(BLACK, 0.12));
    dark.addColorStop(0.35, css(BLACK, 0.6));
    dark.addColorStop(0.8, css(BLACK));
    c.fillStyle = dark;
    c.fillRect(0, 0, 120, 120);
  });
const paintRailDown = () =>
  painted(200, 6, 4, (c) => {
    const along = c.createLinearGradient(0, 0, 200, 0);
    along.addColorStop(0, "#e2b34a");
    along.addColorStop(0.6, "#8a6830");
    along.addColorStop(1, css(BLACK, 0));
    c.fillStyle = along;
    c.fillRect(0, 0, 200, 6);
    c.fillStyle = "rgba(16,8,20,.45)";
    c.fillRect(0, 4, 150, 2);
  });
/** The painted band along the wall's foot, down with the steps. */
const paintSkirting = () =>
  painted(200, 6, 4, (c) => {
    const along = c.createLinearGradient(0, 0, 200, 0);
    along.addColorStop(0, "#a89bb8");
    along.addColorStop(0.5, "#5b4f70");
    along.addColorStop(1, css(BLACK, 0));
    c.fillStyle = along;
    c.fillRect(0, 0, 200, 6);
  });
const paintBlack = () =>
  painted(4, 4, 1, (c) => {
    c.fillStyle = css(BLACK);
    c.fillRect(0, 0, 4, 4);
  });

export const paintStairsDown = () => ({
  treads: Array.from({ length: TREADS + 1 }, (_, step) => paintTread(step)),
  wall: paintWall(),
  rail: paintRailDown(),
  skirting: paintSkirting(),
  black: paintBlack(),
});
export type StairsDownArt = ReturnType<typeof paintStairsDown>;

/** The furthest first; all of it is seen through the doorway only. */
export function stairsDown({ eye }: Lens, art: StairsDownArt): Surface[] {
  /** How low one can see at depth `y`, over the landing's edge. */
  const fall = eye.up / (eye.y - EDGE_Y),
    lowest = (y: number) => (y - EDGE_Y) * fall;
  const wall = (x: number): Corners => {
    const at = (y: number, up: number): Place => ({ x, y, up }),
      tall = STAIRS_DOOR.tall + 0.3,
      foot = lowest(FAR_Y);
    return [
      at(STAIRS.front, tall),
      at(FAR_Y, tall),
      at(FAR_Y, foot),
      at(STAIRS.front, 0),
    ];
  };
  const treads = art.treads.flatMap((canvas, step): Surface[] => {
    if (!step)
      return [
        {
          art: canvas,
          corners: lying([X0, X1], [EDGE_Y, STAIRS.front], 0.004),
        },
      ];
    const up = -step * TREAD.down,
      front = EDGE_Y - (step - 1) * TREAD.deep,
      back = front - TREAD.deep,
      seenFrom = Math.min(front, EDGE_Y + up / fall);
    return seenFrom > back
      ? [{ art: canvas, corners: lying([X0, X1], [back, seenFrom], up) }]
      : [];
  });
  /** A band on a wall, `up` over the steps' edges, as far as the eye goes. */
  const band = (
    canvas: HTMLCanvasElement,
    x: number,
    up: number,
    thick: number,
  ) => {
    const topAt = (y: number) =>
      up - (Math.max(0, EDGE_Y - y) * TREAD.down) / TREAD.deep;
    let end = EDGE_Y;
    while (end > FAR_Y && topAt(end) - thick > lowest(end)) end -= 0.05;
    const strip = (near: number, far: number): Corners => {
      const at = (y: number, z: number): Place => ({ x, y, up: z });
      return [
        at(near, topAt(near)),
        at(far, topAt(far)),
        at(far, topAt(far) - thick),
        at(near, topAt(near) - thick),
      ];
    };
    return { art: canvas, corners: strip(EDGE_Y, end) };
  };
  return [
    {
      art: art.black,
      corners: facingUs([X0 - 0.1, X1 + 0.1], FAR_Y, [
        lowest(FAR_Y),
        // (No higher, or from above it would show over the house's roof.)
        STAIRS_DOOR.tall + 0.35,
      ]),
    },
    { art: art.wall, corners: wall(X0) },
    { art: art.wall, corners: wall(X1) },
    ...treads.reverse(),
    band(art.skirting, X0 + 0.01, 0.16, 0.13),
    band(art.skirting, X1 - 0.01, 0.16, 0.13),
    band(art.rail, X0 + 0.08, RAIL.up, RAIL.thick),
  ];
}
