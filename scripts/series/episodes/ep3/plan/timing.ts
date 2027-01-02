/** The recorded lines and where each shot falls, for the plan's scripts. */
import { LINES_LEFT_OUT } from "./left-out";
import { RECORDED, type Recorded } from "./recorded";
import { SHOTS, type Shot } from "./shots";

export interface TimedShot extends Shot {
  /** 1, 2, 2b, 3: scenery goes by the shot before it. */
  number: string;
  starts: number;
  ends: number;
  says: readonly Recorded[];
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
  const lines = new Map(RECORDED.map((it) => [it.id, it]));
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
        ? `${count}${shot.second ? "c" : "b"}`
        : shot.before
          ? `${count + 1}a`
          : `${++count}`;
    return { ...shot, number, starts, ends: at, says };
  });
}
