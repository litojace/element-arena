/**
 * One frame of the film at a time: the set, who stands behind the table, the
 * table and the box, who stands before it, then the light over it all, what
 * shines by itself, and the words on top.
 */
import { paintBox } from "../props/box";
import { LAMP, paintFurniture, TABLE } from "../props/furniture";
import { EMBER_AT, paintTailBall } from "../props/tail-ball";
import { cameraAt, FRAME, lookThrough } from "./camera";
import { CAPTION_FONT, drawCaptions, type Caption } from "./captions";
import { CELL, CELL_SCALE, createFigures } from "./figures";
import { createLighting, type Light, type Rgb } from "./light";
import { newCanvas, put } from "./paint";
import { drawRain } from "./rain";
import type { Placed, Stage } from "./stage";
import { heightAt, paintTreehouse, WINDOW } from "./set-treehouse";
import { mix } from "./time";

/** A champion's height in rig units. */
const RIG_TALL = 85;
/** Rig units are two art units. */
const ART_IN_RIG = 0.5;
const LAMPLIT_NIGHT: Rgb = [0.3, 0.32, 0.5];
const DARK: Rgb = [0.012, 0.014, 0.035];
const EMBERLIT: Rgb = [0.2, 0.21, 0.36];
/** The pale rim round eyes in the dark, in cell pixels. */
const EYE_RIM = 11;
/** Where a line's words stand, unless it says otherwise. */
const CAPTION_Y = 330;
/** Where the box stands on the table. */
const BOX_AT = { x: TABLE.x, y: TABLE.top + 4 } as const;

/** Where each font the film writes in is served. */
export type FontUrls = Record<typeof CAPTION_FONT | "Archivo", string>;

export async function createFilm(fonts: FontUrls, stage: Stage) {
  for (const [name, url] of Object.entries(fonts))
    document.fonts.add(
      await new FontFace(name, `url(${url})`, { weight: "100 900" }).load(),
    );
  const scene = stage.script;
  const [room, furniture, box, tailBall, figures] = [
    await paintTreehouse(),
    await paintFurniture(),
    await paintBox(stage.boxNumber),
    await paintTailBall(),
    await createFigures(scene.cast),
  ];
  const lighting = createLighting();
  const { canvas, c } = newCanvas(FRAME.width, FRAME.height);
  const eyeShine = newCanvas(figures.canvas.width, figures.canvas.height);
  const captions: Caption[] = [
    ...scene.lines.map((l) => ({
      text: l.text,
      from: l.at,
      to: l.until,
      y: l.captionY ?? CAPTION_Y,
    })),
    ...scene.soundWords,
  ];

  /** Set units a rig unit, for a figure as deep in the room as `depth`. */
  const sizeOf = (p: Placed) => heightAt(p.depth) / RIG_TALL;
  function drawCell(p: Placed, rise = 0, from = figures.canvas) {
    const cell = figures.cellOf(p.id),
      s = sizeOf(p) / CELL_SCALE;
    c.save();
    c.translate(p.x, p.y - rise);
    c.scale(s, p.hangs ? -s : s);
    c.drawImage(
      from,
      cell.x,
      cell.y,
      cell.width,
      cell.height,
      -CELL.width / 2,
      -CELL.ground,
      cell.width,
      cell.height,
    );
    c.restore();
  }
  /**
   * Eyes that show in the dark: the champions' are dark themselves, so each
   * gets a pale rim, as a cartoon's do, and a little more light inside.
   */
  function litEyes() {
    const { canvas: rim, c: r } = eyeShine;
    r.globalCompositeOperation = "source-over";
    r.clearRect(0, 0, rim.width, rim.height);
    for (let i = 0; i < 16; i++) {
      const turn = (i / 16) * Math.PI * 2;
      r.drawImage(
        figures.canvas,
        Math.cos(turn) * EYE_RIM,
        Math.sin(turn) * EYE_RIM,
      );
    }
    r.globalCompositeOperation = "source-in";
    r.fillStyle = "#fff4d6";
    r.fillRect(0, 0, rim.width, rim.height);
    r.globalCompositeOperation = "source-over";
    r.drawImage(figures.canvas, 0, 0);
  }
  function contactShadow(x: number, y: number, wide: number, dark: number) {
    c.save();
    c.translate(x, y);
    c.scale(1, 0.17);
    const g = c.createRadialGradient(0, 0, wide * 0.3, 0, 0, wide);
    g.addColorStop(0, `rgba(24,12,8,${dark})`);
    g.addColorStop(1, "rgba(24,12,8,0)");
    c.fillStyle = g;
    c.fillRect(-wide, -wide, wide * 2, wide * 2);
    c.restore();
  }
  function drawFigure(p: Placed, t: number) {
    if (p.shadow) contactShadow(p.x, p.y, sizeOf(p) * 34, 0.6);
    drawCell(p);
    if (!p.wound) return;
    const s = sizeOf(p) * ART_IN_RIG;
    const breath = 1 + 0.012 * Math.sin(t * 3.4);
    c.save();
    c.translate(p.x + Math.sin(t * 34) * 0.12, p.y - 1);
    c.scale(s * breath, s * (2 - breath));
    put(c, tailBall);
    c.restore();
  }
  function drawBox(t: number) {
    const { hop, tip, lid } = stage.boxAt(t);
    c.save();
    c.translate(BOX_AT.x + 3, BOX_AT.y - 1);
    c.scale(1, 0.1);
    c.fillStyle = "rgba(30,14,6,.34)";
    c.beginPath();
    c.arc(0, 0, 58, 0, 7);
    c.fill();
    c.restore();
    c.save();
    c.translate(BOX_AT.x, BOX_AT.y - hop);
    c.rotate(tip);
    put(c, box.body);
    c.translate(0, -lid);
    c.rotate(tip * 0.7);
    put(c, box.lid);
    c.restore();
  }
  function lights(t: number, placed: readonly Placed[]) {
    const lamp = stage.lampAt(t),
      ember = stage.emberAt(t);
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
      x: wound.x + EMBER_AT.x * sizeOf(wound) * ART_IN_RIG,
      y: wound.y + EMBER_AT.y * sizeOf(wound) * ART_IN_RIG,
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
      power: stage.staticAt(t) * 0.86,
    };
    return { lamp, ember, bulb, lampPool, windowPale, emberLight, staticLight };
  }

  /** Draws the frame at `t` seconds. */
  function draw(t: number) {
    const view = cameraAt(t, scene.camera);
    const placed = stage.placedAt(t);
    figures.draw(t, (id) => stage.poseAt(t, id));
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
    put(c, furniture.rafter);
    for (const p of placed) if (!p.before) drawFigure(p, t);
    contactShadow(TABLE.x + 6, TABLE.foot + 3, 160, 0.62);
    put(c, furniture.table);
    drawBox(t);
    for (const p of placed) if (p.before) drawFigure(p, t);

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
    if (stage.eyesShow(t)) {
      figures.drawOnly(["eyes"]);
      litEyes();
      for (const p of placed) {
        const eyes = stage.eyesAt(t, p.id);
        if (eyes.alpha <= 0) continue;
        c.globalAlpha = eyes.alpha;
        drawCell(p, eyes.rise, eyeShine.canvas);
        c.globalAlpha = 1;
      }
    }
    drawCaptions(c, t, captions);
  }
  return { canvas, draw, seconds: scene.seconds };
}
