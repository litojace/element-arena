/** The roof drawn: sky, city, wet floor and what stands on it, in order. */
import {
  css,
  hex,
  mix,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { type createLighting } from "../../../engine/light";
import { newCanvas } from "../../../engine/paint";
import { lands, type Lens } from "../../ep2/kitchen/lens";
import {
  createSurfaces,
  lying,
  type Corners,
  type Lit,
  type RoomLight,
  type Surface,
} from "../../ep2/kitchen/surfaces";
import { ROOF } from "../roof-map";
import { paintAll } from "./art";
import { drawSky } from "./city";
import { drawGlow, farGlows, nightLight, roofGlows, type Glow } from "./night";
import {
  type RoofState,
  cityBehind,
  signsBehind,
  undersides,
  railPieces,
  parapetPieces,
  cabPieces,
  blockPieces,
  standingPieces,
} from "./pieces";
import { nearOf, type Piece } from "./near";
import { drawRings, drawThreads } from "./rain";

/** Below the floor, upside down: what the wet roof mirrors. */
type Seen = Surface & Pick<Piece, "foot">;
const mirrored = (it: Seen): Seen => ({
  ...it,
  corners: it.corners.map((p) => ({
    ...p,
    up: 2 * (it.foot ?? 0) - p.up,
  })) as unknown as Corners,
});
const mirroredLight = (it: RoomLight): RoomLight => ({
  ...it,
  lights: it.lights.map((l) => ({ ...l, at: { ...l.at, up: -l.at.up } })),
});
/** Rough, wet stone draws a mirrored light out into a long streak. */
const STREAK = 9;

/** The puddles' own dark, over what they mirror. */
const WATER = "rgba(30, 30, 60, 0.62)";
/** Small waves, in pixels: bands so high, each a little to one side of the
 *  next, and so soft that no word is read upside down in them. */
const RIPPLE = { band: 2, aside: 5, long: 34, soft: 4 } as const;
/** What `draw` puts on the empty roof. */
export interface OnRoof {
  /** Who and what stands on the roof, and those in the cab. */
  on?: readonly Piece[];
  riding?: readonly Piece[];
  /** Light that comes from them. */
  carried?: readonly Lit[];
  /** For so many seconds it has been raining; without it no rain is drawn. */
  rained?: number;
  /** Without the rings on the floor, to see what they change: for a check. */
  noRings?: boolean;
}
/** The floor in front of the lens: a corner behind the eye lands nowhere. */
const NEAREST = 0.16;
function floorBefore({ eye, looks }: Lens): Corners {
  const facing = looks === "wall";
  return lying(
    [ROOF.x0, facing ? ROOF.x1 : Math.min(ROOF.x1, eye.x - NEAREST)],
    [ROOF.back, facing ? Math.min(ROOF.front, eye.y - NEAREST) : ROOF.front],
    0,
  );
}

export function createRoof() {
  const art = paintAll(),
    surfaces = createSurfaces();
  const mirror = newCanvas(FRAME.width, FRAME.height),
    squeezed = newCanvas(FRAME.width / 3, FRAME.height / STREAK),
    rippled = newCanvas(FRAME.width, FRAME.height),
    still = newCanvas(FRAME.width, FRAME.height);
  /** Over the whole roof, just above its floor. */
  const overFloor = lying([ROOF.x0, ROOF.x1], [ROOF.back, ROOF.front], 0.001);

  /** What is mirrored, as water with small waves shows it. */
  function ripple() {
    const { width, height } = rippled.canvas,
      { band, aside, long } = RIPPLE;
    rippled.c.clearRect(0, 0, width, height);
    for (let y = 0; y < height; y += band) {
      const x = aside * Math.sin((y / long) * 2 * Math.PI) * Math.sin(y / 61);
      rippled.c.drawImage(
        ...([mirror.canvas, 0, y, width, band] as const),
        ...([x, y, width, band] as const),
      );
    }
    return rippled.canvas;
  }
  /** The puddles hardly move: what they mirror is whole, not in streaks, but
   *  dark and a little wavy. */
  function drawStillWater(
    c: CanvasRenderingContext2D,
    lens: Lens,
    lit: RoomLight,
  ) {
    const { canvas, c: on } = still;
    on.clearRect(0, 0, canvas.width, canvas.height);
    surfaces.lay(on, lens, [{ art: art.stillWater, corners: overFloor }], lit);
    on.globalCompositeOperation = "source-in";
    const waves = ripple();
    on.filter = `blur(${RIPPLE.soft}px)`;
    on.drawImage(waves, 0, 0);
    on.filter = "none";
    on.globalCompositeOperation = "source-atop";
    on.fillStyle = WATER;
    on.fillRect(0, 0, canvas.width, canvas.height);
    on.globalCompositeOperation = "source-over";
    c.drawImage(canvas, 0, 0);
  }
  function drawMirror(
    c: CanvasRenderingContext2D,
    lens: Lens,
    seen: readonly Seen[],
    lit: RoomLight,
    dawn: number,
  ) {
    mirror.c.fillStyle = css(mix(hex("#1c1836"), hex("#b9b3cb"), dawn));
    mirror.c.fillRect(0, 0, FRAME.width, FRAME.height);
    surfaces.lay(mirror.c, lens, seen.map(mirrored), mirroredLight(lit));
    const { width, height } = squeezed.canvas;
    squeezed.c.imageSmoothingQuality = "high";
    squeezed.c.drawImage(mirror.canvas, 0, 0, width, height);
    c.save();
    c.beginPath();
    for (const corner of floorBefore(lens)) {
      const { x, y } = lands(lens, corner);
      c.lineTo(x, y);
    }
    c.clip();
    c.imageSmoothingQuality = "high";
    c.drawImage(squeezed.canvas, 0, 0, FRAME.width, FRAME.height);
    drawStillWater(c, lens, lit);
    c.restore();
  }
  /** From the furthest to the nearest, each glow behind what is nearer. */
  function layWithGlows(
    c: CanvasRenderingContext2D,
    lighting: ReturnType<typeof createLighting>,
    lens: Lens,
    things: readonly Piece[],
    glows: readonly Glow[],
    lit: RoomLight,
  ) {
    const near = ({ at }: Glow) => nearOf(lens, at.x, at.y);
    let from = 0;
    for (const glow of [...glows].sort((a, b) => near(a) - near(b))) {
      const next = things.findIndex((it) => it.near > near(glow)),
        to = next < 0 ? things.length : next;
      if (to > from) surfaces.lay(c, lens, things.slice(from, to), lit);
      from = Math.max(from, to);
      drawGlow(c, lighting, lens, glow);
    }
    if (from < things.length) surfaces.lay(c, lens, things.slice(from), lit);
  }
  let stood: { lens: Lens; things: readonly Piece[]; lit: RoomLight };
  return {
    /** All that stood on the roof in the picture drawn last, alone. */
    standing() {
      const { canvas, c } = newCanvas(FRAME.width, FRAME.height);
      surfaces.lay(c, stood.lens, stood.things, stood.lit);
      return { canvas, c };
    },
    /** The roof with its cast, and the rain before them. */
    draw(
      c: CanvasRenderingContext2D,
      lighting: ReturnType<typeof createLighting>,
      lens: Lens,
      state: RoofState,
      { on = [], riding = [], carried = [], rained, noRings }: OnRoof = {},
    ) {
      if (lens.eye.x < ROOF.x0)
        throw new Error(`Roof: the eye is off the roof, at x ${lens.eye.x}`);
      const { night } = state,
        lit = nightLight(
          night,
          { doorOpen: state.houseDoor, sunk: state.sunk },
          carried,
        );
      const threads = () =>
        rained !== undefined && drawThreads(c, rained, night.rain);
      const byNear = (a: Piece, b: Piece) => a.near - b.near;
      const behind = [
        ...cityBehind(lens, art, night),
        ...(state.openSide
          ? []
          : [
              ...signsBehind(art, night),
              ...[...cabPieces(lens, art, state), ...riding].sort(byNear),
            ]),
      ];
      const parapet = parapetPieces(art, night);
      const things = [...standingPieces(lens, art, state), ...on].sort(byNear);
      stood = { lens, things, lit };
      drawSky(c, art.sky, lens.middle, { dawn: night.dawn, lit: lit.bright });
      surfaces.lay(c, lens, behind, lit);
      if (!state.openSide)
        for (const glow of farGlows(night, state.sunk))
          drawGlow(c, lighting, lens, glow);
      if (state.belowRoof) {
        threads();
        return;
      }
      drawMirror(c, lens, [...behind, ...parapet, ...things], lit, night.dawn);
      surfaces.lay(
        c,
        lens,
        [
          ...art.floors.map(({ art: floor, back, front }) => ({
            art: floor,
            corners: lying([ROOF.x0, ROOF.x1], [back, front], 0),
          })),
          ...(night.dawn > 0.01
            ? [
                {
                  ...{ art: art.puddles, own: night.dawn },
                  corners: overFloor,
                },
              ]
            : []),
          ...undersides(art),
        ],
        lit,
      );
      if (rained !== undefined && !noRings)
        drawRings(c, lens, rained, night.rain);
      surfaces.lay(
        c,
        lens,
        [
          // Low, and at the very edge: whoever is on the roof covers them.
          ...art.curbs.flatMap((it) => blockPieces(lens, it, it.faces)),
          ...parapet,
          ...(state.openSide ? [] : railPieces(art, night)),
        ],
        lit,
      );
      layWithGlows(
        c,
        lighting,
        lens,
        things,
        state.openSide ? [] : roofGlows(night),
        lit,
      );
      threads();
    },
  };
}
export type Roof = ReturnType<typeof createRoof>;
