/**
 * The round paved floor in the finale's hall, that two of its stops stand on:
 * rings of worn slabs round one great stone, a channel let in along its rim
 * with a round stone for each of the seven notes. It lies on the hall's
 * earth, a step high, and the road leads up to it and on from it. Dark until
 * First Tussle is won; then the notes pool in it (veins.ts).
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { NOTE_TONES } from "../../../../octave/note-colours";
import { COURT, litAt, outOn } from "./place";
import type { P } from "./rim";

const near1 = (k: number) => Math.max(-1, Math.min(1, k));
const TURN = Math.PI * 2;

/** Its middle stone, the rings of slabs round it, and the channel past them,
 *  as parts of its radius. */
const HEART = 0.27;
const RINGS = [HEART, 0.42, 0.57, 0.72, 0.86] as const;
/** Slabs in the innermost ring, and how many more in each next one. */
const SLABS = { first: 10, more: 6 } as const;
export const CHANNEL = { from: 0.875, to: 0.915, mid: 0.895 } as const;
/** How high it stands over the earth, at its near side. */
const STEP = 9;

/** A place on it: `turn` round (0 east, a quarter toward us), `out` of the
 *  way to its rim. */
export const onCourt = (turn: number, out: number): P => [
  COURT.x + Math.cos(turn * TURN) * COURT.rx * out,
  COURT.y + Math.sin(turn * TURN) * COURT.ry * out,
];
/** Where each note's stone is, round by the east; the row starts so that each
 *  lies by the root that brings its light (veins.ts), none on the road's own
 *  line. */
const FIRST = 5;
/** The note whose stone is the `place`th from the back; places go round. */
export const noteAtPlace = (place: number) => {
  const many = NOTE_TONES.length;
  return (((place - FIRST) % many) + many) % many;
};
export const noteTurn = (i: number) =>
  -0.25 + (((i + FIRST) % NOTE_TONES.length) + 0.5) / NOTE_TONES.length;
/** A note stone's size, as wide as it is round (it lies flat). */
const STONE = { rx: 23, ry: 7.6 } as const;

function round(c: Ctx, out: number, down = 0) {
  c.beginPath();
  c.ellipse(
    COURT.x,
    COURT.y + down,
    COURT.rx * out,
    COURT.ry * out,
    0,
    0,
    TURN,
  );
}

/** Its stone at (x, y): which slab, and how near its joint. */
function slabAt(x: number, y: number): RGB {
  const out = outOn(x, y);
  const turn =
    Math.atan2((y - COURT.y) / COURT.ry, (x - COURT.x) / COURT.rx) / TURN + 0.5;
  // Seen flat, a joint across the view is thinner than one along it.
  const flat = COURT.ry / COURT.rx;
  let toJoint: number, id: number;
  const ring = RINGS.findIndex((r) => out < r);
  if (ring === 0) {
    id = 1;
    toJoint = (HEART - out) * COURT.rx * 0.5;
  } else if (ring < 0) {
    // The rim: long curbs, outside the channel.
    const many = 34;
    const at = turn * many;
    id = 900 + Math.floor(at);
    const along = at - Math.floor(at);
    toJoint = Math.min(along, 1 - along) * ((TURN * COURT.rx * 0.7) / many);
  } else {
    const many = SLABS.first + (ring - 1) * SLABS.more;
    const at = turn * many + (ring % 2) * 0.5 + ring * 0.13;
    id = ring * 41 + (Math.floor(at) % many);
    const along = at - Math.floor(at);
    const round = (TURN * out * COURT.rx * 0.66) / many;
    const from = RINGS[ring - 1],
      to = RINGS[ring];
    const steep = Math.abs(Math.sin(turn * TURN));
    const wide = COURT.rx * (1 - steep * (1 - flat));
    toJoint = Math.min(
      Math.min(along, 1 - along) * round,
      Math.min(out - from, to - out) * wide,
    );
  }
  const own = hash01(id, 7) - 0.5;
  const pits = fbm(x / 8, y / 4.5, 1311 + (id % 5), 4) - 0.5;
  const stain = fbm(x / 70, y / 26, 1313, 3) - 0.5;
  // Worn hollow toward the middle, where everybody stood.
  const worn = ring === 0 ? 0.1 : 0.05;
  const joint = clamp01((toJoint - 0.9) / 1.6);
  const stone = litAt(
    mix(ROOTS.sand, ROOTS.slate, 0.22 + own * 0.3),
    mix(ROOTS.barkLit, ROOTS.slateLit, 0.3),
    ROOTS.sandDeep,
    near1(own * 0.6 + pits * 0.85 + stain * 0.8 + worn),
    x,
    y,
  );
  // Earth trodden into it, more by its rim.
  const earth =
    clamp01((fbm(x / 92, y / 34, 1317, 4) - 0.6 + (out - 0.72) * 0.35) * 5) *
    0.75;
  return mix(
    mix(ROOTS.earthDeep, stone, 0.12 + joint * 0.88),
    ROOTS.earth,
    earth,
  );
}

export function court(c: Ctx) {
  // It stands on the ground: its shade, its near side, then its top.
  c.save();
  c.filter = `blur(${5 * c.getTransform().a}px)`;
  round(c, 1.015, STEP + 5);
  c.fillStyle = css(ROOTS.earthDeep, 0.75);
  c.fill();
  c.restore();
  round(c, 1, STEP);
  grain(
    c,
    { x: COURT.x - COURT.rx, y: COURT.y, w: COURT.rx * 2, h: COURT.ry + STEP },
    1.5,
    (x, y) =>
      mix(
        ROOTS.sandDeep,
        ROOTS.earthDeep,
        0.25 + fbm(x / 14, y / 5, 1319, 3) * 0.6,
      ),
  );
  round(c, 1, STEP);
  ink(c, 1.6, 0.7);
  round(c, 1);
  const { x, y, rx, ry } = COURT;
  grain(c, { x: x - rx, y: y - ry, w: rx * 2, h: ry * 2 }, 1.25, slabAt);
  round(c, 1);
  ink(c, 1.5, 0.6);
  channel(c);
  heartMarks(c);
  NOTE_TONES.forEach((_, i) => noteStone(c, i));
}

/** The channel round it: cut in, its far lip in shade, its near one lit. */
function channel(c: Ctx) {
  const { from, to, mid } = CHANNEL;
  c.beginPath();
  for (const out of [from, to])
    c.ellipse(COURT.x, COURT.y, COURT.rx * out, COURT.ry * out, 0, 0, TURN);
  c.fillStyle = css(mix(ROOTS.earthDeep, ROOTS.slateDeep, 0.4), 0.9);
  c.fill("evenodd");
  for (const [out, down, col, a] of [
    [from, 0, ROOTS.earthDeep, 0.8],
    [to, 1.2, ROOTS.barkLit, 0.5],
    [mid, -1, ROOTS.earthDeep, 0.35],
  ] as const) {
    round(c, out, down);
    c.strokeStyle = css(col, a);
    c.lineWidth = pen(1.6);
    c.stroke();
  }
}

/** Seven lines cut from the channel in to the middle stone, where they stop. */
export const SPOKE = { from: CHANNEL.from, to: HEART + 0.012 } as const;
function heartMarks(c: Ctx) {
  NOTE_TONES.forEach((_, i) => {
    const turn = noteTurn(i);
    for (const [down, col, a, wide] of [
      [0, ROOTS.earthDeep, 0.8, 4],
      [1.4, ROOTS.barkLit, 0.35, 1.3],
    ] as const) {
      const [x0, y0] = onCourt(turn, SPOKE.from),
        [x1, y1] = onCourt(turn, SPOKE.to);
      c.beginPath();
      c.moveTo(x0, y0 + down);
      c.lineTo(x1, y1 + down);
      c.strokeStyle = css(col, a);
      c.lineWidth = pen(wide);
      c.stroke();
    }
  });
  for (const out of [HEART * 0.98, HEART * 0.72]) {
    round(c, out);
    ink(c, out > HEART * 0.9 ? 2 : 1.3, 0.55);
  }
}

/** One note's stone: round, set in the channel, its own color asleep in it. */
function noteStone(c: Ctx, i: number) {
  const [x, y] = onCourt(noteTurn(i), CHANNEL.mid);
  const disc = (k: number, down = 0) => {
    c.beginPath();
    c.ellipse(x, y + down, STONE.rx * k, STONE.ry * k, 0, 0, TURN);
  };
  disc(1.12, 1.4);
  c.fillStyle = css(ROOTS.earthDeep, 0.85);
  c.fill();
  disc(1);
  grain(
    c,
    { x: x - STONE.rx, y: y - STONE.ry, w: STONE.rx * 2, h: STONE.ry * 2 },
    1,
    (px, py) => {
      const v = (py - y) / STONE.ry;
      const n = fbm(px / 6, py / 3, 1330 + i, 3) - 0.5;
      return mix(ROOTS.slateDeep, ROOTS.slateLit, clamp01(0.4 - v * 0.2 + n));
    },
  );
  disc(1);
  ink(c, 1.5, 0.7);
  disc(0.62);
  c.strokeStyle = css(ROOTS.slateDeep, 0.7);
  c.lineWidth = pen(1.6);
  c.stroke();
}
