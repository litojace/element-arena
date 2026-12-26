// The hands of any costumes, close up, front, side and back: how large each is
// beside the other, its thumb, its wrist, and what it covers of what it holds.
//   npx tsx scripts/costumes-2-0/hands.ts <out.png> <skin,skin…>
// VIEWBOX=<x y w h> another part of the picture, PX=<px> a view's width,
// COLUMNS=<n> costumes side by side, STAGE=<1-3> a Mythical's stage,
// ARMS=raised the arms as the rig's own art draws them raised, hanging.
import type { CharacterId } from "@arena/shared";
import { frontPartOrder } from "../../apps/client/src/art/creature-part-order";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { saveSheet } from "../champion-redesign/sheet";
import { championOf } from "./groups";

offerWaiting();
const [, , out, skins = ""] = process.argv;
const {
  VIEWBOX = "24 112 152 74",
  PX = "456",
  COLUMNS = "1",
  STAGE = "1",
  ARMS = "rest",
} = process.env;
const [, , wide, tall] = VIEWBOX.split(" ").map(Number);
let drawn = 0;
const view = (skin: string, dir: "down" | "left" | "up") => {
  const id: CharacterId = championOf(skin);
  useRedesign(id, POLISHED[id]!);
  const draw = creatureSvgRenderer(
    id,
    dir,
    "normal",
    { skin, stage: Number(STAGE) },
    false,
    ARMS as "rest" | "raised",
  );
  if (!draw) throw new Error(`hands: ${skin} has no drawing from ${dir}`);
  const order = dir === "down" ? frontPartOrder(id) : profilePartOrder(dir, id);
  return `<figure>${order
    .map((part) => {
      const own = `n${drawn++}-`;
      return `<div>${draw(part, VIEWBOX).replace(/(\bid="|url\(#|href="#)/g, `$1${own}`)}</div>`;
    })
    .join("")}</figure>`;
};
await saveSheet(
  out!,
  `<div class="all">${skins
    .split(",")
    .map(
      (skin) =>
        `<div><div class="row">${(["down", "left", "up"] as const).map((dir) => view(skin, dir)).join("")}</div><b>${skin}</b></div>`,
    )
    .join("")}</div>`,
  `main{padding:6px}.all{display:grid;grid-template-columns:repeat(${COLUMNS},auto);gap:6px 14px}.row{gap:4px;margin:0}figure{width:${PX}px;height:${(+PX * tall!) / wide!}px;overflow:hidden}figure div{position:absolute;inset:0}figure svg{width:100%;height:100%}`,
);
