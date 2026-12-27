/**
 * The Treehouse at night: the room, whoever stands behind the table, the
 * table and the box, whoever stands before it, then the light over it all
 * and what shines by itself.
 */
import type { CharacterId } from "@arena/shared";
import { cameraAt, FRAME, lookThrough } from "../engine/camera";
import type { FigurePose } from "../engine/figures";
import type { Light, Rgb } from "../engine/light";
import { put } from "../engine/paint";
import { drawRain } from "../engine/rain";
import type { SceneScript } from "../engine/scene";
import { heightAt, paintTreehouse, WINDOW } from "../engine/set-treehouse";
import type { Placed, ScenePicture } from "../engine/stage";
import type { BoxPose, Studio } from "../engine/studio";
import { mix } from "../engine/time";
import { LAMP, paintFurniture, TABLE } from "../props/furniture";
import { drawPeek, EMBER_AT, paintTailBall } from "../props/tail-ball";
import { paintSign, SIGN } from "../props/sign";
import { NUTS_END, paintChestnuts } from "../props/chestnuts";
import { drawDust } from "../props/dust";
import { paintNutPaw, type NutPaw } from "../props/nut-paw";
import { paintOverTheLid } from "../props/over-the-lid";

/** Everything a scene in this room decides, moment by moment. */
export interface TreehouseStage {
  /** The number chalked on the box. */
  boxNumber: number;
  placedAt(t: number): Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
  /** The box, on the table unless it says where; none before it came. */
  boxAt(t: number): (BoxPose & { x?: number; y?: number }) | undefined;
  lampAt(t: number): { power: number; swing: number };
  /** How bright the ember in a wound tail is. */
  emberAt?(t: number): number;
  /** How far the one in the tail peeks out, 0 to 1. */
  peekAt?(t: number): number;
  /** How bright the static is round whoever hangs from the rafter. */
  staticAt?(t: number): number;
  /** Whether eyes shine in the dark now, and how each pair does. */
  eyesShow?(t: number): boolean;
  eyesAt?(t: number, id: CharacterId): { alpha: number; rise: number };
  /** The sign: how much further off level it hangs, and how many seconds ago
   *  it was shaken. */
  signAt?(t: number): { tilt: number; shaken: number };
  /** A paw with a chestnut from someone hidden, and a nut left on the wood. */
  nutPawAt?(t: number): NutPaw | undefined;
  nutAt?(t: number): { x: number; y: number } | undefined;
  /** Without the table: the floor's middle is free. */
  noTable?: boolean;
}

/** Rig units are two art units. */
const ART_IN_RIG = 0.5;
const LAMPLIT_NIGHT: Rgb = [0.3, 0.32, 0.5];
const DARK: Rgb = [0.012, 0.014, 0.035];
const EMBERLIT: Rgb = [0.2, 0.21, 0.36];
/** Where the box stands on the table. */
const BOX_AT = { x: TABLE.x, y: TABLE.top + 4 } as const;
/** A champion's height with its feet at `y` on this floor. */
export const tallAt = heightAt;

const paintRoom = async () => ({
  room: await paintTreehouse(),
  furniture: await paintFurniture(),
  tailBall: await paintTailBall(),
  sign: await paintSign(),
  chestnuts: await paintChestnuts(),
  overTheLid: await paintOverTheLid(),
  nutPaw: await paintNutPaw(),
});
let painted: ReturnType<typeof paintRoom> | undefined;

export async function openTreehouse(
  studio: Studio,
  script: SceneScript,
  stage: TreehouseStage,
): Promise<ScenePicture> {
  const { c, lighting, figures } = studio;
  const { room, furniture, tailBall, sign, chestnuts, overTheLid, nutPaw } =
    await (painted ??= paintRoom());
  const box = await studio.box(stage.boxNumber);

  /** Draw only what is over a line, if there is one. */
  function above(line: number | undefined, draw: () => void) {
    if (line === undefined) return draw();
    c.save();
    c.beginPath();
    c.rect(-2000, line - 4000, 6000, 4000);
    c.clip();
    draw();
    c.restore();
  }
  function drawFigure(p: Placed, t: number) {
    if (p.shadow) studio.contactShadow(p.x, p.y, studio.sizeOf(p) * 34, 0.6);
    if (p.overLid) return overTheLid.behind(studio, p, p.overLid);
    above(p.hiddenBelow, () => studio.drawCell(p));
    if (!p.wound) return;
    const s = studio.sizeOf(p) * ART_IN_RIG;
    const breath = 1 + 0.012 * Math.sin(t * 3.4);
    c.save();
    c.translate(p.x + Math.sin(t * 34) * 0.12, p.y - 1);
    c.scale(s * breath, s * (2 - breath));
    put(c, tailBall);
    drawPeek(c, t, stage.peekAt?.(t) ?? 0);
    c.restore();
  }
  /** What someone hugs: over their body, under their arms. */
  function drawHeld(p: Placed) {
    const { holds } = p;
    if (!holds) return;
    const s = studio.sizeOf(p),
      body = figures.joint(p.id, "body");
    const at = holds.rests ?? {
      x: p.x + (body.x + holds.x) * s,
      y: p.y + (body.y + holds.y) * s,
    };
    // It goes where the body goes, and gives a little when it is squeezed.
    const bag = (above?: number) => {
      c.save();
      c.translate(at.x, at.y);
      if (!holds.rests) c.rotate(body.turn);
      c.scale(s * ART_IN_RIG * (1 - (holds.squeezed ?? 0)), s * ART_IN_RIG);
      if (above !== undefined) {
        c.beginPath();
        c.rect(-60, -60, 120, 60 + above);
        c.clip();
      }
      put(c, chestnuts);
      c.restore();
    };
    bag();
    if (!holds.under.length) return;
    // The arms throw a small shadow on it: that sets the paws off.
    figures.drawOnly(holds.under);
    c.save();
    c.shadowColor = "rgba(48,20,8,.6)";
    c.shadowBlur = 7;
    c.shadowOffsetY = 4;
    studio.drawCell(p);
    c.restore();
    figures.drawAgain();
    bag(NUTS_END);
  }
  function drawBox(t: number) {
    const pose = stage.boxAt(t);
    if (!pose) return;
    const { x = BOX_AT.x, y = BOX_AT.y } = pose;
    studio.boxShadow(x, y);
    studio.drawBox(box, x, y, pose);
  }
  function lights(t: number, placed: readonly Placed[]) {
    const lamp = stage.lampAt(t),
      ember = stage.emberAt?.(t) ?? 0;
    const drop = LAMP.bulb - LAMP.hook;
    const bulb: Light = {
      x: LAMP.x - Math.sin(lamp.swing) * drop,
      y: LAMP.hook + Math.cos(lamp.swing) * drop,
      reach: 150,
      color: [1, 0.8, 0.42],
      power: lamp.power,
    };
    const lampPool: Light = {
      x: 596 + (bulb.x - LAMP.x) * 3,
      y: 480,
      reach: 330,
      flat: 0.98,
      color: [1, 0.84, 0.58],
      power: lamp.power * 0.98,
    };
    const windowPale: Light = {
      x: WINDOW.x,
      y: WINDOW.y,
      reach: 165,
      color: [0.34, 0.42, 0.72],
      power: mix(0.55, 0.62, 1 - lamp.power),
    };
    const wound = placed.find((p) => p.wound);
    const at = wound && {
      x: wound.x + EMBER_AT.x * studio.sizeOf(wound) * ART_IN_RIG,
      y: wound.y + EMBER_AT.y * studio.sizeOf(wound) * ART_IN_RIG,
    };
    const emberLight: Light | undefined = at && {
      ...at,
      reach: 430,
      flat: 0.95,
      color: [1, 0.7, 0.36],
      power: ember * 0.95,
    };
    const hung = placed.find((p) => p.hangs);
    const staticLight: Light | undefined = hung && {
      x: hung.x,
      y: hung.y + 90,
      reach: 215,
      color: [0.72, 0.86, 0.95],
      power: (stage.staticAt?.(t) ?? 0) * 0.86,
    };
    return { lamp, ember, bulb, lampPool, windowPale, emberLight, staticLight };
  }

  function draw(t: number) {
    const view = cameraAt(t, script.camera);
    const placed = stage.placedAt(t);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = "#120c0a";
    c.fillRect(0, 0, FRAME.width, FRAME.height);
    c.imageSmoothingQuality = "high";
    lookThrough(c, view);
    put(c, room);
    drawRain(c, t);
    const l = lights(t, placed);
    c.save();
    c.translate(LAMP.x, LAMP.hook);
    c.rotate(l.lamp.swing);
    put(c, furniture.lamp);
    c.restore();
    c.save();
    c.translate(SIGN.x, SIGN.hook);
    const shake = stage.signAt?.(t);
    c.rotate(
      SIGN.crooked +
        0.03 * Math.sin(t * 1.15) +
        0.4 * l.lamp.swing +
        (shake?.tilt ?? 0),
    );
    put(c, sign);
    if (shake) drawDust(c, shake.shaken, SIGN.edge);
    c.restore();
    for (const p of placed) if (!p.before) drawFigure(p, t);
    if (!stage.noTable) {
      studio.contactShadow(TABLE.x + 6, TABLE.foot + 3, 160, 0.62);
      put(c, furniture.table);
    }
    const nut = stage.nutAt?.(t),
      paw = stage.nutPawAt?.(t);
    if (nut) nutPaw.nut(c, nut);
    if (paw) nutPaw.paw(c, paw);
    drawBox(t);
    for (const p of placed)
      if (p.overLid) overTheLid.before(studio, p, p.overLid);
    for (const p of placed) if (!p.before) drawHeld(p);
    for (const p of placed) if (p.before) drawFigure(p, t);
    for (const p of placed) if (p.before) drawHeld(p);

    const night = DARK.map((dark, i) =>
      mix(
        mix(dark, EMBERLIT[i], Math.min(1, l.ember)),
        LAMPLIT_NIGHT[i],
        l.lamp.power,
      ),
    ) as unknown as Rgb;
    lighting.lay(c, view, night, [
      l.lampPool,
      l.bulb,
      l.windowPale,
      ...(l.emberLight ? [l.emberLight] : []),
      ...(l.staticLight ? [l.staticLight] : []),
    ]);
    lighting.glow(c, l.bulb, 0.42);
    if (l.emberLight)
      lighting.glow(c, { ...l.emberLight, reach: 74, flat: 1 }, 0.55);
    if (stage.eyesAt && stage.eyesShow?.(t)) {
      const shine = studio.litEyes();
      for (const p of placed) {
        const eyes = stage.eyesAt(t, p.id);
        if (eyes.alpha <= 0) continue;
        c.globalAlpha = eyes.alpha;
        studio.drawCell(p, eyes.rise, shine);
        c.globalAlpha = 1;
      }
    }
  }
  return { poseAt: stage.poseAt, draw };
}
