/** The recorded lines and where each shot falls, for the plan's scripts. */
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { LINES_LEFT_OUT } from "./left-out";
import { SHOTS, type Shot } from "./shots";

const ORDER =
  "../../../../../docs/art/story-voices/film-elevenlabs/episode-3/order-final.json";
export interface Line {
  file: string;
  who: string;
  text: string;
  seconds: number;
}
export interface TimedShot extends Shot {
  /** 1, 2, 2b, 3: scenery goes by the shot before it. */
  number: string;
  starts: number;
  ends: number;
  says: readonly Line[];
}

/** Every recorded line that is in the film is said once, in the script's order. */
function checkOrder(recorded: readonly string[]) {
  const said = SHOTS.flatMap((it) => (it.again ? [] : (it.lines ?? [])));
  const wrong = recorded.findIndex((id, i) => id !== said[i]);
  if (wrong >= 0 || said.length !== recorded.length)
    throw new Error(
      `Line ${wrong + 1}: the script has "${recorded[wrong]}", the shots "${said[wrong]}" (${said.length} of ${recorded.length} lines)`,
    );
}

export function timedShots(): TimedShot[] {
  const order = JSON.parse(
    readFileSync(new URL(ORDER, import.meta.url), "utf8"),
  ) as Line[];
  const lines = new Map(order.map((it) => [basename(it.file, ".mp3"), it]));
  checkOrder([...lines.keys()].filter((id) => !LINES_LEFT_OUT.includes(id)));
  let at = 0,
    count = 0;
  return SHOTS.map((shot, i) => {
    count += shot.skips ?? 0;
    const says = (shot.lines ?? []).map((id) => {
      const line = lines.get(id);
      if (!line) throw new Error(`Shot ${i + 1}: no recorded line "${id}"`);
      return line;
    });
    const starts = at;
    at += shot.quiet + says.reduce((sum, it) => sum + it.seconds, 0);
    const number =
      shot.scenery || shot.after
        ? `${count}b`
        : shot.before
          ? `${count + 1}a`
          : `${++count}`;
    return { ...shot, number, starts, ends: at, says };
  });
}
