/**
 * What each of the Octave's seven notes draws on the floor and over it
 * (docs/story/finale.md, "T4"), through the effects engine: the shapes the
 * raids taught, in the note's own colour. Each cue is a shape and a moment
 * as well as a colour, each fades in and out, and Low keeps them whole.
 * Zones are drawn at the size the room judges them by.
 */
import type Phaser from "phaser";
import {
  OCTAVE,
  galeWay,
  lanternSpots,
  octaveEase,
  runePads,
  type OctaveSnapshot,
} from "../../../../../packages/shared/src/story/octave-game";
import { noteSpot } from "../../../../../packages/shared/src/story/octave";
import type { Fx } from "../../fx-engine";
import { sharedMeteor } from "../../grumble-attack-fx";
import { ramp } from "../fawnfare/step-line";
import { inkedRing } from "../floor/inked-ring";
import { HELD_NOTE } from "./held-note";
import type { Spot } from "./keeper-table";
import { NOTE_LINES } from "./note-colours";
import type { NoteMoment } from "./octave-timeline";
import { drawRune } from "./rune-glyphs";

export interface CueFrame {
  fx: Fx;
  note: number;
  told: OctaveSnapshot;
  moment: NoteMoment;
  /** The room's time and the scene's clock (s). */
  time: number;
  clock: number;
  reduced: boolean;
  /** You, as you are drawn. */
  you: Spot & { angle: number };
  /** The feet of each of its Keeper's bodies, as they are drawn. */
  keeper: readonly Spot[];
  /** A layer among the fighters, by where its picture stands. */
  layerAt: (key: string, groundY: number) => Phaser.GameObjects.Graphics;
  /** True the first time `key` is asked in this go of the note. */
  once: (key: string) => boolean;
}
type Cue = (frame: CueFrame) => void;

const TAU = Math.PI * 2;
const CREAM = 0xfff4d6;
const INK = 0x1c1712;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** The place your move happens in: a pale disc and a ring you can't miss. */
function zone(
  { fx, moment, clock, reduced }: CueFrame,
  at: Spot,
  radius: number,
  colour: number,
) {
  const breath = reduced ? 1 : 0.85 + 0.15 * Math.sin(clock * 4);
  const light = moment.shows;
  fx.floorSolid
    .fillStyle(INK, 0.26 * light)
    .fillCircle(at.x, at.y, radius + 3)
    .fillStyle(colour, 0.18 * light)
    .fillCircle(at.x, at.y, radius);
  inkedRing(fx.floorSolid, {
    ...at,
    radius,
    colour,
    width: 4,
    alpha: 0.95 * light * breath,
  });
}
/** How far you have come, round a zone's edge from the top (0 to 1). */
function progress(
  { fx, moment }: CueFrame,
  at: Spot,
  radius: number,
  done: number,
) {
  if (done <= 0) return;
  fx.floorSolid
    .lineStyle(8, CREAM, 0.95 * moment.shows)
    .beginPath()
    .arc(at.x, at.y, radius, -TAU / 4, -TAU / 4 + TAU * clamp(done), false)
    .strokePath();
}

/** DO: under Cragmuff's meteor. */
const meteor: Cue = (f) => {
  const { fx, note, told, moment, time } = f;
  const at = noteSpot(note),
    radius = OCTAVE.meteor.radius * octaveEase(told.misses).radius;
  zone(f, at, radius, NOTE_LINES[note]);
  const { lands } = OCTAVE.meteor;
  const near = clamp((moment.t + OCTAVE.see) / (lands + OCTAVE.see));
  if (moment.t < lands)
    inkedRing(fx.floorSolid, {
      ...at,
      radius: radius * (1 - near) + 26,
      colour: CREAM,
      width: 3,
      alpha: 0.85 * moment.shows,
    });
  sharedMeteor(
    fx,
    { id: 1, ...at, at: moment.actAt + lands, reach: radius },
    time,
    !fx.lavish,
  );
  if (moment.t >= lands && f.once("lands")) fx.shake(200, 0.004);
};

/**
 * The bubble round Tidelotl, from its feet (world px). `over`: how much
 * nearer than those feet its layer is asked for, so it lies over the whole
 * Keeper; the raids' rigs lift themselves by the worth of 10 px
 * (boss-tidelotl-rig.ts), and you, hitting it from outside, stand past it.
 */
const BUBBLE = { radius: 116, up: 70, over: 14 };
/** RE: Tidelotl's bubble, a crack for each of your hits. */
const bubble: Cue = (f) => {
  const { fx, note, told, moment, keeper, layerAt, clock, reduced } = f;
  const colour = NOTE_LINES[note];
  const feet = keeper[0],
    x = feet.x,
    y = feet.y - BUBBLE.up;
  const popped = moment.rang ? (moment.over ?? 0) : 0;
  const swells = moment.rang ? ramp(popped / 0.3) : 0;
  const light = moment.shows;
  if (moment.rang && f.once("pops"))
    fx.burst({
      kind: "drop",
      x,
      y,
      count: 22,
      speed: [120, 320],
      life: [0.4, 0.8],
      size: [3, 6],
      color: [colour, CREAM],
      grav: 420,
    });
  inkedRing(fx.floorSolid, {
    x,
    y: feet.y,
    radius: 55,
    flat: 0.65,
    colour,
    width: 3,
    alpha: 0.8 * light,
  });
  if (light <= 0) return;
  const wobble = reduced ? 0 : Math.sin(clock * 3) * 3;
  const r = BUBBLE.radius * (1 + 0.16 * swells);
  const g = layerAt("octave-bubble", feet.y + BUBBLE.over);
  g.fillStyle(colour, 0.2 * light)
    .fillEllipse(x, y, r * 2 + wobble, r * 2 - wobble)
    .lineStyle(5, INK, 0.75 * light)
    .strokeEllipse(x, y, r * 2 + 3 + wobble, r * 2 + 3 - wobble)
    .lineStyle(3, 0xd8f1ff, light)
    .strokeEllipse(x, y, r * 2 + wobble, r * 2 - wobble)
    .fillStyle(0xffffff, 0.75 * light)
    .fillEllipse(x - r * 0.5, y - r * 0.55, 26, 14);
  const cracks = Math.round((told.done ?? 0) * OCTAVE.bubble.hits);
  for (let i = 0; i < cracks; i++) {
    const from = TAU / 4 + (i - 1) * 0.75;
    const crack = [1, 0.8, 0.62, 0.42].map((k, j) => ({
      x: x + Math.cos(from + (j % 2 ? 0.13 : -0.05)) * r * k,
      y: y + Math.sin(from + (j % 2 ? 0.13 : -0.05)) * r * k,
    }));
    g.lineStyle(3, 0xffffff, 0.95 * light).strokePoints(crack, false);
  }
};

/** MI: Inkpurr's three lanterns; only one is really there. */
const LANTERN = { from: 330, wide: 25 };
const lanterns: Cue = (f) => {
  const { fx, note, told, moment, layerAt, reduced, clock } = f;
  const colour = NOTE_LINES[note];
  const ease = octaveEase(told.misses);
  const falls = OCTAVE.lanterns.falls * ease.time;
  const u = clamp(moment.t / falls);
  // They hang in the air while you watch, then come down together.
  const height = LANTERN.from * (1 - u * u);
  lanternSpots().forEach((spot, i) => {
    const real = i === told.pick;
    const light = moment.shows;
    inkedRing(fx.floorSolid, {
      ...spot,
      radius: OCTAVE.lanterns.radius * ease.radius,
      colour,
      width: 3,
      alpha: 0.9 * light,
    });
    if (real) {
      // Its shadow: the one thing the other two don't have.
      const k = 0.45 + 0.55 * u;
      fx.floorSolid
        .fillStyle(0x08060c, 0.62 * light)
        .fillEllipse(spot.x, spot.y, 74 * k, 44 * k);
    }
    const sway = reduced ? 0 : Math.sin(clock * 1.8 + i * 2) * 5 * (1 - u);
    const y = spot.y - height - 18;
    // A light with nothing under it goes out as it touches the floor.
    const holds = real ? 1 : 1 - ramp((moment.t - falls) / 0.3);
    lantern(
      layerAt(`octave-lantern-${i}`, spot.y),
      spot.x + sway,
      y,
      light * holds,
    );
    fx.essential(() =>
      fx.glow(spot.x + sway, y, 46, 0xffc870, 0.55 * light * holds),
    );
    if (!real && moment.t >= falls && f.once(`fades-${i}`))
      fx.burst({
        kind: "smoke",
        x: spot.x,
        y: spot.y - 16,
        count: 7,
        speed: [15, 60],
        life: [0.5, 0.9],
        size: [10, 20],
        color: 0x4a3f78,
      });
  });
};
function lantern(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  light: number,
) {
  if (light <= 0) return;
  const w = LANTERN.wide;
  g.lineStyle(2.5, INK, light)
    .strokeEllipse(x, y - 27, 14, 14)
    .fillStyle(0xffc060, light)
    .fillEllipse(x, y, w * 1.7, w * 1.7)
    .fillStyle(0xfff0b8, light)
    .fillEllipse(x, y + 1, w * 0.95, w * 1.15)
    .lineStyle(3, INK, light)
    .strokeEllipse(x, y, w * 1.7, w * 1.7)
    .fillStyle(0x4a3f78, light)
    .fillRect(x - 14, y - 25, 28, 7)
    .fillRect(x - 12, y + 17, 24, 6)
    .strokeRect(x - 14, y - 25, 28, 7)
    .strokeRect(x - 12, y + 17, 24, 6);
}

/** FA: Snoozaku's rune, shown and then not. */
const RUNE_FADE = 0.3;
const runes: Cue = (f) => {
  const { fx, note, told, moment } = f;
  const { radius, off, shown } = OCTAVE.runes;
  const reach = Math.min(radius * octaveEase(told.misses).radius, off * 0.7);
  const since = moment.t + OCTAVE.see;
  const showing =
    ramp(since / RUNE_FADE) * (1 - ramp((since - shown) / RUNE_FADE));
  // Once it is over, the right one shows again.
  const answer =
    moment.over === undefined ? 0 : ramp(moment.over / 0.15) * moment.shows;
  runePads().forEach((pad, i) => {
    zone(f, pad, reach, NOTE_LINES[note]);
    if (i === told.pick)
      drawRune(fx.floorSolid, i, pad.x, pad.y, 24, Math.max(showing, answer));
  });
};

/** SOL: Prismell's light, through you, to Lumoth. */
const LIGHT = { from: 92, you: 22, lumoth: 30 };
const light: Cue = (f) => {
  const { fx, note, told, moment, keeper, you, layerAt } = f;
  const colour = NOTE_LINES[note];
  const at = noteSpot(note),
    radius = OCTAVE.light.radius * octaveEase(told.misses).radius;
  const { lumoth } = OCTAVE.light;
  zone(f, at, radius, colour);
  zone(f, lumoth, 34, colour);
  progress(f, lumoth, 34, told.done ?? 0);
  const inside = Math.hypot(you.x - at.x, you.y - at.y) <= radius;
  const to = inside ? { x: you.x, y: you.y - LIGHT.you } : at;
  const arrives = ramp((moment.t + OCTAVE.see) / 0.8);
  const from = { x: keeper[0].x, y: keeper[0].y - LIGHT.from };
  const reaches = {
    x: from.x + (to.x - from.x) * arrives,
    y: from.y + (to.y - from.y) * arrives,
  };
  const g = layerAt("octave-light", at.y - radius);
  beam(fx, g, from, reaches, colour, moment.shows);
  if (!inside || moment.t < 0) return;
  const far = Math.hypot(lumoth.x - you.x, lumoth.y - you.y);
  beam(
    fx,
    g,
    to,
    {
      x: to.x + Math.cos(you.angle) * far,
      y: to.y + Math.sin(you.angle) * far,
    },
    colour,
    moment.shows,
  );
};
function beam(
  fx: Fx,
  g: Phaser.GameObjects.Graphics,
  from: Spot,
  to: Spot,
  colour: number,
  light: number,
) {
  for (const [width, tint, alpha] of [
    [22, 0xffd98a, 0.3],
    [12, colour, 0.65],
    [5, 0xffffff, 0.95],
  ] as const)
    g.lineStyle(width, tint, alpha * light).lineBetween(
      from.x,
      from.y,
      to.x,
      to.y,
    );
  fx.glow(to.x, to.y, 34, colour, 0.5 * light);
}

/** LA: Lumiwick's gale across the ring you hold. */
const GALE = { long: 330, wide: 150, streaks: 11 };
const gale: Cue = (f) => {
  const { fx, note, told, moment, clock, reduced } = f;
  const colour = NOTE_LINES[note];
  const at = noteSpot(note),
    radius = OCTAVE.gale.radius * octaveEase(told.misses).radius;
  zone(f, at, radius, colour);
  progress(f, at, radius, told.done ?? 0);
  if (told.pick === undefined) return;
  const way = galeWay(told.pick),
    side = { x: -way.y, y: way.x };
  const { from, seconds } = OCTAVE.gale;
  // Which way it will come from: arrows on that side, pointing at you.
  const warns = moment.shows * (1 - ramp((moment.t - from) / 0.3));
  for (let i = 0; i < 3; i++) {
    const back = radius + 26 + i * 26;
    chevron(
      fx,
      { x: at.x - way.x * back, y: at.y - way.y * back },
      way,
      side,
      colour,
      warns,
    );
  }
  const u = (moment.t - from) / seconds;
  const blows = ramp(u / 0.15) * (1 - ramp((u - 0.85) / 0.15)) * moment.shows;
  if (blows <= 0) return;
  for (let i = 0; i < GALE.streaks; i++) {
    const across = ((i + 0.5) / GALE.streaks - 0.5) * GALE.wide;
    const turn = reduced ? 0.5 : (clock * 1.9 + i * 0.37) % 1;
    const along = (turn - 0.5) * GALE.long;
    const a = {
      x: at.x + way.x * along + side.x * across,
      y: at.y + way.y * along + side.y * across,
    };
    const fades = reduced ? 1 : Math.sin(turn * Math.PI);
    fx.solid
      .lineStyle(3, CREAM, 0.75 * blows * fades)
      .lineBetween(a.x, a.y, a.x + way.x * 54, a.y + way.y * 54);
  }
};
function chevron(
  fx: Fx,
  tip: Spot,
  way: Spot,
  side: Spot,
  colour: number,
  light: number,
) {
  if (light <= 0) return;
  const arm = (s: number) => ({
    x: tip.x - way.x * 14 + side.x * 18 * s,
    y: tip.y - way.y * 14 + side.y * 18 * s,
  });
  const points = [arm(-1), tip, arm(1)];
  fx.floorSolid
    .lineStyle(9, INK, 0.5 * light)
    .strokePoints(points, false)
    .lineStyle(5, colour, light)
    .strokePoints(points, false);
}

/** TI: the ribbon between the Storm Twins, brightest once. */
const RIBBON = { up: 56, bends: 9 };
const ribbon: Cue = (f) => {
  const { fx, note, told, moment, keeper, clock, reduced, layerAt } = f;
  const colour = NOTE_LINES[note];
  const at = noteSpot(note);
  const { full, within } = OCTAVE.ribbon;
  const near = within * octaveEase(told.misses).time;
  const bright = ramp(1 - Math.abs(moment.t - full) / full);
  const now = Math.abs(moment.t - full) <= near;
  const [fizz, crackle] = keeper;
  zone(f, at, HELD_NOTE, now ? CREAM : colour);
  // A ring closes on Fizz and meets it as the ribbon is fullest.
  if (moment.t > 0 && moment.t < full)
    inkedRing(fx.floorSolid, {
      ...at,
      radius: HELD_NOTE + 95 * (1 - moment.t / full),
      colour: CREAM,
      width: 4,
      alpha: 0.9 * moment.shows * ramp(moment.t / 0.3),
    });
  const joined = ramp((moment.t + 0.9) / 0.4) * moment.shows;
  if (joined <= 0) return;
  const points = Array.from({ length: RIBBON.bends + 1 }, (_, i) => {
    const k = i / RIBBON.bends;
    const flick = reduced ? 0 : Math.sin(clock * 9 + i * 2.3) * 4;
    const bend =
      (i % 2 ? 1 : -1) * 9 * Math.sin(k * Math.PI) + flick * k * (1 - k) * 4;
    return {
      x: crackle.x + (fizz.x - crackle.x) * k,
      y: crackle.y + (fizz.y - crackle.y) * k - RIBBON.up + bend,
    };
  });
  const g = layerAt("octave-ribbon", Math.max(fizz.y, crackle.y) - 1);
  for (const [width, tint, alpha] of [
    [6 + 22 * bright, 0xffa93a, 0.35],
    [3 + 11 * bright, colour, 0.85],
    [1.5 + 5 * bright, 0xffffff, 1],
  ] as const)
    g.lineStyle(width, tint, alpha * joined).strokePoints(points, false);
  fx.essential(() =>
    fx.glow(
      (fizz.x + crackle.x) / 2,
      (fizz.y + crackle.y) / 2 - RIBBON.up,
      60 + 90 * bright,
      colour,
      0.5 * bright * joined,
    ),
  );
};

/** Every note's cue, DO to TI. */
export const NOTE_CUES: readonly Cue[] = [
  meteor,
  bubble,
  lanterns,
  runes,
  light,
  gale,
  ribbon,
];
