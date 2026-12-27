// Where each piece hangs in each view. Its joints are today's, so the heart,
// the shell and the head are where the battle knows them.
import type { PrismellPose } from "../../boss-prismell";
import { ATT } from "../../boss-prismell-paint";
import { clamp, lerp, smooth } from "../kit/color";
import { VIEWS, type Pt } from "../kit/view";
import { BUILD as TODAYS } from "../prismell/build";
import { HEAD_LEVEL, HEAD_VIEWS, JOINTS } from "../prismell/shape";
import type { HeadPart, PrismellBuild, ShellPart } from "../prismell/skeleton";
import { eyeOn } from "./eyes";
import { mouthAt } from "./mouth";
import { AT_EASE, DISCO_TEMPER } from "./moves";
import { shadesAt } from "./shades";
import { BALL, eyeOf, rootOf, SIDES, type Side } from "./solids";
import { FACES, fromBehind } from "./views";

const turnedBy = ({ x, y }: Pt, a: number): Pt => ({
  x: x * Math.cos(a) - y * Math.sin(a),
  y: x * Math.sin(a) + y * Math.cos(a),
});
const plus = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
const minus = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
const toward = (a: Pt, b: Pt, t: number): Pt => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
});
export const rootIn = (view: number, side: Side): Pt =>
  HEAD_VIEWS[view].at(rootOf(side));
export const eyeIn = (view: number, side: Side): Pt =>
  HEAD_VIEWS[view].at(eyeOf(side));

/** Beaten, it draws its stalks in: how small they are when they are gone. */
const DRAWN_IN = 0.15;
const heat = (phase: number) => (phase === 3 ? "hot" : "cool");

function onHead(view: number, P: PrismellPose, phase: number): HeadPart[] {
  const m = P.disco ?? AT_EASE,
    size = lerp(1, DRAWN_IN, P.tuck) * (1 - m.drawn),
    behind = fromBehind(view);
  const tipOf = (side: Side) => {
    const root = rootIn(view, side);
    const reach = turnedBy(minus(eyeIn(view, side), root), m.stalks[side]);
    return plus(root, { x: reach.x * size, y: reach.y * size });
  };
  const stalk = (side: Side, z: number): HeadPart[] => {
    const root = rootIn(view, side),
      tip = tipOf(side),
      rot = m.stalks[side],
      parts: HeadPart[] = [
        {
          key: `stalk${side}`,
          piece: `stalk${P.tuck > 0.5 ? "D" : ""}_${view}_${side}`,
          x: root.x,
          y: root.y,
          size,
          z,
          rot,
        },
      ];
    if (eyeOn(view, side))
      parts.push({
        key: `eye${side}`,
        piece: `eye_${view}_${side}_${P.look}`,
        x: tip.x,
        y: tip.y,
        size,
        z: z + 0.02,
        rot,
      });
    return parts;
  };
  const shades = (which: "near" | "far", z: number): HeadPart[] => {
    // Beaten, they come off its eyes and stay behind on the ball (onShell).
    if (P.tuck > 0) return [];
    const [a, b] = [tipOf(-1), tipOf(1)],
      rest = toward(eyeIn(view, -1), eyeIn(view, 1), 0.5),
      moved = minus(toward(a, b, 0.5), rest),
      at = toward(shadesAt(view, "low"), shadesAt(view, "up"), m.shades);
    return [
      {
        key: `sunglasses-${which}`,
        piece: `sunglasses_${view}_${which}_${heat(phase)}`,
        x: at.x + moved.x,
        y: at.y + moved.y,
        z,
        rot: (m.stalks[1] + m.stalks[-1]) / 2 + m.askew,
      },
    ];
  };
  // From behind, the glasses are on the far side of its eyes.
  return behind
    ? [
        ...shades("far", -0.8),
        ...shades("near", -0.75),
        ...stalk(1, -0.6),
        ...stalk(-1, -0.5),
      ]
    : [
        ...stalk(1, -0.8),
        ...shades("far", -0.7),
        ...stalk(-1, -0.6),
        ...shades("near", 0.6),
      ];
}

/** Where the glasses come to rest on the ball, and how they lie there. */
const LEFT_ON = { x: 5, y: 4, rot: -0.14 };
/** How far they hop on the way down. */
const HOP = 14;
/**
 * They slide down it in plain sight, turning their face to us: one pair, seen
 * from each side in turn. From behind they turn while still up over the ball.
 */
function fallen(view: number, P: PrismellPose, phase: number): ShellPart[] {
  if (P.tuck <= 0) return [];
  const t = P.tuck,
    behind = fromBehind(view),
    head = { x: VIEWS[view].at(JOINTS.head).x, y: HEAD_LEVEL },
    from = minus(
      plus(head, shadesAt(view, "low")),
      VIEWS[view].at(JOINTS.shell),
    ),
    slid = behind ? smooth(0.3, 0.95, t) : smooth(0, 0.9, t),
    at = toward(from, LEFT_ON, slid),
    turned = behind ? smooth(0.02, 0.4, t) : smooth(0.2, 0.9, t),
    drawn = Math.round(view * (1 - turned));
  return (["far", "near"] as const).map((which) => ({
    key: `fallen-${which}`,
    piece: `sunglasses_${drawn}_${which}_${heat(phase)}`,
    alpha: 1,
    x: at.x,
    y: at.y - HOP * Math.sin(Math.PI * clamp(t)),
    rot: LEFT_ON.rot * slid,
    over: !fromBehind(drawn),
    own: true,
    undimmed: true,
  }));
}

/** The mirrors that lift off with its halo: round the ball, from its middle. */
const LOOSE = 7;
function loose({ disco: m = AT_EASE, t, motion }: PrismellPose): ShellPart[] {
  if (m.loose <= 0) return [];
  return Array.from({ length: LOOSE }, (_, i) => {
    const a = ((i + 0.5) / LOOSE) * Math.PI * 1.5 - Math.PI * 1.25,
      out = BALL.r + 4 + 20 * m.risen + 4 * Math.sin(i * 2.4 + t * 2 * motion);
    return {
      key: `loose${i}`,
      piece: `loose_${i % 3}`,
      alpha: m.loose,
      x: Math.cos(a) * out,
      y: -BALL.at.y + Math.sin(a) * out - 6 * m.risen,
      rot: i * 1.3 + (m.risen * 1.6 + t * 0.6 * motion) * (i % 2 ? 1 : -1),
      own: true,
    };
  });
}

export const BUILD: PrismellBuild = {
  ...TODAYS,
  at: TODAYS.at.map((at, view) => ({
    ...at,
    ants: [],
    glints: ATT[view].glints,
  })),
  headR: 38,
  eyes: FACES.map((view) =>
    SIDES.flatMap((side) => {
      const eye = eyeOn(view, side);
      return eye ? [plus(eyeIn(view, side), eye.at)] : [];
    }),
  ),
  mouth: FACES.map((view) => {
    const { x, y } = mouthAt(view);
    return { x, y };
  }),
  /** Dizzy stars go round its eyes, not its chin. */
  stars: VIEWS.map((_, view) => toward(eyeIn(view, 1), eyeIn(view, -1), 0.5)),
  // Round the ball, which sits a little lower than the shell did.
  ring: { y: -BALL.at.y, across: BALL.r + 6, up: BALL.r + 7 },
  onHead,
  onShell: (view, P, phase) => [
    ...TODAYS.onShell!(view, P, phase).map((part) =>
      part.key === "seams" && phase === 3 && P.disco?.plain
        ? { ...part, alpha: part.alpha * (1 - (P.turned ?? 1)) }
        : part,
    ),
    {
      key: "aimed",
      piece: `clear_${view}`,
      alpha: P.disco?.aimed ?? 0,
      own: true,
    },
    ...loose(P),
    ...fallen(view, P, phase),
  ],
  temper: DISCO_TEMPER,
};
