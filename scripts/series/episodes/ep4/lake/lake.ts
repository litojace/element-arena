/** The lake drawn: sky, far shore, what is under the ice, what the ice
 *  mirrors, the ice itself, and what stands on it, in that order. */
import {
  type RGB,
  css,
  hex,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import type { createLighting } from "../../../engine/light";
import { newCanvas } from "../../../engine/paint";
import type { Lens } from "../../ep2/kitchen/lens";
import type { Spot } from "../../ep2/kitchen-map";
import {
  createSurfaces,
  lying,
  type Lit,
  type RoomLight,
  type Surface,
} from "../../ep2/kitchen/surfaces";
import { layWithGlows } from "../../ep3/roof/lay-with-glows";
import { mirrored, mirroredLight } from "../../ep3/roof/mirrored";
import type { Glow } from "../../ep3/roof/night";
import type { Piece } from "../../ep3/roof/pieces";
import { paintLake } from "./art";
import { layOfSnow } from "./snow-sheet";
import { farRows } from "./far-shore";
import { drawFloorHaze, drawShoreMist, fogBanks, hazed } from "./fog";
import { paintGround, type Clearing, type Part } from "./ground";
import { lakeLight, lampGlows, type Hour } from "./hours";
import { FAR } from "./map";
import { flatThings, standingThings } from "./pieces";
import { drawSky, drawSkyInIce } from "./sky";

type Pen = CanvasRenderingContext2D;
/** Draws under the ice, by the light there is. */
export type UnderIce = (c: Pen, lens: Lens, lit: RoomLight) => void;
export interface OnTheLake {
  /** The cast, the box and what else stands there. */
  on?: readonly Piece[];
  carried?: readonly Lit[];
  /** Under the ice: behind what it mirrors, and before that. */
  under?: UnderIce;
  overMirror?: UnderIce;
  /** How strong the ice's mirror is, against its own: a shape below it wants
   *  to be seen. */
  mirrors?: number;
  /** Where the door is seen, if not in its place: far out from the shore. */
  doorAt?: Spot;
  /** The ice has turned clear there: a flame stood by it. */
  melted?: Clearing;
  doorOpen?: number;
  bellSwings?: number;
  /** Somebody has its cord in a mitt (props/bell-cord.ts). */
  bellPulled?: boolean;
  /** The snowman's carrot is on somebody else. */
  noNose?: boolean;
  /** The small red flag, turned about its foot, in degrees, clockwise. */
  flagTurn?: number;
  /** More light in the air: a small flame. */
  glows?: readonly Glow[];
}
/** The floor in front of the lens starts here at least, in units. */
const NEAREST = 0.4;
/** How far each part of the floor goes back, in units: the nearest is the
 *  finest. */
const PARTS = [7, 14, 40, 400] as const;
const MOST = { side: 3800, dense: 5 } as const;
/** The parts of the floor a lens sees, the nearest first. */
function partsSeen({ eye, focal, middle }: Lens): Part[] {
  const farAt = (y: number) => (focal * eye.up) / (y - middle.y),
    front = eye.y - Math.max(NEAREST, farAt(FRAME.height)),
    back = middle.y < 0 ? Math.max(FAR.ice, eye.y - farAt(0)) : FAR.ice;
  const parts: Part[] = [];
  let from = front;
  for (const deep of PARTS) {
    const to = Math.max(back, from - deep);
    if (from - to < 0.01) break;
    const far = eye.y - to,
      x = (at: number) => eye.x + ((at - middle.x) / focal) * far,
      across = [x(-20), x(FRAME.width + 20)] as const,
      size = focal / (eye.y - from) / 100;
    parts.push({
      ...{ across, deep: [to, from] },
      dense: Math.min(
        ...[size, MOST.dense],
        MOST.side / ((across[1] - across[0]) * 100),
        MOST.side / ((from - to) * 100),
      ),
    });
    from = to;
  }
  return parts;
}
/** The water under clear ice, and how much of the sky lies on it. */
const DEEP = "#0c2236",
  SKY_ON_ICE = 0.5;
/** What the ice gives back of what stands on it, and how soft. */
const MIRROR = {
  near: { strength: 0.8, soft: 1.4 },
  // The mountains: a dim, soft shape, never an edge in the ice.
  far: { strength: 0.4, soft: 26 },
} as const;
const lies = ({ corners }: Surface) =>
  corners.every(({ up }) => up === corners[0].up);

/** So many grounds stay painted. */
const GROUNDS_KEPT = 2;
export function createLake(hour: Hour) {
  const art = paintLake(hour),
    surfaces = createSurfaces(),
    mirror = newCanvas(FRAME.width, FRAME.height),
    grounds = new Map<string, Surface[]>();
  function groundFor(lens: Lens, melted?: Clearing) {
    const key = JSON.stringify([lens, melted]);
    let ground = grounds.get(key);
    if (!ground) {
      ground = partsSeen(lens)
        .reverse()
        .flatMap((part) => [
          {
            art: paintGround(part, melted),
            corners: lying(part.across, part.deep, 0),
          },
          ...layOfSnow(part, melted),
        ]);
      // (A camera on its way, or a window that grows, asks for a new one each
      // time: kept all, they fill the page's memory.)
      if (grounds.size >= GROUNDS_KEPT)
        grounds.delete(grounds.keys().next().value!);
      grounds.set(key, ground);
    }
    return ground;
  }
  function drawUnderIce(
    c: Pen,
    lens: Lens,
    seen: Record<keyof typeof MIRROR, readonly Piece[]>,
    lit: RoomLight,
    { under, overMirror, mirrors = 1 }: OnTheLake,
  ) {
    const top = Math.max(0, lens.middle.y),
      [r, g, b] = hex(DEEP),
      deep = [r * lit.dusk[0], g * lit.dusk[1], b * lit.dusk[2]] satisfies RGB;
    c.fillStyle = css(deep);
    c.fillRect(0, top, FRAME.width, FRAME.height);
    const sky = c.createLinearGradient(0, top, 0, FRAME.height);
    sky.addColorStop(0, css(hex(hour.sky[2]), SKY_ON_ICE));
    sky.addColorStop(1, css(hex(hour.sky[0]), SKY_ON_ICE));
    c.fillStyle = sky;
    c.fillRect(0, top, FRAME.width, FRAME.height);
    if (hour.starsInIce)
      drawSkyInIce(c, art.sky, lens.middle.y, hour.starsInIce);
    under?.(c, lens, lit);
    for (const row of ["far", "near"] as const) {
      const { strength, soft } = MIRROR[row];
      mirror.c.clearRect(0, 0, FRAME.width, FRAME.height);
      surfaces.lay(
        mirror.c,
        lens,
        seen[row].filter((it) => !lies(it)).map(mirrored),
        mirroredLight(lit),
      );
      c.save();
      c.globalAlpha = strength * mirrors;
      c.filter = `blur(${soft}px)`;
      c.drawImage(mirror.canvas, 0, 0);
      c.restore();
    }
    overMirror?.(c, lens, lit);
  }
  return {
    hour,
    draw(
      c: Pen,
      lighting: ReturnType<typeof createLighting>,
      lens: Lens,
      shown: OnTheLake = {},
    ) {
      const { on = [], carried = [], glows = [] } = shown,
        lit = lakeLight(hour, carried),
        { fog } = hour;
      const rows = fog.hidesShore ? [] : farRows(lens, art.far),
        far = rows.flatMap(({ haze, ...it }) => hazed(it, fog, haze)),
        // (The haze's own piece comes right after what it lies on.)
        things = [
          ...standingThings(lens, art, hour, shown).flatMap((it) =>
            hazed(it, fog),
          ),
          ...fogBanks(lens, art.banks),
          ...on,
        ].sort((a, b) => a.near - b.near);
      drawSky(c, art.sky, lens.middle.y, hour);
      surfaces.lay(c, lens, far, lit);
      c.save();
      c.beginPath();
      c.rect(0, lens.middle.y, FRAME.width, FRAME.height * 4);
      c.clip();
      drawUnderIce(c, lens, { far, near: things }, lit, shown);
      surfaces.lay(
        c,
        lens,
        [...groundFor(lens, shown.melted), ...flatThings(art)],
        lit,
      );
      drawFloorHaze(c, lens, fog);
      c.restore();
      drawShoreMist(c, lens, fog);
      layWithGlows({ c, surfaces, lighting, lens, lit }, things, [
        ...lampGlows(hour),
        ...glows,
      ]);
    },
  };
}
export type Lake = ReturnType<typeof createLake>;
