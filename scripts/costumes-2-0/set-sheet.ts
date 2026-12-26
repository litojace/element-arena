// Half a collection on one sheet, for its yes: each costume new beside the one
// it replaces, front, side and back, at battle size below, and under them all
// every paw that holds something, close up in the three views.
//   COLLECTION=<id> CHAMPIONS=<id,…> HOLDING=<id[:free|other|both|curled],…> npx tsx scripts/costumes-2-0/set-sheet.ts <out.png>
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { picture, saveSheet } from "../champion-redesign/sheet";
import { costumeOf } from "./champions";

// The sheet is for a review: what waits for its yes is shown as it will be.
offerWaiting();

const VIEWS = ["down", "left", "up"] as const,
  WHOLE = "-14 -26 228 222",
  /**
   * Close up on what is held: in the free paw (on the viewer's right from
   * behind), the other one, both together, or high in a curled arm.
   */
  HOLDS = {
    free: { down: "12 112 66 66", left: "16 112 66 66", up: "122 112 66 66" },
    other: { down: "112 112 66 66", left: "50 112 66 66", up: "22 112 66 66" },
    both: { down: "67 112 66 66", left: "40 112 66 66", up: "67 112 66 66" },
    curled: { down: "16 90 66 66", left: "22 96 66 66", up: "118 90 66 66" },
  } as const,
  NEW_PX = 250,
  OLD_PX = 150,
  BATTLE_PX = 78,
  PAW_PX = 250;

const list = (name: string) => process.env[name]?.split(",") ?? [];
const champions = list("CHAMPIONS") as CharacterId[];
if (!champions.length) throw new Error("set-sheet: CHAMPIONS names nobody");

const views = (
  id: CharacterId,
  px: number,
  viewBox: (dir: (typeof VIEWS)[number]) => string = () => WHOLE,
) =>
  VIEWS.map(
    (dir) =>
      `<figure style="width:${px}px">${picture(id, POLISHED[id]!, {
        dir,
        look: { skin: costumeOf(id), stage: 1 },
        viewBox: viewBox(dir),
      })}</figure>`,
  ).join("");
const today = (id: CharacterId) => {
  const skin = costumeOf(id);
  previewUntailored(skin, true);
  const row = views(id, OLD_PX);
  previewUntailored(skin, false);
  return row;
};
const isHold = (hold: string): hold is keyof typeof HOLDS => hold in HOLDS;
const closeUp = (entry: string) => {
  const [id, hold = "free"] = entry.split(":");
  if (!isHold(hold))
    throw new Error(`set-sheet: HOLDING "${entry}" is no way to hold`);
  return `<section><b>${id}</b><div class="row">${views(id as CharacterId, PAW_PX, (dir) => HOLDS[hold][dir])}</div></section>`;
};
const nameOf = (id: CharacterId) =>
  `${id}: ${CHAMPION_SKINS.find((s) => s.id === costumeOf(id))?.name}`;

await saveSheet(
  process.argv[2]!,
  `<div class="set">${champions
    .map(
      (id) =>
        `<section><h2>${nameOf(id)}</h2><div class="row">${views(id, NEW_PX)}</div><div class="row small">${views(id, BATTLE_PX)}<b>Today</b>${today(id)}</div></section>`,
    )
    .join(
      "",
    )}</div><h2>Every paw that holds something</h2><div class="set">${list("HOLDING").map(closeUp).join("")}</div>`,
  "main{padding:10px}.set{display:grid;grid-template-columns:repeat(3,max-content);gap:14px 26px}h2{margin:4px 0;text-transform:capitalize}.small{align-items:center}.small b{margin:0 6px;font-size:13px}",
);
