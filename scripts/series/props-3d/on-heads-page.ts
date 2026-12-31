/** In the page: what is worn, on the head it is made for, beside the same head
 *  as the game draws it now, from three sides. For draw-on-heads.mts. */
import type { CharacterId } from "@arena/shared";
import type { Facing } from "../../../apps/client/src/animation/controller";
import {
  creatureSvg,
  frontPartOrder,
  proportioned,
  type CreaturePart,
} from "../../../apps/client/src/creature-design";
import { profilePartOrder } from "../../../apps/client/src/creature-profile";
import { put, rasterize } from "../engine/paint";
import type { View } from "./engine/view";
import type { ThingName } from "./library";
import { thingArt } from "./thing-art";

export interface OnHead {
  thing: ThingName;
  who: CharacterId;
  skin?: string;
}
const SIDES: readonly { facing: Facing; view: View }[] = [
  { facing: "down", view: {} },
  { facing: "left", view: { roll: -90 } },
  { facing: "up", view: { roll: 180 } },
];
const HEAD: readonly CreaturePart[] = ["earFar", "ears", "head", "eyes"];
/** Of its head, what lies under the piece on it and what over. */
function aroundIt(who: CharacterId, facing: Facing) {
  const order =
      facing === "down"
        ? frontPartOrder(who, "normal")
        : profilePartOrder(facing, who),
    at = order.indexOf("flame"),
    ofHead = (parts: readonly CreaturePart[]) =>
      parts.filter((part) => HEAD.includes(part));
  return { under: ofHead(order.slice(0, at)), over: ofHead(order.slice(at)) };
}
/** Cm to one of the champions' art units, and the skull's middle in them. */
const UNIT = 100 / 170,
  SKULL = proportioned("head", 100, 90),
  BOX = { x: 18, y: -16, w: 164, h: 150 } as const,
  LINE = 26;

export async function onHeads(
  rows: { label: string; worn: OnHead }[],
  dense: number,
) {
  const canvas = document.createElement("canvas"),
    c = canvas.getContext("2d")!,
    [w, h] = [BOX.w * dense, BOX.h * dense];
  canvas.width = w * 2 * SIDES.length;
  canvas.height = rows.length * (h + LINE);
  c.fillStyle = "#fbeee2";
  c.fillRect(0, 0, canvas.width, canvas.height);
  const drawn = (
    who: CharacterId,
    side: Facing,
    look: string,
    part?: CreaturePart,
  ) =>
    rasterize(
      `${who} ${side} ${part ?? "whole"}`,
      creatureSvg(
        ...([who, side, part] as const),
        `${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`,
        "normal",
        look ? { skin: look, stage: 1 } : null,
      ).replace(
        /^<svg/,
        `<svg x="${BOX.x}" y="${BOX.y}" width="${BOX.w}" height="${BOX.h}"`,
      ),
      BOX,
      dense,
    );
  for (const [j, { label, worn }] of rows.entries())
    for (const [i, { facing, view }] of SIDES.entries()) {
      const { who, skin = "", thing } = worn,
        within = async (k: number, words: string, draw: () => void) => {
          c.save();
          c.translate((2 * i + k) * w, j * (h + LINE));
          c.fillStyle = "#3a2119";
          c.font = "16px sans-serif";
          c.fillText(`${label}: ${words}`, 6, 19, w - 12);
          c.beginPath();
          c.rect(0, LINE, w, h);
          c.clip();
          c.translate(0, LINE);
          c.scale(dense, dense);
          c.translate(-BOX.x, -BOX.y);
          draw();
          c.restore();
        };
      const now = await drawn(who, facing, skin),
        around = aroundIt(who, facing),
        [under, over] = await Promise.all(
          [around.under, around.over].map((parts) =>
            Promise.all(parts.map((part) => drawn(who, facing, skin, part))),
          ),
        ),
        art = thingArt(thing, view, dense / UNIT);
      await within(0, "the game now", () => put(c, now));
      await within(1, "the model", () => {
        for (const part of under) put(c, part);
        c.save();
        c.translate(SKULL[0], SKULL[1]);
        c.scale(1 / UNIT, 1 / UNIT);
        c.drawImage(art.canvas, art.x, art.y, art.w, art.h);
        c.restore();
        for (const part of over) put(c, part);
      });
    }
  return canvas.toDataURL("image/png");
}
