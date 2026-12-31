// The hands of any costumes in motion on the game's own rig: running, a basic
// attack and the ultimate, each front, side and back at its height.
//   npx tsx scripts/costumes-2-0/hand-moves.ts <out-prefix> <skin,skin…>
// Writes <out-prefix>-1.png and on, a few costumes on each.
// WHOLE=1 the whole figure. STAGE=<1-3> a Mythical's stage, AT=<seconds> another moment of each move.
import type { Page } from "playwright";
import type { Strip } from "../../tests/visual/harness/champion-moves";
import { withHarness, withRigPage } from "../champion-redesign/harness";
import { saveSheet } from "../champion-redesign/sheet";
import { championOf } from "./groups";

const [, , out, list = ""] = process.argv;
const { STAGE = "1", AT = "0.35", WHOLE } = process.env;
const SKINS_A_SHEET = 6,
  SHEETS_AT_ONCE = 3,
  /** A fighter's own room, wide enough that no two overlap, and its scale. */
  CELL = 400,
  SCALE = 3.4;
/** What is shown of it, in game units from its middle: body, paws, props. */
const SHOWN = WHOLE
  ? { left: -46, top: -66, wide: 92, tall: 102 }
  : { left: -46, top: -26, wide: 92, tall: 58 };
const MOVES = ["run", "basic", "skill3"] as const,
  DIRS = ["down", "left", "up"] as const;

const stripsOf = (skin: string): Strip[] =>
  MOVES.flatMap((move) =>
    DIRS.map((dir) => ({
      id: championOf(skin),
      move,
      dir,
      skin: { skin, stage: Number(STAGE) },
    })),
  );
/** A costume's moves as one row: its picture, a data URL. */
const film = (page: Page, skin: string) =>
  page.evaluate(
    async ([strips, at, cell, scale, shown]) => {
      const { championMoves } = await import("/champion-moves.ts" as string);
      const moves = championMoves(strips, [at], {
        cell,
        scale,
        background: "#a9bacb",
        stamps: false,
      });
      await moves.loaded;
      moves.draw();
      const from: HTMLCanvasElement = moves.game.canvas,
        rowTall = from.height / strips.length,
        [wide, tall] = [shown.wide * scale, shown.tall * scale];
      const row = document.createElement("canvas");
      row.width = wide * strips.length;
      row.height = tall;
      const ink = row.getContext("2d")!;
      strips.forEach((_, i) =>
        ink.drawImage(
          from,
          cell / 2 + shown.left * scale,
          // Where championMoves stands a fighter in its row.
          (i + 0.72) * rowTall + shown.top * scale,
          wide,
          tall,
          i * wide,
          0,
          wide - 4,
          tall,
        ),
      );
      moves.game.destroy(true);
      return row.toDataURL();
    },
    [stripsOf(skin), Number(AT), CELL, SCALE, SHOWN] as const,
  );

const skins = list.split(",");
const sheets = Array.from(
  { length: Math.ceil(skins.length / SKINS_A_SHEET) },
  (_, i) => skins.slice(i * SKINS_A_SHEET, (i + 1) * SKINS_A_SHEET),
);
await withHarness(async () => {
  const waiting = [...sheets.entries()];
  const worker = async () => {
    for (let next = waiting.shift(); next; next = waiting.shift()) {
      const [i, group] = next,
        rows: string[] = [];
      await withRigPage("polished", async (page) => {
        for (const skin of group)
          rows.push(`<b>${skin}</b><img src="${await film(page, skin)}">`);
      });
      await saveSheet(
        `${out}-${i + 1}.png`,
        rows.join(""),
        "img{display:block}b{font-size:18px}",
      );
    }
  };
  await Promise.all(Array.from({ length: SHEETS_AT_ONCE }, worker));
});
