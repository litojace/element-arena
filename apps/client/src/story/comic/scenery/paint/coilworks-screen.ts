/**
 * The band's big screen from the front row (chapter 7): its glass on the
 * shed's wall, and, in front of whoever is on it, the screen's own dots, its
 * foot and the stage with the band's chairs. Whoever stands between the two
 * pictures is on the screen, never in front of it.
 */
import { FRAME } from "../vale-frame";
import { bloom, css, ink, mix, pen, type Ctx } from "./brush";
import { glowAt, plate, slab } from "./coilworks-form";
import { layer } from "./coilworks-frame";
import { hazardBand } from "./coilworks-machines";
import { COIL } from "./coilworks-palette";
import { shedFloor, shedWall } from "./coilworks-shed";
import { chairRow, equalizer, truss } from "./coilworks-stage";
import type { ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
/** The glass, inside its frame `rim` wide. */
const GLASS = { x: 1310, y: 206, w: 980, h: 452, rim: 26 } as const;
const DECK = { back: 706, lip: 826, foot: 868 } as const;

function glass(c: Ctx) {
  const { x, y, w, h, rim } = GLASS;
  bloom(c, x + w * 0.2, y + h / 2, w * 0.7, h, COIL.west, 0.3);
  bloom(c, x + w * 0.8, y + h / 2, w * 0.7, h, COIL.east, 0.24);
  for (const side of [-rim * 2.4, w + rim * 2.4])
    truss(c, x + side, DECK.back, DECK.back - 70, 40);
  slab(c, x - 150, 78, w + 300, 34, COIL.steelLit, {
    line: 2.4,
    brushed: "along",
  });
  slab(c, x - rim, y - rim, w + rim * 2, h + rim * 2, COIL.steelDeep, {
    r: 18,
    line: 3,
    brushed: "along",
  });
  slab(c, x, y, w, h, mix(COIL.glassDark, COIL.west, 0.22), {
    r: 8,
    line: 2.4,
    grain: 0.2,
    foot: 0.2,
    pattern: (p) => {
      bloom(p, x + w / 2, y + h * 0.5, w * 0.42, h * 0.8, COIL.glassCore, 0.5);
      bloom(p, x, y + h, w * 0.4, h, COIL.west, 0.4);
      bloom(p, x + w, y + h, w * 0.4, h, COIL.east, 0.34);
      equalizer(p, x + 14, y + h, w - 28, h * 0.62);
    },
  });
  for (let k = 0; k < 5; k++) lamp(c, x - 60 + (k / 4) * (w + 120), k);
}

function lamp(c: Ctx, x: number, k: number) {
  slab(c, x - 20, 108, 40, 34, COIL.iron, { line: 2.2, r: 6 });
  c.beginPath();
  c.arc(x, 146, 15, 0, Math.PI * 2);
  c.fillStyle = css(COIL.glassCore);
  c.fill();
  ink(c, 2);
  glowAt(c, x, 146, 20, k % 2 ? COIL.east : COIL.west);
}

/** The screen's dots and the shed's light on its glass, over the face. */
function dots(c: Ctx) {
  const { x, y, w, h } = GLASS;
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, 8);
  c.clip();
  c.fillStyle = css(COIL.night, 0.2);
  for (let ly = y; ly < y + h; ly += 8) c.fillRect(x, ly, w, 2.6);
  c.fillStyle = css(COIL.night, 0.12);
  for (let lx = x; lx < x + w; lx += 8) c.fillRect(lx, y, 2.6, h);
  const sheen = c.createLinearGradient(x, y, x + w * 0.5, y + h);
  sheen.addColorStop(0, css(COIL.cream, 0.2));
  sheen.addColorStop(0.32, css(COIL.cream, 0.05));
  sheen.addColorStop(0.33, css(COIL.cream, 0));
  c.fillStyle = sheen;
  c.fillRect(x, y, w, h);
  c.restore();
}

/** The frame's foot, over the picture's, with its bolts and its two lights. */
function foot(c: Ctx) {
  const { x, y, w, h, rim } = GLASS;
  slab(c, x - rim, y + h, w + rim * 2, rim * 1.6, COIL.steelDeep, {
    r: 10,
    line: 3,
    brushed: "along",
    foot: 0.5,
  });
  for (let k = 0; k <= 10; k++) {
    c.beginPath();
    c.arc(x + (k / 10) * w, y + h + rim * 0.8, 5, 0, Math.PI * 2);
    c.fillStyle = css(COIL.steelLit);
    c.fill();
    c.lineWidth = pen(1.6);
    c.strokeStyle = css(COIL.night, 0.9);
    c.stroke();
  }
}

/** The shed's wall under the screen, the deck, its edge and the floor. */
function stage(c: Ctx) {
  const { back, lip, foot: down } = DECK;
  slab(c, -10, back, W + 20, H - back + 10, mix(COIL.slate, COIL.night, 0.5), {
    line: 0,
    grain: 0.5,
  });
  plate(
    c,
    [
      [-10, back],
      [W + 10, back],
      [W + 10, lip],
      [-10, lip],
    ],
    COIL.steel,
    {
      brushed: "along",
      line: 2.6,
      foot: 0,
      pattern: (p) => {
        for (let k = -12; k <= 12; k++) {
          p.beginPath();
          p.moveTo(W / 2 + k * 150, back);
          p.lineTo(W / 2 + k * 172, lip);
          ink(p, 1.8, 0.4);
        }
        bloom(p, W / 2, back + 20, 620, 90, COIL.glassLit, 0.34);
      },
    },
  );
  hazardBand(c, -10, lip, W + 20, down - lip);
}

function front(c: Ctx) {
  dots(c);
  stage(c);
  foot(c);
  chairRow(c, W / 2 - 610, CHAIR_FEET, 158, true);
}
/** The chairs' feet, near the deck's front. */
const CHAIR_FEET = DECK.back + 86;

export const COILWORKS_SCREEN_SET = {
  id: "coilworks-screen",
  pictures: {
    "coilworks-screen": layer(
      (c) => {
        shedWall(c);
        shedFloor(c);
        glass(c);
      },
      { opaque: true },
    ),
    "coilworks-screen-front": layer(front),
  },
} satisfies ScenerySet;
