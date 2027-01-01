// Where each of the crab king's pieces is, for a pose and a facing. One body
// in its own space (shape.ts), turned to the facing; order.ts says what is in
// front of what.
import type { LotlLayout, LotlPlacement, LotlPose } from "../../boss-tidelotl";
import { MURK } from "../../boss-tidelotl";
import { moved, mul, scaled, turned as spun, type Affine } from "../kit/affine";
import { clamp, lerp } from "../kit/color";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { add, vec, type Pt, type Vec } from "../kit/view";
import type { LotlOwnBody } from "../tidelotl/skeleton";
import { HOLDS, jointsOf } from "./arms";
import { HINGE } from "./crab";
import { frothOf } from "./froth";
import { DOME, domeWide } from "./dome";
import { FACING_US, MOUTH_HALF, mouthAt, type Eyes, type Mouth } from "./face";
import { laid } from "./lay";
import { muzzlesOf, type Bit, type KingAct } from "./motion";
import { MOAT } from "./moat";
import { orderOf, reachesAway, type Layer } from "./order";
import { FLUTTER, MAST_TALL } from "./props";
import { GOLD_DUST } from "./palette";
import {
  BACK,
  BROW,
  CLAW_SIZE,
  CLAW_VIEWS,
  CRAB,
  FACED,
  FORE,
  LEGS,
  MAST,
  PEARL_AT,
  SIDES,
  STUCK_AT,
  TOWER_AT,
  TOWER_HIDDEN,
  TOWER_TALL,
  UNIT,
  UPPER,
  footOf,
  limbViewOf,
  onSide,
  signOf,
  standsLower,
  turnedOut,
  viewOf,
  type LegName,
  type Side,
} from "./shape";
import { CASTLE_TEMPER } from "./temper";

/** Where it stands below the middle of the boss's spot, in the battle's pixels. */
export const FLOOR = 14;
/** How far its near feet reach below that. */
const FEET = 52;
/** How high a calm pose floats today: here it stands on the floor. */
const AT_REST = 20,
  /** What it bobs by without leaving the floor. */
  BOB = 3;
/** How far it can rise on its legs, in units: as far as they straighten. */
const TIPTOE = 3.4;

const MOUTH_OF: Record<LotlPose["mouth"], Mouth> = {
  smile: "smirk",
  smirk: "smirk",
  grin: "grin",
  open: "roar",
  roar: "roar",
  o: "o",
  wavy: "wavy",
  frown: "sad",
  pout: "sad",
  snarl: "snarl",
};
export type Ruin = "calm" | "angry" | "furious" | "dry" | "down";
/** What is left of its castle. */
export const ruinOf = (P: LotlPose, phase: number): Ruin =>
  P.beaten ? "down" : P.exposed > 0.5 ? "dry" : chapterOf(phase);
const chapterOf = (phase: number): Ruin =>
  phase > 2 ? "furious" : phase > 1 ? "angry" : "calm";
/** A tower that stands apart from its castle. */
export type TowerLook = "whole" | "stump" | "dry";
/** What its castle is drawn as, and its towers where those stand apart. */
const CASTLES: Record<
  Ruin,
  { drawn: string; towers?: Record<Side, TowerLook> }
> = {
  calm: { drawn: "calm", towers: { R: "whole", L: "whole" } },
  // Not the one behind its spade: the gap has to show.
  angry: { drawn: "calm", towers: { R: "stump", L: "whole" } },
  furious: { drawn: "furious" },
  dry: { drawn: "dry" },
  down: { drawn: "down" },
};
/** Its tower on a side. Dried out it has those its chapter left it: what the
 *  waves took does not come back. */
const towerOf = (ruin: Ruin, phase: number, side: Side) =>
  ruin === "dry"
    ? CASTLES[chapterOf(phase)].towers?.[side] === "whole"
      ? "dry"
      : undefined
    : CASTLES[ruin].towers?.[side];
/** The flag stands on its turret while there is one. */
const TURRET_UP: Partial<Record<Ruin, boolean>> = { calm: true, angry: true };
/** Shaken loose, its pearl hangs out of the wall. */
const LOOSE = vec(4, -17, 7);
/** Once beaten it lies on the floor before it. */
const DROPPED = vec(-46, 19, 116);

/** Standing still, for a pose nobody has settled (a guide's picture). */
const still = (P: LotlPose, phase: number): KingAct => ({
  hold: P.beaten
    ? HOLDS.beaten
    : P.exposed > 0.5
      ? HOLDS.limp
      : phase > 2
        ? HOLDS.threat
        : HOLDS.rest,
  bits: [],
  cannon: 0,
  whirl: 0,
  breath: 0,
  fallen: 1,
  dried: 1,
  dome: { size: 1, alpha: 0, patted: 0, burst: 0 },
  froth: phase > 2 && !P.beaten && P.exposed <= 0.5 ? frothOf(0, false) : [],
  step: () => ({ lift: 0, swing: 0 }),
});
const actIn = (P: LotlPose, phase: number) => P.king ?? still(P, phase);
/** The chapter before, whose castle is still coming down. */
const BEFORE: Partial<Record<Ruin, Ruin>> = { angry: "calm", furious: "angry" };
/** What is of sand: a gilded one's is gold dust. */
const SAND = /^(castle|tower|crumb)_?/;
/** How far a tower sinks into the sand as it goes (units). */
const SLUMPS = 34;
/** Foam that rides round with the moat, and the ring it rides on (px). */
const FOAM = 6,
  EDDY = { rx: MOAT.rx * 0.78, ry: MOAT.ry * 0.78 };

/** Where its limbs' joints are in a pose, for the checks of its anatomy. */
export function bonesOf(P: LotlPose, phase: number) {
  const { hold } = actIn(P, phase);
  return {
    R: jointsOf("R", hold.R.wrist),
    L: jointsOf("L", hold.L.wrist),
  };
}
const between2 = (a: Pt, b: Pt) => ({
  long: Math.hypot(b.x - a.x, b.y - a.y),
  turn: Math.atan2(b.y - a.y, b.x - a.x),
});

function layOut(
  P: LotlPose,
  facing: number,
  phase: number,
  wet: boolean,
): LotlLayout {
  const f = ((Math.round(facing) % 8) + 8) % 8,
    seen = FACED[f],
    { view, mirrored } = viewOf(f),
    face = view < FACING_US,
    ruin = ruinOf(P, phase),
    out: LotlPlacement[] = [],
    act = actIn(P, phase),
    /** How far its castle has gone from what it was `before`. */
    gone = ruin === "dry" ? act.dried : act.fallen,
    before =
      gone >= 1 ? undefined : ruin === "dry" ? chapterOf(phase) : BEFORE[ruin],
    /**
     * How level its feet stand: 0 in its moat, which lies as the battle's floor
     * does, 1 once it has slumped, beaten or stranded. Out of the water it is
     * drawn from its own height (a comic, the briefing, a raid's results).
     */
    level = !wet ? 1 : ruin === "dry" || ruin === "down" ? gone : 0,
    under = Math.min(0, P.h - AT_REST + BOB),
    rise = Math.min(
      TIPTOE,
      clamp((P.h - AT_REST - BOB) / 40) * TIPTOE + act.breath,
    ),
    /** A squash is of a shell, not of jelly. */
    soft = (k: number) => 1 + (k - 1) * 0.35,
    root = mul(
      mul(moved(0, FLOOR - under), spun(P.lean + P.brot * 0.4)),
      scaled(UNIT * soft(P.sx), UNIT * soft(P.sy)),
    );
  const put = (key: string, piece: string, m: Affine, alpha = 1) => {
    if (alpha <= 0) return;
    const p = laid(key, piece, mul(root, m), P.alpha * alpha);
    if (P.gilt && SAND.test(piece)) p.shade = GOLD_DUST;
    // At rest its feet stand in the moat; going under, the water closes over it.
    if (wet && P.sunk) {
      p.cut = FLOOR + lerp(FEET, 3, P.sunk);
      p.fade = MURK * P.sunk;
    }
    out.push(p);
  };
  /** The piece a gilded one has in this one's place. */
  const worn = (piece: string) => (P.gilt ? `${piece}_gilt` : piece);
  /** A point of the body on screen, in its units, risen on its legs. */
  const at = (p: Vec, up = rise): Pt => {
    const { x, y } = seen.at(p);
    return { x, y: y - up };
  };
  const on = (p: Vec, up?: number) => {
      const { x, y } = at(p, up);
      return moved(x, y);
    },
    flip = scaled(mirrored ? -1 : 1, 1);

  const { hold } = act,
    holding = P.beaten ? "truce" : phase > 2 ? undefined : "spade",
    /** How much of the spade it has just let go of is still in its claw. */
    lettingGo = ruin === "furious" ? 1 - act.fallen : 0;
  function arm(side: Side) {
    const { wrist: wanted, lean, gape } = hold[side],
      { shoulder, elbow, wrist } = jointsOf(side, wanted),
      s = signOf(side),
      [a, b, c] = [shoulder, elbow, wrist].map((p) => at(p)),
      half = (part: string, from: Pt, to: Pt, whole: number) => () => {
        const { long, turn } = between2(from, to),
          { name, short } = limbViewOf(long / whole),
          left = Math.abs(turn) > Math.PI / 2;
        put(
          `${part}${side}`,
          `${part}_${name}`,
          mul(
            mul(moved(from.x, from.y), spun(turn)),
            scaled(short, left ? -1 : 1),
          ),
        );
      };
    const claw = () => {
      const k = CLAW_SIZE[side],
        [ax, az] = turnedOut,
        up = seen.at(
          vec(s * ax * Math.sin(lean), Math.cos(lean), -az * Math.sin(lean)),
        ),
        // Its left claw is the mirror of its right one, seen from the mirror of here.
        v = side === "R" ? f : (8 - f) % 8,
        m = mul(
          mul(moved(c.x, c.y), spun(Math.atan2(up.x, -up.y))),
          scaled(-s * k, k),
        );
      if (side === "L" && holding) {
        put(
          "clawL",
          holding === "spade" ? worn(`spade_${v}`) : `truce_${v}`,
          m,
        );
        return;
      }
      const own = CLAW_VIEWS[v],
        hinge = own.at(HINGE),
        wide = Math.cos(own.yaw),
        thumb = () =>
          put(
            `thumb${side}`,
            `thumb_${v}`,
            mul(
              m,
              mul(moved(hinge.x, hinge.y), spun((gape - 0.57) * 0.42 * wide)),
            ),
          ),
        palm = () => put(`claw${side}`, `claw_${v}`, m);
      for (const part of wide > 0 ? [palm, thumb] : [thumb, palm]) part();
      if (side === "L") put("clawL-spade", worn(`spade_${v}`), m, lettingGo);
    };
    const run = [half("upper", a, b, UPPER), half("fore", b, c, FORE), claw];
    for (const part of reachesAway(view, mirrored, side) ? run.reverse() : run)
      part();
  }
  const tower = (side: Side) => {
      const state = towerOf(ruin, phase, side),
        was = before && towerOf(before, phase, side),
        v = side === "R" ? f : (8 - f) % 8;
      if (v === TOWER_HIDDEN) return;
      const stand = (key: string, state: string, sunk: number, alpha: number) =>
        put(
          key,
          `tower_${v}_${state}`,
          mul(
            on(add(onSide(TOWER_AT, side), vec(0, -sunk, 0))),
            scaled(
              -signOf(side) * (1 + 0.05 * act.cannon),
              TOWER_TALL[side] * (1 + 0.09 * act.cannon),
            ),
          ),
          alpha,
        );
      if (state) stand(`tower${side}`, state, 0, 1);
      if (was && was !== state)
        stand(
          `tower${side}-was`,
          was,
          ruin === "dry" ? 0 : SLUMPS * gone,
          1 - gone,
        );
    },
    /** Its bubble: one picture a side, as wide as it is round from here. */
    dome = (half: "far" | "near") => {
      const { size, alpha } = act.dome;
      put(
        `dome-${half}`,
        `dome_${half}`,
        mul(on(DOME.at), scaled((size * domeWide(seen)) / DOME.x, size)),
        alpha,
      );
    },
    fallingBit = ({ key, piece, at: p, size, turn, alpha }: Bit) =>
      put(key, piece, mul(mul(on(p, 0), spun(turn)), scaled(size)), alpha),
    /** Is it beyond the castle from here? */
    beyond = ({ at: p }: Bit) => seen.turn(add(p, BACK, -1)).z < -20,
    leg = (name: LegName, side: Side) => {
      const v = side === "R" ? f : (8 - f) % 8;
      if (LEGS[name].hidden.includes(v)) return;
      const { lift, swing } = act.step(name, side),
        lower = standsLower(FACED[v], onSide(footOf(name), "R"));
      put(
        `${name}${side}`,
        `${name}_${v}`,
        mul(
          mul(on(onSide(LEGS[name].hip, side), rise + lift), spun(swing)),
          // Its foot stays where it stands.
          scaled(
            -signOf(side),
            1 + (rise - lower * level) / (LEGS[name].hip.y + lower),
          ),
        ),
      );
    },
    pearlAt =
      ruin === "down"
        ? DROPPED
        : ruin === "dry"
          ? vec(
              PEARL_AT.x + LOOSE.x * gone,
              PEARL_AT.y + LOOSE.y * gone,
              PEARL_AT.z + LOOSE.z * gone,
            )
          : PEARL_AT,
    pearlSeen = face || ruin === "down",
    eyes: Eyes = P.expr,
    brow = seen.at(BROW),
    draw: Record<Layer, () => void> = {
      castle: () => {
        const { drawn } = CASTLES[ruin],
          was = before && CASTLES[before].drawn;
        put("castle", `castle_${view}_${drawn}`, mul(moved(0, -rise), flip));
        if (was && was !== drawn)
          put(
            "castle-was",
            `castle_${view}_${was}`,
            mul(moved(0, -rise), flip),
            1 - gone,
          );
      },
      towerL: () => tower("L"),
      towerR: () => tower("R"),
      pearl: () => {
        if (!pearlSeen || ruin === "down") return;
        put("pearl", worn(`pearl_${view}`), mul(on(pearlAt), flip));
      },
      cloth: () => {
        if (ruin === "down") return;
        const down =
            (TURRET_UP[ruin] ? 0 : 1) *
            (before && TURRET_UP[before] ? gone : 1),
          foot = add(MAST.whole, add(MAST.worn, MAST.whole, -1), down),
          lean = MAST.lean * down,
          tip = at(vec(foot.x + lean * MAST_TALL, foot.y + MAST_TALL, foot.z)),
          step = Math.floor(P.clock * 9) % FLUTTER;
        put("cloth", `cloth_${step}`, moved(tip.x, tip.y));
      },
      stuck: () => {
        if (ruin !== "down" && phase > 2)
          put("stuck", worn(`stuck_${f}`), on(STUCK_AT), act.fallen);
      },
      domeFar: () => dome("far"),
      domeNear: () => dome("near"),
      legL: () => leg("leg", "L"),
      legR: () => leg("leg", "R"),
      hindL: () => leg("hind", "L"),
      hindR: () => leg("hind", "R"),
      body: () => put("body", `body_${view}`, mul(on(CRAB.at), flip)),
      head: () =>
        put(
          "head",
          P.beaten
            ? `bucket_${view}`
            : face
              ? `head_${view}_${eyes}`
              : `head_${view}`,
          mul(moved(brow.x, brow.y - rise + P.hdy * 0.5), flip),
        ),
      mouth: () =>
        put(
          "mouth",
          `mouth_${view}_${P.beaten ? "sad" : MOUTH_OF[P.mouth]}`,
          mul(on(CRAB.at), flip),
        ),
      froth: () => {
        const mouth = mouthAt(view),
          shell = FACED[view].at(CRAB.at);
        act.froth.forEach(({ out, x, y, size, alpha }, i) =>
          put(
            `froth${i}`,
            "froth",
            mul(
              mul(
                on(CRAB.at),
                moved(
                  (mouth.x - shell.x + out * (MOUTH_HALF * mouth.narrow + x)) *
                    (mirrored ? -1 : 1),
                  mouth.y - shell.y - y,
                ),
              ),
              scaled(size),
            ),
            alpha * act.fallen,
          ),
        );
      },
      armL: () => arm("L"),
      armR: () => arm("R"),
    };
  if (wet)
    out.push(
      laid(
        "moat",
        `moat_${view}`,
        mul(moved(0, FLOOR), flip),
        P.alpha * (1 - (P.sunk ?? 0)),
      ),
    );
  else out.push(laid("shadow", "shadow", moved(0, FLOOR - 2), 0.85 * P.alpha));
  /** Foam carried round by the moat, its far half before the body is drawn. */
  const whirl = (near: boolean) => {
    if (!wet || act.whirl <= 0) return;
    for (let i = 0; i < FOAM; i++) {
      // The way its whirlpool turns (boss-skills/tidelotl/undertow.ts).
      const a = (i / FOAM) * Math.PI * 2 - P.clock * 3.4,
        [c, s] = [Math.cos(a), Math.sin(a)];
      if (s >= 0 !== near) continue;
      out.push(
        laid(
          `whirl${i}`,
          "eddy",
          mul(
            mul(
              moved(c * EDDY.rx, FLOOR + s * EDDY.ry),
              spun(Math.atan2(-c * EDDY.ry, s * EDDY.rx)),
            ),
            // Shorter where it runs away from us, as the floor is seen.
            scaled(Math.hypot(s, c * WORLD_ART.groundY), 1),
          ),
          act.whirl * P.alpha,
        ),
      );
    }
  };
  whirl(false);
  for (const bit of act.bits.filter(beyond)) fallingBit(bit);
  for (const layer of orderOf(view, mirrored)) draw[layer]();
  for (const bit of act.bits.filter((bit) => !beyond(bit))) fallingBit(bit);
  whirl(true);
  if (ruin === "down") put("pearl", worn("pearl_0"), on(pearlAt, 0));
  const spot = (p: Pt): Pt => {
    const [, , , , x, y] = mul(root, moved(p.x, p.y));
    return { x, y };
  };
  const head = spot({ x: brow.x, y: brow.y - rise - 26 });
  return {
    placements: out,
    head,
    top: spot(at(vec(0, 236, -20))),
    pearl: spot(at(pearlAt)),
    pearlVisible: pearlSeen,
    mouth: spot(at(vec(0, 45, 92))),
    muzzles: muzzlesOf(
      SIDES.filter((side) => CASTLES[ruin].towers?.[side] === "whole"),
      TOWER_TALL,
    ).map((p) => spot(at(p))),
    water:
      wet && P.h > -60
        ? { cx: 0, cy: FLOOR, rx: MOAT.rx * 0.8, ry: MOAT.ry * 0.8 }
        : undefined,
  };
}
export const CASTLE_BUILD: LotlOwnBody = {
  layOut,
  temper: CASTLE_TEMPER,
  steady: true,
  ownGold: true,
};
