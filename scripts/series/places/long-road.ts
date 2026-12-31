/**
 * Their home and all of the road that leads away from it, through the forest
 * to the far hills: one painted picture, the cast small on its near end.
 */
import { flamesOf } from "../engine/tip-lights";
import { cloudsOverTheVale } from "./vale-clouds";
import type { CharacterId } from "@arena/shared";
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hazed,
  ink,
  mix,
  rng,
  tone,
  trace,
  valueNoise,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";
import {
  grassAt,
  hillRow,
  hillsOf,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-ground";
import { farRange } from "../../../apps/client/src/story/comic/scenery/paint/vale-land";
import {
  bush,
  pineShade,
  pineTree,
  rock,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-props";
import { skyDome } from "../../../apps/client/src/story/comic/scenery/paint/vale-sky";
import type { Point } from "../engine/arms";
import { cameraAt, FRAME, lookThrough } from "../engine/camera";
import { castOf, drawArmsOver, drawFigure } from "../engine/figure";
import { withEveryArm } from "../engine/every-arm";
import type { FigurePose } from "../engine/figures";
import { asLayer } from "../engine/watched-layers";
import { shadeGround } from "../engine/ground-shade";
import { drawHeld, hugged } from "../engine/holding";
import type { Rgb } from "../engine/light";
import { newCanvas, put, type Picture } from "../engine/paint";
import type { SceneScript } from "../engine/scene";
import type { Placed, ScenePicture } from "../engine/stage";
import type { BoxPose, Studio } from "../engine/studio";
import { drawOnWetFloor } from "../engine/wet-floor";
import { paintArms } from "../props/arms";
import { drawBoxOnHead, type BoxDrawing } from "../props/box-on-head";
import { paintChestnuts } from "../props/chestnuts";
import { drawDrips, paintHouseFront } from "../props/house-front";
import {
  byPuddle,
  drawRainPuddle,
  type RainPuddle,
} from "../props/rain-puddle";
import { paintTuft } from "../props/tuft";
import { EYE_LINE as VALE_EYE_LINE } from "./woods-ground";
import { EYE, MIDDLE, strip, tallAt } from "./long-road-ground";

export interface LongRoadStage {
  boxNumber: number;
  placedAt(t: number): Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
  boxAt(t: number): BoxPose & { x: number; y: number; size: number };
  night: Rgb;
}

/** The painting: more than the frame, for the camera to move in, most of it
 *  under it: the three walk low in it, clear of what an app writes there. */
const PAPER = { x: -60, y: -60, w: 1200, h: 2240 } as const;
const DENSE = 1.15;
const xy = (points: readonly Point[]) =>
  points.map(({ x, y }) => [x, y] as const);

/** The Vale's own sky and hills, set back to this eye's horizon. */
function paintFarLand(c: CanvasRenderingContext2D) {
  const small = 1.18;
  c.save();
  c.translate(EYE.x - 1800 * small, EYE.y + 4 - VALE_EYE_LINE * small);
  c.scale(small, small);
  skyDome(c);
  cloudsOverTheVale(c);
  farRange(c);
  hillRow(
    c,
    VALE_EYE_LINE + 2,
    hillsOf(15, 5, 54),
    VALE_EYE_LINE + 60,
    7,
    0.5,
    5,
  );
  c.restore();
}
function paintGrass(c: CanvasRenderingContext2D) {
  const top = EYE.y + 6;
  c.beginPath();
  c.rect(PAPER.x, top, PAPER.w, PAPER.y + PAPER.h - top);
  grain(
    c,
    { x: PAPER.x, y: top, w: PAPER.w, h: PAPER.y + PAPER.h - top },
    2,
    (x, y) => {
      const near = clamp01((y - top) / 1350);
      return [
        ...grassAt(x, y, 23, 3 + near * 30, clamp01(0.42 - near * 1.5)),
        255 * clamp01((y - top) / 16),
      ] as [number, number, number, number];
    },
  );
}
function paintRoad(c: CanvasRenderingContext2D) {
  const whole = xy(strip(-1, 1));
  trace(c, whole);
  c.fillStyle = css(VALE.road);
  c.fill();
  trace(c, whole);
  grain(c, { ...PAPER }, 1.6, (x, y) => {
    const near = clamp01((y - EYE.y) / 1000);
    let col = mix(VALE.road, VALE.roadLit, 0.35);
    col = tone(col, (fbm(x / 60, y / 14, 11, 3) - 0.5) * 0.3);
    col = tone(col, (valueNoise(x / 2, y / 2, 13) - 0.5) * 0.2 * near);
    // Still damp near the house.
    return [
      ...hazed(tone(col, -0.12 * near), 0.3 * (1 - near) ** 4, VALE.haze),
      255,
    ] as [number, number, number, number];
  });
  c.fillStyle = css(VALE.roadRut, 0.3);
  for (const at of [-0.46, 0.36]) {
    trace(c, xy(strip(at, at + 0.12)));
    c.fill();
  }
  trace(c, whole);
  ink(c, 1.8, 0.4);
}
/** What is left of the rain. */
const PUDDLES: readonly RainPuddle[] = [
  { x: 640, y: 1588, wide: 40, turned: 1.5 },
  { x: 930, y: 1500, wide: 29, turned: 3.3 },
  { x: 806, y: 1300, wide: 19, turned: 0.4 },
];

/** Nothing grows here: the house and its porch, and the three on their way. */
const CLEAR = { x: 1010, from: 1330 } as const;
/** The road's own points nobody may stand before. */
const SEEN = MIDDLE.filter((_, i) => i % 3 === 0);
const hidesRoad = (x: number, y: number, h: number) =>
  SEEN.some((at) => {
    const wide = tallAt(at.y) * 0.72 + h * 0.13;
    return (
      at.y < y + tallAt(y) * 0.2 &&
      at.y > y - h * 0.8 &&
      Math.abs(at.x - x) < wide
    );
  });
/** The forest on both sides, thinner toward us, furthest first. */
function forest() {
  const luck = rng(2024),
    pines: { x: number; y: number; h: number; seed: number }[] = [];
  for (let i = 0; i < 6000 && pines.length < 460; i++) {
    const x = PAPER.x + luck() * PAPER.w,
      y = EYE.y + 14 + 820 * luck() ** 2.1,
      h = tallAt(y) * (1.9 + luck() * 1.3) + 6;
    if (x < CLEAR.x && y > CLEAR.from) continue;
    if (x < 520 && y > 760) continue;
    const crowded = pines.some(
      (p) => Math.abs(p.x - x) < h * 0.2 && Math.abs(p.y - y) < h * 0.1,
    );
    if (!crowded && !hidesRoad(x, y, h)) pines.push({ x, y, h, seed: 40 + i });
  }
  return pines.sort((a, b) => a.y - b.y);
}
/** By the road and toward us: grass in bunches, bushes, stones, flowers. */
function paintNear(c: CanvasRenderingContext2D) {
  for (const [x, y, s] of [
    [70, 1590, 46],
    [1046, 1610, 54],
    [1010, 1300, 26],
    [40, 1860, 90],
  ])
    bush(c, x, y, s, x);
  rock(c, 150, 1664, 34, 8);
  rock(c, 1016, 1500, 24, 5);
  const luck = rng(77);
  const road = new Path2D();
  strip(-1.12, 1.12).forEach(({ x, y }) => road.lineTo(x, y));
  const onRoad = (x: number, y: number) =>
    c.isPointInPath(road, (x - PAPER.x) * DENSE, (y - PAPER.y) * DENSE);
  const spots = Array.from({ length: 200 }, () => ({
    x: PAPER.x + luck() * PAPER.w,
    y: 1480 + 700 * luck(),
  }))
    .filter(({ x, y }) => (y > 1640 || (x < 110 && y > 1560)) && !onRoad(x, y))
    .sort((a, b) => a.y - b.y);
  for (const { x, y } of spots) {
    const s = tallAt(y) * 0.16;
    if (luck() < 0.42) {
      flower(c, x, y, s * 0.24, luck);
      continue;
    }
    paintTuft(c, x, y, s, luck);
  }
}
function flower(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  luck: () => number,
) {
  c.fillStyle = css(VALE.flowers[Math.floor(luck() * VALE.flowers.length)]);
  for (let i = 0; i < 5; i++) {
    const turn = (i / 5) * Math.PI * 2;
    c.beginPath();
    c.ellipse(
      x + Math.cos(turn) * s,
      y + Math.sin(turn) * s * 0.8,
      s * 0.7,
      s * 0.6,
      turn,
      0,
      7,
    );
    c.fill();
  }
  c.fillStyle = css(VALE.amber);
  c.beginPath();
  c.arc(x, y, s * 0.5, 0, 7);
  c.fill();
}

async function paintAll(): Promise<Picture> {
  const drawHouse = await paintHouseFront();
  const { canvas, c } = newCanvas(PAPER.w * DENSE, PAPER.h * DENSE);
  c.setTransform(DENSE, 0, 0, DENSE, -PAPER.x * DENSE, -PAPER.y * DENSE);
  paintFarLand(c);
  paintGrass(c);
  paintRoad(c);
  for (const { x, y, h, seed } of forest()) {
    pineShade(c, x, y, h);
    pineTree(c, x, y, h, seed, clamp01(0.5 - (y - EYE.y) / 500));
  }
  castShade(c, (s) => {
    s.beginPath();
    s.ellipse(320, 1516, 260, 18, 0, 0, 7);
    s.fill();
  });
  drawHouse(c);
  paintNear(c);
  return { canvas, ...PAPER };
}
let painted: Promise<Picture> | undefined;

export async function openLongRoad(
  studio: Studio,
  script: SceneScript,
  asked: LongRoadStage,
): Promise<ScenePicture> {
  const stage = withEveryArm(asked);
  const { c, lighting } = studio;
  const [land, arms, chestnuts, box] = await Promise.all([
    (painted ??= paintAll()),
    paintArms(),
    paintChestnuts(),
    studio.box(stage.boxNumber),
  ]);
  function draw(t: number) {
    const view = cameraAt(t, script.camera);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#1a1714";
    c.fillRect(0, 0, FRAME.width, FRAME.height);
    lookThrough(c, view);
    put(c, land);
    drawDrips(c, t);
    const placed = stage.placedAt(t);
    drawOnWetFloor(c, "A puddle", () => {
      for (const it of PUDDLES) drawRainPuddle(c, it, 1, placed.map(byPuddle));
    });
    for (const p of placed) shadeGround(studio, p, 0.5);
    for (const p of placed)
      asLayer(c, { name: p.id }, () => {
        drawFigure(studio, arms, p, hugged(studio, chestnuts, p));
        drawHeld(studio, chestnuts, p);
        drawArmsOver(studio, arms, p);
      });
    const { x, y, size, ...pose } = stage.boxAt(t);
    const putBox = ({ over, on = c }: BoxDrawing = {}) => {
      const place = on.getTransform();
      on.save();
      on.translate(x, y);
      on.scale(size, size);
      studio.drawBox(box, 0, 0, pose, {
        on,
        over:
          over &&
          ((to) => {
            to.setTransform(place);
            over(to);
          }),
      });
      on.restore();
    };
    const carrier = placed.find((p) => p.crowned);
    asLayer(c, { name: "the box" }, () =>
      carrier ? drawBoxOnHead(studio, carrier, putBox) : putBox(),
    );
    lighting.lay(c, view, stage.night, [], flamesOf(studio));
  }
  return { ...castOf(stage), draw };
}
