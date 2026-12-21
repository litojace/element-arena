/**
 * The Gladiators' Camp on the trail (03-chapter-1.md: "striped tents,
 * training dummies, a practice ring"): two striped tents behind the road,
 * a straw dummy on its post, and the ring's rope posts either side of the
 * stop, so the stop stands in the practice ring.
 */
import {
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";
import { bush } from "../../../../comic/scenery/paint/vale-props";
import {
  STOP_CLEAR,
  groundShade,
  planks,
  type ScenePainter,
} from "./scene-kit";

/** A striped tent standing on (x, foot): canvas stripes, lit west. */
function tent(
  c: Ctx,
  x: number,
  foot: number,
  w: number,
  h: number,
  stripe: RGB,
) {
  groundShade(c, x, foot, w * 0.7);
  const body: [number, number][] = [
    [x - w / 2, foot],
    [x - w * 0.12, foot - h],
    [x + w * 0.12, foot - h],
    [x + w / 2, foot],
  ];
  trace(c, body);
  c.fillStyle = css(VALE.wool);
  c.fill();
  trace(c, body);
  grain(c, { x: x - w / 2, y: foot - h, w, h }, 1, (px, py) => {
    const u = (px - x) / (w / 2);
    // Stripes fanning from the peak; the cloth's sag and weave.
    const fan = Math.floor(((px - x) / Math.max(8, foot - py + 8)) * 6 + 20);
    let col = fan % 2 ? stripe : VALE.wool;
    col = tone(col, -u * 0.22);
    col = tone(col, (fbm(px / 5, py / 30, 5, 2) - 0.5) * 0.12);
    return [...col, 255] as [number, number, number, number];
  });
  trace(c, body);
  ink(c, 2.6);
  // The door flap, open, dark inside; a flag on the pole.
  trace(c, [
    [x - w * 0.1, foot],
    [x, foot - h * 0.55],
    [x + w * 0.1, foot],
  ]);
  c.fillStyle = css(VALE.woodShade);
  c.fill();
  ink(c, 2);
  c.beginPath();
  c.moveTo(x, foot - h);
  c.lineTo(x, foot - h - 30);
  c.lineWidth = pen(3);
  c.strokeStyle = css(VALE.woodShade);
  c.stroke();
  trace(c, [
    [x, foot - h - 30],
    [x + 22, foot - h - 25],
    [x, foot - h - 19],
  ]);
  c.fillStyle = css(stripe);
  c.fill();
  ink(c, 1.6);
}

/** A straw training dummy on its post. */
function dummy(c: Ctx, x: number, foot: number) {
  groundShade(c, x, foot, 18);
  planks(
    c,
    [
      [x - 4, foot],
      [x - 4, foot - 90],
      [x + 4, foot - 90],
      [x + 4, foot],
    ],
    { seed: 91, vertical: true },
  );
  const straw = mix(VALE.grassLit, VALE.amber, 0.25);
  c.beginPath();
  c.ellipse(x, foot - 62, 18, 24, 0, 0, Math.PI * 2);
  c.fillStyle = css(straw);
  c.fill();
  ink(c, 2.2);
  c.beginPath();
  c.arc(x, foot - 98, 12, 0, Math.PI * 2);
  c.fillStyle = css(tone(straw, 0.1));
  c.fill();
  ink(c, 2.2);
  // Its arm, a crossbar.
  planks(
    c,
    [
      [x - 32, foot - 76],
      [x + 32, foot - 76],
      [x + 32, foot - 69],
      [x - 32, foot - 69],
    ],
    { seed: 92 },
  );
}

/** A rope post of the ring, rope sagging toward the next. */
function ringPost(c: Ctx, x: number, foot: number) {
  groundShade(c, x, foot, 8);
  planks(
    c,
    [
      [x - 4, foot],
      [x - 4, foot - 48],
      [x + 4, foot - 48],
      [x + 4, foot],
    ],
    { seed: 93, vertical: true },
  );
}

function rope(c: Ctx, a: [number, number], b: [number, number]) {
  c.beginPath();
  c.moveTo(...a);
  c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 12, ...b);
  c.lineWidth = pen(3.5);
  c.strokeStyle = css(mix(VALE.wool, VALE.wood, 0.4));
  c.stroke();
}

export const camp: ScenePainter = {
  back(c, s) {
    // A second camp stop (the side stage) is the camp seen the other way
    // round: the tents and dummy mirrored, their colours swapped.
    const k = s.seed % 2 ? -1 : 1;
    const [a, b] =
      k > 0 ? [VALE.rockMid, VALE.amber] : [VALE.amber, VALE.rockMid];
    tent(c, s.x - 170 * k, s.roadY(s.x - 170 * k) - 40, 130, 120, a);
    tent(c, s.x + 175 * k, s.roadY(s.x + 175 * k) - 46, 118, 104, b);
    dummy(c, s.x + 95 * k, s.roadY(s.x + 95 * k) - 50);
    // The ring's back posts, left and right of the stop.
    const l = s.x - STOP_CLEAR + 10,
      r = s.x + STOP_CLEAR - 10;
    const ly = s.roadY(l) - 30,
      ry = s.roadY(r) - 30;
    ringPost(c, l, ly);
    ringPost(c, r, ry);
    rope(c, [l, ly - 40], [r, ry - 40]);
  },
  front(c, s) {
    // The ring's near posts, so the stop stands inside it.
    const l = s.x - STOP_CLEAR - 10,
      r = s.x + STOP_CLEAR + 10;
    const ly = s.roadY(l) + 64,
      ry = s.roadY(r) + 64;
    ringPost(c, l, ly);
    ringPost(c, r, ry);
    rope(c, [l, ly - 40], [l + 30, ly - 34]);
    rope(c, [r - 30, ry - 34], [r, ry - 40]);
    bush(c, s.x - 190, s.roadY(s.x - 190) + 70, 16, 94);
  },
};
