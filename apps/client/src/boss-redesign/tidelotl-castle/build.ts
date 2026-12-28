// Where each of the crab king's pieces is, for a pose and a facing. One body
// in its own space (shape.ts), turned to the facing; order.ts says what is in
// front of what.
import type { LotlLayout, LotlPlacement, LotlPose } from "../../boss-tidelotl";
import { MURK } from "../../boss-tidelotl";
import { moved, mul, scaled, turned as spun, type Affine } from "../kit/affine";
import { clamp, lerp } from "../kit/color";
import { vec, type Pt, type Vec } from "../kit/view";
import type { LotlOwnBody } from "../tidelotl/skeleton";
import { HOLDS, between, jointsOf, type Held, type Hold } from "./arms";
import { HINGE } from "./crab";
import { FACING_US, type Eyes, type Mouth } from "./face";
import { laid } from "./lay";
import { orderOf, reachesAway, type Layer } from "./order";
import { FLUTTER, MAST_TALL } from "./props";
import {
  BROW,
  CLAW_SIZE,
  CLAW_VIEWS,
  CRAB,
  FACED,
  FORE,
  LEGS,
  MAST,
  PEARL_AT,
  STUCK_AT,
  TOWER_AT,
  TOWER_HIDDEN,
  TOWER_TALL,
  UNIT,
  UPPER,
  limbViewOf,
  onSide,
  signOf,
  turnedOut,
  viewOf,
  type LegName,
  type Side,
} from "./shape";
import { CASTLE_TEMPER } from "./temper";

/** Where it stands below the middle of the boss's spot, in the battle's pixels. */
export const FLOOR = 14;
/** How far its near feet reach below that. */
const FEET = 26;
/** How high a calm pose floats today: here it stands on the floor. */
const AT_REST = 20;
/** How far it can rise on its legs, in units. */
const TIPTOE = 12;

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
  P.beaten
    ? "down"
    : P.exposed > 0.5
      ? "dry"
      : phase > 2
        ? "furious"
        : phase > 1
          ? "angry"
          : "calm";
/** What its castle is drawn as, and its towers where those stand apart. */
const CASTLES: Record<
  Ruin,
  { drawn: string; towers?: Record<Side, "whole" | "stump"> }
> = {
  calm: { drawn: "calm", towers: { R: "whole", L: "whole" } },
  // Not the one behind its spade: the gap has to show.
  angry: { drawn: "calm", towers: { R: "stump", L: "whole" } },
  furious: { drawn: "furious" },
  dry: { drawn: "dry" },
  down: { drawn: "down" },
};
/** The flag stands on its turret while there is one. */
const TURRET_UP: Partial<Record<Ruin, boolean>> = { calm: true, angry: true };
/** Shaken loose, its pearl hangs out of the wall. */
const LOOSE = vec(4, -17, 7);
/** Once beaten it lies on the floor before it. */
const DROPPED = vec(-46, 19, 116);

function holdOf(P: LotlPose, phase: number): Hold {
  if (P.beaten) return HOLDS.beaten;
  const rest = phase > 2 ? HOLDS.threat : HOLDS.rest,
    up = P.legF === "up" ? clamp((P.h - 30) / 20) : 0,
    limp = clamp(P.exposed);
  const at = (side: Side): Held =>
    between(
      between(rest[side], HOLDS.beat[side], Math.max(up, clamp(P.puff))),
      HOLDS.limp[side],
      limp,
    );
  return { R: at("R"), L: at("L") };
}
/** Where its limbs' joints are in a pose, for the checks of its anatomy. */
export function bonesOf(P: LotlPose, phase: number) {
  const hold = holdOf(P, phase);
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
    under = Math.min(0, P.h - AT_REST),
    rise = clamp((P.h - AT_REST) / 40) * TIPTOE,
    /** A squash is of a shell, not of jelly. */
    soft = (k: number) => 1 + (k - 1) * 0.35,
    root = mul(
      mul(moved(0, FLOOR - under), spun(P.lean + P.brot * 0.4)),
      scaled(UNIT * soft(P.sx), UNIT * soft(P.sy)),
    );
  const put = (key: string, piece: string, m: Affine) => {
    const p = laid(key, piece, mul(root, m), P.alpha);
    // At rest its feet stand in the moat; going under, the water closes over it.
    if (wet && P.sunk) {
      p.cut = FLOOR + lerp(FEET, 3, P.sunk);
      p.fade = MURK * P.sunk;
    }
    out.push(p);
  };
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

  const hold = holdOf(P, phase),
    holding = P.beaten ? "truce" : phase > 2 ? undefined : "spade";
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
        put("clawL", `${holding}_${v}`, m);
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
    };
    const run = [half("upper", a, b, UPPER), half("fore", b, c, FORE), claw];
    for (const part of reachesAway(view, mirrored, side) ? run.reverse() : run)
      part();
  }
  const tower = (side: Side) => {
      const state = CASTLES[ruin].towers?.[side];
      if (!state) return;
      const v = side === "R" ? f : (8 - f) % 8;
      if (v === TOWER_HIDDEN) return;
      put(
        `tower${side}`,
        `tower_${v}_${state}`,
        mul(
          on(onSide(TOWER_AT, side)),
          scaled(-signOf(side), TOWER_TALL[side]),
        ),
      );
    },
    leg = (name: LegName, side: Side) => {
      const v = side === "R" ? f : (8 - f) % 8;
      if (LEGS[name].hidden.includes(v)) return;
      put(
        `${name}${side}`,
        `${name}_${v}`,
        mul(on(onSide(LEGS[name].hip, side), rise), scaled(-signOf(side), 1)),
      );
    },
    pearlAt =
      ruin === "down"
        ? DROPPED
        : ruin === "dry"
          ? vec(
              PEARL_AT.x + LOOSE.x,
              PEARL_AT.y + LOOSE.y,
              PEARL_AT.z + LOOSE.z,
            )
          : PEARL_AT,
    pearlSeen = face || ruin === "down",
    eyes: Eyes = P.expr,
    brow = seen.at(BROW),
    draw: Record<Layer, () => void> = {
      castle: () =>
        put(
          "castle",
          `castle_${view}_${CASTLES[ruin].drawn}`,
          mul(moved(0, -rise), flip),
        ),
      towerL: () => tower("L"),
      towerR: () => tower("R"),
      pearl: () => {
        if (!pearlSeen || ruin === "down") return;
        put("pearl", `pearl_${view}`, mul(on(pearlAt), flip));
      },
      cloth: () => {
        if (ruin === "down") return;
        const foot = TURRET_UP[ruin] ? MAST.whole : MAST.worn,
          lean = TURRET_UP[ruin] ? 0 : MAST.lean,
          tip = at(vec(foot.x + lean * MAST_TALL, foot.y + MAST_TALL, foot.z)),
          step = Math.floor(P.clock * 9) % FLUTTER;
        put("cloth", `cloth_${step}`, moved(tip.x, tip.y));
      },
      stuck: () => {
        if (ruin === "furious") put("stuck", `stuck_${f}`, on(STUCK_AT));
      },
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
  for (const layer of orderOf(view, mirrored)) draw[layer]();
  if (ruin === "down") put("pearl", "pearl_0", on(pearlAt, 0));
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
    gillTip: head,
    water: wet && P.h > -60 ? { cx: 0, cy: FLOOR, rx: 100, ry: 27 } : undefined,
  };
}
export const CASTLE_BUILD: LotlOwnBody = { layOut, temper: CASTLE_TEMPER };
