/**
 * How a champion holds on to the device of an App Store picture, and sits on
 * it: its own arms, sleeves and all, reaching for the edge, and the legs the game sits its champions on.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { rigAssets } from "../../../apps/client/src/animation/assets";
import { seatedLegArt } from "../../../apps/client/src/animation/seated-leg-art";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import { groupSpan } from "../../store-art/v8/perform";

/** An arm as it rests, sleeve and all, moved whole: turned out from its
 *  shoulder (degrees), and its shoulder out and up (art units). */
export interface Reach {
  turn: number;
  out?: number;
  up?: number;
}
/** The shoulder on the viewer's right (plush/arm-poses.ts, `atSide`). */
const SHOULDER = { x: 112, y: 119.6 };
const SIDES = { left: ["armL", -1], right: ["armR", 1] } as const;
/** The drawing with those arms, by the picture's side, reaching out. */
export const reaching =
  (arms: Partial<Record<keyof typeof SIDES, Reach>>) => (svg: string) => {
    let drawn = svg;
    for (const side of ["left", "right"] as const) {
      const reach = arms[side];
      if (!reach) continue;
      const [arm, way] = SIDES[side];
      const { start } = groupSpan(drawn, `fighter-${arm}`);
      const tag = `<g class="fighter-${arm}"`;
      const moved = `translate(${way * (reach.out ?? 0)} ${-(reach.up ?? 0)}) rotate(${-way * reach.turn} ${100 + way * (SHOULDER.x - 100)} ${SHOULDER.y})`;
      drawn =
        drawn.slice(0, start) +
        `<g class="fighter-${arm}" transform="${moved}"` +
        drawn.slice(start + tag.length);
    }
    return drawn;
  };

export type Arm = "armL" | "armR";
/** The drawing with nothing left of it but those arms. */
export const armsAlone = (kept: readonly Arm[]) => (svg: string) => {
  const body = groupSpan(svg, "fighter-character");
  const whole = svg.slice(body.start, body.end);
  const open = whole.slice(0, whole.indexOf(">") + 1);
  const arms = kept.map((arm) => {
    const { start, end } = groupSpan(whole, `fighter-${arm}`);
    return whole.slice(start, end);
  });
  return (
    svg.slice(0, body.start) +
    open +
    arms.join("") +
    "</g>" +
    svg.slice(body.end)
  );
};

/** Where the game lays a seated champion's soles (animation/seated-legs.ts,
 *  `front`): out from the body's middle and down, in art units, and their lean. */
const SOLES = { out: 22.4, y: 160.6, lean: 17 };
/** The drawing seated, its soles toward us, over the body. */
export const seated =
  (id: CharacterId, look: SkinLook | null) => (svg: string) => {
    const parts = rigAssets(id, look, ["down"]);
    let drawn = svg;
    for (const [leg, side] of [
      ["legL", -1],
      ["legR", 1],
    ] as const) {
      const own = parts.find(({ key }) => new RegExp(`-${leg}(~|$)`).test(key));
      if (!own)
        throw new Error(`app store stage: ${id} has no ${leg} to sit on`);
      const { url, width, height, originX, originY } = seatedLegArt(
        own,
        "down",
        leg,
        false,
      );
      const { start, end } = groupSpan(drawn, `fighter-${leg}`);
      drawn = drawn.slice(0, start) + drawn.slice(end);
      const close = groupSpan(drawn, "fighter-character").end - "</g>".length;
      drawn =
        drawn.slice(0, close) +
        `<g transform="translate(${100 + side * SOLES.out} ${SOLES.y}) rotate(${side * SOLES.lean})"><image href="${url}" x="${-originX * width}" y="${-originY * height}" width="${width}" height="${height}"/></g>` +
        drawn.slice(close);
    }
    return drawn;
  };
