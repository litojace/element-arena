import { CHAMPION_OUTLINE } from "../../art-outline";
import { unframed } from "../frame";
import { dot, flat, group, line, swelling, type Pt } from "../kit";
import type { Layers, Redesign, RedesignView, Sleeve } from "../registry";
import { RAISED_FROM } from "./joints";
import { RAISED_ARMHOLE, raisedSleeve, stitched } from "./sleeve";
import { shoulderTone, type Fur, type Kit } from "./soft";

/**
 * A paw raised in a cheer, a wave or a throw. At rest the soft champions fold
 * their arms on their bellies, and a folded arm that turns outward lets its
 * paw hang; so a raised arm has its own drawing, straight, the paw open. The
 * rig changes over by the arm's angle (rig-limbs.ts, `reachLimbs`).
 *
 * Drawn from the shoulder at (0, 0) down to the toes.
 */
const WHOLE: ArmEdge = { from: "M4 -7Q10 -3 8.6 6", to: "-8.6 6Q-10 -3 -4 -7" };
/** From one end of that line to the other, over the top of a shoulder that lies
 *  on no torso: as both ends were heading. */
const OVER_ITS_TOP = "Q0 -9.7 4 -7";
/** An arm's line: down its upper side, round the paw and back to the root. */
interface ArmEdge {
  from: string;
  to: string;
  /** The bow of each side into the wrist. */
  bows?: readonly [upper: string, under: string];
}
/** That line on an arm `longer` than the shared build's. */
const edgeOf = (
  { from, to, bows = ["7.8 12", "-7.8 12"] }: ArmEdge,
  longer = 0,
) => {
  const y = (at: number) => round(at + longer),
    bow = (at: string) => {
      const [x, height] = at.split(" ").map(Number);
      return `${x} ${round(height + longer / 2)}`;
    };
  return (
    `${from}Q${bow(bows[0])} 9.4 ${y(17)}Q13.6 ${y(22)} 12.4 ${y(28)}Q10.6 ${y(33.4)} 6 ${y(31.6)}` +
    `Q4 ${y(37)} 0 ${y(36.8)}Q-4 ${y(37)} -6 ${y(31.6)}Q-10.6 ${y(33.4)} -12.4 ${y(28)}Q-13.6 ${y(22)} -9.4 ${y(17)}Q${bow(bows[1])} ${to}`
  );
};
const round = (n: number) => +n.toFixed(2);
/** How an arm leaves the body: its line, and what swells out of its ends. */
interface Shoulder {
  edge: ArmEdge;
  swells: readonly (readonly Pt[])[];
}
/** In profile the shoulder is open, as at rest (arm-shape.ts, `open`). */
const OPEN: Shoulder = {
  edge: { from: "M8.6 6", to: "-8.6 6" },
  swells: [1, -1].map((way) =>
    (
      [
        [8.3, 8.6],
        [8.6, 6],
        [9, 3],
        [8.9, 0],
        [7.8, -2.8],
      ] as const
    ).map(([x, y]): Pt => [x * way, y]),
  ),
};
/**
 * The same for an arm that strikes out from under a ruff or a scarf
 * (Redesign.strikeOut). The cloth hides its upper side; the line along its
 * underside runs back under that to the middle of the body, where the shoulder
 * is at rest, or the paw would seem to grow out of the chest.
 */
const TUCKED: Shoulder = {
  edge: { ...OPEN.edge, from: "M8.4 7", bows: ["8.4 12", "-7.8 12"] },
  swells: [
    [
      [8.5, 9.6],
      [8.4, 7],
      [7.8, 2.6],
      [6.6, -2],
      [4.6, -6.4],
    ],
    OPEN.swells[1],
  ],
};
/**
 * From the front and from behind the raised arm lies over the torso and turns
 * from down the side to over the head. The line along its upper side comes
 * over the shoulder from the neck; the one along its underside begins at the
 * armpit, from nothing, where the torso's own line ends under the arm. Between
 * the two there is no line: the fur runs on (the owner, 1 Jan).
 */
const OVER: Shoulder = {
  edge: { ...OPEN.edge, to: "-8.2 8", bows: ["7.8 12", "-8 11.5"] },
  swells: [
    [
      [8.3, 8.6],
      [8.6, 6],
      [8.9, 2.8],
      [8.7, -0.2],
      [7.7, -2.9],
    ],
    [
      [-8.1, 10.4],
      [-8.2, 8],
      [-8.4, 5.4],
      [-8.6, 2.6],
      [-8.8, -0.4],
    ],
  ],
};
/** The same for an arm with a line round its shoulder (RaisedArm.lined): both
 *  lines run in as far as that did, and only their ends thin out. */
const OVER_LINED: Shoulder = {
  edge: { from: "M7.6 -2.2Q9.1 1.8 8.6 6", to: "-8.6 6Q-9.1 1.8 -7.6 -2.2" },
  swells: [1, -1].map((way) =>
    (
      [
        [8.4, 0.2],
        [7.6, -2.2],
        [6.7, -4],
        [5.6, -5.6],
        [4.2, -7],
      ] as const
    ).map(([x, y]): Pt => [x * way, y]),
  ),
};
/** Where a band goes round the wrist, from the shoulder. */
export const RAISED_WRIST = 15.5;
/** Three digging claws at the ends of the toes, short and round. */
export const RAISED_NAILS = "M-8.6 31v3.6M0 35.4v3.6M8.6 31v3.6";

/**
 * Where the skins' small held things go (ArmSeat): between the paws folded on
 * the belly, and up on the open palm. A raised arm turns about this far, so
 * what it holds is turned back as much.
 */
export const IN_PAWS: NonNullable<Redesign["armSeat"]> = {
  down: { rest: [100, 150], raised: [113.8, 156], turn: 95 },
  left: { rest: [78, 146], raised: [90, 151], turn: -90 },
};

/**
 * How a hugged thing lies on that palm, off the seat's middle once the arm is
 * up: in toward the wrist and up, so that the paw shows under it. The near paw
 * in profile shows its back, and the thing behind it stands out above.
 */
const LIES = { down: { inward: 4, up: 6 }, left: { inward: 1, up: 13 } };
/** Both, for the rigs, which keep what has an up upright on that palm
 *  (animation/hugged-pose.ts). */
export const HUG = {
  down: { seat: IN_PAWS.down!, lies: LIES.down },
  left: { seat: IN_PAWS.left!, lies: LIES.left },
};
/**
 * A thing drawn between the resting paws, in the body's art units, as it lies
 * on the open palm of the raised arm that has it (the viewer's left one from
 * the front, the near one in profile): upright once that arm is up. What is
 * larger than the paw is lifted from the front, or it would hide the paw.
 */
export function onPalm(view: "down" | "left", art: string, lift = 0) {
  const { rest, raised, turn } = IN_PAWS[view]!,
    out = view === "down" ? -1 : 1,
    [x, y] = unframed(rest),
    [px, py] = unframed(raised),
    { inward, up } = LIES[view];
  return group(
    art,
    `translate(${round(100 + (px - 100) * out)} ${round(py)}) rotate(${turn * out}) translate(${round(inward - x)} ${round(-y - up - (view === "down" ? lift : 0))})`,
  );
}

/**
 * Where the root fades in, over the torso: across the arm a little as well, so
 * its upper side, which can lie past the torso, is solid up to the neck.
 */
const ROOT_FADES = [-2, -4.3, 0.1, 0.2] as const;
/** The same for a lined arm, whose shoulder is out at the torso's edge. */
const LINED_FADES = [0, -7, 0, -4.6] as const;
/** The arm's own light over the color of its shoulder, out to the paw. */
const lightFrom = (k: Kit, fur: Fur, longer: number) =>
  flat(
    `M-20 -14H20V${44 + longer}H-20Z`,
    k.linear(
      "raisedLight",
      [0, 0, 0, 36 + longer],
      [
        [0, fur.coat, 0],
        [0.5, fur.coat, 1],
        [1, fur.lit, 1],
      ],
    ),
  );

interface RaisedArm {
  fur: Fur;
  /** The body's, for an arm that darkens to its paw: its shoulder is that. */
  body?: Fur;
  /** The soft pad in the palm; none where long claws fold over it. */
  pad?: string;
  /** Worn or grown on the arm, in its own space: the shoulder at (0, 0). */
  worn?: string;
  /** A costume's sleeve, under what is worn on it. */
  sleeve?: Sleeve | null;
  /** Bare, out of a garment of this cloth (RedesignContext.sleeveless). */
  sleeveless?: string | null;
  /** Behind the paw: claws. */
  under?: string;
  /** The shoulder from the front, on the viewer's right, and in profile. */
  shoulder?: {
    front: readonly [number, number];
    side: readonly [number, number];
  };
  /** How big, beside the shared build's. */
  size?: number;
  /** How much longer than the shared build's (Redesign.raisedLonger). */
  longer?: number;
  /**
   * Its shoulder has a line in profile too: Sunbara's, whose arms the owner
   * approved as they are.
   */
  lined?: boolean;
  /** It strikes out from under a ruff or a scarf (Redesign.strikeOut). */
  tucked?: boolean;
  /** It lies across the body instead (RedesignContext.across). */
  across?: boolean;
}
/** In profile the resting paw lies forward: the raised arm starts from there. */
const SIDE_TURN = 38;

/** Both arms as they look raised, for one view. */
export function raisedArms(
  k: Kit,
  dir: RedesignView,
  {
    fur,
    body = fur,
    pad,
    worn = "",
    sleeve,
    sleeveless,
    under = "",
    shoulder = RAISED_FROM,
    size = 1,
    longer = 0,
    lined = false,
    tucked = false,
    across = false,
  }: RaisedArm,
): Layers {
  const root = body.coat,
    isOver = dir !== "left",
    isOpen = !across && (!lined || isOver);
  // Out of a garment it is whole up to the armhole: only on its own body does
  // its root fade out.
  const melts = isOpen && !sleeveless;
  const coat =
    melts && isOver
      ? k.linear("raised", lined ? LINED_FADES : ROOT_FADES, [
          [0, shoulderTone(body), 0],
          [1, shoulderTone(body), 1],
        ])
      : k.linear(
          "raised",
          [0, -8, 0, 36 + longer],
          melts
            ? [
                [0.1, root, 0],
                [0.45, root, 1],
                ...(root === fur.coat ? [] : ([[0.62, fur.coat, 1]] as const)),
                [1, fur.lit, 1],
              ]
            : [
                [0, root === fur.coat ? fur.mid : root],
                [0.55, fur.coat],
                [1, fur.lit],
              ],
        );
  // Over the torso, the light begins past the shoulder.
  const light = melts && isOver ? lightFrom(k, fur, longer) : "";
  // The palm faces the viewer from the front only.
  const palm =
    dir !== "down" || !pad
      ? ""
      : dot(0, 25.4, 4.8, 3.9, pad, 0.95) +
        dot(-6.6, 19.6, 1.9, 2.1, pad, 0.95) +
        dot(6.6, 19.6, 1.9, 2.1, pad, 0.95);
  const over = lined ? OVER_LINED : OVER,
    opening = isOver ? over : tucked ? TUCKED : OPEN;
  // Under a sleeve there is only the paw: no fur shows at the shoulder.
  const shape =
    edgeOf(sleeve ? OPEN.edge : WHOLE, longer) +
    (across && !sleeve ? OVER_ITS_TOP : "");
  const arm =
    under +
    k.form(
      `${shape}Z`,
      coat,
      light +
        palm +
        line(
          `M-5 ${31.4 + longer}v-2.8M5 ${31.4 + longer}v-2.8`,
          fur.ink,
          1.7,
          0.55,
        ),
      { outline: isOpen && !sleeve ? edgeOf(opening.edge, longer) : shape },
    ) +
    (isOpen && !sleeve
      ? opening.swells
          .map((run) => flat(swelling(run, CHAMPION_OUTLINE), fur.ink))
          .join("")
      : "") +
    (sleeve ? raisedSleeve(k, sleeve) : "") +
    (isOpen && sleeveless ? stitched(sleeveless, RAISED_ARMHOLE.bare) : "") +
    worn;
  const [x, y] = shoulder.front;
  if (dir === "left")
    return {
      armR: group(
        arm,
        `translate(${shoulder.side.join(" ")}) rotate(${SIDE_TURN}) scale(${size})`,
      ),
    };
  return {
    armL: group(arm, `translate(${200 - x} ${y}) scale(${-size} ${size})`),
    armR: group(arm, `translate(${x} ${y}) scale(${size})`),
  };
}
