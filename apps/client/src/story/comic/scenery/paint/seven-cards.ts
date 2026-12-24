/**
 * Seven small pictures on the thread of the Hum, one for each Keeper's
 * place, for the finale's page about why they all leaned
 * (chapters/finale-leaned-in.ts): the thread, kinked, and on it a card for
 * the mountain, the sea, the roofs, the clouds, the stage, the festival's
 * hill and the storm. Who stands in each is drawn live over it.
 */
import { NOTE_COLOURS } from "../../../octave/note-colours";
import { threadAt } from "../hum-lights";
import { CARD, CARDS, CARDS_BOX, CARD_GROUND, cardAt } from "../seven-cards";
import {
  bloom,
  clamp01,
  css,
  fbm,
  hash01,
  hex,
  ink,
  mix,
  pen,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import type { ScenerySet } from "./scene-picture";

const PAPER: RGB = hex("#f6eeda"),
  SILK: RGB = hex("#fff6dc"),
  NIGHT: RGB = hex("#1c1a4a");
const W = CARD.w - CARD.edge * 2,
  H = CARD.h - CARD.edge * 2;

const noteColour = (i: number): RGB => {
  const c = NOTE_COLOURS[i];
  return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
};

/** A card's sky, `top` down to `low`, a little cloud in it. */
function sky(c: Ctx, top: RGB, low: RGB, cloud: RGB, seed: number) {
  texture(c, -W / 2, -H / 2, W, H, 2, (x, y) => {
    const t = clamp01((y + H / 2) / (CARD_GROUND + H / 2));
    const mist = clamp01(fbm(x / 70, y / 22, seed, 4) - 0.42) * 1.6;
    return mix(mix(top, low, t), cloud, mist * 0.6);
  });
}

/** Its ground: rolling, brushed, lit along the top. */
function ground(c: Ctx, col: RGB, seed: number, roll = 5) {
  const top = (x: number) => CARD_GROUND - 16 + Math.sin(x / 46 + seed) * roll;
  c.beginPath();
  c.moveTo(-W / 2, H / 2);
  for (let x = -W / 2; x <= W / 2; x += 8) c.lineTo(x, top(x));
  c.lineTo(W / 2, H / 2);
  c.closePath();
  c.save();
  c.clip();
  texture(c, -W / 2, CARD_GROUND - 40, W, H / 2 - CARD_GROUND + 40, 2, (x, y) =>
    tone(
      col,
      0.24 -
        clamp01((y - top(x)) / 60) * 0.42 +
        (fbm(x / 18, y / 7, seed + 9, 3) - 0.5) * 0.3,
    ),
  );
  c.restore();
  ink(c, 2.2, 0.5);
}

/** A closed shape, filled with a wash lit from the left, inked. */
function shape(
  c: Ctx,
  col: RGB,
  seed: number,
  path: (c: Ctx) => void,
  line = 2.4,
) {
  c.beginPath();
  path(c);
  c.closePath();
  c.save();
  c.clip();
  texture(c, -W / 2, -H / 2, W, H, 2, (x, y) =>
    tone(
      col,
      0.16 -
        ((x + W / 2) / W) * 0.3 +
        (fbm(x / 26, y / 14, seed, 3) - 0.5) * 0.4,
    ),
  );
  c.restore();
  if (line) ink(c, line, 0.7);
}

function mountain(c: Ctx) {
  sky(c, hex("#8fb6c9"), hex("#f3d9a8"), hex("#fff1d2"), 3);
  shape(c, hex("#b98a63"), 4, (p) => {
    p.moveTo(-W / 2, 70);
    p.lineTo(-74, -22);
    p.lineTo(-52, -26);
    p.lineTo(-22, -84);
    p.lineTo(26, -88);
    p.lineTo(52, -30);
    p.lineTo(76, -24);
    p.lineTo(W / 2, 62);
    p.lineTo(W / 2, 110);
    p.lineTo(-W / 2, 110);
  });
  ground(c, hex("#c49a5f"), 5);
}

function sea(c: Ctx) {
  sky(c, hex("#6fc3dd"), hex("#d8f3ea"), hex("#ffffff"), 12);
  texture(c, -W / 2, 6, W, 110, 2, (x, y) => {
    const crest = clamp01(
      Math.sin(y / 5 + fbm(x / 40, y / 9, 8, 3) * 9) - 0.55,
    );
    return mix(
      mix(hex("#3f9fc4"), hex("#7fd6d6"), clamp01((y - 6) / 90)),
      SILK,
      crest,
    );
  });
  c.beginPath();
  c.moveTo(-W / 2, 6);
  c.lineTo(W / 2, 6);
  ink(c, 1.8, 0.35);
  ground(c, hex("#ecd6a0"), 7, 8);
}

function roofs(c: Ctx) {
  sky(c, NIGHT, hex("#4a3a86"), hex("#6d5bb4"), 21);
  bloom(c, 62, -88, 40, 40, hex("#ffe7a6"), 0.5);
  c.beginPath();
  c.arc(62, -88, 17, 0, Math.PI * 2);
  c.fillStyle = css(hex("#fff0c4"));
  c.fill();
  for (const [x, y, w, tint] of [
    [-78, 2, 96, "#4c4078"],
    [66, -6, 104, "#54467f"],
    [-8, 26, 108, "#5f4f8e"],
  ] as const) {
    shape(c, hex(tint), x, (p) => {
      p.moveTo(x - w * 0.4, 118);
      p.lineTo(x - w * 0.4, y + 12);
      p.lineTo(x - w * 0.62, y + 14);
      p.quadraticCurveTo(x - w * 0.24, y - 4, x - w * 0.18, y - 34);
      p.lineTo(x + w * 0.18, y - 34);
      p.quadraticCurveTo(x + w * 0.24, y - 4, x + w * 0.62, y + 14);
      p.lineTo(x + w * 0.4, y + 12);
      p.lineTo(x + w * 0.4, 118);
    });
    bloom(c, x, y + 40, 26, 24, hex("#ffc873"), 0.55);
    c.beginPath();
    c.roundRect(x - 9, y + 30, 18, 20, 3);
    c.fillStyle = css(hex("#ffd58a"));
    c.fill();
    ink(c, 1.8, 0.6);
  }
  ground(c, hex("#5d4f86"), 9, 2);
}

function clouds(c: Ctx) {
  sky(c, hex("#5b4aa0"), hex("#e3b9e6"), hex("#f7def3"), 31);
  for (const [x, y, s] of [
    [-66, 34, 1],
    [64, 12, 0.86],
    [8, 74, 1.24],
  ] as const) {
    shape(
      c,
      hex("#ecd3f0"),
      x + 60,
      (p) => {
        p.moveTo(x - 62 * s, y + 20 * s);
        p.bezierCurveTo(
          x - 80 * s,
          y - 14 * s,
          x - 38 * s,
          y - 28 * s,
          x - 28 * s,
          y - 14 * s,
        );
        p.bezierCurveTo(
          x - 22 * s,
          y - 44 * s,
          x + 24 * s,
          y - 42 * s,
          x + 24 * s,
          y - 14 * s,
        );
        p.bezierCurveTo(
          x + 52 * s,
          y - 28 * s,
          x + 76 * s,
          y - 4 * s,
          x + 60 * s,
          y + 20 * s,
        );
      },
      1.8,
    );
  }
  ground(c, hex("#dcbce8"), 11, 9);
}

function stage(c: Ctx) {
  sky(c, hex("#7f8a6a"), hex("#e9e2b0"), hex("#f6f2cc"), 41);
  // Its light, from over the stage.
  c.save();
  const beam = c.createLinearGradient(0, -H / 2, 0, CARD_GROUND);
  beam.addColorStop(0, css(SILK, 0.85));
  beam.addColorStop(1, css(SILK, 0.3));
  c.beginPath();
  c.moveTo(-18, -H / 2);
  c.lineTo(18, -H / 2);
  c.lineTo(78, CARD_GROUND);
  c.lineTo(-78, CARD_GROUND);
  c.closePath();
  c.filter = "blur(5px)";
  c.fillStyle = beam;
  c.fill();
  c.restore();
  ground(c, hex("#c9a873"), 13, 1);
  for (const side of [-1, 1])
    shape(c, hex("#a8506a"), 40 + side, (p) => {
      const e = (side * W) / 2;
      p.moveTo(e, -H / 2);
      p.lineTo(e - side * 58, -H / 2);
      p.quadraticCurveTo(e - side * 50, -20, e - side * 26, 26);
      p.quadraticCurveTo(e - side * 36, 60, e - side * 30, CARD_GROUND + 4);
      p.lineTo(e, CARD_GROUND + 4);
    });
}

function hill(c: Ctx) {
  sky(c, hex("#3a2a5e"), hex("#f08c56"), hex("#ffbf86"), 51);
  for (let i = 0; i < 9; i++) {
    const x = (hash01(i, 3) - 0.5) * (W - 34),
      y = -H / 2 + 24 + hash01(i, 5) * 116,
      s = 5 + hash01(i, 7) * 6;
    bloom(c, x, y, s * 3.4, s * 3.4, hex("#ffb35c"), 0.7);
    c.beginPath();
    c.ellipse(x, y, s * 0.8, s, 0, 0, Math.PI * 2);
    c.fillStyle = css(hex("#ffdf9e"));
    c.fill();
    ink(c, 1.4, 0.55);
  }
  shape(c, hex("#7a4a5c"), 53, (p) => {
    p.moveTo(-W / 2, 66);
    p.quadraticCurveTo(-30, -6, W / 2, 58);
    p.lineTo(W / 2, 112);
    p.lineTo(-W / 2, 112);
  });
  ground(c, hex("#a8655a"), 15, 6);
}

function storm(c: Ctx) {
  sky(c, hex("#3b4a72"), hex("#c9b978"), hex("#8f9ab4"), 61);
  for (const [x, y, s] of [
    [-50, -94, 1.1],
    [58, -78, 1],
  ] as const)
    shape(
      c,
      hex("#6f7d9c"),
      x + 70,
      (p) => {
        p.moveTo(x - 66 * s, y + 22 * s);
        p.bezierCurveTo(
          x - 84 * s,
          y - 12 * s,
          x - 36 * s,
          y - 30 * s,
          x - 26 * s,
          y - 12 * s,
        );
        p.bezierCurveTo(
          x - 12 * s,
          y - 42 * s,
          x + 34 * s,
          y - 34 * s,
          x + 28 * s,
          y - 8 * s,
        );
        p.bezierCurveTo(
          x + 62 * s,
          y - 18 * s,
          x + 76 * s,
          y + 8 * s,
          x + 58 * s,
          y + 22 * s,
        );
      },
      1.8,
    );
  bloom(c, -34, -22, 36, 60, hex("#ffe98a"), 0.55);
  shape(c, hex("#ffe063"), 66, (p) => {
    p.moveTo(-34, -70);
    p.lineTo(-54, -18);
    p.lineTo(-38, -20);
    p.lineTo(-48, 34);
    p.lineTo(-14, -34);
    p.lineTo(-30, -32);
    p.lineTo(-18, -70);
  });
  ground(c, hex("#8a8467"), 17, 4);
}

const PLACES = [mountain, sea, roofs, clouds, stage, hill, storm] as const;

/** A paper card round its picture, its own shadow on the night. */
function card(c: Ctx, i: number) {
  const { x, y } = cardAt(i);
  c.save();
  c.translate(x, y);
  bloom(c, 0, 0, CARD.w * 0.78, CARD.h * 0.72, noteColour(i), 0.4);
  const frame = () => {
    c.beginPath();
    c.roundRect(-CARD.w / 2, -CARD.h / 2, CARD.w, CARD.h, 12);
  };
  frame();
  c.fillStyle = css(PAPER);
  c.fill();
  ink(c, 4, 0.95);
  c.save();
  c.beginPath();
  c.roundRect(-W / 2, -H / 2, W, H, 6);
  c.clip();
  PLACES[i](c);
  c.restore();
  c.beginPath();
  c.roundRect(-W / 2, -H / 2, W, H, 6);
  ink(c, 2.6, 0.85);
  c.restore();
}

/** The thread from one picture to the next, all kinks, in their colours. */
function kinked(c: Ctx) {
  const { x: x0, w } = CARDS_BOX,
    first = cardAt(0).x - 148,
    last = cardAt(CARDS - 1).x + 148;
  const run = c.createLinearGradient(first, 0, last, 0);
  for (let i = 0; i < CARDS; i++)
    run.addColorStop((i + 0.5) / CARDS, css(mix(noteColour(i), SILK, 0.45)));
  c.beginPath();
  for (let x = first; x <= last; x += 11) {
    const k = Math.round((x - x0) / 11),
      ends = clamp01(Math.min(x - first, last - x) / 60);
    const off = (k % 2 ? 1 : -1) * (5 + hash01(k, 3) * 13) * ends;
    if (x === first) c.moveTo(x, threadAt(x));
    else c.lineTo(Math.min(x, x0 + w), threadAt(x) + off);
  }
  c.lineTo(last, threadAt(last));
  c.lineJoin = "round";
  c.lineWidth = pen(5);
  c.strokeStyle = run;
  c.stroke();
}

export const SEVEN_CARDS_SET = {
  id: "seven-cards",
  pictures: {
    "seven-cards": {
      w: CARDS_BOX.w,
      h: CARDS_BOX.h,
      paint(c) {
        c.translate(-CARDS_BOX.x, -CARDS_BOX.y);
        kinked(c);
        for (let i = 0; i < CARDS; i++) card(c, i);
      },
    },
  },
} satisfies ScenerySet;
