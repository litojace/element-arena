// Today's champions, front, side and back, to study before a redesign.
//   npx tsx scripts/champion-redesign/today.ts <out.png> <champion,champion,…> [size]
import type { CharacterId } from "@arena/shared";
import { CHARACTERS } from "@arena/shared";
import { picture, saveSheet } from "./sheet";

const [, , out, ids, size = "300"] = process.argv;
const cells = ids
  .split(",")
  .map(
    (id) =>
      `<div><b>${CHARACTERS[id as CharacterId].name}</b><div class="row">${(["down", "left", "up"] as const).map((dir) => `<figure style="width:${size}px">${picture(id as CharacterId, null, { dir, viewBox: "-14 -26 228 222" })}</figure>`).join("")}</div></div>`,
  )
  .join("");
await saveSheet(
  out,
  `<div style="display:grid;grid-template-columns:repeat(3,auto);gap:12px 24px">${cells}</div>`,
);
