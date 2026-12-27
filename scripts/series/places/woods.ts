/**
 * Out of doors: the Vale's grass, pines and road, painted with the story
 * comic's own brushes (story/comic/scenery/paint), finer, for a tall frame.
 * One piece of land serves the road by day and the camp by night; the light
 * laid over it says which hour it is.
 *
 * Its units are the comic pictures': 900 tall, the eye line at y 504, the
 * road from 666 to 810. The camera is as high as a champion.
 */
import type { CharacterId } from "@arena/shared";
import { FRAME as VALE_FRAME } from "../../../apps/client/src/story/comic/scenery/vale-frame";
import {
  hillRow,
  hillsOf,
  plain,
  road,
  tufts,
  verge,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-ground";
import {
  bush,
  pineShade,
  pineTree,
  rock,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-props";
import { farRange } from "../../../apps/client/src/story/comic/scenery/paint/vale-land";
import {
  cottonClouds,
  skyDome,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-sky";
import { cameraAt, FRAME, lookThrough } from "../engine/camera";
import type { FigurePose } from "../engine/figures";
import type { Light, Rgb } from "../engine/light";
import { newCanvas, put, type Picture } from "../engine/paint";
import type { SceneScript } from "../engine/scene";
import type { Placed, ScenePicture } from "../engine/stage";
import type { BoxPose, Studio } from "../engine/studio";
import { EYE_LINE, LAND, LAND_MIDDLE } from "./woods-ground";
import { paintSprig, type SprigView } from "../props/sprig";

const DENSE = 2.7;
/** How far down the grass goes on under the comic pictures' own foot, for a
 *  frame this tall. */
const LOWEST = 1080;
/** How far the hills slide for each unit the camera goes. */
const FAR_SLIDES = 0.75;

/** Something besides the cast, at its own depth among them. */
export interface Thing {
  y: number;
  draw: (c: CanvasRenderingContext2D) => void;
}
export interface WoodsStage {
  land: "road" | "camp";
  /** How much the ground falls for each unit to the right. */
  slopeAt?(t: number): number;
  boxNumber(t: number): number;
  placedAt(t: number): Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
  boxAt(
    t: number,
  ): (BoxPose & { x: number; y: number; depth?: number }) | undefined;
  things?(t: number): Thing[];
  /** The hour's color over everything, and what shines in it. */
  lightAt(t: number): { night: Rgb; lights: readonly Light[] };
  /** Over the light: what glows by itself, and what is near the lens. */
  over?(c: CanvasRenderingContext2D, t: number): void;
  /** The bit of green on someone's back: how much of it shows, 0 to 1. */
  sprigAt?(t: number): { who: CharacterId; view: SprigView; shown: number };
}

function painting(
  from: number,
  top: number,
  wide: number,
  paint: (c: CanvasRenderingContext2D) => void,
): Picture {
  const h = LOWEST - top;
  const { canvas, c } = newCanvas(wide * DENSE, h * DENSE);
  c.setTransform(DENSE, 0, 0, DENSE, -from * DENSE, -top * DENSE);
  paint(c);
  return { canvas, x: from, y: top, w: wide, h };
}
/** Pines [x from the land's left end, foot, height], furthest first. */
const PINES = {
  road: [
    [90, 560, 250],
    [330, 548, 200],
    [560, 566, 270],
    [720, 545, 190],
    [980, 560, 255],
    [1210, 570, 290],
    [1400, 550, 210],
    [30, 622, 430],
    [470, 610, 380],
    [860, 618, 420],
    [1130, 612, 390],
  ],
  camp: [
    [60, 556, 260],
    [240, 545, 210],
    [395, 562, 280],
    [540, 548, 230],
    [700, 552, 250],
    [905, 560, 290],
    [1090, 546, 220],
    [1300, 566, 280],
    [160, 606, 440],
    [345, 598, 400],
    [1010, 602, 430],
    [1190, 612, 460],
  ],
} as const;

/** The grass from `y` to the pictures' foot, over and over below it, every
 *  other time upside down so that no seam shows. */
function growGrass(c: CanvasRenderingContext2D, y: number) {
  const strip = VALE_FRAME.h - y;
  const { canvas, c: copy } = newCanvas(LAND.wide * DENSE, strip * DENSE);
  copy.drawImage(c.canvas, 0, -y * DENSE);
  for (let i = 0; VALE_FRAME.h + i * strip < LOWEST; i++) {
    c.save();
    const foot = VALE_FRAME.h + (i + (i % 2 ? 0 : 1)) * strip;
    c.translate(LAND.from, foot);
    c.scale(1, i % 2 ? 1 : -1);
    // A hair taller than its place, so no line of nothing shows between.
    c.drawImage(canvas, 0, -0.6, LAND.wide, strip + 1.2);
    c.restore();
  }
}
/** Flowers over all of that grass. */
function sowFlowers(c: CanvasRenderingContext2D) {
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(-i * 137, i * 84);
    verge(c);
    c.restore();
  }
}
function paintLand(kind: "road" | "camp") {
  const { from, wide } = LAND;
  return painting(from, 0, wide, (c) => {
    if (kind === "road") {
      plain(c, EYE_LINE);
      road(c);
      growGrass(c, 822);
    } else {
      plain(c, EYE_LINE - 20, true);
      growGrass(c, 822);
    }
    PINES[kind].forEach(([x, foot, tall], i) => {
      pineShade(c, from + x, foot, tall);
      pineTree(c, from + x, foot, tall, 40 + i, foot < 590 ? 0.24 : 0);
    });
    if (kind === "road") {
      for (const [x, y, s] of [
        [260, 640, 24],
        [690, 636, 20],
        [1290, 644, 26],
      ])
        bush(c, from + x, y, s, x);
      rock(c, from + 610, 846, 26, 8);
      rock(c, from + 1080, 650, 18, 5);
      tufts(c, EYE_LINE + 60, 660, 260, 3, 17);
      tufts(c, 812, LOWEST, 1000, 4, 24);
      sowFlowers(c);
    } else {
      bush(c, from + 285, 640, 26, 3);
      bush(c, from + 960, 636, 30, 9);
      rock(c, from + 1040, 668, 24, 6);
      rock(c, from + 230, 676, 18, 2);
      tufts(c, EYE_LINE + 60, LOWEST, 1200, 5, 20);
    }
  });
}
const paintFar = () =>
  painting(LAND.from, 0, LAND.wide, (c) => {
    skyDome(c);
    cottonClouds(c);
    farRange(c);
    hillRow(c, EYE_LINE + 6, hillsOf(9, 5, 90), EYE_LINE + 150, 7, 0.42, 7);
    hillRow(c, EYE_LINE + 40, hillsOf(13, 8, 74), EYE_LINE + 190, 9, 0.24, 9);
  });

const kept = new Map<string, Picture>();
const once = (name: string, paint: () => Picture) => {
  let picture = kept.get(name);
  if (!picture) kept.set(name, (picture = paint()));
  return picture;
};

export async function openWoods(
  studio: Studio,
  script: SceneScript,
  stage: WoodsStage,
): Promise<ScenePicture> {
  const { c, lighting } = studio;
  const far = once("far", paintFar),
    land = once(stage.land, () => paintLand(stage.land));
  const numbers = new Set(
    Array.from({ length: Math.ceil(script.seconds * 4) }, (_, i) =>
      stage.boxNumber(i / 4),
    ),
  );
  const boxes = new Map(
    await Promise.all(
      [...numbers].map(async (n) => [n, await studio.box(n)] as const),
    ),
  );
  const sprig = await paintSprig();

  function figure(t: number, p: Placed) {
    if (p.shadow) studio.contactShadow(p.x, p.y, studio.sizeOf(p) * 34, 0.5);
    const green = stage.sprigAt?.(t);
    const worn = green?.who === p.id && green.shown > 0 ? green : undefined;
    const wear = () =>
      worn && sprig.draw(c, t, studio, p, worn.view, worn.shown);
    if (worn && sprig.behind(worn.view)) wear();
    studio.drawCell(p);
    if (worn && !sprig.behind(worn.view)) wear();
  }
  function draw(t: number) {
    const view = cameraAt(t, script.camera);
    const slope = stage.slopeAt?.(t) ?? 0;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#1a1714";
    c.fillRect(0, 0, FRAME.width, FRAME.height);
    lookThrough(c, view);
    c.save();
    // The far hills go along with the camera, most of the way.
    c.translate(
      (view.x - LAND_MIDDLE) * FAR_SLIDES,
      slope * (view.x - LAND_MIDDLE) * 0.94,
    );
    put(c, far);
    c.restore();
    c.save();
    // Downhill: every upright stays upright, every level line falls.
    c.transform(1, slope, 0, 1, 0, -slope * LAND_MIDDLE);
    put(c, land);
    c.restore();
    const things: Thing[] = [
      ...stage.placedAt(t).map((p) => ({ y: p.y, draw: () => figure(t, p) })),
      ...(stage.things?.(t) ?? []),
    ];
    const b = stage.boxAt(t);
    if (b) {
      const box = boxes.get(stage.boxNumber(t));
      if (!box)
        throw new Error(`${script.name}: no box ${stage.boxNumber(t)} at ${t}`);
      things.push({
        y: b.depth ?? b.y,
        draw: () => studio.drawBox(box, b.x, b.y, b),
      });
    }
    for (const thing of things.sort((p, q) => p.y - q.y)) thing.draw(c);
    const { night, lights } = stage.lightAt(t);
    lighting.lay(c, view, night, lights);
    stage.over?.(c, t);
  }
  return { poseAt: stage.poseAt, draw };
}
