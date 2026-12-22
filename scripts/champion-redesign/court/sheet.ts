// The films of court-fights.spec.ts as one sheet: the same moments of the same
// fight, today above and new below, every pixel as the phone draws it.
//   npx tsx scripts/champion-redesign/court/sheet.ts <out.png> <films dir>
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CHARACTERS } from "@arena/shared";
import { saveSheet } from "../sheet";
import { COURTS, FIGHTS, nameOf } from "./fights";

const [, , out, films] = process.argv;
const MOMENTS = ["Walking", "Walking", "First attacks", "Skills, ultimates"];
/** The part of the 1688 × 780 picture the fighters are in. */
const cut = (fight: string, version: string, shot: number) =>
  `<figure><i style="background-image:url(data:image/png;base64,${readFileSync(
    join(films, `${fight}-${version}-${shot}.png`),
  ).toString("base64")})"></i></figure>`;
const rows = FIGHTS.map((fight) => {
  const who = fight.cast.map((id) => CHARACTERS[id].name).join(", ");
  return `<h2>${COURTS[fight.court as keyof typeof COURTS]}, ${fight.mode === "duel" ? "a duel" : "2v2"}: ${who}</h2>${(
    [
      ["today", "Today"],
      ["new", "New"],
    ] as const
  )
    .map(
      ([version, label]) =>
        `<div class="row"><b>${label}</b>${MOMENTS.map((_, i) => cut(nameOf(fight), version, i)).join("")}</div>`,
    )
    .join("")}`;
}).join("");
await saveSheet(
  out,
  `<h1>Champions 2.0 in a real fight</h1><p>Cut from the running game at 844 × 390, a phone in landscape, at the phone's own pixels.</p><div class="row"><b></b>${MOMENTS.map((m) => `<em>${m}</em>`).join("")}</div>${rows}`,
  `.row{align-items:center;gap:6px}.row b{width:70px}em{width:560px;font-style:normal}h2{margin:12px 0 4px}figure i{display:block;width:560px;height:400px;background-position:-600px -170px}`,
);
