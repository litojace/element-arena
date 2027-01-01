// Every look of a species on version 1's body and the new one, to see which pieces a
// new body leaves in the wrong place:
//   npx tsx scripts/pets/redesign/skins-sheet.ts <species> <out.png>
// SIZE=150 a picture's width, FROM=0 TO=99 or ONLY=cape,bandit some of its
// looks. VIEWS=front,front3q,side,back3q,back and CASTS=new narrow it further.
import {
  PET_SKIN_BY_ID,
  type PetSkin,
} from "../../../packages/shared/src/pets";
import type { PetView } from "../../../apps/client/src/pets/pet-art";
import { saveSheet } from "../../champion-redesign/sheet";
import { CASTS, drawn } from "./drawn";

const [, , species = "sproutling", out = "skins.png"] = process.argv;
const SIZE = Number(process.env.SIZE ?? 150);
const VIEWS = (process.env.VIEWS?.split(",") ?? [
  "front",
  "side",
  "back",
]) as readonly PetView[];
const only = process.env.ONLY?.split(",");
const looks = (Object.values(PET_SKIN_BY_ID) as PetSkin[])
  .filter((s) => s.species === species)
  .filter((s) => !only || only.some((key) => s.id.endsWith(`-${key}`)))
  .slice(Number(process.env.FROM ?? 0), Number(process.env.TO ?? 99));
await saveSheet(
  out,
  `<div class="all">${looks
    .map(
      (skin) =>
        `<section><h3>${skin.name} · ${skin.rarity}</h3><div class="line">${CASTS.map(
          ([cast, name]) =>
            `<div class="cast"><b>${name}</b>${VIEWS.map(
              (view) =>
                `<figure>${drawn(skin, cast, view, { box: "-14 -20 128 122" })}</figure>`,
            ).join("")}</div>`,
        ).join("")}</div></section>`,
    )
    .join("")}</div>`,
  `.all{display:grid;grid-template-columns:auto auto;gap:4px 22px}h3{font-size:16px;margin:4px 0 2px}
.line{display:flex;gap:8px}.cast{display:flex;position:relative}.cast b{position:absolute;left:4px;top:2px;z-index:1;font-size:14px}
figure{width:${SIZE}px;background:#cfe0b4}`,
);
