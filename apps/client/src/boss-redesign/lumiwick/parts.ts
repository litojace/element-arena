// How the redesigned Lumiwick lays each of its parts in a frame.
import { clamp, lerp, smooth } from "../kit/color";
import { risen } from "../kit/riser";
import { GROUND_H } from "../../boss-lumiwick";
import { FLAMES } from "./flame";
import { GILT_GLOW } from "./gilt";
import { jointAt } from "./ribbon";
import { TASSEL_LONG } from "./shape";
import { TODAY, type LumiParts, type LumiStage } from "./skeleton";
import { CALM_ALOFT, CHAPTERS, EMBERS, type Chapter } from "./temper";

type Spot = { x: number; y: number };
/** From its crown to the tip its effects are drawn from: today's. */
const TIP = -31;
const turnedBy = ({ x, y }: Spot, a: number): Spot => ({
  x: x * Math.cos(a) - y * Math.sin(a),
  y: x * Math.sin(a) + y * Math.cos(a),
});
/** Its flame, licking from one shape to the next. */
function flame(
  { P, upright, place }: LumiStage,
  key: string,
  at: Spot,
  rot: number,
  { tall, wide }: Pick<Chapter, "tall" | "wide">,
  alpha: number,
  { late = 0, way = 1 } = {},
) {
  const beat = P.clock * 7 + late,
    from = Math.floor(beat),
    k = smooth(0.35, 1, beat - from),
    lay = (name: string, n: number, a: number) =>
      place(
        name,
        // The one behind (`late` is under 0) starts below the first of them.
        `flame_${((n % FLAMES.length) + FLAMES.length) % FLAMES.length}`,
        upright,
        at.x,
        at.y,
        rot,
        a,
        way * wide * (0.94 + 0.06 * P.flick),
        tall * P.flick,
      );
  lay(key, from, alpha);
  if (k > 0.02) lay(`${key}b`, from + 1, alpha * k);
}
/** How far out the two beside it lean: along its shoulders. */
const SPREAD = 1.12;
/** A chapter's flame: the merry one burns lower and wider while it flies. */
function flameOf(phase: number, aloft = 0): Omit<Chapter, "mood"> {
  const calm = CHAPTERS[0];
  if (phase > 1) return CHAPTERS[phase - 1];
  return {
    tall: lerp(calm.tall, CALM_ALOFT.tall, aloft),
    wide: lerp(calm.wide, CALM_ALOFT.wide, aloft),
    beside: calm.beside,
  };
}
function crownFlame(stage: LumiStage) {
  const { P, view, phase, live, sy, hemY } = stage,
    now = flameOf(phase, P.aloft),
    was = flameOf(phase - 1, P.aloft),
    turned = P.turned ?? 1,
    alight = (1 - P.dim) * live,
    grown = clamp(P.fl * (1 + 0.5 * P.flare), 0.35, 1.9) ** 0.6,
    size = {
      tall: lerp(was.tall, now.tall, turned) * grown,
      wide: lerp(was.wide, now.wide, turned) * grown,
    },
    crown = TODAY.at[view].crown,
    at = { x: crown.x, y: hemY + (crown.y - 6 - hemY) * sy };
  if (alight < 0.02) return;
  const beside = lerp(was.beside, now.beside, turned);
  if (beside > 0.05)
    for (const side of [-1, 1])
      flame(
        stage,
        `flame${side}`,
        { x: at.x + side * 13, y: at.y + 6 },
        P.curlRot + side * SPREAD,
        { tall: beside * grown, wide: beside * grown },
        alight,
        { late: side * 1.4, way: -side },
      );
  flame(stage, "flame", at, P.curlRot, size, alight);
}

export const PARTS: LumiParts = {
  arm({ P, view, live, upright, place }, side, at, rot) {
    const pose = side === "L" ? P.al : P.ar,
      mirrored = (view === 0 || view === 4) && side === "R",
      way = mirrored ? -1 : 1,
      drawn = mirrored ? "L" : side,
      name = (half: string) => `arm_${view}_${drawn}_${pose}_${half}`,
      flutter = side === "L" ? P.flutL : P.flutR,
      joint = jointAt(view, pose, drawn),
      from = turnedBy({ x: joint.x * way, y: joint.y }, rot);
    place(`arm${side}`, name("root"), upright, at.x, at.y, rot, live, way, 1);
    // Over the root's end, which its own melts into.
    place(
      `arm${side}tail`,
      name("tail"),
      upright,
      at.x + from.x,
      at.y + from.y,
      rot * 1.5 + (flutter - 0.5) * 0.26 * way,
      live,
      way,
      1,
    );
  },
  // At rest the fire stays in its hem; when it flares it bursts out below.
  wick(stage, at) {
    const { P, live } = stage,
      force = P.fl * (1 + P.flare * 0.5),
      burst = smooth(1.15, 1.9, force) * live * (1 - P.dim);
    if (burst < 0.02) return;
    const size = lerp(0.55, 1.3, smooth(1.15, 2.8, force));
    // Two tongues that part, one the other's mirror.
    for (const way of [-1, 1])
      flame(
        stage,
        `burst${way}`,
        { x: at.x + way * 7, y: at.y - 6 },
        Math.PI + P.wickRot - way * 0.1,
        { tall: size, wide: size },
        burst,
        { late: way * 0.8, way },
      );
  },
  halo({ P, phase, live, upright, sy, hemY, place }) {
    // A gilded one glows from inside instead (paper, below).
    if (P.gilt) return;
    const size = 0.86 + 0.04 * phase + P.flare * 0.2;
    place(
      "halo",
      "halo",
      upright,
      0,
      -20 * sy + hemY * (1 - sy),
      0,
      (0.24 + 0.08 * phase + 0.3 * P.flare + 0.2 * P.heat) * (1 - P.dim) * live,
      size,
      size,
      true,
    );
  },
  paper(stage) {
    const { P, view, phase, live, body, upright, place } = stage,
      turned = P.turned ?? 1,
      mood = (chapter: number) => `body_${view}_${CHAPTERS[chapter - 1].mood}`;
    // Behind the lantern, so its gold petals hold the flame.
    crownFlame(stage);
    if (P.dim < 0.99) {
      if (phase > 1 && turned < 0.99)
        place("bodyWas", mood(phase - 1), body, 0, 0, 0, live);
      place("body", mood(phase), body, 0, 0, 0, live * turned);
    }
    if (P.dim > 0.01)
      place("dim", `body_${view}_dim`, body, 0, 0, 0, P.dim * live);
    const glow = P.gilt ? GILT_GLOW : 0,
      heat = (glow + P.heat * 0.5 + P.flare * 0.28) * (1 - P.dim) * live;
    if (heat > 0.02) place("heat", "heat", body, 0, 0, 0, heat, 1, 1, true);
    if (P.gilt) place("gilt", `gilt_${view}`, body, 0, 0, 0, live);
    if (phase < 3 || !P.stir || P.dim > 0.5) return;
    for (const ember of EMBERS) {
      const at = risen(ember, P.clock);
      if (at)
        place(
          ember.key,
          ember.piece,
          upright,
          ember.from.x + at.x,
          ember.from.y + at.y,
          0,
          at.alpha * live * turned,
          at.size,
          at.size,
          true,
        );
    }
  },
  // Its crown is on the lantern and its flame behind it (paper, above).
  crown({ P }, at) {
    const up = turnedBy({ x: 0, y: TIP }, P.curlRot);
    return { x: at.x + up.x, y: at.y + up.y };
  },
  heart({ P, upright, place }, at) {
    if (P.heart <= 0.01) return;
    const pulse = 1 + Math.sin(P.clock * 5) * 0.06;
    place(
      "heart",
      "heart",
      upright,
      at.x,
      at.y,
      0,
      P.heart,
      pulse * lerp(0.5, 0.8, P.heart),
    );
  },
  // The tassel swings after it; near the floor it is drawn up, a little askew.
  below({ P, live, upright, place }, at) {
    const room = clamp((P.h - GROUND_H) / TASSEL_LONG),
      lies = Math.acos(room) * 0.3,
      swing = (P.wickRot * 1.6 - P.brot * 0.8 - P.lean * 0.6) * room;
    place(
      "tassel",
      P.gilt ? "tassel_gilt" : "tassel",
      upright,
      at.x,
      at.y + 3,
      swing + lies,
      live,
      1,
      lerp(0.55, 1, room),
    );
  },
};
