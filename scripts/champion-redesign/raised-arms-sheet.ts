// Close-ups of champions at the moment of each move when an arm is highest, on
// the game's own rig, and a table of how every arm went and how much of
// what lies on the torso they hide, and whether a line crosses their shoulders
// or the background shows through them, or an outline has no ink or stops short
// (<out>.json).
//   npx tsx scripts/champion-redesign/raised-arms-sheet.ts <out.png> <champion,…|all> [dirs] [moves] [skin,…|all]
// skins: of those champions, each in a cell of its own; "all" is every one.
// dirs: down,left,right,up. SCALE: px a rig unit (6 is 3x a battle's).
// OVER: yes or no, as if every costume lay over the shoulders, or none did
// (skins/tailored/over-shoulders.ts).
// MIDDLE, CELL: what part of the body a cell shows.
import { writeFileSync } from "node:fs";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import type {
  ArmScene,
  ArmsSheet,
} from "../../tests/visual/harness/raised-arms";
import { withHarness, withRigPage } from "./harness";

const [, , out, who, dirs = "down", moves = "wave,victory", skin] =
  process.argv;
if (!out || !who)
  throw new Error("raised-arms-sheet: <out.png> <champion,…|all>");
const ids = (
  who === "all" ? Object.keys(CHARACTERS).sort() : who.split(",")
) as CharacterId[];
const {
  SCALE = "4",
  MIDDLE = "-2",
  CELL = "340x330",
  AT,
  COLUMNS,
  OVER,
} = process.env;
const [width, height] = CELL.split("x").map(Number);
/** What a champion wears in the cells: its own look, or each skin asked for. */
function looksOf(id: CharacterId): ArmScene["skin"][] {
  if (!skin) return [null];
  const own = Object.keys(SKIN_ART).filter((s) => s.startsWith(`${id}-`)),
    asked = skin.split(",");
  return own
    .filter((s) => skin === "all" || asked.includes(s))
    .map((s) => ({
      skin: s,
      stage: Number(process.env.STAGE ?? 3) as 1 | 2 | 3,
    }));
}
const scenes: ArmScene[] = ids.flatMap((id) =>
  looksOf(id).flatMap((worn) =>
    dirs.split(",").flatMap((dir) =>
      moves.split(",").flatMap((move) =>
        (AT ? AT.split(",").map(Number) : ["highest" as const]).map((at) => ({
          id,
          move: move as ArmScene["move"],
          dir: dir as ArmScene["dir"],
          skin: worn,
          at,
        })),
      ),
    ),
  ),
);
const sheet: ArmsSheet = {
  cell: { width, height },
  columns: Number(COLUMNS ?? 6),
  scale: Number(SCALE),
  background: "#a9bacb",
  middle: Number(MIDDLE),
  seconds: 2.4,
  ...(OVER && { overShoulders: OVER === "yes" }),
};
await withHarness(() =>
  withRigPage("polished", async (page) => {
    const { url, told } = await page.evaluate(
      async ([scenes, sheet]) => {
        const m = await import("/raised-arms.ts" as string);
        const arms = m.raisedArms(scenes, sheet);
        await arms.loaded;
        const told = arms.draw();
        const hidden = arms.hidden() as number[],
          ink = arms.inkAcross() as object[],
          through = arms.seeThrough() as number[],
          holes = arms.holes() as number[],
          bare = arms.bareEdge() as number[],
          loose = arms.looseEnds() as object[];
        return {
          url: arms.picture() as string,
          told: told.map((t: object, i: number) => ({
            hidden: hidden[i],
            ink: ink[i],
            through: through[i],
            holes: holes[i],
            bare: bare[i],
            loose: loose[i],
            ...t,
          })),
        };
      },
      [scenes, sheet] as const,
    );
    writeFileSync(out, Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
    writeFileSync(
      `${out}.json`,
      JSON.stringify(scenes.map((s, i) => ({ ...s, ...told[i] }))),
    );
  }),
);
