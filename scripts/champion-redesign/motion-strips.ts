// A champion's moves as film strips from the game's own rig, today above and
// new below, to see that nothing comes apart in motion.
//   npx tsx scripts/champion-redesign/motion-strips.ts <outDir> <set> <champion>...
// Sets: "moves" (entrance and victory, from the front, for review) and
// "all" (every state, from three sides: for checking joints).
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import type { Strip } from "../../tests/visual/harness/champion-moves";
import { withHarness, withRigPage } from "./harness";
import { saveSheet } from "./sheet";

const [, , out, set, ...ids] = process.argv as [
  string,
  string,
  string,
  "moves" | "all",
  ...CharacterId[],
];
interface Reel {
  label: string;
  strips: Omit<Strip, "id">[];
  times: number[];
}
const SETS: Record<typeof set, Reel[]> = {
  moves: [
    {
      label: "Entrance",
      strips: [{ move: "wave" }],
      times: [0.15, 0.4, 0.7, 1, 1.3, 1.6, 2],
    },
    {
      label: "Victory",
      strips: [{ move: "victory" }],
      times: [0.2, 0.5, 0.8, 1.2, 1.6, 2, 2.6],
    },
  ],
  all: [
    {
      label: "Entrance, victory (front, side)",
      strips: (["wave", "victory"] as const).flatMap((move) => [
        { move },
        { move, dir: "left" as const },
      ]),
      times: [0.2, 0.5, 0.8, 1.2, 1.6, 2],
    },
    {
      label: "Run, dash, basic, skills 0 to 3, hurt, defeat, jump",
      strips: (
        [
          "run",
          "dash",
          "basic",
          "skill0",
          "skill1",
          "skill2",
          "skill3",
          "hurt",
          "defeat",
          "jump",
        ] as const
      ).map((move) => ({ move })),
      times: [0.16, 0.32],
    },
  ],
};
const STYLE = `h3{font:600 20px/1.3 Archivo;margin:8px 0 4px}.moves{display:grid;gap:4px}.all{display:flex;gap:6px}.reels{display:flex;gap:18px}img{display:block}figcaption{left:8px;top:4px;right:auto;bottom:auto;background:#141414;color:#efe6d2;padding:1px 8px;font-size:15px}`;
const DIRS = ["down", "left", "up"] as const;

/** One reel's canvas, as a picture. */
const film = (cast: "polished" | null, id: CharacterId, reel: Reel) => {
  let shot = "";
  // The states are seen from three sides; entrances name their own.
  const strips: Strip[] = reel.strips.map((s) => ({ id, ...s }));
  return withRigPage(cast, async (page) => {
    shot = await page.evaluate(
      async ([strips, times, groundAt]) => {
        const m = await import("/champion-moves.ts" as string);
        const film = m.championMoves(strips, times, {
          // Room for the tallest flame, horn and ear at the top of a jump.
          cell: 220,
          scale: 1.55,
          background: "#a9bacb",
          ground: 0x7f90a1,
          groundAt,
          stamps: false,
        });
        await film.loaded;
        film.draw();
        return film.game.canvas.toDataURL();
      },
      [strips, reel.times, WORLD_ART.fighterFeet] as const,
    );
  }).then(() => shot);
};

await withHarness(async () => {
  const sections: string[] = [];
  for (const id of ids) {
    const reels =
      set === "moves"
        ? SETS.moves
        : [
            SETS.all[0],
            ...DIRS.map((dir) => ({
              ...SETS.all[1],
              label: `${SETS.all[1].label} · ${dir}`,
              strips: SETS.all[1].strips.map((s) => ({ ...s, dir })),
            })),
          ];
    const rows = await Promise.all(
      reels.map(async (reel) => {
        const [today, now] = await Promise.all([
          film(null, id, reel),
          film("polished", id, reel),
        ]);
        return `<h3>${reel.label}</h3><div class="${set}"><figure><img src="${today}"><figcaption>Today</figcaption></figure><figure><img src="${now}"><figcaption>New</figcaption></figure></div>`;
      }),
    );
    if (set === "all")
      await saveSheet(
        `${out}/all-${id}.png`,
        `<h2>${CHARACTERS[id].name}</h2><div class="reels">${rows.map((r) => `<div>${r}</div>`).join("")}</div>`,
        STYLE,
      );
    sections.push(`<h2>${CHARACTERS[id].name}</h2>${rows.join("")}`);
    console.log(id);
  }
  if (set === "moves")
    await saveSheet(
      `${out}/moves-${ids.join("-")}.png`,
      `<h1>Champions 2.0 in motion</h1><p>The game's own moves on the game's own rig: today above, new below.</p>${sections.join("")}`,
      STYLE,
    );
});
