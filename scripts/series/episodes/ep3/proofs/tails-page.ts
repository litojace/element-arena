/**
 * In the page: the same figure doing the same thing three times, one over the
 * other: with episode 2's tail, with the one this episode had, and with the one
 * it has now. For film-tails.mts.
 */
import type { CharacterId } from "@arena/shared";
import { alive, onItsWay } from "../../../engine/acting";
import { strides } from "../../../engine/arm-poses";
import type { FaceTable } from "../../../engine/faces";
import type { FontUrls } from "../../../engine/fonts";
import { gaitAt, runOver } from "../../../engine/gait";
import { newCanvas } from "../../../engine/paint";
import { RIG_TALL } from "../../../engine/studio";
import {
  movedTail,
  swung,
  tailThrough,
  type TailMove,
} from "../../../engine/tail-moves";
import type { TailPose } from "../../../engine/tail-chain";
import { swaying, tailOf, TAILS } from "../../../engine/tail-poses";
import { bump, ease } from "../../../engine/time";
import { bows } from "../../ep2/cast/leaning";
import type { Actor } from "../cast/roof-actors";
import { withLife } from "../clips/lives";
import { withPaces } from "../clips/paces";
import { NEON_NIGHT } from "../roof/night";
import { facing } from "../roof/views";
import { createRoofStage } from "../roof-stage";
import { ALL_SHUT } from "../shots/shot";

interface Movement {
  name: string;
  seconds: number;
  /** All of it but its tail. */
  body(t: number): Actor;
  /** What a scene tells of its tail, in episode 2's way and in this one's. */
  tail: { moves: readonly TailMove[]; sway?: (t: number) => number };
  /** What this episode's clips told of one like it. */
  before(t: number): TailPose;
}
const WHERE = { y: 0, up: 0 } as const,
  FACE = { mood: "normal", mouth: "shut" } as const;

const WALKS = { from: -0.42, goes: 0.55 } as const,
  WAY = runOver({
    ...{ from: WALKS.from - 1, to: 2, size: 1 / RIG_TALL },
    ...{ step: 13, reach: 7, rises: 0.8, lifts: 2.4 },
  });
const walksTo = (t: number) => WALKS.from + WALKS.goes * t,
  gaitOf = (t: number) =>
    gaitAt(WAY, { x: walksTo(t), y: 0, size: 1 / RIG_TALL }, "right");
const STARTS = 0.45,
  HOP = { every: 0.62, high: 0.2, stays: 0.3 } as const;
/** How far through a hop it is; below 0 it stands. */
const hopAt = (t: number) => {
  const k = (t % HOP.every) / HOP.every;
  return (k - HOP.stays) / (1 - HOP.stays);
};
const MOVEMENTS: readonly Movement[] = [
  {
    ...{ name: "walks", seconds: 1.8 },
    body: (t) => ({
      ...{ ...FACE, id: "pyranda", facing: "right" },
      ...{ at: { ...WHERE, x: walksTo(t) }, legs: gaitOf(t).legs },
      arms: strides("pyranda", gaitOf(t).swing),
      act(s) {
        alive(s, t, 1.6, 0.7);
        onItsWay(s, gaitOf(t));
      },
    }),
    tail: {
      moves: [{ at: -1, pose: tailOf("pyranda", "rests") }],
      sway: (t) => 7 * gaitOf(t).swing,
    },
    before: (t) => swaying(TAILS.pleased, t * 2.2, 8),
  },
  {
    ...{ name: "sits", seconds: 1.6 },
    body: (t) => ({
      ...{ ...FACE, id: "pyranda", facing: "right", sits: 1 },
      at: { ...WHERE, x: 0.15 },
      act(s) {
        alive(s, t, 4, 0.8);
        bows(s, 7 * bump(t, 0.35, 0.9));
      },
    }),
    tail: { moves: [{ at: -1, pose: TAILS.pleased }] },
    before: (t) => swaying(TAILS.pleased, t, 5),
  },
  {
    ...{ name: "is afraid", seconds: 1.4 },
    body: (t) => ({
      ...{ id: "pyranda", facing: "right", at: { ...WHERE, x: 0.15 } },
      ...(t < STARTS ? FACE : { mood: "worried", mouth: "small" }),
      act(s) {
        alive(s, t, 4, 0.8);
        s.move(-1.5 * ease(t, STARTS, STARTS + 0.1), 0);
        s.move(0, -5 * bump(t, STARTS, STARTS + 0.26));
      },
    }),
    tail: {
      moves: [
        { at: -1, pose: tailOf("pyranda", "rests") },
        { at: STARTS, pose: TAILS.stiff, over: 0.18, whips: 16 },
      ],
    },
    before: (t) =>
      swaying(t < STARTS ? tailOf("pyranda", "rests") : TAILS.stiff, t, 5),
  },
  {
    ...{ name: "hops", seconds: 1.86 },
    body(t) {
      const k = Math.max(0, hopAt(t)),
        down = bump(hopAt(t), -HOP.stays / (1 - HOP.stays), 0);
      return {
        ...{ id: "voltkit", facing: "right", mood: "happy", mouth: "own" },
        at: { ...WHERE, x: 0.1, up: HOP.high * 4 * k * (1 - k) },
        act(s) {
          s.squash(1 + 0.05 * down, 1 - 0.07 * down);
        },
      };
    },
    tail: { moves: [{ at: -1, pose: tailOf("voltkit", "rests") }] },
    before: (t) => swaying(tailOf("voltkit", "rests"), t, 5),
  },
];

/** Episode 2, film/life.ts: how far each one's tail goes by itself. */
const EP2_SWAYS: Partial<Record<CharacterId, number>> = {
  voltkit: 6,
  pyranda: 5,
};
const LENS = facing(0, 2.45, { horizon: 330 }),
  /** Of the whole picture: as high as each row is, round the floor's line. */
  ROW = { from: 560, high: 620, words: 22 } as const;
/** All the looks they have here. */
const FACES: FaceTable = {
  pyranda: [
    { from: 0, mood: "normal" },
    { from: 0, mood: "worried" },
  ],
};
const ROWS = ["EPISODE 2", "EPISODE 3 BEFORE", "EPISODE 3 NOW"] as const;

export async function openTails(fonts: FontUrls) {
  const stage = await createRoofStage(fonts, ["pyranda", "voltkit"], FACES),
    ownBends = (id: CharacterId, side: Actor["facing"]) =>
      stage.actors.studio.tails!.ownBends(id, side);
  const inEveryWay = (it: Movement, t: number): Actor[] => {
    const { moves, sway = () => 0 } = it.tail,
      told = (then: number): Actor => ({
        ...it.body(then),
        tail: swung(tailThrough(moves, then), sway(then)),
      }),
      before = (then: number): Actor[] => [
        { ...it.body(then), tail: it.before(then) },
      ],
      { id } = it.body(t),
      ep2 = (then: number): Actor[] => [
        {
          ...it.body(then),
          tail: movedTail(moves, then, {
            sway: (at) =>
              sway(at) + EP2_SWAYS[id]! * Math.sin(at * 1.7 + id.length),
          }),
        },
      ];
    return [
      ...withPaces(ep2, t),
      ...withPaces(before, t),
      ...withPaces((at) => withLife((then) => [told(then)], at, ownBends), t),
    ];
  };
  let playing: Movement | undefined,
    last = 0;
  return {
    seconds: MOVEMENTS.reduce((all, it) => all + it.seconds, 0),
    frame(at: number) {
      let t = at,
        i = 0;
      while (t >= MOVEMENTS[i].seconds - 1e-6 && i < MOVEMENTS.length - 1)
        t -= MOVEMENTS[i++].seconds;
      const it = MOVEMENTS[i],
        ways = inEveryWay(it, t),
        since = playing === it ? t - last : 0;
      if (playing !== it) stage.actors.settle([ways[0]]);
      [playing, last] = [it, t];
      const { canvas, c } = newCanvas(1080, ROW.high * ROWS.length);
      ways.forEach((actor, row) => {
        const { canvas: whole } = stage.picture(
          {
            ...{ lens: LENS, actors: [actor] },
            state: { ...ALL_SHUT, night: NEON_NIGHT, openSide: true },
          },
          since,
        );
        c.save();
        c.beginPath();
        c.rect(0, row * ROW.high, 1080, ROW.high - 6);
        c.clip();
        c.drawImage(whole, 0, row * ROW.high - ROW.from);
        c.font = "700 34px Archivo";
        c.lineJoin = "round";
        c.lineWidth = 8;
        c.strokeStyle = "#1c1024";
        c.fillStyle = "#fff3dc";
        const words = [ROW.words, row * ROW.high + 48] as const;
        c.strokeText(ROWS[row], ...words);
        c.fillText(ROWS[row], ...words);
        c.restore();
      });
      stage.goesOn(since);
      return { url: canvas.toDataURL("image/jpeg", 0.92), faults: [] };
    },
  };
}
