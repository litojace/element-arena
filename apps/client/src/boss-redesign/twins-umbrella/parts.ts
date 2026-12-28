// How the umbrellas lay each of their parts in a frame, back to front: the far
// wires' ends, the pole and its crook, the cloth, the rod on it, the face, the
// near wires' ends.
import { headView } from "../../boss-vector-face";
import { TWIN_FLOAT } from "../../boss-vector-twins";
import { clamp, lerp, smooth } from "../kit/color";
import { risen, roundOf } from "../kit/riser";
import { DEG, vec, type Pt } from "../kit/view";
import type { Cast, TwinBuild, TwinStage } from "../twins/skeleton";
import type { Pre } from "../twins/shape";
import { CHAPTERS } from "../twins/temper";
import { ARCS } from "../twins/veins";
import { canopyOf, VEINS } from "./cloth";
import { eyesOnCloth, faceSpot, PLANS } from "./face";
import { ARC_ROOTS, DROPS } from "./leaps";
import { MOODS, type Mood } from "./palette";
import { clothPiece, clothView } from "./pieces";
import type { Wire } from "./pole";
import { crookOf, footOf } from "./stance";
import {
  CANOPIES,
  CROWN,
  FRONT,
  HAND,
  onRig,
  RIBS,
  RING,
  ROD,
  SIZE,
  VIEWS,
  wireEnd,
} from "./shape";

const PRE: Pre[] = ["fz", "ck"];
const preOf = ({ q, twin }: TwinStage): Pre => PRE[q.gilt ? 0 : twin];
/** Which of the five views a turn shows, and mirrored or not. */
function viewOf(yaw: number) {
  const { view, side, turn } = headView(yaw),
    n = { front: 0, tq: 1, side: 2, backtq: 3, back: 4 }[view];
  return { n, way: n % 4 ? side : 1, side, turn };
}
/** Lay a part as its chapter has it, over the last chapter's while it turns. */
type Look = ReturnType<typeof clothPiece>;
function mooded(
  { q }: TwinStage,
  lookIn: (mood: Mood) => Look,
  lay: (look: Look, alpha: number, was: string) => void,
) {
  const turned = q.turned ?? 1,
    phase = q.phase ?? 1,
    now = lookIn(MOODS[phase - 1]),
    was = lookIn(MOODS[Math.max(0, phase - 2)]),
    turning =
      turned < 0.99 && (was.piece !== now.piece || was.tint !== now.tint);
  if (turning) lay(was, 1, "Was");
  lay(now, turning ? turned : 1, "");
}
const holdIn = ({ q }: TwinStage) => q.umbrella?.hold ?? "own";
/** Solid things don't give as the cloth does. */
const stiff = ({ q }: TwinStage) => ({ sx: 1 / q.squash, sy: q.squash });
/** A place on the cloth, which gives about its crown (rig units from its middle). */
function hung(stage: TwinStage, pre: Pre, at: Pt): Pt {
  const { squash } = stage.q,
    top = onRig(FRONT.at(vec(0, CANOPIES[pre][holdIn(stage)].crown, 0)));
  return { x: at.x * squash, y: top.y + (at.y - top.y) / squash };
}
/** A place under its middle that stays upright, whichever way it leans (y down). */
function upright({ q }: TwinStage, { x, y }: Pt) {
  const [c, s] = [Math.cos(q.roll), Math.sin(q.roll)];
  return { u: x * c + y * s, v: -x * s + y * c, rot: -q.roll };
}

function pole(stage: TwinStage) {
  const { q, twin, yaw, raw } = stage,
    pre = PRE[twin],
    { turn } = headView(yaw),
    toBack = Math.cos(yaw) < 0 ? -1 : 1,
    hooked = q.umbrella?.hooked,
    v = hooked
      ? 0
      : 2 - Math.round((Math.abs(turn - Math.PI / 2) / Math.PI) * 4),
    way = hooked ? hooked * HAND[pre] : toBack;
  raw("pole", `${pre}_pole_${v}${q.gilt ? "_gilt" : ""}`, 0, 0, {
    sx: way / q.squash,
    sy: q.squash,
    dz: -2,
  });
  const at = onRig(FRONT.at(vec(0, RING, 0))),
    open = holdIn(stage) === "blown",
    big = open ? BARE : 1;
  raw("ring", `${pre}_ring`, at.x, at.y, {
    sx: big / q.squash,
    sy: big * q.squash,
    dz: -1.9,
  });
  if (open) weakPoint(stage, at);
}
/** How much larger the ring is when it is what to hit. */
const BARE = 1.4;
/** Its light swells this often a second. */
const PULSE = 1.1;
/** The glass, bare: its light swells, and the rain runs off it. */
function weakPoint(stage: TwinStage, at: Pt) {
  const { q, raw } = stage,
    beat = q.umbrella?.pulses
      ? 0.5 + 0.5 * Math.sin(q.clock * PULSE * Math.PI * 2)
      : 0.6;
  raw("weakGlow", `${preOf(stage)}_glow`, at.x, at.y, {
    glow: true,
    alpha: 0.45 + 0.5 * beat,
    sx: 0.7 + 0.35 * beat,
    sy: 0.7 + 0.35 * beat,
    dz: 2,
  });
  raw("weakSpark", "spark", at.x, at.y, {
    alpha: 0.25 + 0.6 * beat,
    sx: 0.5 + 0.35 * beat,
    sy: 0.5 + 0.35 * beat,
    dz: 0.03,
  });
  if (!q.stir) return;
  for (const [i, side] of [-1, 1].entries()) {
    const t = (q.clock / 0.8 + i / 2) % 1;
    raw(`run${i}`, "drop", at.x + side * 7, at.y + 6 + 40 * t * t, {
      alpha: smooth(0, 0.15, t) * smooth(1, 0.8, t),
      dz: 0.02,
    });
  }
}
/**
 * How a wire's end is by now: more and more of them bent. Only those at its
 * sides: bent towards us they would look like hands.
 */
const WIRES_IN: Record<Mood, Wire[]> = {
  calm: ["straight"],
  cross: ["straight", "bent"],
  storm: ["sprung", "bent"],
};
/** How far out it is at a side, of the whole way. */
const SIDEWAYS = 0.6;
/** The gold ends of its wires, round the hem: some behind the cloth. */
function wires(stage: TwinStage) {
  const { q, twin, yaw, raw } = stage,
    pre = PRE[twin],
    hold = holdIn(stage),
    mood = MOODS[(q.phase ?? 1) - 1],
    { n, way } = viewOf(yaw),
    view = VIEWS[hold === "own" ? clothView(n, mood) : 0],
    c = canopyOf(pre, hold, mood),
    quiver = q.umbrella?.quiver ?? 0;
  for (let i = 0; i < RIBS; i++) {
    const p = view.at(wireEnd(c, i)),
      at = hung(stage, pre, onRig(p)),
      out = Math.sign(p.x) || 1,
      wire =
        (hold === "own" || hold === "open") &&
        Math.abs(p.x) > SIDEWAYS * c.wide(0)
          ? WIRES_IN[mood][i % WIRES_IN[mood].length]
          : "straight",
      swing =
        Math.sin(q.clock * 2.6 + i * 1.3 + twin) * 0.12 * (1 - q.gray) +
        Math.sin(q.clock * 38 + i * 2.1) * 0.4 * quiver,
      flung = c.blown ? out * -2.5 : -out * q.spread * 0.4;
    raw(`wire${i}`, `wire_${wire}`, at.x * way, at.y, {
      rot: (flung + swing) * way,
      sx: out * way,
      dz: p.z < 0 ? -3 : 0.016,
    });
  }
}
type Lay = (
  key: string,
  piece: string,
  alpha: number,
  dz: number,
  tint?: number,
) => void;
function cloth(stage: TwinStage) {
  const { q, twin, yaw, raw } = stage,
    pre = PRE[twin],
    hold = holdIn(stage),
    { n, way } = viewOf(yaw),
    top = onRig(FRONT.at(vec(0, CANOPIES[pre][hold].crown, 0))),
    lay: Lay = (key, piece, alpha, dz, tint) =>
      raw(key, `${pre}_${piece}`, top.x, top.y, {
        tint,
        sx: hold === "own" ? way : 1,
        alpha,
        dz,
      });
  inside(stage, n, way);
  if (q.umbrella?.strapped) {
    lay("cloth", clothPiece(pre, hold, n, "calm").piece, 1, 0.006);
    lay("strap", "strap", 1, 0.007);
  } else
    mooded(
      stage,
      (mood) => clothPiece(pre, hold, n, mood),
      ({ piece, tint }, alpha, was) => {
        lay(`cloth${was}`, piece, alpha, was ? 0.005 : 0.006, tint);
        if (q.gilt)
          lay(`gilt${was}`, `${piece}_gilt`, alpha, was ? 0.0055 : 0.012);
      },
    );
  if (hold === "own") veins(stage, n < 3 ? n : 0, lay);
  if (hold === "blown") return;
  const rod = onRig(FRONT.at(vec(0, CROWN[pre], 0)));
  raw("rod", `${pre}_rod`, rod.x, rod.y, { ...stiff(stage), dz: 0.014 });
}
/** How far the far hem comes down into sight as it hops, of the hop. */
const UNDER = 0.45;
/** What shows of Fizz's far side, under her near hem. */
function inside(stage: TwinStage, view: number, way: number) {
  const { q, twin, raw } = stage,
    hold = holdIn(stage);
  if (twin || (hold !== "own" && hold !== "open")) return;
  const top = onRig(FRONT.at(vec(0, CANOPIES.fz[hold].crown, 0)));
  raw(
    "inside",
    `fz_inside_${hold}_${hold === "own" ? clothView(view) : 0}`,
    top.x,
    top.y + (q.umbrella?.hop ?? 0) * UNDER,
    { sx: hold === "own" ? way : 1, dz: -2.6 },
  );
}
/** Seconds before the light in the cloth finds a new way. */
const EVERY = 1.1;
/** How bright it is, chapter by chapter. */
const VEINS_LIT = [0, 0.35, 0.95];
function veins({ q, twin }: TwinStage, view: number, lay: Lay) {
  const phase = q.phase ?? 1,
    lit =
      lerp(
        VEINS_LIT[Math.max(0, phase - 2)],
        VEINS_LIT[phase - 1],
        q.turned ?? 1,
      ) *
      (1 - q.gray),
    beat = q.clock / EVERY + twin * 0.5,
    from = Math.floor(beat),
    next = smooth(0.68, 1, beat - from);
  [
    { key: "veins", n: from, alpha: lit * (1 - next) },
    { key: "veinsNext", n: from + 1, alpha: lit * next },
  ].forEach(({ key, n, alpha }, i) => {
    if (alpha > 0.02)
      lay(key, `veins_${view}_${n % VEINS.length}`, alpha, 0.01 + i * 0.001);
  });
}
/** From the side the mouth is seen this much less far round, clear of the edge. */
const CHEEK = 0.74;
/** How much of what brings its eyes in brings its mouth in too. */
const ALONG = 0.8;
/** How far a nod slides the face down, per radian. */
const NOD = 6;
/** How far the drawn face is turned in each view. */
const FACED = [0, 45, 90].map((deg) => deg * DEG);
function face(stage: TwinStage) {
  const { q, twin, yaw, raw } = stage,
    pre = PRE[twin],
    hold = holdIn(stage),
    { n, side, turn } = viewOf(yaw);
  if (n > 2) return;
  const way = n ? side : 1,
    plan = PLANS[pre][hold],
    // As it turns between two views it slides that way.
    faced = VIEWS[n].yaw * way + (turn * side - FACED[n] * way) * 0.7,
    look = q.umbrella?.sorry ? "sad" : q.blink ? "closed" : q.look,
    nod = clamp(q.pitch, -0.45, 0.45) * NOD,
    lay = (key: string, piece: string, spot: Pt, dz: number, thin = 1) => {
      const at = hung(stage, pre, onRig(spot));
      raw(key, `${pre}_${piece}`, at.x, at.y + nod, {
        sx: (way * plan.size * thin) / q.squash,
        sy: plan.size * q.squash,
        dz,
      });
    };
  const eyes = faceSpot(pre, hold, faced, plan.eyes),
    { x, thin } = eyesOnCloth(pre, hold, n, eyes.x, way, q.squash),
    mouth = faceSpot(pre, hold, faced * (n === 2 ? CHEEK : 1), plan.mouth);
  // Its mouth comes in with them, so the face stays one.
  const under = { ...mouth, x: mouth.x + (x - eyes.x) * ALONG };
  lay("eyes", `eyes_${n}_${look}`, { ...eyes, x }, 0.02, thin);
  lay("mouth", `mouth_${n}_${q.mouth}`, under, 0.021);
}
/** The tip of its rod, where its current leaves it. */
const TIP = PRE.map((pre) => onRig(FRONT.at(vec(0, CROWN[pre] + ROD, 0))));
/** Its wires' ends, all round. */
const RIMS = PRE.map((pre) => {
  const { hem, wide } = CANOPIES[pre].own;
  return { ...onRig(FRONT.at(vec(0, hem, 0))), wide: wide(0) * SIZE };
});
function charge(stage: TwinStage) {
  const { q, twin, raw } = stage,
    raging = (q.phase ?? 1) === 3 ? (q.turned ?? 1) : 0,
    strong = clamp(Math.max(q.spark, raging)) * (1 - q.gray);
  if (strong < 0.02 || q.exposed > 0.5) return;
  const { x, y } = TIP[twin];
  raw("glow", `${preOf(stage)}_glow`, x, y, {
    glow: true,
    alpha: strong * 0.6,
    dz: 2,
  });
  raw("spark", "spark", x, y, {
    rot: Math.sin(q.clock * 3) * 0.2,
    alpha: strong,
    dz: 0.03,
  });
}
/** Little bolts that leap off its cloth. */
function arcs(stage: TwinStage) {
  const { q, twin, raw } = stage,
    phase = q.phase ?? 1,
    now = CHAPTERS[phase - 1].arcs,
    was = CHAPTERS[Math.max(0, phase - 2)].arcs;
  if (q.look === "closed" || q.exposed > 0.5) return;
  ARC_ROOTS[PRE[twin]].forEach((arc, i) => {
    const steady = q.stir ? lerp(was[i] ?? 0, now[i] ?? 0, q.turned ?? 1) : 0,
      strong = Math.max(steady, q.spark),
      clock = q.clock + twin * 0.7,
      at = strong > 0.02 && risen(arc, clock);
    if (at)
      raw(
        arc.key,
        `${preOf(stage)}_${arc.piece}_${(roundOf(arc, clock) + i) % ARCS.length}`,
        arc.from.x,
        arc.from.y,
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
/** Crackle's own puddle, on the floor under him, and what drips into it. */
function water(stage: TwinStage) {
  const { q, twin, raw } = stage,
    { puddle = 0, dart = 0, charged = 0 } = q.umbrella ?? {},
    wet = puddle * (1 - smooth(0.3, 0.9, dart));
  if (!twin || wet < 0.02) return;
  const down = TWIN_FLOAT + q.dy,
    floor = upright(stage, { x: footOf(twin).x * 0.6, y: down + 3 });
  raw("puddle", "puddle", floor.u, floor.v, {
    rot: floor.rot,
    sx: (1 + 0.22 * charged) / q.squash,
    sy: (1 + 0.22 * charged) * q.squash,
    alpha: wet,
    dz: -60,
  });
  if (charged > 0.05)
    raw("puddleGlow", "ck_glow", floor.u, floor.v, {
      rot: floor.rot,
      glow: true,
      sx: 1.5,
      sy: 0.42,
      alpha: 0.8 * charged * wet,
      dz: -8,
    });
  if (q.stir === false || holdIn(stage) !== "own") return;
  const c = CANOPIES.ck.own;
  for (const { wire, every, late } of DROPS) {
    const from = hung(stage, "ck", onRig(FRONT.at(wireEnd(c, wire)))),
      [cos, sin] = [Math.cos(q.roll), Math.sin(q.roll)],
      hangs = {
        x: from.x * cos - from.y * sin,
        y: from.x * sin + from.y * cos,
      },
      t = (q.clock / every + late) % 1,
      fall = t * t * (down - hangs.y - 12),
      at = upright(stage, { x: hangs.x, y: hangs.y + 5 + fall });
    raw(`drop${wire}`, "drop", at.u, at.v, {
      rot: at.rot,
      alpha: wet * smooth(0, 0.12, t) * smooth(1, 0.88, t),
      dz: 0.02,
    });
  }
}
/** Round a crook, not under a whole body. */
const CAST: Cast = { darker: 1.5, wider: 0.6, deeper: 0.72, nearer: 2 };
/** How many drops fly off it at a snap, for how long (s). */
const FLIES = { drops: 9, lasts: 0.6 };
/** Shaken off its hem to both sides, clear of its face: up, out and down again. */
function splash(stage: TwinStage) {
  const { q, twin, raw } = stage,
    age = q.umbrella?.splash ?? Infinity;
  if (q.stir === false || age > FLIES.lasts) return;
  const t = age / FLIES.lasts,
    c = CANOPIES[PRE[twin]][holdIn(stage)],
    hem = hung(stage, PRE[twin], onRig(FRONT.at(vec(0, c.hem, 0))));
  for (let i = 0; i < FLIES.drops; i++) {
    // Each its own way, from the edge out, so none crosses its face.
    const own = (n: number) => (Math.sin(i * 12.9 + n * 78.2) * 437.6) % 1,
      out = (i % 2 ? 1 : -1) * (0.98 + 0.06 * own(1)),
      throws = 0.9 + 0.6 * own(2),
      x = out * (c.wide(0) * SIZE + 62 * t * throws),
      y = hem.y - 6 + 12 * own(3) - 78 * (1 + 0.5 * own(4)) * t + 105 * t * t;
    raw(`fly${i}`, "drop", x, y, {
      rot: -out * 0.9 * (1 - t),
      alpha: smooth(0, 0.1, t) * smooth(1, 0.7, t),
      dz: 0.04,
    });
  }
}
/** How far the light round it reaches. */
const AURA = 2.75;
/** Under its hem, where its ring is: where it is hit when it is blown open. */
export const CORE = 1.06;

export const PARTS: Omit<TwinBuild, "temper"> = {
  core: CORE,
  shade: CAST,
  plug: (twin) => TIP[twin],
  rim: (twin) => RIMS[twin],
  crook: crookOf,
  behind(stage) {
    const { q, twin, raw } = stage;
    raw("aura", `${PRE[twin]}_glow`, 0, 0, {
      glow: true,
      alpha: q.glow * (1 - q.gray),
      sx: AURA,
      sy: AURA,
      dz: -9,
    });
    water(stage);
    pole(stage);
    cloth(stage);
  },
  // Its face is laid with its cloth, which it moves with (`over`).
  face: (_, head) => ({
    placements: [],
    view: headView(head.yaw, head.prevView).view,
  }),
  over(stage) {
    face(stage);
    wires(stage);
    charge(stage);
    splash(stage);
    arcs(stage);
  },
};
