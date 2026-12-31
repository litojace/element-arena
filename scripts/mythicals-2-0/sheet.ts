// A Mythical at its three stages, front, side and back, drawn by the game's
// own renderer; today's drawing above the new one.
//   npx tsx scripts/mythicals-2-0/sheet.ts <out.png> <skin> [px] [rows: both|new|old] [stages: 123] [viewBox]
import type { CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { picture, saveSheet } from "../champion-redesign/sheet";

// A review looks at the ones waiting for a yes too.
offerWaiting();

const [
  ,
  ,
  out,
  skin,
  size = "420",
  rows = "both",
  stages = "123",
  viewBox = "-20 -40 240 236",
] = process.argv;
const id = skin.slice(0, skin.indexOf("-")) as CharacterId;
const NAMES = { down: "front", left: "side", up: "back" } as const;
const views = (untailored: boolean, stage: number) =>
  (["down", "left", "up"] as const)
    .map(
      (dir) =>
        `<figure style="width:${size}px">${picture(id, POLISHED[id]!, {
          dir,
          look: { skin, stage },
          viewBox,
        })}<figcaption>${untailored ? "Today" : "New"}, stage ${"I".repeat(stage)}, ${NAMES[dir]}</figcaption></figure>`,
    )
    .join("");
const row = (untailored: boolean) => {
  if (untailored && rows !== "old") previewUntailored(skin, true);
  const drawn = [...stages].map((stage) => views(untailored, +stage)).join("");
  if (untailored && rows !== "old") previewUntailored(skin, false);
  return `<div class="row">${drawn}</div>`;
};
await saveSheet(
  out,
  (rows === "new" ? "" : row(true)) + (rows === "old" ? "" : row(false)),
  "main{padding:8px}.row{gap:6px;margin:0 0 6px}figcaption{font-size:14px}",
);
