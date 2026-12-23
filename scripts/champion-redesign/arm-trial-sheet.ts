// The arm trial as sheets: the drawings (bare, black, dressed), and the four
// champions on real courts, cut from court/arm-trial.spec.ts's pictures.
//   npx tsx scripts/champion-redesign/arm-trial-sheet.ts <outDir> <court pictures dir>
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { trialCast } from "../../apps/client/src/champion-redesign/plush/arm-trial";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { COURTS } from "./court/fights";
import { picture, saveSheet } from "./sheet";

const [, , out, courtDir] = process.argv;
const IDS: CharacterId[] = ["voltkit", "cindrake", "terradon", "lumoth"];
const VERSIONS = [
  { name: "2.0 now", cast: "polished", designs: POLISHED },
  { name: "A: arms down", cast: "arms-down", designs: trialCast("down") },
  { name: "B: its own pose", cast: "arms-own", designs: trialCast("own") },
] as const;
const DRESSED = [
  { skin: "goldmend", name: "Goldmend (Mythical)" },
  { skin: "wa-no-kokoro", name: "Wa no Kokoro" },
] as const;
const VIEWS = ["down", "left", "up"] as const;

const row = (id: CharacterId, skin?: string, ink = false) =>
  `<div class="row${ink ? " ink" : ""}">${VERSIONS.map(
    ({ designs }) =>
      `<figure class="three">${VIEWS.map((dir) =>
        picture(id, designs[id]!, {
          dir,
          viewBox: "26 -8 148 190",
          shadow: !ink,
          look: skin ? { skin: `${id}-${skin}`, stage: 3 } : null,
        }),
      ).join("")}</figure>`,
  ).join("")}</div>`;
const HEAD = `<div class="row">${VERSIONS.map(({ name }) => `<h2 class="three">${name}</h2>`).join("")}</div>`;
const POSES = (size: number) =>
  `.three{width:${size * 3}px;display:flex}.three svg{width:${size}px;height:${(size * 190) / 148}px}h2.three{margin:6px 0}`;

await saveSheet(
  join(out, "arms-1-poses.png"),
  `<h1>How the arms rest: 2.0 now, and two trials</h1><p>The game's own drawings, front, side and back. Only the arms differ.</p>${HEAD}${IDS.map((id) => row(id)).join("")}<h2>In black</h2>${IDS.map((id) => row(id, undefined, true)).join("")}`,
  POSES(200),
);
await saveSheet(
  join(out, "arms-2-dressed.png"),
  `<h1>The same in two costumes with sleeves</h1>${DRESSED.map(({ skin, name }) => `<h2>${name}</h2>${HEAD}${IDS.map((id) => row(id, skin)).join("")}`).join("")}`,
  POSES(200),
);

/** The row of four in a 1688 × 780 picture, right of the player. */
const CUT = { x: 896, y: 318, width: 436, height: 126 };
const cut = (file: string, zoom: number) =>
  `<figure><i style="width:${CUT.width * zoom}px;height:${CUT.height * zoom}px;background:url(data:image/png;base64,${readFileSync(join(courtDir, file)).toString("base64")}) -${CUT.x * zoom}px -${CUT.y * zoom}px/${1688 * zoom}px auto"></i></figure>`;
for (const [court, name] of Object.entries(COURTS)) {
  const looks = [
    { skin: "", name: "Their own look" },
    ...DRESSED.map(({ skin, name }) => ({ skin: `-${skin}`, name })),
  ];
  await saveSheet(
    join(out, `arms-3-${court}.png`),
    `<h1>In the running game: ${name}</h1><p>Left: a phone's own pixels (844 × 390 at 2x), front, side and back. Right: the front, three times as large. ${IDS.map((id) => CHARACTERS[id].name).join(", ")}.</p>${looks
      .map(
        (look) =>
          `<h2>${look.name}</h2>${VERSIONS.map(
            ({ name, cast }) =>
              `<div class="row court"><b>${name}</b><div>${["front", "side", "back"].map((view) => cut(`${court}-teams${look.skin}-${cast}-${view}.png`, 1)).join("")}</div>${cut(`${court}-teams${look.skin}-${cast}-front.png`, 3)}</div>`,
          ).join("")}`,
      )
      .join("")}`,
    ".court{align-items:center}.court b{width:110px}figure i{display:block}",
  );
}
