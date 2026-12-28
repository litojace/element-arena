// How the plug and the socket lay each of their parts in a frame.
import { headView } from "../../boss-vector-face";
import { TWIN_A, type TwinExpr } from "../../boss-vector-twins";
import { clamp, lerp, smooth } from "../kit/color";
import { risen, roundOf } from "../kit/riser";
import type { TwinBuild, TwinStage } from "../twins/skeleton";
import type { Pre } from "../twins/shape";
import { CHAPTERS } from "../twins/temper";
import { ARCS } from "../twins/veins";
import { bendOf, LIMBS, reachOf, type Limb } from "./arm";
import { VEINS } from "./bell";
import { FACELESS } from "./cap";
import { HALVES } from "./cord";
import { LEAPS } from "./leaps";
import { MOODS, type Mood } from "./palette";
import { CAP_VIEWS, onRig, slideOf, ZAP } from "./shape";
import { ZAP_SHAPES } from "./spark";

export const PRE: Pre[] = ["fz", "ck"];
export const moodIn = (phase: number) => MOODS[phase - 1];
/** A cap's drawing: prongs are only ever calm or glowing, a back has no face. */
export const capPiece = (v: number, mood: Mood, gilt?: boolean) =>
  `cap_${v}_${v > FACELESS ? "calm" : mood}${gilt ? "_gilt" : ""}`;
export const capMoodOf = (pre: Pre, phase: number): Mood => {
  const mood = moodIn(phase);
  return pre === "fz" && mood === "cross" ? "calm" : mood;
};

const chapterOf = (phase: number) => CHAPTERS[phase - 1];
/** Lay a part as its chapter has it, over the last chapter's while it turns. */
export function mooded<Look>(
  { q }: TwinStage,
  lookIn: (phase: number) => Look,
  lay: (look: Look, alpha: number, was: string) => void,
) {
  const turned = q.turned ?? 1,
    phase = q.phase ?? 1,
    now = lookIn(phase),
    was = lookIn(Math.max(1, phase - 1)),
    turning = turned < 0.99 && was !== now;
  if (turning) lay(was, 1, "Was");
  lay(now, turning ? turned : 1, "");
}

/**
 * How deep a cord is: all of them hang from inside the bell, behind its hem.
 * Turned, the ones on our side are over the ones on the far side.
 */
export const depthOf = ({ yaw }: TwinStage, { way }: Limb, j: number) =>
  -3 + j * 0.01 + (-way * Math.sin(yaw) > 0.3 ? 0.05 : 0);

export function cords(stage: TwinStage) {
  const { q, twin, raw } = stage,
    pre = PRE[twin];
  LIMBS.forEach((limb, j) => {
    const { reach, way } = limb,
      b = bendOf(stage, pre, limb, j),
      deep = depthOf(stage, limb, j),
      { elbow } = reachOf(pre, limb, q, b),
      at = {
        root: { ...b.root, rot: b.rot },
        tail: { ...elbow, rot: b.rot + b.bend },
      };
    mooded(stage, moodIn, (mood, alpha, was) => {
      for (const half of HALVES) {
        const { x, y, rot } = at[half];
        raw(
          `tent${j}${half}${was}`,
          `${pre}_tent_${reach}_${half}_${mood}`,
          x,
          y,
          {
            rot,
            sx: way,
            alpha,
            dz: deep + (half === "tail" ? 0.004 : 0),
          },
        );
      }
    });
  });
}
/** Seconds before the lightning in the bell finds a new way. */
const EVERY = 1.1;
/** Two drawings, one fading into the next: which, and how far. */
function beatOf({ q, twin }: TwinStage, every: number) {
  const beat = q.clock / every + twin * 0.5,
    from = Math.floor(beat);
  return { from, next: smooth(0.68, 1, beat - from) };
}
const awake = ({ q }: TwinStage) => q.look !== "closed";
/** Whose lightning it has: a gilded one's is gold, as Fizz's. */
const sparksOf = ({ q, twin }: TwinStage) => PRE[q.gilt ? 0 : twin];
/** Calm, Crackle has hardly any charge to show. */
const CHARGE = [1, 0.55];
function veins(stage: TwinStage) {
  const { q, twin, raw } = stage,
    calm = (q.phase ?? 1) === 1 ? CHARGE[twin] : 1,
    lit =
      clamp(chapterOf(q.phase ?? 1).veins * calm + q.glow * 0.3) *
      (awake(stage) ? 1 : 0.12) *
      (q.stir === false ? 0.8 : 1),
    { from, next } = beatOf(stage, EVERY),
    lay = (key: string, n: number, alpha: number, dz: number) => {
      if (alpha > 0.02)
        raw(key, `${PRE[twin]}_veins_${n % VEINS.length}`, 0, 0, { alpha, dz });
    };
  lay("veins", from, lit * (1 - next), 0.01);
  lay("veinsNext", from + 1, lit * next, 0.011);
}
/** The little bolt between Fizz's prongs. */
function zap(stage: TwinStage, view: number, side: number) {
  const { twin, raw } = stage;
  if (twin || !awake(stage)) return;
  const { x, y, z } = ZAP.fz,
    at = onRig("fz", CAP_VIEWS.fz[view].at({ x, y, z })),
    { from, next } = beatOf(stage, 0.8),
    wide = Math.cos(CAP_VIEWS.fz[view].yaw),
    lay = (key: string, n: number, alpha: number) => {
      if (alpha > 0.02)
        raw(key, `fz_zap_${n % ZAP_SHAPES.length}`, at.x * side, at.y, {
          alpha,
          sx: wide,
          dz: 0.015,
        });
    };
  lay("zap", from, 1 - next);
  lay("zapNext", from + 1, next);
}
/** Its prongs are in: only its collar shows, its back to us, round its crown. */
function pressed({ q, raw }: TwinStage) {
  raw("cap", q.gilt ? "fz_collar_gilt" : "fz_collar", 0, 0, { dz: 0.001 });
}
/** Which drawing of its cap shows a turn, and mirrored or not. */
function capView(pre: Pre, yaw: number) {
  const { view, side } = headView(yaw),
    turn = { front: 0, tq: 1, side: 2, backtq: 3, back: 4 }[view],
    // Prongs are the same from behind, only the other way round.
    behind = pre === "fz" && turn > 2,
    drawn = behind ? 4 - turn : turn;
  return { drawn, way: (behind ? -1 : 1) * (drawn % 4 ? side : 1) };
}
/** Between its prongs' tips, or out of its slots: from its bell's middle. */
function plugAt(twin: 0 | 1, yaw: number) {
  const pre = PRE[twin],
    { drawn, way } = capView(pre, yaw),
    at = onRig(pre, CAP_VIEWS[pre][drawn].at(ZAP[pre]));
  return { x: at.x * way, y: at.y };
}
/** What it wears: a plug's prongs, or an outlet that has a back of its own. */
function cap(stage: TwinStage) {
  const { q, twin, yaw, raw } = stage,
    pre = PRE[twin],
    { drawn, way } = capView(pre, yaw);
  if (q.plugged) return pressed(stage);
  const lay = (key: string, piece: string, alpha: number, dz: number) =>
    raw(key, `${pre}_${piece}`, 0, 0, {
      sx: way,
      rot: Math.sin(q.clock * 1.7 + twin) * 0.02 * (1 - q.gray),
      alpha,
      dz,
    });
  if (q.gray < 0.99)
    mooded(
      stage,
      (phase) => capPiece(drawn, capMoodOf(pre, phase), q.gilt),
      (piece, alpha, was) =>
        lay(`cap${was}`, piece, alpha, was ? 0.013 : 0.014),
    );
  // Out, it has no current to glow with, nor a temper.
  if (q.gray > 0.01)
    lay("capOut", capPiece(drawn, "calm", q.gilt), q.gray, 0.0145);
  zap(stage, drawn, way);
}
/** How far the glow at its cap reaches as it winds an attack up there. */
const CHARGED = 1.35;
function charge(stage: TwinStage) {
  const { q, twin, yaw, raw } = stage,
    at = plugAt(twin, yaw),
    strong = clamp(q.spark);
  if (strong > 0.02 && awake(stage))
    raw("charge", `${sparksOf(stage)}_glow`, at.x, at.y, {
      glow: true,
      alpha: strong * 0.7,
      sx: CHARGED,
      sy: CHARGED,
      dz: 2,
    });
}
function arcs(stage: TwinStage) {
  const { q, twin, raw } = stage;
  if (!awake(stage)) return;
  const phase = q.phase ?? 1,
    now = chapterOf(phase).arcs,
    was = chapterOf(Math.max(1, phase - 1)).arcs;
  LEAPS.forEach((arc, i) => {
    const steady = q.stir ? lerp(was[i] ?? 0, now[i] ?? 0, q.turned ?? 1) : 0,
      strong = Math.max(steady, q.spark),
      clock = q.clock + twin * 0.7,
      at = strong > 0.02 && risen(arc, clock),
      // Another shape each time.
      shape = (roundOf(arc, clock) + i) % ARCS.length;
    if (at)
      raw(
        arc.key,
        `${sparksOf(stage)}_${arc.piece}_${shape}`,
        arc.from.x + at.x,
        arc.from.y + at.y,
        {
          rot: arc.rot,
          sx: at.size,
          sy: at.size,
          alpha: at.alpha * strong,
          glow: true,
          dz: 3,
        },
      );
  });
}

/** Under the hem, clear of the mouth: where it is hit when it is open. */
export const CORE = 1.06;
/** How far its light reaches: its edge is too faint to pay for farther out. */
const AURA = 2.75;
/** How far a nod slides the face down, per radian. */
const NOD = 13;
/** How it lays its four limbs, behind its bell. */
export type LimbsLaid = (stage: TwinStage) => void;
export const partsWith = (limbs: LimbsLaid): Omit<TwinBuild, "temper"> => ({
  plug: plugAt,
  behind(stage) {
    const { q, twin, raw } = stage,
      pre = PRE[twin];
    raw("aura", `${pre}_glow`, 0, 0, {
      glow: true,
      alpha: q.glow,
      sx: AURA,
      sy: AURA,
      dz: -9,
    });
    limbs(stage);
    if (q.exposed > 0.02)
      raw("heart", `${pre}_heart`, 0, CORE * TWIN_A, {
        alpha: q.exposed,
        dz: -1,
      });
    mooded(stage, moodIn, (mood, alpha, was) =>
      raw(`bell${was}`, `${pre}_bell_${mood}`, 0, 0, {
        alpha,
        dz: was ? 0.005 : 0.006,
      }),
    );
    veins(stage);
    // Its gold trim, over the bell and its lightning, under its face.
    if (q.gilt) raw("rim", `${pre}_rim`, 0, 0, { dz: 0.012 });
  },
  face(twin, head, expr) {
    const { view, side, turn } = headView(head.yaw, head.prevView),
      n = { front: 0, tq: 1, side: 2 }[view as string];
    if (n === undefined) return { placements: [], view };
    const way = n ? side : 1,
      yaw = n ? turn : turn * side,
      // Its far eye is at the bell's edge already in three-quarters.
      u = way * Math.min(n ? 0 : 99, slideOf(n, yaw)),
      v = clamp(head.pitch, -0.45, 0.45) * NOD,
      [c, s] = [Math.cos(head.roll), Math.sin(head.roll)],
      look = (e: TwinExpr) => (e.blink ? "closed" : e.look);
    const lay = (key: string, piece: string, z: number) => ({
      key,
      piece: `${PRE[twin]}_${piece}`,
      x: head.x + u * c - v * s,
      y: head.y + u * s + v * c,
      rot: head.roll,
      sx: way,
      sy: 1,
      alpha: 1,
      z: head.z + z,
    });
    return {
      view,
      placements: [
        lay("eyes", `eyes_${n}_${look(expr)}`, 0.02),
        lay("mouth", `mouth_${n}_${expr.mouth}`, 0.021),
      ],
    };
  },
  over(stage) {
    cap(stage);
    charge(stage);
    arcs(stage);
  },
});
