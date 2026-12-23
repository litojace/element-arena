// The whole cast side by side, to see that no two neighbors rest their arms
// the same way: front and side, large, at a court's size, and in black.
//   npx tsx scripts/champion-redesign/arms-cast-sheet.ts <out.png>
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { trialCast } from "../../apps/client/src/champion-redesign/plush/arm-trial";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { picture, saveSheet } from "./sheet";

const CAST = { ...POLISHED, ...trialCast("own") };
const IDS = Object.keys(CHARACTERS) as CharacterId[];
const HALVES = [IDS.slice(0, 9), IDS.slice(9)];
const VIEWS = ["down", "left"] as const;
/** A court draws 200 art units this wide on a phone at 2x. */
const COURT = 200 * 0.343 * 2;

const rows = (ids: CharacterId[], kind: "large" | "court" | "ink") =>
  VIEWS.map(
    (dir) =>
      `<div class="row ${kind}">${ids
        .map(
          (id) =>
            `<figure>${picture(id, CAST[id]!, { dir, shadow: kind !== "ink", viewBox: "8 -26 184 220" })}${
              kind === "large" && dir === "down"
                ? `<figcaption>${CHARACTERS[id].name}</figcaption>`
                : ""
            }</figure>`,
        )
        .join("")}</div>`,
  ).join("");
const width = (px: number) => `width:${px}px;height:${(px * 220) / 184}px`;
await saveSheet(
  process.argv[2],
  `<h1>All 18, their arms at rest</h1><p>In the roster's order, front and side: the game's own drawings, not a match.</p>${HALVES.map(
    (ids) =>
      `${rows(ids, "large")}<div class="small"><div>${rows(ids, "court")}</div><div>${rows(ids, "ink")}</div></div>`,
  ).join("")}`,
  `.large svg{${width(200)}}.court svg,.ink svg{${width((COURT * 184) / 200)}}
.large figcaption{position:static;text-align:center;padding:2px}.small{display:flex;gap:26px;margin:0 0 30px}.small .row{gap:0}`,
);
