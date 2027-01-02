// A costume with its arms raised as the rig's own art draws them, hanging,
// before the rig turns them out: where a sleeve, a paw and what it holds meet.
//   npx tsx scripts/costumes-2-0/raised-arms.ts <out.png> <champion> [viewBox]
// COLLECTION=<id> another collection than Hồn Việt.
import type { CharacterId } from "@arena/shared";
import {
  frontPartOrder,
  raisedOverTorso,
} from "../../apps/client/src/art/creature-part-order";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { saveSheet } from "../champion-redesign/sheet";
import { costumeOf } from "./champions";

offerWaiting();
const [, , out, name, viewBox = "40 90 120 102"] = process.argv;
const id = name as CharacterId;
useRedesign(id, POLISHED[id]!);

const BOTH = { armL: true, armR: true };
const view = (dir: "down" | "left" | "up") => {
  const draw = creatureSvgRenderer(
    id,
    dir,
    "normal",
    { skin: costumeOf(id), stage: 1 },
    false,
    "raised",
  )!;
  const lies = dir === "down" ? frontPartOrder(id) : profilePartOrder(dir, id),
    order =
      dir === "left"
        ? lies
        : raisedOverTorso(lies, BOTH, (part) => part, dir, {
            skin: costumeOf(id),
          });
  return `<figure>${order
    .map(
      (part, i) =>
        `<div>${draw(part, viewBox)
          // Each layer keeps its own gradients.
          .replace(/(\bid="|url\(#|href="#)/g, `$1${dir}${i}-`)}</div>`,
    )
    .join("")}</figure>`;
};
await saveSheet(
  out!,
  `<div class="row">${(["down", "left", "up"] as const).map(view).join("")}</div>`,
  "main{padding:10px}figure{width:600px;height:510px}figure div{position:absolute;inset:0}figure svg{width:100%;height:100%}",
);
