/**
 * Arms of a 2.0 champion posed as a picture needs them, drawn by the game's
 * own hand, with the champion's colors, the sleeve of its costume and its own
 * bracelet: bent along another spine (champion-redesign/plush/arm-rest.ts),
 * or raised in the air (raised-arm.ts).
 */
import type { CharacterId } from "../../packages/shared/src/index";
import {
  creatureSvg,
  proportioned,
} from "../../apps/client/src/creature-design";
import { REAR_ARMS_MIRRORED } from "../../apps/client/src/creature-profile";
import {
  redesignOf,
  useRedesign,
  type Layers,
  type Redesign,
} from "../../apps/client/src/champion-redesign/registry";
import {
  alongSpine,
  definitions,
  ribbon,
} from "../../apps/client/src/champion-redesign/kit";
import {
  restingArm,
  wristOf,
  type RestingArm,
} from "../../apps/client/src/champion-redesign/plush/arm-rest";
import { furOf } from "../../apps/client/src/champion-redesign/plush/base";

/**
 * An arm from its shoulder to its paw, drawn as on the viewer's right. The
 * game hangs it from under the torso; from `over` on (0 the shoulder, 1 the
 * paw's end; clear of the body's side) it comes round in front of the chest.
 */
export type Bend = Pick<RestingArm, "spine" | "wrist"> & { over: number };
/** An arm up in the air: how far it turns up from hanging down (degrees), and its length. */
export type Raise = { up: number; length: number };
/** Which arms are posed, by the side of the picture they are on. */
export type BentArms = Partial<Record<"left" | "right", Bend | Raise>>;
type ArmLayer = "armL" | "armR";
type View = "down" | "up";

const mirrored = ({ spine, ...rest }: Bend): Bend => ({
  ...rest,
  spine: spine.map(([x, y, half]) => [200 - x, y, half] as const),
});

/** The layer an arm on one side of the picture is drawn on. */
export function armLayer(
  id: CharacterId,
  view: View,
  side: "left" | "right",
): ArmLayer {
  const turned = view === "up" && REAR_ARMS_MIRRORED.has(id);
  return (side === "left") === turned ? "armR" : "armL";
}

/** The palm of a raised arm, below its shoulder (raised-arm.ts). */
const PALM = 25.4;
const isRaise = (arm: Bend | Raise): arm is Raise => "up" in arm;
/** Whether a champion has arms to raise: wings, sleeves and tentacles don't. */
export const canRaise = (id: CharacterId) =>
  !!redesignOf(id)?.raisedArms?.length;

/** How far in towards the neck a raised shoulder sits, so that the head and the torso hide its root. */
const TUCKED_IN = 3;
/** The shoulder a champion's raised arm turns on. */
function shoulderOf(id: CharacterId) {
  const joint = redesignOf(id)?.pivots?.down?.armR;
  if (!joint)
    throw new Error(`store art: ${id} has no shoulder to raise an arm on`);
  return { x: joint[0], y: joint[1] };
}

/** Where the paw is, in the finished picture's art units. */
export function pawOf(
  id: CharacterId,
  arm: Bend | Raise,
  side: "left" | "right",
) {
  let [x, y]: readonly number[] = [0, 0];
  if (isRaise(arm)) {
    const shoulder = shoulderOf(id);
    const a = (arm.up * Math.PI) / 180;
    x = shoulder.x - TUCKED_IN + PALM * arm.length * Math.sin(a);
    y = shoulder.y + PALM * arm.length * Math.cos(a);
  } else [x, y] = arm.spine[arm.spine.length - 1];
  const [px, py] = proportioned("armR", side === "left" ? 200 - x : x, y);
  return { x: px, y: py };
}

/** Room round that part for its line and what it wears. */
const EDGE = 4;
/** That part of an arm: from where it comes round the body's side to the paw. */
function beforeChest(id: string, art: string, { spine, over }: Bend) {
  const part = alongSpine(spine, 13, [over, 1]).map(
    ({ x, y, half }) => [x, y, half + EDGE] as const,
  );
  const tip = alongSpine(spine, 1, [1, 1])[0];
  // On past the paw's round end, which the arm's own outline closes.
  const past = [
    tip.x + tip.dx * (tip.half + EDGE),
    tip.y + tip.dy * (tip.half + EDGE),
    tip.half + EDGE,
  ] as const;
  // A mask, not a clip: a clip cuts stroke by stroke, and the fur shows
  // through the arm's line where the cut crosses it.
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><path d="${ribbon([...part, past])}" fill="#fff" stroke="none"/></mask><g mask="url(#${id})">${art}</g>`;
}

/** What an arm wears at its wrist: one group placed there, drawn last (Cindrake's bracer). */
const WORN =
  /<g transform="translate\([^)]*\) rotate\([^)]*\)">(?:(?!<g[\s>]|<\/g>)[\s\S])*<\/g>$/;
const wornAt = (layer: string, bend: Bend) => {
  const worn = WORN.exec(layer)?.[0];
  if (!worn) return "";
  const { x, y, angle } = wristOf(bend);
  return worn.replace(
    /translate\([^)]*\) rotate\([^)]*\)/,
    `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`,
  );
};

/** The game's raised arm, turned up about its shoulder. */
function raise(
  id: CharacterId,
  art: string | undefined,
  { up, length }: Raise,
  layer: ArmLayer,
) {
  if (!art || !canRaise(id))
    throw new Error(`store art: ${id} has no raised arm to draw (${layer})`);
  const side = layer === "armR" ? 1 : -1;
  const { x: joint, y } = shoulderOf(id);
  const x = 100 + side * (joint - 100);
  return `<g transform="translate(${x - side * TUCKED_IN} ${y}) rotate(${-side * up}) scale(1 ${length}) translate(${-x} ${-y})">${art}</g>`;
}

/** The same design with those arms posed. */
function bent(
  id: CharacterId,
  design: Redesign,
  arms: BentArms,
  view: View,
): Redesign {
  return {
    ...design,
    draw(ctx) {
      const { layers, defs } = design.draw(ctx);
      const k = definitions(`${ctx.prefix}-bent`);
      const drawn: Layers = {};
      let raisedDrawing: ReturnType<Redesign["draw"]> | undefined;
      const up = () =>
        (raisedDrawing ??= design.draw({
          ...ctx,
          prefix: `${ctx.prefix}-up`,
          arms: "raised",
        }));
      for (const side of ["left", "right"] as const) {
        const asRight = arms[side];
        if (!asRight) continue;
        const layer = armLayer(id, view, side);
        if (isRaise(asRight)) {
          drawn[layer] = raise(id, up().layers[layer], asRight, layer);
          continue;
        }
        // A layer the game turns over is drawn on its other side.
        const bend = layer === "armL" ? mirrored(asRight) : asRight;
        const art =
          restingArm(
            k,
            view,
            furOf(ctx.palette, 0.3),
            bend,
            layer,
            ctx.sleeve,
          ) + wornAt(layers[layer] ?? "", bend);
        drawn[layer] = art;
        // From behind, the body hides what is before the chest.
        if (view === "down")
          drawn.body =
            (drawn.body ?? layers.body ?? "") +
            beforeChest(`before-${layer}`, art, bend);
      }
      return {
        layers: { ...layers, ...drawn },
        defs: defs + (raisedDrawing?.defs ?? "") + k.take(),
      };
    },
  };
}

/** Draws with a champion's arms bent, then gives it its own arms back. */
export function withBentArms<T>(
  id: CharacterId,
  arms: BentArms,
  view: View,
  draw: () => T,
): T {
  const design = redesignOf(id);
  if (!design)
    throw new Error(`store art: ${id} has no 2.0 design whose arms can bend`);
  useRedesign(id, bent(id, design, arms, view));
  try {
    return draw();
  } finally {
    useRedesign(id, design);
  }
}
