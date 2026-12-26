// Several costumes of one collection on one sheet, a row each: today's drawing,
// the new one, the new one at battle size, and the paws enlarged four times.
//   COLLECTION=<id> CHAMPIONS=<id,…> npx tsx scripts/costumes-2-0/six-sheet.ts <out.png>
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { picture, saveSheet } from "../champion-redesign/sheet";
import { costumeOf } from "./champions";

offerWaiting();
const out = process.argv[2],
  champions = (process.env.CHAMPIONS ?? "").split(",") as CharacterId[];
if (!out || champions.some((id) => !CHARACTERS[id]))
  throw new Error(
    `six-sheet: needs <out.png> and CHAMPIONS, got "${out}" and "${process.env.CHAMPIONS}"`,
  );

const WHOLE = "-14 -26 228 222",
  /** The paws, in units of the art; from behind the held one is on the right. */
  PAWS = { down: "20 96 88 88", left: "20 96 88 88", up: "92 96 88 88" },
  /** Astrabun's mallet paw is its right one, whose arm is mirrored behind. */
  MALLET_PAWS: typeof PAWS = {
    down: "100 96 88 88",
    left: "44 96 88 88",
    up: "12 96 88 88",
  };
const pawsOf = (id: CharacterId) => (id === "astrabun" ? MALLET_PAWS : PAWS);
const views = (
  id: CharacterId,
  px: number,
  viewBox: (dir: keyof typeof PAWS) => string,
) =>
  (["down", "left", "up"] as const)
    .map(
      (dir) =>
        `<figure style="width:${px}px">${picture(id, POLISHED[id]!, {
          dir,
          look: { skin: costumeOf(id), stage: 1 },
          viewBox: viewBox(dir),
        })}</figure>`,
    )
    .join("");
const today = (id: CharacterId) => {
  previewUntailored(costumeOf(id), true);
  const row = views(id, 190, () => WHOLE);
  previewUntailored(costumeOf(id), false);
  return row;
};
const nameOf = (skin: string) =>
  CHAMPION_SKINS.find(({ id }) => id === skin)?.name ?? skin;
const row = (id: CharacterId) =>
  `<h2>${CHARACTERS[id].name}, ${nameOf(costumeOf(id))}: today, new, battle size, paws 4x</h2><div class="row">${today(id)}<s></s>${views(id, 330, () => WHOLE)}<s></s>${views(id, 78, () => WHOLE)}<s></s>${views(id, 250, (dir) => pawsOf(id)[dir])}</div>`;
await saveSheet(
  out,
  champions.map(row).join(""),
  "main{padding:14px}h2{margin:6px 0}.row{align-items:flex-end}s{width:14px}",
);
