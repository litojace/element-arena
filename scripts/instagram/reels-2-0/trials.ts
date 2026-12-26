/**
 * One shot each, with its sound, to be judged before the rest of its Reel is
 * filmed (README.md here). Its end card is only there for the edit; the clip
 * that is shown stops before it.
 */
import { token } from "../../tiktok/tokens";
import { beatFrames, songFrom, type Song } from "./beats";
import { CHAMPION_FIGHTS } from "./champion-fights";
import { FPS } from "./plan";
import { RAID_FIGHTS } from "./raid-fights";
import { PLAY_FREE, type Reel } from "./reel";
import { REELS } from "./reels";

type Trial = {
  film: string;
  song: Song;
  /** The bar that opens on its blow. */
  bar: number;
  /** The beats before its blow (the whole film's if left out) and after. */
  lead?: number;
  stays: number;
  line: Omit<Reel["lines"][number], "on">;
};

const SCENES = { ...RAID_FIGHTS, ...CHAMPION_FIGHTS };

function trial({ film, song, bar, lead, stays, line }: Trial): Reel {
  const { blow } = SCENES[film];
  if (blow === undefined) throw new Error(`${film}: its scene has no blow`);
  const beat = beatFrames(song);
  const before = Math.round(lead ? lead * beat : blow * FPS);
  return {
    song: { track: song, from: songFrom(song, bar * 4, before) },
    hits: [PLAY_FREE],
    shots: [
      {
        film,
        from: blow - before / FPS,
        seconds: Math.round(before + stays * beat) / FPS,
        sound: 0,
      },
    ],
    lines: [{ ...line, on: [0, 0] }],
    end: { colour: line.edge[0], seconds: 2.2, cut: true },
  };
}

export const TRIALS: Record<string, Reel> = {
  "trial-cragmuff": trial({
    film: "cragmuff-charge",
    song: "raid",
    bar: 20,
    stays: 6,
    line: { text: "Tiny team. Big problem.", edge: [token("--mode-raids")] },
  }),
  "trial-pyranda": trial({
    film: "pyranda-rush",
    song: "pvp",
    bar: 20,
    lead: 3,
    stays: 4,
    // Once the storm is down: till then the plate would lie over it.
    line: {
      text: "Still shy. Promise.",
      edge: [token("--el-fire")],
      after: 1.75,
    },
  }),
};

/** All that draw.ts, sound.spec.ts and edit.ts can make. */
export const EDITS: Record<string, Reel> = { ...REELS, ...TRIALS };
