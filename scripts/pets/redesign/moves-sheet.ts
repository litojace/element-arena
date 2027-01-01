// Every move of a pet's 2.0 body, eight moments each:
//   npx tsx scripts/pets/redesign/moves-sheet.ts <skin id> <view> <out.png>
// ACTS=hop,curl only those; SIZE=130 a moment's size; CAST=classic the rig's
// old moves on the new body.
import { PET_SKIN_BY_ID } from "../../../packages/shared/src/pets";
import type { PetView } from "../../../apps/client/src/pets/pet-art";
import { designOf } from "../../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../../apps/client/src/pet-redesign/registry";
import { saveSheet } from "../../champion-redesign/sheet";
import { actsOf, drawFrame, playAct } from "./move-frames";

const [, , id = "pet-quillpup-classic", view = "front", out = "moves.png"] =
  process.argv;
const SIZE = Number(process.env.SIZE ?? 130);
const only = process.env.ACTS?.split(",");
const skin = PET_SKIN_BY_ID[id]!;
const design = designOf(skin.species, "new")!;
usePetDesign(
  skin.species,
  process.env.CAST === "classic" ? { ...design, motion: undefined } : design,
);

const rows = actsOf(skin)
  .filter((act) => !only || only.includes(act.name))
  .map((act, row) => {
    const cells: string[] = [];
    playAct(skin, view as PetView, act, 8, (frame) =>
      cells.push(
        `<svg width="${SIZE}" height="${SIZE}" viewBox="-4 -22 108 122">${drawFrame(skin, `m${row}-${cells.length}`, act, frame)}</svg>`,
      ),
    );
    return `<div class="row"><b>${act.name}</b>${cells.join("")}</div>`;
  });
await saveSheet(
  out,
  `<h1>${skin.name} · ${view}</h1><div class="acts">${rows.join("")}</div>`,
  `h1{font:400 22px Anton;margin:0 0 6px}.acts{display:grid;grid-template-columns:repeat(2,max-content);gap:4px 14px}
.row{display:flex;align-items:center;background:#cfe0b4}.row b{width:58px;font:600 13px Archivo;padding-left:6px}`,
);
