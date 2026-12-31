// Does the tier read at a glance? A champion's Legendary beside its Mythicals
// at Stage I and III, at rest on the game's own rig with their effects: at
// about the Shop's size, and under it at the size of a phone's match.
//   npx tsx scripts/mythicals-2-0/ranks.ts <out.png> <voltkit,tidefin...>
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { FilmStep } from "../../tests/visual/harness/rig-film";
import { FPS, filmRig } from "../champion-redesign/film-rig";
import { withHarness } from "../champion-redesign/harness";
import { saveSheet } from "../champion-redesign/sheet";
import { championOf, GROUPS } from "../costumes-2-0/groups";

const [, , out, list] = process.argv;
const VIEWS = ["down", "left", "up"] as const;
const REST: FilmStep[] = [{ move: "idle", seconds: 0.5 }];
/** The rig's scale; a match's is drawn at twice its size, as a phone does. */
const SIZES = [
  { name: "Shop", cell: { width: 170, height: 226 }, scale: 1.55, shown: 1 },
  { name: "Match", cell: { width: 170, height: 226 }, scale: 1.4, shown: 0.5 },
];
type Worn = { skin: string; stage: 1 | 3; label: string };
const looksOf = (id: CharacterId): Worn[] => [
  { skin: `${id}-hon-viet`, stage: 1, label: "Legendary" },
  ...Object.values(GROUPS)
    .flat()
    .filter((skin) => championOf(skin) === id)
    .flatMap((skin) =>
      ([1, 3] as const).map((stage) => ({
        skin,
        stage,
        label: `${skin.endsWith("-goldmend") ? "Goldmend" : "Void Knight"} ${"I".repeat(stage)}`,
      })),
    ),
];

async function atRest(
  id: CharacterId,
  { skin, stage }: Worn,
  { cell, scale, shown }: (typeof SIZES)[number],
) {
  const dir = mkdtempSync(join(tmpdir(), "ranks-"));
  try {
    await filmRig(join(dir, "f"), "polished", id, [...VIEWS], REST, {
      cell,
      scale,
      background: "#a9bacb",
      ground: 0x7f90a1,
      skin,
      stage,
    });
    const last = String(Math.round(REST[0].seconds * FPS) - 1).padStart(4, "0");
    const png = readFileSync(join(dir, `f-${last}.png`)).toString("base64");
    return `<img src="data:image/png;base64,${png}" width="${cell.width * VIEWS.length * shown}">`;
  } finally {
    rmSync(dir, { recursive: true });
  }
}

const parts: string[] = [];
await withHarness(async () => {
  for (const id of list.split(",") as CharacterId[]) {
    const looks = looksOf(id);
    parts.push(`<h2>${CHARACTERS[id].name}</h2>`);
    for (const size of SIZES) {
      const shots: string[] = [];
      for (const look of looks)
        shots.push(
          `<figure><b>${look.label}</b>${await atRest(id, look, size)}</figure>`,
        );
      parts.push(`<div class="row">${shots.join("")}</div>`);
    }
  }
});
await saveSheet(
  out,
  `<h1>Legendary beside Mythical</h1>${parts.join("")}`,
  "figure{background:none;width:510px}img{display:block}figure b{display:block}",
);
