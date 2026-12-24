// How the redesigned twins lay each of their parts in a frame.
import { headView } from "../../boss-vector-face";
import type { TwinExpr } from "../../boss-vector-twins";
import { clamp, lerp, smooth } from "../kit/color";
import { risen, roundOf, type Riser } from "../kit/riser";
import { holdingArm } from "../../boss-anchors/twin-hold";
import type { TwinBuild, TwinStage } from "./skeleton";
import { slideOf, type Pre } from "./shape";
import { CHAPTERS, type Chapter } from "./temper";
import { curlAt, halvesOf, jointAt, type Reach } from "./tentacle";
import { ARCS, VEINS } from "./veins";

const PRE: Pre[] = ["fz", "ck"];
const chapterOf = (q: TwinStage["q"]) => CHAPTERS[(q.phase ?? 1) - 1];
/** Lay a part in its chapter's look, over the last chapter's while it turns. */
function mooded(
  { q }: TwinStage,
  lay: (chapter: Chapter, alpha: number, was: string) => void,
) {
  const turned = q.turned ?? 1,
    phase = q.phase ?? 1;
  const now = chapterOf(q),
    was = CHAPTERS[Math.max(0, phase - 2)],
    turning = turned < 0.99 && was.mood !== now.mood;
  if (turning) lay(was, 1, "Was");
  lay(now, turning ? turned : 1, "");
}

/** Its tentacles, back to front: where round the rim, which, and how it leans. */
const TENTACLES: {
  across: number;
  reach: Reach;
  lean: number;
  back?: boolean;
}[] = [
  { across: -15, reach: "short", lean: 0.12, back: true },
  { across: 15, reach: "short", lean: 0.12, back: true },
  { across: -23, reach: "long", lean: 0.34 },
  { across: 23, reach: "long", lean: 0.34 },
  { across: -7, reach: "mid", lean: 0.06 },
  { across: 8, reach: "mid", lean: 0.1 },
];
const ROOT = 24;

function tentacles(stage: TwinStage) {
  const { q, twin, yaw, raw } = stage,
    pre = PRE[twin],
    // They stream out behind it as it turns away.
    stream = Math.sin(yaw) * 0.42,
    stretch = 1 - 0.18 * Math.max(0, q.droop) + 0.12 * Math.max(0, -q.droop);
  TENTACLES.forEach(({ across, reach, lean, back }, j) => {
    const way = Math.sign(across),
      holds = reach === "long" && way === q.holds,
      sway = Math.sin(q.clock * 2.4 + j * 1.3 + twin),
      late = Math.sin(q.clock * 2.4 + j * 1.3 + twin - 0.9),
      root = holds
        ? holdingArm(q, q.holds!, curlAt(pre, reach))
        : {
            u: across,
            v: ROOT,
            rot:
              -way * (lean + q.spread * 0.8 - q.droop * 0.18) +
              sway * 0.09 +
              stream,
          },
      curl = holds ? 0 : -way * q.spread * 0.5 + late * 0.17 + stream * 0.5,
      tall = holds ? 1 : stretch,
      joint = jointAt(pre, reach),
      [x, y] = [joint.x * way * q.squash, (joint.y * tall) / q.squash],
      [c, s] = [Math.cos(root.rot), Math.sin(root.rot)],
      at = {
        root,
        whole: root,
        tail: {
          u: root.u + x * c - y * s,
          v: root.v + x * s + y * c,
          rot: root.rot + curl,
        },
      };
    mooded(stage, ({ mood }, alpha, was) => {
      for (const half of halvesOf(reach)) {
        const { u, v, rot } = at[half];
        raw(
          `tent${j}${half}${was}`,
          `${pre}_tent_${reach}_${half}_${mood}`,
          u,
          v,
          {
            rot,
            sx: way,
            sy: tall,
            alpha,
            dz: (back ? -5 : -3) + j * 0.01 + (half === "tail" ? 0.004 : 0),
          },
        );
      }
    });
  });
}
/** Seconds before the lightning in the bell finds a new way. */
const EVERY = 1.1;
/** Whose lightning it has: a gilded one's is gold, as Fizz's. */
const sparksOf = ({ q, twin }: TwinStage) => PRE[q.gilt ? 0 : twin];
/** The lightning in the bell, finding one way after another. */
function veins(stage: TwinStage) {
  const { q, twin, raw } = stage;
  const { veins: bright } = chapterOf(q),
    alive = (q.look === "closed" ? 0.15 : 1) * (q.stir === false ? 0.8 : 1),
    beat = q.clock / EVERY + twin * 0.5,
    from = Math.floor(beat),
    k = smooth(0.68, 1, beat - from),
    lit = clamp(bright + q.glow * 0.3) * alive;
  const lay = (key: string, n: number, alpha: number, dz: number) => {
    if (alpha > 0.02)
      raw(key, `${sparksOf(stage)}_veins_${n % VEINS.length}`, 0, 0, {
        alpha,
        dz,
      });
  };
  lay("veins", from, lit * (1 - k), 0.01);
  lay("veinsNext", from + 1, lit * k, 0.011);
}
/**
 * Little bolts that leap off its skin, each fading as it reaches out: where on
 * the bell's edge one is rooted, and which way it goes from there.
 * On the face's side none starts beside an eye or the mouth.
 */
export const LEAPS: (Riser & { rot: number })[] = [
  { x: -35, y: -8, rot: Math.PI + 0.45 },
  { x: 36, y: 24, rot: 0.3 },
  { x: -37, y: 18, rot: Math.PI - 0.35 },
  { x: 32, y: -14, rot: -0.75 },
].map(({ x, y, rot }, i) => ({
  key: `arc${i}`,
  piece: "arc",
  from: { x, y },
  // It stays rooted, and grows out from there.
  drift: { x: 0, y: 0 },
  size: [0.65, 1.1],
  strong: 1,
  every: 1.5,
  lasts: 0.62,
  late: (i * 0.37) % 1,
  glow: true,
  rot,
}));
function arcs(stage: TwinStage) {
  const { q, twin, raw } = stage;
  if (q.look === "closed") return;
  const now = chapterOf(q).arcs,
    was = CHAPTERS[Math.max(0, (q.phase ?? 1) - 2)].arcs;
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
/** The cloud on its crown: 0 front, 1 three-quarter, 2 side; a mirror behind. */
function knot(stage: TwinStage) {
  const { q, twin, yaw, raw } = stage,
    { view, side } = headView(yaw),
    drawn = { front: 0, tq: 1, side: 2, backtq: 1, back: 0 }[view],
    behind = view === "back" || view === "backtq",
    top = twin ? -33 : -29;
  mooded(stage, ({ tuft, mood }, alpha, was) =>
    raw(
      `knot${was}`,
      `${PRE[twin]}_knot_${drawn}_${tuft}_${q.gilt ? "gilt" : mood}`,
      Math.sin(yaw) * 3,
      top,
      {
        sx: (behind ? -1 : 1) * (drawn ? side : 1),
        rot: Math.sin(q.clock * 1.7 + twin) * 0.05 - Math.sin(yaw) * 0.05,
        alpha,
        dz: 0.004,
      },
    ),
  );
}

/** How far its light reaches: its edge is too faint to pay for farther out. */
const AURA = 2.75;
/** How far a nod slides the face down, per radian. */
const NOD = 15;
export const PARTS: Omit<TwinBuild, "temper"> = {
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
    tentacles(stage);
    mooded(stage, ({ mood }, alpha, was) => {
      raw(`frill${was}`, `${pre}_frill_${mood}`, 0, 0, {
        rot: Math.sin(q.clock * 2 + twin) * 0.03,
        alpha,
        dz: -1,
      });
      raw(`bell${was}`, `${pre}_bell_${mood}`, 0, 0, {
        alpha,
        dz: was ? 0.005 : 0.006,
      });
    });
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
      u = way * Math.min(n === 1 ? 0 : 99, slideOf(n, yaw)),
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
    knot(stage);
    arcs(stage);
  },
};
