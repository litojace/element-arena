// Today's and the new champions in the running game, the same moments of the
// two films (filmed.ts) side by side, pixels untouched.
//   npx tsx scripts/champion-redesign/court-sheet.ts <out.png> <filmDir> <second,second,…> [champion] [court name]
import { readFileSync } from "node:fs";
import { CHAMPIONS, FPS, framePath, MOMENTS, VERSIONS } from "./filmed";
import { saveSheet } from "./sheet";

const [, , out, films, seconds, only, court = "a real court"] = process.argv;
const times = seconds.split(",").map(Number);
const labelAt = (t: number) => MOMENTS.findLast(({ at }) => at <= t)!.label;
const cut = (version: string, id: string, t: number) =>
  `<figure><i style="background-image:url(data:image/png;base64,${readFileSync(
    framePath(films, version, id, Math.round(t * FPS)),
  ).toString("base64")})"></i></figure>`;
const rows = Object.entries(CHAMPIONS)
  .filter(([id]) => !only || id === only)
  .map(
    ([id, name]) =>
      `<h2>${name}</h2>${VERSIONS.map(
        ([version, label]) =>
          `<div class="row"><b>${label}</b>${times.map((t) => cut(version, id, t)).join("")}</div>`,
      ).join("")}`,
  )
  .join("");
await saveSheet(
  out,
  `<h1>In the game, on ${court}</h1><p>Cut from the game at 844 × 390, a phone in landscape, shown at twice its size. Same court, same moments, same scale.</p><div class="row"><b></b>${times.map((t) => `<em>${labelAt(t)}</em>`).join("")}</div>${rows}`,
  // The film is 1688 × 780 pixels, the fighter in its middle.
  `.row{align-items:center}.row b{width:130px}em{width:270px;font-style:normal}
h2{margin:10px 0 4px}figure i{display:block;width:270px;height:240px;background-position:-709px -250px}`,
);
