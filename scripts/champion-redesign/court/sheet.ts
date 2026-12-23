// The films of court-fights.spec.ts as one sheet: the same moments of the same
// fight, today above and new below, every pixel as the phone draws it.
//   npx tsx scripts/champion-redesign/court/sheet.ts <out.png> <films dir>
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CHARACTERS } from "@arena/shared";
import { CHAMPION_SKINS } from "../../../packages/shared/src/shop";
import { saveSheet } from "../sheet";
import { COURTS, FIGHTS, nameOf, SKINNED } from "./fights";

const [, , out, films] = process.argv;
/**
 * Each moment's picture, as court-fights.spec.ts numbers them, and where the
 * fighters are in its height: the camera moves up once a round is won.
 */
const MOMENTS = [
  ["Walking", 0, 170],
  ["First attacks", 2, 170],
  ["Skills, ultimates", 3, 170],
  ["The first one wins", 5, 380],
] as const;
/** The part of the 1688 × 780 picture the fighters are in. */
const cut = (fight: string, version: string, shot: number, top: number) =>
  `<figure><i style="background-position:-600px -${top}px;background-image:url(data:image/png;base64,${readFileSync(
    join(films, `${fight}-${version}-${shot}.png`),
  ).toString("base64")})"></i></figure>`;
const skinName = (id: string) => CHAMPION_SKINS.find((s) => s.id === id)!.name;
const rows = [...FIGHTS, SKINNED]
  .map((fight) => {
    const who = fight.cast
      .map(
        (id, i) =>
          CHARACTERS[id].name +
          (fight.skins?.ids[i] ? ` (${skinName(fight.skins.ids[i])})` : ""),
      )
      .join(", ");
    return `<h2>${COURTS[fight.court as keyof typeof COURTS]}, ${fight.mode === "duel" ? "a duel" : "2v2"}: ${who}</h2>${(
      [
        ["today", "Today"],
        ["new", "New"],
      ] as const
    )
      .map(
        ([version, label]) =>
          `<div class="row"><b>${label}</b>${MOMENTS.map(([, shot, top]) => cut(nameOf(fight), version, shot, top)).join("")}</div>`,
      )
      .join("")}`;
  })
  .join("");
await saveSheet(
  out,
  `<h1>Champions 2.0 in a real fight</h1><p>Cut from the running game at 844 × 390, a phone in landscape, at the phone's own pixels.</p><div class="row"><b></b>${MOMENTS.map(([label]) => `<em>${label}</em>`).join("")}</div>${rows}`,
  `.row{align-items:center;gap:6px}.row b{width:70px}em{width:560px;font-style:normal}h2{margin:12px 0 4px}figure i{display:block;width:560px;height:400px}`,
);
