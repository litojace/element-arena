/**
 * The house's front door from inside: a plank wall, the door, and past it
 * the step in the rain and the dark wood. The box waits on the step.
 *
 * Its own drawing, on the Treehouse's scale: the wall's foot at y 580, a
 * champion about 190 tall where the box stands. Everything in it that has
 * depth is seen from one eye (doorway-art.ts, EYE).
 */
import { flamesOf } from "../engine/tip-lights";
import type { CharacterId } from "@arena/shared";
import { cameraAt, FRAME, lookThrough } from "../engine/camera";
import type { FigurePose } from "../engine/figures";
import { castOf, drawArmsOver, drawFigure } from "../engine/figure";
import { withEveryArm } from "../engine/every-arm";
import { asLayer } from "../engine/watched-layers";
import { shadeGround } from "../engine/ground-shade";
import { drawHeld, hugged } from "../engine/holding";
import type { Light, Rgb } from "../engine/light";
import { put } from "../engine/paint";
import { trace, type Point } from "../engine/perspective";
import type { SceneScript } from "../engine/scene";
import type { Placed, ScenePicture } from "../engine/stage";
import type { BoxPose, Studio } from "../engine/studio";
import { mix } from "../engine/time";
import {
  doorsCorner,
  doorShadows,
  drawDoor,
  drawKeeper,
  drawKeeperLip,
  type HungDoor,
} from "../props/door";
import { drawDust } from "../props/dust";
import { paintChestnuts } from "../props/chestnuts";
import { paintArms } from "../props/arms";
import { paintDoor } from "../props/door-art";
import { EYE, HINGE, OPENING, paintDoorway, see, THROUGH } from "./doorway-art";
import { flashShadow, shadeNearSides } from "./doorway-flash";
import { drawFallingRain, drawRainOnStep } from "./doorway-rain";

/** A champion's height with its feet at `y` here. */
export const tallAt = (y: number) => 0.6 * (y - EYE.y);

export interface DoorwayStage {
  boxNumber: number;
  placedAt(t: number): Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
  boxAt(t: number): BoxPose & { x: number; y: number };
  /** The door: how far it stands open, how far its latch is up (radians),
   *  and how the wind shakes it, 1 the hardest knock to either side. */
  doorAt(t: number): { open: number; latch: number; shakes: number };
  /** How many seconds ago dust came off the lintel. */
  dustAt?(t: number): number;
  /** The lamp in the room behind us, and the sky's own light. */
  lampAt(t: number): number;
  lightningAt(t: number): number;
  /** What crosses the floor and the step, behind the box. */
  crossing?(c: CanvasRenderingContext2D, t: number): void;
}

/** All the way open: a little past square to the wall, clear of the way in. */
const WIDE_OPEN = (97 * Math.PI) / 180;
/** How far a shut door gives when the wind shakes it. */
const LOOSE = { aside: 1.3, turn: 0.012 } as const;
/** Under this the door is shut: nothing outside shows. */
const SHUT = 0.001;
/** How dark it is under whoever stands there. */
const FEET_SHADE = 0.6;
/** Under this the wood outside takes no light from the sky. */
const HORIZON = 500;
/** The frame's lower edge over the door: dust falls from there. */
const LINTEL = { x: OPENING.x, y: OPENING.y, wide: OPENING.w } as const;
/** How far into the room the night's light falls. */
const NIGHT_REACH = 210;

const paintParts = async () => ({
  ...(await paintDoorway()),
  door: await paintDoor(),
  chestnuts: await paintChestnuts(),
  arms: await paintArms(),
});
let painted: ReturnType<typeof paintParts> | undefined;
const NIGHT: Rgb = [0.27, 0.3, 0.5];
const FLASH: Rgb = [0.95, 0.98, 1];

/** A soft-edged shape, `soft` drawing units of blur. */
function soften(
  c: CanvasRenderingContext2D,
  points: readonly Point[],
  fill: string | CanvasGradient,
  soft: number,
) {
  c.save();
  c.filter = `blur(${soft * c.getTransform().a}px)`;
  trace(c, points);
  c.fillStyle = fill;
  c.fill();
  c.restore();
}
/** Draw only in this box of the drawing. */
function within(
  c: CanvasRenderingContext2D,
  [x, y, w, h]: readonly [number, number, number, number],
  draw: () => void,
) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  draw();
  c.restore();
}

export async function openDoorway(
  studio: Studio,
  script: SceneScript,
  asked: DoorwayStage,
): Promise<ScenePicture> {
  const stage = withEveryArm(asked);
  const { c, lighting } = studio;
  const { wall, floor, frame, door, step, wood, chestnuts, arms } =
    await (painted ??= paintParts());
  const box = await studio.box(stage.boxNumber);
  const { left, right, top, foot } = THROUGH;

  function outside(t: number, flash: number) {
    within(c, [left - 2, top - 2, right - left + 4, foot - top + 4], () => {
      put(c, wood);
      if (flash > 0) {
        // The sky's, dying away down into the wood.
        const sky = c.createLinearGradient(0, OPENING.y, 0, HORIZON);
        sky.addColorStop(0, `rgba(214,228,255,${0.66 * flash})`);
        sky.addColorStop(0.55, `rgba(214,228,255,${0.5 * flash})`);
        sky.addColorStop(1, "rgba(214,228,255,0)");
        c.fillStyle = sky;
        c.fillRect(left - 2, top - 2, right - left + 4, HORIZON - top);
      }
      put(c, step);
      drawRainOnStep(c, t);
    });
  }
  /** The night's pale light on the floor, as far as the door lets it. */
  function nightOnFloor(hung: HungDoor, flash: number) {
    const [across, toward] = doorsCorner(hung);
    const reach = NIGHT_REACH;
    const past = Math.min(1, reach / Math.max(1, toward));
    const corner = [
      HINGE + (across - HINGE) * past,
      Math.min(toward, reach),
    ] as const;
    const shape: Point[] = [see([HINGE, 0, 0])];
    // Turned less than square, the door stands in part of its way.
    if (across > HINGE)
      shape.push(see([...corner, 0]), see([corner[0], reach, 0]));
    else shape.push(see([HINGE, reach, 0]));
    shape.push(see([-HINGE + 14, reach, 0]), see([-HINGE, 0, 0]));
    const fall = c.createLinearGradient(
      0,
      OPENING.foot,
      0,
      see([0, reach, 0])[1],
    );
    const bright = 0.34 + 0.3 * flash;
    fall.addColorStop(0, `rgba(150,184,255,${bright})`);
    fall.addColorStop(0.55, `rgba(150,184,255,${bright * 0.45})`);
    fall.addColorStop(1, "rgba(150,184,255,0)");
    c.save();
    c.globalCompositeOperation = "screen";
    soften(c, shape, fall, 3);
    c.restore();
  }
  function shadowsOf(hung: HungDoor, open: number, lamp: number) {
    const shadows = doorShadows(hung);
    // It comes with the first few degrees, never at once.
    const dark = Math.min(1, open * 6) * lamp;
    if (shadows.wall)
      within(c, [0, 0, OPENING.x, OPENING.foot], () =>
        soften(c, shadows.wall!, `rgba(14,6,8,${0.46 * dark})`, 7),
      );
    within(c, [0, OPENING.foot, 1200, 400], () => {
      soften(c, shadows.floor, `rgba(14,6,8,${0.42 * dark})`, 5);
      soften(c, shadows.under, `rgba(10,4,6,${0.72 * dark})`, 2.4);
    });
  }
  function draw(t: number) {
    const view = cameraAt(t, script.camera);
    const { open, latch, shakes } = stage.doorAt(t);
    const hung: HungDoor = {
      // It is loose in its frame: it knocks to the sides and in toward us.
      hinge: HINGE + shakes * LOOSE.aside,
      turn: open * WIDE_OPEN + Math.abs(shakes) * LOOSE.turn,
      latch,
      see,
    };
    const flash = stage.lightningAt(t),
      lamp = stage.lampAt(t);
    const placed = stage.placedAt(t);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#120c0a";
    c.fillRect(0, 0, FRAME.width, FRAME.height);
    lookThrough(c, view);
    if (open > SHUT) outside(t, flash);
    put(c, wall);
    put(c, floor);
    if (open > SHUT) {
      nightOnFloor(hung, flash);
      put(c, frame);
      stage.crossing?.(c, t);
      const b = stage.boxAt(t);
      // Through the door, and out over the floor in front of it.
      within(c, [left, top, right - left, OPENING.h + 200], () => {
        // (All shades lie on the ground, under everybody.)
        for (const p of placed)
          if (!p.before) shadeGround(studio, p, FEET_SHADE);
        if (flash > 0)
          asLayer(c, { name: "the shade a flash throws", shade: true }, () =>
            soften(c, flashShadow(b), `rgba(8,8,22,${0.6 * flash})`, 2.2),
          );
        studio.boxShadow(b.x, b.y, 0.42, undefined, b.view);
        for (const p of placed) if (!p.before) figure(p);
        asLayer(c, { name: "the box" }, () =>
          studio.drawBox(box, b.x, b.y, b, {
            over: () => shadeNearSides(c, b, 0.4 * flash),
          }),
        );
        for (const p of placed) if (!p.before) armsOver(p);
      });
      within(c, [left, top, right - left, foot - top], () =>
        drawFallingRain(c, t),
      );
      shadowsOf(hung, open, lamp);
    }
    drawKeeper(c, door, see, HINGE);
    drawDoor(c, door, hung);
    drawKeeperLip(c, door, see, HINGE);
    const dust = stage.dustAt?.(t);
    if (dust) drawDust(c, dust, LINTEL);
    for (const p of placed) if (p.before) shadeGround(studio, p, FEET_SHADE);
    for (const p of placed)
      if (p.before) {
        figure(p);
        armsOver(p);
      }
    const night = NIGHT.map((v, i) =>
      mix(v, FLASH[i], flash),
    ) as unknown as Rgb;
    const spill: Light = {
      x: 600,
      y: 560,
      reach: 430,
      flat: 0.95,
      color: [1, 0.83, 0.58],
      power: lamp * 0.92,
    };
    lighting.lay(c, view, night, [spill], flamesOf(studio));
  }
  const figure = (p: Placed) =>
    asLayer(c, { name: p.id }, () => {
      drawFigure(studio, arms, p, hugged(studio, chestnuts, p));
      drawHeld(studio, chestnuts, p);
    });
  const armsOver = (p: Placed) =>
    asLayer(c, { name: p.id }, () => drawArmsOver(studio, arms, p));
  return { ...castOf(stage), draw };
}
