/**
 * The court you fought on, seen from its front: its far wall upright behind,
 * its floor running to your feet. Painted by the game's own court painters,
 * so nobody has to be taken out of a picture of the match.
 */
import { ARENAS, RULES } from "@arena/shared";
import {
  COURT_BEYOND,
  STANDS,
  paintCourtBeyond,
  paintCourtFloor,
  paintCourtStands,
  type CourtId,
} from "../../../apps/client/src/arena-courts";
import {
  paintIllustratedRaidFloor,
  type IllustratedRaidFloor,
} from "../../../apps/client/src/raid-arena-art";
import { paintRaidWorld } from "../../../apps/client/src/world-art";
import {
  SPIRE_SKY,
  paintSpireFloor,
  paintSpireSky,
  spireZoneTheme,
} from "../../../apps/client/src/spire-court-art";

export interface Ground {
  kind: "court" | "raid" | "spire";
  /** The court's id; a Spire zone's number. */
  id: string;
  floor?: number;
  /** Where the wall meets the floor, from the screen's top (0 to 1). */
  foot: number;
  /** The world x under the middle of the screen. */
  x: number;
}
type Ctx = CanvasRenderingContext2D;

/** Paints with world (x, y) at the picture's corner, on a layer of its own. */
function layer(
  c: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  paint: (c: Ctx) => void,
) {
  const at = c.getTransform(),
    canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * at.a);
  canvas.height = Math.ceil(height * at.d);
  const own = canvas.getContext("2d")!;
  own.scale(at.a, at.d);
  paint(own);
  c.drawImage(canvas, x, y, width, height);
}
const PAINT: Record<Ground["kind"], (c: Ctx, ground: Ground) => void> = {
  court(c, { id }) {
    const court = id as CourtId,
      W = RULES.width;
    layer(c, 0, -STANDS - COURT_BEYOND, W, COURT_BEYOND, (g) =>
      paintCourtBeyond(g, court),
    );
    layer(c, 0, -STANDS, W, STANDS, (g) => paintCourtStands(g, court));
    // Its blocks stay home, and so do the shadows they throw on the floor.
    const bare = {
      ...ARENAS[court],
      obstacles: [],
      hazards: [],
      shifting: undefined,
    };
    layer(c, 0, 0, W, RULES.height, (g) =>
      paintCourtFloor(g, court, bare as never),
    );
  },
  raid(c, { id }) {
    const world = id as IllustratedRaidFloor;
    paintRaidWorld(c, world, "all");
    layer(c, 0, 0, RULES.width, RULES.height, (g) =>
      paintIllustratedRaidFloor(g, world),
    );
  },
  spire(c, { id, floor }) {
    const theme = spireZoneTheme(Number(id)),
      S = SPIRE_SKY;
    layer(c, S.x, S.y, S.w, S.h, (g) => {
      g.translate(-S.x, -S.y);
      paintSpireSky(g, theme, floor!);
    });
    layer(c, 0, 0, RULES.width, RULES.height, (g) => paintSpireFloor(g, theme));
  },
};
/** Screen px per world px: the wall as tall as the room over its foot. */
const SCALE = 0.72;

export function paintGround(ground: Ground, density: number) {
  const canvas = document.createElement("canvas");
  canvas.className = "rx-ground";
  canvas.width = innerWidth * density;
  canvas.height = innerHeight * density;
  const c = canvas.getContext("2d")!;
  c.scale(density, density);
  c.translate(innerWidth / 2, innerHeight * ground.foot);
  c.scale(SCALE, SCALE);
  c.translate(-ground.x, 0);
  PAINT[ground.kind](c, ground);
  return canvas;
}
