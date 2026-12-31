// His skeleton: where each piece hangs on him in each view. Every joint is
// worked out from his solids (solids.ts), as the painters use it too.
import { earLaid, earRoot, farEar } from "../inkpurr/ear";
import { beadsFrom } from "../inkpurr/boil";
import type { InkBuild, InkPaw, InkSide } from "../inkpurr/skeleton";
import { comesOut } from "../kit/edge";
import { middleOf, rim } from "../kit/mass";
import { VIEWS, vec, type Pt } from "../kit/view";
import { eyesAt } from "./eyes";
import { mouthAt, whiskersAt } from "./muzzle";
import { HOVER, SIZE, facingUs, fromBehind, seated } from "./seat";
import {
  BOIL,
  EAR,
  MASSES,
  POSES,
  SHOULDER,
  onSide,
  pawAt,
  tailIn,
} from "./solids";
import { LID } from "./lid";
import { potTemper } from "./temper";
import { RIM } from "./vessel";

const SIDES: InkSide[] = ["L", "R"];
/** A place on his face (eyes.ts), in the battle's units. */
const ofFace = ({ x, y }: Pt): Pt => ({ x: x * SIZE, y: y * SIZE + HOVER });
/** The side of him nearer us, once he is turned. */
const nearSide = (view: number, side: InkSide) =>
  side === "R" && view > 0 && view < 4;

export const headOn = (view: number) => view === 0 || view === 4;
export const shoulderAt = (view: number, side: InkSide) =>
  seated(VIEWS[view], onSide(SHOULDER, side));
/** An arm behind his body in a view: the far one, and from the back whatever is held before him. */
export const armBehind = (view: number, pose: InkPaw, side: InkSide) =>
  view === 0
    ? false
    : fromBehind(view)
      ? !(view === 3 && side === "R" && (pose === "up" || pose === "slump"))
      : !nearSide(view, side);
/**
 * An ear stands behind the dome of his head, which covers its foot: solid,
 * line and all, however it swings. Only in profile is the near one before it,
 * well inside his outline.
 */
export const earBehind = (view: number, side: InkSide) =>
  view !== 2 || farEar(view, side);
export function earAt(view: number, side: InkSide): Pt {
  const { x, y } = earRoot(
    {
      root: vec(EAR.root.x * SIZE, EAR.root.y * SIZE, EAR.root.z * SIZE),
      tip: EAR.tip,
      half: EAR.half,
    },
    view,
    side,
  );
  return { x, y: y + HOVER };
}
export function whiskerAt(view: number, side: InkSide): Pt | undefined {
  const at = fromBehind(view)
    ? undefined
    : whiskersAt(view, side === "L" ? 1 : -1);
  return at && ofFace(at);
}
/** A joint a view doesn't show still needs a place. */
const HIDDEN: Pt = { x: 0, y: 0 };

/** The pot's foot, which it rocks and hops on; and its mouth, which he sways and squashes over. */
const BASE = seated(VIEWS[0], vec(0, 3, 58)).y,
  RIM_Y = seated(VIEWS[0], vec(0, RIM.y, 0)).y;
/** The break in the pot's front: always to us, wherever he looks. */
export const heartAt = (view: number) =>
  seated(VIEWS[view], facingUs(view, 0, 48, 90));

export const potBuild: InkBuild = {
  anchors: VIEWS.map((V, v) => {
    const { root, moon } = tailIn(v);
    return {
      shL: shoulderAt(v, "L"),
      shR: shoulderAt(v, "R"),
      tail: seated(V, root),
      tailEnd: seated(V, moon),
      tailZ: V.at(moon).z,
      moonZ: V.at(moon).z,
      base: { x: 0, y: BASE },
      core: heartAt(v),
    };
  }),
  pitch: [0, 0.72, 1, 0.72, 0],
  baseY: BASE,
  headY: seated(VIEWS[0], vec(0, 164, 12)).y,
  armSign: VIEWS.map((V, v) =>
    Object.fromEntries(
      SIDES.map((side) => [side, V.at(pawAt("up", side)).x < 0 ? 1 : -1]),
    ),
  ),
  armDepth: VIEWS.map((_, v) =>
    Object.fromEntries(
      SIDES.flatMap((side) =>
        POSES.map((pose) => [side + pose, armBehind(v, pose, side) ? -1 : 10]),
      ),
    ),
  ),
  armStates: () => 1,
  reach(view, side, pose) {
    const root = shoulderAt(view, side),
      paw = seated(VIEWS[view], pawAt(pose, side));
    return { x: paw.x - root.x, y: paw.y - root.y };
  },
  tuckedPaw: false,
  tailSign: VIEWS.map(() => 1),
  tailBehind: VIEWS.map((_, v) => !fromBehind(v)),
  moonScale: 1,
  moonJoin: { x: 0, y: 0 },
  eyeLine: ofFace(eyesAt(0)[0]).y,
  eyes: [0, 1, 2].map((v) => eyesAt(v).map(ofFace)),
  // His brow, for what only needs the way he looks: his curse leaves his moon.
  gem: [0, 1, 2].map((v) => {
    const eyes = eyesAt(v).map(ofFace);
    return {
      x: eyes.reduce((sum, e) => sum + e.x, 0) / eyes.length,
      y: eyes[0].y - 24,
    };
  }),
  mouth: [0, 1, 2].map((v) => ofFace(mouthAt(v))),
  past: VIEWS.map((V, v) => {
    if (!fromBehind(v)) return undefined;
    const edge = rim(MASSES, V),
      x = seated(V, vec(0, 0, 66)).x,
      out = (y: number) =>
        comesOut(edge, { x, y: seated(VIEWS[0], vec(0, y, 60)).y }, v);
    return { gem: out(186), mouth: out(147) };
  }),
  joints: [
    ...SIDES.map((side) => ({
      key: `ear${side}`,
      piece: (v: number) => `ear_${v}_${side}`,
      at: VIEWS.map((_, v) => earAt(v, side)),
      behind: VIEWS.map((_, v) => earBehind(v, side)),
      sway: side === "L" ? 0.16 : -0.16,
      give: 0.25,
      // Cross, not flat: his ears are most of what says cat.
      laid: VIEWS.map((_, v) => {
        const { turn, short } = earLaid(v, side);
        return { turn: turn * 0.6, short: short * 0.6 };
      }),
    })),
    ...SIDES.map((side) => ({
      key: `whisker${side}`,
      piece: (v: number) =>
        whiskerAt(v, side) ? `whisker_${v}_${side}` : null,
      at: VIEWS.map((_, v) => whiskerAt(v, side) ?? HIDDEN),
      behind: VIEWS.map(() => false),
      sway: side === "L" ? -0.1 : 0.1,
      give: -0.2,
      // Pulled back with his ears.
      laid: VIEWS.map(() => ({ turn: side === "L" ? -0.3 : 0.3, short: 0 })),
    })),
  ],
  runs: {
    hem: VIEWS.map(() => []),
    tail: VIEWS.map((V, v) => {
      const { drips, root } = tailIn(v),
        at = seated(V, drips),
        from = seated(V, root);
      return { x: at.x - from.x, y: at.y - from.y };
    }),
    tailLands: VIEWS.map((V, v) => seated(V, tailIn(v).lands).y - HOVER),
    paw: { x: 0, y: 14 },
  },
  temper: potTemper(
    VIEWS.map((V) => middleOf(MASSES, V)),
    beadsFrom(MASSES, BOIL),
  ),
  evenInk: true,
  castsFrom: "moon",
  vessel: {
    piece: (view, phase) => `pot_${view}_${phase}`,
    front: (view, phase) => `front_${view}_${phase}`,
    rimY: RIM_Y,
    tailWay: VIEWS.map((_, v) => tailIn(v).way),
    lid: {
      piece: (view) => `lid_${view}`,
      worn: VIEWS.map((V) => seated(V, LID.at)),
      shut: VIEWS.map((V) => seated(V, vec(0, RIM.y + 6, 0))),
      shutSize: 1.22,
      // Its tilt as a view shows it, taken back.
      level: VIEWS.map(
        (V) => -(LID.roll * Math.cos(V.yaw) - LID.back * Math.sin(V.yaw)),
      ),
      overEars: VIEWS.map((_, v) => v === 0 || v === 4),
    },
  },
  spread: 0.55,
};
