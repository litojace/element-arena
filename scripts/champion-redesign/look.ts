// A quick look while drawing: a champion as the game draws it, front,
// side and back, each big, and small beside it.
//   npx tsx scripts/champion-redesign/look.ts <out.png> <champion> [skin|mood] [size]
import type { CharacterId } from "@arena/shared";
import { designInUse } from "../../apps/client/src/champion-redesign/in-use";
import { picture, saveSheet } from "./sheet";

const [, , out, id, extra = "", size = "560"] = process.argv;
const champion = id as CharacterId;
const look = extra.startsWith(id) ? { skin: extra, stage: 3 } : null;
const cells = (["down", "left", "up"] as const)
  .map((dir) => {
    const svg = () =>
      picture(champion, designInUse(champion) ?? null, {
        dir,
        look,
        viewBox: "-6 -24 212 216",
      });
    return `<figure style="width:${size}px">${svg()}<div style="position:absolute;right:4px;top:4px;width:62px">${svg()}</div><div class="ink" style="position:absolute;left:4px;top:4px;width:62px">${svg()}</div></figure>`;
  })
  .join("");
await saveSheet(out, `<div class="row">${cells}</div>`);
