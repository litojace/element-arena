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
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import {
  restingArm,
  wristOf,
  type RestingArm,
} from "../../apps/client/src/champion-redesign/plush/arm-rest";
import { furOf } from "../../apps/client/src/champion-redesign/plush/base";

/** An arm from its shoulder to its paw, drawn as on the viewer's right. */
export type Bend = Pick<RestingArm, "spine" | "wrist">;
/** An arm up in the air: how far it turns up from hanging down (degrees), and its length. */
export type Raise = { up: number; length: number };
/** Which arms are posed, by the side of the picture they are on. */
export type BentArms = Partial<Record<"left" | "right", Bend | Raise>>;
type ArmLayer = "armL" | "armR";
type View = "down" | "up";

const mirrored = ({ spine, wrist }: Bend): Bend => ({
  wrist,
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

/** The shoulder a raised arm turns on, and its palm below it (raised-arm.ts). */
const SHOULDER = { x: 116, y: 126 };
const PALM = 25.4;
/** A raised shoulder slides out from behind the head, as in the rig (limb-motion.ts, armReach). */
const SLIDE = 6;
const isRaise = (arm: Bend | Raise): arm is Raise => "up" in arm;
/** Whether a champion has arms to raise: wings, sleeves and tentacles don't. */
export const canRaise = (id: CharacterId) =>
  !!redesignOf(id)?.raisedArms?.length;

/** Where the paw is, in the finished picture's art units. */
export function pawOf(arm: Bend | Raise, side: "left" | "right") {
  const a = isRaise(arm) ? (arm.up * Math.PI) / 180 : 0;
  const [x, y] = isRaise(arm)
    ? [
        SHOULDER.x + SLIDE + PALM * arm.length * Math.sin(a),
        SHOULDER.y + PALM * arm.length * Math.cos(a),
      ]
    : arm.spine[arm.spine.length - 1];
  const [px, py] = proportioned("armR", side === "left" ? 200 - x : x, y);
  return { x: px, y: py };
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
  const x = 100 + side * (SHOULDER.x - 100);
  return `<g transform="translate(${x + side * SLIDE} ${SHOULDER.y}) rotate(${-side * up}) scale(1 ${length}) translate(${-x} ${-SHOULDER.y})">${art}</g>`;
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
        drawn[layer] =
          restingArm(k, furOf(ctx.palette, 0.3), bend, side, ctx.sleeve) +
          wornAt(layers[layer] ?? "", bend);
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
