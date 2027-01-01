// The three Classics in version 1's drawing and the new one, a row each:
//   npx tsx scripts/pets/redesign/sheet.ts <out.png>
// SPECIES=quillpup one of them, SIZE=330 a picture's width, ALL=1 with the
// three-quarters back too.
import type { PetView } from "../../../apps/client/src/pets/pet-art";
import { saveSheet } from "../../champion-redesign/sheet";
import { CASTS, CLASSICS, drawn } from "./drawn";

const [, , out = "pets.png"] = process.argv;
const SIZE = Number(process.env.SIZE ?? 330);
const VIEWS: readonly (readonly [PetView, string])[] = [
  ["front", "Front"],
  ["front3q", "Three quarters"],
  ["side", "Side"],
  ...(process.env.ALL ? ([["back3q", "Back, turned"]] as const) : []),
  ["back", "Back"],
];
const pets = CLASSICS.filter(
  (s) => !process.env.SPECIES || s.species === process.env.SPECIES,
);
await saveSheet(
  out,
  pets
    .map(
      (skin) =>
        `<h2>${skin.name}</h2>` +
        CASTS.map(
          ([cast, name]) =>
            `<div class="line"><b>${name}</b>${VIEWS.map(
              ([view, label]) =>
                `<figure>${drawn(skin, cast, view)}<figcaption>${label}</figcaption></figure>`,
            ).join("")}</div>`,
        ).join(""),
    )
    .join(""),
  `.line{display:flex;gap:6px;margin-bottom:6px}.line>b{font:400 34px/1.2 Anton;width:104px;align-self:center;text-align:center}
figure{width:${SIZE}px;background:#cfe0b4}figcaption{font-size:14px;opacity:.7}h2{font-size:34px;margin:18px 0 8px}`,
);
