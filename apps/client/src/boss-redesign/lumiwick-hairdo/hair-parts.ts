// How its hair is laid in a frame: one body of it, the locks that stand up
// behind that, and what is left when it goes out.
import { clamp, lerp, smooth } from "../kit/color";
import type { LumiStage } from "../lumiwick/skeleton";
import { risen } from "../kit/riser";
import { strokeOf } from "./combing";
import { BEATS, LOOSE_BEATS, PACE } from "./hair";
import { RIM, SIZE, seated } from "./shape";
import { EMBERS, HAIRDOS, SMOKES } from "./temper";

/** The middle of the hole it stands in. */
export const RIM_Y = seated({ x: 0, y: -RIM }).y;
/** A lock that stands up: where on the rim, how it leans, and its size. */
interface Lock {
  x: number;
  /** How far over the rim its root is, in the hair. */
  up: number;
  lean: number;
  size: number;
  which: 0 | 1;
  way: 1 | -1;
}
/**
 * In the order its temper raises them. All stand up out of the top of it: one
 * that leaned out at the side looked like a stick.
 */
const LOCKS: Lock[] = [
  { x: 4, up: 32, lean: 0.08, size: 1.05, which: 0, way: 1 },
  { x: -34, up: 37, lean: -0.46, size: 1.3, which: 1, way: 1 },
  { x: 42, up: 40, lean: 0.12, size: 1.2, which: 1, way: -1 },
];
/** How much broader they are than they were drawn: licks, never sticks. */
const STOUT = 1.45;
/**
 * How high over the floor its hair may stand (units), so it stays under the
 * raid's words as it roars and leaps; and how tall its hair is, stray locks in.
 */
const CEILING = 296;
const HAIR_TALL = 128;
/** What is left of its height to stay under that. */
export const roomFor = (rim: number, tall: number) =>
  clamp((CEILING - rim) / (HAIR_TALL * tall), 0.45, 1);
/** From behind, the other way round. */
const wayOf = (view: number) => (view > 3 ? -1 : 1);

/** How much of its hair has gone, from all of it to one last strand. */
export const thinned = (dim: number) => smooth(0.05, 0.28, dim);

export function layHair(stage: LumiStage) {
  const { P, view, phase, live, upright, sy, hemY, place } = stage,
    now = HAIRDOS[phase - 1],
    was = HAIRDOS[Math.max(0, phase - 2)],
    turned = P.turned ?? 1,
    of = (key: "tall" | "wide" | "loose") => lerp(was[key], now[key], turned),
    gone = thinned(P.dim),
    // Its fire's size this moment; it never grows as much as today's flame,
    // which was smaller to start with.
    grown =
      clamp(P.fl * (1 + 0.5 * P.flare), 0.35, 2.4) ** 0.34 * (1 - gone * 0.7),
    burst = smooth(1.2, 2.2, P.fl * (1 + 0.5 * P.flare)) * (1 - gone),
    flat = P.dive,
    at = { x: 0, y: hemY + (RIM_Y - hemY) * sy },
    // It flies head down in a dive, with nothing over it.
    room = lerp(
      roomFor(P.h - P.bdy - at.y, of("tall") * grown),
      1,
      smooth(0.2, 0.8, P.dive),
    ),
    beat = Math.floor(P.clock * PACE);
  layLocks(
    stage,
    at,
    Math.max(of("loose"), burst * LOCKS.length) * (1 - smooth(0, 0.6, gone)),
    grown,
    room,
  );
  const alight = live * (1 - smooth(0.5, 0.85, gone));
  place(
    "hair",
    `hair_${view}_${((beat % BEATS) + BEATS) % BEATS}`,
    upright,
    at.x,
    at.y,
    P.curlRot * 0.6,
    alight,
    of("wide") * grown * (1 + 0.14 * flat) * (0.99 + 0.01 * P.flick),
    of("tall") * grown * room * (1 - 0.3 * flat) * (0.98 + 0.02 * P.flick),
  );
  if (gone < 0.65) return;
  const left = 1 - smooth(0.7, 1, P.dim);
  place(
    "last",
    `last_${Math.floor(P.clock * 5) % LOOSE_BEATS}`,
    upright,
    at.x - 6,
    at.y + 6,
    P.curlRot * 1.5 - 0.1,
    live * smooth(0.65, 1, gone) * left,
    lerp(0.5, 1.15, left),
  );
}
function layLocks(
  { P, view, live, upright, place }: LumiStage,
  at: { x: number; y: number },
  standing: number,
  grown: number,
  room: number,
) {
  const { through, off } = strokeOf(P),
    flip = wayOf(view),
    beat = Math.floor(P.clock * PACE);
  LOCKS.forEach(({ x, up: high, lean, size, which, way }, i) => {
    // The first is the one the comb presses down, and that pops back up.
    const pressed =
        i || P.action !== "idle"
          ? 0
          : 0.55 * through * (1 - off) * (P.stir ? 1 : 0),
      up = clamp(standing - i) * (1 - pressed);
    if (up < 0.03) return;
    place(
      `lock${i}`,
      `loose_${which}_${(((beat + i * 2) % LOOSE_BEATS) + LOOSE_BEATS) % LOOSE_BEATS}`,
      upright,
      at.x + flip * x * SIZE,
      at.y - high * SIZE * grown * room,
      flip * lean * (1 + 0.5 * P.dive) + P.curlRot,
      live * Math.min(1, up * 3),
      flip * way * size * STOUT * grown * lerp(0.5, 1, up),
      size * grown * up * room,
    );
  });
}
/** Embers while it is beside itself; smoke where its hair was. */
export function layAir({
  P,
  phase,
  live,
  upright,
  sy,
  hemY,
  place,
}: LumiStage) {
  const lay = (from: typeof EMBERS, strong: number, y: number) => {
    for (const riser of from) {
      const at = risen(riser, P.clock);
      if (at)
        place(
          riser.key,
          riser.piece,
          upright,
          riser.from.x + at.x,
          y + riser.from.y + at.y,
          0,
          at.alpha * strong,
          at.size,
          at.size,
          riser.glow,
        );
    }
  };
  if (phase === 3 && P.stir && P.dim < 0.05)
    lay(EMBERS, live * (P.turned ?? 1), 0);
  const smoking = smooth(0.2, 0.5, P.dim);
  if (smoking > 0)
    lay(
      P.stir ? SMOKES : SMOKES.slice(0, 1),
      smoking,
      lerp(hemY - 34, hemY + (RIM_Y - hemY) * sy, live),
    );
}
