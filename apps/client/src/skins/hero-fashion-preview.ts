import { headSeat } from "./head-seat";
import { CHAMPION_LINE_MAX, CHAMPION_OUTLINE, outlined } from "../art-outline";
import { vanguardPreviewFx } from "./vanguard-fx";
import { creatureLayers, type CreaturePart } from "../creature-design";
import type { CharacterId } from "@arena/shared";
import { profilePartOrder } from "../creature-profile";
import type { Facing } from "../animation/controller";
import { vanguardOutfit } from "./vanguard-equipment";
import { VANGUARD_DESIGNS } from "./vanguard-art";
export { VANGUARD_DESIGNS as HERO_PREVIEWS } from "./vanguard-art";
export function heroOutfit(id: CharacterId, dir: Facing) {
  return vanguardOutfit(id, dir, VANGUARD_DESIGNS[id], headSeat(id, dir));
}
export function heroPreviewLayers(id: CharacterId, dir: Facing) {
  const { defs, layers } = creatureLayers(id, dir, "normal", {
    skin: `${id}-nova-vanguard`,
  });
  // Lines at the weight the game draws them (art-outline.ts).
  return {
    defs,
    layers: Object.fromEntries(
      Object.entries(layers).map(([p, svg]) => [
        p,
        outlined(svg, CHAMPION_LINE_MAX),
      ]),
    ) as typeof layers,
  };
}
export function heroPreviewSvg(id: CharacterId, dir: Facing) {
  const { defs, layers } = heroPreviewLayers(id, dir);
  const fx = vanguardPreviewFx(id, dir);
  const order: CreaturePart[] =
    dir === "down"
      ? [
          "tail",
          "wings",
          "legL",
          "legR",
          "body",
          "armL",
          "armR",
          "earFar",
          "head",
          "ears",
          "eyes",
          "flame",
          "scarf",
        ]
      : profilePartOrder(dir, id);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -40 224 238" aria-label="${id} ${dir}">${defs}<g fill="none" stroke="${VANGUARD_DESIGNS[id].palette.dark}" stroke-width="${CHAMPION_OUTLINE}" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="100" cy="178" rx="35" ry="6" fill="#071120" opacity=".35" stroke="none"/>${order.map((part) => `<g class="hero-part hero-${part}">${layers[part]}${fx[part] ?? ""}</g>`).join("")}</g></svg>`;
}
