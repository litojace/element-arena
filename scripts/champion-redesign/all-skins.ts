// Every skin of a champion, today's body above the new one, front, side and
// back, to look over how each fits.
//   npx tsx scripts/champion-redesign/all-skins.ts <out.png> <champion> [skin,skin...]
// With skins named, only those, twice as large.
//   RAISED=<skin> adds that skin celebrating, its arms up, on the game's rig.
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { candidates } from "./candidates";
import { withHarness } from "./harness";
import { picture, saveSheet } from "./sheet";
import { skinMoments, VERSIONS } from "./skin-film";

const [, , out, name, only] = process.argv;
const id = name as CharacterId;
const raised = process.env.RAISED;
// The latest drawing: direction A where there is one, else the sketch.
const design = candidates(id)[candidates(id).length - 1][1];
const picked = only?.split(",");
const nameOf = (skin: string) => skin.slice(id.length + 1);
const skins = CHAMPION_SKINS.filter(
  (s) => s.champion === id && (!picked || picked.includes(nameOf(s.id))),
);
const size = picked ? 300 : 150;
const row = (skin: string, now: boolean) =>
  `<div class="row">${(["down", "left", "up"] as const)
    .map(
      (dir) =>
        `<figure style="width:${size}px">${picture(id, now ? null : design, {
          dir,
          look: { skin, stage: 3 },
          viewBox: "-20 -40 240 246",
        })}</figure>`,
    )
    .join("")}</div>`;
const cards = skins
  .map(
    (s) =>
      `<div>${row(s.id, true)}${row(s.id, false)}${nameOf(s.id)} · ${s.rarity}</div>`,
  )
  .join("");

/** The named skin with its arms up, today's champion beside the new one. */
async function celebrating(skin: string) {
  const shots: string[] = [];
  await withHarness(async () => {
    for (const [label, cast] of VERSIONS) {
      const [src] = await skinMoments(
        id,
        skin,
        cast,
        [{ move: "victory", seconds: 1.2 }],
        [1],
      );
      shots.push(`<div><img src="${src}" width="900"><br>${label}</div>`);
    }
  });
  return `<h2>Arms up: ${skin}</h2><div class="row">${shots.join("")}</div>`;
}

await saveSheet(
  out,
  `<h1>${CHARACTERS[id].name}: ${picked ? "" : "all "}${skins.length} skins, today above and new below</h1><div class="all">${cards}</div>${raised ? await celebrating(raised) : ""}`,
  `.all{display:grid;grid-template-columns:repeat(${picked ? 2 : 4},auto);gap:14px 18px}.row{gap:3px;margin:0 0 3px}`,
);
